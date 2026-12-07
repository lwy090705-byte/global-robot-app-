"use client";

import { t } from "@/lib/i18n";
import { formatPoints } from "@/lib/rank";
import { fill, rankName, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import PiStore from "./PiStore";
import { useRank } from "./RankProvider";

/** 후원 탭 — Pi 스토어(후원 1π · 맞춤 리포트 0.5π · 프리미엄 패스 2π) 위에 내 등급 요약을 얹는다. */
type Props = {
  lang: Locale;
  onOpenRank: () => void;
  onOpenDesign: () => void;
};

export default function SupportView({ lang, onOpenRank, onOpenDesign }: Props) {
  const copy = t(lang);
  const rankCopy = rc(lang);
  const rank = useRank();
  const { rank: current, next, pct, remain } = rank.progress;

  return (
    <div className="supportWrap">
      <section className="panel slim">
        <h2>{copy.supportTitle}</h2>
        <p className="lead">{copy.supportLead}</p>
      </section>

      <section className="mrkSupport" aria-label={rankCopy.deckTitle}>
        <span className="mrkSupportBadge">
          <img src={current.badge} alt={rankName(current.id, lang)} width={54} height={54} decoding="async" />
        </span>
        <div className="mrkSupportText">
          <span className="mrkKicker">
            {rankCopy.deckTitle} · LV.{current.level}
          </span>
          <b>{rankName(current.id, lang)}</b>
          <span className="mrkBar" aria-hidden="true">
            <i style={{ width: `${pct}%`, background: current.accent }} />
          </span>
          <span className="mrkNext">
            {formatPoints(rank.state.points)}P ·{" "}
            {next ? fill(rankCopy.deckNext, { n: formatPoints(remain) }) : rankCopy.deckMax}
          </span>
        </div>
        <div className="mrkSupportActs">
          <button type="button" onClick={onOpenRank}>
            {rankCopy.deckRanks}
          </button>
          <button type="button" onClick={onOpenDesign}>
            🔧 {rankCopy.deckBuildRobot}
          </button>
        </div>
      </section>

      <PiStore lang={lang} />
    </div>
  );
}
