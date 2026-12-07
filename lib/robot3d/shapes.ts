import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * 3D 설계실 파츠를 짜는 기본 도형 도구.
 * 모든 파츠는 이 함수들만 써서 만든다 — 나중에 한 곳에서 품질을 올릴 수 있다.
 */

export function rbox(w: number, h: number, d: number, r = 0.025, mat: THREE.Material, seg = 2): THREE.Mesh {
  const radius = Math.max(0.004, Math.min(r, Math.min(w, h, d) * 0.45));
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, radius), mat);
}

export function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

export function cyl(
  rTop: number,
  rBottom: number,
  h: number,
  mat: THREE.Material,
  seg = 16,
): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
}

export function sph(r: number, mat: THREE.Material, w = 20, h = 14): THREE.Mesh {
  return new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat);
}

export function cap(r: number, len: number, mat: THREE.Material, seg = 12): THREE.Mesh {
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, seg), mat);
}

export function torus(r: number, tube: number, mat: THREE.Material, arc = Math.PI * 2): THREE.Mesh {
  return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28, arc), mat);
}

export function cone(r: number, h: number, mat: THREE.Material, seg = 16): THREE.Mesh {
  return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
}

/** 두 점을 잇는 가는 막대(실린더) — 유압 실린더·케이블·뼈대에 쓴다. */
export function strut(
  from: THREE.Vector3,
  to: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  seg = 10,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), mat);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

/** 위치·회전을 한 번에 */
export function put<T extends THREE.Object3D>(
  obj: T,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
): T {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  return obj;
}

export function scale<T extends THREE.Object3D>(obj: T, x: number, y: number, z: number): T {
  obj.scale.set(x, y, z);
  return obj;
}

/** 정육각 기둥 — 육각 장갑판·볼트 머리 */
export function hexPrism(radius: number, h: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, 6), mat);
}

/** 앞뒤로 뻗는 날개 모양 판 — 항공·특수 모듈에 쓴다. */
export function fin(span: number, chord: number, thick: number, mat: THREE.Material, sweep = 0.5): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(chord, 0);
  shape.lineTo(chord * sweep, -span);
  shape.lineTo(0, -span * 0.72);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -thick / 2);
  return new THREE.Mesh(geo, mat);
}

/** 캔버스 텍스처 — 홀로그램 얼굴·바닥 링·그림자용 */
export function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
