"use client";

import CompareView from "./CompareView";
import RobotCard from "./RobotCard";
import { t } from "@/lib/i18n";
import type { PiPriceState } from "@/lib/piPrice";
import type { Locale, Robot } from "@/lib/types";

export type SavedSeg = "compare" | "fav";

type Props = {
  seg: SavedSeg;
  onSeg: (seg: SavedSeg) => void;
  saved: Robot[];
  compareRobots: Robot[];
  lang: Locale;
  piPrice: PiPriceState;
  premium: boolean;
  limit: number;
  onOpenStore: () => void;
  onRemove: (id: string) => void;
  onGoHome: () => void;
  onOpen: (id: string) => void;
  onToggleFav: (id: string) => void;
  onToggleCompare: (id: string) => void;
  wishes: string[];
  onToggleWish: (id: string) => void;
};

/**
 * 비교·찜 탭 — 비교함과 찜 목록을 한 탭 안에서 세그먼트로 전환한다.
 * 각 화면은 기존 CompareView·찜 그리드를 그대로 쓰고, 위에 토글만 얹었다.
 */
export default function SavedView({
  seg,
  onSeg,
  saved,
  compareRobots,
  lang,
  piPrice,
  premium,
  limit,
  onOpenStore,
  onRemove,
  onGoHome,
  onOpen,
  onToggleFav,
  onToggleCompare,
  wishes,
  onToggleWish,
}: Props) {
  const copy = t(lang);

  return (
    <div className="savedWrap">
      <div className="seg" role="tablist" aria-label={copy.savedTitle}>
        <button
          type="button"
          role="tab"
          aria-selected={seg === "compare"}
          className={`segBtn ${seg === "compare" ? "on" : ""}`}
          onClick={() => onSeg("compare")}
        >
          <span className="segIco" aria-hidden="true">
            ⇄
          </span>
          {copy.segCompare}
          <b>{compareRobots.length}</b>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={seg === "fav"}
          className={`segBtn ${seg === "fav" ? "on" : ""}`}
          onClick={() => onSeg("fav")}
        >
          <span className="segIco star" aria-hidden="true">
            ★
          </span>
          {copy.segSaved}
          <b>{saved.length}</b>
        </button>
      </div>

      {seg === "compare" ? (
        <CompareView
          robots={compareRobots}
          lang={lang}
          piPrice={piPrice}
          premium={premium}
          limit={limit}
          onOpenStore={onOpenStore}
          onRemove={onRemove}
          onGoHome={onGoHome}
        />
      ) : saved.length ? (
        <>
          <div className="panel slim">
            <h2>
              {copy.favOn} · {saved.length}
            </h2>
            <p className="lead">{copy.favLead}</p>
          </div>
          <div className="grid">
            {saved.map((robot) => (
              <RobotCard
                key={robot.id}
                robot={robot}
                lang={lang}
                piUsd={piPrice.usd}
                fav
                inCompare={compareRobots.some((r) => r.id === robot.id)}
                wished={wishes.includes(robot.id)}
                onOpen={onOpen}
                onToggleFav={onToggleFav}
                onToggleCompare={onToggleCompare}
                onToggleWish={onToggleWish}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="panel">
          <div className="empty">
            <div className="ico">☆</div>
            <h3>{copy.favEmptyT}</h3>
            <p>{copy.favEmptyP}</p>
            <button type="button" className="btn" onClick={onGoHome}>
              {copy.goHome}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
