/**
 * Pi Ad Network(Pi.Ads) 연동 — 전면(interstitial) 광고.
 *
 * 공식 문서: https://pi-apps.github.io/pi-sdk-docs/platform/Ads
 *   · 광고 표시 전 Pi.nativeFeaturesList()에 `ad_network`가 있어야 한다.
 *   · Pi.Ads.isAdReady(type) → Pi.Ads.requestAd(type) → Pi.Ads.showAd(type) 순서.
 *   · 승인되지 않은 앱도 광고는 표시되지만, 수익화는 Pi Core Team 승인(Dev Ad Network) 후다.
 *
 * 원칙: **광고는 앱을 막지 않는다.**
 * Pi Browser가 아니거나, SDK·광고 모듈이 없거나, `ad_network`가 없거나, 광고가 준비되지
 * 않았거나, 사용자가 광고를 닫거나 오류가 나면 — 모두 조용히 기존 화면 진행을 막지 않고
 * 끝난다. 화면에 오류 문구를 띄우지 않는다.
 *
 * 보상형(rewarded)은 넣지 않았다. 보상을 지급하려면 showAd 응답의 adId를 Pi Platform API로
 * 검증해야 하는데(SDK 문서: adId가 없으면 보상을 주면 안 됨), 그 승인·서버 검증이 아직 없다.
 * 그래서 광고를 보고도 아무것도 못 받는 버튼을 만들지 않는다.
 */

export type AdGateReason = "detail" | "design";

export type AdNetworkSupport = "unknown" | "supported" | "unsupported";

export type AdShowOutcome = {
  /** 사용자에게 광고가 실제로 표시되어 닫혔는지 */
  shown: boolean;
  /** SDK가 돌려준 결과 코드(AD_CLOSED, ADS_NOT_SUPPORTED …) 또는 내부 사유 */
  result: string;
};

/** 같은 광고가 연달아 뜨지 않게 하는 최소 간격 */
export const AD_MIN_GAP_MS = 120_000;
/** 한 세션(새로고침 전)에 띄우는 최대 횟수 */
export const AD_SESSION_CAP = 6;
/** 상세 화면을 이 횟수만큼 닫을 때마다 1회 */
export const DETAIL_CLOSES_PER_AD = 3;
/** 설계실에서 이 횟수만큼 나갈 때마다 1회 */
export const DESIGN_EXITS_PER_AD = 2;

/** 광고를 띄울지 세는 상태. 모듈 수명 = 페이지 수명(새로고침하면 처음부터). */
export type AdGate = {
  lastShownAt: number;
  shownCount: number;
  detailCloses: number;
  designExits: number;
};

export function createAdGate(): AdGate {
  return { lastShownAt: 0, shownCount: 0, detailCloses: 0, designExits: 0 };
}

/**
 * 지금 광고를 띄울 차례인지 센다. 호출할 때마다 해당 사유의 횟수를 하나 올린다.
 * (띄우지 않기로 해도 횟수는 올라가므로 "3번째 상세 닫기" 같은 주기가 유지된다.)
 */
export function shouldShowAd(gate: AdGate, reason: AdGateReason, now: number = Date.now()): boolean {
  if (reason === "detail") gate.detailCloses += 1;
  else gate.designExits += 1;

  if (gate.shownCount >= AD_SESSION_CAP) return false;
  if (now - gate.lastShownAt < AD_MIN_GAP_MS) return false;

  if (reason === "detail") return gate.detailCloses % DETAIL_CLOSES_PER_AD === 0;
  return gate.designExits % DESIGN_EXITS_PER_AD === 0;
}

export function noteAdShown(gate: AdGate, now: number = Date.now()): void {
  gate.lastShownAt = now;
  gate.shownCount += 1;
}

/** 검증용 진단값. 화면에는 쓰지 않고, 실서버 확인에서만 읽는다. */
export type AdDiag = {
  support: AdNetworkSupport;
  attempts: number;
  shown: number;
  lastResult: string;
};

declare global {
  interface Window {
    /** Pi Ads 연동 상태 — Playwright·실기기 검증에서 읽는 진단값 */
    __grAds?: AdDiag;
  }
}

export function readAdDiag(): AdDiag | null {
  if (typeof window === "undefined") return null;
  return window.__grAds ?? null;
}

