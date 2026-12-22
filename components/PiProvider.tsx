"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  emptyEntitlements,
  findProduct,
  mergeEntitlements,
  type Entitlements,
  type ProductId,
} from "@/lib/piProducts";
import { isSandbox } from "@/lib/pi-mode";

export type PiEnvStatus = "checking" | "browser" | "ready" | "error";

/** App Studio가 검증해 준 사용자 정보. 브라우저가 준 uid/username은 쓰지 않는다. */
export type PiUser = { uid: string; username: string };

export type PiPayOutcome =
  | { status: "paid"; productId: ProductId; entitlements: Entitlements }
  | { status: "cancelled" }
  | { status: "failed"; reason: string }
  | { status: "unavailable"; reason: "pi_browser_only" | "payment_unavailable" };

type PiEnv = {
  /** checking: 아직 판별 전, browser: 일반 브라우저, ready: Pi Browser에서 SDK 초기화 완료, error: 로드 실패 */
  status: PiEnvStatus;
  /** 서버(App Studio) 검증을 통과한 Pi 사용자. 없으면 null */
  user: PiUser | null;
  signingIn: boolean;
  authError: string | null;
  /** 서버(/v2/me)가 Pi username을 마스터(@Wylee090705)로 확인한 경우에만 true */
  isMaster: boolean;
  login: () => void;
  /** 서명 쿠키로 발급된 결제 권한 */
  entitlements: Entitlements;
  /** 쿠키 확인(/api/pi/entitlements)이 끝났는지 */
  entitlementsReady: boolean;
  payingProductId: ProductId | null;
  paymentError: string | null;
  payProduct: (productId: ProductId) => Promise<PiPayOutcome>;
  clearPaymentError: () => void;
};

const PiEnvContext = createContext<PiEnv>({
  status: "checking",
  user: null,
  signingIn: false,
  authError: null,
  isMaster: false,
  login: () => {},
  entitlements: emptyEntitlements(),
  entitlementsReady: false,
  payingProductId: null,
  paymentError: null,
  payProduct: async () => ({ status: "unavailable", reason: "pi_browser_only" }),
  clearPaymentError: () => {},
});

const SDK_WAIT_MS = 8000;
const AUTH_TIMEOUT_MS = 30000;

/**
 * develop.pinet.com에는 Testnet(Staging) 앱과 Mainnet(Production) 앱이 함께 등록되어 있고,
 * 두 앱을 같은 Vercel 프로젝트가 서빙한다. 그래서 sandbox 여부는 빌드 시 환경변수가 아니라
 * 지금 열린 호스트로 정한다(`lib/pi-mode.ts`). NEXT_PUBLIC_PI_SANDBOX를 명시하면 그 값이 우선한다.
 *
 * 참고: 현재 sdk.minepi.com의 pi-sdk.js는 init의 sandbox 값을 읽지 않고,
 * ① 부모 프레임이 sandbox.minepi.com인지 ② 주소의 sandbox=true 로 테스트넷을 판별한다.
 * 그래도 sandbox 의도를 남겨 둔다.
 */
function piSandboxNow(): boolean {
  if (typeof window === "undefined") return process.env.NEXT_PUBLIC_PI_SANDBOX !== "false";
  return isSandbox(window.location.hostname);
}

/** 결제 서버 설정이 아직 없는 경우 — 사용자 잘못이 아니라 운영 설정 문제로 안내한다. */
const UNAVAILABLE_ERRORS = new Set([
  "pi_api_key_not_configured",
  "entitlement_secret_not_configured",
  "payment_unavailable",
]);

function isPiBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /PiBrowser/i.test(navigator.userAgent) || /Pi\s?Browser/i.test(navigator.userAgent);
}

/** Pi SDK/Pi Browser가 준 오류 메시지를 짧게 잘라 화면에 남긴다(비밀값은 담기지 않는다). */
function readErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return message.replace(/\s+/g, " ").trim().slice(0, 120);
}

