"use client";

import { CATS, STATUS, keyLabel, t, tx } from "@/lib/i18n";
import { photoOf } from "@/lib/photos";
import { formatPiAmount, piConversion } from "@/lib/robots";
import type { PiPriceState } from "@/lib/piPrice";
import type { Locale, Robot } from "@/lib/types";

const ORDER = [
  "height", "size", "weight", "dof", "payload", "lift", "carry", "battery", "runtime", "charge",
  "speed", "reach", "range", "stair", "sensor", "vision", "lidar", "camera", "display", "hands",
  "hand", "arm", "suction", "mop", "dock", "bag", "nav", "ip", "temp", "ai", "compute", "repeat",
  "safety", "cert", "os", "plan", "net", "modes", "release", "rate", "status",
];

type Props = {
  robots: Robot[];
  lang: Locale;
  piPrice: PiPriceState;
  onRemove: (id: string) => void;
  onGoHome: () => void;
};

export default function CompareView({ robots, lang, piPrice, onRemove, onGoHome }: Props) {
  const copy = t(lang);

  if (robots.length === 0) {
    return (
      <div className="panel">
        <div className="empty">
          <div className="ico">⇄</div>
          <h3>{copy.cmpEmptyT}</h3>
          <p>{copy.cmpEmptyP}</p>
          <button type="button" className="btn" onClick={onGoHome}>
            {copy.goHome}
          </button>
        </div>
      </div>
    );
  }

  const keys: string[] = [];
  robots.forEach((r) => {
    r.specs.forEach(([key]) => {
      if (!keys.includes(key)) keys.push(key);
    });
  });
  keys.sort((a, b) => {
    const ia = ORDER.indexOf(a);
    const ib = ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  return (
    <div className="panel">
      <h2>{copy.cmpTitle}</h2>
      <p className="lead">{copy.cmpLead}</p>
      {robots.length < 2 ? <div className="cmpHint">＋ {copy.cmpNeed}</div> : null}

      <div className="cmpWrap">
        <table className="cmp">
          <thead>
            <tr>
              <th aria-hidden="true" />
              {robots.map((r) => {
                const photo = photoOf(r.id);
                return (
                  <th key={r.id}>
                    <div className="h">
                      {photo ? (
                        <img
                          className="th"
                          src={photo.src}
                          alt={`${r.name} — ${r.maker}`}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                      <b>{r.name}</b>
                      <span>{r.maker}</span>
                    </div>
                    <button type="button" className="rm" onClick={() => onRemove(r.id)}>
                      {copy.remove}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>{copy.rowPrice}</th>
              {robots.map((r) => {
                const pi = piConversion(r, piPrice.usd);
                return (
                  <td key={r.id}>
                    <span className={`price ${r.price.status}`}>
                      <span className="dot" />
                      {tx(r.price.badge, lang)}
                    </span>
                    <div style={{ marginTop: 5, fontSize: 11.5, fontWeight: 700 }}>
                      {tx(r.price.amount, lang)}
                    </div>
                    {pi != null ? (
                      <div className="piRef" style={{ marginTop: 3 }}>
                        {copy.piReference.replace("{amount}", formatPiAmount(pi))}
                      </div>
                    ) : null}
                  </td>
                );
              })}
            </tr>
            <tr>
              <th>{copy.rowStatus}</th>
              {robots.map((r) => (
                <td key={r.id}>{STATUS[r.price.status][lang]}</td>
              ))}
            </tr>
            <tr>
              <th>{copy.rowMaker}</th>
              {robots.map((r) => (
                <td key={r.id}>{r.maker}</td>
              ))}
            </tr>
            <tr>
              <th>{copy.rowCat}</th>
              {robots.map((r) => (
                <td key={r.id}>{CATS[r.cat][lang]}</td>
              ))}
            </tr>
            {keys.map((key) => (
              <tr key={key}>
                <th>{keyLabel(key, lang)}</th>
                {robots.map((r) => {
                  const spec = r.specs.find(([k]) => k === key);
                  return <td key={r.id}>{spec ? tx(spec[1], lang) : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="noteBox">{copy.note}</div>
    </div>
  );
}
