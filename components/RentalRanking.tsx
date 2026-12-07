"use client";

import { useMemo } from "react";
import { photoOf } from "@/lib/photos";
import { ROBOTS } from "@/lib/robots";
import { demandRanking, scorePct, type RentalState } from "@/lib/rentalMarket";
import { rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import WishButton from "./WishButton";

/**
 * 렌탈 희망 인기순위 — TrendView 안에 들어가는 섹션.
 *
 * 빌려보고 싶어요를 누르거나 찜·비교·상세 열람이 생기면 그 자리에서 점수가
 * 다시 계산되어 순위가 바로 바뀐다(기기 저장 기록만 사용, 서버 없음).
 */

type Props = {
  lang: Locale;
  rental: RentalState;
  favs: string[];
  compare: string[];
  onToggleWish: (id: string) => void;
  onOpenRobot: (id: string) => void;
};

const TOP = 8;

export default function RentalRanking({ lang, rental, favs, compare, onToggleWish, onOpenRobot }: Props) {
  const copy = rc(lang);
  const rows = useMemo(() => demandRanking(rental, favs, compare), [rental, favs, compare]);
  const top = rows.slice(0, TOP);
  const max = rows[0]?.score ?? 0;
  const empty = rows.every((row) => row.score === 0);

  return (
    <section className="rmRank" aria-label={copy.rmRankTitle}>
      <div className="rmRankHead">
        <h3>{copy.rmRankTitle}</h3>
        <span className={`rmRankBadge ${rental.wishes.length > 0 ? "on" : ""}`}>
          ♥ {copy.rmTotal.replace("{n}", String(rental.wishes.length))}
        </span>
      </div>
      <p className="rmRankLead">{copy.rmRankLead}</p>
      {empty ? <p className="rmRankEmpty">{copy.rmRankEmpty}</p> : null}

      <ol className="rmList">
        {top.map((row, index) => {
          const robot = ROBOTS.find((item) => item.id === row.id);
          if (!robot) return null;
          const photo = photoOf(robot.id);
          return (
            <li key={row.id} className={row.wish ? "on" : ""}>
              <span className="rmNo" aria-hidden="true">
                {index + 1}
              </span>
              <button type="button" className="rmWho" onClick={() => onOpenRobot(robot.id)}>
                <span className="rmThumb">
                  {photo ? <img src={photo.src} alt="" loading="lazy" decoding="async" /> : null}
                </span>
                <span className="rmNameBox">
                  <b>{robot.name}</b>
                  <i>{robot.maker}</i>
                  <span className="rmBar" aria-hidden="true">
                    <span style={{ width: `${scorePct(row.score, max)}%` }} />
                  </span>
                </span>
              </button>
              <span className="rmScore" aria-label={copy.rmScore.replace("{n}", String(row.score))}>
                {row.score}
              </span>
              <WishButton
                active={row.wish}
                label={copy.rmWish}
                activeLabel={copy.rmWished}
                onToggle={() => onToggleWish(robot.id)}
              />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
