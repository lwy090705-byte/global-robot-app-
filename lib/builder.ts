import { MAX_DESIGNS } from "./rank";
import { rc, fill } from "./rankI18n";
import type { Locale } from "./types";

/**
 * 커스텀 로봇 설계실 — 3D 격납고 조립.
 *
 * 로봇 종류를 고르고 머리 · 몸통 · 팔 · 다리 · 특수기능 모듈을 하나씩 붙이면
 * 격납고 스테이지의 3D 로봇이 그 자리에서 바뀌고, 출력 · 장갑 · 기동성 · AI 지능
 * 네 스탯과 예상 스펙이 함께 다시 계산된다. 계산은 모두 이 파일에서만 하므로
 * 화면 · 복사 카드 · 저장 목록의 숫자가 어긋나지 않는다.
 * 여기 숫자는 설계 놀이용 가정값이며 실제 제품 스펙 · 견적이 아니다.
 */

/* ── 로봇 종류 ─────────────────────────────────────────────── */

export type RobotId = "humanoid" | "industrial" | "home" | "quadruped" | "drone" | "special";

export type RobotType = {
  id: RobotId;
  /** 이 기체가 열리는 등급(6=입문 ~ 1=최고). 사용자 등급 번호가 이 값 이하이면 열린다. */
  need: number;
  /** lib/rankI18n.ts 의 문구 키 */
  labelKey: string;
  /** public/builder/robots/*.png */
  img: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

export const ROBOTS: RobotType[] = [
  { id: "humanoid", need: 6, labelKey: "bRbHumanoid", img: "/builder/robots/humanoid.png", power: 10, armor: 8, mobility: 10, ai: 12, cost: 4200 },
  { id: "home", need: 6, labelKey: "bRbHome", img: "/builder/robots/home.png", power: 2, armor: 4, mobility: 8, ai: 14, cost: 1800 },
  { id: "quadruped", need: 6, labelKey: "bRbQuadruped", img: "/builder/robots/quadruped.png", power: 6, armor: 6, mobility: 18, ai: 8, cost: 3200 },
  { id: "industrial", need: 5, labelKey: "bRbIndustrial", img: "/builder/robots/industrial.png", power: 22, armor: 14, mobility: 4, ai: 4, cost: 6800 },
  { id: "drone", need: 3, labelKey: "bRbDrone", img: "/builder/robots/drone.png", power: 4, armor: 2, mobility: 22, ai: 10, cost: 5400 },
  { id: "special", need: 2, labelKey: "bRbSpecial", img: "/builder/robots/special.png", power: 14, armor: 18, mobility: 6, ai: 6, cost: 8800 },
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

/* ── 부품 ─────────────────────────────────────────────────── */

export type SlotId = "head" | "body" | "arm" | "leg" | "module";
export type ColorId =
  | "pearl"
  | "iron"
  | "blue"
  | "mint"
  | "titan"
  | "gold"
  | "crimson"
  | "stealth";

export type Part = {
  id: string;
  slot: SlotId;
  need: number;
  labelKey: string;
  img: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

const P = (
  id: string,
  slot: SlotId,
  need: number,
  labelKey: string,
  img: string,
  stats: Partial<Pick<Part, "power" | "armor" | "mobility" | "ai">> = {},
  cost = 0,
): Part => ({
  id,
  slot,
  need,
  labelKey,
  img,
  power: 0,
  armor: 0,
  mobility: 0,
  ai: 0,
  cost,
  ...stats,
});

const IMG = (name: string) => `/builder/parts/${name}.png`;

export const PARTS: Part[] = [
  /* ── 머리 ── */
  P("visor", "head", 6, "bHeadVisor", IMG("head_visor"), { ai: 10, armor: 4 }, 400),
  P("scan", "head", 6, "bHeadScan", IMG("head_scan"), { ai: 8, mobility: 4 }, 600),
  P("screen", "head", 6, "bHeadScreen", IMG("head_screen"), { ai: 6, armor: 8 }, 500),
  P("cyclops", "head", 5, "bHeadCyclops", IMG("head_cyclops"), { ai: 14, armor: 2 }, 1500),
  P("knight", "head", 4, "bHeadKnight", IMG("head_knight"), { armor: 10, ai: 4 }, 2000),
  P("cmd", "head", 3, "bHeadCommander", IMG("head_cmd"), { ai: 12, armor: 6 }, 3800),
  P("stealth", "head", 2, "bHeadStealth", IMG("head_stealth"), { ai: 16, mobility: 6 }, 5200),
  P("titanh", "head", 1, "bHeadTitan", IMG("head_titan"), { armor: 18, ai: 6 }, 7000),

  /* ── 몸통 ── */
  P("slim", "body", 6, "bBodySlim", IMG("body_slim"), { mobility: 8, ai: 4 }, 600),
  P("round", "body", 6, "bBodyRound", IMG("body_round"), { ai: 6, armor: 6 }, 500),
  P("tank", "body", 6, "bBodyTank", IMG("body_tank"), { armor: 16, power: 6 }, 900),
  P("aero", "body", 5, "bBodyAero", IMG("body_aero"), { mobility: 12, power: 2 }, 1200),
  P("reactor", "body", 4, "bBodyReactor", IMG("body_reactor"), { power: 14, ai: 6 }, 2400),
  P("hex", "body", 3, "bBodyHex", IMG("body_hex"), { armor: 12, ai: 8 }, 2600),
  P("orb", "body", 2, "bBodyOrb", IMG("body_orb"), { ai: 10, mobility: 6 }, 3600),
  P("titanb", "body", 1, "bBodyTitan", IMG("body_titan"), { armor: 22, power: 10 }, 6800),

  /* ── 팔 ── */
  P("hand", "arm", 6, "bArmHand", IMG("arm_hand"), { ai: 6, armor: 2 }, 400),
  P("tool", "arm", 6, "bArmTool", IMG("arm_tool"), { power: 8, ai: 4 }, 600),
  P("lift", "arm", 6, "bArmLift", IMG("arm_lift"), { power: 16 }, 800),
  P("grapple", "arm", 5, "bArmGrapple", IMG("arm_grapple"), { power: 6, mobility: 4 }, 1100),
  P("dual", "arm", 4, "bArmDual", IMG("arm_dual"), { power: 14, armor: 4 }, 1900),
  P("beam", "arm", 3, "bArmBeam", IMG("arm_beam"), { power: 12, mobility: 4 }, 2600),
  P("claw", "arm", 2, "bArmClaw", IMG("arm_claw"), { power: 18, mobility: 2 }, 3400),
  P("blade", "arm", 1, "bArmBlade", IMG("arm_blade"), { power: 20, mobility: 6 }, 5600),

  /* ── 다리 · 이동 ── */
  P("biped", "leg", 6, "bLegBiped", IMG("leg_biped"), { mobility: 10, armor: 2 }, 600),
  P("wheel", "leg", 6, "bLegWheel", IMG("leg_wheel"), { mobility: 14 }, 500),
  P("quad", "leg", 6, "bLegQuad", IMG("leg_quad"), { mobility: 12, power: 4 }, 900),
  P("spider", "leg", 5, "bLegSpider", IMG("leg_spider"), { mobility: 16, armor: 2 }, 1400),
  P("track", "leg", 4, "bLegTrack", IMG("leg_track"), { armor: 10, mobility: 4 }, 1800),
  P("mecha", "leg", 3, "bLegMecha", IMG("leg_mecha"), { armor: 16, power: 6 }, 3000),
  P("hover", "leg", 2, "bLegHover", IMG("leg_hover"), { mobility: 18, ai: 4 }, 4200),
  P("spring", "leg", 1, "bLegSpring", IMG("leg_spring"), { mobility: 12, power: 6 }, 5200),

  /* ── 특수기능 모듈 ── */
  P("core", "module", 6, "bModCore", IMG("mod_core"), { ai: 16 }, 1600),
  P("sense", "module", 6, "bModScan", IMG("mod_scan"), { ai: 8, mobility: 6 }, 1200),
  P("shield", "module", 5, "bModShield", IMG("mod_shield"), { armor: 14 }, 2600),
  P("radar", "module", 4, "bModRadar", IMG("mod_radar"), { ai: 10, mobility: 4 }, 1700),
  P("jammer", "module", 3, "bModJammer", IMG("mod_jammer"), { ai: 12, armor: 4 }, 2400),
  P("drone", "module", 3, "bModDrone", IMG("mod_drone"), { mobility: 8, ai: 8 }, 2200),
  P("thruster", "module", 2, "bModThruster", IMG("mod_thruster"), { mobility: 16 }, 2800),
  P("wing", "module", 1, "bModWing", IMG("mod_wing"), { mobility: 20, ai: 4 }, 4800),
];

export const SLOTS: SlotId[] = ["head", "body", "arm", "leg", "module"];

/** 부위 이름 키 — 화면 제목 · 요약에서 함께 쓴다. */
export const SLOT_LABEL: Record<SlotId, string> = {
  head: "bSlotHead",
  body: "bSlotBody",
  arm: "bSlotArm",
  leg: "bSlotLeg",
  module: "bSlotModule",
};

/** 단계 제목 키 */
export const SLOT_STEP: Record<SlotId, string> = {
  head: "bStepHead",
  body: "bStepBody",
  arm: "bStepArm",
  leg: "bStepLeg",
  module: "bSlotModule",
};

export type Parts = Record<SlotId, string>;

export const DEFAULT_PARTS: Parts = {
  head: "visor",
  body: "slim",
  arm: "hand",
  leg: "biped",
  module: "core",
};

export function partOf(slot: SlotId, id: string): Part {
  return PARTS.find((part) => part.slot === slot && part.id === id) ?? PARTS.find((p) => p.slot === slot)!;
}

export function partsInSlot(slot: SlotId): Part[] {
  return PARTS.filter((part) => part.slot === slot);
}

export function isPartOpen(part: Part, userLevel: number): boolean {
  return userLevel <= part.need;
}

/** 조립 스테이지용 투명 파츠 — public/builder/parts-alpha/*.webp (배경 제거본) */
export function alphaOf(part: Part): string {
  return part.img.replace("/builder/parts/", "/builder/parts-alpha/").replace(/\.png$/, ".webp");
}

/** 로봇 종류별 초기 프리셋 — 베이스를 고르면 그 컨셉의 파츠로 맞춰 준다. */
const ROBOT_PARTS: Record<RobotId, Parts> = {
  humanoid: { head: "visor", body: "slim", arm: "hand", leg: "biped", module: "core" },
  home: { head: "screen", body: "round", arm: "hand", leg: "wheel", module: "sense" },
  quadruped: { head: "scan", body: "round", arm: "tool", leg: "quad", module: "sense" },
  industrial: { head: "cmd", body: "tank", arm: "lift", leg: "track", module: "shield" },
  drone: { head: "scan", body: "reactor", arm: "beam", leg: "quad", module: "thruster" },
  special: { head: "cmd", body: "reactor", arm: "beam", leg: "track", module: "shield" },
};

/** 등급 때문에 잠긴 파츠는 기본 파츠로 대신한 프리셋. */
export function presetParts(robotId: string, userLevel: number): Parts {
  const preset = ROBOT_PARTS[robotOf(robotId).id];
  const out: Parts = { ...DEFAULT_PARTS };
  for (const slot of SLOTS) {
    const part = partOf(slot, preset[slot]);
    out[slot] = isPartOpen(part, userLevel) ? part.id : DEFAULT_PARTS[slot];
  }
  return out;
}

export function partLabel(part: Part, lang: Locale): string {
  return rc(lang)[part.labelKey] ?? part.id;
}

/* ── 슈트 컬러 ─────────────────────────────────────────────── */

export type SuitColor = {
  id: ColorId;
  need: number;
  labelKey: string;
  /** 팔레트 스와치 · 뱃지에 쓰는 대표색 */
  hex: string;
  /** 3D 아머에 입히는 컬러 라이팅 (background-blend-mode: color 로 합성) */
  tint: string;
  /** 아머 명암 · 발광을 살리는 CSS 필터 (hue-rotate · saturate · brightness · contrast) */
  filter: string;
  /** 조립 파츠(PNG)용 필터 — 원본 렌더가 밝은 금속이라 사진용 filter보다 약하게 쓴다. */
  rig: string;
};

export const COLORS: SuitColor[] = [
  {
    id: "pearl",
    need: 6,
    labelKey: "bColPearl",
    hex: "#eaf3ff",
    tint: "rgba(232, 244, 255, 0.16)",
    filter: "hue-rotate(0deg) saturate(1) brightness(1) contrast(1)",
    rig: "saturate(1.04) brightness(1.02) contrast(1.03)",
  },
  {
    id: "iron",
    need: 6,
    labelKey: "bColIron",
    hex: "#d33a2c",
    tint: "rgba(212, 48, 36, 0.78)",
    filter: "sepia(0.28) hue-rotate(-12deg) saturate(1.35) brightness(1.03) contrast(1.06)",
    rig: "saturate(1.3) brightness(1.16) contrast(1.06)",
  },
  {
    id: "blue",
    need: 6,
    labelKey: "bColBlue",
    hex: "#2f8dff",
    tint: "rgba(40, 130, 255, 0.6)",
    filter: "hue-rotate(6deg) saturate(1.2) brightness(1) contrast(1.04)",
    rig: "saturate(1.22) brightness(1.08) contrast(1.05)",
  },
  {
    id: "mint",
    need: 6,
    labelKey: "bColMint",
    hex: "#43e3b0",
    tint: "rgba(60, 230, 178, 0.55)",
    filter: "hue-rotate(48deg) saturate(1.1) brightness(1.02) contrast(1.02)",
    rig: "saturate(1.18) brightness(1.1) contrast(1.03)",
  },
  {
    id: "titan",
    need: 5,
    labelKey: "bColTitan",
    hex: "#b6c8dd",
    tint: "rgba(178, 198, 222, 0.42)",
    filter: "hue-rotate(-10deg) saturate(0.55) brightness(0.98) contrast(1.08)",
    rig: "saturate(0.78) brightness(1.06) contrast(1.05)",
  },
  {
    id: "gold",
    need: 4,
    labelKey: "bColGold",
    hex: "#f7dba6",
    tint: "rgba(244, 206, 132, 0.66)",
    filter: "hue-rotate(22deg) saturate(1.15) brightness(1.04) contrast(1.04)",
    rig: "saturate(1.15) brightness(1.14) contrast(1.03)",
  },
  {
    id: "crimson",
    need: 3,
    labelKey: "bColCrimson",
    hex: "#a2102a",
    tint: "rgba(150, 14, 40, 0.74)",
    filter: "hue-rotate(-14deg) saturate(1.35) brightness(0.94) contrast(1.1)",
    rig: "saturate(1.35) brightness(1.1) contrast(1.08)",
  },
  {
    id: "stealth",
    need: 2,
    labelKey: "bColStealth",
    hex: "#2a2f3a",
    tint: "rgba(18, 22, 30, 0.82)",
    filter: "hue-rotate(190deg) saturate(0.35) brightness(0.72) contrast(1.22)",
    rig: "saturate(0.55) brightness(0.8) contrast(1.14)",
  },
];

export const DEFAULT_COLOR: ColorId = "pearl";

export function colorOf(id: string): SuitColor {
  return COLORS.find((color) => color.id === id) ?? COLORS[0];
}

export function isColorOpen(color: SuitColor, userLevel: number): boolean {
  return userLevel <= color.need;
}

export function colorLabel(color: SuitColor, lang: Locale): string {
  return rc(lang)[color.labelKey] ?? color.id;
}

/* ── 부위별 컬러 ────────────────────────────────────────────── */

/** 부위마다 따로 고른 색. 비어 있으면 전체 색(color)을 따른다. */
export type PartColors = Partial<Record<SlotId, ColorId>>;

/** 부위별 컬러를 고를 수 있는 자리 — 머리 · 몸통 · 팔 · 다리 · 모듈 */
export const COLOR_SLOTS: SlotId[] = ["head", "body", "arm", "leg", "module"];

/** 이 부위에 실제로 칠할 색 */
export function slotColor(slot: SlotId, base: ColorId, partColors?: PartColors): SuitColor {
  return colorOf(partColors?.[slot] ?? base);
}

/** 부위별 색을 하나도 고르지 않았는지(전체 통일 상태) */
export function isUnifiedColor(partColors?: PartColors): boolean {
  return !partColors || COLOR_SLOTS.every((slot) => !partColors[slot]);
}

/** 전체 색을 바꾸면 부위별 지정을 모두 지워 다시 한 색으로 통일한다. */
export function withUnifiedColor(partColors: PartColors | undefined, color: ColorId): PartColors {
  const next: PartColors = { ...(partColors ?? {}) };
  for (const slot of COLOR_SLOTS) delete next[slot];
  void color;
  return next;
}

/** 저장본 · 초안에 담을 부위별 색 — 실제로 지정된 부위만 남긴다. */
export function cleanPartColors(partColors?: PartColors): PartColors {
  const out: PartColors = {};
  for (const slot of COLOR_SLOTS) {
    const id = partColors?.[slot];
    if (id) out[slot] = id;
  }
  return out;
}

/* ── 특별 능력 ─────────────────────────────────────────────── */

export type Ability = {
  id: string;
  need: number;
  labelKey: string;
  emoji: string;
  power: number;
  armor: number;
  mobility: number;
  ai: number;
  cost: number;
};

const A = (
  id: string,
  need: number,
  labelKey: string,
  emoji: string,
  stats: Partial<Pick<Ability, "power" | "armor" | "mobility" | "ai">> = {},
  cost = 0,
): Ability => ({
  id,
  need,
  labelKey,
  emoji,
  power: 0,
  armor: 0,
  mobility: 0,
  ai: 0,
  cost,
  ...stats,
});

export const ABILITIES: Ability[] = [
  A("talk", 6, "bAbTalk", "💬", { ai: 18 }, 900),
  A("strong", 6, "bAbStrong", "💪", { power: 20 }, 800),
  A("auto", 6, "bAbAuto", "🧭", { mobility: 16, ai: 6 }, 1000),
  A("emotion", 6, "bAbEmotion", "😊", { ai: 8, armor: 2 }, 600),
  A("night", 5, "bAbNight", "🌙", { ai: 8, mobility: 4 }, 1200),
  A("charge", 4, "bAbCharge", "⚡", { power: 6, mobility: 6 }, 1100),
  A("water", 3, "bAbWater", "💧", { armor: 8 }, 1300),
  A("fly", 2, "bAbFly", "🚀", { mobility: 20 }, 2200),
];

export const MAX_ABILITIES = 3;

export function abilityOf(id: string): Ability | undefined {
  return ABILITIES.find((ability) => ability.id === id);
}

export function isAbilityOpen(ability: Ability, userLevel: number): boolean {
  return userLevel <= ability.need;
}

export function abilityLabel(ability: Ability, lang: Locale): string {
  return rc(lang)[ability.labelKey] ?? ability.id;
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
export function buildStats(robotId: string, parts: Parts, abilities: string[] = []): Stats {
  const robot = robotOf(robotId);
  const chosen = SLOTS.map((slot) => partOf(slot, parts[slot]));
  const picked = abilities.map(abilityOf).filter((a): a is Ability => Boolean(a));
  const all = [robot, ...chosen, ...picked];
  const sum = (key: keyof Stats) => all.reduce((total, item) => total + item[key], 0);
  return {
    power: clampStat(STAT_BASE + sum("power")),
    armor: clampStat(STAT_BASE + sum("armor")),
    mobility: clampStat(STAT_BASE + sum("mobility")),
    ai: clampStat(STAT_BASE + sum("ai")),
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
export function buildSpecs(robotId: string, parts: Parts, abilities: string[] = []): Specs {
  const stats = buildStats(robotId, parts, abilities);
  const robot = robotOf(robotId);
  const chosen = SLOTS.map((slot) => partOf(slot, parts[slot]));
  const picked = abilities.map(abilityOf).filter((a): a is Ability => Boolean(a));
  const power = Math.round((0.6 + stats.power / 26) * 100) / 100;
  const payload = Math.round(stats.power * 1.7);
  const runtime = Math.round((1.6 + (110 - stats.mobility) / 22) * 10) / 10;
  const cost =
    Math.round(
      (BASE_COST +
        robot.cost +
        chosen.reduce((sum, part) => sum + part.cost, 0) +
        picked.reduce((sum, a) => sum + a.cost, 0)) /
        100,
    ) * 100;
  return { power, payload, runtime, cost };
}

/** 이 로봇이 잘하는 일 — 기체의 기본 역할을 가장 강한 스탯이 살짝 바꾼다. */
export type RoleId = "home" | "cargo" | "pet" | "guardian" | "patrol";

const ROBOT_ROLE: Record<RobotId, RoleId> = {
  humanoid: "guardian",
  home: "home",
  quadruped: "pet",
  industrial: "cargo",
  drone: "patrol",
  special: "patrol",
};

export function robotRole(robotId: string, parts: Parts, abilities: string[] = []): RoleId {
  const stats = buildStats(robotId, parts, abilities);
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

export function accentOf(colorId: string): string {
  return colorOf(colorId).hex;
}

/* ── 저장 · 공유 ───────────────────────────────────────────── */

export type Design = {
  id: string;
  name: string;
  /** 저장 시각 ISO 문자열 */
  created: string;
  robot: RobotId;
  color: ColorId;
  /** 부위별로 고른 색 — 없으면 color 하나로 통일. */
  partColors?: PartColors;
  parts: Parts;
  abilities: string[];
};

const DESIGN_KEY = "gr_designs_v3";

function isParts(value: unknown): value is Parts {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return SLOTS.every((slot) => typeof record[slot] === "string");
}

/** 예전(v2) 저장본의 부위 이름을 지금 부품으로 옮긴다. */
const OLD_PART: Record<SlotId, Record<string, string>> = {
  head: { visor: "visor", pet: "scan", antenna: "scan", goggle: "cmd", crown: "cmd", commander: "cmd" },
  body: { slim: "slim", round: "round", tank: "tank", reactor: "reactor", armor: "tank", capsule: "round" },
  arm: { hand: "hand", tool: "tool", lift: "lift", claw: "tool", blaster: "beam", shield: "beam" },
  leg: { biped: "biped", wheel: "wheel", quad: "quad", track: "track", hover: "quad", spring: "biped" },
  module: { core: "core", scan: "sense", shield: "shield", thruster: "thruster" },
};

function migrateV2(): Design[] {
  try {
    const raw = window.localStorage.getItem("gr_designs_v2");
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: Design[] = [];
    for (const item of parsed) {
      if (typeof item !== "object" || item === null) continue;
      const record = item as Record<string, unknown>;
      const oldParts = record.parts as Record<string, unknown> | undefined;
      if (!oldParts || typeof record.name !== "string") continue;
      const parts = {
        head: OLD_PART.head[String(oldParts.head)] ?? DEFAULT_PARTS.head,
        body: OLD_PART.body[String(oldParts.body)] ?? DEFAULT_PARTS.body,
        arm: OLD_PART.arm[String(oldParts.arm)] ?? DEFAULT_PARTS.arm,
        leg: OLD_PART.leg[String(oldParts.leg)] ?? DEFAULT_PARTS.leg,
        module: DEFAULT_PARTS.module,
      };
      const oldColor = String(oldParts.color ?? "pearl");
      const color = (COLORS.some((c) => c.id === oldColor) ? oldColor : oldColor === "sunset" ? "gold" : "pearl") as ColorId;
      out.push({
        id: typeof record.id === "string" ? record.id : designKey(),
        name: record.name,
        created: typeof record.created === "string" ? record.created : new Date().toISOString(),
        robot: "humanoid",
        color,
        parts,
        abilities: Array.isArray(record.abilities) ? record.abilities.filter((a): a is string => typeof a === "string") : [],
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
    if (!raw) return migrateV2();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Design => {
        if (typeof item !== "object" || item === null) return false;
        const record = item as Record<string, unknown>;
        return (
          typeof record.id === "string" &&
          typeof record.name === "string" &&
          typeof record.created === "string" &&
          isParts(record.parts) &&
          Array.isArray(record.abilities)
        );
      })
      .slice(0, MAX_DESIGNS);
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
    role: roleLabel(robotRole(robotId, DEFAULT_PARTS), lang),
  });
}

/**
 * 조립 결과 한 줄 특징 — 고른 부위와 계산된 스탯을 한 문장으로 요약한다.
 * 화면 카드와 복사 카드가 같은 문장을 쓰도록 여기서만 만든다.
 */
export function designSummary(robotId: string, parts: Parts, stats: Stats, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bSummaryTpl ?? "", {
    head: partLabel(partOf("head", parts.head), lang),
    body: partLabel(partOf("body", parts.body), lang),
    arm: partLabel(partOf("arm", parts.arm), lang),
    leg: partLabel(partOf("leg", parts.leg), lang),
    strength: stats.power,
    brain: stats.ai,
    speed: stats.mobility,
    charm: stats.armor,
  });
}

/** 할 수 있는 일 — 역할 문장 + 고른 특별 능력 이름을 한 줄로. */
export function canDoLine(robotId: string, parts: Parts, abilities: string[], lang: Locale): string {
  const copy = rc(lang);
  const labels = abilities
    .map((id) => abilityOf(id))
    .filter((a): a is Ability => Boolean(a))
    .map((ability) => abilityLabel(ability, lang));
  const role = fill(copy.bCanDoTpl ?? "{role}", {
    role: roleLabel(robotRole(robotId, parts, abilities), lang),
  });
  return labels.length > 0 ? `${role} · ${labels.join(" · ")}` : role;
}

export function designJson(design: Design, specs: Specs, stats: Stats, lang: Locale): string {
  const copy = rc(lang);
  const part = (slot: SlotId) => partLabel(partOf(slot, design.parts[slot]), lang);
  return JSON.stringify(
    {
      app: "Global Robot Hub",
      kind: "custom-robot-design",
      name: design.name,
      id: design.id,
      savedAt: design.created,
      robot: robotLabel(robotOf(design.robot), lang),
      parts: {
        [copy.bSlotHead]: part("head"),
        [copy.bSlotBody]: part("body"),
        [copy.bSlotArm]: part("arm"),
        [copy.bSlotLeg]: part("leg"),
        [copy.bSlotModule]: part("module"),
        [copy.bSlotColor]: colorLabel(colorOf(design.color), lang),
      },
      colors: {
        [copy.bColorTargetAll]: colorLabel(colorOf(design.color), lang),
        ...Object.fromEntries(
          COLOR_SLOTS.map((slot) => [copy[SLOT_LABEL[slot]], colorLabel(slotColor(slot, design.color, design.partColors), lang)]),
        ),
      },
      abilities: design.abilities.map((id) => {
        const ability = abilityOf(id);
        return ability ? abilityLabel(ability, lang) : id;
      }),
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
  const part = (slot: SlotId) => partLabel(partOf(slot, design.parts[slot]), lang);
  const abilities = design.abilities
    .map((id) => {
      const ability = abilityOf(id);
      return ability ? abilityLabel(ability, lang) : id;
    })
    .join(" · ");
  return [
    `⚡ ${design.name}`,
    `GLOBAL ROBOT · ${fill(copy.bAutoName, { lv: level, role: roleLabel(robotRole(design.robot, design.parts, design.abilities), lang) })}`,
    canDoLine(design.robot, design.parts, design.abilities, lang),
    "",
    `${copy.bStepRobot}  ${robotLabel(robotOf(design.robot), lang)}`,
    `${copy.bSlotHead}  ${part("head")}`,
    `${copy.bSlotBody}  ${part("body")}`,
    `${copy.bSlotArm}  ${part("arm")}`,
    `${copy.bSlotLeg}  ${part("leg")}`,
    `${copy.bSlotModule}  ${part("module")}`,
    `${copy.bSlotColor}  ${colorLabel(colorOf(design.color), lang)}`,
    ...COLOR_SLOTS.filter((slot) => design.partColors?.[slot]).map(
      (slot) => `${copy[SLOT_LABEL[slot]]} ${copy.bSlotColor}  ${colorLabel(slotColor(slot, design.color, design.partColors), lang)}`,
    ),
    `${copy.bAbilityTitle}  ${abilities || "-"}`,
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

/** 조합 고유 코드 — 같은 파츠·색이면 언제나 같은 코드가 나온다. 완성 카드에 찍는다. */
export function designCode(parts: Parts, colorId: string, robotId: string, partColors?: PartColors): string {
  const perSlot = COLOR_SLOTS.map((slot) => partColors?.[slot] ?? "-").join(",");
  const raw = `${robotId}|${SLOTS.map((slot) => parts[slot]).join(",")}|${colorId}|${perSlot}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `GR-${(h >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 6)}`;
}
