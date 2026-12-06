import raw from "@/data/robots.json";
import type { Robot, RobotsFile, SpecValue } from "./types";

/**
 * 2026-12-04에 제조사 공식 페이지·공식 발표로 확인한 20종 로봇 데이터.
 * data/robots.json 은 projects/global-robot/robots.json 을 그대로 복사한 파일이다.
 */
const file = raw as unknown as RobotsFile;

export const DATA_UPDATED: string = file.updated;
export const CHECKED_NOTE = file.checkedNote;
export const ROBOTS: Robot[] = file.robots;

if (ROBOTS.length !== 20) {
  // 데이터가 잘려 들어오면 조용히 19종을 보여 주는 대신 바로 알 수 있게 한다.
  throw new Error(`robots.json: expected 20 robots, found ${ROBOTS.length}`);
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

export function searchHaystack(robot: Robot): string {
  const localized = (v: SpecValue) => (typeof v === "object" ? `${v.ko} ${v.en}` : v);
  return [
    robot.name,
    robot.maker,
    `${robot.tag.ko} ${robot.tag.en}`,
    ...robot.highlights.map((h) => `${h.ko} ${h.en}`),
    ...robot.specs.map(([, v]) => localized(v)),
    typeof robot.price.amount === "string"
      ? robot.price.amount
      : `${robot.price.amount.ko} ${robot.price.amount.en}`,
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
