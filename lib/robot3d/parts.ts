import * as THREE from "three";
import { box, cap, cone, cyl, fin, hexPrism, put, rbox, sph, scale, strut, torus } from "./shapes";
import type { SlotMats } from "./materials";

/**
 * 설계실 3D 파츠 40종.
 *
 * 모든 파츠는 공통 골격의 소켓 좌표계에서 만든다.
 *  · 머리  — 목 소켓이 원점, 위로 자란다.
 *  · 몸통  — 허리 소켓이 원점, 위로 자라고 목·어깨·등 소켓 위치를 함께 돌려준다.
 *  · 팔    — 어깨 소켓이 원점, 아래로 늘어진다.
 *  · 다리  — 고관절 소켓이 원점, 발이 -hipY 에 닿는다.
 *  · 모듈  — 등 마운트가 원점, 뒤(-z)로 붙는다.
 *
 * 파츠끼리 맞물리는 자리는 소켓 하나뿐이므로 어떤 조합을 골라도 붕 뜨거나
 * 어긋나지 않는다. 세부 형상만 파츠마다 다르게 만들어 실루엣을 구분한다.
 */

export type Kit = { m: SlotMats };

export type BodyBuild = {
  group: THREE.Group;
  height: number;
  halfWidth: number;
  depth: number;
  shoulderY: number;
  neckY: number;
  backY: number;
};

export type LegBuild = {
  group: THREE.Group;
  hipY: number;
  stance: number;
};

/* ── 공통 소품 ─────────────────────────────────────────────── */

