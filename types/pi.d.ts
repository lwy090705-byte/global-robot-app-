export {};

/** Pi.authenticate()가 돌려주는 값. accessToken만 서버 검증에 쓰고 user는 쓰지 않는다. */
type PiAuthResult = {
  accessToken?: string;
  user?: { uid?: string; username?: string };
};

type PiPaymentData = {
  amount: number;
  memo: string;
  metadata?: Record<string, unknown>;
};

type PiPaymentCallbacks = {
  onReadyForServerApproval?: (paymentId: string) => void;
  onReadyForServerCompletion?: (paymentId: string, txid: string) => void;
  onCancel?: (paymentId: string) => void;
  onError?: (error: Error, payment?: unknown) => void;
};

/** Pi SDK Ad Network. 정의는 SDK reference의 Ads 절과 같다. */
type PiAdType = "interstitial" | "rewarded";

type PiIsAdReadyResponse = { type: PiAdType; ready: boolean };

type PiRequestAdResponse = {
  type: PiAdType;
  result: "AD_LOADED" | "AD_FAILED_TO_LOAD" | "AD_NOT_AVAILABLE" | "ADS_NOT_SUPPORTED";
};

type PiShowAdResponse = {
  type: PiAdType;
  result:
    | "AD_CLOSED"
    | "AD_REWARDED"
    | "AD_DISPLAY_ERROR"
    | "AD_NETWORK_ERROR"
    | "AD_NOT_AVAILABLE"
    | "ADS_NOT_SUPPORTED"
    | "USER_UNAUTHENTICATED";
  /** Pi Developer Ad Network 승인 앱에서만 온다. 보상 지급 전 서버 검증에 쓴다. */
  adId?: string;
};

/** Pi Browser 빌드가 제공하는 네이티브 기능. `ad_network`가 없으면 광고를 쓸 수 없다. */
type PiNativeFeature = "inline_media" | "request_permission" | "ad_network";

declare global {
  interface Window {
    /** Pi SDK — sdk.minepi.com/pi-sdk.js 가 주입한다 */
    Pi?: {
      init: (options: { version: string; sandbox?: boolean }) => void;
      authenticate?: (
        scopes: string[],
        onIncompletePaymentFound?: (payment: unknown) => void,
      ) => Promise<PiAuthResult>;
      createPayment?: (payment: PiPaymentData, callbacks: PiPaymentCallbacks) => void;
      nativeFeaturesList?: () => Promise<PiNativeFeature[]>;
      Ads?: {
        isAdReady: (type: PiAdType) => Promise<PiIsAdReadyResponse>;
        requestAd: (type: PiAdType) => Promise<PiRequestAdResponse>;
        showAd: (type: PiAdType) => Promise<PiShowAdResponse>;
      };
    };
  }
}
