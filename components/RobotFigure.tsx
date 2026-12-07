"use client";

import { type CSSProperties, useMemo } from "react";
import { type PartColors, type Parts, type RobotId, type SlotId, alphaOf, colorOf, partOf, slotColor } from "@/lib/builder";
import { metricOf } from "@/lib/partMetrics";

/**
 * 조립 로봇 피규어 — 부위별 투명 파츠를 격납고 마네킹 위에 실제로 겹쳐 그린다.
 *
 * public/builder/parts-alpha/*.webp 는 background 를 지운 정면 파츠(PNG→WebP)다.
 * 그림마다 붙는 자리(알파 마스크의 위·아래 무게중심)를 계측해 두었으므로
 * (lib/partMetrics.ts, tools/gr_build_parts_alpha.py 가 생성),
 * 부위를 갈아 끼워도 목·어깨·고관절에서 어긋나지 않는다.
 *
 * 좌표는 모두 "정사각 조립판" 대비 %다. 컨테이너가 납작하든 길쭉하든
 * .rigSq 가 min(가로, 세로) 정사각형을 잡아 주므로 비율이 찌그러지지 않는다.
 */

/* ── 파츠별 조립 높이 (조립판 높이 대비 %) ─────────────────────── */
const SIZE: Record<string, number> = {
  /* 머리 */
  visor: 17, scan: 16.5, screen: 16, cmd: 18, knight: 17.5, stealth: 15.5, cyclops: 16.5, titanh: 18,
  /* 몸통 */
  slim: 29, round: 28, tank: 28.5, aero: 28, reactor: 29, hex: 29, orb: 26, titanb: 31,
  /* 팔 */
  hand: 28, tool: 27, lift: 28, grapple: 28, dual: 27, beam: 26, claw: 28, blade: 30,
  /* 다리 · 이동 */
  biped: 36, wheel: 20, quad: 25, spider: 32, track: 15, mecha: 37, hover: 19, spring: 30,
  /* 특수 모듈 */
  core: 10, sense: 9, shield: 11, radar: 10, jammer: 10, drone: 8, thruster: 10, wing: 12,
};

/** 조립판 가로/세로 비율 — 로봇 실루엣(어깨~발)에 맞춘 좁은 판.
 *  세로가 긴 휴대폰 화면에서도 로봇이 화면 높이를 꽉 쓴다. */
const BOX_AR = 0.64;

/** 세로 단위(u, 조립판 높이 %)를 가로 %로 바꾼다. */
function X(offsetFromCenter: number): number {
  return 50 + offsetFromCenter / BOX_AR;
}

/** 몸통·머리·다리 기본값 */
const FALLBACK_H: Record<SlotId, number> = { head: 16, body: 27, arm: 26, leg: 32, module: 10 };

/** 골격 — 조립판 % */
const SK = {
  floor: 97,
  neckGap: 1.1,
  armIn: 0.86,
  armOut: 6,
  legIn: 2.4,
};

type Piece = {
  slot: SlotId;
  partId: string;
  /** 붙는 지점 (조립판 %) */
  tx: number;
  ty: number;
  /** 그림 안 앵커 (0~1) */
  ax: number;
  ay: number;
  /** 높이 (조립판 %) */
  h: number;
  mirror?: boolean;
  rot?: number;
  o?: number;
  z: number;
  /** 이 조각에 칠할 색 id */
  color: string;
};

function fileOf(img: string): string {
  return img.split("/").pop()!.replace(/\.(png|webp)$/, "");
}

