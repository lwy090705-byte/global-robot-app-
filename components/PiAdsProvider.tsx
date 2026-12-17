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
import { usePiEnv } from "./PiProvider";
import {
  createAdGate,
  detectAdNetwork,
  markAdsUnavailable,
  noteAdShown,
  shouldShowAd,
  showInterstitialAd,
  type AdGateReason,
  type AdNetworkSupport,
} from "@/lib/piAds";

type PiAdsValue = {
  /** 광고 지원 여부. unknown이면 아직 확인 중이고, 그동안 광고는 띄우지 않는다. */
  support: AdNetworkSupport;
  /** 이번 세션에 실제로 표시되어 닫힌 광고 수 */
  shown: number;
  /**
   * 조건(주기·간격·세션 상한·지원 여부)이 맞으면 전면 광고를 띄운다.
   * 기다리지 않고 즉시 반환하므로 화면 전환은 광고와 무관하게 진행된다.
   * 지원하지 않거나 준비되지 않았으면 아무 일도 일어나지 않는다.
   */
  maybeShow: (reason: AdGateReason) => void;
};

const PiAdsContext = createContext<PiAdsValue>({
  support: "unknown",
  shown: 0,
  maybeShow: () => {},
});

/**
 * Pi Ad Network 전면 광고를 화면 전환 지점에 붙인다.
 *
 * PiProvider 안쪽에 있어야 한다(광고는 Pi Browser에서 SDK 초기화가 끝난 뒤에만 시도한다).
 * 광고 때문에 앱이 느려지거나 막히면 안 되므로, 확인·요청·표시 모두 시간 제한을 두고
 * 실패는 조용히 삼킨다.
 */
export function PiAdsProvider({ children }: { children: ReactNode }) {
  const pi = usePiEnv();
  const [support, setSupport] = useState<AdNetworkSupport>("unknown");
  const [shown, setShown] = useState(0);
  const gate = useRef(createAdGate());
  const supportRef = useRef<AdNetworkSupport>("unknown");

  useEffect(() => {
    supportRef.current = support;
  }, [support]);

  useEffect(() => {
    if (pi.status !== "ready") {
      // Pi Browser가 아니거나 SDK 초기화 전 — 광고는 시도하지 않는다.
      if (pi.status === "browser") {
        supportRef.current = "unsupported";
        markAdsUnavailable("not_pi_browser");
        setSupport("unsupported");
      }
      return;
    }
    let alive = true;
    void detectAdNetwork().then((next) => {
      if (!alive) return;
      supportRef.current = next;
      setSupport(next);
    });
    return () => {
      alive = false;
    };
  }, [pi.status]);

  const maybeShow = useCallback((reason: AdGateReason) => {
    // 지원이 확인되지 않았으면(미지원·확인 중) 광고 요청 자체를 하지 않는다.
    if (supportRef.current !== "supported") {
      shouldShowAd(gate.current, reason); // 주기 카운터만 갱신
      return;
    }
    if (!shouldShowAd(gate.current, reason)) return;

    void showInterstitialAd().then((outcome) => {
      if (!outcome.shown) return;
      noteAdShown(gate.current);
      setShown(gate.current.shownCount);
    });
  }, []);

  return (
    <PiAdsContext.Provider value={{ support, shown, maybeShow }}>{children}</PiAdsContext.Provider>
  );
}

export function usePiAds(): PiAdsValue {
  return useContext(PiAdsContext);
}
