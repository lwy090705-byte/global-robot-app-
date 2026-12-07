"use client";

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

/**
 * 부위별 조립 미리보기 — 머리·몸통·팔·다리·컬러를 고를 때마다
 * 로봇 그림의 해당 부위 모양과 색이 그 자리에서 바뀐다.
 */
export default function RobotBlueprint({ parts, accent }: Props) {
  const head = parts.head;
  const body = parts.body;
  const arm = partOf("arm", parts.arm).id;
  const leg = partOf("leg", parts.leg).id;

  const main = accent;
  const light = shade(accent, 0.3);
  const dark = shade(accent, -0.42);
  const outline = "rgba(9, 38, 66, 0.85)";
  const glow = `${accent}55`;

  return (
    <svg
      className="bldArt"
      viewBox="0 0 320 300"
      role="img"
      aria-label="내 로봇 미리보기"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="bldGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.7" />
        </pattern>
        <radialGradient id="bldGlow" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bldFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="300" fill="url(#bldGrid)" />
      <rect x="0" y="0" width="320" height="300" fill="url(#bldGlow)" />
      <ellipse cx="160" cy="256" rx="96" ry="16" fill="url(#bldFloor)" />

      <g transform="translate(160 152) scale(1.2) translate(-160 -152)">
      {/* ── 다리·이동 ── */}
      <g stroke={outline} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        {leg === "wheel" ? (
          <>
            <path d="M146 176v14M174 176v14" stroke={dark} strokeWidth="4" />
            <circle cx="134" cy="216" r="22" fill={main} />
            <circle cx="186" cy="216" r="22" fill={light} />
            <circle cx="134" cy="216" r="8" fill={dark} />
            <circle cx="186" cy="216" r="8" fill={dark} />
          </>
        ) : leg === "track" ? (
          <>
            <rect x="108" y="192" width="40" height="52" rx="18" fill={dark} />
            <rect x="172" y="192" width="40" height="52" rx="18" fill={dark} />
            <rect x="114" y="200" width="28" height="36" rx="12" fill={main} />
            <rect x="178" y="200" width="28" height="36" rx="12" fill={main} />
            <circle cx="128" cy="212" r="5" fill={light} stroke="none" />
            <circle cx="192" cy="212" r="5" fill={light} stroke="none" />
            <circle cx="128" cy="228" r="5" fill={light} stroke="none" />
            <circle cx="192" cy="228" r="5" fill={light} stroke="none" />
          </>
        ) : leg === "quad" ? (
          <>
            <path d="M144 172l-22 26 10 34" fill="none" stroke={main} strokeWidth="7" />
            <path d="M176 172l22 26-10 34" fill="none" stroke={main} strokeWidth="7" />
            <path d="M154 174l-8 24 6 34" fill="none" stroke={light} strokeWidth="6" />
            <path d="M166 174l8 24-6 34" fill="none" stroke={light} strokeWidth="6" />
            <path d="M126 230h12M182 230h12M150 232h10M160 232h10" stroke={dark} strokeWidth="5" />
          </>
        ) : leg === "hover" ? (
          <>
            <path d="M140 176h40l-8 22h-24z" fill={main} />
            <path d="M144 198l-6 14h44l-6-14z" fill={dark} />
            <ellipse cx="160" cy="220" rx="34" ry="10" fill={glow} stroke="none" />
            <ellipse cx="160" cy="216" rx="18" ry="6" fill={light} stroke="none" />
            <path d="M120 210l-8 12M200 210l8 12" stroke={light} strokeWidth="2" opacity="0.8" />
          </>
        ) : leg === "spring" ? (
          <>
            <path d="M148 176l-4 12h12l-4 12h12l-4 12h12" fill="none" stroke={main} strokeWidth="4" />
            <path d="M172 176l4 12h-12l4 12h-12l4 12h-12" fill="none" stroke={light} strokeWidth="4" opacity="0.55" />
            <ellipse cx="146" cy="232" rx="16" ry="6" fill={dark} />
            <ellipse cx="174" cy="232" rx="16" ry="6" fill={dark} />
          </>
        ) : (
          <>
            <path d="M148 176l-3 34 2 20M172 176l3 34-2 20" fill="none" stroke={main} strokeWidth="8" />
            <circle cx="146" cy="196" r="3" fill={dark} stroke="none" />
            <circle cx="174" cy="196" r="3" fill={dark} stroke="none" />
            <path d="M132 236h20M168 236h20" stroke={dark} strokeWidth="7" />
          </>
        )}
      </g>

      {/* ── 팔 ── */}
      <g stroke={outline} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        {arm === "blaster" ? (
          <>
            <path d="M128 126l-10 30" fill="none" stroke={main} strokeWidth="9" />
            <path d="M192 126l10 30" fill="none" stroke={main} strokeWidth="9" />
            <rect x="106" y="152" width="22" height="12" rx="3" fill={dark} />
            <rect x="192" y="152" width="22" height="12" rx="3" fill={dark} />
            <circle cx="106" cy="158" r="4" fill={light} stroke="none" />
            <circle cx="214" cy="158" r="4" fill={light} stroke="none" />
            <path d="M118 148v10M202 148v10" stroke={light} strokeWidth="1.6" />
          </>
        ) : arm === "shield" ? (
          <>
            <path d="M128 126l-10 30" fill="none" stroke={main} strokeWidth="9" />
            <path d="M192 126l10 30" fill="none" stroke={main} strokeWidth="9" />
            <circle cx="114" cy="172" r="16" fill={main} />
            <circle cx="114" cy="172" r="8" fill={light} />
            <circle cx="206" cy="172" r="16" fill={main} />
            <circle cx="206" cy="172" r="8" fill={light} />
          </>
        ) : arm === "claw" ? (
          <>
            <path d="M128 126l-12 30 4 20" fill="none" stroke={main} strokeWidth="9" />
            <path d="M192 126l12 30-4 20" fill="none" stroke={main} strokeWidth="9" />
            <path d="M120 176l-8 10M120 176l0 12M120 176l8 10" stroke={dark} strokeWidth="3" />
            <path d="M200 176l-8 10M200 176l0 12M200 176l8 10" stroke={dark} strokeWidth="3" />
          </>
        ) : arm === "lift" ? (
          <>
            <path d="M128 126l-14 26 4 22" fill="none" stroke={main} strokeWidth="13" />
            <path d="M192 126l14 26-4 22" fill="none" stroke={main} strokeWidth="13" />
            <rect x="98" y="172" width="26" height="9" rx="3" fill={dark} />
            <rect x="196" y="172" width="26" height="9" rx="3" fill={dark} />
            <path d="M108 181v8M212 181v8" stroke={light} strokeWidth="2" />
          </>
        ) : arm === "tool" ? (
          <>
            <path d="M128 126l-12 30 2 16" fill="none" stroke={main} strokeWidth="7" />
            <path d="M192 126l12 30-2 16" fill="none" stroke={main} strokeWidth="7" />
            <circle cx="118" cy="174" r="6" fill={dark} />
            <circle cx="202" cy="174" r="6" fill={dark} />
            <path d="M115 180l-3 12M121 180l3 12" stroke={light} strokeWidth="2" />
            <path d="M199 180l-3 12M205 180l3 12" stroke={light} strokeWidth="2" />
          </>
        ) : (
          <>
            <path d="M128 126l-12 30 4 18" fill="none" stroke={main} strokeWidth="8" />
            <path d="M192 126l12 30-4 18" fill="none" stroke={main} strokeWidth="8" />
            <circle cx="120" cy="180" r="9" fill={main} />
            <circle cx="200" cy="180" r="9" fill={main} />
            <path
              d="M113 184l-3 9M118 186l-1 9M124 186l1 8M128 184l3 7"
              stroke={dark}
              strokeWidth="2.4"
            />
            <path
              d="M207 184l3 9M202 186l1 9M196 186l-1 8M192 184l-3 7"
              stroke={dark}
              strokeWidth="2.4"
            />
          </>
        )}
      </g>

      {/* ── 몸통 ── */}
      <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
        {body === "tank" ? (
          <>
            <path d="M128 112h64l-5 64h-54z" fill={main} />
            <path d="M124 118h14v26h-14zM182 118h14v26h-14z" fill={dark} />
            <path d="M134 130h52M134 146h52M134 160h52" stroke={dark} strokeWidth="2" opacity="0.5" />
            <circle cx="160" cy="140" r="10" fill={light} />
          </>
        ) : body === "reactor" ? (
          <>
            <path d="M142 112h36l-3 64h-30z" fill={main} />
            <circle cx="160" cy="144" r="15" fill="rgba(255,255,255,0.35)" />
            <circle cx="160" cy="144" r="15" fill="none" stroke={light} strokeWidth="2" />
            <circle cx="160" cy="144" r="7" fill={light} />
            <path d="M160 120v8M160 160v8M138 144h8M174 144h8" stroke={light} strokeWidth="2" />
          </>
        ) : body === "armor" ? (
          <>
            <path d="M160 106l32 14v32l-32 24-32-24v-32z" fill={main} />
            <path d="M160 106v70M128 120l64 32M192 120l-64 32" stroke={dark} strokeWidth="1.6" opacity="0.45" />
            <circle cx="160" cy="140" r="8" fill={light} />
          </>
        ) : body === "capsule" ? (
          <>
            <ellipse cx="160" cy="144" rx="30" ry="36" fill={main} />
            <path d="M132 136h56" stroke={dark} strokeWidth="2" opacity="0.5" />
            <path d="M136 154h48" stroke={dark} strokeWidth="2" opacity="0.5" />
            <ellipse cx="160" cy="128" rx="14" ry="8" fill={light} opacity="0.7" />
          </>
        ) : body === "round" ? (
          <>
            <path d="M160 110c21 0 31 14 31 31s-11 37-31 37-31-20-31-37 10-31 31-31z" fill={main} />
            <path d="M160 110v68" stroke={dark} strokeWidth="1.6" opacity="0.35" />
            <circle cx="160" cy="146" r="11" fill={light} />
            <circle cx="160" cy="146" r="5" fill={dark} opacity="0.6" />
          </>
        ) : (
          <>
            <path d="M142 112h36l-4 64h-28z" fill={main} />
            <path d="M138 116l-12 8 4 14 10-4zM182 116l12 8-4 14-10-4z" fill={dark} />
            <path d="M150 124h20M150 132h20" stroke={dark} strokeWidth="1.8" opacity="0.45" />
            <path d="M160 138l9 8-9 10-9-10z" fill={light} />
          </>
        )}
      </g>

      {/* 어깨 */}
      <g>
        <circle cx="126" cy="122" r="7" fill={dark} stroke={outline} strokeWidth="1.4" />
        <circle cx="194" cy="122" r="7" fill={dark} stroke={outline} strokeWidth="1.4" />
      </g>

      {/* ── 머리 ── */}
      <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        {head === "pet" ? (
          <>
            <path d="M138 74l-6-16 14 6zM182 74l6-16-14 6z" fill={main} />
            <circle cx="160" cy="82" r="26" fill={main} />
            <circle cx="150" cy="78" r="4" fill={dark} stroke="none" />
            <circle cx="170" cy="78" r="4" fill={dark} stroke="none" />
            <path d="M152 90q8 7 16 0" fill="none" stroke={dark} strokeWidth="2.2" />
            <circle cx="160" cy="70" r="3" fill={light} stroke="none" />
          </>
        ) : head === "antenna" ? (
          <>
            <path d="M138 100V82q0-20 22-20t22 20v18z" fill={main} />
            <path d="M150 62V46M170 62V46" stroke={dark} strokeWidth="2" />
            <circle cx="150" cy="42" r="5" fill={light} />
            <circle cx="170" cy="42" r="5" fill={light} />
            <circle cx="160" cy="84" r="9" fill="rgba(10,40,70,0.72)" stroke={light} strokeWidth="1.6" />
            <circle cx="160" cy="84" r="4" fill={light} stroke="none" />
          </>
        ) : head === "goggle" ? (
          <>
            <rect x="134" y="60" width="52" height="40" rx="12" fill={main} />
            <rect x="140" y="72" width="40" height="16" rx="6" fill="rgba(10,40,70,0.8)" stroke={light} strokeWidth="1.4" />
            <path d="M144 80h32" stroke={light} strokeWidth="2" />
            <path d="M134 70l-8 4v8l8 2M186 70l8 4v8l-8 2" fill={dark} />
          </>
        ) : head === "crown" ? (
          <>
            <path d="M136 100V84q0-20 24-20t24 20v16z" fill={main} />
            <path d="M136 64l6-18 8 10 10-16 10 16 8-10 6 18z" fill={light} />
            <path d="M146 88h28" stroke="rgba(10,40,70,0.75)" strokeWidth="7" />
            <circle cx="154" cy="88" r="2.4" fill={light} stroke="none" />
            <circle cx="166" cy="88" r="2.4" fill={light} stroke="none" />
          </>
        ) : head === "commander" ? (
          <>
            <path d="M136 100V82l10-16h28l10 16v18z" fill={main} />
            <path d="M160 52l4 14h-8z" fill={light} />
            <path d="M142 80l18 10 18-10" fill="none" stroke="rgba(10,40,70,0.8)" strokeWidth="6" />
            <path d="M146 92h28" stroke={dark} strokeWidth="2" />
          </>
        ) : (
          <>
            <path d="M136 100V84q0-22 24-22t24 22v16z" fill={main} />
            <rect x="143" y="76" width="34" height="13" rx="6" fill="rgba(10,40,70,0.8)" stroke={light} strokeWidth="1.2" />
            <circle cx="152" cy="82.5" r="2.6" fill={light} stroke="none" />
            <circle cx="168" cy="82.5" r="2.6" fill={light} stroke="none" />
            <path d="M160 62v-6" stroke={light} strokeWidth="2" />
          </>
        )}
        {/* 목 */}
        <path d="M153 100h14v12h-14z" fill={dark} />
      </g>

      {/* 바닥 그림자 */}
      <ellipse cx="160" cy="250" rx="72" ry="9" fill="rgba(6, 32, 60, 0.18)" />
      </g>
    </svg>
  );
}
