"use client";

import { STATUS, t } from "@/lib/i18n";
import { DATA_UPDATED, ROBOTS, formatUsdRate } from "@/lib/robots";
import type { PiPriceState } from "@/lib/piPrice";
import type { Locale, PriceStatus } from "@/lib/types";
import { usePiEnv } from "./PiProvider";
import RoiCalculator from "./RoiCalculator";

const CARDS: Array<{ ko: [string, string]; en: [string, string] }> = [
  {
    ko: [
      "휴머노이드, 이제 '팔리는' 단계",
      "Atlas는 2026년 물량이 전량 배정됐고, 테슬라 Optimus는 프리몬트에서 초기 양산을 시작했어요. Figure 03은 가정용을 전면에 내세웠습니다. 아직 일반 소비자가 사는 단계는 아니지만, 기업 도입은 이미 계약으로 움직입니다.",
    ],
    en: [
      "Humanoids are moving to real deployments",
      "All 2026 Atlas units are committed, Tesla has started early Optimus production at Fremont, and Figure 03 targets the home. Not yet consumer retail — but enterprise contracts are real.",
    ],
  },
  {
    ko: [
      "가정용은 두 갈래로 갈라진다",
      "보급형 로봇청소기부터 팔 달린 Saros Z70($949.99), 그리고 $20,000짜리 가정용 휴머노이드 NEO까지. '청소 도구'와 '가사 로봇' 사이의 가격 간격이 2026년의 특징입니다.",
    ],
    en: [
      "Home splits in two",
      "From robot vacuums with arms like the Saros Z70 ($949.99) to the $20,000 NEO home humanoid. The price gap between 'cleaning tool' and 'chore robot' defines 2026.",
    ],
  },
  {
    ko: [
      "가격을 공개하는 곳과 아닌 곳",
      "Unitree·1X·Roborock은 공식 스토어에 가격을 씁니다. 반면 Atlas·Figure 03·Spot·ANYmal X와 산업용 로봇은 견적 판매입니다. 견적 제품에 숫자를 붙이면 그 순간 가짜 정보가 됩니다.",
    ],
    en: [
      "Who publishes a price, and who doesn't",
      "Unitree, 1X and Roborock post prices. Atlas, Figure 03, Spot, ANYmal X and most industrial robots are quote-only. Putting a number on a quote-only robot turns it into fake data.",
    ],
  },
  {
    ko: [
      "로봇견은 산업 장비가 됐다",
      "Spot은 견적 판매, ANYmal X는 폭발위험 Zone 1 인증을 받고 석유·화학 현장에 들어갔어요. Unitree B2는 40 kg을 지고 4~6시간 걷습니다. 가격보다 '어디에 투입되는가'가 중요한 단계입니다.",
    ],
    en: [
      "Robot dogs became industrial equipment",
      "Spot is quote-only, ANYmal X is certified for ATEX Zone 1 and deployed in oil and chemical sites, and Unitree B2 walks 4–6 hours with 40 kg. What matters now is where they work, not the sticker.",
    ],
  },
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
};

export default function TrendView({ lang, piPrice }: Props) {
  const copy = t(lang);
  const official = ROBOTS.filter((r) => r.price.status === "official").length;
  const piEnv = usePiEnv();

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

      <RoiCalculator lang={lang} />

      {CARDS.map((card, i) => (
        <div className="tcard" key={card.ko[0]}>
          <h3>
            <span className="num">0{i + 1}</span>
            {card[lang][0]}
          </h3>
          <p>{card[lang][1]}</p>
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
