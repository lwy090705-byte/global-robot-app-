import raw from "@/data/robots.json";
import ja from "@/data/robots.i18n/ja.json";
import zh from "@/data/robots.i18n/zh.json";
import es from "@/data/robots.i18n/es.json";
import fr from "@/data/robots.i18n/fr.json";
import de from "@/data/robots.i18n/de.json";
import pt from "@/data/robots.i18n/pt.json";
import hi from "@/data/robots.i18n/hi.json";
import vi from "@/data/robots.i18n/vi.json";
import th from "@/data/robots.i18n/th.json";
import idn from "@/data/robots.i18n/id.json";
import { LOCALES, type Locale, type Localized, type Robot, type RobotsFile, type SpecValue } from "./types";

/**
 * 2026-12-04에 확인한 20종 + 2026-12-07에 새로 발표된 4종 + 2026-12-10에 추가한 2종
 * + 2026-12-14에 추가한 3종(FF Nova·FF Nova Mini·ALLEX-02)
 * + 2026-12-17에 추가한 2종(UNI-DOGGIE·AIDOL 2.0 OEM)
 * + 2026-12-19에 추가한 1종(Wyndme O1 PRO)
 * + 2026-12-25에 추가한 1종(Zeroth WALL·E) = 총 33종 로봇 데이터.
 * data/robots.json 은 ko·en 원본이고, 나머지 10개 언어는 data/robots.i18n.json
 * 번역 사전을 읽어 여기서 합친다(원본 데이터는 건드리지 않는다).
 */
const file = raw as unknown as RobotsFile;

type Overlay = {
  tag?: string;
  hl?: string[];
  badge?: string;
  amount?: string;
  note?: string;
  specs?: Record<string, string>;
  source?: string;
};

type TranslatedFile = {
  checkedNote: string;
  robots: Record<string, Overlay>;
};

const tr = {
  ja: ja as unknown as TranslatedFile,
  zh: zh as unknown as TranslatedFile,
  es: es as unknown as TranslatedFile,
  fr: fr as unknown as TranslatedFile,
  de: de as unknown as TranslatedFile,
  pt: pt as unknown as TranslatedFile,
  hi: hi as unknown as TranslatedFile,
  vi: vi as unknown as TranslatedFile,
  th: th as unknown as TranslatedFile,
  id: idn as unknown as TranslatedFile,
};

function withLang(value: Localized, text: string | undefined, lang: Locale): Localized {
  if (text) (value as Record<string, string>)[lang] = text;
  return value;
}

function applyOverlay(lang: Locale) {
  if (lang === "ko" || lang === "en") return;
  const map = tr[lang].robots;
  if (!map) return;
  for (const robot of file.robots) {
    const o = map[robot.id];
    if (!o) continue;
    withLang(robot.tag, o.tag, lang);
    if (o.hl) robot.highlights.forEach((h, i) => withLang(h, o.hl?.[i], lang));
    withLang(robot.price.badge, o.badge, lang);
    if (typeof robot.price.amount === "object") withLang(robot.price.amount, o.amount, lang);
    withLang(robot.price.note, o.note, lang);
    if (o.source) {
      const base =
        typeof robot.price.source === "string"
          ? { ko: robot.price.source, en: robot.price.source }
          : robot.price.source;
      robot.price.source = { ...base, [lang]: o.source } as Localized;
    }
    if (o.specs) {
      for (const [key, value] of robot.specs) {
        if (typeof value === "object" && o.specs[key]) withLang(value, o.specs[key], lang);
      }
    }
  }
}

for (const lang of LOCALES) {
  if (lang === "ko" || lang === "en") continue;
  applyOverlay(lang);
}

export const DATA_UPDATED: string = file.updated;

/** 데이터 기준 안내문 — ko·en 은 원본, 나머지는 번역 사전 값 */
export const CHECKED_NOTE: Localized = {
  ...file.checkedNote,
  ...Object.fromEntries(
    (Object.keys(tr) as Array<keyof typeof tr>).map((lang) => [lang, tr[lang].checkedNote]),
  ),
} as Localized;

