/**
 * 메카 등급 · 포인트 · 출석 · 퀴즈의 계산 규칙.
 *
 * 모든 값은 이 기기의 localStorage(gr_rank_v1)에만 저장한다.
 * 서버 계정과 연결하지 않으므로 기기를 바꾸거나 저장소를 지우면 처음부터 시작한다.
 * 포인트는 앱 안에서만 쓰는 경험치이며 현금·Pi로 환전되지 않는다.
 */

export type RankId = "lv6" | "lv5" | "lv4" | "lv3" | "lv2" | "lv1";

export type Rank = {
  id: RankId;
  /** 높을수록 상위 등급인 내부 번호(6=입문, 1=최고) */
  level: number;
  /** 이 등급이 되는 포인트 */
  need: number;
  accent: string;
  badge: string;
};

/** LV.6(0P) → LV.1(10,000P). 숫자가 작을수록 상위 등급이다. */
export const RANKS: Rank[] = [
  { id: "lv6", level: 6, need: 0, accent: "#4fe6ff", badge: "/badges/lv6.png" },
  { id: "lv5", level: 5, need: 500, accent: "#8ec2ff", badge: "/badges/lv5.png" },
  { id: "lv4", level: 4, need: 1000, accent: "#4ff0b0", badge: "/badges/lv4.png" },
  { id: "lv3", level: 3, need: 2000, accent: "#ffd77e", badge: "/badges/lv3.png" },
  { id: "lv2", level: 2, need: 5000, accent: "#b48cff", badge: "/badges/lv2.png" },
  { id: "lv1", level: 1, need: 10000, accent: "#ff8a5c", badge: "/badges/lv1.png" },
];

export const ATTEND_POINTS = 100;
export const STREAK_LEN = 7;
export const STREAK_BONUS = 500;
export const QUIZ_POINTS = 150;
/** 상세·비교·설계 같은 탐색 활동 1회 적립 */
export const ACTION_POINTS = 20;
/** 탐색 활동으로 하루에 받을 수 있는 최대치 */
export const ACTION_DAILY_CAP = 100;
export const MAX_DESIGNS = 10;

const STORAGE_KEY = "gr_rank_v1";
/** 출석 기록은 최근 60일만 남긴다(스탬프·연속일 계산에 충분). */
const KEEP_DAYS = 60;

export type RankState = {
  v: 1;
  /** 지금 쓸 수 있는 포인트 — 미션 소비처(장비 해금·슬롯·강화)에 쓰면 줄어든다 */
  points: number;
  /** 지금까지 모은 누적 포인트 — 등급(LV)은 이 값으로만 오르고, 써도 내려가지 않는다 */
  earned: number;
  /** 출석한 날짜 키(YYYY-MM-DD), 오래된 것부터 */
  days: string[];
  /** 마지막 출석일 */
  last: string | null;
  /** 현재 연속 출석일 */
  streak: number;
  /** 오늘 퀴즈를 풀었는지 */
  quiz: { date: string; correct: boolean } | null;
  /** 오늘 탐색 활동으로 받은 포인트 */
  actionDay: { date: string; points: number };
  /** 무료 리포트 열람권 (7일 연속 출석 보상) */
  tickets: number;
};

export function emptyRankState(): RankState {
  return {
    v: 1,
    points: 0,
    earned: 0,
    days: [],
    last: null,
    streak: 0,
    quiz: null,
    actionDay: { date: "", points: 0 },
    tickets: 0,
  };
}

/** 기기 로컬 날짜 기준 YYYY-MM-DD. 자정을 넘기면 새 날로 센다. */
export function dateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function keyToUtc(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

/** 두 날짜 키의 차이(일). b가 하루 뒤면 1. */
export function dayGap(a: string, b: string): number {
  return Math.round((keyToUtc(b) - keyToUtc(a)) / 86400000);
}

export function previousDateKey(key: string): string {
  const d = new Date(keyToUtc(key) - 86400000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function rankFor(points: number): Rank {
  const safe = Math.max(0, Math.floor(points));
  // RANKS는 필요 포인트가 적은 순서이므로, 조건을 만족하는 마지막 등급이 가장 높은 등급이다.
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (safe >= rank.need) current = rank;
  }
  return current;
}

export type RankProgress = {
  rank: Rank;
  next: Rank | null;
  /** 현재 등급 구간 안에서의 진행률 0~100 */
  pct: number;
  /** 다음 등급까지 남은 포인트 */
  remain: number;
};

/** 누적 포인트(earned)로 등급 진행률을 계산한다. 쓰고 남은 잔액(points)과는 별개다. */
export function rankProgress(earnedPoints: number): RankProgress {
  const points = earnedPoints;
  const rank = rankFor(points);
  // RANKS는 입문(lv6) → 최고(lv1) 순서이므로 다음 등급은 바로 뒤 원소다.
  const next = RANKS[RANKS.indexOf(rank) + 1] ?? null;
  if (!next) return { rank, next: null, pct: 100, remain: 0 };
  const span = next.need - rank.need;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((points - rank.need) / span) * 100)) : 100;
  return { rank, next, pct, remain: Math.max(0, next.need - Math.max(0, points)) };
}

