"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type PiEnvStatus = "checking" | "browser" | "ready" | "error";

/** App Studio가 검증해 준 사용자 정보. 브라우저가 준 uid/username은 쓰지 않는다. */
export type PiUser = { uid: string; username: string };

type PiEnv = {
  /** checking: 아직 판별 전, browser: 일반 브라우저, ready: Pi Browser에서 SDK 초기화 완료, error: 로드 실패 */
  status: PiEnvStatus;
  /** 서버(App Studio) 검증을 통과한 Pi 사용자. 없으면 null */
  user: PiUser | null;
  signingIn: boolean;
  authError: string | null;
  login: () => void;
};

const PiEnvContext = createContext<PiEnv>({
  status: "checking",
  user: null,
  signingIn: false,
  authError: null,
  login: () => {},
});

const SDK_WAIT_MS = 8000;
const AUTH_TIMEOUT_MS = 30000;

function isPiBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /PiBrowser/i.test(navigator.userAgent) || /Pi\s?Browser/i.test(navigator.userAgent);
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

/** 진행 중인 결제가 남아 있을 때 Pi가 호출한다. 이 앱은 아직 결제가 없어 기록만 남긴다. */
function onIncompletePaymentFound(payment: unknown) {
  console.warn("[Pi] incomplete payment found", payment);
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
  const record = typeof user === "object" && user !== null ? (user as Record<string, unknown>) : null;
  const uid = record && typeof record.uid === "string" ? record.uid : "";
  const username = record && typeof record.username === "string" ? record.username : "";
  if (!res.ok || !uid || !username) throw new Error("pi_login_failed");
  return { uid, username };
}

/**
 * Pi Browser에서 Pi SDK를 초기화하고 Pi.authenticate로 accessToken을 받아
 * 서버(/api/pi/login)에서 App Studio 검증을 거친 username만 화면에 쓴다.
 * 일반 브라우저에서는 SDK를 초기화만 조용히 시도하고 로그인은 하지 않는다.
 */
export function PiProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PiEnvStatus>("checking");
  const [user, setUser] = useState<PiUser | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const runAuth = useCallback(async () => {
    if (!alive.current) return;
    const pi = window.Pi;
    if (!pi || typeof pi.authenticate !== "function") {
      setAuthError("Pi SDK를 사용할 수 없습니다.");
      return;
    }
    setSigningIn(true);
    setAuthError(null);
    try {
      const auth = await withTimeout(pi.authenticate(["username"], onIncompletePaymentFound), AUTH_TIMEOUT_MS);
      // 브라우저가 준 user(uid/username)는 신뢰하지 않고 accessToken만 쓴다.
      const accessToken = auth && typeof auth.accessToken === "string" ? auth.accessToken : "";
      if (!accessToken) throw new Error("pi_no_access_token");
      const verified = await exchangeAccessToken(accessToken);
      if (alive.current) setUser(verified);
    } catch {
      if (alive.current) setAuthError("Pi 로그인에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      if (alive.current) setSigningIn(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!isPiBrowser()) {
      // 일반 브라우저: 안내 문구만 보여 주고, SDK 초기화는 조용히 시도만 한다(실패해도 화면에 영향 없음).
      setStatus("browser");
      void waitForPi(SDK_WAIT_MS).then((pi) => {
        if (!pi || cancelled) return;
        try {
          pi.init({ version: "2.0" });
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
        // sandbox 옵션은 넘기지 않는다 — App Studio 환경을 SDK가 자동 감지한다.
        pi.init({ version: "2.0" });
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
    <PiEnvContext.Provider value={{ status, user, signingIn, authError, login }}>
      {children}
    </PiEnvContext.Provider>
  );
}

export function usePiEnv(): PiEnv {
  return useContext(PiEnvContext);
}
