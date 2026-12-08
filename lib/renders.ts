import type { RobotId } from "./builder";

/**
 * 설계실 완성 렌더 — 스타일별 전용 10장비 이미지 세트(50장).
 *
 * 5스타일(슬림·큐트·에어로·타이탄·스텔스)마다 그 스타일에만 어울리는 장비 10종이
 * 있고, 조합마다 완성 렌더 한 장이 있다(640×960 WebP, public/builder/styles/).
 * 같은 조합의 몸체 실루엣 마스크가 public/builder/masks/ 에 있어, 컬러는 이 마스크로
 * 로봇 몸체에만 입힌다(격납고 배경·바닥 링은 그대로).
 *
 * 기종(6)은 스탯·이름·기본 스타일을 정하고, 그림은 스타일 × 장비가 정한다.
 */

export type StyleId = "slim" | "cute" | "aero" | "titan" | "stealth";

export type GearId =
  /* 공용 기본형 */
  | "none"
  /* 슬림 · 다목적 휴머노이드 */
  | "laser"
  | "radar"
  | "shield"
  | "wing"
  | "medic"
  | "cargo"
  | "scanner"
  | "cutter"
  | "arm"
  /* 큐트 · 가정용 케어 */
  | "tray"
  | "clean"
  | "cook"
  | "security"
  | "pet"
  | "laundry"
  | "eco"
  /* 에어로 · 항공·고속 */
  | "plasma"
  | "missile"
  | "turbine"
  | "weather"
  | "pod"
  /* 타이탄 · 산업·중장갑 */
  | "drill"
  | "gatling"
  | "weld"
  | "crane"
  | "hammer"
  | "bucket"
  /* 스텔스 · 전투·전술 */
  | "sniper"
  | "emp"
  | "dock";

export type RobotRender = {
  /** 파일 이름이자 매칭 키 — `<style>-<gear>` */
  id: string;
  style: StyleId;
  gear: GearId;
  /** /builder/styles/<id>.webp */
  file: string;
  /** /builder/masks/<id>.webp — 같은 그림의 로봇 몸체 실루엣 */
  mask: string;
};

/** 스타일마다 전용 장비 10종 — 앞 5종은 기본 해제, 뒤 5종은 등급 잠금. */
export const STYLE_GEARS: Record<StyleId, GearId[]> = {
  slim: ["none", "laser", "radar", "shield", "wing", "medic", "cargo", "scanner", "cutter", "arm"],
  cute: ["none", "tray", "medic", "cargo", "clean", "cook", "security", "pet", "laundry", "eco"],
  aero: ["none", "wing", "radar", "plasma", "missile", "laser", "turbine", "scanner", "weather", "pod"],
  titan: ["none", "drill", "cargo", "shield", "gatling", "cutter", "weld", "crane", "hammer", "bucket"],
  stealth: ["none", "gatling", "missile", "plasma", "shield", "wing", "radar", "sniper", "emp", "dock"],
};

/** 스타일 표시 순서 */
export const STYLE_IDS: StyleId[] = ["slim", "cute", "aero", "titan", "stealth"];

function buildRenders(): RobotRender[] {
  const out: RobotRender[] = [];
  for (const style of STYLE_IDS) {
    for (const gear of STYLE_GEARS[style]) {
      const id = `${style}-${gear}`;
      out.push({
        id,
        style,
        gear,
        file: `/builder/styles/${id}.webp`,
        mask: `/builder/masks/${id}.webp`,
      });
    }
  }
  return out;
}

/** 5스타일 × 10장비 = 50장. 모든 조합에 전용 렌더와 몸체 마스크가 있다. */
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
  quadruped: "cargo",
  industrial: "drill",
  special: "none",
  drone: "none",
};

/** 기종을 고를 때 목록에 보여 줄 대표 조합 — 기종마다 그림이 겹치지 않게. */
export const SIGNATURE: Record<RobotId, { style: StyleId; gear: GearId }> = {
  humanoid: { style: "slim", gear: "none" },
  home: { style: "cute", gear: "tray" },
  quadruped: { style: "slim", gear: "cargo" },
  industrial: { style: "titan", gear: "drill" },
  special: { style: "stealth", gear: "gatling" },
  drone: { style: "aero", gear: "wing" },
};

export function renderOf(style: StyleId, gear: GearId): RobotRender | null {
  return RENDERS.find((render) => render.style === style && render.gear === gear) ?? null;
}

/** 이 스타일 · 장비 조합에 딱 맞는 렌더가 있는가 */
export function hasRender(style: StyleId, gear: GearId): boolean {
  return renderOf(style, gear) !== null;
}

/** 이 스타일의 장비 10종 (화면에 보이는 순서) */
export function gearsOf(style: StyleId): GearId[] {
  return STYLE_GEARS[style] ?? [];
}

/** 모든 기종에서 5스타일을 모두 고를 수 있다. */
export function stylesOf(): StyleId[] {
  return STYLE_IDS;
}

/**
 * 조합에 맞는 완성 렌더를 고른다.
 * 모든 조합에 전용 렌더가 있으므로 정확히 일치하는 한 장이 나오고,
 * 혹시 빠진 조합이 생기면 같은 스타일의 기본형으로 메운다.
 */
export function pickRender(style: StyleId, gear: GearId): RobotRender {
  return renderOf(style, gear) ?? renderOf(style, "none") ?? RENDERS[0];
}

/** 스타일을 바꿀 때 장비가 그 스타일에 없으면 기본형으로 돌린다. */
export function resolveLoadout(style: StyleId, gear: GearId): { style: StyleId; gear: GearId } {
  return { style, gear: hasRender(style, gear) ? gear : "none" };
}
