import { ROBOTS } from "./robots";
import type { CategoryId, Localized, Robot } from "./types";

/**
 * 맞춤 로봇 추천 리포트.
 *
 * 생성형 AI가 아니라, 2026-12-04에 공식 페이지로 확인한 20종 데이터(robots.json)를
 * 용도·예산 조건으로 규칙 매칭한 결과다. 확인되지 않은 가격을 만들지 않는다.
 */

export type ReportPurpose = "home" | "store" | "factory" | "research";
export type ReportBudget = "u2000" | "u20000" | "u20000plus" | "quote";

export const REPORT_PURPOSES: ReportPurpose[] = ["home", "store", "factory", "research"];
export const REPORT_BUDGETS: ReportBudget[] = ["u2000", "u20000", "u20000plus", "quote"];

export const PURPOSE_LABEL: Record<ReportPurpose, Localized> = {
  home: { ko: "가정용", en: "Home" },
  store: { ko: "매장", en: "Store" },
  factory: { ko: "공장", en: "Factory" },
  research: { ko: "연구", en: "Research" },
};

export const BUDGET_LABEL: Record<ReportBudget, Localized> = {
  u2000: { ko: "$2,000 이하", en: "Up to $2,000" },
  u20000: { ko: "$2,000 ~ $20,000", en: "$2,000–$20,000" },
  u20000plus: { ko: "$20,000 이상", en: "$20,000+" },
  quote: { ko: "견적 · B2B", en: "Quote · B2B" },
};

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

function budgetReason(robot: Robot, budget: ReportBudget): Localized {
  const usd = robot.price.usd;
  if (budget === "u2000" && usd != null && usd <= 2000) {
    return {
      ko: "공식 판매가가 $2,000 이내라 예산 안에서 바로 검토할 수 있습니다.",
      en: "Official price is within $2,000, so it fits the budget as-is.",
    };
  }
  if (budget === "u20000" && usd != null && usd <= 20000) {
    return {
      ko: "공식·견적 기준 금액이 $20,000 이내입니다.",
      en: "Listed or quoted amount is within $20,000.",
    };
  }
  if (budget === "u20000plus" && usd != null && usd >= 20000) {
    return {
      ko: "고예산 구간($20,000 이상)에 맞는 상위 기종입니다.",
      en: "A higher-end model that fits the $20,000+ bracket.",
    };
  }
  if (budget === "quote" && (robot.price.status === "quote" || robot.price.status === "undisclosed")) {
    return {
      ko: "가격이 공개되지 않아 견적·B2B 절차로 도입하는 모델입니다.",
      en: "Price is not published; it is procured through a quote or B2B process.",
    };
  }
  return {
    ko: "예산 조건과 정확히 맞지는 않아 대안으로 함께 비교할 만합니다.",
    en: "Not an exact budget match, but worth comparing as an alternative.",
  };
}

function statusReason(robot: Robot): Localized {
  switch (robot.price.status) {
    case "official":
      return {
        ko: "제조사 공식 판매가가 공개되어 있어 지금 구매 절차를 밟을 수 있습니다.",
        en: "The maker publishes an official price, so you can start a purchase now.",
      };
    case "quote":
      return {
        ko: "유통사 견적이 확인된 모델이라 도입 견적을 요청할 수 있습니다.",
        en: "A distributor quote is on record, so you can request a procurement quote.",
      };
    case "undisclosed":
      return {
        ko: "가격은 비공개이고 견적으로만 판매합니다. 도입 상담이 먼저입니다.",
        en: "Price is undisclosed and sold by quote; a consultation comes first.",
      };
    case "target":
      return {
        ko: "판매가가 아니라 회사가 밝힌 목표가 기준입니다.",
        en: "This is the company's stated target price, not a sale price.",
      };
    default:
      return {
        ko: "판매가 종료된 모델이라 신품 구매는 어렵습니다.",
        en: "Discontinued, so new units are hard to buy.",
      };
  }
}

export type Recommendation = {
  robot: Robot;
  score: number;
  reasons: Localized[];
};

