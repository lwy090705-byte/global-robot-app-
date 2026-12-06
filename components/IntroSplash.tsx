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
/** localStorage가 막힌 브라우저를 위한 백업 — sessionStorage 에도 같은 날짜를 남긴다. */
const SEEN_BACKUP_KEY = "gr_intro_seen_v1";
const CUT_MS = 200;
const CUT_COUNT = 10;
const LOGO_MS = CUT_MS * CUT_COUNT; // 2,000ms
const OUT_MS = LOGO_MS + 440; // 2,440ms — 페이드아웃 시작
const DONE_MS = LOGO_MS + 880; // 2,880ms

/** 오프닝 컷 순서: 휴머노이드 → 가정·반려 → 산업·특수. 전부 public/images/robots 의 로컬 사진. */
const SHOT_IDS = [
  "figure03",
  "g1",
  "optimus",
  "atlas",
  "astro",
  "lovot",
  "neo",
  "go2",
  "spot",
  "b2",
] as const;

const SHOTS = SHOT_IDS.map((id) => PHOTOS[id]?.src).filter((src): src is string => Boolean(src));

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 오늘 이미 떴는지 — localStorage 와 sessionStorage 둘 다 확인한다. */
function seenToday(): boolean {
  const today = todayKey();
  try {
    if (localStorage.getItem(SEEN_KEY) === today) return true;
  } catch {
    /* 저장이 막혀도 아래 백업을 본다. */
  }
  try {
    if (sessionStorage.getItem(SEEN_BACKUP_KEY) === today) return true;
  } catch {
    /* 둘 다 막히면 처음으로 본다. */
  }
  return false;
}

/**
 * 오프닝이 화면에 뜨는 순간 호출한다 — 닫기·건너뛰기·끝나기를 기다리지 않는다.
 * 중간에 새로고침하거나 홈으로 이동해도 같은 날 다시 뜨지 않는다.
 */
function markSeen() {
  const today = todayKey();
  try {
    localStorage.setItem(SEEN_KEY, today);
  } catch {
    /* 사생활 보호 모드 등 저장이 막혀도 오프닝 자체는 그대로 진행한다. */
  }
  try {
    sessionStorage.setItem(SEEN_BACKUP_KEY, today);
  } catch {
    /* 위와 같다. */
  }
}

/** ?intro=1 로 들어온 테스트 URL을 정리해, 새로고침해도 강제 재생이 남지 않게 한다. */
function clearForcedParam() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("intro") !== "1") return;
    url.searchParams.delete("intro");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    /* 주소 정리에 실패해도 오프닝 동작에는 영향이 없다. */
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
    clearForcedParam();
    setActive(false);
  }, []);

  /* 첫 진입 판단 — 오늘 이미 봤거나 움직임 줄이기가 켜져 있으면 바로 홈을 보여 준다. */
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("intro") === "1";
    if (forced) {
      // 테스트용 강제 재생은 오늘 기록을 건드리지 않고 한 번만 보여 준다.
      setActive(true);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      markSeen();
      return;
    }
    if (seenToday()) return;
    // 화면에 뜨는 즉시 오늘 날짜를 남긴다 — 중간 새로고침·이동에도 다시 뜨지 않는다.
    markSeen();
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
              loading="eager"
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
