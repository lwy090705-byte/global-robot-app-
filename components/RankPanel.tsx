"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RANKS, STREAK_LEN, formatPoints, streakSlot } from "@/lib/rank";
import { fill, rankName, rc } from "@/lib/rankI18n";
import { dailyQuiz } from "@/lib/quiz";
import { mc } from "@/lib/missionI18n";
import type { Locale } from "@/lib/types";
import { useRank } from "./RankProvider";

type Props = {
  lang: Locale;
  onClose: () => void;
  onDesign: () => void;
  onMission: () => void;
  onOpenReport: () => void;
  onToast: (message: string) => void;
};

type Outcome = { correct: boolean; timeout: boolean } | null;

const QUIZ_SECONDS = 10;

export default function RankPanel({ lang, onClose, onDesign, onMission, onOpenReport, onToast }: Props) {
  const copy = rc(lang);
  const ui = useRank();
  const { rank, next, pct } = ui.progress;
  const name = rankName(rank.id, lang);

  const quiz = useMemo(() => dailyQuiz(lang, ui.today), [lang, ui.today]);
  const recorded = ui.state.quiz?.date === ui.today ? ui.state.quiz : null;
  const done = Boolean(recorded);

  const [mounted, setMounted] = useState(false);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(QUIZ_SECONDS);
  const [pick, setPick] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const locked = useRef(false);

  useEffect(() => setMounted(true), []);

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

  /* 10초 카운트다운 — '퀴즈 시작'을 누른 뒤에만 흐른다. */
  useEffect(() => {
    if (!started || done || outcome) return;
    if (left <= 0) {
      if (locked.current) return;
      locked.current = true;
      ui.answerQuiz(false);
      setOutcome({ correct: false, timeout: true });
      return;
    }
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [started, done, outcome, left, ui]);

  const choose = (index: number) => {
    if (done || outcome || locked.current) return;
    locked.current = true;
    const correct = index === quiz.answerIndex;
    setPick(index);
    ui.answerQuiz(correct);
    setOutcome({ correct, timeout: false });
    if (correct) onToast(copy.quizRight);
  };

  const checkIn = () => {
    const result = ui.attend();
    if (!result.counted) return;
    const message = result.bonus
      ? fill(copy.attendGotBonus, { n: result.points })
      : fill(copy.attendGot, { n: result.points });
    onToast(message);
  };

  const slot = streakSlot(ui.state, ui.today);
  const filled = ui.attended ? slot : Math.max(0, slot - 1);

  if (!mounted) return null;

  return createPortal(
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={copy.panelTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet mrkSheet">
        <div className="sheetHead">
          <span className="t">{copy.panelTitle}</span>
          <button type="button" className="x" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>

        <div className="sheetBody">
          <div className="mrkHero" style={{ ["--accent" as string]: rank.accent }}>
            <span className="mrkHeroBadge">
              <img src={rank.badge} alt={name} width={84} height={84} decoding="async" />
            </span>
            <div className="mrkHeroText">
              <span className="mrkHeroLv">LV.{rank.level}</span>
              <h2>{name}</h2>
              <div className="mrkHeroPts">
                <b>{formatPoints(ui.state.points)}</b> P
                <span className="mrkHeroLabel">· {copy.pTotal}</span>
              </div>
            </div>
          </div>

          <div className="mrkBar big" aria-hidden="true">
            <i style={{ width: `${pct}%`, background: rank.accent }} />
          </div>
          <div className="mrkBarMeta">
            <span>
              {next
                ? fill(copy.pNextTo, { n: formatPoints(ui.progress.remain) })
                : copy.pMax}
            </span>
            {next ? (
              <span className="mrkBarNext">
                LV.{next.level} {rankName(next.id, lang)}
              </span>
            ) : null}
          </div>

          <p className="mrkLead">{copy.panelLead}</p>

          {/* ── 출석 ── */}
          <h3 className="mrkH3">{copy.attendTitle}</h3>
          <div className="mrkStamps" role="list">
            {Array.from({ length: STREAK_LEN }, (_, index) => {
              const day = index + 1;
              const isFilled = index < filled;
              const isToday = index === slot - 1;
              return (
                <div
                  key={day}
                  role="listitem"
                  className={`mrkStamp ${isFilled ? "on" : ""} ${isToday ? "today" : ""}`}
                  aria-label={fill(copy.stampDay, { n: day })}
                >
                  <span className="mrkStampDot">{isFilled ? "✓" : day}</span>
                  <span className="mrkStampLbl">{fill(copy.stampDay, { n: day })}</span>
                </div>
              );
            })}
          </div>
          <div className="mrkAttendRow">
            <button
              type="button"
              className={`btn mrkAttendBtn ${ui.attended ? "done" : ""}`}
              onClick={checkIn}
              disabled={ui.attended}
            >
              {ui.attended ? copy.attendDone : copy.attendBtn}
            </button>
            <span className="mrkStreak">
              {fill(copy.attendStreak, { n: ui.state.streak })}
            </span>
          </div>
          <p className="mrkNote">{copy.attendBonusLine}</p>

          {/* ── 퀴즈 ── */}
          <h3 className="mrkH3">{`${copy.deckQuiz} · 10s`}</h3>
          <div className="mrkQuiz">
            <div className="mrkQuizTop">
              <span className="mrkQuizTag">{quiz.robotName}</span>
              <span className="mrkQuizNote">{copy.quizLead}</span>
            </div>
            <p className="mrkQuizQ">{quiz.question}</p>

            <div className="mrkOpts" role="group" aria-label={copy.deckQuiz}>
              {quiz.options.map((option, index) => {
                const isAnswer = index === quiz.answerIndex;
                const isPick = pick === index;
                const state = outcome || done
                  ? isAnswer
                    ? "right"
                    : isPick
                      ? "wrong"
                      : ""
                  : "";
                return (
                  <button
                    key={option}
                    type="button"
                    className={`mrkOpt ${state}`}
                    onClick={() => choose(index)}
                    disabled={Boolean(outcome) || done || !started}
                  >
                    <span className="mrkOptKey">{String.fromCharCode(65 + index)}</span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {done || outcome ? (
              <div className={`mrkQuizResult ${recorded?.correct || outcome?.correct ? "good" : "bad"}`}>
                {outcome ? (
                  outcome.correct ? (
                    copy.quizRight
                  ) : outcome.timeout ? (
                    fill(copy.quizTimeout, { answer: quiz.answer })
                  ) : (
                    fill(copy.quizWrong, { answer: quiz.answer })
                  )
                ) : recorded?.correct ? (
                  copy.quizRight
                ) : (
                  fill(copy.quizWrong, { answer: quiz.answer })
                )}
              </div>
            ) : started ? (
              <div className="mrkTimer">
                <span className="mrkTimerBar">
                  <i style={{ width: `${(left / QUIZ_SECONDS) * 100}%` }} />
                </span>
                <b>{fill(copy.quizSecs, { n: left })}</b>
              </div>
            ) : (
              <button type="button" className="btn mrkQuizStart" onClick={() => setStarted(true)}>
                {copy.quizStart} · 10s
              </button>
            )}
            {done ? <p className="mrkNote">{copy.quizDone}</p> : null}
          </div>

          {/* ── 등급표 ── */}
          <h3 className="mrkH3">{copy.tableTitle}</h3>
          <p className="mrkNote">{copy.tableLead}</p>
          <div className="mrkTable">
            {[...RANKS].reverse().map((tier) => {
              const here = tier.id === rank.id;
              const open = ui.state.points >= tier.need;
              return (
                <div key={tier.id} className={`mrkTier tier-${tier.id} ${here ? "on" : ""} ${open ? "" : "locked"}`}>
                  <img src={tier.badge} alt="" width={38} height={38} loading="lazy" decoding="async" />
                  <div className="mrkTierText">
                    <b>
                      LV.{tier.level} {rankName(tier.id, lang)}
                    </b>
                    <span>{fill(copy.tableNeed, { n: formatPoints(tier.need) })}</span>
                  </div>
                  {here ? <span className="mrkTierNow">{copy.tableHere}</span> : null}
                  {!open ? <span className="mrkTierLock" aria-hidden="true">🔒</span> : null}
                </div>
              );
            })}
          </div>

          {/* ── 무료 열람권 ── */}
          <div className={`mrkTicket ${ui.state.tickets > 0 ? "has" : ""}`}>
            <div>
              <b>{copy.ticketTitle}</b>
              <span>
                {ui.state.tickets > 0
                  ? fill(copy.ticketHave, { n: ui.state.tickets })
                  : copy.ticketNone}
              </span>
            </div>
            <button
              type="button"
              className="btn mrkTicketBtn"
              onClick={onOpenReport}
              disabled={ui.state.tickets <= 0}
            >
              {copy.ticketOpen}
            </button>
          </div>

          <button type="button" className="btn mrkDesignBtn" onClick={onDesign}>
            🔧 {copy.deckBuildRobot}
          </button>
          <button type="button" className="btn mrkDesignBtn mission" onClick={onMission}>
            🛰 {mc(lang).msnTitle}
          </button>
          <p className="mrkNote foot">{copy.pointsNote}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
