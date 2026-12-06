"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  attend as attendFn,
  awardAction,
  dateKey,
  emptyRankState,
  loadRankState,
  quizDoneToday,
  rankFor,
  rankProgress,
  saveRankState,
  submitQuiz,
  useTicket as spendTicket,
  type AttendResult,
  type QuizResult,
  type RankProgress,
  type RankState,
} from "@/lib/rank";

type RankContextValue = {
  /** localStorage를 읽기 전에는 false — 첫 화면에서 숫자가 깜빡이지 않게 쓴다 */
  ready: boolean;
  state: RankState;
  today: string;
  progress: RankProgress;
  /** 현재 등급 번호 (6=입문 ~ 1=최고) */
  level: number;
  attended: boolean;
  quizDone: boolean;
  attend: () => AttendResult;
  answerQuiz: (correct: boolean) => QuizResult;
  /** 상세·비교·설계 열람 활동 적립. 받은 포인트(0~20)를 돌려준다. */
  award: () => number;
  /** 무료 리포트 열람권 1장 사용. 남은 장이 없으면 false */
  consumeTicket: () => boolean;
};

const RankContext = createContext<RankContextValue | null>(null);

export function RankProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RankState>(emptyRankState);
  const [today, setToday] = useState(() => dateKey());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadRankState());
    setToday(dateKey());
    setReady(true);
    // 자정을 넘긴 채 앱을 켜 두어도 날짜가 따라가게 한다.
    const sync = () => setToday(dateKey());
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(sync, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);

  const commit = useCallback((next: RankState) => {
    setState(next);
    saveRankState(next);
  }, []);

  const attend = useCallback(() => {
    const result = attendFn(state, dateKey());
    if (result.counted) commit(result.state);
    return result;
  }, [state, commit]);

  const answerQuiz = useCallback(
    (correct: boolean) => {
      const result = submitQuiz(state, dateKey(), correct);
      if (result.counted) commit(result.state);
      return result;
    },
    [state, commit],
  );

  const award = useCallback(() => {
    const result = awardAction(state, dateKey());
    if (result.points > 0) commit(result.state);
    return result.points;
  }, [state, commit]);

  const consumeTicket = useCallback(() => {
    const next = spendTicket(state);
    if (!next) return false;
    commit(next);
    return true;
  }, [state, commit]);

  const value = useMemo<RankContextValue>(() => {
    const progress = rankProgress(state.points);
    return {
      ready,
      state,
      today,
      progress,
      level: rankFor(state.points).level,
      attended: state.last === today,
      quizDone: quizDoneToday(state, today),
      attend,
      answerQuiz,
      award,
      consumeTicket,
    };
  }, [ready, state, today, attend, answerQuiz, award, consumeTicket]);

  return <RankContext.Provider value={value}>{children}</RankContext.Provider>;
}

export function useRank(): RankContextValue {
  const value = useContext(RankContext);
  if (!value) throw new Error("useRank must be used inside RankProvider");
  return value;
}
