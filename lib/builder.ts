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
  stylesOf,
} from "./renders";

/**
 * 커스텀 로봇 설계실 — 영화 CG급 완성 렌더 매칭.
 *
 * 기종(6) · 신체/장갑 스타일 · 장착 장비 · 컬러를 고르면, 그 조합에 가장 잘 맞는
 * 완성 로봇 렌더(lib/renders.ts)가 스테이지에 바로 뜬다. 출력 · 장갑 · 기동성 · AI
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

export const ROBOTS: RobotType[] = [
  { id: "humanoid", need: 6, labelKey: "bRbHumanoid", power: 10, armor: 8, mobility: 10, ai: 12, cost: 4200 },
  { id: "home", need: 6, labelKey: "bRbHome", power: 2, armor: 4, mobility: 8, ai: 14, cost: 1800 },
  { id: "quadruped", need: 6, labelKey: "bRbQuadruped", power: 6, armor: 6, mobility: 18, ai: 8, cost: 3200 },
  { id: "industrial", need: 5, labelKey: "bRbIndustrial", power: 22, armor: 14, mobility: 4, ai: 4, cost: 6800 },
  { id: "drone", need: 3, labelKey: "bRbDrone", power: 4, armor: 2, mobility: 22, ai: 10, cost: 5400 },
  { id: "special", need: 2, labelKey: "bRbSpecial", power: 14, armor: 18, mobility: 6, ai: 6, cost: 8800 },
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

export const STYLES: StyleType[] = [
  { id: "slim", need: 6, labelKey: "bStyleSlim", power: 0, armor: 2, mobility: 10, ai: 6, cost: 600 },
  { id: "cute", need: 6, labelKey: "bStyleCute", power: 0, armor: 6, mobility: 4, ai: 12, cost: 700 },
  { id: "aero", need: 6, labelKey: "bStyleAero", power: 2, armor: 0, mobility: 18, ai: 4, cost: 1600 },
  { id: "titan", need: 5, labelKey: "bStyleTitan", power: 8, armor: 18, mobility: -2, ai: 0, cost: 1400 },
  { id: "stealth", need: 4, labelKey: "bStyleStealth", power: 4, armor: 4, mobility: 10, ai: 14, cost: 1900 },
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

/** 이 기종에 실제 렌더가 있는 스타일만 — 목록에서 흐린 항목을 만들지 않는다. */
export function stylesFor(robot: RobotId): StyleType[] {
  const ids = stylesOf(robot);
  return STYLES.filter((style) => ids.includes(style.id));
}

/* ── 장착 장비 ─────────────────────────────────────────────── */

