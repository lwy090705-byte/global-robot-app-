"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { colorOf, type PartColors, type Parts, type RobotId, type SlotId } from "@/lib/builder";
import { neonOf } from "@/lib/robot3d/materials";
import { buildRig, type BuiltRig } from "@/lib/robot3d/rig";
import { canvasTexture } from "@/lib/robot3d/shapes";
import RobotFigure from "./RobotFigure";

/**
 * 진짜 3D 조립 스테이지 (Three.js / WebGL).
 *
 *  · 손가락·마우스로 360° 회전, 손을 떼면 부드러운 턴테이블 대기 모션
 *  · 홀로그램 원형 발판 + 바닥 그림자 + 3점 메탈릭 라이팅
 *  · 파츠·색이 바뀌면 그 자리에서 조립되고, 찰칵 스파크가 튄다
 *  · WebGL 이 없는 브라우저에서는 기존 2D 피규어로 자동 대체한다
 */

type Props = {
  robot: RobotId;
  parts: Parts;
  color: string;
  partColors?: PartColors;
  flashSlot?: SlotId | null;
  flashTick?: number;
  variant?: "stage" | "card";
  interactive?: boolean;
  className?: string;
};

function glowTexture(): THREE.CanvasTexture {
  return canvasTexture(512, (ctx, size) => {
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.32, "rgba(255,255,255,0.18)");
    gradient.addColorStop(0.62, "rgba(255,255,255,0.05)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    for (const radius of [0.30, 0.42, 0.55, 0.70]) {
      ctx.beginPath();
      ctx.arc(c, c, c * radius, 0, Math.PI * 2);
      ctx.lineWidth = radius === 0.70 ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.30)";
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * c * 0.52, c + Math.sin(angle) * c * 0.52);
      ctx.lineTo(c + Math.cos(angle) * c * 0.68, c + Math.sin(angle) * c * 0.68);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}

function shadowTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, size) => {
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, "rgba(0,0,0,0.62)");
    gradient.addColorStop(0.45, "rgba(0,0,0,0.28)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  });
}

