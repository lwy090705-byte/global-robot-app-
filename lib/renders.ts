import type { RobotId } from "./builder";

/**
 * 설계실 완성 렌더 — 미리 뽑아 둔 영화 CG급 로봇 이미지 세트.
 *
 * 기종(6) × 스타일(3~4) × 장착 장비(12, 기본형 포함) 조합마다 완성 렌더 한 장이
 * 있다. 화면에서 파츠를 조립해 그리는 대신 이 렌더를 그대로 보여 주고, 컬러는
 * 같은 렌더에 투톤 메탈릭 틴트를 입혀 즉시 바꾼다(전용 렌더를 컬러마다 뽑는 대신
 * 필터 보정). 파일은 640×960 WebP, public/builder/renders/<id>.webp.
 */

export type StyleId = "slim" | "titan" | "stealth" | "aero" | "cute";

export type GearId =
  | "none"
  | "gatling"
  | "plasma"
  | "missile"
  | "shield"
  | "wing"
  | "drill"
  | "laser"
  | "radar"
  | "tray"
  | "medic"
  | "cargo";

export type RobotRender = {
  /** 파일 이름이자 매칭 키 */
  id: string;
  robot: RobotId;
  style: StyleId;
  gear: GearId;
  /** public/builder/renders/<id>.webp */
  file: string;
};

/** 기종마다 고를 수 있는 스타일 — 모두 렌더가 있다. */
export const ROBOT_STYLES: Record<RobotId, StyleId[]> = {
  humanoid: ["slim", "titan", "stealth", "aero"],
  home: ["cute", "slim", "titan"],
  quadruped: ["slim", "titan", "aero"],
  industrial: ["titan", "slim", "stealth"],
  special: ["stealth", "titan", "aero"],
  drone: ["aero", "stealth", "slim"],
};

/** 장비 순서 = 화면에 보이는 순서. 기본형이 맨 앞. */
export const GEAR_IDS: GearId[] = [
  "none",
  "gatling",
  "plasma",
  "missile",
  "shield",
  "wing",
  "drill",
  "laser",
  "radar",
  "tray",
  "medic",
  "cargo",
];

/** 파일 이름 접두어 */
export const ROBOT_PREFIX: Record<RobotId, string> = {
  humanoid: "hum",
  home: "home",
  quadruped: "dog",
  industrial: "ind",
  special: "combat",
  drone: "drone",
};

function buildRenders(): RobotRender[] {
  const out: RobotRender[] = [];
  for (const robot of Object.keys(ROBOT_STYLES) as RobotId[]) {
    for (const style of ROBOT_STYLES[robot]) {
      for (const gear of GEAR_IDS) {
        const id = `${ROBOT_PREFIX[robot]}-${style}-${gear}`;
        out.push({ id, robot, style, gear, file: `/builder/renders/${id}.webp` });
      }
    }
  }
  return out;
}

/** 6기종 × 19스타일 × 12장비 = 228장. 모든 조합에 전용 렌더가 있다. */
export const RENDERS: RobotRender[] = buildRenders();

/** 기종별 기본 스타일 · 기본 장비 */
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
  special: "none",
  drone: "none",
};

function poolOf(robot: RobotId): RobotRender[] {
  return RENDERS.filter((render) => render.robot === robot);
}

export function renderOf(robot: RobotId, style: StyleId, gear: GearId): RobotRender | null {
  return (
    RENDERS.find(
      (render) => render.robot === robot && render.style === style && render.gear === gear,
    ) ?? null
  );
}

/** 이 기종 · 스타일 · 장비 조합에 딱 맞는 렌더가 있는가 */
export function hasRender(robot: RobotId, style: StyleId, gear: GearId): boolean {
  return renderOf(robot, style, gear) !== null;
}

export function stylesOf(robot: RobotId): StyleId[] {
  const out: StyleId[] = [];
  for (const render of poolOf(robot)) {
    if (!out.includes(render.style)) out.push(render.style);
  }
  return out;
}

/** 이 기종의 모든 스타일에서 장비는 전부 고를 수 있다. */
export function gearsOf(robot: RobotId, style: StyleId): GearId[] {
  const pool = poolOf(robot);
  const out: GearId[] = [];
  for (const gear of GEAR_IDS) {
    if (pool.some((render) => render.gear === gear)) out.push(gear);
  }
  return out;
}

/**
 * 조합에 맞는 완성 렌더를 고른다.
 * 모든 조합에 전용 렌더가 있으므로 정확히 일치하는 한 장이 나오고,
 * 혹시 빠진 조합이 생기면 같은 스타일의 기본형 → 같은 기종의 기본형 순으로 메운다.
 */
export function pickRender(robot: RobotId, style: StyleId, gear: GearId): RobotRender {
  return (
    renderOf(robot, style, gear) ??
    renderOf(robot, style, "none") ??
    renderOf(robot, DEFAULT_STYLE[robot], gear) ??
    renderOf(robot, DEFAULT_STYLE[robot], "none") ??
    poolOf(robot)[0]
  );
}

/**
 * 마지막으로 만진 선택이 화면에 그대로 보이도록 조합을 정리한다.
 * 모든 스타일에 모든 장비가 있으므로 보통은 고른 그대로 돌려준다.
 */
export function resolveLoadout(
  robot: RobotId,
  style: StyleId,
  gear: GearId,
  last: "style" | "gear",
): { style: StyleId; gear: GearId } {
  if (hasRender(robot, style, gear)) return { style, gear };
  if (last === "style") {
    return { style, gear: "none" };
  }
  const fallback = poolOf(robot).find((render) => render.gear === gear);
  if (fallback) return { style: fallback.style, gear };
  return { style, gear: "none" };
}
