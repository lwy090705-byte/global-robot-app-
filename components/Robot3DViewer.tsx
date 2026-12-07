"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

/**
 * Three.js 스테이지는 브라우저에서만 산다.
 * 서버 렌더에서는 빈 자리를 잡아 두고, 클라이언트에서 WebGL 로더로 불러온다.
 */
const Stage = dynamic(() => import("./Robot3DStage"), {
  ssr: false,
  loading: () => (
    <div className="r3dLoading" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  ),
});

export default function Robot3DViewer(props: ComponentProps<typeof Stage>) {
  return <Stage {...props} />;
}