/** Pi Browser 밖(일반 브라우저)처럼 광고를 시도할 수 없는 상태를 진단값에 남긴다. */
export function markAdsUnavailable(reason: string): void {
  writeAdDiag({ support: "unsupported", lastResult: reason });
}

function writeAdDiag(patch: Partial<AdDiag>): void {
  if (typeof window === "undefined") return;
  const prev: AdDiag = window.__grAds ?? { support: "unknown", attempts: 0, shown: 0, lastResult: "" };
  window.__grAds = { ...prev, ...patch };
}

function adsModule(): NonNullable<Window["Pi"]>["Ads"] | null {
  if (typeof window === "undefined") return null;
  const ads = window.Pi?.Ads;
  return ads && typeof ads.showAd === "function" ? ads : null;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 이 Pi Browser가 광고를 지원하는지 본다.
 * Pi.init이 끝나기 전에는 nativeFeaturesList가 거부될 수 있어 몇 번 다시 본다.
 */
export async function detectAdNetwork(retries = 4, gapMs = 600): Promise<AdNetworkSupport> {
  if (typeof window === "undefined") return "unsupported";
  const pi = window.Pi;
  if (!pi) {
    writeAdDiag({ support: "unsupported", lastResult: "no_pi_sdk" });
    return "unsupported";
  }

  if (typeof pi.nativeFeaturesList === "function") {
    for (let attempt = 0; attempt < retries; attempt += 1) {
      try {
        const features = await withTimeout(pi.nativeFeaturesList(), 2500);
        if (Array.isArray(features)) {
          const supported = features.includes("ad_network") && Boolean(adsModule());
          const support: AdNetworkSupport = supported ? "supported" : "unsupported";
          writeAdDiag({ support, lastResult: supported ? "ad_network" : "no_ad_network" });
          return support;
        }
      } catch {
        /* 아직 init 전이거나 이 빌드에 없는 기능 — 잠시 뒤 다시 본다 */
      }
      if (attempt < retries - 1) await sleep(gapMs);
    }
  }

  // nativeFeaturesList를 못 쓰는 옛 SDK라면 Ads 모듈 존재 여부로만 판단한다.
  const support: AdNetworkSupport = adsModule() ? "supported" : "unsupported";
  writeAdDiag({ support, lastResult: support === "supported" ? "ads_module" : "no_ads_module" });
  return support;
}

/**
 * 전면 광고를 한 번 시도한다. 절대 throw하지 않는다.
 * 문서의 권장 순서(isAdReady → 필요하면 requestAd → showAd)를 그대로 따르고,
 * 어느 단계에서 실패해도 앱 화면은 그대로 진행된다.
 */
export async function showInterstitialAd(): Promise<AdShowOutcome> {
  const ads = adsModule();
  if (!ads) {
    writeAdDiag({ lastResult: "no_ads_module" });
    return { shown: false, result: "ADS_NOT_SUPPORTED" };
  }

  writeAdDiag({ support: "supported", attempts: (readAdDiag()?.attempts ?? 0) + 1 });

  try {
    let ready = false;
    try {
      const isReady = await withTimeout(ads.isAdReady("interstitial"), 2500);
      ready = isReady?.ready === true;
    } catch {
      ready = false;
    }

    if (!ready) {
      let requestResult = "AD_NOT_AVAILABLE";
      try {
        const requested = await withTimeout(ads.requestAd("interstitial"), 6000);
        requestResult = requested?.result ?? "AD_NOT_AVAILABLE";
      } catch {
        requestResult = "AD_NOT_AVAILABLE";
      }
      if (requestResult !== "AD_LOADED") {
        writeAdDiag({ lastResult: requestResult });
        return { shown: false, result: requestResult };
      }
    }

    let showResult = "AD_NOT_AVAILABLE";
    try {
      const shown = await withTimeout(ads.showAd("interstitial"), 60_000);
      showResult = shown?.result ?? "AD_NOT_AVAILABLE";
    } catch {
      showResult = "AD_DISPLAY_ERROR";
    }

    const closed = showResult === "AD_CLOSED";
    writeAdDiag({
      lastResult: showResult,
      shown: (readAdDiag()?.shown ?? 0) + (closed ? 1 : 0),
    });
    return { shown: closed, result: showResult };
  } catch {
    writeAdDiag({ lastResult: "AD_ERROR" });
    return { shown: false, result: "AD_ERROR" };
  }
}
