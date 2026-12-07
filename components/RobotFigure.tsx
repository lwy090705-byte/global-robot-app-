"use client";

import { type CSSProperties, useMemo } from "react";
import { type Parts, type RobotId, type SlotId, alphaOf, colorOf, partOf } from "@/lib/builder";

/**
 * 조립 로봇 피규어 — 부위별 투명 파츠를 격납고 마네킹 위에 실제로 겹쳐 그린다.
 *
 * public/builder/parts-alpha/*.webp 는 배경을 지운 파츠(PNG→WebP)다.
 * 각 파츠는 자기 그림 안의 '붙는 자리'(머리·몸통은 목, 팔은 어깨, 다리는 고관절)를
 * 앵커로 삼아 골격의 같은 지점에 고정되므로, 부위를 갈아 끼워도 어긋나지 않는다.
 * 좌표는 모두 컨테이너 대비 %라 스테이지 · 완성 카드 · 격납고 미리보기에서 같은 배치가 축소된다.
 */

/** 파츠 그림 안에서 붙는 자리 (0~1). 투명 여백까지 계산한 실측값. */
type Anchor = { ax: number; ay: number };

const TOP: Record<string, Anchor> = {
  arm_beam: { ax: 0.85, ay: 0.02 },
  arm_hand: { ax: 0.87, ay: 0.01 },
  arm_lift: { ax: 0.62, ay: 0.01 },
  arm_tool: { ax: 0.72, ay: 0.01 },
  body_reactor: { ax: 0.53, ay: 0.01 },
  body_round: { ax: 0.53, ay: 0.01 },
  body_slim: { ax: 0.52, ay: 0.01 },
  body_tank: { ax: 0.52, ay: 0.01 },
  head_cmd: { ax: 0.52, ay: 0.01 },
  head_scan: { ax: 0.76, ay: 0.01 },
  head_screen: { ax: 0.5, ay: 0.01 },
  head_visor: { ax: 0.52, ay: 0.01 },
  leg_biped: { ax: 0.5, ay: 0.01 },
  leg_quad: { ax: 0.41, ay: 0.01 },
  leg_track: { ax: 0.74, ay: 0.02 },
  leg_wheel: { ax: 0.75, ay: 0.01 },
  mod_core: { ax: 0.43, ay: 0.01 },
  mod_scan: { ax: 0.45, ay: 0.01 },
  mod_shield: { ax: 0.52, ay: 0.02 },
  mod_thruster: { ax: 0.54, ay: 0.02 },
};

const BOTTOM: Record<string, Anchor> = {
  arm_beam: { ax: 0.22, ay: 0.98 },
  arm_hand: { ax: 0.25, ay: 0.99 },
  arm_lift: { ax: 0.33, ay: 0.99 },
  arm_tool: { ax: 0.2, ay: 0.99 },
  body_reactor: { ax: 0.47, ay: 0.99 },
  body_round: { ax: 0.53, ay: 0.99 },
  body_slim: { ax: 0.45, ay: 0.99 },
  body_tank: { ax: 0.48, ay: 0.99 },
  head_cmd: { ax: 0.33, ay: 0.99 },
  head_scan: { ax: 0.48, ay: 0.99 },
  head_screen: { ax: 0.39, ay: 0.99 },
  head_visor: { ax: 0.65, ay: 0.99 },
  leg_biped: { ax: 0.45, ay: 1.0 },
  leg_quad: { ax: 0.8, ay: 0.99 },
  leg_track: { ax: 0.23, ay: 0.98 },
  leg_wheel: { ax: 0.53, ay: 0.99 },
  mod_core: { ax: 0.5, ay: 0.99 },
  mod_scan: { ax: 0.51, ay: 0.99 },
  mod_shield: { ax: 0.44, ay: 0.98 },
  mod_thruster: { ax: 0.53, ay: 1.0 },
};

