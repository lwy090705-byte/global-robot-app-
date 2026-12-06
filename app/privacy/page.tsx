import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "개인정보처리방침 · Privacy Policy | Global Robot",
  description:
    "Global Robot Hub 개인정보처리방침 — 기기 저장 정보, Pi 로그인·결제 검증, 쿠키, 제3자 서비스와 이용자 권리 안내.",
};

export default function PrivacyPage() {
  return <LegalPage kind="privacy" />;
}
