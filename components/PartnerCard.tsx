"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { pc } from "@/lib/partnerI18n";
import type { Locale } from "@/lib/types";

/** 제휴 문의를 받는 메일 주소 (서버 저장 없이 mailto로만 넘긴다) */
const PARTNER_MAIL = "lwy090705@gmail.com";

type Props = {
  lang: Locale;
  variant?: "home" | "trend";
  /**
   * 다른 화면(생활 현장 추천 카드)의 CTA에서 이 모달을 열 때 올리는 신호.
   * 값이 바뀌면 모달을 연다 — 배너 자체 동작은 그대로 둔다.
   */
  openSignal?: number;
};

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * 협력업체 · 제조사 제휴 신청 카드.
 *
 * 로봇 제조사·유통사·렌탈 협력업체가 제휴·입점을 문의하는 입구다. 누르면 안내 모달이
 * 열리고, 다섯 항목(회사명·담당자·연락처·이메일·문의 내용)을 적어 메일 앱으로 넘긴다.
 * 서버나 DB에 아무것도 저장하지 않는다 — 입력값은 그 자리에서 mailto 본문과 복사용
 * 텍스트로만 만들어진다. Pi Browser에서 mailto가 막히는 경우를 위해 같은 내용을
 * 클립보드로 복사하는 버튼을 함께 둔다.
 */
export default function PartnerCard({ lang, variant = "home", openSignal = 0 }: Props) {
  const copy = pc(lang);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [company, setCompany] = useState("");
  const [person, setPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [warn, setWarn] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!openSignal) return;
    setOpen(true);
    setWarn("");
    setCopied(false);
  }, [openSignal]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  /* 다섯 항목을 메일 본문 모양으로 정리한다 — mailto와 복사 버튼이 같은 글을 쓴다. */
  const composed = [
    `${copy.prtCompany}: ${company.trim()}`,
    `${copy.prtPerson}: ${person.trim()}`,
    `${copy.prtPhone}: ${phone.trim()}`,
    `${copy.prtEmail}: ${email.trim()}`,
    "",
    `${copy.prtMessage}:`,
    message.trim(),
    "",
    `→ ${PARTNER_MAIL}`,
  ].join("\n");

  const send = () => {
    if (!company.trim() || !person.trim()) {
      setWarn(copy.prtNeed);
      return;
    }
    setWarn("");
    const href = `mailto:${PARTNER_MAIL}?subject=${encodeURIComponent(
      `[${copy.prtSubject}] ${company.trim()}`,
    )}&body=${encodeURIComponent(composed)}`;
    window.location.href = href;
  };

  const copyAll = async () => {
    if (!company.trim() || !person.trim()) {
      setWarn(copy.prtNeed);
      return;
    }
    setWarn("");
    const ok = await copyText(composed);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const openModal = () => {
    setOpen(true);
    setWarn("");
    setCopied(false);
  };

  const card =
    variant === "trend" ? (
      <button type="button" className="ptnBanner trend" onClick={openModal}>
        <span className="ptnIcon" aria-hidden="true">
          🤝
        </span>
        <span className="ptnText">
          <span className="ptnKicker">
            {copy.prtKicker}
            <em>{copy.prtTag}</em>
          </span>
          <b>{copy.prtTitle}</b>
          <span className="ptnBody">{copy.prtBody}</span>
        </span>
        <span className="ptnCta">
          {copy.prtCta} <em aria-hidden="true">→</em>
        </span>
      </button>
    ) : (
      <button type="button" className="ptnBanner home" onClick={openModal}>
        <span className="ptnGlow" aria-hidden="true" />
        <span className="ptnIcon" aria-hidden="true">
          🤝
        </span>
        <span className="ptnText">
          <span className="ptnKicker">
            {copy.prtKicker}
            <em>{copy.prtTag}</em>
          </span>
          <b>{copy.prtTitle}</b>
          <span className="ptnBody">{copy.prtBody}</span>
          <span className="ptnCta">
            {copy.prtCta} <em aria-hidden="true">→</em>
          </span>
        </span>
      </button>
    );

  return (
    <>
      {card}
      {open && mounted
        ? createPortal(
            <div className="ptnWrap" role="dialog" aria-modal="true" aria-label={copy.prtModalTitle} onClick={() => setOpen(false)}>
              <div className="ptnSheet" onClick={(event) => event.stopPropagation()}>
                <div className="ptnHead">
                  <span className="ptnHeadIcon" aria-hidden="true">
                    🤝
                  </span>
                  <div className="ptnHeadText">
                    <b>{copy.prtModalTitle}</b>
                    <span>{copy.prtModalLead}</span>
                  </div>
                  <button type="button" className="ptnX" onClick={() => setOpen(false)} aria-label={copy.prtClose}>
                    ✕
                  </button>
                </div>

                <div className="ptnForm">
                  <label className="ptnField">
                    <span>
                      {copy.prtCompany}
                      <i aria-hidden="true">*</i>
                    </span>
                    <input
                      value={company}
                      onChange={(event) => setCompany(event.target.value)}
                      placeholder={copy.prtPhCompany}
                      maxLength={60}
                      autoComplete="organization"
                    />
                  </label>
                  <label className="ptnField">
                    <span>
                      {copy.prtPerson}
                      <i aria-hidden="true">*</i>
                    </span>
                    <input
                      value={person}
                      onChange={(event) => setPerson(event.target.value)}
                      placeholder={copy.prtPhPerson}
                      maxLength={40}
                      autoComplete="name"
                    />
                  </label>
                  <label className="ptnField">
                    <span>{copy.prtPhone}</span>
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder={copy.prtPhPhone}
                      maxLength={40}
                      inputMode="tel"
                      autoComplete="tel"
                    />
                  </label>
                  <label className="ptnField">
                    <span>{copy.prtEmail}</span>
                    <input
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={copy.prtPhEmail}
                      maxLength={80}
                      inputMode="email"
                      autoComplete="email"
                    />
                  </label>
                  <label className="ptnField wide">
                    <span>{copy.prtMessage}</span>
                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder={copy.prtPhMessage}
                      rows={4}
                      maxLength={700}
                    />
                  </label>
                </div>

                {warn ? (
                  <p className="ptnWarn" role="alert">
                    {warn}
                  </p>
                ) : null}

                <div className="ptnMail">
                  <span>{copy.prtMailLabel}</span>
                  <b>{PARTNER_MAIL}</b>
                  <button type="button" className={copied ? "on" : ""} onClick={copyAll}>
                    {copied ? `✓ ${copy.prtCopied}` : `⧉ ${copy.prtCopyAll}`}
                  </button>
                </div>
                <p className="ptnNote">{copy.prtNote}</p>

                <div className="ptnBtns">
                  <button type="button" className="cancel" onClick={() => setOpen(false)}>
                    {copy.prtClose}
                  </button>
                  <button type="button" className="go" onClick={send}>
                    ✉ {copy.prtSend}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