/** 파츠별 크기(%) · 자리 보정 */
const SIZE: Record<string, { h: number; rot?: number; dx?: number; dy?: number }> = {
  /* 머리 */
  visor: { h: 21 },
  scan: { h: 20 },
  screen: { h: 21 },
  cmd: { h: 23 },

  /* 몸통 */
  slim: { h: 32 },
  tank: { h: 28 },
  round: { h: 26 },
  reactor: { h: 25 },

  /* 팔 */
  hand: { h: 23 },
  tool: { h: 21 },
  lift: { h: 25 },
  beam: { h: 19 },

  /* 다리 · 이동 */
  biped: { h: 34 },
  wheel: { h: 21 },
  quad: { h: 24 },
  track: { h: 13, dy: 0 },

  /* 특수 모듈 */
  core: { h: 11 },
  sense: { h: 9 },
  shield: { h: 14 },
  thruster: { h: 12 },
};

/** 다리 파츠별 두 다리 간격(% of 컨테이너 너비) */
const SPREAD: Record<string, number> = { biped: 7.5, wheel: 8.5, quad: 12, track: 11 };

/** 골격 — 목 · 어깨 · 골반의 위치(%) */
const SK = {
  neckY: 25,
  shoulderY: 0.14,
  shoulderX: 12.5,
  pelvisY: 0.92,
  floorY: 85,
  armRot: 20,
};

type Piece = {
  slot: SlotId;
  partId: string;
  /** 붙는 지점 (컨테이너 %) */
  tx: number;
  ty: number;
  /** 그림 안 앵커 (0~1) */
  ax: number;
  ay: number;
  h: number;
  mirror?: boolean;
  rot?: number;
  o?: number;
  z: number;
};

function topOf(file: string): Anchor {
  return TOP[file] ?? { ax: 0.5, ay: 0.01 };
}

function bottomOf(file: string): Anchor {
  return BOTTOM[file] ?? { ax: 0.5, ay: 0.99 };
}

/** 조립 순서: 뒤 → 앞 */
export function rigPieces(parts: Parts): Piece[] {
  const body = partOf("body", parts.body);
  const head = partOf("head", parts.head);
  const arm = partOf("arm", parts.arm);
  const leg = partOf("leg", parts.leg);
  const module = partOf("module", parts.module);

  const bodyFile = body.img.split("/").pop()!.replace(".png", "");
  const bodySize = SIZE[body.id] ?? { h: 32 };
  const legSize = SIZE[leg.id] ?? { h: 30 };

  /* 발이 격납고 바닥에 닿도록 골반 높이를 정한다.
     다리가 짧은 파츠(궤도·휠)를 골라도 몸통이 허공에 뜨지 않는다. */
  const pelvisY = SK.floorY - legSize.h;
  const neckY = Math.max(2, pelvisY - bodySize.h * SK.pelvisY);

  const shoulderY = neckY + bodySize.h * SK.shoulderY;

  const pieces: Piece[] = [];

  /* 다리 — 좌우 한 쌍 */
  const legFile = leg.img.split("/").pop()!.replace(".png", "");
  const spread = SPREAD[leg.id] ?? 7.5;
  const legTop = topOf(legFile);
  for (const side of [-1, 1]) {
    pieces.push({
      slot: "leg",
      partId: leg.id,
      tx: 50 + side * spread,
      ty: pelvisY + (legSize.dy ?? 0) - (leg.id === "quad" ? 2 : 0),
      ax: legTop.ax,
      ay: legTop.ay,
      h: legSize.h,
      mirror: side > 0,
      z: 12,
    });
  }

  /* 4족 — 뒤쪽 다리 한 쌍을 더 세워 네 발로 */
  if (leg.id === "quad") {
    for (const side of [-1, 1]) {
      pieces.unshift({
        slot: "leg",
        partId: leg.id,
        tx: 50 + side * (spread + 8),
        ty: pelvisY - 3,
        ax: legTop.ax,
        ay: legTop.ay,
        h: legSize.h * 0.78,
        mirror: side > 0,
        o: 0.66,
        z: 8,
      });
    }
  }

  /* 스러스터 — 등 뒤 */
  if (module.id === "thruster") {
    for (const side of [-1, 1]) {
      pieces.push({
        slot: "module",
        partId: module.id,
        tx: 50 + side * 9,
        ty: neckY + 1,
        ax: 0.5,
        ay: 0.5,
        h: SIZE.thruster.h,
        mirror: side > 0,
        z: 4,
      });
    }
  }

  /* 팔 — 어깨에 붙이고 살짝 벌린다 */
  const armSize = SIZE[arm.id] ?? { h: 24 };
  const armTop = topOf(arm.img.split("/").pop()!.replace(".png", ""));
  for (const side of [-1, 1]) {
    pieces.push({
      slot: "arm",
      partId: arm.id,
      tx: 50 + side * SK.shoulderX,
      ty: shoulderY,
      ax: armTop.ax,
      ay: armTop.ay,
      h: armSize.h,
      mirror: side > 0,
      rot: -SK.armRot,
      z: 18,
    });
  }

  /* 몸통 — 목 아래 */
  pieces.push({
    slot: "body",
    partId: body.id,
    tx: 50,
    ty: neckY,
    ax: topOf(bodyFile).ax,
    ay: topOf(bodyFile).ay,
    h: bodySize.h,
    z: 24,
  });

  /* 머리 — 몸통 목 위 */
  const headFile = head.img.split("/").pop()!.replace(".png", "");
  pieces.push({
    slot: "head",
    partId: head.id,
    tx: 50,
    ty: neckY,
    ax: bottomOf(headFile).ax,
    ay: bottomOf(headFile).ay,
    h: SIZE[head.id]?.h ?? 25,
    z: 34,
  });

  /* 특수 모듈 — 가슴 한가운데 */
  if (module.id !== "thruster") {
    const modFile = module.img.split("/").pop()!.replace(".png", "");
    pieces.push({
      slot: "module",
      partId: module.id,
      tx: 50,
      ty: neckY + bodySize.h * 0.45,
      ax: bottomOf(modFile).ax,
      ay: 0.5,
      h: SIZE[module.id]?.h ?? 12,
      z: 40,
    });
  }

  return pieces;
}

