import { ROBOTS } from "./robots";
import type { CategoryId, Robot } from "./types";

/**
 * 로봇 파견 · 부업 수익 시뮬레이터의 계산.
 *
 * 화면에서 "왜 이 숫자가 나왔는지" 설명할 수 있게 항목을 나눠 둔다.
 *  - 매출 = 업종 시급 × 성능 배수 × 하루 가동 시간 × 26일 × (1 + 스킬 10% × 개수)
 *  - 비용 = 전기(가동 시간 비례) + 보험·정비(기종 가격의 0.8%) + 관제·소프트웨어(고정)
 *  - 원금 회수 개월 = 기종 가격 ÷ 월 순수익
 *
 * 실제 견적·지역·기종 상태에 따라 달라지는 가정값이며 화면에도 그렇게 적는다.
 */

export type GigJobId = "serve" | "patrol" | "delivery" | "care";
export type SiteId = "cafe" | "guard" | "store" | "farm" | "care";

/** 한 달 가동 일수 (주 6일) */
export const DAYS = 26;
/** 기종 가격의 0.8%를 월 보험·정비비로 본다 */
const INSURANCE_RATE = 0.008;
/** 가동 시간당 전기료 (달러) */
const POWER_PER_HOUR = 0.28;
/** 원격 관제·소프트웨어 구독료 (달러/월) */
const PLAN_FEE = 49;
/** 스킬팩 1개당 시간당 수익 상승분 */
const SKILL_BONUS = 0.1;

/** 가격대별 성능 등급 — 등급이 높을수록 시간당 더 많이 번다. */
export function priceTier(usd: number | null): number {
  if (usd == null) return 0;
  if (usd < 1000) return 1;
  if (usd < 5000) return 2;
  if (usd < 20000) return 3;
  if (usd < 70000) return 4;
  return 5;
}

const TIER_FACTOR: Record<number, number> = { 0: 0, 1: 0.35, 2: 0.65, 3: 1, 4: 1.25, 5: 1.45 };

export type GigJob = {
  id: GigJobId;
  /** 성능 3등급 기종이 1시간에 버는 금액 (달러) */
  rate: number;
  /** 이 업종에 투입할 수 있는 로봇 종류 */
  cats: CategoryId[];
  /** 이 업종에 필요한 최소 성능 등급 */
  minTier: number;
};

/** 업종별 시급과 요구 조건. 값은 지역·계약에 따라 달라지는 가정값이다. */
export const JOBS: GigJob[] = [
  { id: "serve", rate: 9, cats: ["humanoid"], minTier: 3 },
  { id: "patrol", rate: 8, cats: ["special", "industrial", "humanoid"], minTier: 3 },
  { id: "delivery", rate: 7, cats: ["industrial", "special", "humanoid"], minTier: 2 },
  { id: "care", rate: 11, cats: ["humanoid", "companion", "home"], minTier: 3 },
];

export function jobById(id: GigJobId): GigJob {
  return JOBS.find((job) => job.id === id) ?? JOBS[0];
}

/** 가격이 공개된 기종만 계산할 수 있다 — 견적 판매 기종의 가격을 만들지 않는다. */
export const PRICED_ROBOTS: Robot[] = ROBOTS.filter((robot) => robot.price.usd != null);

export type GigResult = {
  robot: Robot;
  tier: number;
  /** 업종에 투입 가능한지 */
  ok: boolean;
  /** 시간당 수익 (스킬 포함) */
  rate: number;
  revenue: number;
  electricity: number;
  insurance: number;
  plan: number;
  cost: number;
  net: number;
  /** 원금 회수 개월. 순수익이 0 이하면 null */
  payback: number | null;
  monthlyHours: number;
};

export function calcGig(robot: Robot, job: GigJob, hours: number, skillCount: number): GigResult {
  const tier = priceTier(robot.price.usd);
  const ok = job.cats.includes(robot.cat) && tier >= job.minTier;
  const rate = job.rate * TIER_FACTOR[tier] * (1 + SKILL_BONUS * skillCount);
  const monthlyHours = hours * DAYS;
  const revenue = rate * monthlyHours;
  const electricity = POWER_PER_HOUR * monthlyHours;
  const insurance = (robot.price.usd ?? 0) * INSURANCE_RATE;
  const plan = PLAN_FEE;
  const cost = electricity + insurance + plan;
  const net = revenue - cost;
  return {
    robot,
    tier,
    ok,
    rate,
    revenue,
    electricity,
    insurance,
    plan,
    cost,
    net,
    payback: net > 0 && robot.price.usd ? robot.price.usd / net : null,
    monthlyHours,
  };
}

/** 그 업종에 실제로 투입할 수 있는 기종 — 막혔을 때 대안으로 보여 준다. */
export function suggestionsFor(job: GigJob, limit = 2): Robot[] {
  return PRICED_ROBOTS.filter((robot) => job.cats.includes(robot.cat) && priceTier(robot.price.usd) >= job.minTier)
    .sort((a, b) => (a.price.usd ?? 0) - (b.price.usd ?? 0))
    .slice(0, limit);
}

export type Site = {
  id: SiteId;
  job: GigJobId;
  hours: number;
  /** 추천 조합 — 실제 데이터에 있는 기종 2대 */
  robots: [string, string];
};

/** 우리 동네 생활 현장 5곳의 추천 조합 */
export const SITES: Site[] = [
  { id: "cafe", job: "serve", hours: 10, robots: ["g1", "optimus"] },
  { id: "guard", job: "patrol", hours: 12, robots: ["b2", "g1"] },
  { id: "store", job: "patrol", hours: 10, robots: ["airzero", "b2"] },
  { id: "farm", job: "delivery", hours: 10, robots: ["xpeng-iron", "b2"] },
  { id: "care", job: "care", hours: 10, robots: ["neo", "uni-doggie"] },
];

export type ComboStats = {
  parts: Array<{ robot: Robot; result: GigResult }>;
  revenue: number;
  net: number;
  cost: number;
  price: number;
  payback: number | null;
  humanHours: number;
};

/** 현장 추천 조합 2대를 같은 가정으로 계산한다. */
export function comboStats(site: Site): ComboStats {
  const job = jobById(site.job);
  const parts = site.robots
    .map((id) => ROBOTS.find((robot) => robot.id === id))
    .filter((robot): robot is Robot => Boolean(robot))
    .map((robot) => ({ robot, result: calcGig(robot, job, site.hours, 0) }));
  const revenue = parts.reduce((sum, part) => sum + part.result.revenue, 0);
  const net = parts.reduce((sum, part) => sum + part.result.net, 0);
  const cost = parts.reduce((sum, part) => sum + part.result.cost, 0);
  const price = parts.reduce((sum, part) => sum + (part.robot.price.usd ?? 0), 0);
  return {
    parts,
    revenue,
    net,
    cost,
    price,
    payback: net > 0 && price > 0 ? price / net : null,
    humanHours: parts.length * site.hours * DAYS,
  };
}

/** 달러 금액 표기 — 화면마다 같은 규칙을 쓰도록 한 곳에 둔다. */
export function usd(value: number): string {
  const rounded = Math.round(value);
  const body = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${rounded < 0 ? "−" : ""}$${body}`;
}

export function usdRate(value: number): string {
  return `$${value.toFixed(1)}`;
}
