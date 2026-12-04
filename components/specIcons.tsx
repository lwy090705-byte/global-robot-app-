"use client";

import type { Robot, SpecValue } from "@/lib/types";
import {
  BatteryIcon,
  BoltIcon,
  BoxIcon,
  ChipIcon,
  JointIcon,
  RulerIcon,
  WeightIcon,
} from "./icons";

/** 스펙 키 → 아이콘. 카드에 3줄로 보여 줄 때만 쓴다. */
export function SpecIcon({ k }: { k: string }) {
  switch (k) {
    case "height":
    case "size":
    case "reach":
      return <RulerIcon />;
    case "weight":
      return <WeightIcon />;
    case "speed":
      return <BoltIcon />;
    case "battery":
    case "runtime":
    case "charge":
    case "range":
      return <BatteryIcon />;
    case "payload":
    case "lift":
    case "carry":
      return <BoxIcon />;
    case "dof":
    case "hand":
    case "hands":
    case "arm":
      return <JointIcon />;
    default:
      return <ChipIcon />;
  }
}

/**
 * 카드에 보여 줄 대표 스펙 3줄.
 * 1) 크기(키 또는 전체 크기) 2) 무게 3) 성능(속도 → 사용 시간 → 적재 하중 → 관절 → AI 순으로 있는 것)
 * 로봇마다 스펙 항목이 달라서, 없는 항목은 다음 후보로 넘어간다.
 */
const THIRD_ORDER = [
  "speed",
  "runtime",
  "battery",
  "payload",
  "range",
  "dof",
  "suction",
  "ai",
  "lift",
  "reach",
  "charge",
  "camera",
  "display",
];

export function pickSpecs(robot: Robot): Array<[string, SpecValue]> {
  const byKey = new Map(robot.specs);
  const out: Array<[string, SpecValue]> = [];

  const sizeKey = byKey.has("height") ? "height" : byKey.has("size") ? "size" : null;
  if (sizeKey) out.push([sizeKey, byKey.get(sizeKey) as SpecValue]);
  if (byKey.has("weight")) out.push(["weight", byKey.get("weight") as SpecValue]);

  for (const key of THIRD_ORDER) {
    if (out.length >= 3) break;
    if (out.some(([k]) => k === key)) continue;
    const value = byKey.get(key);
    if (value) out.push([key, value]);
  }

  // 그래도 3줄이 안 되면 남은 스펙으로 채운다.
  for (const [key, value] of robot.specs) {
    if (out.length >= 3) break;
    if (out.some(([k]) => k === key)) continue;
    out.push([key, value]);
  }

  return out.slice(0, 3);
}