function bolt(x: number, y: number, z: number, m: SlotMats, r = 0.012): THREE.Mesh {
  const mesh = cyl(r, r, 0.014, m.joint, 8);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

function neonRing(r: number, tube: number, m: SlotMats, x = 0, y = 0, z = 0): THREE.Mesh {
  return put(torus(r, tube, m.neon), x, y, z);
}

function panelLine(w: number, h: number, m: SlotMats, x: number, y: number, z: number): THREE.Mesh {
  return put(box(w, h, 0.006, m.dark), x, y, z);
}

function neck(m: SlotMats): THREE.Group {
  const g = new THREE.Group();
  g.add(put(cyl(0.075, 0.09, 0.055, m.joint, 16), 0, 0.018, 0));
  g.add(put(torus(0.078, 0.008, m.neon), 0, 0.045, 0, Math.PI / 2, 0, 0));
  g.add(put(cyl(0.05, 0.075, 0.03, m.dark, 14), 0, 0.052, 0));
  return g;
}

/* ══════════════════════════════════════════════════════════════
   머리 8종
   ══════════════════════════════════════════════════════════════ */

export function buildHead(id: string, kit: Kit): THREE.Group {
  const m = kit.m;
  const g = new THREE.Group();
  g.add(neck(m));

  switch (id) {
    /* 바이저 헤드 — 매끈한 돔 + 넓은 발광 바이저 */
    case "visor": {
      /* 타원형 두개 — 위는 둥글고 아래 턱은 좁게 */
      const skull = put(sph(0.155, m.armor, 24, 18), 0, 0.235, -0.005);
      scale(skull, 1.05, 0.98, 1.0);
      g.add(skull);
      g.add(put(rbox(0.255, 0.13, 0.265, 0.055, m.armor), 0, 0.115, 0.012));
      g.add(put(rbox(0.30, 0.06, 0.26, 0.025, m.trim), 0, 0.315, -0.012));
      g.add(put(rbox(0.255, 0.095, 0.045, 0.02, m.dark), 0, 0.215, 0.145));
      g.add(put(box(0.20, 0.017, 0.022, m.neon), 0, 0.218, 0.168));
      g.add(put(box(0.055, 0.008, 0.02, m.neon), 0, 0.248, 0.166));
      g.add(put(rbox(0.06, 0.10, 0.16, 0.02, m.trim), -0.135, 0.145, 0.055));
      g.add(put(rbox(0.06, 0.10, 0.16, 0.02, m.trim), 0.135, 0.145, 0.055));
      for (const side of [-1, 1]) {
        const pod = put(cyl(0.034, 0.034, 0.03, m.joint, 16), side * 0.158, 0.225, -0.01, 0, 0, Math.PI / 2);
        g.add(pod);
        const ring = put(torus(0.035, 0.007, m.neon), side * 0.173, 0.225, -0.01, 0, Math.PI / 2, 0);
        g.add(ring);
      }
      g.add(put(rbox(0.19, 0.045, 0.10, 0.014, m.trim), 0, 0.065, 0.105));
      g.add(put(box(0.10, 0.012, 0.012, m.neon), 0, 0.055, 0.155));
      for (let i = 0; i < 2; i += 1) {
        g.add(panelLine(0.13, 0.007, m, 0, 0.12 - i * 0.022, 0.152));
      }
      g.add(strut(new THREE.Vector3(0.085, 0.33, -0.06), new THREE.Vector3(0.135, 0.43, -0.10), 0.006, m.trim));
      g.add(put(sph(0.014, m.neon, 8, 6), 0.137, 0.433, -0.102));
      g.add(bolt(-0.09, 0.30, 0.135, m));
      break;
    }

    /* 센서 스캔 — 구형 헬멧 + 듀얼 카메라 + 회전 스캔 링 */
    case "scan": {
      const dome = put(sph(0.158, m.armor, 22, 16), 0, 0.215, 0);
      scale(dome, 1.02, 0.98, 0.95);
      g.add(dome);
      g.add(put(rbox(0.225, 0.15, 0.07, 0.03, m.dark), 0, 0.205, 0.10));
      for (const side of [-1, 1]) {
        g.add(put(cyl(0.042, 0.046, 0.055, m.joint, 16), side * 0.062, 0.215, 0.145, Math.PI / 2, 0, 0));
        g.add(put(sph(0.026, m.neon, 12, 8), side * 0.062, 0.215, 0.172));
        g.add(put(torus(0.046, 0.007, m.trim), side * 0.062, 0.215, 0.173));
      }
      g.add(put(rbox(0.175, 0.024, 0.05, 0.008, m.trim), 0, 0.305, 0.10));
      const scanRing = neonRing(0.185, 0.006, m, 0, 0.215, 0);
      scanRing.rotation.x = Math.PI / 2;
      scanRing.userData.spin = new THREE.Vector3(0, 1.1, 0);
      g.add(scanRing);
      const tilt = neonRing(0.19, 0.004, m, 0, 0.215, 0);
      tilt.rotation.set(1.15, 0, 0.3);
      tilt.userData.spin = new THREE.Vector3(0.35, -0.7, 0);
      g.add(tilt);
      g.add(put(cyl(0.012, 0.02, 0.10, m.joint, 8), 0.03, 0.38, -0.02));
      g.add(put(sph(0.018, m.neon, 8, 6), 0.03, 0.432, -0.02));
      g.add(bolt(-0.13, 0.29, 0.05, m));
      break;
    }

    /* 홀로그램 스크린 — 표정이 그려지는 발광 화면 */
    case "screen": {
      g.add(put(rbox(0.305, 0.27, 0.19, 0.055, m.armor), 0, 0.185, 0));
      g.add(put(rbox(0.285, 0.05, 0.09, 0.02, m.trim), 0, 0.318, 0.055));
      g.add(put(rbox(0.265, 0.20, 0.035, 0.02, m.dark), 0, 0.19, 0.098));
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.235, 0.165),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color("#8ff4ff"),
          transparent: true,
          opacity: 0.95,
          toneMapped: false,
        }),
      );
      face.position.set(0, 0.192, 0.112);
      g.add(face);
      /* 화면 위 눈·입 픽셀 — 네온 점 3개로 표정을 만든다 */
      const eyeL = put(box(0.045, 0.035, 0.004, m.neon), -0.055, 0.215, 0.115);
      const eyeR = put(box(0.045, 0.035, 0.004, m.neon), 0.055, 0.215, 0.115);
      const mouth = put(box(0.075, 0.012, 0.004, m.neon), 0, 0.16, 0.115);
      g.add(eyeL, eyeR, mouth);
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.055, 0.17, 0.13, 0.02, m.trim), side * 0.168, 0.18, 0));
        const fin = put(rbox(0.025, 0.20, 0.05, 0.008, m.armor), side * 0.188, 0.20, -0.055);
        fin.rotation.z = side * -0.12;
        g.add(fin);
        g.add(put(box(0.01, 0.12, 0.012, m.neon), side * 0.20, 0.19, -0.02));
      }
      for (const [bx, by] of [[-0.135, 0.275], [0.135, 0.275], [-0.135, 0.105], [0.135, 0.105]] as Array<[number, number]>) {
        g.add(bolt(bx, by, 0.098, m, 0.009));
      }
      g.add(put(cyl(0.016, 0.016, 0.02, m.neon, 10), 0, 0.318, 0.105, Math.PI / 2, 0, 0));
      for (let i = 0; i < 3; i += 1) {
        g.add(panelLine(0.16, 0.008, m, 0, 0.062 - i * 0.016, 0.158));
      }
      g.add(put(rbox(0.20, 0.035, 0.06, 0.01, m.trim), 0, 0.045, 0.07));
      break;
    }

    /* 사이클롭스 — 거대한 단안 + 투구형 두개 */
    case "cyclops": {
      const dome = put(sph(0.165, m.armor, 22, 16), 0, 0.215, 0);
      scale(dome, 1.06, 1.0, 0.98);
      g.add(dome);
      const brow = put(rbox(0.305, 0.075, 0.26, 0.025, m.trim), 0, 0.315, 0.015);
      brow.rotation.x = 0.12;
      g.add(brow);
      g.add(put(cyl(0.09, 0.10, 0.075, m.dark, 24), 0, 0.215, 0.115, Math.PI / 2, 0, 0));
      g.add(put(sph(0.066, m.neon, 20, 14), 0, 0.215, 0.155));
      g.add(put(torus(0.092, 0.014, m.joint), 0, 0.215, 0.15));
      g.add(put(torus(0.072, 0.005, m.neon), 0, 0.215, 0.168));
      g.add(put(rbox(0.20, 0.07, 0.17, 0.025, m.dark), 0, 0.095, 0.035));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.035, 0.13, 0.10, 0.012, m.trim), side * 0.155, 0.16, 0.03, 0, 0, side * 0.14));
        g.add(put(box(0.012, 0.07, 0.012, m.neon), side * 0.163, 0.16, 0.085));
      }
      const crest = put(rbox(0.045, 0.09, 0.24, 0.02, m.trim), 0, 0.375, -0.03);
      crest.rotation.x = -0.12;
      g.add(crest);
      g.add(bolt(0.10, 0.27, 0.156, m));
      break;
    }

    /* 나이트 헬름 — 뿔 달린 기사 투구 */
    case "knight": {
      g.add(put(rbox(0.275, 0.235, 0.285, 0.05, m.armor), 0, 0.185, 0));
      g.add(put(cone(0.155, 0.16, m.armor, 4), 0, 0.375, 0, 0, Math.PI / 4, 0));
      g.add(put(rbox(0.235, 0.13, 0.055, 0.018, m.dark), 0, 0.16, 0.125));
      g.add(put(box(0.185, 0.018, 0.02, m.neon), 0, 0.185, 0.152));
      g.add(put(rbox(0.20, 0.05, 0.08, 0.015, m.trim), 0, 0.075, 0.095));
      for (const side of [-1, 1]) {
        const horn = put(rbox(0.032, 0.27, 0.05, 0.01, m.trim), side * 0.155, 0.375, -0.03);
        horn.rotation.z = side * 0.42;
        g.add(horn);
        const edge = put(box(0.008, 0.24, 0.008, m.neon), side * 0.172, 0.385, 0.0);
        edge.rotation.z = side * 0.42;
        g.add(edge);
        const cheek = put(rbox(0.055, 0.10, 0.11, 0.015, m.trim), side * 0.14, 0.14, 0.055);
        cheek.rotation.z = side * -0.18;
        g.add(cheek);
      }
      g.add(bolt(-0.10, 0.26, 0.14, m));
      g.add(bolt(0.10, 0.26, 0.14, m));
      break;
    }

    /* 커맨더 — 세운 벼슬 + 트윈 안테나 */
    case "cmd": {
      g.add(put(rbox(0.285, 0.25, 0.285, 0.06, m.armor), 0, 0.185, 0));
      const crest = put(rbox(0.04, 0.17, 0.27, 0.015, m.trim), 0, 0.375, -0.02);
      crest.rotation.x = -0.06;
      g.add(crest);
      g.add(put(box(0.012, 0.145, 0.02, m.neon), 0, 0.375, 0.10));
      g.add(put(rbox(0.245, 0.115, 0.045, 0.015, m.dark), 0, 0.19, 0.14));
      g.add(put(box(0.21, 0.022, 0.02, m.neon), 0, 0.172, 0.163));
      g.add(put(rbox(0.21, 0.045, 0.075, 0.012, m.trim), 0, 0.075, 0.11));
      for (const side of [-1, 1]) {
        g.add(strut(new THREE.Vector3(side * 0.095, 0.30, -0.04), new THREE.Vector3(side * 0.145, 0.445, -0.08), 0.006, m.joint));
        g.add(put(sph(0.016, m.neon, 8, 6), side * 0.147, 0.448, -0.082));
        g.add(put(rbox(0.04, 0.10, 0.16, 0.015, m.trim), side * 0.15, 0.17, 0.02));
      }
      g.add(bolt(0, 0.30, 0.148, m, 0.014));
      break;
    }

    /* 스텔스 — 낮게 깔린 후드 + 얇은 발광 라인 */
    case "stealth": {
      const hood = put(rbox(0.29, 0.255, 0.31, 0.07, m.armor), 0, 0.175, -0.01);
      hood.rotation.x = 0.03;
      g.add(hood);
      const visor = put(rbox(0.245, 0.10, 0.10, 0.025, m.dark), 0, 0.20, 0.115);
      visor.rotation.x = 0.22;
      g.add(visor);
      g.add(put(box(0.205, 0.014, 0.02, m.neon), 0, 0.196, 0.168));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.06, 0.075, 0.10, 0.018, m.dark), side * 0.13, 0.135, 0.07));
        g.add(put(sph(0.014, m.neon, 8, 6), side * 0.13, 0.135, 0.125));
      }
      g.add(put(rbox(0.20, 0.04, 0.10, 0.012, m.trim), 0, 0.06, 0.10));
      g.add(strut(new THREE.Vector3(-0.07, 0.30, -0.12), new THREE.Vector3(-0.12, 0.40, -0.22), 0.005, m.trim));
      g.add(panelLine(0.16, 0.006, m, 0, 0.295, 0.13));
      break;
    }

    /* 타이탄 헤드 — 중장갑 투구 + 트윈 아이 */
    case "titanh": {
      g.add(put(rbox(0.36, 0.285, 0.33, 0.05, m.armor), 0, 0.195, 0));
      g.add(put(rbox(0.385, 0.075, 0.10, 0.02, m.trim), 0, 0.305, 0.115));
      g.add(put(rbox(0.30, 0.11, 0.06, 0.018, m.dark), 0, 0.21, 0.145));
      for (const side of [-1, 1]) {
        g.add(put(box(0.052, 0.022, 0.02, m.neon), side * 0.072, 0.213, 0.171));
        g.add(put(cyl(0.035, 0.04, 0.09, m.joint, 12), side * 0.185, 0.15, 0.02, 0, 0, Math.PI / 2));
        g.add(put(rbox(0.045, 0.11, 0.13, 0.015, m.trim), side * 0.175, 0.185, 0.06));
      }
      g.add(put(rbox(0.30, 0.085, 0.11, 0.02, m.trim), 0, 0.075, 0.115));
      g.add(put(rbox(0.10, 0.055, 0.29, 0.02, m.dark), 0, 0.355, -0.01));
      g.add(bolt(0, 0.315, 0.168, m, 0.016));
      break;
    }

    default: {
      g.add(put(rbox(0.30, 0.27, 0.30, 0.10, m.armor), 0, 0.195, 0));
      g.add(put(box(0.20, 0.028, 0.02, m.neon), 0, 0.205, 0.158));
    }
  }

  g.userData.partId = id;
  g.userData.height = new THREE.Box3().setFromObject(g).max.y;
  return g;
}

