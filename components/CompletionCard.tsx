"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildStats,
  canDoLine,
  colorLabel,
  colorOf,
  designCode,
  gearLabel,
  gearOf,
  robotLabel,
  robotOf,
  styleLabel,
  styleOf,
  type Design,
} from "@/lib/builder";
import type { RobotId } from "@/lib/builder";
import type { Locale } from "@/lib/types";
import RobotRender from "./RobotRender";

/**
 * [나만의 커스텀 로봇 완성 카드] — '조립 완성!'을 누르면 화면 한가운데 뜨는 결과 카드.
 *
 * 카드가 열리면 로봇이 묵직하게 착지하며 네온 스파크가 터지고 홀로그램 스캔 라인이
 * 한 번 훑는다. 평소에는 숨 쉬듯 떠 있고, 로봇을 터치하면 가동음과 함께 짧은
 * 상태 대사가 뜬다(비용 0원 — Web Audio 로 그 자리에서 합성).
 *
 * 모달 폭은 vw/dvw 가 아니라 부모 기준 100% 로 잡는다. Pi 브라우저 iframe 처럼
 * 뷰포트 단위가 실제 화면보다 크게 잡히는 환경에서도 오른쪽 X 버튼과 스탯 숫자가
 * 잘리지 않게 하기 위함이다.
 */

type Props = {
  design: Design;
  mode: "draft" | "saved";
  name: string;
  saved: boolean;
  lang: Locale;
  copy: Record<string, string>;
  onName: (value: string) => void;
  onSave: () => void;
  onCopy: () => void;
  onClose: () => void;
};

const STAT_COLORS: Array<[keyof ReturnType<typeof buildStats>, string]> = [
  ["power", "#ff9a5c"],
  ["armor", "#8fc4ff"],
  ["mobility", "#4fe0b4"],
  ["ai", "#c79bff"],
];

const BOOT_KEY: Record<RobotId, string> = {
  humanoid: "bBootHumanoid",
  home: "bBootHome",
  quadruped: "bBootQuadruped",
  industrial: "bBootIndustrial",
  special: "bBootCombat",
  drone: "bBootDrone",
};

/** 가동음 — 오실레이터 두 개로 짧은 상승음을 만든다. 사용자가 눌렀을 때만 울린다. */
function playBootSound(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.07, now + 0.04);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    master.connect(ctx.destination);

    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(190, now);
    body.frequency.exponentialRampToValueAtTime(780, now + 0.16);
    body.frequency.exponentialRampToValueAtTime(560, now + 0.4);
    body.connect(master);

    const shine = ctx.createOscillator();
    shine.type = "sine";
    shine.frequency.setValueAtTime(940, now + 0.1);
    shine.frequency.exponentialRampToValueAtTime(1560, now + 0.3);
    const shineGain = ctx.createGain();
    shineGain.gain.setValueAtTime(0.0001, now);
    shineGain.gain.exponentialRampToValueAtTime(0.035, now + 0.16);
    shineGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    shine.connect(shineGain);
    shineGain.connect(ctx.destination);

    body.start(now);
    body.stop(now + 0.54);
    shine.start(now + 0.1);
    shine.stop(now + 0.46);
    window.setTimeout(() => {
      void ctx.close();
    }, 900);
  } catch {
    /* 소리가 안 나도 카드는 그대로 동작한다 */
  }
}

