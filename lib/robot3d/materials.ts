import * as THREE from "three";
import type { ColorId } from "@/lib/builder";

/**
 * 3D 설계실 파츠 재질 — PBR 메탈 아머 + 네온 발광.
 *
 * 부위(머리·몸통·팔·다리·모듈)마다 재질 묶음을 하나씩 만들어 두고,
 * 컬러를 바꾸면 그 묶음의 색만 갈아 끼운다(지오메트리는 다시 만들지 않는다).
 */

export type SlotMats = {
  armor: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  joint: THREE.MeshStandardMaterial;
  neon: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
};

/** 슈트 색별 네온 포인트 — 아머가 밝아도 발광점이 또렷하게 보이도록 색을 따로 잡는다. */
export const NEON: Record<ColorId, string> = {
  pearl: "#63dcff",
  iron: "#ff6a3a",
  blue: "#43b0ff",
  mint: "#45ffc2",
  titan: "#9ed3ff",
  gold: "#ffd166",
  crimson: "#ff3f6e",
  stealth: "#8b6cff",
};

export function neonOf(colorId: string): string {
  return NEON[colorId as ColorId] ?? "#63dcff";
}

function shade(hex: string, factor: number): string {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const n = Number.parseInt(full, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * factor);
  const g = clamp(((n >> 8) & 255) * factor);
  const b = clamp((n & 255) * factor);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function createSlotMats(hex: string, accent: string): SlotMats {
  return {
    armor: new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      metalness: 0.82,
      roughness: 0.3,
      envMapIntensity: 1.15,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: new THREE.Color(shade(hex, 0.52)),
      metalness: 0.95,
      roughness: 0.2,
      envMapIntensity: 1.3,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0d161f"),
      metalness: 0.72,
      roughness: 0.5,
      envMapIntensity: 0.9,
    }),
    joint: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#55677a"),
      metalness: 0.96,
      roughness: 0.28,
      envMapIntensity: 1.2,
    }),
    neon: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#04070b"),
      emissive: new THREE.Color(accent),
      emissiveIntensity: 2.6,
      metalness: 0.2,
      roughness: 0.35,
      toneMapped: false,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#07141f"),
      metalness: 0.92,
      roughness: 0.08,
      envMapIntensity: 1.6,
    }),
  };
}

export function applyMatsColor(mats: SlotMats, hex: string, accent: string): void {
  mats.armor.color.set(hex);
  mats.trim.color.set(shade(hex, 0.52));
  mats.neon.emissive.set(accent);
}

export function disposeMats(mats: SlotMats): void {
  Object.values(mats).forEach((material) => material.dispose());
}
