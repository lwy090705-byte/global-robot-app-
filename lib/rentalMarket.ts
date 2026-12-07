/**
 * 로봇 렌탈 · 스킬 마켓(오픈 예정) 수요 기록.
 *
 * 아직 결제·서버가 없는 준비 단계라서 "빌려보고 싶어요" 표시와 열람 횟수는
 * 이 기기의 localStorage(gr_rental_v1)에만 저장한다. 서버로 보내지 않으므로
 * 여러 기기의 수요가 합쳐지지는 않는다 — 화면에도 그렇게 적어 둔다.
 *
 * 인기순위는 이 기기의 신호를 그대로 더해 만든다.
 *   렌탈 희망 5점 · 찜 3점 · 비교 2점 · 상세 열람 1점
 */

import { ROBOTS } from "./robots";

export const RENTAL_KEY = "gr_rental_v1";

export const WISH_POINTS = 5;
export const FAV_POINTS = 3;
export const CMP_POINTS = 2;
export const VIEW_POINTS = 1;

export type RentalState = {
  v: 1;
  /** 빌려보고 싶다고 표시한 로봇 id (중복 없음) */
  wishes: string[];
  /** 로봇별 상세 열람 횟수 (최근 기록만 센다) */
  opens: Record<string, number>;
};

export function emptyRental(): RentalState {
  return { v: 1, wishes: [], opens: {} };
}

function parse(raw: string | null): RentalState {
  if (!raw) return emptyRental();
  try {
    const data = JSON.parse(raw) as Partial<RentalState>;
    const wishes = Array.isArray(data.wishes)
      ? data.wishes.filter((id): id is string => typeof id === "string")
      : [];
    const opens: Record<string, number> = {};
    if (data.opens && typeof data.opens === "object") {
      for (const [id, value] of Object.entries(data.opens)) {
        if (typeof value === "number" && Number.isFinite(value) && value > 0) {
          opens[id] = Math.min(999, Math.round(value));
        }
      }
    }
    return { v: 1, wishes: Array.from(new Set(wishes)), opens };
  } catch {
    return emptyRental();
  }
}

export function loadRental(): RentalState {
  if (typeof window === "undefined") return emptyRental();
  try {
    return parse(window.localStorage.getItem(RENTAL_KEY));
  } catch {
    return emptyRental();
  }
}

export function saveRental(state: RentalState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RENTAL_KEY, JSON.stringify(state));
  } catch {
    /* 저장소가 막혀 있으면 이번 세션만 기억한다 */
  }
}

export function hasWish(state: RentalState, id: string): boolean {
  return state.wishes.includes(id);
}

/** 빌려보고 싶어요 ⇄ 취소 */
export function toggleWish(state: RentalState, id: string): RentalState {
  const wished = state.wishes.includes(id);
  return {
    ...state,
    wishes: wished ? state.wishes.filter((item) => item !== id) : [id, ...state.wishes],
  };
}

export function countOpen(state: RentalState, id: string): number {
  return state.opens[id] ?? 0;
}

/** 상세를 열 때마다 1회 (한 로봇 999회까지) */
export function bumpOpen(state: RentalState, id: string): RentalState {
  return { ...state, opens: { ...state.opens, [id]: Math.min(999, countOpen(state, id) + 1) } };
}

export type Demand = {
  id: string;
  /** 렌탈 희망 표시 여부 */
  wish: boolean;
  wishPoints: number;
  favPoints: number;
  cmpPoints: number;
  viewPoints: number;
  /** 합산 관심 점수 */
  score: number;
};

export function demandOf(state: RentalState, id: string, favs: string[], compare: string[]): Demand {
  const wish = state.wishes.includes(id);
  const wishPoints = wish ? WISH_POINTS : 0;
  const favPoints = favs.includes(id) ? FAV_POINTS : 0;
  const cmpPoints = compare.includes(id) ? CMP_POINTS : 0;
  const viewPoints = Math.min(60, countOpen(state, id)) * VIEW_POINTS;
  return {
    id,
    wish,
    wishPoints,
    favPoints,
    cmpPoints,
    viewPoints,
    score: wishPoints + favPoints + cmpPoints + viewPoints,
  };
}

/** 데이터에 있는 로봇 전체를 관심 점수 순으로. 동점이면 목록 순서를 지킨다. */
export function demandRanking(state: RentalState, favs: string[], compare: string[]): Demand[] {
  return ROBOTS.map((robot) => demandOf(state, robot.id, favs, compare))
    .map((row, index) => ({ row, index }))
    .sort((a, b) => b.row.score - a.row.score || a.index - b.index)
    .map((item) => item.row);
}

/** 사전예약(렌탈 희망)으로 표시한 로봇 수 */
export function wishTotal(state: RentalState): number {
  return state.wishes.length;
}

/** 관심 점수 0~100 — 순위 막대 길이 */
export function scorePct(score: number, top: number): number {
  if (top <= 0 || score <= 0) return 0;
  return Math.max(8, Math.round((score / top) * 100));
}