/** 용도·예산에 맞는 TOP N을 고른다. 판매 종료 모델은 추천하지 않는다. */
export function recommendRobots(
  purpose: ReportPurpose,
  budget: ReportBudget,
  limit = 3,
): Recommendation[] {
  const weights = PURPOSE_CATS[purpose];
  const scored = ROBOTS.filter((robot) => robot.price.status !== "discontinued").map((robot) => {
    const catWeight = weights[robot.cat] ?? 0;
    const priceScore = budgetScore(robot, budget);
    const transparency = robot.price.status === "official" ? 1 : 0;
    const score = catWeight * 3 + priceScore + transparency;
    return {
      robot,
      score,
      reasons: [
        {
          ko: `${robot.tag.ko} · ${PURPOSE_LABEL[purpose].ko} 용도에 맞는 구성입니다.`,
          en: `${robot.tag.en} · a fit for ${PURPOSE_LABEL[purpose].en.toLowerCase()} use.`,
        },
        budgetReason(robot, budget),
        statusReason(robot),
      ],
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
export const CHECKLIST: Record<ReportPurpose, Localized[]> = {
  home: [
    {
      ko: "설치할 공간과 바닥 재질(문턱·카펫·계단)을 확인했나요?",
      en: "Have you checked the floor, thresholds, carpets and stairs where it will run?",
    },
    {
      ko: "충전 도크 위치와 가까운 콘센트가 있나요?",
      en: "Is there a spot for the charging dock near a power outlet?",
    },
    {
      ko: "앱 구독료·소모품 등 반복 비용을 확인했나요?",
      en: "Did you check recurring costs such as app subscriptions and consumables?",
    },
    {
      ko: "국내 A/S와 보증 기간(수리 가능 여부)을 확인했나요?",
      en: "Did you confirm local repair service and the warranty period?",
    },
    {
      ko: "카메라·음성 데이터 처리 방식과 개인정보 설정을 확인했나요?",
      en: "Did you review how camera and voice data are handled and what privacy settings exist?",
    },
  ],
  store: [
    {
      ko: "매장 동선과 혼잡 시간대에 시연 테스트를 해 봤나요?",
      en: "Have you tested it in the store's layout during busy hours?",
    },
    {
      ko: "고객 응대 시나리오(인사·안내·호출)를 정했나요?",
      en: "Have you defined the customer-facing script (greeting, guidance, escalation)?",
    },
    {
      ko: "월 유지보수·구독 비용과 계약 기간을 확인했나요?",
      en: "Did you check monthly maintenance/subscription costs and contract length?",
    },
    {
      ko: "전기·네트워크·충전 공간을 확보했나요?",
      en: "Is power, network and charging space secured?",
    },
    {
      ko: "직원 교육과 비상 정지 절차를 마련했나요?",
      en: "Are staff training and an emergency-stop procedure in place?",
    },
  ],
  factory: [
    {
      ko: "안전 인증(ISO 10218·ATEX 등)과 위험성 평가를 확인했나요?",
      en: "Did you check safety certifications (ISO 10218, ATEX, etc.) and risk assessment?",
    },
    {
      ko: "적재 하중·작업 반경이 라인과 맞나요?",
      en: "Do payload and reach match the production line?",
    },
    {
      ko: "PLC·MES 연동 인터페이스가 제공되나요?",
      en: "Is a PLC/MES integration interface provided?",
    },
    {
      ko: "사이클 타임·가동률을 시뮬레이션해 봤나요?",
      en: "Have you simulated cycle time and uptime?",
    },
    {
      ko: "견적에 교육·예비 부품·SLA가 포함되나요?",
      en: "Does the quote include training, spare parts and an SLA?",
    },
  ],
  research: [
    {
      ko: "ROS·SDK·API 접근 범위와 라이선스를 확인했나요?",
      en: "Did you check ROS/SDK/API access and licensing?",
    },
    {
      ko: "연구에 필요한 센서·데이터 수집 스펙이 충분한가요?",
      en: "Are the sensor and data-collection specs sufficient for your research?",
    },
    {
      ko: "실험실 안전과 비상 정지 방식을 확인했나요?",
      en: "Have you reviewed lab safety and emergency-stop behavior?",
    },
    {
      ko: "장기 유지보수와 부품 수급 계획이 있나요?",
      en: "Is there a plan for long-term maintenance and spare parts?",
    },
    {
      ko: "공식 스펙 문서를 인용·재현할 수 있나요?",
      en: "Can the official spec sheet be cited and reproduced?",
    },
  ],
};

export function budgetNote(budget: ReportBudget): Localized {
  switch (budget) {
    case "u2000":
      return {
        ko: "예산 상한 $2,000 기준으로 공식 판매가가 확인된 모델을 우선 배치했습니다.",
        en: "Ranked with priority on models with an official price at or under $2,000.",
      };
    case "u20000":
      return {
        ko: "$20,000 이내 모델을 우선 배치하고, 가격 미공개 모델은 후순위로 두었습니다.",
        en: "Models under $20,000 were ranked first; undisclosed-price models come later.",
      };
    case "u20000plus":
      return {
        ko: "$20,000 이상 상위 기종과 견적 판매 모델을 중심으로 배치했습니다.",
        en: "Focused on $20,000+ models and quote-only enterprise robots.",
      };
    default:
      return {
        ko: "견적·B2B 판매 모델을 우선 배치했습니다. 실제 금액은 견적서로 확인해야 합니다.",
        en: "Prioritised quote-only and B2B models; actual amounts need a written quote.",
      };
  }
}
