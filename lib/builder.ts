import { MAX_DESIGNS } from "./rank";
import { rc, fill } from "./rankI18n";
import type { Locale } from "./types";

/**
 * 커스텀 로봇 설계실.
 *
 * 파츠마다 출력·가반하중·가동시간·원가 계수를 두고, 고른 조합으로 공학 스펙을 계산한다.
 * 계산은 모두 이 파일에서만 하므로 화면과 복사 카드의 숫자가 어긋나지 않는다.
 * 여기 숫자는 설계 놀이용 가정값이며 실제 제품 스펙·견적이 아니다.
 */

export type SlotId = "purpose" | "head" | "arm" | "mobility" | "finish";

export type Part = {
  id: string;
  slot: SlotId;
  /** 이 파츠가 열리는 등급(6=입문 ~ 1=최고). 사용자 등급 번호가 이 값 이하이면 열린다. */
  need: number;
  /** lib/rankI18n.ts 의 문구 키 */
  labelKey: string;
  /** 출력 kW 가산 */
  power: number;
  /** 기본 가반하중 kg 가산 */
  payload: number;
  /** 가반하중 배수 */
  payloadMul: number;
  /** 가동시간 배수 */
  runtimeMul: number;
  /** 원가(USD) */
  cost: number;
  /** 출력·가동시간 배수(외장재) */
  powerMul: number;
  /** 화면 강조색 */
  accent: string;
};

const P = (
  id: string,
  slot: SlotId,
  need: number,
  labelKey: string,
  accent: string,
  over: Partial<Part> = {},
): Part => ({
  id,
  slot,
  need,
  labelKey,
  accent,
  power: 0,
  payload: 0,
  payloadMul: 1,
  runtimeMul: 1,
  cost: 0,
  powerMul: 1,
  ...over,
});

export const PARTS: Part[] = [
  /* 용도 — 모든 등급에서 선택 가능 */
  P("home", "purpose", 6, "bPurposeHome", "#4fe6ff", { powerMul: 0.8, payloadMul: 0.8, runtimeMul: 1.15, cost: 0 }),
  P("store", "purpose", 6, "bPurposeStore", "#4fe6ff", { powerMul: 1.0, payloadMul: 1.0, runtimeMul: 1.0, cost: 0 }),
  P("factory", "purpose", 6, "bPurposeFactory", "#4fe6ff", { powerMul: 1.35, payloadMul: 1.6, runtimeMul: 0.9, cost: 0 }),
  P("survey", "purpose", 6, "bPurposeSurvey", "#4fe6ff", { powerMul: 1.1, payloadMul: 1.1, runtimeMul: 1.5, cost: 0 }),
  P("pet", "purpose", 6, "bPurposePet", "#4fe6ff", { powerMul: 0.6, payloadMul: 0.4, runtimeMul: 1.3, cost: 0 }),

  /* 헤드 · 비전 */
  P("ai", "head", 6, "bHeadAI", "#4fe6ff", { power: 0.35, runtimeMul: 1.0, cost: 1200 }),
  P("lidar", "head", 5, "bHeadLidar", "#8ec2ff", { power: 0.25, runtimeMul: 1.0, cost: 1800 }),
  P("screen", "head", 3, "bHeadScreen", "#b48cff", { power: 0.6, runtimeMul: 0.95, cost: 2600 }),

  /* 매니퓰레이터 */
  P("grip", "arm", 6, "bArmGrip", "#4fe6ff", { power: 0.4, payload: 5, runtimeMul: 1.0, cost: 1600 }),
  P("dual", "arm", 4, "bArmDual", "#4ff0b0", { power: 1.1, payload: 25, runtimeMul: 0.92, cost: 5400 }),
  P("tip", "arm", 2, "bArmTip", "#b48cff", { power: 0.3, payload: 3, runtimeMul: 1.05, cost: 6800 }),

  /* 구동부 · 하체 */
  P("wheel", "mobility", 6, "bMobWheel", "#4fe6ff", { power: 0.5, payloadMul: 1.6, runtimeMul: 1.0, cost: 900 }),
  P("quad", "mobility", 3, "bMobQuad", "#4ff0b0", { power: 1.6, payloadMul: 1.3, runtimeMul: 1.1, cost: 4800 }),
  P("biped", "mobility", 4, "bMobBiped", "#ffd77e", { power: 2.2, payloadMul: 1.0, runtimeMul: 0.95, cost: 7200 }),

  /* 중량급 · 외장 */
  P("titanium", "finish", 6, "bFinTitanium", "#9fb7d4", { payload: 2, powerMul: 1.0, cost: 1800 }),
  P("carbon", "finish", 5, "bFinCarbon", "#6f8fb3", { payload: 1, powerMul: 0.88, cost: 2600 }),
  P("sapphire", "finish", 3, "bFinSapphire", "#7ec8ff", { payload: 3, powerMul: 0.94, cost: 4200 }),
  P("gold", "finish", 1, "bFinGold", "#ffd77e", { payload: 4, powerMul: 1.08, cost: 12000 }),
];