/* ══════════════════════════════════════════════════════════════
   몸통 8종
   ══════════════════════════════════════════════════════════════ */

export function buildBody(id: string, kit: Kit): BodyBuild {
  const m = kit.m;
  const g = new THREE.Group();
  let height = 0.70;
  let halfWidth = 0.25;
  let depth = 0.20;

  /* 허리 — 모든 몸통이 공유하는 소켓 */
  g.add(put(cyl(0.105, 0.13, 0.10, m.joint, 18), 0, 0.04, 0));
  g.add(put(torus(0.105, 0.01, m.neon), 0, 0.075, 0, Math.PI / 2, 0, 0));

  switch (id) {
    /* 슬림 — 잘록한 허리와 각진 흉갑 */
    case "slim": {
      height = 0.70;
      halfWidth = 0.245;
      depth = 0.30;
      g.add(put(rbox(0.30, 0.13, 0.24, 0.045, m.trim), 0, 0.13, 0));
      const chest = put(cyl(0.25, 0.16, 0.44, m.armor, 8), 0, 0.375, 0);
      scale(chest, 1, 1, 0.92);
      g.add(chest);
      /* 가슴 장갑 — 위로 갈수록 넓어지는 판 */
      g.add(put(rbox(0.30, 0.245, 0.085, 0.025, m.armor), 0, 0.435, 0.135));
      g.add(put(rbox(0.225, 0.095, 0.04, 0.012, m.trim), 0, 0.445, 0.185));
      g.add(put(sph(0.034, m.neon, 12, 8), 0, 0.445, 0.20));
      g.add(put(torus(0.05, 0.009, m.joint), 0, 0.445, 0.198));
      g.add(put(box(0.03, 0.14, 0.012, m.neon), -0.135, 0.435, 0.168));
      g.add(put(box(0.03, 0.14, 0.012, m.neon), 0.135, 0.435, 0.168));
      for (let i = 0; i < 3; i += 1) {
        g.add(put(rbox(0.18 - i * 0.022, 0.048, 0.17, 0.015, m.dark), 0, 0.215 - i * 0.052, 0.02));
        g.add(put(box(0.105, 0.007, 0.012, m.neon), 0, 0.215 - i * 0.052, 0.108));
      }
      g.add(put(rbox(0.35, 0.105, 0.235, 0.035, m.trim), 0, 0.605, -0.005));
      g.add(put(rbox(0.115, 0.34, 0.075, 0.02, m.dark), 0, 0.395, -0.175));
      g.add(put(rbox(0.05, 0.22, 0.045, 0.012, m.trim), 0, 0.40, -0.215));
      /* 옆구리 냉각 핀 */
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.035, 0.18, 0.16, 0.012, m.trim), side * 0.225, 0.36, -0.01));
        g.add(put(box(0.012, 0.12, 0.02, m.neon), side * 0.245, 0.36, 0.05));
      }
      break;
    }

    /* 라운드 — 가정용 도우미의 둥근 몸통 */
    case "round": {
      height = 0.70;
      halfWidth = 0.275;
      depth = 0.30;
      const shell = put(cap(0.255, 0.14, m.armor, 20), 0, 0.41, 0);
      scale(shell, 1, 1, 0.86);
      g.add(shell);
      /* 흉부 아크 리액터 — 둥근 몸통 한가운데의 발광 링 */
      g.add(put(rbox(0.31, 0.23, 0.06, 0.045, m.trim), 0, 0.47, 0.185));
      g.add(put(torus(0.082, 0.022, m.joint), 0, 0.47, 0.222));
      g.add(put(torus(0.066, 0.009, m.neon), 0, 0.47, 0.238));
      g.add(put(sph(0.046, m.neon, 16, 12), 0, 0.47, 0.224));
      g.add(put(cyl(0.03, 0.03, 0.035, m.dark, 12), 0, 0.47, 0.252, Math.PI / 2, 0, 0));
      /* 배 아래 표시창 */
      g.add(put(rbox(0.22, 0.10, 0.03, 0.02, m.dark), 0, 0.28, 0.205));
      g.add(put(box(0.13, 0.014, 0.008, m.neon), 0, 0.29, 0.222));
      g.add(put(box(0.07, 0.012, 0.008, m.neon), 0, 0.26, 0.222));
      /* 장갑 이음매 */
      for (const side of [-1, 1]) {
        g.add(put(box(0.012, 0.22, 0.02, m.dark), side * 0.17, 0.44, 0.20, 0, 0, side * 0.35));
        g.add(put(box(0.008, 0.14, 0.012, m.neon), side * 0.20, 0.44, 0.185, 0, 0, side * 0.35));
      }
      g.add(put(torus(0.24, 0.012, m.trim), 0, 0.60, 0, Math.PI / 2, 0, 0));
      g.add(put(torus(0.215, 0.007, m.neon), 0, 0.57, 0, Math.PI / 2, 0, 0));
      g.add(put(rbox(0.16, 0.10, 0.16, 0.03, m.dark), 0, 0.10, 0));
      g.add(put(rbox(0.20, 0.09, 0.17, 0.025, m.trim), 0, 0.19, 0));
      g.add(put(rbox(0.24, 0.17, 0.06, 0.02, m.dark), 0, 0.44, -0.22));
      for (const side of [-1, 1]) {
        g.add(put(sph(0.062, m.trim, 16, 12), side * 0.26, 0.55, 0));
        const pad = put(rbox(0.115, 0.085, 0.17, 0.032, m.armor), side * 0.27, 0.585, 0);
        pad.rotation.z = side * -0.3;
        g.add(pad);
        g.add(put(box(0.02, 0.05, 0.12, m.neon), side * 0.325, 0.585, 0.01));
      }
      break;
    }

    /* 탱크 — 두꺼운 흉갑과 어깨 장갑 */
    case "tank": {
      height = 0.76;
      halfWidth = 0.335;
      depth = 0.32;
      g.add(put(rbox(0.50, 0.46, 0.30, 0.055, m.armor), 0, 0.42, 0));
      g.add(put(rbox(0.42, 0.20, 0.07, 0.02, m.trim), 0, 0.48, 0.155));
      for (let i = 0; i < 3; i += 1) {
        g.add(put(box(0.20, 0.016, 0.02, m.neon), 0, 0.55 - i * 0.045, 0.196));
      }
      g.add(put(rbox(0.30, 0.15, 0.08, 0.02, m.dark), 0, 0.28, 0.15));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.17, 0.20, 0.26, 0.03, m.trim), side * 0.33, 0.585, 0));
        g.add(put(box(0.02, 0.12, 0.18, m.neon), side * 0.415, 0.585, 0.02));
        g.add(put(rbox(0.06, 0.30, 0.06, 0.015, m.dark), side * 0.27, 0.18, 0.02));
      }
      g.add(put(rbox(0.44, 0.09, 0.22, 0.025, m.joint), 0, 0.68, 0));
      g.add(put(cyl(0.055, 0.065, 0.16, m.dark, 14), -0.16, 0.66, -0.18, 0.35, 0, 0));
      g.add(put(cyl(0.055, 0.065, 0.16, m.dark, 14), 0.16, 0.66, -0.18, 0.35, 0, 0));
      break;
    }

    /* 에어로 — 항공형 흉갑과 흡기구 */
    case "aero": {
      height = 0.70;
      halfWidth = 0.30;
      depth = 0.30;
      g.add(put(rbox(0.34, 0.44, 0.24, 0.05, m.armor), 0, 0.40, 0));
      for (const side of [-1, 1]) {
        const wing = fin(0.30, 0.17, 0.055, m.trim, 0.55);
        put(wing, side * 0.19, 0.56, -0.02, 0, side * -0.5, side * 0.25);
        g.add(wing);
        g.add(put(box(0.02, 0.10, 0.02, m.neon), side * 0.20, 0.47, 0.125));
        g.add(put(rbox(0.09, 0.14, 0.12, 0.02, m.dark), side * 0.215, 0.36, 0.075));
      }
      g.add(put(box(0.22, 0.025, 0.02, m.neon), 0, 0.48, 0.127));
      g.add(put(box(0.14, 0.014, 0.02, m.neon), 0, 0.43, 0.127));
      const spine = put(rbox(0.075, 0.16, 0.34, 0.02, m.trim), 0, 0.60, -0.12);
      spine.rotation.x = -0.35;
      g.add(spine);
      g.add(put(rbox(0.30, 0.10, 0.18, 0.03, m.joint), 0, 0.66, 0));
      g.add(put(cyl(0.09, 0.11, 0.07, m.neon, 16), 0, 0.40, -0.14));
      break;
    }

    /* 리액터 — 드러난 코어와 케이블 */
    case "reactor": {
      height = 0.72;
      halfWidth = 0.265;
      depth = 0.30;
      g.add(put(rbox(0.42, 0.45, 0.26, 0.045, m.dark), 0, 0.41, 0));
      g.add(put(rbox(0.19, 0.34, 0.16, 0.02, m.armor), -0.16, 0.42, 0.01));
      g.add(put(rbox(0.19, 0.34, 0.16, 0.02, m.armor), 0.16, 0.42, 0.01));
      g.add(put(rbox(0.40, 0.10, 0.18, 0.02, m.trim), 0, 0.635, 0));
      g.add(put(torus(0.125, 0.026, m.joint), 0, 0.43, 0.12));
      g.add(put(torus(0.105, 0.012, m.neon), 0, 0.43, 0.145));
      g.add(put(sph(0.082, m.neon, 18, 12), 0, 0.43, 0.13));
      g.add(put(cyl(0.055, 0.055, 0.06, m.dark, 14), 0, 0.43, 0.165, Math.PI / 2, 0, 0));
      for (const side of [-1, 1]) {
        g.add(strut(new THREE.Vector3(side * 0.19, 0.55, 0.08), new THREE.Vector3(side * 0.10, 0.50, 0.14), 0.012, m.dark));
        g.add(strut(new THREE.Vector3(side * 0.19, 0.30, 0.08), new THREE.Vector3(side * 0.09, 0.35, 0.14), 0.012, m.dark));
        g.add(put(box(0.016, 0.12, 0.02, m.neon), side * 0.225, 0.42, 0.12));
      }
      g.add(put(cyl(0.07, 0.09, 0.09, m.trim, 16), 0, 0.70, 0));
      break;
    }

    /* 헥스 — 육각 장갑판 */
    case "hex": {
      height = 0.70;
      halfWidth = 0.28;
      depth = 0.30;
      const halo = put(hexPrism(0.315, 0.02, m.neon), 0, 0.43, 0.075, Math.PI / 2, 0, 0);
      g.add(halo);
      const plate = put(hexPrism(0.30, 0.22, m.armor), 0, 0.43, 0, Math.PI / 2, 0, 0);
      g.add(plate);
      g.add(put(hexPrism(0.19, 0.02, m.trim), 0, 0.45, 0.115, Math.PI / 2, 0, 0));
      g.add(put(sph(0.045, m.neon, 12, 8), 0, 0.45, 0.135));
      g.add(put(hexPrism(0.20, 0.135, m.dark), 0, 0.20, 0, Math.PI / 2, 0, 0));
      g.add(put(hexPrism(0.205, 0.02, m.neon), 0, 0.20, 0.052, Math.PI / 2, 0, 0));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.09, 0.20, 0.18, 0.02, m.trim), side * 0.30, 0.50, 0));
        g.add(put(box(0.015, 0.12, 0.02, m.neon), side * 0.345, 0.50, 0.07));
        g.add(bolt(side * 0.235, 0.33, 0.13, m));
      }
      g.add(put(rbox(0.24, 0.09, 0.18, 0.02, m.joint), 0, 0.645, 0));
      break;
    }

    /* 오브 — 구형 코어 몸통 */
    case "orb": {
      height = 0.70;
      halfWidth = 0.28;
      depth = 0.31;
      const sphere = put(sph(0.285, m.armor, 26, 20), 0, 0.43, 0);
      scale(sphere, 1, 0.98, 0.84);
      g.add(sphere);
      g.add(put(torus(0.29, 0.012, m.neon), 0, 0.43, 0, Math.PI / 2, 0, 0));
      const ring = put(torus(0.33, 0.018, m.trim), 0, 0.43, 0, Math.PI / 2, 0, 0);
      ring.rotation.z = 0.35;
      g.add(ring);
      g.add(put(rbox(0.20, 0.11, 0.06, 0.025, m.dark), 0, 0.46, 0.215));
      g.add(put(box(0.12, 0.012, 0.01, m.neon), 0, 0.475, 0.248));
      g.add(put(sph(0.045, m.neon, 12, 8), 0, 0.36, 0.225));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.075, 0.16, 0.03, 0.012, m.trim), side * 0.21, 0.52, 0.12, 0, 0, side * 0.5));
      }
      g.add(put(cyl(0.09, 0.11, 0.08, m.joint, 16), 0, 0.70, 0));
      break;
    }

    /* 타이탄 바디 — 거대 중장갑 흉갑 */
    case "titanb": {
      height = 0.82;
      halfWidth = 0.36;
      depth = 0.36;
      g.add(put(rbox(0.58, 0.50, 0.34, 0.05, m.armor), 0, 0.44, 0));
      g.add(put(rbox(0.50, 0.18, 0.08, 0.02, m.trim), 0, 0.52, 0.18));
      g.add(put(rbox(0.14, 0.30, 0.06, 0.02, m.dark), 0, 0.44, 0.19));
      g.add(put(torus(0.075, 0.018, m.joint), 0, 0.44, 0.215));
      g.add(put(sph(0.05, m.neon, 12, 8), 0, 0.44, 0.225));
      g.add(put(rbox(0.64, 0.115, 0.30, 0.03, m.joint), 0, 0.70, 0));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.16, 0.30, 0.30, 0.03, m.trim), side * 0.36, 0.60, 0));
        g.add(put(box(0.018, 0.16, 0.02, m.neon), side * 0.445, 0.60, 0.11));
        g.add(put(cyl(0.055, 0.075, 0.22, m.dark, 14), side * 0.19, 0.70, -0.22, 0.25, 0, 0));
        g.add(put(torus(0.058, 0.01, m.neon), side * 0.19, 0.81, -0.245, Math.PI / 2, 0, 0));
      }
      g.add(put(rbox(0.38, 0.10, 0.10, 0.02, m.dark), 0, 0.30, 0.17));
      break;
    }

    default: {
      g.add(put(rbox(0.34, 0.42, 0.24, 0.05, m.armor), 0, 0.40, 0));
    }
  }

  /* 목 연결 칼라 — 머리가 몸통 위에 자연스럽게 얹히도록 */
  g.add(put(cyl(0.10, 0.118, 0.05, m.joint, 18), 0, height - 0.008, 0));
  g.add(put(torus(0.10, 0.008, m.neon), 0, height + 0.018, 0, Math.PI / 2, 0, 0));

  const shoulderY = height * 0.82;
  g.userData.partId = id;
  g.userData.height = height;
  return {
    group: g,
    height,
    halfWidth,
    depth,
    shoulderY,
    neckY: height,
    backY: height * 0.62,
  };
}

