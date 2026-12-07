import { MAX_DESIGNS } from "./rank";
import { rc, fill } from "./rankI18n";
import type { Locale } from "./types";

/**
 * 커스텀 로봇 설계실 — 부위별 파츠 조립.
 *
 * 머리 · 몸통 · 팔 · 다리 · 컬러를 하나씩 고르면 미리보기 그림이 그 자리에서 바뀌고,
 * 힘·지능·속도·인기 네 가지 스탯과 예상 스펙이 함께 다시 계산된다.
 * 계산은 모두 이 파일에서만 하므로 화면·복사 카드의 숫자가 어긋나지 않는다.
 * 여기 숫자는 설계 놀이용 가정값이며 실제 제품 스펙·견적이 아니다.
 */

export type SlotId = "head" | "body" | "arm" | "leg" | "color";

export type Part = {
  id: string;
  slot: SlotId;
  /** 이 파츠가 열리는 등급(6=입문 ~ 1=최고). 사용자 등급 번호가 이 값 이하이면 열린다. */
  need: number;
  /** lib/rankI18n.ts 의 문구 키 */
  labelKey: string;
  emoji: string;
  /** 스탯 가산 (0~40) */
  strength: number;
  brain: number;
  speed: number;
  charm: number;
  /** 예상 원가(USD) 가산 */
  cost: number;
  /** 컬러 파츠만: 실제 색 */
  hex?: string;
};

const P = (
  id: string,
  slot: SlotId,
  need: number,
  labelKey: string,
  emoji: string,
  stats: Partial<Pick<Part, "strength" | "brain" | "speed" | "charm">> = {},
  cost = 0,
  hex?: string,
): Part => ({
  id,
  slot,
  need,
  labelKey,
  emoji,
  strength: 0,
  brain: 0,
  speed: 0,
  charm: 0,
  cost,
  hex,
  ...stats,
});

export const PARTS: Part[] = [
  /* ── 머리 (6) ── */
  P("visor", "head", 6, "bHeadVisor", "🤖", { brain: 8, charm: 4 }, 400),
  P("pet", "head", 6, "bHeadPet", "🐱", { charm: 16, brain: 4 }, 300),
  P("antenna", "head", 6, "bHeadAntenna", "📡", { brain: 12, speed: 4 }, 500),
  P("goggle", "head", 4, "bHeadGoggle", "🕶️", { brain: 10, speed: 8 }, 1500),
  P("crown", "head", 3, "bHeadCrown", "👑", { charm: 18, brain: 10 }, 2600),
  P("commander", "head", 2, "bHeadCommander", "🎖️", { brain: 16, strength: 8 }, 3800),

  /* ── 몸통 (6) ── */
  P("slim", "body", 6, "bBodySlim", "🧍", { speed: 10, brain: 4 }, 600),
  P("round", "body", 6, "bBodyRound", "🏠", { charm: 12, brain: 6 }, 500),
  P("tank", "body", 6, "bBodyTank", "🛡️", { strength: 24 }, 900),
  P("reactor", "body", 4, "bBodyReactor", "⚛️", { brain: 16, strength: 8 }, 2400),
  P("armor", "body", 3, "bBodyArmor", "🦾", { strength: 18, charm: 6 }, 3200),
  P("capsule", "body", 2, "bBodyCapsule", "🥚", { charm: 14, brain: 12 }, 3600),

  /* ── 팔 (6) ── */
  P("hand", "arm", 6, "bArmHand", "✋", { brain: 6, charm: 4 }, 400),
  P("tool", "arm", 6, "bArmTool", "🔧", { brain: 10, speed: 4 }, 600),
  P("lift", "arm", 6, "bArmLift", "🏗️", { strength: 20 }, 800),
  P("claw", "arm", 4, "bArmClaw", "🦀", { strength: 10, speed: 8 }, 1600),
  P("blaster", "arm", 3, "bArmBlaster", "🔫", { strength: 16, speed: 6 }, 2600),
  P("shield", "arm", 2, "bArmShield", "🛡️", { strength: 14, charm: 8 }, 3400),

  /* ── 다리·이동 (6) ── */
  P("biped", "leg", 6, "bLegBiped", "🦵", { speed: 10, charm: 4 }, 600),
  P("wheel", "leg", 6, "bLegWheel", "🛞", { speed: 16 }, 500),
  P("quad", "leg", 6, "bLegQuad", "🕷️", { speed: 12, strength: 6 }, 900),
  P("track", "leg", 4, "bLegTrack", "🚜", { strength: 18, speed: 4 }, 1800),
  P("hover", "leg", 3, "bLegHover", "🛸", { speed: 20, charm: 4 }, 2800),
  P("spring", "leg", 2, "bLegSpring", "🦘", { speed: 14, charm: 8 }, 3000),

  /* ── 컬러 (8) ── */
  P("pearl", "color", 6, "bColPearl", "⚪", { charm: 6 }, 0, "#eef5ff"),
  P("blue", "color", 6, "bColBlue", "🔵", { charm: 6, brain: 2 }, 0, "#3ea6ff"),
  P("mint", "color", 6, "bColMint", "🟢", { charm: 8 }, 0, "#43e3b0"),
  P("gold", "color", 6, "bColGold", "🟡", { charm: 10 }, 0, "#ffd38a"),
  P("titan", "color", 6, "bColTitan", "🩶", { charm: 4, strength: 2 }, 0, "#b6c8dd"),
  P("sunset", "color", 5, "bColSunset", "🟠", { charm: 8, speed: 2 }, 0, "#ffab63"),
  P("crimson", "color", 4, "bColCrimson", "🔴", { charm: 8, strength: 4 }, 0, "#ff6f7d"),
  P("stealth", "color", 3, "bColStealth", "⚫", { speed: 6, charm: 4 }, 0, "#3b4a63"),
];