/** 조립대 마네킹 — 파츠가 올라가기 전의 골격선. 좌표는 0~100% 그대로 쓴다. */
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

/** #rrggbb + 알파 → rgba() — 색 힌트 변수(글로우·라이트·틴트)에 쓴다. */
function hexA(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const n = Number.parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

type Props = {
  parts: Parts;
  color: string;
  robot: RobotId;
  /** 마지막으로 교체된 부위 — 찰칵 애니메이션 */
  flashSlot?: SlotId | null;
  flashTick?: number;
  variant?: "stage" | "card" | "mini";
  showFrame?: boolean;
  className?: string;
};

export default function RobotFigure({
  parts,
  color,
  flashSlot,
  flashTick = 0,
  variant = "stage",
  showFrame = true,
  className = "",
}: Props) {
  const pieces = useMemo(() => rigPieces(parts), [parts]);
  const suit = colorOf(color);

  return (
    <div
      className={`rig rig-${variant} ${className}`}
      style={
        {
          "--rigAccent": suit.hex,
          "--rigGlow": hexA(suit.hex, 0.62),
          "--rigSoft": hexA(suit.hex, 0.26),
          "--rigLine": hexA(suit.hex, 0.34),
          "--rigFilter": suit.rig,
          "--rigTint": suit.tint.includes("gradient") ? suit.tint : `linear-gradient(${suit.tint}, ${suit.tint})`,
        } as CSSProperties
      }
    >
      <span className="rigAura" aria-hidden="true" />
      {showFrame ? <Mannequin /> : null}
      <span className="rigBeam" aria-hidden="true" />

      {pieces.map((piece, index) => {
        const src = alphaOf(partOf(piece.slot, piece.partId));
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
              } as CSSProperties
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" decoding="async" draggable={false} />
            <span
              className="rigPartTint"
              aria-hidden="true"
              style={{ "--rigMask": `url(${src})` } as CSSProperties}
            />
          </span>
        );
      })}

      <span className="rigTint" aria-hidden="true" />
      <span className="rigBase" aria-hidden="true" />
    </div>
  );
}
