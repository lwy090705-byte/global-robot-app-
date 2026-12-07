import * as THREE from "three";
import { colorOf, partOf, slotColor, type PartColors, type Parts, type RobotId, type SlotId } from "@/lib/builder";
import { applyMatsColor, createSlotMats, disposeMats, neonOf, type SlotMats } from "./materials";
import { buildArm, buildBody, buildHead, buildLeg, buildModule } from "./parts";

/**
 * 3D 조립 골격.
 *
 *        머리
 *         │ 목 소켓
 *   팔 ─ 어깨 ─ 몸통 ─ 어깨 ─ 팔
 *         │ 등 모듈 마운트
 *        골반
 *      고관절 ─ 고관절
 *        다리   다리
 *
 * 파츠는 자기 소켓 좌표계에서만 만들어지고, 이 골격이 소켓끼리 맞물린다.
 * 로봇 종류(프리셋)는 골격 전체의 자세만 바꾼다 — 파츠 형상은 그대로다.
 */

export type RigOptions = {
  robot: RobotId;
  parts: Parts;
  color: string;
  partColors?: PartColors;
};

type Pose = {
  /** 몸통을 골반에서 앞뒤로 기울인다(rad, +면 앞으로 숙임) */
  torsoPitch: number;
  /** 머리만 따로 든다(rad) */
  headPitch: number;
  /** 팔을 앞으로 든다(rad) */
  armSwing: number;
  /** 팔을 옆으로 벌린다(rad) */
  armOut: number;
  /** 다리를 옆으로 벌린다(rad) */
  legOut: number;
  /** 골격 전체를 띄운다 */
  lift: number;
  /** 몸통을 골반에서 살짝 옮긴다 */
  bodyY: number;
  /** 무대에서 기본으로 돌려 보여 줄 각도 — 4족은 옆모습이 보이게 */
  yaw: number;
};

const POSES: Record<RobotId, Pose> = {
  humanoid: { torsoPitch: 0, headPitch: 0, armSwing: 0.02, armOut: 0.1, legOut: 0.015, lift: 0, bodyY: 0, yaw: 0 },
  home: { torsoPitch: 0.03, headPitch: -0.02, armSwing: 0.12, armOut: 0.07, legOut: 0.02, lift: 0, bodyY: 0, yaw: 0 },
  quadruped: { torsoPitch: 1.42, headPitch: -1.2, armSwing: 0.72, armOut: 0.46, legOut: 0.02, lift: 0.02, bodyY: 0.04, yaw: 1.15 },
  industrial: { torsoPitch: 0.13, headPitch: -0.06, armSwing: 0.16, armOut: 0.2, legOut: 0.06, lift: 0, bodyY: 0, yaw: 0 },
  drone: { torsoPitch: 0.2, headPitch: -0.12, armSwing: -0.05, armOut: 0.62, legOut: 0.12, lift: 0.16, bodyY: 0, yaw: 0.25 },
  special: { torsoPitch: -0.04, headPitch: 0.02, armSwing: -0.06, armOut: 0.26, legOut: 0.05, lift: 0, bodyY: 0, yaw: 0 },
};

type Spark = {
  points: THREE.Points;
  velocities: Float32Array;
  life: number;
  max: number;
};

type FlashAnim = { object: THREE.Object3D; base: THREE.Vector3; t: number };

export type BuiltRig = {
  group: THREE.Group;
  baseYaw: number;
  update: (time: number, dt: number) => void;
  updateColor: (color: string, partColors?: PartColors) => void;
  flash: (slot: SlotId) => void;
  destroy: () => void;
  height: number;
};

function accentOf(colorId: string): string {
  return neonOf(colorId);
}