export default function CompletionCard({
  design,
  mode,
  name,
  saved,
  lang,
  copy,
  onName,
  onSave,
  onCopy,
  onClose,
}: Props) {
  const stats = buildStats(design.robot, design.style, design.gear);
  const code = designCode(design.robot, design.style, design.gear, design.color);
  const canDo = canDoLine(design.robot, design.style, design.gear, lang);
  const robotType = robotOf(design.robot);
  const style = styleOf(design.style);
  const gear = gearOf(design.gear);
  const suit = colorOf(design.color);

  const [bootLine, setBootLine] = useState<string | null>(null);
  const [tapping, setTapping] = useState(false);
  const [scanTick, setScanTick] = useState(1);
  const tapTimer = useRef<number>(0);
  const bootTimer = useRef<number>(0);

  /* 카드가 열릴 때 한 번 스캔 */
  useEffect(() => {
    const timer = window.setTimeout(() => setScanTick((value) => value + 1), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(tapTimer.current);
      window.clearTimeout(bootTimer.current);
    },
    [],
  );

  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => {
        const angle = (index / 16) * Math.PI * 2 + Math.random() * 0.5;
        const distance = 46 + Math.random() * 62;
        return {
          id: index,
          dx: Math.round(Math.cos(angle) * distance),
          dy: Math.round(Math.sin(angle) * distance * 0.62),
          delay: Math.round(Math.random() * 180),
          size: 4 + Math.random() * 5,
        };
      }),
    [],
  );

  const labels: Record<string, string> = {
    power: copy.bStatPowerOut,
    armor: copy.bStatArmor,
    mobility: copy.bStatMobility,
    ai: copy.bStatAI,
  };

  const wake = () => {
    playBootSound();
    setBootLine(copy[BOOT_KEY[robotType.id]] ?? copy.bCardTitle);
    setScanTick((value) => value + 1);
    window.clearTimeout(bootTimer.current);
    bootTimer.current = window.setTimeout(() => setBootLine(null), 2800);
    setTapping(false);
    window.clearTimeout(tapTimer.current);
    window.requestAnimationFrame(() => {
      setTapping(true);
      tapTimer.current = window.setTimeout(() => setTapping(false), 640);
    });
  };

  return (
    <div className="grCard" role="dialog" aria-modal="true" aria-label={copy.bCardTitle} onClick={onClose}>
      <div className="grCardSheet" onClick={(event) => event.stopPropagation()}>
        <span className="grCardGlow" aria-hidden="true" />
        <button type="button" className="grCardX" onClick={onClose} aria-label={copy.bCardClose}>
          ✕
        </button>

        <header className="grCardHead">
          <span className="grCardKicker">
            <i aria-hidden="true" />
            GLOBAL ROBOT · ASSEMBLY COMPLETE
          </span>
          <h2>{copy.bCardTitle}</h2>
          {mode === "draft" ? (
            <input
              className="grCardName"
              value={name}
              onChange={(event) => onName(event.target.value)}
              placeholder={design.name}
              maxLength={28}
              autoComplete="off"
              aria-label={copy.bNameLabel}
            />
          ) : (
            <p className="grCardNameRO">{design.name}</p>
          )}
          <p className="grCardCode">
            <span>{copy.bCardCode}</span>
            <code>{code}</code>
          </p>
        </header>

        <div className="grCardStage">
          <span className="grCardGrid" aria-hidden="true" />
          <span className="grCardRing" aria-hidden="true" />
          <span key={`land-${scanTick}`} className="grCardShock" aria-hidden="true" />

          <button
            type="button"
            className={`grCardRobot ${tapping ? "tap" : ""}`}
            onClick={wake}
            aria-label={copy.bTapRobot}
          >
            <span className={`grCardRobotFig ${tapping ? "tap" : ""}`}>
              <RobotRender
                variant="card"
                robot={design.robot}
                style={design.style}
                gear={design.gear}
                color={design.color}
                scan={scanTick}
              />
            </span>
            <span key={`scan-${scanTick}`} className="grCardScan" aria-hidden="true" />
            <span className="grCardSparks" aria-hidden="true">
              {sparks.map((spark) => (
                <i
                  key={spark.id}
                  style={{
                    width: spark.size,
                    height: spark.size,
                    animationDelay: `${spark.delay}ms`,
                    ["--dx" as string]: `${spark.dx}px`,
                    ["--dy" as string]: `${spark.dy}px`,
                  }}
                />
              ))}
            </span>
          </button>

          <span className="grCardTag">
            {robotLabel(robotType, lang)} · {colorLabel(suit, lang)}
          </span>
          <span className="grCardTapHint">{copy.bTapRobot}</span>
          <span className={`grCardBoot ${bootLine ? "on" : ""}`} role="status" aria-live="polite">
            {bootLine ?? ""}
          </span>
        </div>

        <ul className="grCardParts">
          <li>
            <i>{copy.bStepRobot}</i>
            <b>{robotLabel(robotType, lang)}</b>
          </li>
          <li>
            <i>{copy.bStyleName}</i>
            <b>{styleLabel(style, lang)}</b>
          </li>
          <li>
            <i>{copy.bGearName}</i>
            <b>{gearLabel(gear, lang)}</b>
          </li>
          <li>
            <i>{copy.bSlotColor}</i>
            <b>{colorLabel(suit, lang)}</b>
            <em className="grCardDot" style={{ background: suit.hex }} />
          </li>
        </ul>

        <ul className="grCardStats">
          {STAT_COLORS.map(([key, hue]) => (
            <li key={key}>
              <span>{labels[key]}</span>
              <i>
                <em style={{ width: `${Math.min(100, stats[key])}%`, background: hue }} />
              </i>
              <b>{stats[key]}</b>
            </li>
          ))}
        </ul>

        <p className="grCardCanDo">
          <span>{copy.bCanDo}</span>
          {canDo}
        </p>

        <div className="grCardBtns">
          <button type="button" className="save" onClick={onSave} disabled={saved}>
            {saved ? `✓ ${copy.bCardSaved}` : `💾 ${copy.bCardSave}`}
          </button>
          <button type="button" className="copy" onClick={onCopy}>
            📋 {copy.bCardCopy}
          </button>
          <button type="button" className="close" onClick={onClose}>
            {copy.bCardClose}
          </button>
        </div>
        <p className="grCardNote">{copy.bCostNote}</p>
      </div>
    </div>
  );
}