export type GearType = {
  id: GearId;
  need: number;
  labelKey: string;
  emoji: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

export const GEARS: GearType[] = [
  { id: "none", need: 6, labelKey: "bGearNone", emoji: "🛡", power: 0, armor: 0, mobility: 0, ai: 0, cost: 0 },
  { id: "gatling", need: 6, labelKey: "bGearGatling", emoji: "🌀", power: 20, armor: 0, mobility: -2, ai: 0, cost: 3600 },
  { id: "plasma", need: 5, labelKey: "bGearPlasma", emoji: "💥", power: 24, armor: 2, mobility: -2, ai: 0, cost: 4200 },
  { id: "missile", need: 4, labelKey: "bGearMissile", emoji: "🚀", power: 18, armor: 0, mobility: -2, ai: 2, cost: 3400 },
  { id: "shield", need: 6, labelKey: "bGearShield", emoji: "🔵", power: 0, armor: 22, mobility: -4, ai: 0, cost: 2600 },
  { id: "wing", need: 5, labelKey: "bGearWing", emoji: "✈", power: 2, armor: 0, mobility: 20, ai: 2, cost: 3000 },
  { id: "drill", need: 6, labelKey: "bGearDrill", emoji: "🪛", power: 16, armor: 8, mobility: -4, ai: 0, cost: 2400 },
  { id: "laser", need: 5, labelKey: "bGearLaser", emoji: "🔺", power: 12, armor: 0, mobility: 0, ai: 4, cost: 2800 },
  { id: "radar", need: 5, labelKey: "bGearRadar", emoji: "📡", power: 0, armor: 0, mobility: 2, ai: 18, cost: 1900 },
  { id: "tray", need: 6, labelKey: "bGearTray", emoji: "🍽", power: 0, armor: 4, mobility: -2, ai: 8, cost: 1200 },
  { id: "medic", need: 4, labelKey: "bGearMedic", emoji: "✚", power: 0, armor: 6, mobility: 0, ai: 12, cost: 2200 },
  { id: "cargo", need: 6, labelKey: "bGearCargo", emoji: "📦", power: 10, armor: 12, mobility: -6, ai: 0, cost: 2000 },
];

export function gearOf(id: string): GearType {
  return GEARS.find((gear) => gear.id === id) ?? GEARS[0];
}

export function isGearOpen(gear: GearType, userLevel: number): boolean {
  return userLevel <= gear.need;
}

export function gearLabel(gear: GearType, lang: Locale): string {
  return rc(lang)[gear.labelKey] ?? gear.id;
}

/** 이 기종 · 스타일에 렌더가 있는 장비만 */
export function gearsFor(robot: RobotId, style: StyleId): GearType[] {
  const ids = gearsOf(robot, style);
  return GEARS.filter((gear) => ids.includes(gear.id));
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
  | "volt-carbon";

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

/** 투톤 12종 — 앞 색이 주 색(몸체), 뒤 색이 보조 색(장갑판·등)이다. */
export const COLORS: SuitColor[] = [
  { id: "pearl-cyan", need: 6, labelKey: "bCol1", hex: "#eaf3ff", hex2: "#22d3ee", tint: 0.16, tint2: 0.5, dim: "none" },
  { id: "stealth-gold", need: 2, labelKey: "bCol2", hex: "#242a33", hex2: "#f0c46a", tint: 0.94, tint2: 0.55, dim: "brightness(0.62) contrast(1.14)" },
  { id: "iron-titanium", need: 6, labelKey: "bCol3", hex: "#c8322a", hex2: "#c9d3de", tint: 0.9, tint2: 0.5, dim: "none" },
  { id: "cobalt-silver", need: 6, labelKey: "bCol4", hex: "#2f6dff", hex2: "#dfe7f0", tint: 0.88, tint2: 0.45, dim: "none" },
  { id: "emerald-gunmetal", need: 5, labelKey: "bCol5", hex: "#1fbf82", hex2: "#4b5563", tint: 0.86, tint2: 0.55, dim: "brightness(0.9) contrast(1.05)" },
  { id: "purple-pink", need: 3, labelKey: "bCol6", hex: "#7a3cff", hex2: "#ff4fd8", tint: 0.88, tint2: 0.6, dim: "none" },
  { id: "desert-black", need: 4, labelKey: "bCol7", hex: "#d9b98a", hex2: "#22262c", tint: 0.8, tint2: 0.55, dim: "none" },
  { id: "titanium-orange", need: 5, labelKey: "bCol8", hex: "#b8c2cf", hex2: "#ff7a18", tint: 0.55, tint2: 0.62, dim: "none" },
  { id: "rose-white", need: 4, labelKey: "bCol9", hex: "#e8a08c", hex2: "#f6f1ea", tint: 0.78, tint2: 0.42, dim: "none" },
  { id: "crimson-obsidian", need: 3, labelKey: "bCol10", hex: "#a3101f", hex2: "#12161c", tint: 0.92, tint2: 0.6, dim: "brightness(0.74) contrast(1.1)" },
  { id: "ice-chrome", need: 6, labelKey: "bCol11", hex: "#a8e6ff", hex2: "#cfd8e3", tint: 0.6, tint2: 0.5, dim: "none" },
  { id: "volt-carbon", need: 2, labelKey: "bCol12", hex: "#ffe23d", hex2: "#1a1d22", tint: 0.85, tint2: 0.55, dim: "brightness(0.9) contrast(1.05)" },
];

export const DEFAULT_COLOR: ColorId = "pearl-cyan";

export function colorOf(id: string): SuitColor {
  return COLORS.find((color) => color.id === id) ?? COLORS[0];
}

export function isColorOpen(color: SuitColor, userLevel: number): boolean {
  return userLevel <= color.need;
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
      const fixed = resolveLoadout(robot, style, gear, "gear");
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
      color: colorLabel(colorOf(design.color), lang),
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
    `${copy.bSlotColor}  ${colorLabel(colorOf(design.color), lang)}`,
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
