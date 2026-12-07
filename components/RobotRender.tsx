"use client";

import { useEffect, useMemo } from "react";
import { colorOf, type GearId, type RobotId, type StyleId } from "@/lib/builder";
import { RENDERS, pickRender } from "@/lib/renders";

/**
 * 완성 로봇 렌더 — 미리 뽑아 둔 영화 CG급 로봇 이미지를 그대로 보여 준다.
 *
 * 고른 기종 · 스타일 · 장비에 가장 맞는 렌더를 고르고(색은 메탈릭 틴트 필터),
 * 조합이 바뀔 때마다 홀로그램 스캔 라인이 한 번 훑고 지나간다.
 */

type Props = {
  robot: RobotId;
  style: StyleId;
  gear: GearId;
  color: string;
  /** 바뀔 때마다 스캔 · 플래시를 다시 재생하는 카운터 */
  scan?: number;
  variant?: "stage" | "card" | "thumb";
  className?: string;
};

export default function RobotRender({ robot, style, gear, color, scan = 0, variant = "stage", className }: Props) {
  const render = useMemo(() => pickRender(robot, style, gear), [robot, style, gear]);
  const suit = colorOf(color);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      RENDERS.filter((item) => item.robot === robot).forEach((item) => {
        const img = new Image();
        img.src = item.file;
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [robot]);

  return (
    <div className={`rr rr-${variant}${className ? ` ${className}` : ""}`} data-render={render.id}>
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
      <span
        className="rrTint"
        aria-hidden="true"
        style={{ background: suit.hex, opacity: suit.tint }}
      />
      <span key={`beam-${scan}`} className="rrBeam" aria-hidden="true" />
      <span className="rrVignette" aria-hidden="true" />
    </div>
  );
}
