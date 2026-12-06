import { CATS, STATUS } from "./i18n";
import { fill, rc } from "./rankI18n";
import { ROBOTS } from "./robots";
import type { CategoryId, Locale, PriceStatus } from "./types";

/**
 * 오늘의 로봇 퀴즈.
 *
 * 20종 데이터(robots.json)만으로 만들 수 있는 문제를 날짜로 순환시킨다.
 * 같은 날에는 언어와 기기가 달라도 같은 문제가 나오고, 정답은 데이터에서만 나온다.
 */

export type QuizKind = "maker" | "category" | "status";

export type DailyQuiz = {
  robotId: string;
  robotName: string;
  maker: string;
  kind: QuizKind;
  question: string;
  options: string[];
  answerIndex: number;
  answer: string;
};

function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86400000);
}

/** 문자열 시드 → 0~1 난수 (mulberry32). 같은 날 같은 결과를 재현한다. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const KINDS: QuizKind[] = ["maker", "category", "status"];

export function dailyQuiz(lang: Locale, dateKey: string): DailyQuiz {
  const day = dayNumber(dateKey);
  const robot = ROBOTS[day % ROBOTS.length];
  const kind = KINDS[Math.floor(day / ROBOTS.length) % KINDS.length];
  const rand = seeded(day * 31 + robot.id.length);
  const copy = rc(lang);

  let question = "";
  let answer = "";
  let distractors: string[] = [];

  if (kind === "maker") {
    question = fill(copy.quizQmaker, { name: robot.name });
    answer = robot.maker;
    const makers = Array.from(new Set(ROBOTS.map((r) => r.maker))).filter((m) => m !== robot.maker);
    distractors = shuffle(makers, rand).slice(0, 3);
  } else if (kind === "category") {
    question = fill(copy.quizQcat, { name: robot.name });
    answer = CATS[robot.cat as CategoryId][lang];
    distractors = shuffle(
      (["humanoid", "home", "industrial", "companion", "special"] as CategoryId[])
        .filter((id) => id !== robot.cat)
        .map((id) => CATS[id][lang]),
      rand,
    ).slice(0, 3);
  } else {
    question = fill(copy.quizQstatus, { name: robot.name });
    answer = STATUS[robot.price.status as PriceStatus][lang];
    distractors = shuffle(
      (["official", "target", "quote", "undisclosed", "discontinued"] as PriceStatus[])
        .filter((id) => id !== robot.price.status)
        .map((id) => STATUS[id][lang]),
      rand,
    ).slice(0, 3);
  }

  // 보기 순서도 날짜로 고정한다.
  const options = shuffle([answer, ...distractors], seeded(day * 17 + robot.id.length));
  return {
    robotId: robot.id,
    robotName: robot.name,
    maker: robot.maker,
    kind,
    question,
    options,
    answerIndex: options.indexOf(answer),
    answer,
  };
}
