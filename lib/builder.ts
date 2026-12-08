import { MAX_DESIGNS } from "./rank";
import { rc, fill } from "./rankI18n";
import type { Locale } from "./types";
import {
  DEFAULT_GEAR,
  DEFAULT_STYLE,
  type GearId,
  type StyleId,
  gearsOf,
  hasRender,
  resolveLoadout,
} from "./renders";

/**
 * 커스텀 로봇 설계실 — 영화 CG급 완성 렌더 매칭.
 *
 * 기종(6) · 신체/장갑 스타일(5, 스타일마다 전용 장비 10종) · 컬러를 고르면, 그 조합에
 * 맞는 완성 로봇 렌더(lib/renders.ts)가 스테이지에 바로 뜬다. 출력 · 장갑 · 기동성 · AI
 * 네 스탯과 예상 스펙은 고른 기종 · 스타일 · 장비에서 이 파일이 계산하므로
 * 화면 · 복사 카드 · 격납고의 숫자가 어긋나지 않는다.
 * 여기 숫자는 설계 놀이용 가정값이며 실제 제품 스펙 · 견적이 아니다.
 */

/* ── 로봇 기종 ─────────────────────────────────────────────── */

export type RobotId = "humanoid" | "home" | "quadruped" | "industrial" | "special" | "drone";