/** 조립 순서: 뒤 → 앞. 색은 부위별 지정(partColors)을 우선한다. */
export function rigPieces(parts: Parts, baseColor: string, partColors?: PartColors): Piece[] {
  const body = partOf("body", parts.body);
  const head = partOf("head", parts.head);
  const arm = partOf("arm", parts.arm);
  const leg = partOf("leg", parts.leg);
  const module = partOf("module", parts.module);

  const bodyFile = fileOf(body.img);
  const bodyM = metricOf(bodyFile);
  const bodyH = SIZE[body.id] ?? FALLBACK_H.body;
  const bodyW = bodyH * bodyM.aspect;
  const legH = SIZE[leg.id] ?? FALLBACK_H.leg;
  const legM = metricOf(fileOf(leg.img));
  const legW = legH * legM.aspect;
  const armH = SIZE[arm.id] ?? FALLBACK_H.arm;
  const armW = armH * metricOf(fileOf(arm.img)).aspect;
  const headH = SIZE[head.id] ?? FALLBACK_H.head;
  const headM = metricOf(fileOf(head.img));

  /* 발이 조립판 바닥에 닿도록 골반 높이를 잡는다. */
  const pelvisY = SK.floor - legH;
  const bodyBottom = pelvisY + 0.4;
  const bodyTop = bodyBottom - bodyH;
  const neckY = bodyTop + SK.neckGap;
  const shoulderY = bodyTop + bodyH * 0.12;
  const shoulderX = Math.max(7.5, (bodyW * 0.5) * SK.armIn + armW * 0.12);
  const hipX = Math.max(6.4, legW * 0.9 + 1.4);

  const colorOfSlot = (slot: SlotId) => slotColor(slot, baseColor as never, partColors).id;

  const pieces: Piece[] = [];

  /* 다리 — 좌우 한 쌍. 위쪽(고관절)에서 살짝 안쪽으로 모은다. */
  for (const side of [-1, 1]) {
    pieces.push({
      slot: "leg",
      partId: leg.id,
      tx: X(side * hipX),
      ty: pelvisY - 1.2,
      ax: legM.topX,
      ay: 0,
      h: legH,
      mirror: side > 0,
      rot: -SK.legIn,
      z: 12,
      color: colorOfSlot("leg"),
    });
  }

  /* 4족 — 뒤쪽 다리 한 쌍을 더 세워 네 발로 */
  if (leg.id === "quad") {
    for (const side of [-1, 1]) {
      pieces.unshift({
        slot: "leg",
        partId: leg.id,
        tx: X(side * (hipX + 6.5)),
        ty: pelvisY - 1.5,
        ax: legM.topX,
        ay: 0,
        h: legH * 0.82,
        mirror: side > 0,
        o: 0.62,
        z: 8,
        color: colorOfSlot("leg"),
      });
    }
  }

  /* 등 뒤 모듈 — 스러스터 · 에너지 윙 */
  if (module.id === "thruster" || module.id === "wing") {
    const modH = SIZE[module.id] ?? FALLBACK_H.module;
    for (const side of [-1, 1]) {
      pieces.push({
        slot: "module",
        partId: module.id,
        tx: X(side * (bodyW * 0.3)),
        ty: bodyTop + bodyH * 0.22,
        ax: 0.5,
        ay: 0.5,
        h: modH,
        mirror: side > 0,
        o: 0.9,
        z: 4,
        color: colorOfSlot("module"),
      });
    }
  }

  /* 팔 — 어깨에 붙이고 살짝 바깥으로 벌린다. */
  for (const side of [-1, 1]) {
    pieces.push({
      slot: "arm",
      partId: arm.id,
      tx: X(side * shoulderX),
      ty: shoulderY,
      ax: metricOf(fileOf(arm.img)).topX,
      ay: 0,
      h: armH,
      mirror: side > 0,
      rot: SK.armOut,
      z: 24,
      color: colorOfSlot("arm"),
    });
  }

  /* 몸통 — 골반 위에 앉힌다. */
  pieces.push({
    slot: "body",
    partId: body.id,
    tx: 50,
    ty: bodyTop,
    ax: bodyM.topX,
    ay: 0,
    h: bodyH,
    z: 26,
    color: colorOfSlot("body"),
  });

  /* 머리 — 몸통 목 위에 얹는다. */
  pieces.push({
    slot: "head",
    partId: head.id,
    tx: 50,
    ty: neckY,
    ax: headM.botX,
    ay: 1,
    h: headH,
    z: 34,
    color: colorOfSlot("head"),
  });

  /* 특수 모듈 — 가슴 한가운데 */
  if (module.id !== "thruster" && module.id !== "wing") {
    const modH = SIZE[module.id] ?? FALLBACK_H.module;
    pieces.push({
      slot: "module",
      partId: module.id,
      tx: 50,
      ty: bodyTop + bodyH * 0.42,
      ax: 0.5,
      ay: 0.5,
      h: modH,
      z: 40,
      color: colorOfSlot("module"),
    });
  }

  return pieces;
}

/** 골격선 — 파츠가 올라가기 전의 마네킹. */
function Mannequin() {
  return (
    <svg className="rigFrame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g className="rigFrameLine">
        <ellipse cx="50" cy="13" rx="8.6" ry="10.4" />
        <path d="M42.5 22.5 L43.6 25.5 M57.5 22.5 L56.4 25.5" />
        <path d="M38 25.5 H62 L64.6 38 L61 49 H39 L35.4 38 Z" />
        <path d="M41 49 H59 L57 55 H43 Z" />
        <path d="M38.2 27.5 L27 35 L24 49" />
        <path d="M61.8 27.5 L73 35 L76 49" />
        <path d="M44.6 55 L43.2 68 L44 84" />
        <path d="M55.4 55 L56.8 68 L56 84" />
        <ellipse cx="50" cy="86.5" rx="19" ry="3.6" />
      </g>
      <g className="rigFrameDot">
        <circle cx="50" cy="25" r="0.9" />
        <circle cx="38.2" cy="27.5" r="0.9" />
        <circle cx="61.8" cy="27.5" r="0.9" />
        <circle cx="44.6" cy="55" r="0.9" />
        <circle cx="55.4" cy="55" r="0.9" />
      </g>
      <path className="rigFrameSpine" d="M50 3.4 L50 84" />
      <path className="rigFrameSpine" d="M31 86.5 H69" />
    </svg>
  );
}

