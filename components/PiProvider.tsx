"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type PiEnvStatus = "checking" | "browser" | "ready" | "error";

type PiEnv = {
  /** checking: 아직 판별 전, browser: 일반 브라우저, ready: Pi Browser에서 SDK 초기화 완료, error: 로드 실패 */
  status: PiEnvStatus;
};

const PiEnvContext = createContext<PiEnv>({ status: "checking" });

const SDK_SRC = "https://sdk.minepi.com/pi-sdk.js";

/**
 * Pi Browser에서만 Pi SDK를 불러온다.
 * 일반 브라우저에서는 스크립트를 요청조차 하지 않으므로 앱은 아무 영향 없이 동작한다.
 * develop.pinet.com 연결 시 이 상태값만 확인하면 결제·로그인을 붙일 수 있다.
 */
export function PiProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PiEnvStatus>("checking");

  useEffect(() => {
    const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
    const inPiBrowser = /PiBrowser/i.test(ua) || /Pi\s?Browser/i.test(ua);

    if (!inPiBrowser) {
      setStatus("browser");
      return;
    }

    const initSdk = () => {
      const Pi = window.Pi;
      if (!Pi || typeof Pi.init !== "function") {
        setStatus("error");
        return;
      }
      try {
        Pi.init({
          version: "2.0",
          sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === "true",
        });
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    };

    if (window.Pi) {
      initSdk();
      return;
    }

    const existing = document.getElementById("pi-sdk") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", initSdk, { once: true });
      existing.addEventListener("error", () => setStatus("error"), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "pi-sdk";
    script.src = SDK_SRC;
    script.async = true;
    script.addEventListener("load", initSdk, { once: true });
    script.addEventListener("error", () => setStatus("error"), { once: true });
    document.head.appendChild(script);
  }, []);

  return <PiEnvContext.Provider value={{ status }}>{children}</PiEnvContext.Provider>;
}

export function usePiEnv(): PiEnv {
  return useContext(PiEnvContext);
}
