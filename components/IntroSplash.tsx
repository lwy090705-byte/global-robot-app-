"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTOS } from "@/lib/photos";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { GlobeMark } from "./icons";

/**
 * 앱 첫 진입 오프닝 — 실제 로봇 사진 10장이 0.2초 간격으로 스쳐 지나간 뒤
 * 로고가 떠오르고 홈으로 넘어간다(총 ~2.9초).
 * 하루 한 번만 뜨고, 주소에 ?intro=1 을 붙이면 언제든 다시 볼 수 있다.
 */

const SEEN_KEY = "gr_intro_seen_v1";
const CUT_MS = 200;
const CUT_COUNT = 10;
const LOGO_MS = CUT_MS * CUT_COUNT; // 2,000ms
const OUT_MS = LOGO_MS + 440; // 2,440ms — 페이드아웃 시작
const DONE_MS = LOGO_MS + 880; // 2,880ms

/** 오프닝 컷 순서: 휴머노이드 → 반려·가정 → 산업·특수. 전부 public/images/robots 의 로컬 사진. */
const SHOT_IDS = [
  "atlas",
  "figure03",
  "optimus",
  "g1",
  "neo",
  "lovot",
  "astro",
  "go2",
  "spot",
  "b2",
] as const;

const SHOTS = SHOT_IDS.map((id) => PHOTOS[id]?.src).filter((src): src is string => Boolean(src));

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, todayKey());
  } catch {
    /* 사생활 보호 모드 등 저장이 막혀도 오프닝 자체는 그대로 진행한다. */
  }
}

type Phase = "cuts" | "logo" | "out";

export default function IntroSplash({ lang }: { lang: Locale }) {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("cuts");
  const [frame, setFrame] = useState(0);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    markSeen();
    setActive(false);
  }, []);

  /* 첫 진입 판단 — 오늘 이미 봤거나 움직임 줄이기가 켜져 있으면 바로 홈을 보여 준다. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      markSeen();
      return;
    }
    const forced = new URLSearchParams(window.location.search).get("intro") === "1";
    let seenToday = false;
    try {
      seenToday = localStorage.getItem(SEEN_KEY) === todayKey();
    } catch {
      seenToday = false;
    }
    if (seenToday && !forced) return;
    setActive(true);
  }, []);

  /* 연출 타임라인. active 가 켜진 시점부터 센다. */
  useEffect(() => {
    if (!active) return;
    const ids: number[] = [];
    for (let i = 1; i < CUT_COUNT; i += 1) ids.push(window.setTimeout(() => setFrame(i), i * CUT_MS));
    ids.push(window.setTimeout(() => setPhase("logo"), LOGO_MS));
    ids.push(window.setTimeout(() => setPhase("out"), OUT_MS));
    ids.push(window.setTimeout(finish, DONE_MS));
    timers.current = ids;
    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      if (timers.current === ids) timers.current = [];
    };
  }, [active, finish]);

  /* Esc 로도 닫는다. */
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, finish]);

  if (!active) return null;

  const copy = t(lang);

  return (
    <div className={`introSplash ${phase}`} role="dialog" aria-modal="true" aria-label="GLOBAL ROBOT HUB">
      <div className="introStage" aria-hidden="true">
        {SHOTS.map((src, i) => (
          <span key={src} className={`introShot ${i === frame ? "on" : ""}`}>
            <img
              src={src}
              alt=""
              width={1024}
              height={1024}
              loading={i < 5 ? "eager" : "lazy"}
              fetchPriority={i < 5 ? "high" : "low"}
              decoding="async"
            />
          </span>
        ))}
        <span className="introDuo" />
        <span className="introGrid" />
        <span className="introScanlines" />
        <span className="introBeam" />
        <span className="introVignette" />
      </div>

      <div className="introGlow" aria-hidden="true" />

      <div className="introLockup">
        <span className="introMark" aria-hidden="true">
          <GlobeMark />
        </span>
        <span className="introWordmark">
          <span>GLOBAL</span>
          <span>ROBOT HUB</span>
        </span>
        <span className="introRule" aria-hidden="true" />
        <span className="introTagline">20+ Verified Robots · Live Pi &amp; Price</span>
      </div>

      <button type="button" className="introSkip" onClick={finish}>
        {copy.introSkip}
        <span aria-hidden="true">›</span>
      </button>

      <span className="introBar" aria-hidden="true" />
    </div>
  );
}
