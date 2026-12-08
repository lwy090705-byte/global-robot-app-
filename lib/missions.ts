import type { GearId, RobotId, StyleId } from "./builder";

/**
 * 로봇 미션 출동소 — 설계실에서 저장한 내 로봇을 현장 미션에 보내는 방치형 타이머.
 *
 * 출동 시각과 복귀 시각을 이 기기의 localStorage(gr_mission_v1)에 초 단위 timestamp로
 * 저장하므로 앱을 껐다 켜도 남은 시간이 그대로 이어진다. 서버 계정과 연결하지 않는다.
 *
 * 보상 포인트는 등급·출석·퀴즈와 같은 포인트(lib/rank.ts)에 쌓인다. 소비처는
 *   · 고급 장비 즉시 해금 (스타일마다 잠긴 5종)
 *   · 출동 슬롯 추가 (기본 2 → 최대 4)
 *   · 로봇 강화 (설계별 최대 5단계, 단계마다 보상 +5%)
 * 세 가지다.
 */

export type MissionId = "fire" | "patrol" | "logistics" | "care" | "deepsea" | "assembly";

export type MissionDef = {
  id: MissionId;
  emoji: string;
  nameKey: string;
  descKey: string;
  /** 한 번 출동에 걸리는 시간(분) */
  minutes: number;
  /** 기본 보상 포인트 */
  reward: number;
  /** 이 스타일의 로봇이 출동하면 보상 +25% */
  affinity: StyleId[];
};

export const MISSIONS: MissionDef[] = [
  { id: "fire", emoji: "🔥", nameKey: "mFire", descKey: "dFire", minutes: 12, reward: 120, affinity: ["titan", "slim"] },
  { id: "patrol", emoji: "🛡", nameKey: "mPatrol", descKey: "dPatrol", minutes: 18, reward: 160, affinity: ["stealth", "aero"] },
  { id: "logistics", emoji: "📦", nameKey: "mLogistics", descKey: "dLogistics", minutes: 30, reward: 240, affinity: ["titan", "aero"] },
  { id: "care", emoji: "🧸", nameKey: "mCare", descKey: "dCare", minutes: 40, reward: 300, affinity: ["cute", "slim"] },
  { id: "deepsea", emoji: "🌊", nameKey: "mDeepsea", descKey: "dDeepsea", minutes: 60, reward: 400, affinity: ["stealth", "aero"] },
  { id: "assembly", emoji: "⚙️", nameKey: "mAssembly", descKey: "dAssembly", minutes: 90, reward: 560, affinity: ["slim", "titan"] },
];

export function missionOf(id: string): MissionDef {
  return MISSIONS.find((mission) => mission.id === id) ?? MISSIONS[0];
}

/** 스타일이 추천과 맞으면 보상 25% 추가 */
export const AFFINITY_BONUS = 0.25;

/** 로봇 강화 1단계당 보상 5% 추가 */
export const UPGRADE_STEP = 0.05;
export const UPGRADE_MAX = 5;

/** 강화 1→5단계 비용 */
export const UPGRADE_COSTS = [400, 700, 1000, 1400, 1900];

/** 출동 슬롯 — 기본 2개, 3번째 1,500P, 4번째 3,000P */
export const BASE_SLOTS = 2;
export const MAX_SLOTS = 4;
export const SLOT_COSTS: Record<number, number> = { 3: 1500, 4: 3000 };

/** 스타일 안에서 잠긴 고급 장비(6번째 자리부터) 즉시 해금 비용 */
export const GEAR_COSTS = [300, 500, 800, 1200, 1600];

export type MissionDesign = {
  id: string;
  name: string;
  robot: RobotId;
  style: StyleId;
  gear: GearId;
};

export type Dispatch = {
  id: string;
  mission: MissionId;
  design: MissionDesign;
  /** 출동 시각(ms) */
  start: number;
  /** 복귀 시각(ms) */
  end: number;
  /** 출동할 때 확정한 보상 포인트 */
  reward: number;
  /** 0부터 시작하는 슬롯 번호 */
  slot: number;
};

export type MissionState = {
  v: 1;
  dispatches: Dispatch[];
  /** 구매한 출동 슬롯 수 (기본 2) */
  slots: number;
  /** 즉시 해금한 장비 키 `${style}-${gear}` */
  unlocked: string[];
  /** 설계 id → 강화 단계 (0~5) */
  upgrades: Record<string, number>;
};

const STORAGE_KEY = "gr_mission_v1";