/* ══════════════════════════════════════════════════════════════
   팔 8종 — 어깨 소켓 원점, 아래로
   ══════════════════════════════════════════════════════════════ */

function shoulderJoint(m: SlotMats): THREE.Group {
  const g = new THREE.Group();
  g.add(put(sph(0.07, m.joint, 16, 12), 0, 0, 0));
  /* 어깨 장갑 — 관절 위를 덮어 몸통과 자연스럽게 이어진다 */
  const pad = put(rbox(0.17, 0.11, 0.19, 0.035, m.armor), 0, 0.025, 0);
  pad.rotation.z = -0.08;
  g.add(pad);
  g.add(put(box(0.03, 0.055, 0.14, m.neon), 0.082, 0.03, 0));
  g.add(put(torus(0.072, 0.008, m.neon), 0, 0, 0, 0, 0, Math.PI / 2));
  g.add(put(rbox(0.12, 0.10, 0.145, 0.025, m.trim), 0, -0.07, 0.005));
  return g;
}

function upperArm(m: SlotMats, thick = 0.105, len = 0.25): THREE.Group {
  const g = new THREE.Group();
  g.add(put(rbox(thick, len, thick * 1.08, 0.03, m.armor), 0, -len / 2 - 0.06, 0));
  g.add(put(box(thick * 0.22, len * 0.55, 0.012, m.neon), 0, -len / 2 - 0.05, thick * 0.55));
  g.add(put(cyl(thick * 0.48, thick * 0.48, thick * 1.12, m.joint, 14), 0, -len - 0.055, 0, 0, 0, Math.PI / 2));
  return g;
}

