"use client";

import type { Parts } from "@/lib/builder";

type Props = {
  parts: Parts;
  /** 외장재 강조색 */
  accent: string;
};

/**
 * 홀로그램 도면 — 선택한 헤드·팔·하체·외장에 따라 실루엣이 바뀐다.
 * 장식용 도면이라 수치는 넣지 않고, 실제 수치는 아래 공학 스펙 카드가 맡는다.
 */
export default function RobotBlueprint({ parts, accent }: Props) {
  const head = parts.head;
  const arm = parts.arm;
  const mob = parts.mobility;

  const frame = "rgba(120, 225, 255, 0.55)";
  const faint = "rgba(120, 225, 255, 0.22)";

  return (
    <svg
      className="bldArt"
      viewBox="0 0 320 300"
      role="img"
      aria-label="holographic blueprint"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="bldGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="rgba(90, 190, 255, 0.13)" strokeWidth="0.6" />
        </pattern>
        <radialGradient id="bldGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
          <stop offset="70%" stopColor={accent} stopOpacity="0.04" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bldScan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} stopOpacity="0.85" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="300" fill="url(#bldGrid)" opacity="0.85" />
      <rect x="0" y="0" width="320" height="300" fill="url(#bldGlow)" />

      {/* 도면 기준선 */}
      <circle cx="160" cy="160" r="112" fill="none" stroke={faint} strokeDasharray="3 7" />
      <circle cx="160" cy="160" r="86" fill="none" stroke={faint} strokeDasharray="1 9" />
      <path d="M160 24V44M160 276V296M14 160H34M286 160H306" stroke={faint} strokeWidth="1.2" />
      {[
        [16, 16, 1, 1],
        [304, 16, -1, 1],
        [16, 284, 1, -1],
        [304, 284, -1, -1],
      ].map(([x, y, dx, dy], i) => (
        <path
          key={i}
          d={`M${x} ${y + dy * 16}V${y}H${x + dx * 16}`}
          fill="none"
          stroke={frame}
          strokeWidth="1.4"
          opacity="0.75"
        />
      ))}

      <g
        className="bldRobot"
        fill="none"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 5px ${accent}66)` }}
      >
        {/* ── 머리 ── */}
        <path d="M141 110V88Q160 68 179 88V110Q160 122 141 110Z" />
        {head === "ai" ? (
          <>
            <path d="M147 98H173L169 107H151Z" fill={`${accent}33`} />
            <circle cx="154" cy="102" r="1.8" fill={accent} stroke="none" />
            <circle cx="166" cy="102" r="1.8" fill={accent} stroke="none" />
            <path d="M158 88h4" stroke={frame} />
          </>
        ) : head === "lidar" ? (
          <>
            <path d="M147 108V92a13 13 0 0 1 26 0v16" />
            <g>
              <path d="M151 84a10 10 0 0 1 18 0" stroke={frame} strokeWidth="1.1" opacity="0.8" />
              <path d="M148 78a14 14 0 0 1 24 0" stroke={frame} strokeWidth="1" opacity="0.55" />
              <path d="M145 72a19 19 0 0 1 30 0" stroke={frame} strokeWidth="0.9" opacity="0.35" />
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 160 92"
                to="360 160 92"
                dur="7s"
                repeatCount="indefinite"
              />
            </g>
            <circle cx="160" cy="98" r="2.4" fill={accent} stroke="none" />
          </>
        ) : (
          <>
            <rect x="146" y="86" width="28" height="20" rx="3" fill={`${accent}22`} />
            <path d="M150 96h4l2-4 2 8 2-4h4" stroke={frame} strokeWidth="1.2" />
            <path d="M146 112h28" stroke={frame} strokeWidth="1" opacity="0.6" />
          </>
        )}
        <path d="M155 118h10v8h-10z" stroke={frame} strokeWidth="1.2" />

        {/* ── 몸통 ── */}
        <path d="M134 128h52l-6 50h-40z" />
        <path d="M141 140h38M141 148h38" stroke={frame} strokeWidth="0.9" opacity="0.5" />
        <path d="M160 130v46" stroke={frame} strokeWidth="0.8" opacity="0.35" />
        <circle cx="160" cy="156" r="7.5" fill={`${accent}22`} />
        <circle cx="160" cy="156" r="3" fill={accent} stroke="none" />

        {/* ── 어깨 ── */}
        <circle cx="130" cy="134" r="5.5" fill="#03101f" />
        <circle cx="190" cy="134" r="5.5" fill="#03101f" />

        {/* ── 팔 ── */}
        {arm === "dual" ? (
          <>
            <path d="M126 138l-10 26 6 20M134 141l-8 24 6 18" />
            <path d="M194 138l10 26-6 20M186 141l8 24-6 18" />
            <rect x="112" y="180" width="12" height="8" rx="2" stroke={frame} strokeWidth="1.2" />
            <rect x="196" y="180" width="12" height="8" rx="2" stroke={frame} strokeWidth="1.2" />
            <circle cx="118" cy="192" r="2.4" fill={accent} stroke="none" />
            <circle cx="202" cy="192" r="2.4" fill={accent} stroke="none" />
          </>
        ) : arm === "tip" ? (
          <>
            <path d="M128 138l-10 26 7 17M192 138l10 26-7 17" />
            <circle cx="125" cy="184" r="4" stroke={frame} strokeWidth="1.2" />
            <circle cx="195" cy="184" r="4" stroke={frame} strokeWidth="1.2" />
            <circle cx="121" cy="190" r="1.6" fill={accent} stroke="none" />
            <circle cx="126" cy="192" r="1.4" fill={accent} stroke="none" />
            <circle cx="199" cy="190" r="1.6" fill={accent} stroke="none" />
            <circle cx="194" cy="192" r="1.4" fill={accent} stroke="none" />
          </>
        ) : (
          <>
            <path d="M128 138l-9 25 8 16M192 138l9 25-8 16" />
            <path d="M119 179l-6 8M123 181l-4 10M127 183l-1 11M131 184l2 10M135 184l4 8" stroke={frame} strokeWidth="1.1" />
            <path d="M201 179l6 8M197 181l4 10M193 183l1 11M189 184l-2 10M185 184l-4 8" stroke={frame} strokeWidth="1.1" />
          </>
        )}

        {/* ── 하체 ── */}
        {mob === "wheel" ? (
          <>
            <path d="M146 178v16M174 178v16" stroke={frame} strokeWidth="1.3" />
            <path d="M138 196h44" stroke={frame} strokeWidth="1.1" opacity="0.7" />
            <circle cx="138" cy="214" r="18" />
            <circle cx="182" cy="214" r="18" />
            <circle cx="138" cy="214" r="5.5" fill={`${accent}22`} />
            <circle cx="182" cy="214" r="5.5" fill={`${accent}22`} />
            <circle cx="160" cy="234" r="6" stroke={frame} strokeWidth="1" opacity="0.8" />
            <g stroke={frame} strokeWidth="0.9" opacity="0.7">
              <path d="M138 192v-4M138 236v4M116 214h-4M160 214h-4M126 202l-3-2M150 202l3-2M126 226l-3 2M150 226l3 2" />
              <path d="M182 192v-4M182 236v4M184 214h-4M204 214h4M170 202l-3-2M194 202l3-2M170 226l-3 2M194 226l3 2" />
            </g>
          </>
        ) : mob === "quad" ? (
          <>
            <path d="M144 178l-6 24 4 30M176 178l6 24-4 30" />
            <path d="M152 178l-2 22 2 32M168 178l2 22-2 32" stroke={frame} strokeWidth="1.2" opacity="0.65" />
            <path d="M132 232h12M176 232h12M144 232h10M166 232h10" stroke={frame} strokeWidth="1.2" opacity="0.8" />
            <circle cx="138" cy="202" r="2.6" fill={accent} stroke="none" />
            <circle cx="182" cy="202" r="2.6" fill={accent} stroke="none" />
          </>
        ) : (
          <>
            <path d="M146 178l-3 34 2 30M174 178l3 34-2 30" />
            <circle cx="143" cy="212" r="3.4" fill="#03101f" />
            <circle cx="177" cy="212" r="3.4" fill="#03101f" />
            <path d="M133 242h20M167 242h20" stroke={frame} strokeWidth="1.6" />
          </>
        )}
      </g>

      {/* ── 스캔 라인 ── */}
      <g className="bldScan">
        <rect x="24" y="0" width="272" height="1.4" fill="url(#bldScan)" />
      </g>

      {/* ── 도면 주기 ── */}
      <g stroke={faint} strokeWidth="0.8" fill="none">
        <path d="M236 72h30M236 72v-4M236 72v4M246 72v6" />
        <path d="M236 250h30M236 250v-4M236 250v4M246 250v-6" />
        <path d="M266 72v178" strokeDasharray="2 4" />
      </g>
      <text x="252" y="164" fill="rgba(160,215,255,0.6)" fontSize="7" letterSpacing="1.5">
        H
      </text>
      <text x="150" y="288" fill="rgba(160,215,255,0.45)" fontSize="6.5" letterSpacing="2">
        GR-BLUEPRINT
      </text>
      <text x="22" y="30" fill="rgba(160,215,255,0.5)" fontSize="6.5" letterSpacing="1.6">
        VISION · KINEMATICS · DRIVE
      </text>
    </svg>
  );
}
