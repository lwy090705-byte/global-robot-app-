"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_URL, LEGAL_UI, PRIVACY, TERMS, type LegalLang } from "@/lib/legal";
import { rc } from "@/lib/rankI18n";
import { LOCALE_CODES, LOCALE_NAMES, LOCALES, isLocale, type Locale } from "@/lib/types";

type Props = { kind: "terms" | "privacy" };

const LANG_KEY = "gr_lang";

/** 주소의 ?lang= → 저장된 언어 → 브라우저 언어 순서로 화면 언어를 정한다. */
function pickLang(): LegalLang {
  if (typeof window === "undefined") return "en";
  try {
    const fromQuery = new URLSearchParams(window.location.search).get("lang");
    if (isLocale(fromQuery)) return fromQuery;
    const stored = window.localStorage.getItem(LANG_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* 저장소가 막혀도 브라우저 언어로 넘어간다. */
  }
  const browser = (navigator.languages?.[0] || navigator.language || "").slice(0, 2).toLowerCase();
  return isLocale(browser) ? browser : "en";
}

/** 이용약관·개인정보처리방침 화면. 12개국어 본문을 언어 선택기로 바꿔 본다. */
export default function LegalPage({ kind }: Props) {
  const [lang, setLang] = useState<LegalLang>("en");

  useEffect(() => {
    setLang(pickLang());
  }, []);

  const changeLang = (next: Locale) => {
    setLang(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      /* 저장 실패는 화면 전환에 영향을 주지 않는다. */
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      /* 주소 갱신 실패는 무시한다. */
    }
  };

  const doc = (kind === "terms" ? TERMS : PRIVACY)[lang];
  const ui = LEGAL_UI;
  const chrome = rc(lang);
  const langName = LOCALE_NAMES[lang];

  return (
    <main className="legal">
      <div className="legalBar">
        <Link className="legalBack" href="/">
          ← Global Robot
        </Link>
        <label className="legalLangWrap">
          <span className="srOnly">{ui.language[lang]}</span>
          <span className="legalLangIcon" aria-hidden="true">
            🌐
          </span>
          <select
            className="legalLang"
            value={lang}
            onChange={(e) => {
              const next = e.target.value;
              if (isLocale(next)) changeLang(next);
            }}
            aria-label={ui.language[lang]}
          >
            {LOCALES.map((code) => (
              <option key={code} value={code}>
                {LOCALE_CODES[code]} · {LOCALE_NAMES[code]}
              </option>
            ))}
          </select>
          <span className="legalLangCaret" aria-hidden="true">
            ▾
          </span>
        </label>
      </div>

      <header className="legalHead">
        <span className="legalKicker">GLOBAL ROBOT HUB</span>
        <h1>{doc.title}</h1>
        <p className="legalMeta">
          {ui.effective[lang]} {doc.updated}
        </p>
        <p className="legalMeta dim">
          {langName} · {ui.notice[lang]}
        </p>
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
          <Link href={`/terms?lang=${lang}`}>{chrome.ftTerms}</Link>
          <Link href={`/privacy?lang=${lang}`}>{chrome.ftPrivacy}</Link>
          <a href={CONTACT_URL} target="_blank" rel="noreferrer noopener">
            GitHub Issues
          </a>
        </div>
      </div>
    </main>
  );
}
