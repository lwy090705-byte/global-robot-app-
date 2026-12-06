import type { Localized } from "./types";

/** 실시간 피드에서 온 기사 한 건 */
export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  /** ISO 8601 (UTC) */
  publishedAt: string;
  url: string;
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
  /** 이번 요청에서 실패한 피드 (없으면 생략) */
  failedSources?: string[];
};

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * 기사 날짜 표기. 서버·클라이언트가 같은 결과를 내도록 Intl 없이 직접 만든다.
 * 올해 기사는 월·일만, 지난해 기사는 연도까지 보여 준다.
 */
export function formatNewsDate(iso: string, lang: "ko" | "en", now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const month = date.getMonth();
  const day = date.getDate();
  const sameYear = date.getFullYear() === now.getFullYear();
  if (lang === "ko") {
    return sameYear
      ? `${month + 1}월 ${day}일`
      : `${date.getFullYear()}. ${month + 1}. ${day}.`;
  }
  return sameYear
    ? `${EN_MONTHS[month]} ${day}`
    : `${EN_MONTHS[month]} ${day}, ${date.getFullYear()}`;
}

/** 출처 이름으로 배지 색을 고른다 */
export function sourceKind(source: string): "trr" | "ieee" | "google" | "other" {
  const s = source.toLowerCase();
  if (s.includes("robot report")) return "trr";
  if (s.includes("ieee")) return "ieee";
  if (s.includes("google")) return "google";
  return "other";
}
