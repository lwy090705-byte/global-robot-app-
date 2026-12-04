"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { STATUS, tx } from "@/lib/i18n";
import { PI_COPY } from "@/lib/piI18n";
import { canReadReport, findProduct } from "@/lib/piProducts";
import { photoOf } from "@/lib/photos";
import {
  BUDGET_LABEL,
  CHECKLIST,
  PURPOSE_LABEL,
  REPORT_BUDGETS,
  REPORT_PURPOSES,
  budgetNote,
  recommendRobots,
  type ReportBudget,
  type ReportPurpose,
} from "@/lib/report";
import type { Locale } from "@/lib/types";
import { usePiEnv } from "./PiProvider";

type Props = {
  lang: Locale;
  onClose: () => void;
};

const REPORT_PRODUCT = findProduct("custom_report_05pi");

export default function ReportModal({ lang, onClose }: Props) {
  const copy = PI_COPY;
  const pi = usePiEnv();
  const [purpose, setPurpose] = useState<ReportPurpose>("home");
  const [budget, setBudget] = useState<ReportBudget>("u2000");
  const [message, setMessage] = useState<"paid" | "cancelled" | "failed" | "">("");
  const [mounted, setMounted] = useState(false);

  const entitled = canReadReport(pi.entitlements);
  const paying = pi.payingProductId === "custom_report_05pi";
  const picks = useMemo(() => recommendRobots(purpose, budget, 3), [purpose, budget]);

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
          <button type="button" className="x" onClick={onClose} aria-label="Close">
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
                  {tx(BUDGET_LABEL[id], lang)}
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
                  {tx(PURPOSE_LABEL[id], lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="reportCond">
            {tx(PURPOSE_LABEL[purpose], lang)} · {tx(BUDGET_LABEL[budget], lang)} ·{" "}
            {tx(budgetNote(budget), lang)}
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
                    <p className="pickReason">{tx(pick.reasons[0], lang)}</p>
                    {entitled ? (
                      <ul className="pickReasons">
                        {pick.reasons.slice(1).map((reason, i) => (
                          <li key={i}>{tx(reason, lang)}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="lockedLine">
                        <span aria-hidden="true">🔒</span>
                        {lang === "ko"
                          ? "추천 근거 2건은 결제 후 표시됩니다."
                          : "2 more reasons unlock after payment."}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <h3 className="reportH3">{tx(copy.checklistTitle, lang)}</h3>
          <ul className={`checkList ${entitled ? "" : "locked"}`}>
            {CHECKLIST[purpose].map((item, index) => (
              <li key={index}>
                <span className="box" aria-hidden="true">
                  {entitled ? "" : "🔒"}
                </span>
                <span>{entitled ? tx(item, lang) : `${"•".repeat(6)} ${"…"}`}</span>
              </li>
            ))}
          </ul>

          {!entitled ? (
            <div className="reportCta">
              <p className="lead" style={{ margin: "0 0 8px" }}>
                {tx(copy.lockedNote, lang)}
              </p>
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
