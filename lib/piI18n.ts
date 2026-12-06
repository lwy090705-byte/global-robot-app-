import type { Localized } from "./types";

/**
 * Pi 스토어·맞춤 리포트·프리미엄 안내 문구 (한/영).
 * 기존 lib/i18n.ts 의 Dict 를 건드리지 않고 이 기능의 문구만 따로 모은다.
 */
export const PI_COPY = {
  storeKicker: { ko: "Global Robot Pi 스토어", en: "Global Robot Pi Store" },
  storeTitle: { ko: "Pi로 후원하고, 더 깊이 비교하세요", en: "Support with Pi, compare deeper" },
  storeLead: {
    ko: "결제는 Pi Browser의 Pi 지갑에서 이뤄집니다. 금액은 서버가 Pi 결제 내역으로 다시 확인한 뒤 권한을 엽니다.",
    en: "Payments run in the Pi Wallet inside Pi Browser. The server re-checks each payment with Pi before unlocking anything.",
  },
  piBrowserOnly: {
    ko: "결제는 Pi Browser에서만 가능합니다. 지금은 리포트 미리보기를 볼 수 있어요.",
    en: "Payment works only in Pi Browser. You can preview the report here.",
  },
  piBrowserShort: {
    ko: "Pi Browser에서 결제 가능",
    en: "Pay in Pi Browser",
  },
  sdkChecking: {
    ko: "Pi 환경을 확인하는 중입니다…",
    en: "Checking the Pi environment…",
  },
  sdkError: {
    ko: "Pi SDK를 불러오지 못했습니다. Pi Browser에서 다시 열어 주세요.",
    en: "The Pi SDK did not load. Please reopen in Pi Browser.",
  },

  supporterTitle: { ko: "개발자 후원하기", en: "Support the developer" },
  supporterDesc: {
    ko: "1 Pi로 Global Robot Hub를 후원합니다. 후원자 배지와 감사 메시지가 표시됩니다.",
    en: "Support Global Robot Hub with 1 Pi and get a supporter badge and thank-you message.",
  },
  reportTitleShort: { ko: "AI 맞춤 로봇 추천 리포트", en: "AI robot recommendation report" },
  reportDesc: {
    ko: "0.5 Pi로 예산·용도(가정용/매장/공장/연구)에 맞는 TOP 3 추천과 도입 체크리스트를 엽니다.",
    en: "For 0.5 Pi, open a TOP 3 recommendation and adoption checklist tailored to your budget and use case.",
  },
  premiumTitle: { ko: "프리미엄 패스", en: "Premium pass" },
  premiumDesc: {
    ko: "2 Pi로 비교 4종 동시 비교 · 무제한 찜 · 프리미엄 배지 · 맞춤 리포트까지 모두 엽니다.",
    en: "For 2 Pi: compare up to 4 robots, unlimited saves, a premium badge and the full report.",
  },

  owned: { ko: "보유 중", en: "Owned" },
  buyWith: { ko: "{amount} π로 받기", en: "Get for {amount} π" },
  openReport: { ko: "맞춤 리포트 보기", en: "Open my report" },
  preview: { ko: "미리보기", en: "Preview" },
  thanks: {
    ko: "후원해 주셔서 감사합니다. 후원자 배지가 표시됩니다.",
    en: "Thank you for your support. Your supporter badge is now shown.",
  },
  premiumBadge: { ko: "프리미엄", en: "Premium" },

  payPending: { ko: "Pi 지갑에서 결제를 확인하는 중…", en: "Confirming the payment in your Pi Wallet…" },
  payDone: { ko: "결제 완료 · 권한이 열렸습니다.", en: "Payment complete — your access is unlocked." },
  payCancelled: { ko: "결제를 취소했습니다.", en: "Payment cancelled." },
  payFailed: {
    ko: "결제를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    en: "The payment did not complete. Please try again in a moment.",
  },
  payAuthNeeded: {
    ko: "Pi 결제 권한 승인이 필요합니다. 다시 눌러 Pi 로그인 창에서 허용해 주세요.",
    en: "Pi payment permission is needed. Tap again and allow the Pi sign-in prompt.",
  },
  payUnavailable: {
    ko: "Pi 결제 서버 설정이 아직 완료되지 않았습니다. 관리자에게 알려 주세요.",
    en: "Pi payment isn't configured on the server yet. Please tell the operator.",
  },
  storeNote: {
    ko: "권한은 결제한 브라우저에 180일간 저장됩니다. 서버는 Pi에서 결제 금액·상품을 다시 조회해 검증하며, 클라이언트가 보낸 금액은 쓰지 않습니다.",
    en: "Access is stored in the purchasing browser for 180 days. The server re-reads amount and product from Pi; client-supplied amounts are never trusted.",
  },

  reportKicker: { ko: "맞춤 로봇 추천 리포트", en: "Robot recommendation report" },
  reportHeading: { ko: "예산과 용도를 고르면 TOP 3를 골라 드립니다", en: "Pick a budget and use case — we rank the top 3" },
  reportLead: {
    ko: "2026-12-04에 공식 페이지로 확인한 20종 데이터에서 용도 적합도와 예산을 기준으로 계산합니다. 확인되지 않은 가격은 만들지 않습니다.",
    en: "Computed from 20 robots checked against official pages on Dec 4, 2026, scored by use-case fit and budget. No unverified prices are invented.",
  },
  budgetStep: { ko: "예산", en: "Budget" },
  purposeStep: { ko: "용도", en: "Use case" },
  top3: { ko: "추천 TOP 3", en: "Top 3 picks" },
  checklistTitle: { ko: "도입 체크리스트", en: "Adoption checklist" },
  previewBadge: { ko: "미리보기", en: "Preview" },
  lockedNote: {
    ko: "미리보기입니다. 결제하면 추천 근거 전체와 도입 체크리스트가 열립니다.",
    en: "This is a preview. Payment unlocks the full reasoning and the adoption checklist.",
  },
  reportNote: {
    ko: "가격은 확인일(2026-12-04) 기준이며 판매처·환율·프로모션에 따라 달라집니다. 구매 전 제조사 공식 페이지에서 다시 확인하세요.",
    en: "Prices are as of Dec 4, 2026 and change with sellers, currency and promotions. Re-check on the maker's official page before buying.",
  },
  matchScore: { ko: "적합도", en: "Match" },

  cmpPremiumHint: {
    ko: "프리미엄 패스로 최대 4종까지 동시 비교할 수 있어요.",
    en: "With the premium pass you can compare up to 4 robots at once.",
  },
  cmpPremiumOn: { ko: "프리미엄 패스 사용 중 · 최대 4종 비교", en: "Premium pass active · up to 4 robots" },
  cmpLimitPremium: { ko: "비교는 4종까지 담을 수 있어요.", en: "You can compare up to 4 robots." },
  cmpPremiumCta: { ko: "프리미엄 패스 보기", en: "See premium pass" },
  cmpSwipe: { ko: "← 옆으로 밀어 전체 비교 →", en: "← swipe to see all →" },
  favLimit: {
    ko: "찜은 무료로 5개까지 저장할 수 있어요. 프리미엄 패스로 무제한이 됩니다.",
    en: "Free saves are limited to 5. The premium pass makes them unlimited.",
  },
} satisfies Record<string, Localized>;
