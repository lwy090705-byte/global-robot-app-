import { NextResponse } from "next/server";
import fallbackFile from "@/data/robot-news.json";
import type { NewsItem, NewsResponse } from "@/lib/news";
import { isLocale, type Locale } from "@/lib/types";

/*
 * 실시간 글로벌 로봇 뉴스 (12개국어)
 *  - lang 파라미터로 언어별 피드를 고른다.
 *  - en: The Robot Report + IEEE Spectrum. 부족하면 Google News 영어 검색을 붙인다.
 *  - 그 외 11개 언어: 해당 언어권 Google News 로봇 검색 RSS를 먼저 받고,
 *    기사가 적을 때만 영문 피드를 보충한다(영문 기사에는 화면에서 '번역 보기' 링크).
 *  - 어떤 피드가 죽어도 정적 백업(data/robot-news.json)으로 응답하며 500을 내지 않는다.
 */

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 6000;
const MEM_TTL_MS = 55 * 60 * 1000; // 1시간 캐시 (성공·백업 공통)
const MAX_ITEMS = 18;
/** 로컬 피드가 이보다 적으면 영문 피드로 보충한다 */
const LOCAL_MIN = 8;
/** 영어 1차 피드 합계가 이보다 적으면 Google News 영어를 붙인다 */
const GOOGLE_TRIGGER = 10;

type Feed = { name: string; url: string; lang: string };

const PRIMARY_FEEDS: Feed[] = [
  { name: "The Robot Report", url: "https://www.therobotreport.com/feed/", lang: "en" },
  {
    name: "IEEE Spectrum",
    url: "https://spectrum.ieee.org/feeds/topic/robotics.rss",
    lang: "en",
  },
];

const GOOGLE_EN: Feed = {
  name: "Google News",
  url: "https://news.google.com/rss/search?q=robotics+OR+%22humanoid+robot%22&hl=en-US&gl=US&ceid=US:en",
  lang: "en",
};

type GoogleLang = {
  hl: string;
  gl: string;
  ceid: string;
  q: string;
};

/** 언어별 Google News 검색 설정 — 그 나라 말로 된 로봇 기사를 모은다. */
const GOOGLE_LANGS: Record<Exclude<Locale, "en">, GoogleLang> = {
  ko: { hl: "ko", gl: "KR", ceid: "KR:ko", q: "로봇 OR 휴머노이드 로봇" },
  ja: { hl: "ja", gl: "JP", ceid: "JP:ja", q: "ロボット OR ヒューマノイド" },
  zh: { hl: "zh-CN", gl: "CN", ceid: "CN:zh-Hans", q: "机器人 OR 人形机器人" },
  es: { hl: "es", gl: "ES", ceid: "ES:es", q: "robots OR robot humanoide" },
  fr: { hl: "fr", gl: "FR", ceid: "FR:fr", q: "robotique OR robot humanoïde" },
  de: { hl: "de", gl: "DE", ceid: "DE:de", q: "Robotik OR humanoider Roboter" },
  pt: { hl: "pt-BR", gl: "BR", ceid: "BR:pt-419", q: "robótica OR robô humanoide" },
  hi: { hl: "hi", gl: "IN", ceid: "IN:hi", q: "रोबोट OR ह्यूमनॉइड रोबोट" },
  vi: { hl: "vi", gl: "VN", ceid: "VN:vi", q: "robot OR robot hình người" },
  th: { hl: "th", gl: "TH", ceid: "TH:th", q: "หุ่นยนต์ OR หุ่นยนต์ฮิวแมนนอยด์" },
  id: { hl: "id", gl: "ID", ceid: "ID:id", q: "robot OR robot humanoid" },
};

function localFeed(lang: Exclude<Locale, "en">): Feed {
  const cfg = GOOGLE_LANGS[lang];
  const query = encodeURIComponent(cfg.q);
  return {
    name: "Google News",
    url: `https://news.google.com/rss/search?q=${query}&hl=${cfg.hl}&gl=${cfg.gl}&ceid=${encodeURIComponent(cfg.ceid)}`,
    lang,
  };
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  middot: "·",
  bull: "·",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  times: "×",
  laquo: "«",
  raquo: "»",
};

function decodeEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, body: string) => {
    if (body.startsWith("#")) {
      const hex = body[1] === "x" || body[1] === "X";
      const code = Number.parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

const BOILERPLATE = [
  /\s*The post .{0,240}? appeared first on .{0,80}?\.?\s*$/i,
  /\s*Continue reading.{0,120}$/i,
  /\s*Read more.{0,80}$/i,
  /\s*\[\s*…\s*\]\s*$/,
  /\s*- Google News\s*$/i,
];

/** RSS의 HTML 조각 → 화면에 그대로 쓸 수 있는 한 줄 텍스트 */
function plain(raw: string | null | undefined): string {
  if (!raw) return "";
  let s = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  s = decodeEntities(s);
  s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ");
  s = s.replace(/<[^>]*>/g, " ");
  s = decodeEntities(s);
  s = s.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  for (const pattern of BOILERPLATE) s = s.replace(pattern, "").trim();
  return s;
}

/** 160자 내외로 자르되 단어 중간은 끊지 않는다. 언어마다 글자 폭이 달라 넉넉히 잡는다. */
function summarize(input: string): string {
  const s = input.trim();
  if (s.length <= 170) return s;
  const cut = s.slice(0, 160);
  const space = cut.lastIndexOf(" ");
  const body = (space > 110 ? cut.slice(0, space) : cut).replace(/[,;:.\-–—]$/, "");
  return `${body}…`;
}

function pickTag(block: string, tags: string[]): string | null {
  for (const tag of tags) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
    const match = block.match(re);
    if (match && match[1].trim()) return match[1];
  }
  return null;
}

/** https만 허용하고, http는 https로 승격한다. 형식이 깨진 링크는 버린다. */
function safeUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = decodeEntities(value.trim());
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname.includes(".")) return null;
    if (url.protocol === "http:") url.protocol = "https:";
    return url.toString();
  } catch {
    return null;
  }
}

function isoDate(value: string | null): string | null {
  if (!value) return null;
  const cleaned = plain(value);
  const time = Date.parse(cleaned);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString();
}

function sourceFromBlock(block: string, feedName: string): string {
  const raw = pickTag(block, ["source"]);
  if (!raw) return feedName;
  const name = plain(raw);
  return name || feedName;
}

