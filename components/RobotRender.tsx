"use client";

import { useMemo } from "react";
import type { GearId, RobotId, StyleId } from "@/lib/builder";
import { pickRender } from "@/lib/renders";

/**
 * 완성 로봇 렌더 — 미리 뽑아 둔 영화 CG급 로봇 이미지를 그대로 보여 준다.
 *
 * 스타일 · 장비마다 그 조합 전용 시그니처 컬러 에디션(640×960 WebP)이 있어,
 * 고른 조합의 그림 한 장을 그대로 띄운다. 예전처럼 몸체에 색을 덧입히는 틴트·마스크
 * 오버레이는 쓰지 않는다 — 색은 이미 그림 안에 구워져 있고, 격납고 배경·바닥 링도
 * 원본 그대로다. 조합이 바뀔 때마다 홀로그램 스캔 라인이 한 번 훑고 지나간다.
 */

type Props = {
  /** 기종 — 그림은 스타일·장비가 정하므로 지금은 미리 받기·표식에만 쓴다. */
  robot?: RobotId;
  style: StyleId;
  gear: GearId;
  /** 바뀔 때마다 스캔 · 플래시를 다시 재생하는 카운터 */
  scan?: number;
  variant?: "stage" | "card" | "thumb";
  className?: string;
};

export default function RobotRender({ robot, style, gear, scan = 0, variant = "stage", className }: Props) {
  const render = useMemo(() => pickRender(style, gear), [style, gear]);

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
      />
      <span key={`beam-${scan}`} className="rrBeam" aria-hidden="true" />
      <span className="rrVignette" aria-hidden="true" />
    </div>
  );
}
