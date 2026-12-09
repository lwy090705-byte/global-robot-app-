import { t } from "./i18n";
import { ROBOTS } from "./robots";
import type { CategoryId, Locale, Robot } from "./types";

/**
 * 맞춤 로봇 추천 리포트.
 *
 * 생성형 AI가 아니라, 2026-12-04에 공식 페이지로 확인하고 2026-12-07·12-10에 더한 26종 데이터(robots.json)를
 * 용도·예산 조건으로 규칙 매칭한 결과다. 확인되지 않은 가격을 만들지 않는다.
 * 문구는 12개국어 사전(lib/i18n)에서 언어별로 가져온다.
 */

export type ReportPurpose = "home" | "store" | "factory" | "research";
export type ReportBudget = "u2000" | "u20000" | "u20000plus" | "quote";

export const REPORT_PURPOSES: ReportPurpose[] = ["home", "store", "factory", "research"];
export const REPORT_BUDGETS: ReportBudget[] = ["u2000", "u20000", "u20000plus", "quote"];

export function purposeLabel(purpose: ReportPurpose, lang: Locale): string {
  const c = t(lang);
  return purpose === "home"
    ? c.purposeHome
    : purpose === "store"
      ? c.purposeStore
      : purpose === "factory"
        ? c.purposeFactory
        : c.purposeResearch;
}

export function budgetLabel(budget: ReportBudget, lang: Locale): string {
  const c = t(lang);
  return budget === "u2000"
    ? c.budgetUpTo2k
    : budget === "u20000"
      ? c.budget2kTo20k
      : budget === "u20000plus"
        ? c.budgetOver20k
        : c.budgetQuote;
}

const PURPOSE_CATS: Record<ReportPurpose, Partial<Record<CategoryId, number>>> = {
  home: { home: 5, companion: 4, humanoid: 1 },
  store: { companion: 5, home: 4, humanoid: 2 },
  factory: { industrial: 5, humanoid: 4, special: 3 },
  research: { humanoid: 4, special: 4, industrial: 3, home: 1 },
};

function budgetScore(robot: Robot, budget: ReportBudget): number {
  const usd = robot.price.usd;
  const status = robot.price.status;
  if (budget === "u2000") {
    if (usd == null) return -3;
    return usd <= 2000 ? 4 : -4;
  }
  if (budget === "u20000") {
    if (usd == null) return -1;
    return usd <= 20000 ? 4 : -3;
  }
  if (budget === "u20000plus") {
    if (usd != null && usd >= 20000) return 4;
    if (status === "quote" || status === "undisclosed") return 3;
    return -2;
  }
  // quote: 견적으로만 판매하는 기업용 모델을 우선한다.
  if (status === "quote") return 4;
  if (status === "undisclosed") return 3;
  if (status === "target") return 1;
  return -3;
}

function budgetReason(robot: Robot, budget: ReportBudget, lang: Locale): string {
  const c = t(lang);
  const usd = robot.price.usd;
  if (budget === "u2000" && usd != null && usd <= 2000) return c.whyBudget2k;
  if (budget === "u20000" && usd != null && usd <= 20000) return c.whyBudget20k;
  if (budget === "u20000plus" && usd != null && usd >= 20000) return c.whyBudgetHigh;
  if (budget === "quote" && (robot.price.status === "quote" || robot.price.status === "undisclosed")) {
    return c.whyBudgetQuote;
  }
  return c.whyBudgetOther;
}

function statusReason(robot: Robot, lang: Locale): string {
  const c = t(lang);
  switch (robot.price.status) {
    case "official":
      return c.whyOfficial;
    case "quote":
      return c.whyQuote;
    case "undisclosed":
      return c.whyUndisclosed;
    case "target":
      return c.whyTarget;
    default:
      return c.whyDiscontinued;
  }
}

export type Recommendation = {
  robot: Robot;
  score: number;
  /** 화면에서 그대로 쓰는 언어별 추천 근거 3개 */
  reasons: string[];
};

/** 용도·예산에 맞는 TOP N을 고른다. 판매 종료 모델은 추천하지 않는다. */
export function recommendRobots(
  purpose: ReportPurpose,
  budget: ReportBudget,
  lang: Locale,
  limit = 3,
): Recommendation[] {
  const weights = PURPOSE_CATS[purpose];
  const copy = t(lang);
  const scored = ROBOTS.filter((robot) => robot.price.status !== "discontinued").map((robot) => {
    const catWeight = weights[robot.cat] ?? 0;
    const priceScore = budgetScore(robot, budget);
    const transparency = robot.price.status === "official" ? 1 : 0;
    const score = catWeight * 3 + priceScore + transparency;
    const fit = copy.reasonFit
      .replace("{tag}", robot.tag[lang] ?? robot.tag.en)
      .replace("{purpose}", purposeLabel(purpose, lang));
    return {
      robot,
      score,
      reasons: [fit, budgetReason(robot, budget, lang), statusReason(robot, lang)],
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const ua = a.robot.price.usd;
    const ub = b.robot.price.usd;
    if (ua != null && ub != null && ua !== ub) return ua - ub;
    if (ua == null && ub != null) return 1;
    if (ua != null && ub == null) return -1;
    return a.robot.name.localeCompare(b.robot.name);
  });

  return scored.slice(0, limit);
}

/** 용도별 도입 체크리스트 (5개). */
export function checklist(purpose: ReportPurpose, lang: Locale): string[] {
  const c = t(lang);
  if (purpose === "home") return [c.chkHome1, c.chkHome2, c.chkHome3, c.chkHome4, c.chkHome5];
  if (purpose === "store") return [c.chkStore1, c.chkStore2, c.chkStore3, c.chkStore4, c.chkStore5];
  if (purpose === "factory") {
    return [c.chkFactory1, c.chkFactory2, c.chkFactory3, c.chkFactory4, c.chkFactory5];
  }
  return [c.chkResearch1, c.chkResearch2, c.chkResearch3, c.chkResearch4, c.chkResearch5];
}

export function budgetNote(budget: ReportBudget, lang: Locale): string {
  const c = t(lang);
  if (budget === "u2000") return c.noteBudget2k;
  if (budget === "u20000") return c.noteBudget20k;
  if (budget === "u20000plus") return c.noteBudgetHigh;
  return c.noteBudgetQuote;
}