export const SLOTS: SlotId[] = ["head", "body", "arm", "leg", "color"];

/** 부위 이름 키 — 화면 제목·요약에서 함께 쓴다. */
export const SLOT_LABEL: Record<SlotId, string> = {
  head: "bSlotHead",
  body: "bSlotBody",
  arm: "bSlotArm",
  leg: "bSlotLeg",
  color: "bSlotColor",
};

/** 단계 제목 키 */
export const SLOT_STEP: Record<SlotId, string> = {
  head: "bStepHead",
  body: "bStepBody",
  arm: "bStepArm",
  leg: "bStepLeg",
  color: "bStepColor",
};

export type Parts = Record<SlotId, string>;

export const DEFAULT_PARTS: Parts = {
  head: "visor",
  body: "round",
  arm: "hand",
  leg: "wheel",
  color: "pearl",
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

export function partLabel(part: Part, lang: Locale): string {
  return rc(lang)[part.labelKey] ?? part.id;
}

/* ── 특별 능력 ─────────────────────────────────────────────── */

export type Ability = {
  id: string;
  need: number;
  labelKey: string;
  emoji: string;
  strength: number;
  brain: number;
  speed: number;
  charm: number;
  cost: number;
};

const A = (
  id: string,
  need: number,
  labelKey: string,
  emoji: string,
  stats: Partial<Pick<Ability, "strength" | "brain" | "speed" | "charm">> = {},
  cost = 0,
): Ability => ({
  id,
  need,
  labelKey,
  emoji,
  strength: 0,
  brain: 0,
  speed: 0,
  charm: 0,
  cost,
  ...stats,
});

export const ABILITIES: Ability[] = [
  A("talk", 6, "bAbTalk", "💬", { brain: 18, charm: 6 }, 900),
  A("strong", 6, "bAbStrong", "💪", { strength: 20 }, 800),
  A("auto", 6, "bAbAuto", "🧭", { speed: 16, brain: 6 }, 1000),
  A("emotion", 6, "bAbEmotion", "😊", { charm: 18 }, 600),
  A("night", 5, "bAbNight", "🌙", { brain: 8, speed: 4 }, 1200),
  A("charge", 4, "bAbCharge", "⚡", { speed: 8, strength: 4 }, 1100),
  A("water", 3, "bAbWater", "💧", { strength: 8 }, 1300),
  A("fly", 2, "bAbFly", "🚀", { speed: 20 }, 2200),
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

/* ── 완성 조합 프리셋 ─────────────────────────────────────── */

export type Preset = {
  id: string;
  labelKey: string;
  emoji: string;
  parts: Parts;
  abilities: string[];
};

export const PRESETS: Preset[] = [
  {
    id: "home",
    labelKey: "bPresetHome",
    emoji: "🏠",
    parts: { head: "visor", body: "round", arm: "hand", leg: "wheel", color: "pearl" },
    abilities: ["talk"],
  },
  {
    id: "cargo",
    labelKey: "bPresetCargo",
    emoji: "💪",
    parts: { head: "antenna", body: "tank", arm: "lift", leg: "track", color: "titan" },
    abilities: ["strong", "auto"],
  },
  {
    id: "pet",
    labelKey: "bPresetPet",
    emoji: "🐾",
    parts: { head: "pet", body: "round", arm: "hand", leg: "quad", color: "mint" },
    abilities: ["emotion"],
  },
  {
    id: "guardian",
    labelKey: "bPresetGuardian",
    emoji: "🚀",
    parts: { head: "antenna", body: "slim", arm: "tool", leg: "biped", color: "blue" },
    abilities: ["auto", "talk"],
  },
];

export function presetLabel(preset: Preset, lang: Locale): string {
  return rc(lang)[preset.labelKey] ?? preset.id;
}

/* ── 스탯 · 스펙 ───────────────────────────────────────────── */

export type Stats = { strength: number; brain: number; speed: number; charm: number };

const STAT_MIN = 8;
const STAT_MAX = 99;

function clampStat(value: number): number {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, Math.round(value)));
}

