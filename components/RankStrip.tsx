"use client";

import { formatPoints } from "@/lib/rank";
import { fill, rankName, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import { useRank } from "./RankProvider";

type Props = {
  lang: Locale;
  onOpen: () => void;
  onDesign: () => void;
  onToast: (message: string) => void;
};

/** 홈 상단의 메카 등급 스트립 — 등급·포인트·진행률과 출석·퀴즈·설계실 입구를 한 줄에 보여 준다. */
export default function RankStrip({ lang, onOpen, onDesign, onToast }: Props) {
  const rank = useRank();
  const copy = rc(lang);
  const { rank: current, next, pct, remain } = rank.progress;
  const name = rankName(current.id, lang);

  const checkIn = () => {
    const result = rank.attend();
    if (!result.counted) return;
    onToast(
      result.bonus
        ? fill(copy.attendGotBonus, { n: result.points })
        : fill(copy.attendGot, { n: result.points }),
    );
  };

  return (
    <section className="mrkStrip" aria-label={copy.deckTitle}>
      <div className="mrkStripTop">
        <button type="button" className="mrkId" onClick={onOpen} aria-label={copy.panelTitle}>
          <span className="mrkBadgeWrap" style={{ ["--accent" as string]: current.accent }}>
            <img
              className="mrkBadge"
              src={current.badge}
              alt={name}
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="mrkIdText">
            <span className="mrkKicker">
              {copy.deckTitle} · LV.{current.level}
            </span>
            <b className="mrkName">{name}</b>
            <span className="mrkBar" aria-hidden="true">
              <i style={{ width: `${pct}%`, background: current.accent }} />
            </span>
            <span className="mrkNext">
              {next ? `+${formatPoints(remain)}P` : copy.deckMax}
            </span>
          </span>
        </button>
        <div className="mrkPts" aria-live="polite">
          <b>{formatPoints(rank.state.points)}</b>
          <span>P</span>
        </div>
      </div>

      <p className="mrkCta">
        <span aria-hidden="true">🔧</span>
        {copy.deckBuildLead}
      </p>

      <div className="mrkActs">
        <button
          type="button"
          className={`mrkAct ${rank.attended ? "done" : "live"}`}
          onClick={checkIn}
          disabled={rank.attended}
        >
          <span aria-hidden="true">{rank.attended ? "✓" : "＋"}</span>
          {rank.attended ? copy.deckAttended : copy.deckAttend}
        </button>
        <button type="button" className={`mrkAct ${rank.quizDone ? "done" : "live"}`} onClick={onOpen}>
          <span aria-hidden="true">{rank.quizDone ? "✓" : "?"}</span>
          {rank.quizDone ? copy.deckQuizDone : copy.deckQuiz}
        </button>
        <button type="button" className="mrkAct" onClick={onOpen}>
          <span aria-hidden="true">≡</span>
          {copy.deckRanks}
        </button>
        <button type="button" className="mrkAct build" onClick={onDesign}>
          <span aria-hidden="true">🔧</span>
          {copy.deckBuildRobot}
        </button>
      </div>
    </section>
  );
}
