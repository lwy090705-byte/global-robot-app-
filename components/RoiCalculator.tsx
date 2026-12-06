"use client";

import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

type Currency = "krw" | "usd";

type Values = {
  cost: number;
  save: number;
  maint: number;
};

type Range = [min: number, max: number, step: number];

/**
 * 통화별 슬라이더 범위와 기본값. 서로 환산하지 않고 각 통화 안에서만 움직인다
 * (환율을 코드에 박아 넣으면 그 숫자가 사실처럼 보이기 때문).
 */
const RANGES: Record<Currency, { cost: Range; save: Range; maint: Range }> = {
  krw: {
    cost: [10000000, 500000000, 10000000],
    save: [500000, 20000000, 250000],
    maint: [0, 5000000, 50000],
  },
  usd: {
    cost: [5000, 400000, 5000],
    save: [500, 20000, 500],
    maint: [0, 5000, 100],
  },
};

const DEFAULTS: Record<Currency, Values> = {
  krw: { cost: 50000000, save: 4000000, maint: 500000 },
  usd: { cost: 50000, save: 4000, maint: 500 },
};

const PRESETS: Record<Currency, number[]> = {
  krw: [20000000, 50000000, 100000000, 300000000],
  usd: [10000, 50000, 100000, 250000],
};

/** 천 단위 쉼표. ICU 차이로 서버·클라이언트 표기가 갈리지 않도록 직접 찍는다. */
function comma(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatMoney(value: number, cur: Currency, lang: Locale): string {
  if (cur === "usd") return `$${comma(Math.abs(value))}`;
  const abs = Math.abs(value);
  // 한국어가 아니면 원화도 기호와 자릿수만으로 보여 준다(억·만원 표기는 한국어 전용).
  if (lang !== "ko") return `₩${comma(abs)}`;
  const eok = Math.floor(abs / 100000000);
  const man = Math.round((abs % 100000000) / 10000);
  if (eok > 0) return man > 0 ? `${eok}억 ${comma(man)}만원` : `${eok}억원`;
  return `${comma(man)}만원`;
}

function formatSigned(value: number, cur: Currency, lang: Locale): string {
  const sign = value < 0 ? "−" : "";
  return `${sign}${formatMoney(value, cur, lang)}`;
}

type Props = {
  lang: Locale;
};

export default function RoiCalculator({ lang }: Props) {
  const copy = t(lang);
  const [cur, setCur] = useState<Currency>(() => (lang === "ko" ? "krw" : "usd"));

  // 언어를 바꾸면 그 언어권에서 익숙한 통화로 다시 맞춘다.
  useEffect(() => {
    setCur(lang === "ko" ? "krw" : "usd");
  }, [lang]);

  const [values, setValues] = useState<Record<Currency, Values>>(() => ({
    krw: { ...DEFAULTS.krw },
    usd: { ...DEFAULTS.usd },
  }));

  const v = values[cur];
  const ranges = RANGES[cur];

  const setValue = (key: keyof Values, next: number) => {
    setValues((prev) => ({ ...prev, [cur]: { ...prev[cur], [key]: next } }));
  };

  const net = v.save - v.maint;
  const months = net > 0 ? v.cost / net : null;
  const years = months != null ? months / 12 : null;
  const annual = net * 12;
  const threeYear = net * 36 - v.cost;
  const recovered = v.cost > 0 ? Math.min(1, Math.max(0, (net * 36) / v.cost)) : 0;

  const monthsText =
    months == null ? "" : months >= 100 ? comma(months) : months.toFixed(1);
  const yearsText = years == null ? "" : years >= 10 ? years.toFixed(0) : years.toFixed(1);

  const fields: Array<{ key: keyof Values; label: string; range: Range }> = [
    { key: "cost", label: copy.roiCost, range: ranges.cost },
    { key: "save", label: copy.roiSave, range: ranges.save },
    { key: "maint", label: copy.roiMaint, range: ranges.maint },
  ];

  return (
    <section className="roiCard" aria-label={copy.roiTitle}>
      <div className="roiHead">
        <h3>{copy.roiTitle}</h3>
        <div className="roiCur" role="group" aria-label={copy.roiCurrency}>
          {(["krw", "usd"] as Currency[]).map((code) => (
            <button
              key={code}
              type="button"
              className={cur === code ? "on" : ""}
              onClick={() => setCur(code)}
              aria-pressed={cur === code}
            >
              {code === "krw" ? copy.roiKrw : copy.roiUsd}
            </button>
          ))}
        </div>
      </div>
      <p className="roiLead">{copy.roiLead}</p>

      {fields.map((field) => {
        const [min, max, step] = field.range;
        const id = `roi-${field.key}`;
        return (
          <div className="roiField" key={field.key}>
            <div className="roiRow">
              <label htmlFor={id}>{field.label}</label>
              <b>{formatMoney(v[field.key], cur, lang)}</b>
            </div>
            <input
              id={id}
              type="range"
              min={min}
              max={max}
              step={step}
              value={v[field.key]}
              onChange={(e) => setValue(field.key, Number(e.target.value))}
              aria-valuetext={formatMoney(v[field.key], cur, lang)}
            />
            {field.key === "cost" ? (
              <div className="roiPresets">
                {PRESETS[cur].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`roiPreset ${v.cost === preset ? "on" : ""}`}
                    onClick={() => setValue("cost", preset)}
                    aria-pressed={v.cost === preset}
                  >
                    {formatMoney(preset, cur, lang)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}

      <div className="roiMonthly">
        <span>{copy.roiMonthlyNet}</span>
        <b>{formatSigned(net, cur, lang)}</b>
      </div>

      <div className="roiResults">
        <div className="roiStat main">
          <span>{copy.roiPayback}</span>
          <b>
            {monthsText
              ? copy.roiMonths.replace("{n}", monthsText)
              : copy.roiNoPayback}
          </b>
          {monthsText ? <i>{copy.roiYears.replace("{n}", yearsText)}</i> : null}
        </div>
        <div className="roiStat">
          <span>{copy.roiAnnual}</span>
          <b>{formatSigned(annual, cur, lang)}</b>
        </div>
        <div className="roiStat">
          <span>{copy.roiThree}</span>
          <b>{formatSigned(threeYear, cur, lang)}</b>
        </div>
      </div>

      {months == null ? <p className="roiWarn">{copy.roiNoPaybackNote}</p> : null}

      <div className="roiBarWrap">
        <div className="roiBarTop">
          <span>{copy.roiBar}</span>
          <b>{Math.round(recovered * 100)}%</b>
        </div>
        <div
          className="roiBar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(recovered * 100)}
          aria-label={copy.roiBar}
        >
          <i style={{ width: `${recovered * 100}%` }} />
        </div>
      </div>

      <p className="roiNote">{copy.roiNote}</p>
    </section>
  );
}
