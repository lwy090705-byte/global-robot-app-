export type Locale = "ko" | "en";

/** 한/영 두 언어로 표기하는 값 */
export type Localized = { ko: string; en: string };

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
  source: string;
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