/** layout에서 async로 불러오는 SDK가 준비될 때까지 기다린다. */
function waitForPi(timeoutMs: number): Promise<Window["Pi"] | null> {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const pi = window.Pi;
      if (pi && typeof pi.init === "function") {
        resolve(pi);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(null);
        return;
      }
      setTimeout(tick, 120);
    };
    tick();
  });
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

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

/** 서버 응답의 entitlements만 골라 읽는다. 없거나 이상하면 null. */
function readEntitlements(value: unknown): Entitlements | null {
  const record = asRecord(value);
  if (!record) return null;
  return {
    supporter: record.supporter === true,
    report: record.report === true,
    premium: record.premium === true,
  };
}

type ApiResult = { ok: boolean; status: number; data: Record<string, unknown> | null };

async function postJson(path: string, body: unknown): Promise<ApiResult> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = asRecord(await response.json().catch(() => null));
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** accessToken만 서버로 보내고, 검증된 user를 돌려받는다. */
async function exchangeAccessToken(accessToken: string): Promise<PiUser> {
  const res = await fetch("/api/pi/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ accessToken }),
  });
  const data: unknown = await res.json().catch(() => null);
  const payload = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
  const user = payload ? payload.user : null;
  const record = asRecord(user);
  const uid = record && typeof record.uid === "string" ? record.uid : "";
  const username = record && typeof record.username === "string" ? record.username : "";
  if (!res.ok || !uid || !username) throw new Error("pi_login_failed");
  return { uid, username };
}

/**
 * Pi Browser에서 Pi SDK를 초기화하고 Pi.authenticate(username + payments 스코프)로
 * accessToken을 받아 서버(/api/pi/login)에서 App Studio 검증을 거친 username만 화면에 쓴다.
 *
 * 결제는 Pi.createPayment → 서버 승인/완료(/api/pi/payments/*)로만 처리하며,
 * 금액·상품 검증은 서버가 Pi Platform API로 다시 조회해 수행한다.
 */
