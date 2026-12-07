"use client";

import type { ReactNode } from "react";
import { partOf, type Parts } from "@/lib/builder";

type Props = {
  parts: Parts;
  /** 컬러 파츠 색 */
  accent: string;
};

/** hex 색을 밝게(amount>0) 또는 어둡게(amount<0) 섞는다. */
function shade(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const mix = (value: number) =>
    Math.round(amount >= 0 ? value + (255 - value) * amount : value * (1 + amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

const LINE = "#12304c";

/**
 * 부위별 조립 미리보기 — 머리·몸통·팔·다리·컬러를 고를 때마다
 * 로봇 그림의 해당 부위 모양과 색이 그 자리에서 바뀐다.
 *
 * 금속 그라데이션 · 관절 · 발광 코어로 입체 메카 느낌을 낸다.
 */
export default function RobotBlueprint({ parts, accent }: Props) {
  const head = partOf("head", parts.head).id;
  const body = partOf("body", parts.body).id;
  const arm = partOf("arm", parts.arm).id;
  const leg = partOf("leg", parts.leg).id;

  /* 좌우 대칭 부품을 한 번만 그려 거울 복사한다 (x=160 기준). */
  const mirror = (node: ReactNode) => (
    <>
      {node}
      <g transform="translate(320 0) scale(-1 1)">{node}</g>
    </>
  );

  const glow = "#8df6ff";
  const glowSoft = "rgba(141, 246, 255, 0.55)";

  return (
    <svg
      className="bldArt"
      viewBox="0 0 320 300"
      role="img"
      aria-label="내 로봇 미리보기"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="grMetal" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={shade(accent, 0.62)} />
          <stop offset="30%" stopColor={shade(accent, 0.22)} />
          <stop offset="62%" stopColor={accent} />
          <stop offset="100%" stopColor={shade(accent, -0.42)} />
        </linearGradient>
        <linearGradient id="grMetalDark" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={shade(accent, 0.18)} />
          <stop offset="55%" stopColor={shade(accent, -0.28)} />
          <stop offset="100%" stopColor={shade(accent, -0.55)} />
        </linearGradient>
        <linearGradient id="grTrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8f7ff" />
          <stop offset="55%" stopColor="#9fc7e4" />
          <stop offset="100%" stopColor="#5f8bab" />
        </linearGradient>
        <radialGradient id="grJoint" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#b9cfe2" />
          <stop offset="55%" stopColor="#68829c" />
          <stop offset="100%" stopColor="#26384d" />
        </radialGradient>
        <linearGradient id="grTire" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#59677a" />
          <stop offset="55%" stopColor="#2c3a4c" />
          <stop offset="100%" stopColor="#141d28" />
        </linearGradient>
        <linearGradient id="grVisor" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#123a5f" />
          <stop offset="55%" stopColor="#08192b" />
          <stop offset="100%" stopColor="#040e19" />
        </linearGradient>
        <radialGradient id="grSpot" cx="50%" cy="8%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="grFloorLight" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d8f4ff" stopOpacity="0.5" />
          <stop offset="70%" stopColor="#9fd8ff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#9fd8ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="grCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor={glow} />
          <stop offset="100%" stopColor={accent} stopOpacity="0.15" />
        </radialGradient>
        <linearGradient id="grCrown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="55%" stopColor="#ffd98a" />
          <stop offset="100%" stopColor="#c9962f" />
        </linearGradient>
        <linearGradient id="grBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="grSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* ── 스튜디오 무대 ── */}
      <rect x="0" y="0" width="320" height="300" fill="url(#grSpot)" />
      <g opacity="0.5">
        <polygon points="24,0 58,0 92,300 40,300" fill="url(#grBeam)" />
        <polygon points="262,0 296,0 280,300 228,300" fill="url(#grBeam)" />
      </g>
      <g fill="none" stroke="rgba(255,255,255,0.16)">
        <ellipse cx="160" cy="126" rx="132" ry="118" strokeDasharray="2 8" />
        <ellipse cx="160" cy="126" rx="106" ry="96" strokeDasharray="1 10" />
      </g>
      <ellipse cx="160" cy="252" rx="118" ry="26" fill="url(#grFloorLight)" />
      <ellipse cx="160" cy="252" rx="96" ry="20" fill="none" stroke="rgba(255,255,255,0.22)" />
      <ellipse cx="160" cy="252" rx="66" ry="13" fill="none" stroke="rgba(255,255,255,0.14)" />

      <g transform="translate(160 152) scale(1.26) translate(-160 -152)">
        {/* ── 팔 ── */}
        {mirror(
          <g>
            <circle cx="127" cy="120" r="9.5" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
            <path d="M124 128l-4 30" stroke={LINE} strokeWidth="16" strokeLinecap="round" />
            <path d="M124 128l-4 30" stroke="url(#grMetal)" strokeWidth="11.5" strokeLinecap="round" />
            <circle cx="119" cy="160" r="7" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
            <path d="M118 166l-2 20" stroke={LINE} strokeWidth="13" strokeLinecap="round" />
            <path d="M118 166l-2 20" stroke="url(#grMetalDark)" strokeWidth="9" strokeLinecap="round" />
            <path d="M112 172h9M112 180h8" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
            {arm === "blaster" ? (
              <g>
                <rect x="104" y="184" width="24" height="13" rx="4" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.2" />
                <rect x="100" y="187" width="8" height="7" rx="3" fill={glow} opacity="0.9" />
                <circle cx="100" cy="190.5" r="6" fill={glowSoft} filter="url(#grSoft)" />
              </g>
            ) : arm === "shield" ? (
              <g>
                <circle cx="113" cy="196" r="18" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.3" />
                <circle cx="113" cy="196" r="12" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" />
                <circle cx="113" cy="196" r="5" fill="url(#grCore)" />
              </g>
            ) : arm === "claw" ? (
              <g stroke={LINE} strokeWidth="3" fill="none" strokeLinecap="round">
                <path d="M115 188l-12 8M115 188l-8 14M115 188l-14 2" />
                <path d="M115 188l-12 8M115 188l-8 14M115 188l-14 2" transform="translate(0 0)" stroke="url(#grTrim)" strokeWidth="2" />
              </g>
            ) : arm === "lift" ? (
              <g>
                <rect x="99" y="188" width="30" height="7" rx="3" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.2" />
                <path d="M104 195v10M124 195v10" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
                <path d="M104 195v10M124 195v10" stroke="url(#grTrim)" strokeWidth="2" strokeLinecap="round" />
              </g>
            ) : arm === "tool" ? (
              <g>
                <circle cx="115" cy="188" r="6" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
                <path d="M115 193v12" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
                <path d="M115 193v12" stroke="url(#grTrim)" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="115" cy="206" r="3" fill={glow} />
              </g>
            ) : (
              <g>
                <path d="M106 188h18v10h-18z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.2" />
                <path d="M107 197v9M111 197v11M115 197v8M119 197v10" stroke="url(#grTrim)" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M105 191l-5 5" stroke="url(#grTrim)" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            )}
          </g>,
        )}

        {/* ── 다리 · 이동장치 (몸 뒤) ── */}
        {leg === "wheel" ? (
          <>
            {mirror(
              <g>
                <path d="M150 184v14" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
                <circle cx="138" cy="216" r="26" fill="url(#grTire)" stroke={LINE} strokeWidth="1.4" />
                <circle cx="138" cy="216" r="17" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.2" />
                <circle cx="138" cy="216" r="6" fill="url(#grJoint)" stroke={LINE} strokeWidth="1" />
                <g stroke="rgba(255,255,255,0.16)" strokeWidth="2">
                  <path d="M116 210l4-6M114 220l5-4M120 230l3-6M160 210l-4-6M162 220l-5-4M156 230l-3-6" />
                </g>
              </g>,
            )}
          </>
        ) : leg === "track" ? (
          mirror(
            <g>
              <rect x="110" y="192" width="46" height="54" rx="24" fill="url(#grTire)" stroke={LINE} strokeWidth="1.4" />
              <rect x="118" y="200" width="30" height="38" rx="15" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.2" />
              <circle cx="127" cy="210" r="5" fill="url(#grJoint)" />
              <circle cx="141" cy="210" r="5" fill="url(#grJoint)" />
              <circle cx="127" cy="228" r="5" fill="url(#grJoint)" />
              <circle cx="141" cy="228" r="5" fill="url(#grJoint)" />
              <path d="M114 200v38M152 200v38" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
            </g>,
          )
        ) : leg === "quad" ? (
          mirror(
            <g>
              <path d="M150 186l-24 22-6 30" fill="none" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
              <path d="M150 186l-24 22-6 30" fill="none" stroke="url(#grMetal)" strokeWidth="8" strokeLinecap="round" />
              <circle cx="126" cy="208" r="6" fill="url(#grJoint)" stroke={LINE} strokeWidth="1" />
              <ellipse cx="120" cy="240" rx="9" ry="4" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1" />
              <path d="M144 186l-6 24 8 26" fill="none" stroke={LINE} strokeWidth="10" strokeLinecap="round" />
              <path d="M144 186l-6 24 8 26" fill="none" stroke="url(#grMetalDark)" strokeWidth="7" strokeLinecap="round" />
              <circle cx="138" cy="210" r="5" fill="url(#grJoint)" stroke={LINE} strokeWidth="1" />
              <ellipse cx="147" cy="238" rx="8" ry="4" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1" />
            </g>,
          )
        ) : leg === "hover" ? (
          <>
            <path d="M138 184h44l-7 20h-30z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.3" />
            <path d="M132 204h56l-6 10h-44z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.3" />
            {mirror(
              <g>
                <ellipse cx="126" cy="214" rx="13" ry="5" fill="#0c2b45" stroke={LINE} strokeWidth="1" />
                <ellipse cx="126" cy="222" rx="16" ry="7" fill={glowSoft} filter="url(#grSoft)" />
                <ellipse cx="126" cy="220" rx="9" ry="4" fill={glow} opacity="0.85" />
              </g>,
            )}
          </>
        ) : leg === "spring" ? (
          mirror(
            <g>
              <circle cx="146" cy="188" r="8" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
              <path
                d="M146 196l-8 8h14l-8 8h14l-8 8h14l-8 8"
                fill="none"
                stroke="url(#grTrim)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <ellipse cx="146" cy="240" rx="15" ry="6" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.2" />
              <ellipse cx="146" cy="236" rx="9" ry="4" fill="url(#grMetal)" stroke={LINE} strokeWidth="0.8" />
            </g>,
          )
        ) : (
          mirror(
            <g>
              <circle cx="148" cy="184" r="8.5" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
              <path d="M148 190l-4 30" stroke={LINE} strokeWidth="15" strokeLinecap="round" />
              <path d="M148 190l-4 30" stroke="url(#grMetal)" strokeWidth="11" strokeLinecap="round" />
              <circle cx="143" cy="219" r="7" fill="url(#grJoint)" stroke={LINE} strokeWidth="1.2" />
              <path d="M143 223l-2 18" stroke={LINE} strokeWidth="12" strokeLinecap="round" />
              <path d="M143 223l-2 18" stroke="url(#grMetalDark)" strokeWidth="8.5" strokeLinecap="round" />
              <path d="M133 244h20l4 6h-28z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.2" />
              <path d="M136 244h14" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" />
            </g>,
          )
        )}

        {/* ── 골반 ── */}
        <path d="M143 170h34l-3 16h-28z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.3" />
        <path d="M147 176h26" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" />

        {/* ── 몸통 ── */}
        {body === "tank" ? (
          <g>
            <path d="M130 110h60l-6 62h-48z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M124 116h12v30h-12zM184 116h12v30h-12z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.2" />
            <path d="M139 120h42l-2 44h-38z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1" />
            <path d="M139 130h42M139 140h42M139 150h42" stroke="rgba(255,255,255,0.22)" strokeWidth="1.1" />
            <circle cx="160" cy="146" r="11" fill="url(#grCore)" />
            <circle cx="160" cy="146" r="14" fill="none" stroke={glow} strokeOpacity="0.55" strokeWidth="1.2" />
          </g>
        ) : body === "reactor" ? (
          <g>
            <path d="M141 110h38l-4 62h-30z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M136 116l-8 8 4 16 8-4zM184 116l8 8-4 16-8-4z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.1" />
            <circle cx="160" cy="142" r="17" fill="#0b2237" stroke={LINE} strokeWidth="1.2" />
            <circle cx="160" cy="142" r="17" fill="none" stroke={glow} strokeOpacity="0.5" strokeWidth="1.2" />
            <circle cx="160" cy="142" r="11" fill="url(#grCore)" />
            <circle cx="160" cy="142" r="17" fill="none" stroke={glow} strokeWidth="2.4" filter="url(#grSoft)" opacity="0.65" />
            <path d="M160 120v6M160 158v6M138 142h6M176 142h6" stroke={glow} strokeWidth="1.6" opacity="0.75" />
          </g>
        ) : body === "armor" ? (
          <g>
            <path d="M160 104l34 16v34l-34 22-34-22v-34z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M160 104v72M126 120l68 34M194 120l-68 34" stroke="rgba(255,255,255,0.26)" strokeWidth="1.1" />
            <path d="M140 116l20-8 20 8-6 12h-28z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1" />
            <circle cx="160" cy="142" r="9" fill="url(#grCore)" />
          </g>
        ) : body === "capsule" ? (
          <g>
            <ellipse cx="160" cy="142" rx="30" ry="35" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M132 132h56M134 148h52" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" />
            <ellipse cx="149" cy="122" rx="10" ry="6" fill="rgba(255,255,255,0.45)" transform="rotate(-20 149 122)" />
            <circle cx="160" cy="152" r="8" fill="url(#grCore)" />
            <path d="M138 168h44" stroke={LINE} strokeWidth="1.2" opacity="0.6" />
          </g>
        ) : body === "round" ? (
          <g>
            <path d="M160 108c22 0 32 15 32 32s-12 36-32 36-32-18-32-36 10-32 32-32z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M160 108v68" stroke="rgba(0,0,0,0.16)" strokeWidth="1.2" />
            <ellipse cx="145" cy="122" rx="9" ry="5" fill="rgba(255,255,255,0.4)" transform="rotate(-24 145 122)" />
            <circle cx="160" cy="146" r="13" fill="#0b2237" stroke={LINE} strokeWidth="1.2" />
            <circle cx="160" cy="146" r="8" fill="url(#grCore)" />
            <path d="M136 162h48" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
          </g>
        ) : (
          <g>
            <path d="M140 110h40l-5 62h-30z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.4" />
            <path d="M134 114l-10 8 3 16 9-4zM186 114l10 8-3 16-9-4z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.1" />
            <path d="M149 120h22l-2 22h-18z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1" />
            <path d="M160 126l7 8-7 9-7-9z" fill="url(#grCore)" />
            <path d="M145 152h30M146 158h28" stroke="rgba(255,255,255,0.24)" strokeWidth="1.1" />
          </g>
        )}

        {/* ── 목 ── */}
        <path d="M152 94h16v14h-16z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.2" />
        <path d="M153 98h14M153 103h14" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />

        {/* ── 머리 ── */}
        <g>
          {head === "pet" ? (
            <>
              <path d="M137 66l-7-20 17 7zM183 66l7-20-17 7z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.3" />
              <path d="M138 62l-3-10 9 4zM182 62l3-10-9 4z" fill={glow} opacity="0.45" />
              <circle cx="160" cy="80" r="26" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <ellipse cx="149" cy="68" rx="9" ry="5" fill="rgba(255,255,255,0.4)" transform="rotate(-25 149 68)" />
              <circle cx="150" cy="78" r="5.6" fill="url(#grVisor)" />
              <circle cx="170" cy="78" r="5.6" fill="url(#grVisor)" />
              <circle cx="151.5" cy="76.5" r="2" fill={glow} />
              <circle cx="171.5" cy="76.5" r="2" fill={glow} />
              <path d="M152 92q8 7 16 0" fill="none" stroke={LINE} strokeWidth="2" strokeLinecap="round" />
              <path d="M160 54v-9" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="160" cy="42" r="3.4" fill={glow} />
            </>
          ) : head === "antenna" ? (
            <>
              <path d="M138 94V80q0-22 22-22t22 22v14z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <path d="M150 60V40M170 60V40" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M150 60V42M170 60V42" stroke="url(#grTrim)" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="150" cy="38" r="4.5" fill={glow} />
              <circle cx="150" cy="38" r="9" fill={glowSoft} filter="url(#grSoft)" />
              <circle cx="170" cy="38" r="4.5" fill={glow} />
              <circle cx="170" cy="38" r="9" fill={glowSoft} filter="url(#grSoft)" />
              <ellipse cx="149" cy="74" rx="8" ry="4.5" fill="rgba(255,255,255,0.38)" transform="rotate(-20 149 74)" />
              <circle cx="160" cy="82" r="10" fill="url(#grVisor)" stroke={LINE} strokeWidth="1.2" />
              <circle cx="160" cy="82" r="5" fill="url(#grCore)" />
              <path d="M147 92h26" stroke={LINE} strokeWidth="1.2" opacity="0.5" />
            </>
          ) : head === "goggle" ? (
            <>
              <rect x="133" y="58" width="54" height="40" rx="13" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <rect x="138" y="70" width="44" height="17" rx="7" fill="url(#grVisor)" stroke={LINE} strokeWidth="1.2" />
              <path d="M141 78h38" stroke={glow} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M141 78h38" stroke={glow} strokeWidth="6" opacity="0.35" filter="url(#grSoft)" />
              <path d="M133 68l-9 5v9l9 3zM187 68l9 5v9l-9 3z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.1" />
              <ellipse cx="148" cy="64" rx="9" ry="4" fill="rgba(255,255,255,0.4)" transform="rotate(-12 148 64)" />
            </>
          ) : head === "crown" ? (
            <>
              <path d="M136 96V80q0-22 24-22t24 22v16z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <path d="M135 62l5-20 9 11 11-17 11 17 9-11 5 20z" fill="url(#grCrown)" stroke={LINE} strokeWidth="1.2" />
              <circle cx="140" cy="60" r="2.4" fill="#fff7dd" />
              <circle cx="160" cy="52" r="2.6" fill="#fff7dd" />
              <circle cx="180" cy="60" r="2.4" fill="#fff7dd" />
              <rect x="143" y="82" width="34" height="11" rx="5" fill="url(#grVisor)" stroke={LINE} strokeWidth="1" />
              <path d="M147 87.5h26" stroke={glow} strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="148" cy="72" rx="8" ry="4" fill="rgba(255,255,255,0.36)" transform="rotate(-16 148 72)" />
            </>
          ) : head === "commander" ? (
            <>
              <path d="M136 96V80l10-18h28l10 18v16z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <path d="M160 50l5 16h-10z" fill="url(#grMetalDark)" stroke={LINE} strokeWidth="1.1" />
              <path d="M144 74l16 12 16-12" fill="none" stroke="url(#grVisor)" strokeWidth="9" />
              <path d="M145 74l15 11 15-11" fill="none" stroke={glow} strokeWidth="1.8" opacity="0.9" />
              <path d="M148 92h24" stroke={LINE} strokeWidth="1.4" opacity="0.6" />
              <path d="M136 80h-6M184 80h6" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M136 96V80q0-24 24-24t24 24v16z" fill="url(#grMetal)" stroke={LINE} strokeWidth="1.5" />
              <path d="M136 96q24 8 48 0" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1.2" />
              <rect x="142" y="72" width="36" height="15" rx="7" fill="url(#grVisor)" stroke={LINE} strokeWidth="1.2" />
              <circle cx="152" cy="79.5" r="3" fill={glow} />
              <circle cx="168" cy="79.5" r="3" fill={glow} />
              <circle cx="152" cy="79.5" r="7" fill={glowSoft} filter="url(#grSoft)" />
              <circle cx="168" cy="79.5" r="7" fill={glowSoft} filter="url(#grSoft)" />
              <ellipse cx="148" cy="66" rx="10" ry="4.4" fill="rgba(255,255,255,0.4)" transform="rotate(-16 148 66)" />
              <path d="M144 92h32" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
            </>
          )}
        </g>
      </g>

      {/* 무대 앞쪽 하이라이트 */}
      <ellipse cx="160" cy="256" rx="54" ry="8" fill="rgba(10, 40, 70, 0.22)" />
    </svg>
  );
}
