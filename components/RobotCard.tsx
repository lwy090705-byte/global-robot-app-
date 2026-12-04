"use client";

import { photoOf } from "@/lib/photos";
import { formatPiAmount, usdToPi } from "@/lib/robots";
import { STATUS, t, tx } from "@/lib/i18n";import type { Locale, Robot } from "@/lib/types";
import { CheckIcon, CompareIcon } from "./icons";

type Props = {
  robot: Robot;
  lang: Locale;
  piUsd: number | null;
  fav: boolean;
  inCompare: boolean;
  onOpen: (id: string) => void;
  onToggleFav: (id: string) => void;
  onToggleCompare: (id: string) => void;
};

export default function RobotCard({
  robot,
  lang,
  piUsd,
  fav,
  inCompare,
  onOpen,
  onToggleFav,
  onToggleCompare,
}: Props) {
  const copy = t(lang);
  const photo = photoOf(robot.id);
  const pi = usdToPi(robot.price.usd, piUsd);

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
        {fav ? <span className="favMark" aria-hidden="true">★</span> : null}
      </div>

      <div className="body">
        <div className="maker">{robot.maker}</div>
        <h3 className="name">{robot.name}</h3>
        <div className="tagline">{tx(robot.tag, lang)}</div>

        <ul className="hl">
          {robot.highlights.map((h) => (
            <li key={h.ko}>
              <CheckIcon />
              <span>{tx(h, lang)}</span>
            </li>
          ))}
        </ul>

        <div className="priceRow">
          <span className={`price ${robot.price.status}`} title={STATUS[robot.price.status][lang]}>
            <span className="dot" />
            {tx(robot.price.badge, lang)}
          </span>
          {pi != null ? (
            <span className="piRef">{copy.piReference.replace("{amount}", formatPiAmount(pi))}</span>
          ) : null}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(robot.id);
            }}
          >
            {copy.detail}
          </button>
          <button
            type="button"
            className={`btn ghost ${inCompare ? "on" : ""}`}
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
            className={`btn ghost ${fav ? "on" : ""}`}
            aria-label={fav ? copy.faved : copy.fav}
            aria-pressed={fav}
            title={fav ? copy.faved : copy.fav}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav(robot.id);
            }}
          >
            <span style={{ color: fav ? "#ffe27a" : "#bfe0ff", fontSize: 13, lineHeight: 1 }}>
              {fav ? "★" : "☆"}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
