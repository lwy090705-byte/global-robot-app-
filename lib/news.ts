import type { Locale, Localized } from "./types";

/** 실시간 피드에서 온 기사 한 건 */
export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  /** ISO 8601 (UTC) */
  publishedAt: string;
  url: string;
  /** 기사가 실린 피드의 언어. 현재 화면 언어와 다르면 '번역 보기' 링크를 붙인다. */
  feedLang?: string;
};

/** data/robot-news.json 에 손으로 넣는 주간 큐레이션 */
export type CuratedNewsItem = {
  id: string;
  tag: Localized;
  title: Localized;
  summary: Localized;
  source: string;
  publishedAt: string;
  url: string;
};

/** GET /api/robot-news 응답 */
export type NewsResponse = {
  ok: boolean;
  /** true면 외부 RSS에서 받은 것, false면 정적 백업 */
  live: boolean;
  updatedAt: string;
  count: number;
  items: NewsItem[];
  /** 응답한 피드의 언어 (요청 언어) */
  lang?: string;
  /** 이번 요청에서 실패한 피드 (없으면 생략) */
  failedSources?: string[];
};

export const NEWS_LOCALES: Locale[] = [
  "ko",
  "en",
  "ja",
  "zh",
  "es",
  "fr",
  "de",
  "pt",
  "hi",
  "vi",
  "th",
  "id",
];

const MONTHS: Record<Locale, string[]> = {
  ko: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ja: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
  zh: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  de: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."],
  pt: ["jan.", "fev.", "mar.", "abr.", "mai", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."],
  hi: ["जन॰", "फ़र॰", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अग॰", "सित॰", "अक्तू॰", "नव॰", "दिस॰"],
  vi: ["thg 1", "thg 2", "thg 3", "thg 4", "thg 5", "thg 6", "thg 7", "thg 8", "thg 9", "thg 10", "thg 11", "thg 12"],
  th: ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."],
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
};

/**
 * 기사 날짜 표기. 서버·클라이언트가 같은 결과를 내도록 Intl 없이 직접 만든다.
 * 올해 기사는 월·일만, 지난해 기사는 연도까지 보여 준다.
 */
export function formatNewsDate(iso: string, lang: Locale, now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const month = date.getMonth();
  const day = date.getDate();
  const year = date.getFullYear();
  const sameYear = year === now.getFullYear();
  const m = MONTHS[lang]?.[month] ?? MONTHS.en[month];

  switch (lang) {
    case "ko":
      return sameYear ? `${month + 1}월 ${day}일` : `${year}. ${month + 1}. ${day}.`;
    case "ja":
      return sameYear ? `${month + 1}月${day}日` : `${year}年${month + 1}月${day}日`;
    case "zh":
      return sameYear ? `${month + 1}月${day}日` : `${year}年${month + 1}月${day}日`;
    case "de":
      return sameYear ? `${day}. ${m}` : `${day}. ${m} ${year}`;
    case "es":
      return sameYear ? `${day} ${m}` : `${day} ${m} ${year}`;
    case "fr":
      return sameYear ? `${day} ${m}` : `${day} ${m} ${year}`;
    case "pt":
      return sameYear ? `${day} de ${m}` : `${day} de ${m} de ${year}`;
    case "vi":
      return sameYear ? `${day} ${m}` : `${day} ${m}, ${year}`;
    case "th":
      return sameYear ? `${day} ${m}` : `${day} ${m} ${year + 543}`;
    case "hi":
      return sameYear ? `${day} ${m}` : `${day} ${m} ${year}`;
    case "id":
      return sameYear ? `${day} ${m}` : `${day} ${m} ${year}`;
    default:
      return sameYear ? `${m} ${day}` : `${m} ${day}, ${year}`;
  }
}

/** 출처 이름으로 배지 색을 고른다 */
export function sourceKind(source: string): "trr" | "ieee" | "google" | "other" {
  const s = source.toLowerCase();
  if (s.includes("robot report")) return "trr";
  if (s.includes("ieee")) return "ieee";
  if (s.includes("google")) return "google";
  return "other";
}

/** 구글 번역 보조 링크 — 원문 언어를 몰라도 자동 감지로 번역한다. */
export function translateUrl(url: string, lang: Locale): string {
  return `https://translate.google.com/translate?sl=auto&tl=${lang}&u=${encodeURIComponent(url)}`;
}
