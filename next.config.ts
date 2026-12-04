import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // 프로토타입에서 내려온 600×400 JPEG를 그대로 서빙한다.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
