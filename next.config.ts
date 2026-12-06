import type { NextConfig } from "next";

/**
 * Pi App Studio / PiNet은 앱을 iframe 안에서 연다.
 * - X-Frame-Options는 보내지 않는다 (frame-ancestors로만 허용 범위를 제한).
 * - Pi SDK는 sdk.minepi.com에서 받고, Pi 인증 통신은 socialchain.app / api.minepi.com을 쓴다.
 * - 와일드카드 "*" 소스는 쓰지 않는다.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://sdk.minepi.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://socialchain.app https://api.minepi.com",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
  // PiNet·Pi Browser(iframe)와 App Studio 미리보기에서만 프레임 허용. 와일드카드 "*" 호스트는 쓰지 않는다.
  "frame-ancestors 'self' https://*.pinet.com https://*.minepi.com https://*.piappengine.com",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 로컬 검증용 빌드 산출물 위치를 바꿀 때만 GR_DIST 를 쓴다 (배포는 기본값 .next).
  distDir: process.env.GR_DIST || ".next",
  poweredByHeader: false,
  images: {
    // 프로토타입에서 내려온 600×400 JPEG를 그대로 서빙한다.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
