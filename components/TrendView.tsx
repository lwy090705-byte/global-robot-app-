"use client";

import { useState } from "react";
import { STATUS, t } from "@/lib/i18n";
import { rc } from "@/lib/rankI18n";
import type { RentalState } from "@/lib/rentalMarket";
import { DATA_UPDATED, ROBOTS, formatUsdRate } from "@/lib/robots";
import type { PiPriceState } from "@/lib/piPrice";
import type { Locale, PriceStatus } from "@/lib/types";
import { usePiEnv } from "./PiProvider";
import FutureEconomy from "./FutureEconomy";
import RentalBanner from "./RentalBanner";
import RentalRanking from "./RentalRanking";
import PartnerCard from "./PartnerCard";

const CARDS: Array<[keyof ReturnType<typeof t>, keyof ReturnType<typeof t>]> = [
  ["trend1T", "trend1B"],
  ["trend2T", "trend2B"],
  ["trend3T", "trend3B"],
  ["trend4T", "trend4B"],
];

const LEGEND: Array<{ status: PriceStatus; label: "lOfficial" | "lTarget" | "lQuote" | "lUndisclosed" | "lDiscontinued" }> = [
  { status: "official", label: "lOfficial" },
  { status: "target", label: "lTarget" },
  { status: "quote", label: "lQuote" },
  { status: "undisclosed", label: "lUndisclosed" },
  { status: "discontinued", label: "lDiscontinued" },
];

type Props = {
  lang: Locale;
  piPrice: PiPriceState;
  rental: RentalState;
  favs: string[];
  compare: string[];
  onToggleWish: (id: string) => void;
  onOpenRobot: (id: string) => void;
};

export default function TrendView({ lang, piPrice, rental, favs, compare, onToggleWish, onOpenRobot }: Props) {
  const copy = t(lang);
  const market = rc(lang);
  const official = ROBOTS.filter((r) => r.price.status === "official").length;
  const piEnv = usePiEnv();
  /** 생활 현장 CTA에서 제휴·렌탈 문의 모달을 열기 위한 신호 */
  const [partnerOpen, setPartnerOpen] = useState(0);

  const piEnvLabel = piEnv.user
    ? `${copy.piSignedIn} · @${piEnv.user.username}`
    : piEnv.status === "ready"
      ? copy.piSdkReady
      : piEnv.status === "browser"
        ? copy.piSdkBrowser
        : piEnv.status === "error"
          ? copy.piUnavailable
          : copy.piSdkChecking;

  return (
    <div className="panel">
      <h2>{copy.trendTitle}</h2>
      <p className="lead">{copy.trendLead}</p>

      <RentalBanner
        variant="trend"
        kicker={market.rmKicker}
        soon={market.rmSoon}
        title={market.rmTitle}
        body={market.rmBody}
        cta={market.rmCta}
        totalLabel={market.rmTotal.replace("{n}", String(rental.wishes.length))}
        wishCount={rental.wishes.length}
      />

      <PartnerCard lang={lang} variant="trend" openSignal={partnerOpen} />

      <RentalRanking
        lang={lang}
        rental={rental}
        favs={favs}
        compare={compare}
        onToggleWish={onToggleWish}
        onOpenRobot={onOpenRobot}
      />

      <div className="statRow">
        <div className="stat">
          <b>{ROBOTS.length}</b>
          <span>{copy.statRobots}</span>
        </div>
        <div className="stat">
          <b>5</b>
          <span>{copy.statCats}</span>
        </div>
        <div className="stat">
          <b>{official}</b>
          <span>{copy.statOfficial}</span>
        </div>
      </div>

      <FutureEconomy lang={lang} onContact={() => setPartnerOpen((n) => n + 1)} />

      {CARDS.map(([titleKey, bodyKey], i) => (
        <div className="tcard" key={titleKey}>
          <h3>
            <span className="num">0{i + 1}</span>
            {copy[titleKey]}
          </h3>
          <p>{copy[bodyKey]}</p>
        </div>
      ))}

      <h3 style={{ margin: "16px 0 8px", fontSize: 14 }}>{copy.legendTitle}</h3>
      <div className="legend">
        {LEGEND.map((item) => (
          <div className="row" key={item.status}>
            <span className={`price ${item.status}`}>
              <span className="dot" />
              {STATUS[item.status][lang]}
            </span>
            <span>{copy[item.label]}</span>
          </div>
        ))}
      </div>

      <h3 style={{ margin: "18px 0 8px", fontSize: 14 }}>Pi</h3>
      <div className="noteBox" style={{ marginTop: 0 }}>
        {piPrice.status === "ready" && piPrice.usd != null ? (
          <>
            <b>1 π = ${formatUsdRate(piPrice.usd)}</b>
            {piPrice.source ? ` · ${piPrice.source}` : ""} · {copy.piRateLine.replace("{rate}", formatUsdRate(piPrice.usd))}
            <br />
            {copy.piNote}
          </>
        ) : piPrice.status === "failed" ? (
          <>{copy.piUnavailable}</>
        ) : (
          <>{copy.piSdkChecking}</>
        )}
      </div>
      <div className={`piStatus ${piEnv.status === "ready" ? "ready" : ""}`}>
        <span className="led" />
        <span>{piEnvLabel}</span>
      </div>
      {piEnv.status === "ready" && !piEnv.user ? (
        <div style={{ marginTop: 8 }}>
          <button type="button" className="btn" onClick={piEnv.login} disabled={piEnv.signingIn}>
            {piEnv.signingIn ? copy.piSigningIn : copy.piSignIn}
          </button>
          {piEnv.authError ? (
            <p className="lead" style={{ margin: "6px 0 0", fontSize: 11 }}>
              {piEnv.authError}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="noteBox" style={{ marginTop: 8 }}>
        {copy.piSdkNote}
      </div>

      <div className="noteBox">
        <b>
          {copy.noteTitle} · {DATA_UPDATED}
        </b>
        <br />
        {copy.note}
      </div>
    </div>
  );
}
