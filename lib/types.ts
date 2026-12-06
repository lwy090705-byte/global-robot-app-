/** 서비스 언어 12개국어. 순서는 언어 선택기의 표시 순서와 같다. */
export const LOCALES = [
  "ko",
  "en",
  "ja",
  "zh",
  "es",
  "fr",
  "de",
  "pt",
  "hi",
  "vi",
  "th",
  "id",
] as const;

export type Locale = (typeof LOCALES)[number];

/** 언어 선택기에 쓰는 이름 — 각 언어의 자기 이름(native name)으로 적는다. */
export const LOCALE_NAMES: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh: "中文",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  pt: "Português",
  hi: "हिन्दी",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
};

/** 언어 선택기 버튼에 쓰는 짧은 코드 (모바일 폭 절약) */
export const LOCALE_CODES: Record<Locale, string> = {
  ko: "KO",
  en: "EN",
  ja: "JA",
  zh: "ZH",
  es: "ES",
  fr: "FR",
  de: "DE",
  pt: "PT",
  hi: "HI",
  vi: "VI",
  th: "TH",
  id: "ID",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/**
 * 여러 언어로 표기하는 값. ko·en 은 원본 데이터에 반드시 있고,
 * 나머지 10개 언어는 data/robots.i18n.json 번역 사전에서 채운다.
 */
export type Localized = { ko: string; en: string } & Partial<Record<Locale, string>>;

export type CategoryId = "humanoid" | "home" | "industrial" | "companion" | "special";

export type PriceStatus = "official" | "target" | "quote" | "undisclosed" | "discontinued";

export type SpecValue = string | Localized;

export interface Price {
  status: PriceStatus;
  badge: Localized;
  amount: SpecValue;
  /** 예산 필터·Pi 환산용 달러 참고값. 가격 미공개면 null */
  usd: number | null;
  note: Localized;
  source: Localized | string;
}

export interface Robot {
  id: string;
  cat: CategoryId;
  maker: string;
  name: string;
  /**
   * 아직 일반 판매 전인 로봇. 근거는 각 로봇의 price.note·specs.release.
   * 값이 없으면 지금 판매·견적 문의가 가능한 로봇으로 본다.
   */
  availability?: "upcoming";
  tag: Localized;
  highlights: Localized[];
  specs: Array<[string, SpecValue]>;
  price: Price;
  url: string;
  urlLabel: string;
}

export interface RobotsFile {
  updated: string;
  checkedNote: Localized;
  robots: Robot[];
}

/** 사진 출처·라이선스 (CC BY-SA 4.0은 저작자·라이선스 표기가 필수) */
export interface PhotoCredit {
  src: string;
  sourceUrl: string;
  credit: Localized;
  author?: string;
  license?: string;
  licenseUrl?: string;
}

/** 제조사 공식 채널로 확인된 유튜브 영상만 넣는다. 확인 안 된 ID는 넣지 않는다. */
export interface RobotVideo {
  youtubeId: string;
  title: Localized;
  channel: string;
  /** 영상 공개 연도 — 제품 세대와 다를 수 있어 화면에 함께 표기한다 */
  year?: string;
  /** 영상이 현재 모델과 다른 세대·구성일 때의 설명 */
  note?: Localized;
}