export const ROBOTS: Robot[] = file.robots;

if (ROBOTS.length !== 33) {
  // 데이터가 잘려 들어오면 조용히 32종을 보여 주는 대신 바로 알 수 있게 한다.
  throw new Error(`robots.json: expected 33 robots, found ${ROBOTS.length}`);
}

export function robotById(id: string): Robot | undefined {
  return ROBOTS.find((r) => r.id === id);
}

/**
 * 아직 일반 판매 전인 로봇인지. robots.json의 availability 표시를 기준으로 하고,
 * 그 근거는 각 로봇의 price.note(주문 페이지 없음·파일럿 공급·출시키)에 적혀 있다.
 */
export function isUpcoming(robot: Robot): boolean {
  return robot.availability === "upcoming";
}

export const UPCOMING: Robot[] = ROBOTS.filter(isUpcoming);

export type BudgetId = "all" | "u2000" | "u20000" | "b2b";

export const BUDGETS: BudgetId[] = ["all", "u2000", "u20000", "b2b"];

const B2B_STATUSES = ["undisclosed", "quote", "target", "discontinued"] as const;

export function pricePass(robot: Robot, budget: BudgetId): boolean {
  if (budget === "all") return true;
  if (budget === "b2b") {
    return (B2B_STATUSES as readonly string[]).includes(robot.price.status);
  }
  if (robot.price.usd == null) return false;
  return budget === "u2000" ? robot.price.usd <= 2000 : robot.price.usd <= 20000;
}

export function countByBudget(budget: BudgetId): number {
  return ROBOTS.filter((r) => pricePass(r, budget)).length;
}

/** 검색은 선택한 언어뿐 아니라 데이터에 있는 모든 언어 표기를 함께 본다. */
function localizedText(v: SpecValue | Localized | string): string {
  if (typeof v === "string") return v;
  return LOCALES.map((lang) => (v as Record<string, string | undefined>)[lang])
    .filter(Boolean)
    .join(" ");
}

export function searchHaystack(robot: Robot): string {
  return [
    robot.name,
    robot.maker,
    localizedText(robot.tag),
    ...robot.highlights.map((h) => localizedText(h)),
    ...robot.specs.map(([, v]) => localizedText(v)),
    typeof robot.price.amount === "string" ? robot.price.amount : localizedText(robot.price.amount),
  ]
    .join(" ")
    .toLowerCase();
}

/** 달러 금액을 Pi 개수로 환산한다. 시세가 없으면 null. */
export function usdToPi(usd: number | null, piUsd: number | null): number | null {
  if (usd == null || piUsd == null || !Number.isFinite(piUsd) || piUsd <= 0) return null;
  return usd / piUsd;
}

const piFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPiAmount(pi: number): string {
  return piFormatter.format(Math.round(pi));
}

export function formatUsdRate(rate: number): string {
  if (rate >= 1) return rate.toFixed(2);
  if (rate >= 0.01) return rate.toFixed(4);
  return rate.toFixed(6);
}

/**
 * 화면에 Pi 환산가를 붙일지 결정한다.
 * 제조사 공식가·발표 목표가에만 붙인다. 유통사 견적은 유로/엔 → 달러 참고 환산을
 * 다시 Pi로 바꾸는 이중 환산이 되어 숫자가 오해를 부를 수 있으므로 표시하지 않는다.
 */
export function piConversion(robot: Robot, piUsd: number | null): number | null {
  if (robot.price.status !== "official" && robot.price.status !== "target") return null;
  return usdToPi(robot.price.usd, piUsd);
}

/** 번역이 빠진 로봇이 있으면 빌드 전에 바로 알 수 있게 확인한다. */
export function missingTranslations(lang: Locale): string[] {
  if (lang === "ko" || lang === "en") return [];
  const map = tr[lang].robots;
  return ROBOTS.filter((r) => {
    const o = map[r.id];
    return !o || !o.tag || !o.note || !o.hl || o.hl.length !== r.highlights.length;
  }).map((r) => r.id);
}
