import { DICTS, type Dict } from "./i18n";
import { LOCALES, type Localized } from "./types";

/**
 * Pi 스토어·맞춤 리포트·프리미엄 안내 문구.
 * 문구는 12개국어 사전(lib/i18n)의 `pi*` 키 하나로 관리하고,
 * 기존 화면 코드가 쓰던 PI_COPY.x + tx(..., lang) 형태를 그대로 쓸 수 있게 묶어 준다.
 */
const PI_KEYS = {
  storeKicker: "piStoreKicker",
  storeTitle: "piStoreTitle",
  storeLead: "piStoreLead",
  piBrowserOnly: "piBrowserOnly",
  piBrowserShort: "piBrowserShort",
  sdkChecking: "piSdkChecking",
  sdkError: "piSdkError",
  supporterTitle: "piSupporterTitle",
  supporterDesc: "piSupporterDesc",
  reportTitleShort: "piReportTitleShort",
  reportDesc: "piReportDesc",
  premiumTitle: "piPremiumTitle",
  premiumDesc: "piPremiumDesc",
  owned: "piOwned",
  buyWith: "piBuyWith",
  donateAgain: "piDonateAgain",
  openReport: "piOpenReport",
  preview: "piPreview",
  thanks: "piThanks",
  premiumBadge: "piPremiumBadge",
  payPending: "piPayPending",
  payDone: "piPayDone",
  payCancelled: "piPayCancelled",
  payFailed: "piPayFailed",
  payAuthNeeded: "piPayAuthNeeded",
  payUnavailable: "piPayUnavailable",
  storeNote: "piStoreNote",
  reportKicker: "piReportKicker",
  reportHeading: "piReportHeading",
  reportLead: "piReportLead",
  budgetStep: "piBudgetStep",
  purposeStep: "piPurposeStep",
  top3: "piTop3",
  checklistTitle: "piChecklistTitle",
  previewBadge: "piPreviewBadge",
  lockedNote: "piLockedNote",
  reportNote: "piReportNote",
  matchScore: "piMatchScore",
  cmpPremiumHint: "piCmpPremiumHint",
  cmpPremiumOn: "piCmpPremiumOn",
  cmpLimitPremium: "piCmpLimitPremium",
  cmpPremiumCta: "piCmpPremiumCta",
  cmpSwipe: "piCmpSwipe",
  favLimit: "piFavLimit",
} as const satisfies Record<string, keyof Dict>;

export type PiCopyKey = keyof typeof PI_KEYS;

export const PI_COPY: Record<PiCopyKey, Localized> = Object.fromEntries(
  (Object.keys(PI_KEYS) as PiCopyKey[]).map((key) => {
    const dictKey = PI_KEYS[key];
    return [
      key,
      Object.fromEntries(LOCALES.map((lang) => [lang, DICTS[lang][dictKey]])) as Localized,
    ];
  }),
) as Record<PiCopyKey, Localized>;