function hand(m: SlotMats, y: number): THREE.Group {
  const g = new THREE.Group();
  g.add(put(rbox(0.085, 0.095, 0.055, 0.015, m.joint), 0, y, 0));
  for (let i = 0; i < 3; i += 1) {
    g.add(put(rbox(0.021, 0.065, 0.024, 0.008, m.trim), -0.027 + i * 0.027, y - 0.075, 0.008));
  }
  g.add(put(rbox(0.022, 0.055, 0.026, 0.008, m.trim), -0.052, y - 0.03, 0.01, 0, 0, 0.4));
  return g;
}

export function buildArm(id: string, kit: Kit): THREE.Group {
  const m = kit.m;
  const g = new THREE.Group();
  g.add(shoulderJoint(m));

  switch (id) {
    /* 만능 5지 핸드 */
    case "hand": {
      g.add(upperArm(m, 0.115));
      g.add(put(rbox(0.095, 0.085, 0.12, 0.022, m.trim), 0, -0.315, 0.01));
      g.add(put(rbox(0.115, 0.235, 0.125, 0.03, m.armor), 0, -0.42, 0.005));
      g.add(put(rbox(0.135, 0.15, 0.075, 0.022, m.trim), 0, -0.415, 0.065));
      g.add(put(box(0.075, 0.014, 0.012, m.neon), 0, -0.415, 0.105));
      g.add(put(cyl(0.05, 0.05, 0.10, m.joint, 14), 0, -0.545, 0, 0, 0, Math.PI / 2));
      g.add(put(rbox(0.075, 0.045, 0.10, 0.015, m.trim), 0, -0.565, 0.035));
      g.add(hand(m, -0.615));
      break;
    }

    /* 멀티 툴 — 드릴 비트 */
    case "tool": {
      g.add(upperArm(m, 0.115));
      g.add(put(rbox(0.135, 0.21, 0.135, 0.03, m.trim), 0, -0.41, 0.01));
      g.add(put(torus(0.07, 0.012, m.neon), 0, -0.34, 0.01, Math.PI / 2, 0, 0));
      g.add(put(cone(0.055, 0.19, m.joint, 14), 0, -0.60, 0.01, Math.PI, 0, 0));
      const bit = put(cyl(0.018, 0.018, 0.10, m.trim, 10), 0, -0.70, 0.01);
      g.add(bit);
      g.add(put(box(0.10, 0.03, 0.10, m.dark), 0, -0.51, 0.01));
      break;
    }

    /* 리프트 — 유압 크레인 암 */
    case "lift": {
      g.add(upperArm(m, 0.145, 0.27));
      g.add(put(rbox(0.175, 0.16, 0.185, 0.03, m.trim), 0, -0.16, 0.03));
      g.add(strut(new THREE.Vector3(0.078, -0.06, 0.06), new THREE.Vector3(0.078, -0.33, 0.08), 0.022, m.joint));
      g.add(strut(new THREE.Vector3(-0.078, -0.06, 0.06), new THREE.Vector3(-0.078, -0.33, 0.08), 0.022, m.joint));
      g.add(put(rbox(0.19, 0.26, 0.18, 0.035, m.armor), 0, -0.45, 0.02));
      g.add(put(rbox(0.13, 0.14, 0.045, 0.015, m.trim), 0, -0.45, 0.115));
      for (let i = 0; i < 3; i += 1) {
        g.add(put(box(0.09, 0.012, 0.01, i === 1 ? m.neon : m.dark), 0, -0.40 - i * 0.045, 0.14));
      }
      g.add(put(cyl(0.05, 0.05, 0.20, m.joint, 14), -0.105, -0.60, 0.05));
      g.add(put(cyl(0.05, 0.05, 0.20, m.joint, 14), 0.105, -0.60, 0.05));
      g.add(put(rbox(0.25, 0.07, 0.13, 0.02, m.joint), 0, -0.57, 0.05));
      for (const side of [-1, 1]) {
        const jaw = put(rbox(0.055, 0.18, 0.075, 0.015, m.trim), side * 0.105, -0.70, 0.05);
        jaw.rotation.z = side * 0.12;
        g.add(jaw);
        for (let i = 0; i < 3; i += 1) {
          g.add(put(rbox(0.028, 0.028, 0.05, 0.006, m.joint), side * (0.085 - i * 0.012), -0.77 + i * 0.03, 0.075));
        }
        g.add(put(box(0.012, 0.10, 0.012, m.neon), side * 0.135, -0.66, 0.05));
      }
      break;
    }

    /* 그래플 — 윈치와 갈고리 */
    case "grapple": {
      g.add(upperArm(m, 0.10));
      g.add(put(cyl(0.075, 0.075, 0.14, m.joint, 16), 0, -0.42, 0.02, 0, 0, Math.PI / 2));
      g.add(put(torus(0.078, 0.01, m.neon), 0, -0.42, 0.02, 0, Math.PI / 2, 0));
      g.add(strut(new THREE.Vector3(0, -0.42, 0.09), new THREE.Vector3(0, -0.72, 0.10), 0.006, m.trim));
      g.add(put(torus(0.05, 0.012, m.trim, Math.PI * 1.2), 0, -0.74, 0.10, 0, 0, 0.4));
      g.add(put(cone(0.028, 0.07, m.neon, 10), 0, -0.78, 0.10, Math.PI, 0, 0));
      g.add(put(rbox(0.09, 0.14, 0.09, 0.02, m.dark), 0, -0.545, 0.02));
      break;
    }

    /* 듀얼 캐논 암 — 아래로 뻗은 트윈 포신 */
    case "dual": {
      g.add(upperArm(m, 0.125));
      g.add(put(rbox(0.17, 0.22, 0.18, 0.03, m.armor), 0, -0.44, 0.01));
      g.add(put(rbox(0.115, 0.09, 0.05, 0.015, m.dark), 0, -0.42, 0.105));
      g.add(put(box(0.07, 0.014, 0.01, m.neon), 0, -0.40, 0.135));
      for (const side of [-1, 1]) {
        g.add(put(cyl(0.036, 0.044, 0.26, m.joint, 14), side * 0.05, -0.62, 0.045));
        g.add(put(cyl(0.019, 0.019, 0.27, m.dark, 12), side * 0.05, -0.62, 0.045));
        g.add(put(torus(0.045, 0.01, m.neon), side * 0.05, -0.755, 0.045, Math.PI / 2, 0, 0));
        g.add(put(torus(0.052, 0.008, m.trim), side * 0.05, -0.56, 0.045, Math.PI / 2, 0, 0));
      }
      break;
    }

    /* 빔 이미터 */
    case "beam": {
      g.add(upperArm(m, 0.095));
      g.add(put(cyl(0.05, 0.065, 0.42, m.armor, 16), 0, -0.47, 0.02));
      for (let i = 0; i < 3; i += 1) {
        g.add(put(torus(0.058, 0.01, m.neon), 0, -0.34 - i * 0.11, 0.02, Math.PI / 2, 0, 0));
      }
      g.add(put(cyl(0.03, 0.03, 0.06, m.neon, 12), 0, -0.69, 0.02));
      for (const side of [-1, 1]) {
        g.add(put(rbox(0.018, 0.20, 0.10, 0.008, m.trim), side * 0.075, -0.46, -0.02));
      }
      break;
    }

    /* 3지 클로 */
    case "claw": {
      g.add(upperArm(m, 0.115));
      g.add(put(rbox(0.13, 0.19, 0.14, 0.03, m.trim), 0, -0.40, 0.01));
      g.add(put(sph(0.045, m.neon, 12, 8), 0, -0.53, 0.02));
      for (let i = 0; i < 3; i += 1) {
        const angle = (i / 3) * Math.PI * 2;
        const x = Math.cos(angle) * 0.075;
        const z = Math.sin(angle) * 0.075;
        const finger = put(rbox(0.032, 0.19, 0.032, 0.01, m.joint), x, -0.62, z);
        finger.rotation.set(z * 1.9, 0, -x * 1.9);
        g.add(finger);
        g.add(put(rbox(0.02, 0.07, 0.02, 0.006, m.neon), x * 1.35, -0.69, z * 1.35));
      }
      break;
    }

    /* 나이트 블레이드 */
    case "blade": {
      g.add(upperArm(m, 0.115));
      g.add(put(rbox(0.135, 0.20, 0.15, 0.03, m.armor), 0, -0.40, 0.01));
      const blade = put(rbox(0.045, 0.52, 0.12, 0.012, m.trim), 0, -0.75, 0.03);
      g.add(blade);
      g.add(put(box(0.012, 0.46, 0.02, m.neon), 0.024, -0.76, 0.055));
      g.add(put(rbox(0.12, 0.05, 0.16, 0.015, m.joint), 0, -0.52, 0.03));
      g.add(put(torus(0.055, 0.008, m.neon), 0, -0.49, 0.03, Math.PI / 2, 0, 0));
      break;
    }

    default: {
      g.add(upperArm(m));
      g.add(hand(m, -0.55));
    }
  }

  g.userData.partId = id;
  return g;
}