export default function Robot3DStage({
  robot,
  parts,
  color,
  partColors,
  flashSlot,
  flashTick = 0,
  variant = "stage",
  interactive = true,
  className = "",
}: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const rigRef = useRef<BuiltRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetRef = useRef(new THREE.Vector3(0, 1.12, 0));
  const accentRef = useRef<{ ring: THREE.MeshStandardMaterial; disc: THREE.MeshBasicMaterial; light: THREE.PointLight } | null>(null);
  const initialRef = useRef({ robot, parts, color, partColors });
  const dragRef = useRef({ yaw: 0, down: false, x: 0, y: 0, movedAt: 0, pitch: 0 });
  const flashRef = useRef({ slot: flashSlot, tick: flashTick });

  /* ── 씬 초기화 (한 번만) ── */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    if (!renderer.getContext()) {
      setFailed(true);
      return;
    }

    const isCard = variant === "card";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCard ? 1.75 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isCard;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "r3dCanvas";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    let environment: THREE.Texture | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      environment = pmrem.fromScene(room, 0.04).texture;
      scene.environment = environment;
      scene.environmentIntensity = 0.55;
      room.dispose();
      pmrem.dispose();
    } catch {
      /* 환경맵이 없어도 조명으로 충분히 보인다 */
    }

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, isCard ? 1.55 : 1.62, isCard ? 4.9 : 4.5);
    const target = new THREE.Vector3(0, 1.12, 0);
    camera.lookAt(target);
    cameraRef.current = camera;
    targetRef.current = target;

    /* ── 3점 메탈릭 라이팅 ── */
    scene.add(new THREE.HemisphereLight(0xa9d0ff, 0x05070c, 0.85));

    const key = new THREE.DirectionalLight(0xffffff, 2.7);
    key.position.set(3.2, 6.5, 4.6);
    key.castShadow = !isCard;
    if (key.castShadow) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -2.2;
      key.shadow.camera.right = 2.2;
      key.shadow.camera.top = 3.2;
      key.shadow.camera.bottom = -1;
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 16;
      key.shadow.bias = -0.0012;
      key.shadow.radius = 3;
    }
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x86bcff, 1.35);
    fill.position.set(-4.5, 3.2, 2.6);
    scene.add(fill);

    const rim = new THREE.PointLight(0x53d8ff, 26, 9, 1.7);
    rim.position.set(-0.6, 3.1, -3.2);
    scene.add(rim);

    const accentLight = new THREE.PointLight(0x3a9dff, 5.5, 5.2, 2);
    accentLight.position.set(0.8, 0.25, 1.8);
    scene.add(accentLight);

    /* ── 홀로그램 발판 ── */
    const accent = neonOf(colorOf(color).id);
    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0a1c2c"),
      emissive: new THREE.Color(accent),
      emissiveIntensity: 2.2,
      metalness: 0.4,
      roughness: 0.4,
      toneMapped: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.013, 8, 96), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.012;
    scene.add(ring);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.006, 6, 80),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(accent), transparent: true, opacity: 0.75, toneMapped: false }),
    );
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.012;
    scene.add(ring2);

    const discMat = new THREE.MeshBasicMaterial({
      map: glowTexture(),
      color: new THREE.Color(accent),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.86, 64), discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.008;
    scene.add(disc);

    if (!isCard) {
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 7),
        new THREE.ShadowMaterial({ opacity: 0.42 }),
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.002;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      const contact = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({
          map: shadowTexture(),
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.004;
      scene.add(contact);
    }

    sceneRef.current = scene;
    accentRef.current = { ring: ringMat, disc: discMat, light: accentLight };

    /* ── 첫 조립 ── */
    const first = initialRef.current;
    const rig = buildRig({
      robot: first.robot,
      parts: first.parts,
      color: first.color,
      partColors: first.partColors,
    });
    scene.add(rig.group);
    rigRef.current = rig;

    /* ── 크기 ── */
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      /* 세로가 긴 모바일 스테이지에서도 로봇이 잘리지 않게 시야를 살짝 넓힌다 */
      camera.fov = width / height < 0.85 ? 38 : 32;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    /* ── 드래그 360° 회전 ── */
    const canvas = renderer.domElement;
    const drag = dragRef.current;
    const onPointerDown = (event: PointerEvent) => {
      if (!interactive) return;
      drag.down = true;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.movedAt = performance.now();
      canvas.setPointerCapture?.(event.pointerId);
      canvas.classList.add("grabbing");
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.down) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.yaw += dx * 0.011;
      drag.pitch = Math.max(-0.45, Math.min(0.45, drag.pitch + dy * 0.004));
      drag.movedAt = performance.now();
    };
    const endDrag = () => {
      drag.down = false;
      drag.movedAt = performance.now();
      canvas.classList.remove("grabbing");
    };
    if (interactive) {
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);
    }

    /* ── 렌더 루프 ── */
    const clock = new THREE.Clock();
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      const current = rigRef.current;
      if (current) {
        current.update(time, dt);
        const idle = (performance.now() - drag.movedAt) / 1000;
        const sway = Math.sin(time * (isCard ? 0.42 : 0.3)) * (isCard ? 0.55 : 0.42);
        const baseYaw = current.baseYaw;
        if (isCard) {
          /* 카드에서는 앞모습을 중심으로 천천히 흔들린다 */
          current.group.rotation.y = baseYaw + sway;
        } else if (drag.down || idle < 1.6) {
          current.group.rotation.y = baseYaw + drag.yaw;
        } else {
          current.group.rotation.y = baseYaw + drag.yaw + sway * Math.min(1, (idle - 1.6) * 0.7);
        }
        const bob = isCard ? 0 : Math.sin(time * 1.05) * 0.012;
        current.group.position.y = (current.group.userData.baseLift as number ?? 0) + bob;
      }
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        (isCard ? 1.5 : 1.62) + drag.pitch * 2.2 + Math.max(0, targetRef.current.y - 1.12) * 0.5,
        0.08,
      );
      camera.lookAt(targetRef.current);
      ring.rotation.z = time * 0.05;
      ring2.rotation.z = -time * 0.09;
      discMat.opacity = 0.45 + Math.sin(time * 0.9) * 0.1;
      renderer.render(scene, camera);
    };
    loop();
    setReady(true);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        frame = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      rigRef.current?.destroy();
      rigRef.current = null;
      scene.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) {
          const mesh = object as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((item) => item.dispose());
          else mesh.material?.dispose();
        }
      });
      environment?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
      sceneRef.current = null;
      accentRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, interactive]);

  /* ── 파츠·로봇이 바뀌면 그 자리에서 다시 조립 ── */
  useEffect(() => {
    if (!ready) return;
    const scene = sceneRef.current;
    if (!scene) return;
    const previous = rigRef.current;
    if (previous) {
      scene.remove(previous.group);
      previous.destroy();
    }
    const rig = buildRig({ robot, parts, color, partColors });
    scene.add(rig.group);
    rigRef.current = rig;
    const camera = cameraRef.current;
    if (camera) {
      targetRef.current.y = Math.max(0.72, Math.min(1.24, rig.height * 0.54));
      camera.position.z = Math.max(3.45, Math.min(4.55, 2.2 + rig.height * 1.05));
    }
    if (flashSlot) rig.flash(flashSlot);
  }, [robot, parts, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── 색만 바뀌면 재질 색만 갈아 끼운다 ── */
  useEffect(() => {
    if (!ready) return;
    rigRef.current?.updateColor(color, partColors);

    const accent = neonOf(colorOf(color).id);
    const palette = accentRef.current;
    if (palette) {
      palette.ring.emissive.set(accent);
      palette.disc.color.set(accent);
      palette.light.color.set(accent);
    }
  }, [color, partColors, ready]);

  /* ── 찰칵 피드백 ── */
  useEffect(() => {
    flashRef.current = { slot: flashSlot ?? null, tick: flashTick };
    if (!ready || !flashSlot || flashTick === 0) return;
    rigRef.current?.flash(flashSlot);
  }, [flashSlot, flashTick, ready]);

  if (failed) {
    return (
      <div className={`r3dFallback ${className}`}>
        <RobotFigure parts={parts} color={color} partColors={partColors} robot={robot} showFrame={false} variant={variant === "card" ? "card" : "stage"} />
      </div>
    );
  }

  return <div ref={hostRef} className={`r3dHost ${variant === "card" ? "isCard" : ""} ${className}`} aria-label="3D 로봇 조립 스테이지" />;
}
