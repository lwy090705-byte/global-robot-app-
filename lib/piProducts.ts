/**
 * Pi Network `user_to_app` 결제 상품 카탈로그 — 서버가 기준이다.
 *
 * 결제 금액·메모는 이 파일에만 고정하고, 클라이언트가 보낸 금액은 절대 신뢰하지 않는다.
 * /api/pi/payments/* 는 Pi Platform API에서 결제를 다시 조회해
 * `metadata.productId`가 이 카탈로그에 있고 `amount`가 여기 값과 정확히 같을 때만 승인·완료한다.
 */

export type ProductId = "supporter_1pi" | "custom_report_05pi" | "premium_pass_2pi";

/** 결제로 열리는 권한. 프리미엄 패스는 report 권한을 함께 준다. */
export type EntitlementKey = "supporter" | "report" | "premium";

export type Entitlements = Record<EntitlementKey, boolean>;

export interface PiProduct {
  id: ProductId;
  /** Pi 단위 결제 금액. Pi API는 소수점 금액을 그대로 받는다. */
  amount: number;
  /** 사용자의 Pi 지갑 결제 화면에 그대로 보이는 문구. */
  memo: string;
  /** 이 상품을 완료했을 때 발급하는 권한. */
  entitlements: EntitlementKey[];
}

export const PI_PRODUCTS: readonly PiProduct[] = [
  {
    id: "supporter_1pi",
    amount: 1,
    memo: "Global Robot Hub 후원 (1 Pi)",
    entitlements: ["supporter"],
  },
  {
    id: "custom_report_05pi",
    amount: 0.5,
    memo: "Global Robot Hub 맞춤 추천 리포트 (0.5 Pi)",
    entitlements: ["report"],
  },
  {
    id: "premium_pass_2pi",
    amount: 2,
    memo: "Global Robot Hub 프리미엄 패스 (2 Pi)",
    entitlements: ["premium", "report"],
  },
];

const BY_ID = new Map<string, PiProduct>(PI_PRODUCTS.map((product) => [product.id, product]));

/** 클라이언트가 보낸 값이 카탈로그의 상품 ID인지 확인한다. */
export function findProduct(value: unknown): PiProduct | null {
  if (typeof value !== "string") return null;
  return BY_ID.get(value) ?? null;
}

export function isProductId(value: unknown): value is ProductId {
  return findProduct(value) !== null;
}

export function emptyEntitlements(): Entitlements {
  return { supporter: false, report: false, premium: false };
}

/** 보유 권한 목록을 불리언 집합으로 만든다. */
export function entitlementsOf(products: Iterable<PiProduct>): Entitlements {
  const result = emptyEntitlements();
  for (const product of products) {
    for (const key of product.entitlements) result[key] = true;
  }
  return result;
}

export function mergeEntitlements(a: Entitlements, b: Entitlements): Entitlements {
  return {
    supporter: a.supporter || b.supporter,
    report: a.report || b.report,
    premium: a.premium || b.premium,
  };
}

/** 리포트는 맞춤 추천 상품 또는 프리미엄 패스로 열린다. */
export function canReadReport(entitlements: Entitlements): boolean {
  return entitlements.report || entitlements.premium;
}
