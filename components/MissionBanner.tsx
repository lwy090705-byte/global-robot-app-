"use client";

import { useEffect, useState } from "react";
import { formatClock, loadMissionState, nextReturnMs, readyCount, type MissionState } from "@/lib/missions";
import { mc } from "@/lib/missionI18n";
import { fill } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import { useRank } from "./RankProvider";

/**
 * 홈 상단의 미션 출동소 입구.
 * 출동 중인 수·수령 대기 수·다음 복귀까지 남은 시간을 1초마다 새로 계산해 보여 주고,
 * 누르면 출동소 화면으로 들어간다.
 */
export default function MissionBanner({ lang, onOpen }: { lang: Locale; onOpen: () => void }) {
  const copy = mc(lang);
  const rank = useRank();
  const [state, setState] = useState<MissionState | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setState(loadMissionState());
    setNow(Date.now());
    const timer = window.setInterval(() => {
      setState(loadMissionState());
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const active = state?.dispatches.length ?? 0;
  const ready = state ? readyCount(state, now) : 0;
  const next = state ? nextReturnMs(state, now) : null;

  return (
    <button type="button" className={`msnBanner ${ready > 0 ? "ready" : ""}`} onClick={onOpen}>
      <span className="msnBannerGlow" aria-hidden="true" />
      <span className="msnBannerIcon" aria-hidden="true">
        🛰
        {ready > 0 ? <em>{ready}</em> : null}
      </span>
      <span className="msnBannerText">
        <span className="msnBannerKicker">
          {copy.msnHomeKicker}
          <i>{rank.state.points.toLocaleString("en-US")}P</i>
        </span>
        <b>{copy.msnHomeTitle}</b>
        <span className="msnBannerBody">{copy.msnHomeBody}</span>
        <span className="msnBannerStats">
          <i className={ready > 0 ? "on" : ""}>
            {fill(copy.msnActiveN, { n: active })}
          </i>
          <i className={ready > 0 ? "on" : ""}>{fill(copy.msnReadyN, { n: ready })}</i>
          {next !== null && next > 0 ? <i>{fill(copy.msnNext, { t: formatClock(next) })}</i> : null}
        </span>
        <span className="msnBannerCta">
          {copy.msnHomeCta} <em aria-hidden="true">→</em>
        </span>
      </span>
    </button>
  );
}
