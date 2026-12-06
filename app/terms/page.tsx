import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "이용약관 · Terms of Service | Global Robot",
  description:
    "Global Robot Hub 이용약관 — 서비스 소개, Pi 로그인·결제, 메카 등급·포인트, 제휴 링크와 정보 정확성 안내.",
};

export default function TermsPage() {
  return <LegalPage kind="terms" />;
}
