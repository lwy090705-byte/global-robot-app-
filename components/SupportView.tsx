"use client";

import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import PiStore from "./PiStore";

/** 후원 탭 — Pi 스토어(후원 1π · 맞춤 리포트 0.5π · 프리미엄 패스 2π)를 단독으로 보여 준다. */
export default function SupportView({ lang }: { lang: Locale }) {
  const copy = t(lang);

  return (
    <div className="supportWrap">
      <section className="panel slim">
        <h2>{copy.supportTitle}</h2>
        <p className="lead">{copy.supportLead}</p>
      </section>
      <PiStore lang={lang} />
    </div>
  );
}
