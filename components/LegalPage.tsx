"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_URL, PRIVACY, TERMS, type LegalLang } from "@/lib/legal";

type Props = { kind: "terms" | "privacy" };

/** 이용약관·개인정보처리방침 화면. 한국어/English 두 벌을 제공하고, 그 밖의 언어는 영문본을 쓴다. */
export default function LegalPage({ kind }: Props) {
  const [lang, setLang] = useState<LegalLang>("ko");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("gr_lang");
      if (stored === "ko") {
        setLang("ko");
        return;
      }
      const browser = (navigator.languages?.[0] || navigator.language || "").slice(0, 2).toLowerCase();
      setLang(browser === "ko" ? "ko" : "en");
    } catch {
      setLang("en");
    }
  }, []);

  const doc = (kind === "terms" ? TERMS : PRIVACY)[lang];
  const other = lang === "ko" ? "en" : "ko";
  const otherLabel = other === "ko" ? "한국어" : "English";

  return (
    <main className="legal">
      <div className="legalBar">
        <Link className="legalBack" href="/">
          ← Global Robot
        </Link>
        <button
          type="button"
          className="legalLang"
          onClick={() => setLang(other)}
          aria-label={`${otherLabel}`}
        >
          {other === "ko" ? "KO" : "EN"}
        </button>
      </div>

      <header className="legalHead">
        <span className="legalKicker">GLOBAL ROBOT HUB</span>
        <h1>{doc.title}</h1>
        <p className="legalMeta">
          {lang === "ko" ? "시행일" : "Effective"} {doc.updated}
        </p>
        {lang === "ko" ? (
          <p className="legalMeta dim">English version available with the EN button.</p>
        ) : (
          <p className="legalMeta dim">한국어본은 KO 버튼에서 볼 수 있습니다.</p>
        )}
      </header>

      <div className="legalBody">
        {doc.intro.map((paragraph, index) => (
          <p className="legalLead" key={index}>
            {paragraph}
          </p>
        ))}

        {doc.sections.map((section) => (
          <section className="legalSec" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            {section.list ? (
              <ul>
                {section.list.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <p className="legalFoot">{doc.footer}</p>

        <div className="legalLinks">
          <Link href="/terms">이용약관 · Terms</Link>
          <Link href="/privacy">개인정보처리방침 · Privacy</Link>
          <a href={CONTACT_URL} target="_blank" rel="noreferrer noopener">
            GitHub Issues
          </a>
        </div>
      </div>
    </main>
  );
}