export type RobotType = {
  id: RobotId;
  /** 이 기체가 열리는 등급(6=입문 ~ 1=최고). 사용자 등급 번호가 이 값 이하이면 열린다. */
  need: number;
  /** lib/rankI18n.ts 의 문구 키 */
  labelKey: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

/* 6기종 모두 기본 잠금 해제 — 누구나 들어가 볼 수 있고, 잠금은 스타일·장비에 건다. */
export const ROBOTS: RobotType[] = [
  { id: "humanoid", need: 6, labelKey: "bRbHumanoid", power: 10, armor: 8, mobility: 10, ai: 12, cost: 4200 },
  { id: "home", need: 6, labelKey: "bRbHome", power: 2, armor: 4, mobility: 8, ai: 14, cost: 1800 },
  { id: "quadruped", need: 6, labelKey: "bRbQuadruped", power: 6, armor: 6, mobility: 18, ai: 8, cost: 3200 },
  { id: "industrial", need: 6, labelKey: "bRbIndustrial", power: 22, armor: 14, mobility: 4, ai: 4, cost: 6800 },
  { id: "drone", need: 6, labelKey: "bRbDrone", power: 4, armor: 2, mobility: 22, ai: 10, cost: 5400 },
  { id: "special", need: 6, labelKey: "bRbSpecial", power: 14, armor: 18, mobility: 6, ai: 6, cost: 8800 },
];

export function robotOf(id: string): RobotType {
  return ROBOTS.find((robot) => robot.id === id) ?? ROBOTS[0];
}

export function isRobotOpen(robot: RobotType, userLevel: number): boolean {
  return userLevel <= robot.need;
}

export function robotLabel(robot: RobotType, lang: Locale): string {
  return rc(lang)[robot.labelKey] ?? robot.id;
}

/* ── 신체 · 장갑 스타일 ────────────────────────────────────── */

export type StyleType = {
  id: StyleId;
  need: number;
  labelKey: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

/* 5스타일 모두 기본 잠금 해제 — 스타일을 고르면 그 스타일의 전용 장비 10종이 뜬다. */
export const STYLES: StyleType[] = [
  { id: "slim", need: 6, labelKey: "bStyleSlim", power: 0, armor: 2, mobility: 10, ai: 6, cost: 600 },
  { id: "cute", need: 6, labelKey: "bStyleCute", power: 0, armor: 6, mobility: 4, ai: 12, cost: 700 },
  { id: "aero", need: 6, labelKey: "bStyleAero", power: 2, armor: 0, mobility: 18, ai: 4, cost: 1600 },
  { id: "titan", need: 6, labelKey: "bStyleTitan", power: 8, armor: 18, mobility: -2, ai: 0, cost: 1400 },
  { id: "stealth", need: 6, labelKey: "bStyleStealth", power: 4, armor: 4, mobility: 10, ai: 14, cost: 1900 },
];

export function styleOf(id: string): StyleType {
  return STYLES.find((style) => style.id === id) ?? STYLES[0];
}

export function isStyleOpen(style: StyleType, userLevel: number): boolean {
  return userLevel <= style.need;
}

export function styleLabel(style: StyleType, lang: Locale): string {
  return rc(lang)[style.labelKey] ?? style.id;
}

/** 스타일 목록 — 5스타일 모두 어떤 기종에서든 고를 수 있다. */
export function stylesFor(): StyleType[] {
  return STYLES;
}

/* ── 장착 장비 ─────────────────────────────────────────────── */

export type GearType = {
  id: GearId;
  labelKey: string;
  emoji: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

/**
 * 장비 31종 — 스타일마다 이 중 전용 10종만 쓴다(lib/renders.ts STYLE_GEARS).
 * 잠금은 장비 자체가 아니라 "그 스타일 안에서의 자리"로 정해진다:
 * 앞 5종은 기본 해제, 뒤 고급 5종은 LV.5 → LV.3 순으로 열린다.
 */
export const GEARS: GearType[] = [
  { id: "none", labelKey: "bGearNone", emoji: "🛡", power: 0, armor: 0, mobility: 0, ai: 0, cost: 0 },
  /* 슬림 · 다목적 휴머노이드 */
  { id: "laser", labelKey: "bGearLaser", emoji: "🔺", power: 12, armor: 0, mobility: 0, ai: 4, cost: 2800 },
  { id: "radar", labelKey: "bGearRadar", emoji: "📡", power: 0, armor: 0, mobility: 2, ai: 18, cost: 1900 },
  { id: "shield", labelKey: "bGearShield", emoji: "🔵", power: 0, armor: 22, mobility: -4, ai: 0, cost: 2600 },
  { id: "wing", labelKey: "bGearWing", emoji: "✈", power: 2, armor: 0, mobility: 20, ai: 2, cost: 3000 },
  { id: "medic", labelKey: "bGearMedic", emoji: "✚", power: 0, armor: 6, mobility: 0, ai: 12, cost: 2200 },
  { id: "cargo", labelKey: "bGearCargo", emoji: "📦", power: 10, armor: 12, mobility: -6, ai: 0, cost: 2000 },
  { id: "scanner", labelKey: "bGearScanner", emoji: "📷", power: 0, armor: 0, mobility: 0, ai: 14, cost: 1700 },
  { id: "cutter", labelKey: "bGearCutter", emoji: "🔥", power: 14, armor: 0, mobility: -2, ai: 2, cost: 3000 },
  { id: "arm", labelKey: "bGearArm", emoji: "🦾", power: 8, armor: 2, mobility: 0, ai: 6, cost: 2600 },
  /* 큐트 · 가정용 케어 */
  { id: "tray", labelKey: "bGearTray", emoji: "🍽", power: 0, armor: 4, mobility: -2, ai: 8, cost: 1200 },
  { id: "clean", labelKey: "bGearClean", emoji: "🧹", power: 0, armor: 2, mobility: 2, ai: 8, cost: 1100 },
  { id: "cook", labelKey: "bGearCook", emoji: "🍳", power: 0, armor: 4, mobility: 0, ai: 10, cost: 2100 },
  { id: "security", labelKey: "bGearSecurity", emoji: "📹", power: 0, armor: 10, mobility: 0, ai: 12, cost: 2400 },
  { id: "pet", labelKey: "bGearPet", emoji: "🐾", power: 0, armor: 2, mobility: 4, ai: 10, cost: 1500 },
  { id: "laundry", labelKey: "bGearLaundry", emoji: "🧺", power: 2, armor: 6, mobility: -2, ai: 4, cost: 1400 },
  { id: "eco", labelKey: "bGearEco", emoji: "🔋", power: 0, armor: 0, mobility: 6, ai: 4, cost: 1300 },
  /* 에어로 · 항공·고속 */
  { id: "plasma", labelKey: "bGearPlasma", emoji: "💥", power: 24, armor: 2, mobility: -2, ai: 0, cost: 4200 },
  { id: "missile", labelKey: "bGearMissile", emoji: "🚀", power: 18, armor: 0, mobility: -2, ai: 2, cost: 3400 },
  { id: "turbine", labelKey: "bGearTurbine", emoji: "🌪", power: 4, armor: -2, mobility: 22, ai: 0, cost: 3800 },
  { id: "weather", labelKey: "bGearWeather", emoji: "🌦", power: 0, armor: 0, mobility: 2, ai: 16, cost: 1800 },
  { id: "pod", labelKey: "bGearPod", emoji: "🪂", power: 10, armor: 8, mobility: -4, ai: 0, cost: 2300 },
  /* 타이탄 · 산업·중장갑 */
  { id: "drill", labelKey: "bGearDrill", emoji: "🪛", power: 16, armor: 8, mobility: -4, ai: 0, cost: 2400 },
  { id: "gatling", labelKey: "bGearGatling", emoji: "🌀", power: 20, armor: 0, mobility: -2, ai: 0, cost: 3600 },
  { id: "weld", labelKey: "bGearWeld", emoji: "⚒", power: 14, armor: 6, mobility: -2, ai: 0, cost: 2500 },
  { id: "crane", labelKey: "bGearCrane", emoji: "🏗", power: 18, armor: 8, mobility: -6, ai: 0, cost: 3200 },
  { id: "hammer", labelKey: "bGearHammer", emoji: "🔨", power: 22, armor: 2, mobility: -4, ai: 0, cost: 2800 },
  { id: "bucket", labelKey: "bGearBucket", emoji: "⛏", power: 16, armor: 10, mobility: -6, ai: 0, cost: 2600 },
  /* 스텔스 · 전투·전술 */
  { id: "sniper", labelKey: "bGearSniper", emoji: "🎯", power: 16, armor: 0, mobility: 0, ai: 10, cost: 3300 },
  { id: "emp", labelKey: "bGearEmp", emoji: "💫", power: 6, armor: 4, mobility: 0, ai: 20, cost: 3600 },
  { id: "dock", labelKey: "bGearDock", emoji: "🛰", power: 4, armor: 2, mobility: 4, ai: 14, cost: 2700 },
];

export function gearOf(id: string): GearType {
  return GEARS.find((gear) => gear.id === id) ?? GEARS[0];
}

/** 스타일 안에서의 자리로 정해지는 해제 등급 — 앞 5종은 6(항상 열림), 뒤 5종은 5·5·4·4·3. */
const ADVANCED_NEED = [5, 5, 4, 4, 3];

export function gearNeed(styleId: StyleId, gearId: GearId): number {
  const index = gearsOf(styleId).indexOf(gearId);
  if (index < 0 || index < 5) return 6;
  return ADVANCED_NEED[index - 5] ?? 3;
}

export function isGearOpen(
  styleId: StyleId,
  gear: GearType,
  userLevel: number,
  unlocked: string[] = [],
): boolean {
  /* 포인트로 미리 해금한 장비(미션 출동소)는 등급과 상관없이 열린다. */
  if (unlocked.includes(`${styleId}-${gear.id}`)) return true;
  return userLevel <= gearNeed(styleId, gear.id);
}

export function gearLabel(gear: GearType, lang: Locale): string {
  return rc(lang)[gear.labelKey] ?? gear.id;
}

/** 이 스타일의 전용 장비 10종 */
export function gearsFor(style: StyleId): GearType[] {
  return gearsOf(style).map((id) => gearOf(id));
}

/* ── 슈트 컬러 ─────────────────────────────────────────────── */

export type ColorId =
  | "pearl-cyan"
  | "stealth-gold"
  | "iron-titanium"
  | "cobalt-silver"
  | "emerald-gunmetal"
  | "purple-pink"
  | "desert-black"
  | "titanium-orange"
  | "rose-white"
  | "crimson-obsidian"
  | "ice-chrome"
  | "volt-carbon"
  | "glacier-mint"
  | "sunset-copper"
  | "forest-lime"
  | "sakura-platinum"
  | "midnight-violet"
  | "magma-charcoal";

export type SuitColor = {
  id: ColorId;
  need: number;
  labelKey: string;
  /** 주 색 — 몸체 전체에 color 블렌드로 얹는다 */
  hex: string;
  /** 보조 색 — 어깨·등·관절 쪽에 한 번 더 얹어 투톤을 만든다 */
  hex2: string;
  /** 주 색 진하기 (0~1) */
  tint: number;
  /** 보조 색 진하기 (0~1) */
  tint2: number;
  /** 어두운 색은 렌더 자체를 어둡게 해야 색이 산다 (CSS filter) */
  dim: string;
};

/**
 * 투톤 18종 — 앞 색이 주 색(몸체), 뒤 색이 보조 색(장갑판·등)이다.
 * 모두 기본 잠금 해제(need 0) — 등급과 상관없이 누구나 바로 도색해 볼 수 있다.
 */
export const COLORS: SuitColor[] = [
  { id: "pearl-cyan", need: 0, labelKey: "bCol1", hex: "#eaf3ff", hex2: "#22d3ee", tint: 0.16, tint2: 0.5, dim: "none" },
  { id: "stealth-gold", need: 0, labelKey: "bCol2", hex: "#242a33", hex2: "#f0c46a", tint: 0.94, tint2: 0.55, dim: "brightness(0.62) contrast(1.14)" },
  { id: "iron-titanium", need: 0, labelKey: "bCol3", hex: "#c8322a", hex2: "#c9d3de", tint: 0.9, tint2: 0.5, dim: "none" },
  { id: "cobalt-silver", need: 0, labelKey: "bCol4", hex: "#2f6dff", hex2: "#dfe7f0", tint: 0.88, tint2: 0.45, dim: "none" },
  { id: "emerald-gunmetal", need: 0, labelKey: "bCol5", hex: "#1fbf82", hex2: "#4b5563", tint: 0.86, tint2: 0.55, dim: "brightness(0.9) contrast(1.05)" },
  { id: "purple-pink", need: 0, labelKey: "bCol6", hex: "#7a3cff", hex2: "#ff4fd8", tint: 0.88, tint2: 0.6, dim: "none" },
  { id: "desert-black", need: 0, labelKey: "bCol7", hex: "#d9b98a", hex2: "#22262c", tint: 0.8, tint2: 0.55, dim: "none" },
  { id: "titanium-orange", need: 0, labelKey: "bCol8", hex: "#b8c2cf", hex2: "#ff7a18", tint: 0.55, tint2: 0.62, dim: "none" },
  { id: "rose-white", need: 0, labelKey: "bCol9", hex: "#e8a08c", hex2: "#f6f1ea", tint: 0.78, tint2: 0.42, dim: "none" },
  { id: "crimson-obsidian", need: 0, labelKey: "bCol10", hex: "#a3101f", hex2: "#12161c", tint: 0.92, tint2: 0.6, dim: "brightness(0.74) contrast(1.1)" },
  { id: "ice-chrome", need: 0, labelKey: "bCol11", hex: "#a8e6ff", hex2: "#cfd8e3", tint: 0.6, tint2: 0.5, dim: "none" },
  { id: "volt-carbon", need: 0, labelKey: "bCol12", hex: "#ffe23d", hex2: "#1a1d22", tint: 0.85, tint2: 0.55, dim: "brightness(0.9) contrast(1.05)" },
  { id: "glacier-mint", need: 0, labelKey: "bCol13", hex: "#bff3e6", hex2: "#7b8794", tint: 0.62, tint2: 0.45, dim: "none" },
  { id: "sunset-copper", need: 0, labelKey: "bCol14", hex: "#ff8a3d", hex2: "#b05a2a", tint: 0.85, tint2: 0.6, dim: "none" },
  { id: "forest-lime", need: 0, labelKey: "bCol15", hex: "#1f7a4d", hex2: "#c8f24a", tint: 0.86, tint2: 0.5, dim: "brightness(0.9) contrast(1.05)" },
  { id: "sakura-platinum", need: 0, labelKey: "bCol16", hex: "#f7b6c8", hex2: "#e8eef6", tint: 0.72, tint2: 0.4, dim: "none" },
  { id: "midnight-violet", need: 0, labelKey: "bCol17", hex: "#1b2a6b", hex2: "#8b5cf6", tint: 0.9, tint2: 0.55, dim: "brightness(0.85) contrast(1.05)" },
  { id: "magma-charcoal", need: 0, labelKey: "bCol18", hex: "#e23b2e", hex2: "#2b2f36", tint: 0.9, tint2: 0.55, dim: "brightness(0.8) contrast(1.08)" },
];

export const DEFAULT_COLOR: ColorId = "pearl-cyan";

export function colorOf(id: string): SuitColor {
  return COLORS.find((color) => color.id === id) ?? COLORS[0];
}

export function isColorOpen(color: SuitColor, userLevel: number): boolean {
  /* need 0 = 기본 잠금 해제 */
  return color.need <= 0 || userLevel <= color.need;
}

export function colorLabel(color: SuitColor, lang: Locale): string {
  return rc(lang)[color.labelKey] ?? color.id;
}

export function accentOf(colorId: string): string {
  return colorOf(colorId).hex;
}

/* ── 스탯 · 스펙 ───────────────────────────────────────────── */

export type Stats = { power: number; armor: number; mobility: number; ai: number };

const STAT_MIN = 8;
const STAT_MAX = 99;
const STAT_BASE = 16;

function clampStat(value: number): number {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, Math.round(value)));
}

/** 네 스탯 8~99. 어떤 조합도 최소 8은 나오게 해 게이지가 비지 않는다. */
export function buildStats(robotId: string, styleId: string, gearId: string): Stats {
  const robot = robotOf(robotId);
  const style = styleOf(styleId);
  const gear = gearOf(gearId);
  return {
    power: clampStat(STAT_BASE + robot.power + style.power + gear.power),
    armor: clampStat(STAT_BASE + robot.armor + style.armor + gear.armor),
    mobility: clampStat(STAT_BASE + robot.mobility + style.mobility + gear.mobility),
    ai: clampStat(STAT_BASE + robot.ai + style.ai + gear.ai),
  };
}

export type Specs = {
  power: number;
  payload: number;
  runtime: number;
  cost: number;
};

const BASE_COST = 3200;

/** 스탯에서 사람이 읽기 쉬운 스펙 네 가지를 끌어낸다. */
export function buildSpecs(robotId: string, styleId: string, gearId: string): Specs {
  const stats = buildStats(robotId, styleId, gearId);
  const robot = robotOf(robotId);
  const style = styleOf(styleId);
  const gear = gearOf(gearId);
  const power = Math.round((0.6 + stats.power / 26) * 100) / 100;
  const payload = Math.round(stats.power * 1.7);
  const runtime = Math.round((1.6 + (110 - stats.mobility) / 22) * 10) / 10;
  const cost = Math.round((BASE_COST + robot.cost + style.cost + gear.cost) / 100) * 100;
  return { power, payload, runtime, cost };
}

/** 이 로봇이 잘하는 일 — 기종의 기본 역할을 가장 강한 스탯이 살짝 바꾼다. */
export type RoleId = "home" | "cargo" | "pet" | "guardian" | "patrol";

const ROBOT_ROLE: Record<RobotId, RoleId> = {
  humanoid: "guardian",
  home: "home",
  quadruped: "pet",
  industrial: "cargo",
  drone: "patrol",
  special: "patrol",
};

export function robotRole(robotId: string, styleId: string, gearId: string): RoleId {
  const stats = buildStats(robotId, styleId, gearId);
  const base = ROBOT_ROLE[robotOf(robotId).id];
  const entries: [RoleId, number][] = [
    ["cargo", stats.power],
    ["guardian", stats.ai],
    ["patrol", stats.mobility],
    ["home", stats.armor],
  ];
  const [topRole, topValue] = entries.reduce((best, item) => (item[1] > best[1] ? item : best));
  const baseValue = entries.find(([role]) => role === base)?.[1] ?? 0;
  return topValue - baseValue >= 22 ? topRole : base;
}

const ROLE_KEY: Record<RoleId, string> = {
  home: "bPresetHome",
  cargo: "bPresetCargo",
  pet: "bPresetPet",
  guardian: "bPresetGuardian",
  patrol: "bRolePatrol",
};

export function roleLabel(role: RoleId, lang: Locale): string {
  return rc(lang)[ROLE_KEY[role]] ?? role;
}

/* ── 저장 · 공유 ───────────────────────────────────────────── */

export type Design = {
  id: string;
  name: string;
  /** 저장 시각 ISO 문자열 */
  created: string;
  robot: RobotId;
  style: StyleId;
  gear: GearId;
  color: ColorId;
};

const DESIGN_KEY = "gr_designs_v4";

function isDesign(value: unknown): value is Design {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.created === "string" &&
    typeof record.robot === "string" &&
    typeof record.style === "string" &&
    typeof record.gear === "string" &&
    typeof record.color === "string"
  );
}