/** RSS 2.0 <item> / Atom <entry> 혼용 파서 */
function parseFeed(xml: string, feed: Feed): NewsItem[] {
  const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml);
  const blockRe = isAtom
    ? /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi
    : /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;

  const items: NewsItem[] = [];
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(xml)) !== null) {
    const block = match[1];
    const title = plain(pickTag(block, ["title"]));

    let link = plain(pickTag(block, ["link"]));
    if (!/^https?:\/\//i.test(link)) {
      const href = block.match(/<link\b[^>]*href=["']([^"']+)["']/i);
      link = href ? plain(href[1]) : "";
    }

    const url = safeUrl(link);
    const publishedAt = isoDate(pickTag(block, ["pubDate", "published", "updated", "dc:date", "date"]));
    if (!title || !url || !publishedAt) continue;

    const source = sourceFromBlock(block, feed.name);
    const sourceSuffix = new RegExp(`\\s+[-–|]\\s+${source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    const cleanTitle = title.replace(sourceSuffix, "").trim();

    const body =
      plain(pickTag(block, ["description", "summary", "content:encoded", "content"])) || cleanTitle;

    const guid = plain(pickTag(block, ["guid", "id"]));

    items.push({
      id: guid || url,
      title: cleanTitle,
      summary: summarize(body),
      source,
      publishedAt,
      url,
      feedLang: feed.lang,
    });
  }
  return items;
}

async function loadFeed(feed: Feed): Promise<{ items: NewsItem[]; ok: boolean }> {
  try {
    const res = await fetch(feed.url, {
      headers: {
        accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.7",
        "user-agent": "GlobalRobotApp/1.0 (+https://global-robot-app.vercel.app)",
      },
      // 1시간 동안 같은 피드를 다시 받지 않는다 (Next 데이터 캐시)
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { items: [], ok: false };
    const xml = await res.text();
    const items = parseFeed(xml, feed);
    return { items, ok: items.length > 0 };
  } catch {
    return { items: [], ok: false };
  }
}

/** 제목 기준 중복 제거 + 최신순. 언어별 글자를 살려 비교한다. */
function mergeItems(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const out: NewsItem[] = [];
  for (const item of items) {
    const key = item.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

const FALLBACK_ITEMS: NewsItem[] = fallbackFile.fallback
  .map((item) => ({
    id: item.id,
    title: item.title,
    summary: item.summary,
    source: item.source,
    publishedAt: item.publishedAt,
    url: item.url,
    feedLang: "en",
  }))
  .filter((item) => safeUrl(item.url) != null);

function backupResponse(lang: Locale, failedSources?: string[]) {
  return {
    ok: true as const,
    live: false,
    updatedAt: fallbackFile.updated,
    count: FALLBACK_ITEMS.length,
    items: FALLBACK_ITEMS.slice(0, MAX_ITEMS),
    lang,
    ...(failedSources && failedSources.length ? { failedSources } : {}),
  };
}

const cache = new Map<string, { at: number; payload: NewsResponse }>();

async function build(lang: Locale): Promise<NewsResponse> {
  const failedSources: string[] = [];
  const load = async (feed: Feed) => {
    const result = await loadFeed(feed);
    if (!result.ok) failedSources.push(feed.name);
    return result.items;
  };

  let items: NewsItem[] = [];

  if (lang === "en") {
    const primary = await Promise.all(PRIMARY_FEEDS.map(load));
    items = mergeItems(primary.flat());
    if (items.length < GOOGLE_TRIGGER) {
      const google = await load(GOOGLE_EN);
      items = mergeItems([...items, ...google]);
    }
  } else {
    // 1) 그 나라 언어 뉴스 먼저
    const local = await load(localFeed(lang));
    items = mergeItems(local);

    // 2) 기사가 부족할 때만 영문 피드로 보충
    if (items.length < LOCAL_MIN) {
      const english = await Promise.all([...PRIMARY_FEEDS, GOOGLE_EN].map(load));
      items = mergeItems([...items, ...english.flat()]);
    }
  }

  items = items.slice(0, MAX_ITEMS);

  if (items.length === 0) return backupResponse(lang, failedSources);

  return {
    ok: true,
    live: true,
    updatedAt: new Date().toISOString(),
    count: items.length,
    items,
    lang,
    ...(failedSources.length ? { failedSources } : {}),
  };
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requested = params.get("lang");
  const lang: Locale = isLocale(requested) ? requested : "ko";
  const refresh = params.has("refresh");

  const now = Date.now();
  const hit = cache.get(lang);
  if (!refresh && hit && now - hit.at < MEM_TTL_MS) {
    return respond(hit.payload);
  }

  let payload: NewsResponse;
  try {
    payload = await build(lang);
  } catch {
    payload = backupResponse(lang);
  }

  cache.set(lang, { at: now, payload });
  return respond(payload);
}

function respond(payload: NewsResponse) {
  // Vercel CDN은 s-maxage 대신 CDN-Cache-Control을 따른다. 둘 다 보내 1시간 캐시를 보장한다.
  const cacheControl = payload.live
    ? "public, s-maxage=3600, stale-while-revalidate=900"
    : "public, s-maxage=120, stale-while-revalidate=60";
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": cacheControl,
      "CDN-Cache-Control": cacheControl,
      "Vercel-CDN-Cache-Control": cacheControl,
    },
  });
}
