type IconProps = { className?: string };

export function SearchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5 21 21" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6.5 4.6 9 10 3.4" />
    </svg>
  );
}

export function CompareIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4 3 8l4 4M3 8h13M17 20l4-4-4-4M21 16H8" />
    </svg>
  );
}

export function StarIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path d="M12 3.6 14.6 9l5.9.8-4.3 4.1 1 5.9-5.2-2.9-5.2 2.9 1-5.9L3.5 9.8 9.4 9Z" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z" />
    </svg>
  );
}

export function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 19V9M9.5 19V5M15 19v-6M20.5 19V8" />
    </svg>
  );
}

export function NewsIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5h12.5A2.5 2.5 0 0 1 19 8v11.5H6.5A2.5 2.5 0 0 1 4 17Z" />
      <path d="M19 9.5h1.5V17a2 2 0 0 1-2 2" />
      <path d="M7.2 9.2h6.4M7.2 12.4h6.4M7.2 15.6h4" />
    </svg>
  );
}

export function HeartIcon({ filled = false }: { filled?: boolean } = {}) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.3S3.8 15.6 3.8 9.7A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8.2 2.4c0 5.9-8.2 10.6-8.2 10.6Z" />
    </svg>
  );
}

export function RocketIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15.5c3.8-2 6-5.6 6-9.5-3.9 0-7.5 2.2-9.5 6" />
      <path d="M8.5 12 6 12.5 4 16l3.5.5.5 3.5 3.5-2 .5-2.5" />
      <circle cx="14.7" cy="9.3" r="1.4" />
      <path d="M8.5 15.5 5 19" />
    </svg>
  );
}

export function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v4.4h-4.4" />
    </svg>
  );
}

export function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6h16v12H4z" />
      <path d="m10 9 5 3-5 3z" />
    </svg>
  );
}

export function RulerIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 3.5 3.5 14.5a1.4 1.4 0 0 0 0 2l4 4a1.4 1.4 0 0 0 2 0l11-11a1.4 1.4 0 0 0 0-2l-4-4a1.4 1.4 0 0 0-2 0Z" />
      <path d="m8 10 2 2M10.5 7.5l2 2M13 5l2 2" />
    </svg>
  );
}

export function WeightIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="5.6" r="2.6" />
      <path d="M8.2 8.6h7.6l2.7 10.2a1.4 1.4 0 0 1-1.4 1.7H6.9a1.4 1.4 0 0 1-1.4-1.7Z" />
    </svg>
  );
}

export function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.5 2.5 5 13.5h5.2L9.6 21.5l8.9-11.4h-5.3Z" />
    </svg>
  );
}

export function BatteryIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="7.5" width="16" height="9" rx="2.4" />
      <path d="M21.5 10.6v2.8" />
      <path d="M5.6 10.5v3M9 10.5v3M12.4 10.5v3" />
    </svg>
  );
}

export function BoxIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 21 7.5v9L12 21 3 16.5v-9Z" />
      <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
    </svg>
  );
}

export function JointIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="6.5" r="2.6" />
      <circle cx="12" cy="17.5" r="2.6" />
      <path d="M12 9.1v5.8M8.2 4.6 4.6 8.2M4.6 8.2h4M15.8 4.6l3.6 3.6h-4M8.1 19.4 4.4 15.8h4M15.9 19.4l3.7-3.6h-4" />
    </svg>
  );
}

export function ChipIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </svg>
  );
}

export function CoinIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="6.6" rx="7.4" ry="3.4" />
      <path d="M4.6 6.6v4.2c0 1.9 3.3 3.4 7.4 3.4s7.4-1.5 7.4-3.4V6.6" />
      <path d="M4.6 10.8V15c0 1.9 3.3 3.4 7.4 3.4s7.4-1.5 7.4-3.4v-4.2" />
    </svg>
  );
}

export function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.4" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

export function GlobeMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <radialGradient id="grGlobeFill" cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#9ff3ff" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#2e9bff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#0b3a86" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id="grGlobeRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8f4ff" />
          <stop offset="100%" stopColor="#2f7bff" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="14.5" fill="url(#grGlobeFill)" />
      <g fill="none" stroke="#bff3ff" strokeWidth="0.9" opacity="0.75">
        <ellipse cx="24" cy="24" rx="14.5" ry="6" />
        <ellipse cx="24" cy="24" rx="14.5" ry="11" />
        <ellipse cx="24" cy="24" rx="6" ry="14.5" />
        <ellipse cx="24" cy="24" rx="11" ry="14.5" />
        <ellipse cx="24" cy="24" rx="14.5" ry="14.5" />
      </g>
      <ellipse
        cx="24"
        cy="24"
        rx="19.5"
        ry="5.2"
        fill="none"
        stroke="url(#grGlobeRing)"
        strokeWidth="1.5"
        opacity="0.9"
        transform="rotate(-18 24 24)"
      />
      <circle cx="38.5" cy="12" r="1.9" fill="#b6f7ff" />
      <circle cx="9" cy="33" r="1.4" fill="#7cf0ff" opacity="0.9" />
    </svg>
  );
}