/** 파츠 해금 판정: 등급 번호가 작을수록 상위이므로 userLevel <= needLevel 이면 열린다. */
export function isUnlocked(userLevel: number, needLevel: number): boolean {
  return userLevel <= needLevel;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** 저장된 값은 모양을 확인한 뒤에만 쓴다(깨진 값 때문에 앱이 멈추지 않게). */
export function parseRankState(raw: string | null): RankState {
  if (!raw) return emptyRankState();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyRankState();
  }
  if (typeof data !== "object" || data === null) return emptyRankState();
  const record = data as Record<string, unknown>;
  const days = Array.isArray(record.days)
    ? record.days.filter((d): d is string => typeof d === "string" && isDateKey(d))
    : [];
  const quizRecord =
    typeof record.quiz === "object" && record.quiz !== null
      ? (record.quiz as Record<string, unknown>)
      : null;
  const quizDate = quizRecord ? str(quizRecord.date) : "";
  const actionRecord =
    typeof record.actionDay === "object" && record.actionDay !== null
      ? (record.actionDay as Record<string, unknown>)
      : null;
  const last = str(record.last);
  const points = Math.max(0, Math.floor(num(record.points)));
  /* 예전 저장본에는 earned가 없다 — 그때까지 모은 포인트를 누적으로 본다. */
  const earned = Math.max(points, Math.floor(num(record.earned)));
  return {
    v: 1,
    points,
    earned,
    days: days.slice(-KEEP_DAYS),
    last: isDateKey(last) ? last : null,
    streak: Math.max(0, Math.floor(num(record.streak))),
    quiz: isDateKey(quizDate) ? { date: quizDate, correct: quizRecord?.correct === true } : null,
    actionDay: {
      date: actionRecord && isDateKey(str(actionRecord.date)) ? str(actionRecord.date) : "",
      points: Math.max(0, Math.floor(num(actionRecord?.points))),
    },
    tickets: Math.max(0, Math.floor(num(record.tickets))),
  };
}

export function loadRankState(): RankState {
  if (typeof window === "undefined") return emptyRankState();
  try {
    return parseRankState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return emptyRankState();
  }
}

export function saveRankState(state: RankState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 저장 공간이 꽉 찼거나 차단된 경우 — 화면 상태는 그대로 둔다 */
  }
}

export function attendedOn(state: RankState, today: string): boolean {
  return state.days.includes(today) || state.last === today;
}

/** 7일 스탬프에서 오늘이 몇 번째 칸인지(1~7). 어제 출석했으면 오늘은 다음 칸이다. */
export function streakSlot(state: RankState, today: string): number {
  if (!state.last) return 1;
  const gap = dayGap(state.last, today);
  if (gap === 0) return ((Math.max(1, state.streak) - 1) % STREAK_LEN) + 1;
  if (gap === 1) return (state.streak % STREAK_LEN) + 1;
  return 1;
}

export type AttendResult = {
  state: RankState;
  /** 이미 오늘 출석했으면 false */
  counted: boolean;
  points: number;
  bonus: boolean;
  ticket: boolean;
  streak: number;
};

export function attend(state: RankState, today: string): AttendResult {
  if (attendedOn(state, today)) {
    return { state, counted: false, points: 0, bonus: false, ticket: false, streak: state.streak };
  }
  const continues = state.last !== null && dayGap(state.last, today) === 1;
  const streak = continues ? state.streak + 1 : 1;
  const bonus = streak % STREAK_LEN === 0;
  const earned = ATTEND_POINTS + (bonus ? STREAK_BONUS : 0);
  const days = [...state.days, today].slice(-KEEP_DAYS);
  return {
    state: {
      ...state,
      points: state.points + earned,
      earned: state.earned + earned,
      days,
      last: today,
      streak,
      tickets: state.tickets + (bonus ? 1 : 0),
    },
    counted: true,
    points: earned,
    bonus,
    ticket: bonus,
    streak,
  };
}

export function quizDoneToday(state: RankState, today: string): boolean {
  return state.quiz?.date === today;
}

export type QuizResult = { state: RankState; counted: boolean; points: number };

/** 하루 1문제. 이미 푼 날에는 아무것도 더하지 않는다. */
export function submitQuiz(state: RankState, today: string, correct: boolean): QuizResult {
  if (quizDoneToday(state, today)) return { state, counted: false, points: 0 };
  const points = correct ? QUIZ_POINTS : 0;
  return {
    state: { ...state, points: state.points + points, earned: state.earned + points, quiz: { date: today, correct } },
    counted: true,
    points,
  };
}

/** 로봇 상세·비교·설계 저장 같은 탐색 활동. 하루 상한까지만 적립한다. */
export function awardAction(state: RankState, today: string): { state: RankState; points: number } {
  const used = state.actionDay.date === today ? state.actionDay.points : 0;
  if (used >= ACTION_DAILY_CAP) return { state, points: 0 };
  const points = Math.min(ACTION_POINTS, ACTION_DAILY_CAP - used);
  return {
    state: {
      ...state,
      points: state.points + points,
      earned: state.earned + points,
      actionDay: { date: today, points: used + points },
    },
    points,
  };
}

/* ── 포인트 쓰기 (미션 출동소) ─────────────────────────────── */

/** 출동 보상처럼 밖에서 들어온 포인트를 더한다. 등급도 함께 오른다. */
export function creditPoints(state: RankState, amount: number): RankState {
  const add = Math.max(0, Math.floor(amount));
  if (add === 0) return state;
  return { ...state, points: state.points + add, earned: state.earned + add };
}

/** 포인트를 쓴다. 모자라면 null. 등급(누적)은 줄지 않는다. */
export function spendPoints(state: RankState, amount: number): RankState | null {
  const cost = Math.max(0, Math.floor(amount));
  if (state.points < cost) return null;
  return { ...state, points: state.points - cost };
}

export function useTicket(state: RankState): RankState | null {
  if (state.tickets <= 0) return null;
  return { ...state, tickets: state.tickets - 1 };
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat("en-US").format(Math.max(0, Math.floor(points)));
}
