import type { RobotId } from "./builder";

/**
 * 설계실 완성 렌더 — 미리 뽑아 둔 영화 CG급 로봇 이미지 세트.
 *
 * 화면에서 파츠를 조립해 그리는 대신, 기종 · 신체 스타일 · 장착 장비 조합마다
 * 완성된 고화질 렌더 한 장을 매칭해 보여 준다. 컬러는 같은 렌더에 메탈릭 틴트를
 * 입혀 즉시 바꾼다(전용 렌더를 8색씩 뽑는 대신 필터 보정). 파일은 640×960 WebP.
 */

export type StyleId = "slim" | "titan" | "stealth" | "aero" | "cute";
export type GearId = "none" | "rocket" | "cannon" | "drill" | "shield" | "radar";

export type RobotRender = {
  /** 파일 이름이자 매칭 키 */
  id: string;
  robot: RobotId;
  style: StyleId;
  gear: GearId;
  /** public/builder/renders/<id>.webp */
  file: string;
};

const R = (id: string, robot: RobotId, style: StyleId, gear: GearId): RobotRender => ({
  id,
  robot,
  style,
  gear,
  file: `/builder/renders/${id}.webp`,
});

export const RENDERS: RobotRender[] = [
  /* ── 휴머노이드 ── */
  R("hum-slim-base", "humanoid", "slim", "none"),
  R("hum-slim-rocket", "humanoid", "slim", "rocket"),
  R("hum-slim-cannon", "humanoid", "slim", "cannon"),
  R("hum-slim-drill", "humanoid", "slim", "drill"),
  R("hum-slim-shield", "humanoid", "slim", "shield"),
  R("hum-titan-base", "humanoid", "titan", "none"),
  R("hum-titan-cannon", "humanoid", "titan", "cannon"),
  R("hum-titan-shield", "humanoid", "titan", "shield"),
  R("hum-stealth-base", "humanoid", "stealth", "none"),
  R("hum-stealth-rocket", "humanoid", "stealth", "rocket"),
  R("hum-aero-base", "humanoid", "aero", "none"),
  R("hum-aero-cannon", "humanoid", "aero", "cannon"),

  /* ── 가정용 도우미 ── */
  R("home-base", "home", "cute", "none"),
  R("home-radar", "home", "cute", "radar"),
  R("home-shield", "home", "cute", "shield"),

  /* ── 로봇견 ── */
  R("dog-base", "quadruped", "slim", "none"),
  R("dog-cannon", "quadruped", "slim", "cannon"),
  R("dog-rocket", "quadruped", "slim", "rocket"),
  R("dog-radar", "quadruped", "slim", "radar"),

  /* ── 산업용 ── */
  R("ind-base", "industrial", "titan", "none"),
  R("ind-drill", "industrial", "titan", "drill"),
  R("ind-cannon", "industrial", "titan", "cannon"),
  R("ind-shield", "industrial", "titan", "shield"),

  /* ── 전투·전술 ── */
  R("combat-base", "special", "stealth", "none"),
  R("combat-cannon", "special", "stealth", "cannon"),
  R("combat-shield", "special", "stealth", "shield"),
  R("combat-rocket", "special", "stealth", "rocket"),
  R("combat-drill", "special", "stealth", "drill"),

  /* ── 항공 드론 ── */
  R("drone-base", "drone", "aero", "none"),
  R("drone-rocket", "drone", "aero", "rocket"),
  R("drone-cannon", "drone", "aero", "cannon"),
  R("drone-radar", "drone", "aero", "radar"),
];

/** 기종별 기본 스타일 · 기본 장비 — 렌더가 반드시 있는 조합. */
export const DEFAULT_STYLE: Record<RobotId, StyleId> = {
  humanoid: "slim",
  home: "cute",
  quadruped: "slim",
  industrial: "titan",
  special: "stealth",
  drone: "aero",
};

export const DEFAULT_GEAR: Record<RobotId, GearId> = {
  humanoid: "none",
  home: "none",
  quadruped: "none",
  industrial: "drill",
  special: "cannon",
  drone: "none",
};

function poolOf(robot: RobotId): RobotRender[] {
  return RENDERS.filter((render) => render.robot === robot);
}

/** 이 기종 · 스타일 · 장비 조합에 딱 맞는 렌더가 있는가 */
export function hasRender(robot: RobotId, style: StyleId, gear: GearId): boolean {
  return poolOf(robot).some((render) => render.style === style && render.gear === gear);
}

export function stylesOf(robot: RobotId): StyleId[] {
  const out: StyleId[] = [];
  for (const render of poolOf(robot)) {
    if (!out.includes(render.style)) out.push(render.style);
  }
  return out;
}

export function gearsOf(robot: RobotId, style: StyleId): GearId[] {
  return poolOf(robot)
    .filter((render) => render.style === style)
    .map((render) => render.gear);
}

/**
 * 가장 잘 맞는 완성 렌더를 고른다.
 * 장비 일치(100) > 스타일 일치(60) 순서라, 장비를 바꾸면 그 장비가 실제로 보이고
 * 같은 장비 안에서는 고른 스타일이 우선한다. 기종은 절대 섞이지 않는다.
 */
export function pickRender(robot: RobotId, style: StyleId, gear: GearId): RobotRender {
  const pool = poolOf(robot);
  let best = pool[0];
  let bestScore = -1;
  for (const render of pool) {
    let score = 0;
    if (render.style === style) score += 60;
    if (render.gear === gear) score += 100;
    if (render.gear === "none") score += 4;
    if (render.style === DEFAULT_STYLE[robot]) score += 2;
    if (score > bestScore) {
      best = render;
      bestScore = score;
    }
  }
  return best;
}

/**
 * 마지막으로 만진 선택이 화면에 그대로 보이도록 조합을 정리한다.
 * 스타일을 고르면 그 스타일에 없는 장비는 기본형으로, 장비를 고르면 그 장비가 있는
 * 스타일로 옮긴다(마지막 동작이 이긴다).
 */
export function resolveLoadout(
  robot: RobotId,
  style: StyleId,
  gear: GearId,
  last: "style" | "gear",
): { style: StyleId; gear: GearId } {
  if (last === "style") {
    if (hasRender(robot, style, gear)) return { style, gear };
    return { style, gear: "none" };
  }
  if (hasRender(robot, style, gear)) return { style, gear };
  const fallback = poolOf(robot).find((render) => render.gear === gear);
  if (fallback) return { style: fallback.style, gear };
  return { style, gear: "none" };
}