export function emptyMissionState(): MissionState {
  return { v: 1, dispatches: [], slots: BASE_SLOTS, unlocked: [], upgrades: {} };
}

export function missionKey(style: string, gear: string): string {
  return `${style}-${gear}`;
}

/** 강화 단계 (0~5) */
export function upgradeOf(state: MissionState, designId: string): number {
  const value = state.upgrades[designId] ?? 0;
  return Math.max(0, Math.min(UPGRADE_MAX, Math.floor(value)));
}

/** 이 로봇으로 이 미션에 나가면 받을 포인트 */
export function rewardFor(mission: MissionDef, design: MissionDesign, upgrade: number): number {
  const affinity = mission.affinity.includes(design.style) ? 1 + AFFINITY_BONUS : 1;
  const boost = 1 + UPGRADE_STEP * Math.max(0, Math.min(UPGRADE_MAX, upgrade));
  return Math.round(mission.reward * affinity * boost);
}

export function hasAffinity(mission: MissionDef, design: MissionDesign): boolean {
  return mission.affinity.includes(design.style);
}

/** 남은 시간(ms). 이미 끝났으면 0. */
export function remainingMs(dispatch: Dispatch, now: number): number {
  return Math.max(0, dispatch.end - now);
}

export function isReady(dispatch: Dispatch, now: number): boolean {
  return now >= dispatch.end;
}

/** 초 단위를 h:mm:ss / m:ss 로 */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isDesign(value: unknown): value is MissionDesign {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.robot === "string" &&
    typeof record.style === "string" &&
    typeof record.gear === "string"
  );
}

function parseDispatch(value: unknown): Dispatch | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (!isDesign(record.design)) return null;
  const mission = MISSIONS.find((item) => item.id === record.mission);
  if (!mission) return null;
  const start = num(record.start);
  const end = num(record.end);
  if (start <= 0 || end <= start) return null;
  return {
    id: str(record.id) || `d-${start}`,
    mission: mission.id,
    design: record.design,
    start,
    end,
    reward: Math.max(0, Math.round(num(record.reward))),
    slot: Math.max(0, Math.floor(num(record.slot))),
  };
}

export function parseMissionState(raw: string | null): MissionState {
  if (!raw) return emptyMissionState();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyMissionState();
  }
  if (typeof data !== "object" || data === null) return emptyMissionState();
  const record = data as Record<string, unknown>;
  const dispatches = Array.isArray(record.dispatches)
    ? record.dispatches.map(parseDispatch).filter((item): item is Dispatch => item !== null)
    : [];
  const slots = Math.max(BASE_SLOTS, Math.min(MAX_SLOTS, Math.floor(num(record.slots, BASE_SLOTS))));
  const unlocked = Array.isArray(record.unlocked)
    ? record.unlocked.filter((key): key is string => typeof key === "string")
    : [];
  const upgrades: Record<string, number> = {};
  if (typeof record.upgrades === "object" && record.upgrades !== null) {
    for (const [key, value] of Object.entries(record.upgrades as Record<string, unknown>)) {
      upgrades[key] = Math.max(0, Math.min(UPGRADE_MAX, Math.floor(num(value))));
    }
  }
  return { v: 1, dispatches: dispatches.slice(0, MAX_SLOTS), slots, unlocked, upgrades };
}

export function loadMissionState(): MissionState {
  if (typeof window === "undefined") return emptyMissionState();
  try {
    return parseMissionState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return emptyMissionState();
  }
}

export function saveMissionState(state: MissionState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 저장 실패가 화면 상태를 망치지 않게 */
  }
}

export function dispatchId(): string {
  return `d-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

/** 잠긴 장비의 즉시 해금 비용 — 스타일 안에서 6번째 자리부터 [300,500,800,1200,1600] */
export function gearCost(styleGears: GearId[], gear: GearId): number | null {
  const index = styleGears.indexOf(gear);
  if (index < 5) return null;
  return GEAR_COSTS[index - 5] ?? GEAR_COSTS[GEAR_COSTS.length - 1];
}

/** 지금 시각에 복귀해 있는 출동 수 */
export function readyCount(state: MissionState, now: number): number {
  return state.dispatches.filter((dispatch) => dispatch.end <= now).length;
}

/** 가장 빨리 복귀할 출동의 남은 시간(ms). 없으면 null. */
export function nextReturnMs(state: MissionState, now: number): number | null {
  if (!state.dispatches.length) return null;
  const soonest = Math.min(...state.dispatches.map((dispatch) => dispatch.end));
  return Math.max(0, soonest - now);
}