/** #rrggbb + 알파 → rgba() */
function hexA(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const n = Number.parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 한 조각에 입히는 색 변수 — 부위별 색이 다르면 조각마다 다르게 칠한다. */
function tintVars(hex: string, rig: string, tint: string): CSSProperties {
  return {
    "--rigAccent": hex,
    "--rigGlow": hexA(hex, 0.62),
    "--rigSoft": hexA(hex, 0.26),
    "--rigLine": hexA(hex, 0.34),
    "--rigFilter": rig,
    "--rigTint": tint.includes("gradient") ? tint : `linear-gradient(${tint}, ${tint})`,
  } as CSSProperties;
}

type Props = {
  parts: Parts;
  color: string;
  partColors?: PartColors;
  robot: RobotId;
  flashSlot?: SlotId | null;
  flashTick?: number;
  variant?: "stage" | "card" | "mini";
  showFrame?: boolean;
  className?: string;
};

export default function RobotFigure({
  parts,
  color,
  partColors,
  flashSlot,
  flashTick = 0,
  variant = "stage",
  showFrame = true,
  className = "",
}: Props) {
  const pieces = useMemo(() => rigPieces(parts, color, partColors), [parts, color, partColors]);
  const suit = colorOf(color);

  /* 고관절 — 몸통 아래·다리 위를 잇는 연결 조인트. 파츠가 바뀌어도 늘 같은 자리. */
  const hip = useMemo(() => {
    const bodyH = SIZE[partOf("body", parts.body).id] ?? FALLBACK_H.body;
    const legH = SIZE[partOf("leg", parts.leg).id] ?? FALLBACK_H.leg;
    const bodyW = bodyH * metricOf(fileOf(partOf("body", parts.body).img)).aspect;
    const legW = legH * metricOf(fileOf(partOf("leg", parts.leg).img)).aspect;
    const pelvisY = SK.floor - legH;
    return {
      y: pelvisY - 0.9,
      bottom: pelvisY + 0.4,
      bodyW,
      w: Math.max(16, bodyW * 0.9),
      hipX: Math.max(6.4, legW * 0.9 + 1.4),
      color: slotColor("leg", color as never, partColors).hex,
    };
  }, [parts, color, partColors]);

  return (
    <div className={`rig rig-${variant} ${className}`} style={tintVars(suit.hex, suit.rig, suit.tint)}>
      <span className="rigAura" aria-hidden="true" />
      <div className="rigSq">
        {showFrame ? <Mannequin /> : null}
        <span className="rigBeam" aria-hidden="true" />

        {pieces.map((piece, index) => {
          const src = alphaOf(partOf(piece.slot, piece.partId));
          const partSuit = colorOf(piece.color);
          const flashing = flashSlot === piece.slot;
          return (
            <span
              key={`${piece.slot}-${piece.partId}-${index}-${flashing ? flashTick : 0}`}
              className={`rigPart rigSlot-${piece.slot} ${flashing ? "clack" : ""}`}
              style={
                {
                  left: `${piece.tx}%`,
                  top: `${piece.ty}%`,
                  height: `${piece.h}%`,
                  zIndex: piece.z,
                  opacity: piece.o ?? 1,
                  transformOrigin: `${piece.ax * 100}% ${piece.ay * 100}%`,
                  transform: `translate(${-piece.ax * 100}%, ${-piece.ay * 100}%) scaleX(${
                    piece.mirror ? -1 : 1
                  })${piece.rot ? ` rotate(${piece.rot}deg)` : ""}`,
                  ...tintVars(partSuit.hex, partSuit.rig, partSuit.tint),
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" decoding="async" draggable={false} />
              <span className="rigPartTint" aria-hidden="true" style={{ "--rigMask": `url(${src})` } as CSSProperties} />
            </span>
          );
        })}

        {/* 허리 연결 조인트 — 몸통과 다리 사이 이음매를 얇게 메운다 */}
        <svg className="rigJoint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="rigWaist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#04101c" stopOpacity="0" />
              <stop offset="62%" stopColor="#04101c" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#030b14" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <rect
            x={50 - (hip.bodyW * 0.52) / BOX_AR}
            y={hip.bottom - 4.4}
            width={(hip.bodyW * 1.04) / BOX_AR}
            height="4.4"
            fill="url(#rigWaist)"
          />
          <rect
            x={50 - (hip.w * 0.42) / BOX_AR}
            y={hip.y}
            width={(hip.w * 0.84) / BOX_AR}
            height="1.5"
            rx="0.75"
            fill="rgba(6, 17, 30, 0.92)"
          />
          <circle cx={50 - hip.hipX / BOX_AR} cy={hip.y + 0.75} r="0.7" fill={hip.color} fillOpacity="0.5" />
          <circle cx={50 + hip.hipX / BOX_AR} cy={hip.y + 0.75} r="0.7" fill={hip.color} fillOpacity="0.5" />
        </svg>

        <span className="rigTint" aria-hidden="true" />
        <span className="rigBase" aria-hidden="true" />
      </div>
    </div>
  );
}
