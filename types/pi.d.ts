export {};

declare global {
  interface Window {
    /** Pi SDK — Pi Browser에서 sdk.minepi.com/pi-sdk.js 가 주입한다 */
    Pi?: {
      init: (options: { version: string; sandbox?: boolean }) => void;
      authenticate?: (
        scopes: string[],
        onIncompletePaymentFound?: (payment: unknown) => void,
      ) => Promise<unknown>;
      createPayment?: (payment: unknown, callbacks: unknown) => void;
    };
  }
}
