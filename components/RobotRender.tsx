"use client";

import { useMemo, type CSSProperties } from "react";
import { colorOf, type GearId, type RobotId, type StyleId } from "@/lib/builder";
import { pickRender } from "@/lib/renders";

/**
 * 완성 로봇 렌더 — 미리 뽑아 둔 영화 CG급 로봇 이미지를 그대로 보여 준다.
 *
 * 고른 스타일 · 장비에 딱 맞는 렌더를 고르고, 그 위에 투톤 메탈릭 틴트(주 색 + 보조 색)를
 * 얹는다. 틴트는 같은 그림의 몸체 실루엣 마스크(`/builder/masks/<style>-<gear>.webp`)로
 * 잘라 내므로 **격납고 배경 · 바닥 링 · 좌우 여백은 색이 변하지 않고 로봇 몸체만** 물든다.
 * 조합이 바뀔 때마다 홀로그램 스캔 라인이 한 번 훑고 지나간다.
 *
 * 틴트 레이어는 <img> 와 같은 상자(inset 0)에 같은 맞춤 방식(contain/cover, 같은 위치)으로
 * 마스크를 깔아 픽셀 단위로 겹친다.
 */

type Props = {
  /** 기종 — 그림은 스타일·장비가 정하므로 지금은 미리 받기·표식에만 쓴다. */
  robot?: RobotId;
  style: StyleId;
  gear: GearId;
  color: string;
  /** 바뀔 때마다 스캔 · 플래시를 다시 재생하는 카운터 */
  scan?: number;
  variant?: "stage" | "card" | "thumb";
  className?: string;
};

export default function RobotRender({
  robot,
  style,
  gear,
  color,
  scan = 0,
  variant = "stage",
  className,
}: Props) {
  const render = useMemo(() => pickRender(style, gear), [style, gear]);
  const suit = colorOf(color);

  /* 마스크 — <img> 와 같은 상자·맞춤이라 몸체에 정확히 겹친다 */
  const mask = useMemo<CSSProperties>(() => {
    const url = `url(${render.mask})`;
    const size = variant === "thumb" ? "cover" : "contain";
    const position = variant === "thumb" ? "50% 16%" : "50% 50%";
    return {
      WebkitMaskImage: url,
      maskImage: url,
      WebkitMaskSize: size,
      maskSize: size,
      WebkitMaskPosition: position,
      maskPosition: position,
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      maskMode: "alpha",
    };
  }, [render.mask, variant]);

  return (
    <div
      className={`rr rr-${variant}${className ? ` ${className}` : ""}`}
      data-render={render.id}
      data-robot={robot}
    >
      <span className="rrBack" aria-hidden="true" style={{ backgroundImage: `url(${render.file})` }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={`${render.id}-${scan}`}
        className="rrImg"
        src={render.file}
        alt=""
        draggable={false}
        decoding="async"
        style={{ filter: suit.dim }}
      />
      {/* 주 색 — 마스크로 잘라 로봇 몸체만 물들인다 (배경·바닥은 그대로) */}
      <span
        className="rrTint"
        aria-hidden="true"
        style={{ background: suit.hex, opacity: suit.tint, ...mask }}
      />
      {/* 주 색 깊이 — 색상만 얹으면 흰 장갑이 창백해 보여, 살짝 곱하기로 농도를 잡는다 */}
      <span
        className="rrTintDeep"
        aria-hidden="true"
        style={{ background: suit.hex, opacity: Math.min(0.7, suit.tint * 0.78), ...mask }}
      />
      {/* 보조 색 — 어깨·등 쪽에 얹혀 투톤 장갑처럼 보이게 (역시 몸체에만) */}
      <span
        className="rrTint2"
        aria-hidden="true"
        style={{
          background: `radial-gradient(72% 34% at 50% 28%, ${suit.hex2} 0%, ${suit.hex2}00 74%)`,
          opacity: suit.tint2,
          ...mask,
        }}
      />
      {/* 보조 색 두 번째 — 아래쪽 다리·발끝에 살짝 */}
      <span
        className="rrTint2"
        aria-hidden="true"
        style={{
          background: `radial-gradient(64% 30% at 50% 90%, ${suit.hex2} 0%, ${suit.hex2}00 72%)`,
          opacity: suit.tint2 * 0.7,
          ...mask,
        }}
      />
      <span key={`beam-${scan}`} className="rrBeam" aria-hidden="true" />
      <span className="rrVignette" aria-hidden="true" />
    </div>
  );
}