/** 네 스탯 0~99. 어떤 조합도 최소 8은 나오게 해 그래프가 비지 않는다. */
export function buildStats(parts: Parts, abilities: string[] = []): Stats {
  const chosen = SLOTS.map((slot) => partOf(slot, parts[slot]));
  const picked = abilities.map(abilityOf).filter((a): a is Ability => Boolean(a));
  const sum = (key: keyof Stats) =>
    [...chosen, ...picked].reduce((total, part) => total + part[key], 0);
  return {
    strength: clampStat(22 + sum("strength")),
    brain: clampStat(22 + sum("brain")),
    speed: clampStat(22 + sum("speed")),
    charm: clampStat(22 + sum("charm")),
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
export function buildSpecs(parts: Parts, abilities: string[] = []): Specs {
  const stats = buildStats(parts, abilities);
  const chosen = SLOTS.map((slot) => partOf(slot, parts[slot]));
  const picked = abilities.map(abilityOf).filter((a): a is Ability => Boolean(a));
  const power = Math.round((0.6 + stats.strength / 30) * 100) / 100;
  const payload = Math.round(stats.strength * 1.7);
  const runtime = Math.round((1.6 + (110 - stats.speed) / 22) * 10) / 10;
  const cost =
    Math.round(
      (BASE_COST + chosen.reduce((sum, part) => sum + part.cost, 0) + picked.reduce((sum, a) => sum + a.cost, 0)) /
        100,
    ) * 100;
  return { power, payload, runtime, cost };
}

/** 이 로봇이 잘하는 일 — 가장 높은 스탯 하나로 역할을 고른다. */
export type RoleId = "home" | "cargo" | "pet" | "guardian" | "patrol";

export function robotRole(parts: Parts, abilities: string[] = []): RoleId {
  const stats = buildStats(parts, abilities);
  const entries: [RoleId, number][] = [
    ["cargo", stats.strength],
    ["guardian", stats.brain],
    ["patrol", stats.speed],
    ["pet", stats.charm],
  ];
  const max = Math.max(...entries.map(([, value]) => value));
  const min = Math.min(...entries.map(([, value]) => value));
  if (max - min < 8) return "home";
  return entries.find(([, value]) => value === max)![0];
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

export function accentOf(parts: Parts): string {
  return partOf("color", parts.color).hex ?? "#4aa8ff";
}

/* ── 저장 · 공유 ───────────────────────────────────────────── */

export type Design = {
  id: string;
  name: string;
  /** 저장 시각 ISO 문자열 */
  created: string;
  parts: Parts;
  abilities: string[];
};

const DESIGN_KEY = "gr_designs_v2";

function isParts(value: unknown): value is Parts {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return SLOTS.every((slot) => typeof record[slot] === "string");
}

export function loadDesigns(): Design[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DESIGN_KEY);
    if (!raw) return [];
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

export function autoName(parts: Parts, level: number, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bAutoName, {
    lv: level,
    role: roleLabel(robotRole(parts), lang),
  });
}

/**
 * 조립 결과 한 줄 특징 — 고른 부위와 계산된 스탯을 한 문장으로 요약한다.
 * 화면 카드와 복사 카드가 같은 문장을 쓰도록 여기서만 만든다.
 */
export function designSummary(parts: Parts, stats: Stats, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bSummaryTpl ?? "", {
    head: partLabel(partOf("head", parts.head), lang),
    body: partLabel(partOf("body", parts.body), lang),
    arm: partLabel(partOf("arm", parts.arm), lang),
    leg: partLabel(partOf("leg", parts.leg), lang),
    strength: stats.strength,
    brain: stats.brain,
    speed: stats.speed,
    charm: stats.charm,
  });
}

export function canDoLine(parts: Parts, abilities: string[], lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bCanDoTpl ?? "{role}", { role: roleLabel(robotRole(parts, abilities), lang) });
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
      parts: {
        [copy.bSlotHead]: part("head"),
        [copy.bSlotBody]: part("body"),
        [copy.bSlotArm]: part("arm"),
        [copy.bSlotLeg]: part("leg"),
        [copy.bSlotColor]: part("color"),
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
    `GLOBAL ROBOT · ${fill(copy.bAutoName, { lv: level, role: roleLabel(robotRole(design.parts, design.abilities), lang) })}`,
    canDoLine(design.parts, design.abilities, lang),
    "",
    `${copy.bSlotHead}  ${part("head")}`,
    `${copy.bSlotBody}  ${part("body")}`,
    `${copy.bSlotArm}  ${part("arm")}`,
    `${copy.bSlotLeg}  ${part("leg")}`,
    `${copy.bSlotColor}  ${part("color")}`,
    `${copy.bAbilityTitle}  ${abilities || "-"}`,
    "",
    `${copy.bStatPower}  ${stats.strength}`,
    `${copy.bStatBrain}  ${stats.brain}`,
    `${copy.bStatSpeed}  ${stats.speed}`,
    `${copy.bStatCharm}  ${stats.charm}`,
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