export function PiProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PiEnvStatus>("checking");
  const [user, setUser] = useState<PiUser | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isMaster, setIsMaster] = useState(false);
  const [entitlements, setEntitlements] = useState<Entitlements>(emptyEntitlements);
  const [entitlementsReady, setEntitlementsReady] = useState(false);
  const [payingProductId, setPayingProductId] = useState<ProductId | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const alive = useRef(true);
  const paying = useRef(false);
  /** payments 스코프 인증으로 받은 accessToken. 있으면 결제 가능 상태다. */
  const accessTokenRef = useRef<string | null>(null);
  /** authenticate() 동시 호출 방지 — 인증 창이 두 번 뜨지 않게 한다. */
  const authPromiseRef = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /** 서명 쿠키에 담긴 결제 권한을 화면 상태로 가져온다. */
  const refreshEntitlements = useCallback(async () => {
    try {
      const response = await fetch("/api/pi/entitlements", { cache: "no-store" });
      const data = asRecord(await response.json().catch(() => null));
      const next = data ? readEntitlements(data.entitlements) : null;
      if (next && alive.current) setEntitlements((prev) => mergeEntitlements(prev, next));
    } catch {
      /* 권한 확인 실패는 결제 화면만 잠글 뿐 앱 사용에는 영향이 없다 */
    } finally {
      if (alive.current) setEntitlementsReady(true);
    }
  }, []);

  /** 지갑에서 결제를 마쳤는데 앱이 완료를 못 한 경우를 서버에서 구제한다. */
  const handleIncompletePayment = useCallback(async (payment: unknown) => {
    const record = asRecord(payment);
    const paymentId =
      record && typeof record.identifier === "string"
        ? record.identifier
        : record && typeof record.paymentId === "string"
          ? record.paymentId
          : "";
    if (!paymentId) return;
    const result = await postJson("/api/pi/payments/incomplete", { paymentId });
    const next = result.data ? readEntitlements(result.data.entitlements) : null;
    if (result.ok && next && alive.current) {
      setEntitlements((prev) => mergeEntitlements(prev, next));
    }
  }, []);

  /**
   * payments 스코프 인증을 보장한다. 결제(createPayment)는 이 인증 없이는 SDK가 거부한다.
   * 인증 자체가 성공하면 accessToken만으로 결제를 진행하고,
   * 화면용 username 검증(/api/pi/login)이 실패해도 결제를 막지 않는다.
   */
  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!alive.current) return false;
    if (accessTokenRef.current) return true;
    if (authPromiseRef.current) return authPromiseRef.current;

    const pi = window.Pi;
    if (!pi || typeof pi.authenticate !== "function") {
      setAuthError("pi_sdk_unavailable");
      return false;
    }

    const run = (async (): Promise<boolean> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const auth = await withTimeout(
          pi.authenticate!(["username", "payments"], (payment) => {
            void handleIncompletePayment(payment);
          }),
          AUTH_TIMEOUT_MS,
        );
        // 브라우저가 준 user(uid/username)는 신뢰하지 않고 accessToken만 쓴다.
        const accessToken = auth && typeof auth.accessToken === "string" ? auth.accessToken : "";
        if (!accessToken) throw new Error("pi_no_access_token");
        accessTokenRef.current = accessToken;

        // 표시용 사용자 확인은 별도 단계 — 실패해도 이미 받은 payments 권한은 유지한다.
        try {
          const verified = await exchangeAccessToken(accessToken);
          if (alive.current) {
            setUser(verified);
            setAuthError(null);
          }
          // 마스터 세션(서명 쿠키) — 서버가 이 accessToken을 /v2/me로 다시 검증해
          // 허용된 마스터 username일 때만 발급한다. 일반 사용자는 403이므로 화면에 아무 변화가 없다.
          try {
            const masterRes = await postJson("/api/admin/auth", { accessToken });
            if (alive.current) setIsMaster(masterRes.ok && masterRes.data?.master === true);
          } catch {
            /* 마스터 확인 실패는 앱 사용에 영향 없음 */
          }
        } catch {
          if (alive.current) setAuthError("pi_login_unverified");
        }
        return true;
      } catch (error) {
        const message = readErrorMessage(error);
        if (alive.current) {
          setAuthError(
            /cancel|denied|scope/i.test(message) ? "pi_auth_denied" : "pi_auth_failed",
          );
        }
        return false;
      } finally {
        authPromiseRef.current = null;
        if (alive.current) setSigningIn(false);
      }
    })();

    authPromiseRef.current = run;
    return run;
  }, [handleIncompletePayment]);

  const runAuth = useCallback(() => {
    void authenticate();
  }, [authenticate]);

  /** 상품 금액·메모는 서버 카탈로그(lib/piProducts.ts)에서만 가져온다. */
  const payProduct = useCallback(
    async (productId: ProductId): Promise<PiPayOutcome> => {
      const product = findProduct(productId);
      if (!product) return { status: "failed", reason: "unknown_product" };

      const pi = typeof window !== "undefined" ? window.Pi : undefined;
      if (status !== "ready" || !pi || typeof pi.createPayment !== "function") {
        return { status: "unavailable", reason: "pi_browser_only" };
      }
      if (paying.current) return { status: "failed", reason: "payment_in_progress" };

      // 아직 payments 스코프 인증 전이면 결제 전에 먼저 인증한다(없으면 SDK가 즉시 거부한다).
      if (!accessTokenRef.current && !(await authenticate())) {
        setPaymentError("pi_auth_required");
        return { status: "failed", reason: "pi_auth_required" };
      }

      paying.current = true;
      setPayingProductId(product.id);
      setPaymentError(null);

      return new Promise<PiPayOutcome>((resolve) => {
        let settled = false;
        const finish = (outcome: PiPayOutcome) => {
          if (settled) return;
          settled = true;
          paying.current = false;
          if (alive.current) {
            setPayingProductId(null);
            if (outcome.status === "paid") {
              setEntitlements((prev) => mergeEntitlements(prev, outcome.entitlements));
              setEntitlementsReady(true);
            }
            if (outcome.status === "failed" || outcome.status === "unavailable") {
              setPaymentError(outcome.reason);
            }
          }
          resolve(outcome);
        };

        try {
          pi.createPayment!(
            {
              amount: product.amount,
              memo: product.memo,
              metadata: { productId: product.id },
            },
            {
              onReadyForServerApproval: (paymentId: string) => {
                // 서버가 Pi에서 결제를 다시 조회해 검증하고 승인한다.
                // 승인이 실패하면 Pi Browser는 이유 없이 "The payment did not complete"만 보여 주므로
                // 여기서 먼저 끊고 사유 코드를 화면에 남긴다.
                void (async () => {
                  const result = await postJson("/api/pi/payments/approve", {
                    paymentId,
                    productId: product.id,
                  });
                  if (result.ok) return;
                  const error =
                    result.data && typeof result.data.error === "string" ? result.data.error : "";
                  if (UNAVAILABLE_ERRORS.has(error)) {
                    finish({ status: "unavailable", reason: "payment_unavailable" });
                    return;
                  }
                  finish({ status: "failed", reason: error || `approve_failed_${result.status}` });
                })();
              },
              onReadyForServerCompletion: (paymentId: string, txid: string) => {
                void (async () => {
                  const result = await postJson("/api/pi/payments/complete", { paymentId, txid });
                  const next = result.data ? readEntitlements(result.data.entitlements) : null;
                  if (result.ok && next) {
                    finish({ status: "paid", productId: product.id, entitlements: next });
                    return;
                  }
                  const error =
                    result.data && typeof result.data.error === "string" ? result.data.error : "";
                  if (UNAVAILABLE_ERRORS.has(error)) {
                    finish({ status: "unavailable", reason: "payment_unavailable" });
                    return;
                  }
                  finish({ status: "failed", reason: error || "complete_failed" });
                })();
              },
              onCancel: () => finish({ status: "cancelled" }),
              onError: (error?: Error) =>
                finish({ status: "failed", reason: readErrorMessage(error) || "payment_error" }),
            },
          );
        } catch (error) {
          finish({ status: "failed", reason: readErrorMessage(error) || "payment_error" });
        }
      });
    },
    [status, authenticate],
  );

  const clearPaymentError = useCallback(() => setPaymentError(null), []);

  useEffect(() => {
    void refreshEntitlements();
  }, [refreshEntitlements]);

  /* 이미 마스터 서명 쿠키를 가진 브라우저(예: /admin을 한 번 연 뒤)는 바로 마스터로 인식한다. */
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/session", { cache: "no-store" })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
        if (!cancelled && res.ok && record && record.master === true) setIsMaster(true);
      })
      .catch(() => {
        /* 일반 방문자는 401 — 아무 영향 없음 */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!isPiBrowser()) {
      // 일반 브라우저: 안내 문구만 보여 주고, SDK 초기화는 조용히 시도만 한다(실패해도 화면에 영향 없음).
      setStatus("browser");
      void waitForPi(SDK_WAIT_MS).then((pi) => {
        if (!pi || cancelled) return;
        try {
          pi.init({ version: "2.0", sandbox: piSandboxNow() });
        } catch {
          /* 일반 브라우저에서는 실패해도 무시 */
        }
      });
      return () => {
        cancelled = true;
      };
    }

    void (async () => {
      const pi = await waitForPi(SDK_WAIT_MS);
      if (cancelled || !alive.current) return;
      if (!pi) {
        setStatus("error");
        return;
      }
      try {
        // 호스트가 Testnet이면 sandbox, Mainnet이면 실결제로 초기화한다(현재 SDK는 부모 프레임을 보고 한 번 더 판별한다).
        pi.init({ version: "2.0", sandbox: piSandboxNow() });
      } catch {
        setStatus("error");
        return;
      }
      if (cancelled || !alive.current) return;
      setStatus("ready");
      void runAuth();
    })();

    return () => {
      cancelled = true;
    };
  }, [runAuth]);

  const login = useCallback(() => {
    void runAuth();
  }, [runAuth]);

  return (
    <PiEnvContext.Provider
      value={{
        status,
        user,
        signingIn,
        authError,
        isMaster,
        login,
        entitlements,
        entitlementsReady,
        payingProductId,
        paymentError,
        payProduct,
        clearPaymentError,
      }}
    >
      {children}
    </PiEnvContext.Provider>
  );
}

export function usePiEnv(): PiEnv {
  return useContext(PiEnvContext);
}
