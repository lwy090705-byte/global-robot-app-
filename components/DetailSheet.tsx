"use client";

import { useEffect } from "react";
import { CATS, STATUS, keyLabel, t, tx } from "@/lib/i18n";
import { photoOf } from "@/lib/photos";
import { DATA_UPDATED, formatPiAmount, formatUsdRate, piConversion } from "@/lib/robots";
import type { PiPriceState } from "@/lib/piPrice";
import { youtubeEmbedUrl, youtubeWatchUrl, videoOf } from "@/lib/videos";
import {
  affiliateEnabled,
  affiliateRel,
  amazonSearchUrl,
  coupangSearchUrl,
  searchTerm,
} from "@/lib/affiliate";
import type { Locale, Robot } from "@/lib/types";
import { CameraIcon, CompareIcon, ExternalIcon, PlayIcon, StarIcon } from "./icons";
import WishButton from "./WishButton";
import { rc } from "@/lib/rankI18n";

type Props = {
  robot: Robot;
  lang: Locale;
  piPrice: PiPriceState;
  fav: boolean;
  inCompare: boolean;
  wished: boolean;
  onClose: () => void;
  onToggleFav: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onToggleWish: (id: string) => void;
};

export default function DetailSheet({
  robot,
  lang,
  piPrice,
  fav,
  inCompare,
  wished,
  onClose,
  onToggleFav,
  onToggleCompare,
  onToggleWish,
}: Props) {
  const copy = t(lang);
  const market = rc(lang);
  const photo = photoOf(robot.id);
  const video = videoOf(robot.id);
  const pi = piConversion(robot, piPrice.usd);
  const term = searchTerm(robot.name, robot.maker);
  const affOn = affiliateEnabled();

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

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${robot.name} — ${copy.kicker}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet">
        <div className="sheetHead">
          <span className="t">{copy.kicker}</span>
          <button type="button" className="x" onClick={onClose} aria-label={copy.close}>
            ×
          </button>
        </div>

        {photo ? (
          <div className="sheetArt">
            <img src={photo.src} alt={`${robot.name} — ${robot.maker}`} width={600} height={400} />
          </div>
        ) : null}

        <div className="sheetBody">
          {photo ? (
            <p className="photoCredit">
              <CameraIcon />
              <span>
                <b>{copy.photoCredit}</b> · {tx(photo.credit, lang)}
                {photo.author ? ` · ${photo.author}` : ""}
                {photo.license ? (
                  <>
                    {" · "}
                    {photo.licenseUrl ? (
                      <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">
                        {photo.license}
                      </a>
                    ) : (
                      photo.license
                    )}
                  </>
                ) : null}
              </span>
            </p>
          ) : null}

          <div className="maker">
            {robot.maker} · {CATS[robot.cat][lang]}
          </div>
          <h2>{robot.name}</h2>
          <div className="tg">{tx(robot.tag, lang)}</div>

          <div className="priceCard">
            <div className="top">
              <span className={`price ${robot.price.status}`}>
                <span className="dot" />
                {tx(robot.price.badge, lang)}
              </span>
              <span className="amt">{tx(robot.price.amount, lang)}</span>
            </div>

            {pi != null ? (
              <div className="piBox">
                <span className="big">
                  {copy.piReference.replace("{amount}", formatPiAmount(pi))}
                </span>
                <span className="rate">
                  {copy.piRateLine.replace("{rate}", formatUsdRate(piPrice.usd ?? 0))}
                  {piPrice.source ? ` · ${piPrice.source}` : ""}
                </span>
                <span className="rate">{copy.piNote}</span>
              </div>
            ) : piPrice.status === "failed" ? (
              <p style={{ margin: "7px 0 0", fontSize: 10.5, color: "#ffdb96" }}>
                {copy.piUnavailable}
              </p>
            ) : null}

            <p>{tx(robot.price.note, lang)}</p>
            <div className="src">
              <span className="srcTag">{copy.source}</span> · {tx(robot.price.source, lang)}
            </div>
          </div>

          <div className="filterLabel" style={{ margin: "0 0 7px" }}>
            {copy.specs}
          </div>
          <div className="specGrid">
            {robot.specs.map(([key, value]) => (
              <div className="spec" key={key}>
                <span className="k">{keyLabel(key, lang)}</span>
                <span className="v">{tx(value, lang)}</span>
              </div>
            ))}
          </div>

          {video ? (
            <div className="videoCard">
              <div className="frame">
                <iframe
                  src={youtubeEmbedUrl(video.youtubeId)}
                  title={tx(video.title, lang)}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <div className="videoMeta">
                <p className="vt">
                  <PlayIcon /> {tx(video.title, lang)}
                </p>
                <p className="vsub">
                  {copy.videoBy} · {video.channel}
                  {video.year ? ` · ${video.year}` : ""} ·{" "}
                  <a href={youtubeWatchUrl(video.youtubeId)} target="_blank" rel="noopener noreferrer">
                    {copy.watchOnYoutube}
                  </a>
                </p>
                {video.note ? <p className="videoNote">{tx(video.note, lang)}</p> : null}
                <p className="vsub" style={{ opacity: 0.75 }}>
                  {copy.videoVerified}
                </p>
              </div>
            </div>
          ) : null}

          <div className="linkRow">
            <a className="linkBtn" href={robot.url} target="_blank" rel="noopener noreferrer">
              <ExternalIcon />
              {copy.official}
            </a>
          </div>

          <div className="affCard">
            <div className="affTitle">{copy.affTitle}</div>
            <div className="affBtns">
              <a
                className="affBtn coupang"
                href={coupangSearchUrl(term)}
                target="_blank"
                rel={affiliateRel("coupang")}
              >
                <ExternalIcon />
                {copy.affCoupang}
              </a>
              <a
                className="affBtn amazon"
                href={amazonSearchUrl(term)}
                target="_blank"
                rel={affiliateRel("amazon")}
              >
                <ExternalIcon />
                {copy.affAmazon}
              </a>
            </div>
            <p className="affNote">{affOn ? copy.affNote : copy.affNotePlain}</p>
          </div>

          <div className="sheetCtas">
            <WishButton
              variant="cta"
              active={wished}
              label={market.rmWish}
              activeLabel={market.rmWished}
              onToggle={() => onToggleWish(robot.id)}
            />
            <button
              type="button"
              className={`cta ${fav ? "on" : ""}`}
              onClick={() => onToggleFav(robot.id)}
              aria-pressed={fav}
            >
              <StarIcon filled={fav} />
              {fav ? copy.faved : copy.favCta}
            </button>
            <button
              type="button"
              className={`cta primary ${inCompare ? "on" : ""}`}
              onClick={() => onToggleCompare(robot.id)}
              aria-pressed={inCompare}
            >
              <CompareIcon />
              {inCompare ? copy.inCmp : copy.addCmp}
            </button>
          </div>

          <div className="noteBox" style={{ marginTop: 12 }}>
            {copy.noteTitle} · {DATA_UPDATED} · {STATUS[robot.price.status][lang]}
          </div>
        </div>
      </div>
    </div>
  );
}
