"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { STATUS, t, tx } from "@/lib/i18n";
import { PI_COPY } from "@/lib/piI18n";
import { fill, rc } from "@/lib/rankI18n";
import { canReadReport, findProduct } from "@/lib/piProducts";
import { photoOf } from "@/lib/photos";
import {
  budgetLabel,
  budgetNote,
  checklist,
  purposeLabel,
  recommendRobots,
  REPORT_BUDGETS,
  REPORT_PURPOSES,
  type ReportBudget,
  type ReportPurpose,
} from "@/lib/report";
import { buildReportPdf, saveBlob } from "@/lib/reportPdf";
import type { Locale } from "@/lib/types";
import { usePiEnv } from "./PiProvider";

type Props = {
  lang: Locale;
  onClose: () => void;
  /** 7일 연속 출석으로 받은 무료 열람권 수 */
  ticketCount?: number;
  /** 열람권 1장 사용 — 성공하면 true */
  onUseTicket?: () => boolean;
};

const REPORT_PRODUCT = findProduct("custom_report_05pi");

export default function ReportModal({ lang, onClose, ticketCount = 0, onUseTicket }: Props) {
  const copy = PI_COPY;
  const ui = t(lang);
  const rankCopy = rc(lang);
  const pi = usePiEnv();
  const [purpose, setPurpose] = useState<ReportPurpose>("home");
  const [budget, setBudget] = useState<ReportBudget>("u2000");
  const [message, setMessage] = useState<"paid" | "cancelled" | "failed" | "">("");
  const [mounted, setMounted] = useState(false);
  /** 이 화면에서 무료 열람권을 쓴 경우 — 결제 권한과 같은 깊이로 내용을 연다 */
  const [ticketUsed, setTicketUsed] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfFailed, setPdfFailed] = useState(false);

  const entitled = canReadReport(pi.entitlements) || ticketUsed;
  const paying = pi.payingProductId === "custom_report_05pi";
  const picks = useMemo(() => recommendRobots(purpose, budget, lang, 3), [purpose, budget, lang]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const buy = async () => {
    setMessage("");
    if (!REPORT_PRODUCT) return;
    const outcome = await pi.payProduct("custom_report_05pi");
    if (outcome.status === "paid") setMessage("paid");
    else if (outcome.status === "cancelled") setMessage("cancelled");
    else setMessage("failed");
  };

  /** 리포트를 실제 .pdf 파일로 만들어 기기에 저장한다. */
  const saveReport = async () => {
    setPdfFailed(false);
    setPdfBusy(true);
    try {
      const { blob, fileName } = await buildReportPdf({ lang, purpose, budget });
      saveBlob(blob, fileName);
    } catch {
      setPdfFailed(true);
    } finally {
      setPdfBusy(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={tx(copy.reportKicker, lang)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet reportSheet">
        <div className="sheetHead">
          <span className="t">{tx(copy.reportKicker, lang)}</span>
          {entitled ? (
            <span className="ownedTag">{tx(copy.owned, lang)}</span>
          ) : (
            <span className="previewTag">{tx(copy.previewBadge, lang)}</span>
          )}
          <button type="button" className="x" onClick={onClose} aria-label={ui.close}>
            ×
          </button>
        </div>

        <div className="sheetBody reportBody">
          <h2>{tx(copy.reportHeading, lang)}</h2>
          <p className="lead">{tx(copy.reportLead, lang)}</p>

          <div className="reportStep">
            <span className="stepLabel">{tx(copy.budgetStep, lang)}</span>
            <div className="chips">
              {REPORT_BUDGETS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${budget === id ? "on" : ""}`}
                  aria-pressed={budget === id}
                  onClick={() => setBudget(id)}
                >
                  {tx(budgetLabel(id, lang), lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="reportStep">
            <span className="stepLabel">{tx(copy.purposeStep, lang)}</span>
            <div className="chips">
              {REPORT_PURPOSES.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${purpose === id ? "on" : ""}`}
                  aria-pressed={purpose === id}
                  onClick={() => setPurpose(id)}
                >
                  {tx(purposeLabel(id, lang), lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="reportCond">
            {tx(purposeLabel(purpose, lang), lang)} · {tx(budgetLabel(budget, lang), lang)} ·{" "}
            {tx(budgetNote(budget, lang), lang)}
          </div>

          <h3 className="reportH3">{tx(copy.top3, lang)}</h3>
          <ol className="pickList">
            {picks.map((pick, index) => {
              const photo = photoOf(pick.robot.id);
              return (
                <li className="pick" key={pick.robot.id}>
                  <div className="pickRank">{index + 1}</div>
                  {photo ? (
                    <img
                      className="pickArt"
                      src={photo.src}
                      alt={`${pick.robot.name} — ${pick.robot.maker}`}
                      width={600}
                      height={400}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <div className="pickBody">
                    <div className="pickTop">
                      <b>{pick.robot.name}</b>
                      <span className="pickMaker">{pick.robot.maker}</span>
                    </div>
                    <div className="pickPrice">
                      <span className={`price ${pick.robot.price.status}`}>
                        <span className="dot" />
                        {STATUS[pick.robot.price.status][lang]}
                      </span>
                      <span>{tx(pick.robot.price.amount, lang)}</span>
                    </div>
                    <p className="pickReason">{pick.reasons[0]}</p>
                    {entitled ? (
                      <ul className="pickReasons">
                        {pick.reasons.slice(1).map((reason, i) => (
                          <li key={i}>{reason}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="lockedLine">
                        <span aria-hidden="true">🔒</span>
                        {ui.reportLocked}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <h3 className="reportH3">{tx(copy.checklistTitle, lang)}</h3>
          <ul className={`checkList ${entitled ? "" : "locked"}`}>
            {checklist(purpose, lang).map((item, index) => (
              <li key={index}>
                <span className="box" aria-hidden="true">
                  {entitled ? "" : "🔒"}
                </span>
                <span>{entitled ? item : `${"•".repeat(6)} ${"…"}`}</span>
              </li>
            ))}
          </ul>

          {entitled ? (
            <div className="reportPdfRow">
              <button
                type="button"
                className="btn reportPdfBtn"
                onClick={() => void saveReport()}
                disabled={pdfBusy}
                aria-busy={pdfBusy}
              >
                <span aria-hidden="true">⬇</span> {pdfBusy ? ui.piReportPdfBusy : ui.piReportPdf}
              </button>
              {pdfFailed ? <div className="payMsg bad">{ui.piReportPdfFail}</div> : null}
            </div>
          ) : null}

          {!entitled ? (
            <div className="reportCta">
              <p className="lead" style={{ margin: "0 0 8px" }}>
                {tx(copy.lockedNote, lang)}
              </p>
              {ticketCount > 0 && onUseTicket ? (
                <button
                  type="button"
                  className="btn ticketUseBtn"
                  onClick={() => {
                    if (onUseTicket()) {
                      setTicketUsed(true);
                      setMessage("");
                    }
                  }}
                >
                  🎟️ {fill(rankCopy.ticketUse, { n: ticketCount })}
                </button>
              ) : null}
              {pi.status === "ready" ? (
                <button type="button" className="btn storeBtn" onClick={() => void buy()} disabled={paying}>
                  {paying
                    ? tx(copy.payPending, lang)
                    : tx(copy.buyWith, lang).replace("{amount}", "0.5")}
                </button>
              ) : (
                <div className="piOnlyNote">{tx(copy.piBrowserOnly, lang)}</div>
              )}
              {message === "cancelled" ? <div className="payMsg">{tx(copy.payCancelled, lang)}</div> : null}
              {message === "failed" ? (
                <div className="payMsg bad">
                  {pi.paymentError === "pi_api_key_not_configured" ||
                  pi.paymentError === "entitlement_secret_not_configured"
                    ? tx(copy.payUnavailable, lang)
                    : tx(copy.payFailed, lang)}
                </div>
              ) : null}
            </div>
          ) : message === "paid" ? (
            <div className="payMsg good">{tx(copy.payDone, lang)}</div>
          ) : null}

          <div className="noteBox">{tx(copy.reportNote, lang)}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
