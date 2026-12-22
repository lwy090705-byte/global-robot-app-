"use client";

import { useState } from "react";
import { t, tx } from "@/lib/i18n";
import { PI_COPY } from "@/lib/piI18n";
import { PI_PRODUCTS, canReadReport, type ProductId } from "@/lib/piProducts";
import type { Locale } from "@/lib/types";
import { usePiEnv } from "./PiProvider";
import ReportModal from "./ReportModal";

const SUPPORTER = PI_PRODUCTS[0];
const REPORT = PI_PRODUCTS[1];
const PREMIUM = PI_PRODUCTS[2];

type PayMessage = "paid" | "cancelled" | "failed" | "";

/**
 * Global Robot Pi 스토어 — 후원 · 맞춤 추천 리포트 · 프리미엄 패스.
 * 일반 브라우저에서는 결제 버튼 대신 "Pi Browser에서 결제 가능" 안내와 리포트 미리보기를 보여 준다.
 */
export default function PiStore({ lang }: { lang: Locale }) {
  const copy = PI_COPY;
  const pi = usePiEnv();
  const [reportOpen, setReportOpen] = useState(false);
  const [message, setMessage] = useState<PayMessage>("");
  const [paidProduct, setPaidProduct] = useState<ProductId | null>(null);

  const owned = {
    supporter: pi.entitlements.supporter,
    report: canReadReport(pi.entitlements),
    premium: pi.entitlements.premium,
  };
  const paying = pi.payingProductId;
  const reportOwned = owned.report;

  const buy = async (productId: ProductId) => {
    setMessage("");
    const outcome = await pi.payProduct(productId);
    if (outcome.status === "paid") {
      setPaidProduct(productId);
      setMessage("paid");
      // 프리미엄 패스에 포함된 리포트도 바로 열어 준다.
      if (productId === "premium_pass_2pi" || productId === "custom_report_05pi") {
        setReportOpen(false);
      }
    } else if (outcome.status === "cancelled") {
      setMessage("cancelled");
    } else {
      setMessage("failed");
    }
  };

  const failureText =
    pi.paymentError === "pi_api_key_not_configured" ||
    pi.paymentError === "entitlement_secret_not_configured" ||
    pi.paymentError === "payment_unavailable"
      ? tx(copy.payUnavailable, lang)
      : pi.paymentError === "pi_auth_required" || pi.paymentError === "pi_auth_denied"
        ? tx(copy.payAuthNeeded, lang)
        : tx(copy.payFailed, lang);

  const renderPay = (productId: ProductId, label: string) => {
    if (paying === productId) {
      return (
        <button type="button" className="btn storeBtn" disabled>
          {tx(copy.payPending, lang)}
        </button>
      );
    }
    if (pi.status === "ready") {
      return (
        <button
          type="button"
          className="btn storeBtn"
          onClick={() => void buy(productId)}
          disabled={paying !== null}
        >
          {label}
        </button>
      );
    }
    if (pi.status === "error") {
      return <div className="piOnlyNote bad">{tx(copy.sdkError, lang)}</div>;
    }
    return <div className="piOnlyNote">{tx(copy.piBrowserShort, lang)}</div>;
  };

  return (
    <section className="piStore" aria-label={tx(copy.storeKicker, lang)}>
      <div className="storeHead">
        <span className="storeKicker">{tx(copy.storeKicker, lang)}</span>
        <h3>{tx(copy.storeTitle, lang)}</h3>
        <p>{tx(copy.storeLead, lang)}</p>
        <div className="storeBadges">
          {owned.supporter ? <span className="ownedTag">💠 {t(lang).supporterBadge}</span> : null}
          {owned.premium ? <span className="ownedTag">✦ {tx(copy.premiumBadge, lang)}</span> : null}
          {pi.user ? <span className="storeUser">@{pi.user.username}</span> : null}
          {pi.isMaster ? (
            <a className="masterLink" href="/admin">
              👑 마스터 통계
            </a>
          ) : null}
        </div>
      </div>

      <div className="storeGrid">
        {/* 1) 후원 */}
        <article className={`storeCard ${owned.supporter ? "owned" : ""}`}>
          <div className="storeTop">
            <span className="storeIco" aria-hidden="true">
              💠
            </span>
            <div>
              <h4>{tx(copy.supporterTitle, lang)}</h4>
              <span className="storePrice">{SUPPORTER.amount} π</span>
            </div>
            {owned.supporter ? <span className="ownedTag">{tx(copy.owned, lang)}</span> : null}
          </div>
          <p>{tx(copy.supporterDesc, lang)}</p>
          {owned.supporter ? (
            <div className="storeThanks">{tx(copy.thanks, lang)}</div>
          ) : null}
          {/* 후원 여부와 상관없이 버튼은 늘 남긴다. 이미 후원한 경우에는 '다시 후원하기'로 재후원을 받는다. */}
          <div className={owned.supporter ? "storeRow storeRowAfterThanks" : "storeRow"}>
            {renderPay(
              "supporter_1pi",
              (owned.supporter ? tx(copy.donateAgain, lang) : tx(copy.buyWith, lang)).replace(
                "{amount}",
                String(SUPPORTER.amount),
              ),
            )}
          </div>
        </article>

        {/* 2) 맞춤 추천 리포트 */}
        <article className={`storeCard ${reportOwned ? "owned" : ""}`}>
          <div className="storeTop">
            <span className="storeIco" aria-hidden="true">
              🎯
            </span>
            <div>
              <h4>{tx(copy.reportTitleShort, lang)}</h4>
              <span className="storePrice">{REPORT.amount} π</span>
            </div>
            {reportOwned ? <span className="ownedTag">{tx(copy.owned, lang)}</span> : null}
          </div>
          <p>{tx(copy.reportDesc, lang)}</p>
          <div className="storeRow">
            {reportOwned ? (
              <button type="button" className="btn storeBtn" onClick={() => setReportOpen(true)}>
                {tx(copy.openReport, lang)}
              </button>
            ) : (
              renderPay(
                "custom_report_05pi",
                tx(copy.buyWith, lang).replace("{amount}", String(REPORT.amount)),
              )
            )}
            <button type="button" className="ghostBtn" onClick={() => setReportOpen(true)}>
              {tx(copy.preview, lang)}
            </button>
          </div>
        </article>

        {/* 3) 프리미엄 패스 */}
        <article className={`storeCard premium ${owned.premium ? "owned" : ""}`}>
          <div className="storeTop">
            <span className="storeIco" aria-hidden="true">
              ✦
            </span>
            <div>
              <h4>{tx(copy.premiumTitle, lang)}</h4>
              <span className="storePrice">{PREMIUM.amount} π</span>
            </div>
            {owned.premium ? <span className="ownedTag">{tx(copy.owned, lang)}</span> : null}
          </div>
          <p>{tx(copy.premiumDesc, lang)}</p>
          {owned.premium ? (
            <div className="storeThanks">{tx(copy.cmpPremiumOn, lang)}</div>
          ) : (
            renderPay(
              "premium_pass_2pi",
              tx(copy.buyWith, lang).replace("{amount}", String(PREMIUM.amount)),
            )
          )}
        </article>
      </div>

      {message === "paid" && paidProduct ? (
        <div className="payMsg good">
          {paidProduct === "supporter_1pi"
            ? `${tx(copy.payDone, lang)} ${tx(copy.thanks, lang)}`
            : tx(copy.payDone, lang)}
        </div>
      ) : null}
      {message === "cancelled" ? <div className="payMsg">{tx(copy.payCancelled, lang)}</div> : null}
      {message === "failed" ? (
        <div className="payMsg bad">
          {failureText}
          {pi.paymentError ? <code className="payCode">{pi.paymentError}</code> : null}
        </div>
      ) : null}
      {pi.status === "checking" ? <div className="piOnlyNote">{tx(copy.sdkChecking, lang)}</div> : null}

      <div className="noteBox">{tx(copy.storeNote, lang)}</div>

      {reportOpen ? <ReportModal lang={lang} onClose={() => setReportOpen(false)} /> : null}
    </section>
  );
}