/** v3(머리·몸통·팔·다리 파츠) 저장본을 지금 스타일·장비로 옮긴다. */
const OLD_STYLE: Record<string, StyleId> = {
  slim: "slim",
  round: "cute",
  capsule: "cute",
  orb: "cute",
  tank: "titan",
  hex: "titan",
  titanb: "titan",
  aero: "aero",
  reactor: "slim",
};

const OLD_GEAR: Record<string, GearId> = {
  rocket: "wing",
  thruster: "wing",
  wing: "wing",
  spring: "wing",
  hover: "wing",
  cannon: "plasma",
  beam: "laser",
  dual: "gatling",
  drill: "drill",
  blade: "laser",
  claw: "drill",
  lift: "cargo",
  shield: "shield",
  radar: "radar",
  sense: "radar",
  drone: "radar",
  jammer: "radar",
};

function migrateV3(): Design[] {
  try {
    const raw = window.localStorage.getItem("gr_designs_v3");
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: Design[] = [];
    for (const item of parsed) {
      if (typeof item !== "object" || item === null) continue;
      const record = item as Record<string, unknown>;
      if (typeof record.name !== "string" || typeof record.robot !== "string") continue;
      const parts = (record.parts ?? {}) as Record<string, unknown>;
      const robot = robotOf(record.robot).id;
      const style = OLD_STYLE[String(parts.body)] ?? DEFAULT_STYLE[robot];
      const gear =
        OLD_GEAR[String(parts.module)] ?? OLD_GEAR[String(parts.arm)] ?? DEFAULT_GEAR[robot];
      const fixed = resolveLoadout(style, gear);
      const color = String(record.color ?? "pearl");
      out.push({
        id: typeof record.id === "string" ? record.id : designKey(),
        name: record.name,
        created: typeof record.created === "string" ? record.created : new Date().toISOString(),
        robot,
        style: fixed.style,
        gear: fixed.gear,
        color: (COLORS.some((c) => c.id === color) ? color : DEFAULT_COLOR) as ColorId,
      });
    }
    return out.slice(0, MAX_DESIGNS);
  } catch {
    return [];
  }
}