export const SLOTS: SlotId[] = ["purpose", "head", "arm", "mobility", "finish"];

export const SLOT_LABEL: Record<SlotId, string> = {
  purpose: "bPurpose",
  head: "bHead",
  arm: "bArm",
  mobility: "bMobility",
  finish: "bFinish",
};

export type Parts = Record<SlotId, string>;

export const DEFAULT_PARTS: Parts = {
  purpose: "store",
  head: "ai",
  arm: "grip",
  mobility: "wheel",
  finish: "titanium",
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

export type Specs = {
  power: number;
  payload: number;
  runtime: number;
  cost: number;
};

const BASE_COST = 2500;
/** 만충 배터리 기준 에너지(kWh 가정). 출력으로 나눠 가동시간을 낸다. */
const ENERGY_KWH = 6.5;

export function buildSpecs(parts: Parts): Specs {
  const chosen = SLOTS.map((slot) => partOf(slot, parts[slot]));
  const purpose = chosen[0];
  const finish = chosen[4];

  const powerRaw =
    (0.9 +
      chosen.reduce((sum, part) => sum + part.power, 0)) *
    purpose.powerMul *
    finish.powerMul;
  const power = Math.max(0.4, powerRaw);

  const payloadRaw =
    chosen.reduce((sum, part) => sum + part.payload, 0) *
      chosen.reduce((mul, part) => mul * part.payloadMul, 1) *
      purpose.payloadMul;
  const payload = Math.max(0, payloadRaw);

  const runtimeRaw =
    (ENERGY_KWH / power) *
    chosen.reduce((mul, part) => mul * part.runtimeMul, 1);
  const runtime = Math.max(0.5, runtimeRaw);

  const costRaw =
    (BASE_COST + chosen.reduce((sum, part) => sum + part.cost, 0)) *
    (0.6 + purpose.payloadMul * 0.4);

  return {
    power: Math.round(power * 100) / 100,
    payload: Math.round(payload * 10) / 10,
    runtime: Math.round(runtime * 10) / 10,
    cost: Math.round(costRaw / 100) * 100,
  };
}

export function accentOf(parts: Parts): string {
  return partOf("finish", parts.finish).accent;
}

export type Design = {
  id: string;
  name: string;
  /** 저장 시각 ISO 문자열 */
  created: string;
  parts: Parts;
};

const DESIGN_KEY = "gr_designs_v1";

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
          isParts(record.parts)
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

export function autoName(parts: Parts, level: number, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bAutoName, {
    lv: level,
    purpose: partLabel(partOf("purpose", parts.purpose), lang),
  });
}

/**
 * 조립 결과 한 줄 특징 — 고른 파츠와 계산된 스펙을 한 문장으로 요약한다.
 * 화면 카드와 복사 카드가 같은 문장을 쓰도록 여기서만 만든다.
 */
export function designSummary(parts: Parts, specs: Specs, lang: Locale): string {
  const copy = rc(lang);
  return fill(copy.bSummaryTpl ?? "", {
    purpose: partLabel(partOf("purpose", parts.purpose), lang),
    mobility: partLabel(partOf("mobility", parts.mobility), lang),
    arm: partLabel(partOf("arm", parts.arm), lang),
    finish: partLabel(partOf("finish", parts.finish), lang),
    power: specs.power,
    payload: specs.payload,
    runtime: specs.runtime,
  });
}

export function designJson(design: Design, specs: Specs, lang: Locale): string {
  const copy = rc(lang);
  return JSON.stringify(
    {
      app: "Global Robot Hub",
      kind: "custom-robot-design",
      name: design.name,
      id: design.id,
      savedAt: design.created,
      parts: {
        [copy.bPurpose]: partLabel(partOf("purpose", design.parts.purpose), lang),
        [copy.bHead]: partLabel(partOf("head", design.parts.head), lang),
        [copy.bArm]: partLabel(partOf("arm", design.parts.arm), lang),
        [copy.bMobility]: partLabel(partOf("mobility", design.parts.mobility), lang),
        [copy.bFinish]: partLabel(partOf("finish", design.parts.finish), lang),
      },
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

export function designCard(design: Design, specs: Specs, lang: Locale, level: number): string {
  const copy = rc(lang);
  const part = (slot: SlotId) => partLabel(partOf(slot, design.parts[slot]), lang);
  return [
    `⚡ ${design.name}`,
    `GLOBAL ROBOT · ${fill(copy.bAutoName, { lv: level, purpose: part("purpose") })}`,
    designSummary(design.parts, specs, lang),
    "",
    `${copy.bPurpose}  ${part("purpose")}`,
    `${copy.bHead}  ${part("head")}`,
    `${copy.bArm}  ${part("arm")}`,
    `${copy.bMobility}  ${part("mobility")}`,
    `${copy.bFinish}  ${part("finish")}`,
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
