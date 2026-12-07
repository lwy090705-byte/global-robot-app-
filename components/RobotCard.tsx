"use client";

import { photoOf } from "@/lib/photos";
import { keyLabel, STATUS, t, tx } from "@/lib/i18n";
import { formatPiAmount, isUpcoming, piConversion } from "@/lib/robots";
import type { Locale, Robot } from "@/lib/types";
import { ChevronRightIcon, CompareIcon } from "./icons";
import { SpecIcon, pickSpecs } from "./specIcons";
import WishButton from "./WishButton";
import { rc } from "@/lib/rankI18n";

type Props = {
  robot: Robot;
  lang: Locale;
  piUsd: number | null;
  fav: boolean;
  inCompare: boolean;
  wished: boolean;
  onOpen: (id: string) => void;
  onToggleFav: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onToggleWish: (id: string) => void;
};

export default function RobotCard({
  robot,
  lang,
  piUsd,
  fav,
  inCompare,
  wished,
  onOpen,
  onToggleFav,
  onToggleCompare,
  onToggleWish,
}: Props) {
  const copy = t(lang);
  const market = rc(lang);
  const photo = photoOf(robot.id);
  const pi = piConversion(robot, piUsd);
  const specs = pickSpecs(robot);
  const upcoming = isUpcoming(robot);

  return (
    <article
      className="card"
      role="button"
      tabIndex={0}
      aria-label={`${robot.name} — ${robot.maker}`}
      onClick={() => onOpen(robot.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(robot.id);
        }
      }}
    >
      <div className="art">
        {photo ? (
          <img
            className="ph"
            src={photo.src}
            alt={`${robot.name} — ${robot.maker}`}
            loading="lazy"
            decoding="async"
            width={600}
            height={400}
          />
        ) : null}
        <span className="artShade" aria-hidden="true" />
        {upcoming ? <span className="upcomingBadge">{copy.upcoming}</span> : null}
        {fav ? (
          <span className="favMark" aria-hidden="true">
            ★
          </span>
        ) : null}
        <span className="artWish">
          <WishButton
            active={wished}
            label={market.rmWish}
            activeLabel={market.rmWished}
            onToggle={() => onToggleWish(robot.id)}
          />
        </span>
      </div>

      <div className="body">
        <div className="maker">{robot.maker}</div>
        <h3 className="name">{robot.name}</h3>
        <p className="tagline">{tx(robot.tag, lang)}</p>

        <ul className="hl">
          {specs.map(([key, value]) => (
            <li key={key}>
              <SpecIcon k={key} />
              <span className="k">{keyLabel(key, lang)}</span>
              <span className="v">{tx(value, lang)}</span>
            </li>
          ))}
        </ul>

        <div className="priceRow">
          <span
            className={`price ${robot.price.status}`}
            title={STATUS[robot.price.status][lang]}
          >
            <span className="coin" aria-hidden="true">
              <CoinGlyph />
            </span>
            <span className="amt">{tx(robot.price.amount, lang)}</span>
          </span>
          {pi != null ? (
            <span className="piRef">{copy.piReference.replace("{amount}", formatPiAmount(pi))}</span>
          ) : null}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn primary"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(robot.id);
            }}
          >
            {copy.detail}
            <ChevronRightIcon />
          </button>
          <button
            type="button"
            className={`btn icon ${inCompare ? "on" : ""}`}
            aria-label={inCompare ? copy.inCmp : copy.addCmp}
            aria-pressed={inCompare}
            title={inCompare ? copy.inCmp : copy.addCmp}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(robot.id);
            }}
          >
            <CompareIcon />
          </button>
          <button
            type="button"
            className={`btn icon ${fav ? "on gold" : ""}`}
            aria-label={fav ? copy.faved : copy.fav}
            aria-pressed={fav}
            title={fav ? copy.faved : copy.fav}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav(robot.id);
            }}
          >
            <StarGlyph filled={fav} />
          </button>
        </div>
      </div>
    </article>
  );
}

/** 카드 안에서 쓰는 작은 채움 아이콘 (12~14px에서도 또렷하게) */
function CoinGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <ellipse cx="8" cy="4.4" rx="5" ry="2.3" />
      <path d="M3 4.4v3.4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3V4.4" />
      <path d="M3 7.8v3.4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3V7.8" />
    </svg>
  );
}

function StarGlyph({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.6 14.6 9l5.9.8-4.3 4.1 1 5.9-5.2-2.9-5.2 2.9 1-5.9L3.5 9.8 9.4 9Z" />
    </svg>
  );
}