export function loadDesigns(): Design[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DESIGN_KEY);
    if (!raw) return migrateV3();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isDesign).slice(0, MAX_DESIGNS);
  } catch {
    return [];
  }
}

export function saveDesigns(designs: Design[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DESIGN_KEY, JSON.stringify(designs.slice(0, MAX_DESIGNS)));
  } catch {
    /* 저장 실패는 화면 상태를 망치지 않는다 */
  }
}

const NAME_POOL = ["NOVA", "ORION", "ATLAS", "BOLT", "LUNA", "TITAN", "ECHO", "ZETA", "MOMO", "PIXEL", "AERO", "KIRA"];

/** 랜덤 이름 추천 — 언어와 상관없이 읽히는 짧은 이름 + 번호. */
export function randomName(): string {
  const base = NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)];
  const num = Math.floor(Math.random() * 90) + 10;
  return `${base}-${num}`;
}

export function autoName(robotId: string, level: number, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bAutoName, {
    lv: level,
    role: roleLabel(robotRole(robotId, DEFAULT_STYLE[robotOf(robotId).id], DEFAULT_GEAR[robotOf(robotId).id]), lang),
  });
}

/** 조립 결과 한 줄 특징 — 고른 구성과 계산된 스탯을 한 문장으로 요약한다. */
export function designSummary(
  robotId: string,
  styleId: string,
  gearId: string,
  stats: Stats,
  lang: Locale,
): string {
  const copy = rc(lang);
  return fill(copy.bSummaryTpl3 ?? "", {
    robot: robotLabel(robotOf(robotId), lang),
    style: styleLabel(styleOf(styleId), lang),
    gear: gearLabel(gearOf(gearId), lang),
    strength: stats.power,
    brain: stats.ai,
    speed: stats.mobility,
    charm: stats.armor,
  });
}

