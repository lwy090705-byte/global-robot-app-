"use client";

import Link from "next/link";
import { rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";

/** 앱 하단 푸터 — 약관·개인정보 링크와 고지 문구. */
export default function SiteFooter({ lang }: { lang: Locale }) {
  const copy = rc(lang);
  return (
    <footer className="siteFoot">
      <nav className="siteFootLinks" aria-label="Legal">
        <Link href={`/terms?lang=${lang}`}>{copy.ftTerms}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/privacy?lang=${lang}`}>{copy.ftPrivacy}</Link>
      </nav>
      <p className="siteFootNote">{copy.ftNote}</p>
      <p className="siteFootNote">{copy.ftPi}</p>
      <p className="siteFootNote dim">{copy.ftData}</p>
      <p className="siteFootRights">{copy.ftRights}</p>
    </footer>
  );
}