/* ══════════════════════════════════════════════════════════════
   다리 8종 — 고관절 소켓 원점, 발이 -hipY
   ══════════════════════════════════════════════════════════════ */

function hipBall(m: SlotMats): THREE.Group {
  const g = new THREE.Group();
  g.add(put(sph(0.075, m.joint, 16, 12), 0, 0, 0));
  g.add(put(torus(0.078, 0.009, m.neon), 0, 0, 0, 0, 0, Math.PI / 2));
  return g;
}

export function buildLeg(id: string, kit: Kit): LegBuild {
  const m = kit.m;
  const g = new THREE.Group();
  let hipY = 1.02;
  let stance = 0.20;

  switch (id) {
    /* 2족 보행 */
    case "biped": {
      hipY = 1.02;
      stance = 0.20;
      g.add(put(sph(0.06, m.joint, 14, 10), 0, 0, 0));
      g.add(put(torus(0.062, 0.007, m.neon), 0, 0, 0, 0, 0, Math.PI / 2));
      g.add(put(rbox(0.155, 0.42, 0.21, 0.04, m.armor), 0, -0.235, 0.005));
      g.add(put(rbox(0.12, 0.26, 0.055, 0.02, m.trim), 0, -0.22, 0.115));
      g.add(put(box(0.06, 0.13, 0.012, m.neon), 0, -0.22, 0.145));
      g.add(put(rbox(0.175, 0.135, 0.235, 0.035, m.trim), 0, -0.455, 0.012));
      g.add(put(cyl(0.062, 0.062, 0.14, m.joint, 16), 0, -0.47, 0, 0, 0, Math.PI / 2));
      g.add(put(rbox(0.135, 0.38, 0.195, 0.035, m.armor), 0, -0.695, 0.008));
      g.add(put(rbox(0.105, 0.26, 0.06, 0.022, m.trim), 0, -0.665, 0.115));
      g.add(put(box(0.055, 0.16, 0.012, m.neon), 0, -0.665, 0.152));
      g.add(put(rbox(0.155, 0.075, 0.075, 0.02, m.trim), 0, -0.865, 0.02));
      g.add(put(rbox(0.17, 0.09, 0.31, 0.03, m.joint), 0, -0.945, 0.065));
      g.add(put(rbox(0.165, 0.035, 0.24, 0.012, m.trim), 0, -0.995, 0.065));
      g.add(put(box(0.09, 0.014, 0.02, m.neon), 0, -0.905, 0.16));
      g.add(put(rbox(0.045, 0.10, 0.06, 0.012, m.trim), 0.075, -0.955, -0.055));
      break;
    }

    /* 휠 */
    case "wheel": {
      hipY = 0.64;
      stance = 0.24;
      g.add(hipBall(m));
      g.add(put(rbox(0.135, 0.20, 0.14, 0.03, m.armor), 0, -0.12, 0));
      g.add(put(cyl(0.075, 0.075, 0.16, m.joint, 16), 0, -0.24, 0, 0, 0, Math.PI / 2));
      g.add(strut(new THREE.Vector3(0, -0.22, 0.1), new THREE.Vector3(0, -0.36, 0.13), 0.022, m.joint));
      const wheel = put(torus(0.185, 0.065, m.dark, Math.PI * 2), 0, -0.44, 0);
      wheel.rotation.y = Math.PI / 2;
      g.add(wheel);
      const hub = put(cyl(0.115, 0.115, 0.11, m.trim, 20), 0, -0.44, 0, 0, 0, Math.PI / 2);
      g.add(hub);
      for (let i = 0; i < 3; i += 1) {
        const spoke = put(rbox(0.025, 0.19, 0.03, 0.008, m.armor), 0, -0.44, 0.01);
        spoke.rotation.x = (i / 3) * Math.PI;
        g.add(spoke);
      }
      g.add(put(torus(0.12, 0.012, m.neon), 0, -0.44, 0, 0, Math.PI / 2, 0));
      g.add(put(cyl(0.035, 0.035, 0.14, m.neon, 12), 0, -0.44, 0, 0, 0, Math.PI / 2));
      /* 흙받이 장갑 — 바퀴 위를 덮는 아치 */
      const fender = put(torus(0.215, 0.03, m.armor, Math.PI * 1.05), 0, -0.43, 0, 0, 0, 0);
      fender.rotation.set(0, Math.PI / 2, -0.02);
      g.add(fender);
      g.add(put(box(0.02, 0.05, 0.16, m.neon), 0.14, -0.36, 0.06));
      g.add(put(rbox(0.16, 0.05, 0.10, 0.015, m.trim), 0, -0.30, 0.12));
      break;
    }

    /* 4족 — 한쪽에 앞·뒤 두 다리 (좌우 합쳐 네 발) */
    case "quad": {
      hipY = 0.74;
      stance = 0.20;
      for (const fore of [-1, 1]) {
        const leg = new THREE.Group();
        leg.add(put(sph(0.06, m.joint, 14, 10), 0, 0, 0));
        leg.add(put(rbox(0.10, 0.26, 0.11, 0.03, m.armor), 0, -0.14, fore * 0.045));
        leg.add(put(cyl(0.05, 0.05, 0.075, m.joint, 12), 0, -0.27, fore * 0.06, 0, 0, Math.PI / 2));
        leg.add(put(rbox(0.085, 0.27, 0.09, 0.025, m.armor), 0, -0.41, fore * 0.075));
        leg.add(put(box(0.025, 0.12, 0.01, m.neon), 0, -0.40, fore * 0.075 + 0.05));
        leg.add(put(rbox(0.11, 0.06, 0.19, 0.02, m.joint), 0, -0.545, fore * 0.10));
        leg.position.z = fore * 0.19;
        g.add(leg);
      }
      break;
    }

    /* 스파이더 — 관절이 튀어나온 거미 다리 */
    case "spider": {
      hipY = 0.84;
      stance = 0.26;
      for (const fore of [-1, 1]) {
        const leg = new THREE.Group();
        leg.add(put(sph(0.055, m.joint, 14, 10), 0, 0, 0));
        const upper = put(rbox(0.075, 0.30, 0.075, 0.02, m.armor), 0.04, -0.16, fore * 0.08);
        upper.rotation.z = -0.35;
        upper.rotation.x = fore * 0.28;
        leg.add(upper);
        const knee = put(cyl(0.05, 0.05, 0.075, m.joint, 12), 0.09, -0.30, fore * 0.14, 0, 0, Math.PI / 2);
        leg.add(knee);
        const lower = put(rbox(0.055, 0.34, 0.055, 0.015, m.trim), 0.12, -0.47, fore * 0.20);
        lower.rotation.z = 0.22;
        lower.rotation.x = fore * -0.25;
        leg.add(lower);
        leg.add(put(cone(0.035, 0.10, m.joint, 10), 0.16, -0.64, fore * 0.24, 0.3, 0, 0));
        g.add(leg);
      }
      break;
    }

    /* 탱크 궤도 */
    case "track": {
      hipY = 0.50;
      stance = 0.26;
      g.add(hipBall(m));
      g.add(put(rbox(0.16, 0.20, 0.30, 0.03, m.armor), 0, -0.13, 0));
      const belt = put(rbox(0.20, 0.28, 0.78, 0.10, m.dark), 0, -0.36, 0.02);
      g.add(belt);
      g.add(put(rbox(0.215, 0.08, 0.80, 0.03, m.trim), 0, -0.22, 0.02));
      for (const z of [-0.25, 0, 0.25]) {
        g.add(put(cyl(0.09, 0.09, 0.22, m.joint, 18), 0, -0.38, z, 0, 0, Math.PI / 2));
        g.add(put(torus(0.095, 0.012, m.neon), 0, -0.38, z, 0, Math.PI / 2, 0));
      }
      g.add(put(box(0.018, 0.03, 0.52, m.neon), 0.108, -0.30, 0.02));
      break;
    }

    /* 메카 2족 — 두꺼운 장갑 다리 */
    case "mecha": {
      hipY = 1.06;
      stance = 0.22;
      g.add(hipBall(m));
      g.add(put(rbox(0.19, 0.42, 0.20, 0.04, m.armor), 0, -0.24, 0));
      g.add(put(rbox(0.21, 0.16, 0.22, 0.03, m.trim), 0, -0.45, 0.015));
      g.add(put(cyl(0.075, 0.075, 0.11, m.joint, 14), 0, -0.47, 0, 0, 0, Math.PI / 2));
      g.add(put(rbox(0.17, 0.40, 0.19, 0.035, m.armor), 0, -0.70, 0.005));
      g.add(put(rbox(0.06, 0.26, 0.05, 0.015, m.trim), 0.10, -0.68, -0.08));
      g.add(put(box(0.06, 0.18, 0.012, m.neon), 0, -0.70, 0.10));
      g.add(put(rbox(0.21, 0.10, 0.34, 0.03, m.joint), 0, -0.96, 0.07));
      g.add(put(rbox(0.20, 0.035, 0.26, 0.012, m.trim), 0, -1.015, 0.07));
      g.add(put(box(0.12, 0.014, 0.02, m.neon), 0, -0.92, 0.20));
      break;
    }

    /* 호버 스러스터 — 다리 대신 부양 포드 */
    case "hover": {
      hipY = 0.58;
      stance = 0.27;
      g.add(put(sph(0.09, m.trim, 16, 12), 0, -0.02, 0));
      g.add(put(cap(0.075, 0.20, m.armor, 16), 0, -0.20, 0));
      g.add(put(cyl(0.11, 0.085, 0.09, m.joint, 18), 0, -0.36, 0));
      g.add(put(torus(0.105, 0.014, m.neon), 0, -0.42, 0, Math.PI / 2, 0, 0));
      g.add(put(cyl(0.085, 0.02, 0.10, m.neon, 18), 0, -0.46, 0));
      g.add(put(rbox(0.05, 0.14, 0.12, 0.015, m.trim), 0.10, -0.18, 0, 0, 0, -0.3));
      break;
    }

    /* 스프링 — 코일 다리 */
    case "spring": {
      hipY = 1.10;
      stance = 0.20;
      g.add(hipBall(m));
      g.add(put(rbox(0.12, 0.16, 0.13, 0.03, m.trim), 0, -0.11, 0));
      for (let i = 0; i < 7; i += 1) {
        const coil = put(torus(0.095, 0.024, i % 2 === 0 ? m.armor : m.joint), 0, -0.86 + i * 0.095, 0, Math.PI / 2, 0, 0);
        g.add(coil);
      }
      g.add(put(cyl(0.045, 0.045, 0.60, m.dark, 10), 0, -0.55, 0));
      g.add(put(rbox(0.14, 0.07, 0.20, 0.02, m.joint), 0, -1.045, 0.03));
      g.add(put(box(0.06, 0.012, 0.02, m.neon), 0, -1.00, 0.10));
      break;
    }

    default: {
      g.add(hipBall(m));
      g.add(put(rbox(0.13, 0.40, 0.15, 0.03, m.armor), 0, -0.23, 0));
      g.add(put(rbox(0.12, 0.38, 0.14, 0.03, m.armor), 0, -0.69, 0.005));
      g.add(put(rbox(0.15, 0.08, 0.27, 0.025, m.joint), 0, -0.94, 0.06));
    }
  }

  g.userData.partId = id;
  return { group: g, hipY, stance };
}