export function buildRig(opts: RigOptions): BuiltRig {
  const { robot, parts, color, partColors } = opts;
  const pose = POSES[robot] ?? POSES.humanoid;

  const group = new THREE.Group();
  const matsBySlot: Record<SlotId, SlotMats> = {} as Record<SlotId, SlotMats>;
  const slotGroups: Partial<Record<SlotId, THREE.Object3D[]>> = {};
  const allMaterials = new Set<THREE.Material>();
  const allGeometries = new Set<THREE.BufferGeometry>();
  const spinners: THREE.Object3D[] = [];
  const bobbers: Array<{ object: THREE.Object3D; baseY: number; amp: number; speed: number; phase: number }> = [];
  const flashes: FlashAnim[] = [];
  const sparks: Spark[] = [];

  const makeKit = (slot: SlotId): SlotMats => {
    const suit = slotColor(slot, color as never, partColors);
    const mats = createSlotMats(suit.hex, accentOf(suit.id));
    matsBySlot[slot] = mats;
    Object.values(mats).forEach((material) => allMaterials.add(material));
    return mats;
  };

  const leg = buildLeg(parts.leg, { m: makeKit("leg") });
  const body = buildBody(parts.body, { m: makeKit("body") });
  const head = buildHead(parts.head, { m: makeKit("head") });
  const armL = buildArm(parts.arm, { m: makeKit("arm") });
  const armR = buildArm(parts.arm, { m: makeKit("arm") });
  const module = buildModule(parts.module, { m: makeKit("module") });

  /* ── 다리: 골반 아래 양쪽 고관절 ── */
  const hipY = leg.hipY;
  const legGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const copy = leg.group.clone(true);
    copy.position.set(side * leg.stance, hipY, 0);
    copy.rotation.z = side * pose.legOut;
    legGroup.add(copy);
    slotGroups.leg = [...(slotGroups.leg ?? []), copy];
  }

  /* ── 몸통 피벗: 허리에서 기울어진다 ── */
  const torso = new THREE.Group();
  torso.position.set(0, hipY + pose.bodyY, 0);
  torso.rotation.x = pose.torsoPitch;
  torso.add(body.group);
  body.group.position.y = -0.01;
  body.group.rotation.x = 0.01;

  /* ── 머리 ── */
  const headPivot = new THREE.Group();
  headPivot.position.set(0, body.neckY - 0.012, 0.005);
  headPivot.rotation.x = pose.headPitch - pose.torsoPitch * 0.32;
  head.scale.setScalar(0.9);
  headPivot.add(head);
  torso.add(headPivot);
  slotGroups.head = [head];

  /* ── 팔: 몸통 어깨 소켓 ── */
  const armGroups: THREE.Group[] = [];
  for (const [side, arm] of [[-1, armL], [1, armR]] as Array<[number, THREE.Group]>) {
    const pivot = new THREE.Group();
    pivot.position.set(side * (body.halfWidth + 0.01), body.shoulderY, 0);
    pivot.rotation.z = side * pose.armOut;
    pivot.rotation.x = -pose.armSwing;
    pivot.add(arm);
    torso.add(pivot);
    armGroups.push(pivot);
    slotGroups.arm = [...(slotGroups.arm ?? []), pivot];
  }

  /* ── 특수 모듈: 등 마운트 ── */
  module.position.set(0, body.backY, -body.depth / 2 + 0.015);
  module.rotation.x = -pose.torsoPitch * 0.55;
  torso.add(module);
  slotGroups.module = [module];

  group.add(legGroup, torso);
  group.position.y = pose.lift;
  group.userData.baseLift = pose.lift;

  /* 애니메이션 대상 수집 */
  group.traverse((object) => {
    if (object.userData.spin) spinners.push(object);
    if (object.userData.bob) {
      bobbers.push({
        object,
        baseY: object.position.y,
        amp: object.userData.bob.amp,
        speed: object.userData.bob.speed,
        phase: object.userData.bob.phase ?? Math.random() * 6.28,
      });
    }
    if ((object as THREE.Mesh).isMesh) {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) allGeometries.add(mesh.geometry);
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((item) => allMaterials.add(item));
      else if (material) allMaterials.add(material);
    }
  });

  /* 색 갱신 — 지오메트리를 다시 만들지 않고 재질 색만 바꾼다 */
  const updateColor = (nextColor: string, nextPartColors?: PartColors) => {
    const slots: SlotId[] = ["head", "body", "arm", "leg", "module"];
    for (const slot of slots) {
      const suit = slotColor(slot, nextColor as never, nextPartColors);
      const mats = matsBySlot[slot];
      if (!mats) continue;
      applyMatsColor(mats, suit.hex, accentOf(suit.id));
    }
  };

  /* 찰칵 — 파츠가 장착될 때 튕기며 스파크가 튄다 */
  const flash = (slot: SlotId) => {
    const targets = slotGroups[slot];
    if (!targets || targets.length === 0) return;
    const object = targets[0];
    for (const target of targets) {
      if (!target.userData.baseScale) target.userData.baseScale = target.scale.clone();
      const base = (target.userData.baseScale as THREE.Vector3).clone();
      flashes.push({ object: target, base, t: 0 });
    }

    const count = 22;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const pos = object.position;
      positions[i * 3] = pos.x + (Math.random() - 0.5) * 0.12;
      positions[i * 3 + 1] = pos.y + (Math.random() - 0.5) * 0.12;
      positions[i * 3 + 2] = pos.z + 0.06;
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() * 0.8 + 0.2).normalize();
      const speed = 0.9 + Math.random() * 1.0;
      velocities[i * 3] = dir.x * speed;
      velocities[i * 3 + 1] = dir.y * speed;
      velocities[i * 3 + 2] = dir.z * speed;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const accent = neonOf(slotColor(slot, color as never, partColors).id);
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(accent),
      size: 0.028,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const points = new THREE.Points(geo, mat);
    points.position.set(0, 0, 0);
    object.parent?.add(points);
    sparks.push({ points, velocities, life: 0.5, max: 0.5 });
  };

  const update = (time: number, dt: number) => {
    for (const spinner of spinners) {
      const spin = spinner.userData.spin as THREE.Vector3;
      spinner.rotation.x += spin.x * dt;
      spinner.rotation.y += spin.y * dt;
      spinner.rotation.z += spin.z * dt;
    }
    for (const bobber of bobbers) {
      bobber.object.position.y = bobber.baseY + Math.sin(time * bobber.speed + bobber.phase) * bobber.amp;
    }
    for (let i = flashes.length - 1; i >= 0; i -= 1) {
      const item = flashes[i];
      item.t += dt;
      const k = Math.min(1, item.t / 0.5);
      const bounce = Math.sin(k * Math.PI) * (1 - k) * 0.22;
      item.object.scale.copy(item.base).multiplyScalar(1 + bounce);
      if (k >= 1) {
        item.object.scale.copy(item.base);
        flashes.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const spark = sparks[i];
      spark.life -= dt;
      const attr = spark.points.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let p = 0; p < arr.length; p += 3) {
        arr[p] += spark.velocities[p] * dt;
        arr[p + 1] += spark.velocities[p + 1] * dt - 0.4 * dt;
        arr[p + 2] += spark.velocities[p + 2] * dt;
        spark.velocities[p] *= 0.94;
        spark.velocities[p + 1] *= 0.94;
        spark.velocities[p + 2] *= 0.94;
      }
      attr.needsUpdate = true;
      (spark.points.material as THREE.PointsMaterial).opacity = Math.max(0, spark.life / spark.max);
      if (spark.life <= 0) {
        spark.points.parent?.remove(spark.points);
        spark.points.geometry.dispose();
        (spark.points.material as THREE.PointsMaterial).dispose();
        sparks.splice(i, 1);
      }
    }
  };

  const destroy = () => {
    group.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const mesh = object as THREE.Mesh;
        if (Array.isArray(mesh.material)) mesh.material.forEach((item) => item.dispose());
        else mesh.material?.dispose();
      }
    });
    allGeometries.forEach((geometry) => geometry.dispose());
    allMaterials.forEach((material) => material.dispose());
    Object.values(matsBySlot).forEach((mats) => disposeMats(mats));
    for (const spark of sparks) {
      spark.points.geometry.dispose();
      (spark.points.material as THREE.PointsMaterial).dispose();
    }
    group.clear();
  };

  /* 기본 각도에서 실루엣의 가운데가 무대 중앙에 오도록 살짝 옮긴다 */
  group.rotation.y = pose.yaw;
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.position.x -= center.x;
  group.position.z -= center.z;
  group.rotation.y = 0;
  const height = box.max.y - box.min.y;

  return { group, baseYaw: pose.yaw, update, updateColor, flash, destroy, height };
}

/** 현재 조합의 요약 — 카드·디버그에서 쓴다. */
export function rigLabel(parts: Parts, robot: RobotId): string {
  return `${robot}:${parts.head}/${parts.body}/${parts.arm}/${parts.leg}/${parts.module}`;
}

export function partColorOf(slot: SlotId, color: string, partColors?: PartColors): string {
  return slotColor(slot, color as never, partColors).hex;
}

export function partNameOf(slot: SlotId, parts: Parts): string {
  return partOf(slot, parts[slot]).id;
}

export function colorNameOf(color: string): string {
  return colorOf(color).id;
}
