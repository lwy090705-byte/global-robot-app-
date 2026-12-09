import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Robot · 전세계 로봇",
  description:
    "26종 로봇의 공식 스펙·가격을 한눈에. 제조사 공식 가격과 견적·목표가를 구분해 보여 주고, 현재 Pi 시세로 환산가를 참고 표시합니다.",
  applicationName: "Global Robot",
  keywords: ["robot", "로봇", "humanoid", "휴머노이드", "Pi Network", "Global Robot"],
  openGraph: {
    title: "Global Robot · 전세계 로봇",
    description: "세계 최고의 로봇 26종을 스펙·가격으로 비교하세요.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#eaf6ff",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

const PI_SDK_SRC = "https://sdk.minepi.com/pi-sdk.js";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* Pi SDK — App Studio 인증(Pi.init / Pi.authenticate)에 필요. PiProvider가 로드를 기다린다. */}
        <script id="pi-sdk" src={PI_SDK_SRC} async />
      </head>
      <body>{children}</body>
    </html>
  );
}
