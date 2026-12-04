export {};

/** Pi.authenticate()가 돌려주는 값. accessToken만 서버 검증에 쓰고 user는 쓰지 않는다. */
type PiAuthResult = {
  accessToken?: string;
  user?: { uid?: string; username?: string };
};

declare global {
  interface Window {
    /** Pi SDK — sdk.minepi.com/pi-sdk.js 가 주입한다 */
    Pi?: {
      init: (options: { version: string; sandbox?: boolean }) => void;
      authenticate?: (
        scopes: string[],
        onIncompletePaymentFound?: (payment: unknown) => void,
      ) => Promise<PiAuthResult>;
      createPayment?: (payment: unknown, callbacks: unknown) => void;
    };
  }
}