/** 할 수 있는 일 — 역할 한 줄. */
export function canDoLine(robotId: string, styleId: string, gearId: string, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bCanDoTpl ?? "{role}", {
    role: roleLabel(robotRole(robotId, styleId, gearId), lang),
  });
}

export function designJson(design: Design, specs: Specs, stats: Stats, lang: Locale): string {
  const copy = rc(lang);
  return JSON.stringify(
    {
      app: "Global Robot Hub",
      kind: "custom-robot-design",
      name: design.name,
      id: design.id,
      savedAt: design.created,
      robot: robotLabel(robotOf(design.robot), lang),
      style: styleLabel(styleOf(design.style), lang),
      gear: gearLabel(gearOf(design.gear), lang),
      stats,
      specs: {
        powerKW: specs.power,
        payloadKg: specs.payload,
        runtimeH: specs.runtime,
        estimatedCostUSD: specs.cost,
      },
      note: copy.bCostNote,
    },
    null,
    2,
  );
}

export function designCard(design: Design, specs: Specs, stats: Stats, lang: Locale, level: number): string {
  const copy = rc(lang);
  return [
    `⚡ ${design.name}`,
    `GLOBAL ROBOT · ${fill(copy.bAutoName, { lv: level, role: roleLabel(robotRole(design.robot, design.style, design.gear), lang) })}`,
    canDoLine(design.robot, design.style, design.gear, lang),
    "",
    `${copy.bStepRobot}  ${robotLabel(robotOf(design.robot), lang)}`,
    `${copy.bStyleName}  ${styleLabel(styleOf(design.style), lang)}`,
    `${copy.bGearName}  ${gearLabel(gearOf(design.gear), lang)}`,
    "",
    `${copy.bStatPowerOut}  ${stats.power}`,
    `${copy.bStatArmor}  ${stats.armor}`,
    `${copy.bStatMobility}  ${stats.mobility}`,
    `${copy.bStatAI}  ${stats.ai}`,
    "",
    `${copy.bPower}  ${specs.power} kW`,
    `${copy.bPayload}  ${specs.payload} kg`,
    `${copy.bRuntime}  ${specs.runtime} h`,
    `${copy.bCost}  $${new Intl.NumberFormat("en-US").format(specs.cost)}`,
    "",
    copy.bCostNote,
  ].join("\n");
}

export function designKey(): string {
  return `gr-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

/** 조합 고유 코드 — 같은 구성이면 언제나 같은 코드가 나온다. 완성 카드에 찍는다. */
export function designCode(robotId: string, styleId: string, gearId: string, colorId: string): string {
  const raw = `${robotId}|${styleId}|${gearId}|${colorId}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `GR-${(h >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 6)}`;
}

export { hasRender };
export type { StyleId, GearId } from "./renders";