/* ══════════════════════════════════════════════════════════════
   특수 모듈다 8종 — 등 마운트 원점, 뒤(-z)로
   ══════════════════════════════════════════════════════════════ */

function mountClamp(m: SlotMats): THREE.Group {
  const g = new THREE.Group();
  g.add(put(rbox(0.16, 0.12, 0.06, 0.015, m.joint), 0, 0, 0.02));
  g.add(put(box(0.10, 0.012, 0.01, m.neon), 0, 0.03, -0.02));
  return g;
}

export function buildModule(id: string, kit: Kit): THREE.Group {
  const m = kit.m;
  const g = new THREE.Group();
  g.add(mountClamp(m));

  switch (id) {
    /* 파워 코어 — 등 뒤 발광 리액터 */
    case "core": {
      g.add(put(cyl(0.15, 0.17, 0.12, m.dark, 20), 0, 0.03, -0.08, Math.PI / 2, 0, 0));
      g.add(put(torus(0.15, 0.022, m.trim), 0, 0.03, -0.14));
      g.add(put(torus(0.115, 0.012, m.neon), 0, 0.03, -0.155));
      g.add(put(sph(0.075, m.neon, 16, 12), 0, 0.03, -0.15));
      for (let i = 0; i < 4; i += 1) {
        const angle = (i / 4) * Math.PI * 2;
        g.add(put(rbox(0.03, 0.12, 0.10, 0.008, m.trim), Math.cos(angle) * 0.19, 0.03 + Math.sin(angle) * 0.19, -0.08, 0, 0, angle));
      }
      break;
    }

    /* 센서 어레이 — 위로 솟은 안테나 */
    case "sense": {
      g.add(put(rbox(0.24, 0.12, 0.10, 0.02, m.armor), 0, 0.10, -0.07));
      for (const side of [-1, 1]) {
        g.add(put(cyl(0.01, 0.012, 0.30, m.joint, 8), side * 0.09, 0.30, -0.08, side * 0.12, 0, side * 0.1));
        g.add(put(sph(0.018, m.neon, 8, 6), side * 0.105, 0.455, -0.09));
      }
      g.add(put(sph(0.055, m.glass, 16, 12), 0, 0.11, -0.13));
      g.add(put(torus(0.058, 0.008, m.neon), 0, 0.11, -0.13, 0, 0, 0));
      break;
    }

    /* 실드 플레이트 — 어깨 뒤로 솟은 방패 날개 */
    case "shield": {
      for (const side of [-1, 1]) {
        const plate = put(rbox(0.06, 0.44, 0.26, 0.02, m.armor), side * 0.24, 0.14, -0.10);
        plate.rotation.z = side * -0.22;
        plate.rotation.y = side * 0.18;
        g.add(plate);
        const edge = put(box(0.012, 0.38, 0.03, m.neon), side * 0.275, 0.16, -0.22);
        edge.rotation.z = side * -0.22;
        g.add(edge);
        g.add(put(rbox(0.05, 0.10, 0.10, 0.015, m.trim), side * 0.15, -0.02, -0.05));
      }
      g.add(put(rbox(0.18, 0.08, 0.08, 0.015, m.joint), 0, 0.02, -0.03));
      break;
    }

    /* 레이더 — 회전 접시 */
    case "radar": {
      g.add(put(cyl(0.028, 0.045, 0.26, m.joint, 12), 0, 0.14, -0.06));
      const head = new THREE.Group();
      head.position.set(0, 0.30, -0.06);
      head.userData.spin = new THREE.Vector3(0, 1.6, 0);
      const dish = put(sph(0.13, m.trim, 20, 10), 0, 0.03, 0);
      scale(dish, 1, 0.55, 1);
      head.add(dish);
      head.add(put(torus(0.13, 0.008, m.neon), 0, 0.03, 0, Math.PI / 2, 0, 0));
      head.add(put(cyl(0.008, 0.008, 0.18, m.joint, 6), 0, 0.10, 0.06, 0.6, 0, 0));
      g.add(head);
      g.add(put(torus(0.09, 0.008, m.neon), 0, 0.02, -0.05, Math.PI / 2, 0, 0));
      break;
    }

    /* 재머 — 전파 방해 스파이크 */
    case "jammer": {
      g.add(put(rbox(0.22, 0.14, 0.12, 0.02, m.dark), 0, 0.08, -0.07));
      for (let i = 0; i < 3; i += 1) {
        const x = (i - 1) * 0.075;
        g.add(put(cone(0.028, 0.26, m.trim, 8), x, 0.26, -0.08, 0, 0, (i - 1) * 0.12));
        g.add(put(sph(0.016, m.neon, 8, 6), x + (i - 1) * 0.015, 0.39, -0.08));
      }
      const ring = neonRing(0.13, 0.006, m, 0, 0.12, -0.08);
      ring.rotation.x = Math.PI / 2;
      ring.userData.spin = new THREE.Vector3(0, 2.4, 0);
      g.add(ring);
      break;
    }

    /* 드론 — 함께 나는 소형 동반 드론 */
    case "drone": {
      g.add(put(rbox(0.14, 0.10, 0.08, 0.02, m.joint), 0, 0.02, -0.04));
      const pod = new THREE.Group();
      pod.position.set(0.42, 0.30, -0.10);
      pod.userData.bob = { amp: 0.035, speed: 1.6, phase: 0 };
      pod.add(put(rbox(0.12, 0.07, 0.12, 0.03, m.armor), 0, 0, 0));
      pod.add(put(sph(0.032, m.neon, 12, 8), 0, 0, 0.065));
      pod.add(put(torus(0.035, 0.007, m.trim), 0, 0, 0.066));
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          pod.add(put(cyl(0.012, 0.012, 0.10, m.joint, 6), sx * 0.075, 0, sz * 0.075, 0, 0, sx * sz * 0.7));
          const rotor = put(cyl(0.055, 0.01, 0.006, m.dark, 12), sx * 0.10, 0.03, sz * 0.10);
          rotor.userData.spin = new THREE.Vector3(0, sx * sz * 22, 0);
          pod.add(rotor);
        }
      }
      g.add(pod);
      break;
    }

    /* 스러스터 — 트윈 부스터 */
    case "thruster": {
      for (const side of [-1, 1]) {
        g.add(put(cyl(0.06, 0.075, 0.26, m.trim, 16), side * 0.15, 0.03, -0.12, 0.25, 0, 0));
        g.add(put(cyl(0.055, 0.03, 0.08, m.joint, 14), side * 0.15, -0.10, -0.16, 0.25, 0, 0));
        g.add(put(cone(0.05, 0.16, m.neon, 14), side * 0.15, -0.20, -0.19, Math.PI, 0, 0));
        g.add(put(torus(0.065, 0.012, m.neon), side * 0.15, 0.10, -0.10, Math.PI / 2, 0, 0));
        g.add(put(rbox(0.03, 0.14, 0.10, 0.008, m.armor), side * 0.215, 0.04, -0.12));
      }
      g.add(put(rbox(0.24, 0.12, 0.08, 0.02, m.joint), 0, 0.02, -0.04));
      break;
    }

    /* 에너지 윙 — 뒤로 쓸려 올라간 제트 날개 */
    case "wing": {
      for (const side of [-1, 1]) {
        const wing = put(rbox(0.05, 0.07, 0.62, 0.02, m.armor), side * 0.17, 0.20, -0.28);
        wing.rotation.y = side * 0.62;
        wing.rotation.z = side * -0.26;
        wing.rotation.x = -0.12;
        g.add(wing);
        const tip = put(rbox(0.035, 0.05, 0.20, 0.015, m.trim), side * 0.33, 0.22, -0.52);
        tip.rotation.y = side * 0.62;
        g.add(tip);
        const glow = put(box(0.014, 0.014, 0.60, m.neon), side * 0.20, 0.165, -0.30);
        glow.rotation.y = side * 0.62;
        glow.rotation.z = side * -0.26;
        g.add(glow);
        g.add(put(rbox(0.07, 0.13, 0.16, 0.02, m.trim), side * 0.09, 0.08, -0.10, 0, side * 0.3, 0));
      }
      g.add(put(rbox(0.22, 0.12, 0.10, 0.02, m.joint), 0, 0.03, -0.05));
      g.add(put(torus(0.07, 0.012, m.neon), 0, 0.03, -0.11, Math.PI / 2, 0, 0));
      break;
    }

    default: {
      g.add(put(cyl(0.15, 0.17, 0.12, m.dark, 20), 0, 0.03, -0.08, Math.PI / 2, 0, 0));
      g.add(put(torus(0.15, 0.022, m.trim), 0, 0.03, -0.14));
    }
  }

  g.userData.partId = id;
  return g;
}
