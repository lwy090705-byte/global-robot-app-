"use client";

import { useCallback, useEffect, useState } from "react";
import newsFile from "@/data/robot-news.json";
import { t, tx } from "@/lib/i18n";
import {
  formatNewsDate,
  sourceKind,
  translateUrl,
  type CuratedNewsItem,
  type NewsItem,
  type NewsResponse,
} from "@/lib/news";
import type { Locale } from "@/lib/types";
import { ExternalIcon, RefreshIcon } from "./icons";

const CURATED = newsFile.curated as CuratedNewsItem[];

type Props = { lang: Locale };

/**
 * 뉴스 화면.
 * 실시간 피드는 선택한 언어로 받아 오고(/api/robot-news?lang=xx),
 * 영문 기사가 섞여 오면 '번역 보기' 링크를 함께 붙인다.
 */
export default function NewsView({ lang }: Props) {
  const copy = t(lang);
  const [items, setItems] = useState<NewsItem[]>([]);
  const [live, setLive] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    async (refresh: boolean) => {
      setLoading(true);
      try {
        const query = `lang=${encodeURIComponent(lang)}${refresh ? `&refresh=${Date.now()}` : ""}`;
        const res = await fetch(`/api/robot-news?${query}`, refresh ? { cache: "no-store" } : undefined);
        if (!res.ok) throw new Error(`robot-news ${res.status}`);
        const data = (await res.json()) as NewsResponse;
        setItems(Array.isArray(data.items) ? data.items : []);
        setLive(Boolean(data.live));
        setUpdatedAt(typeof data.updatedAt === "string" ? data.updatedAt : null);
        setFailed(false);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [lang],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  const [feature, ...rest] = CURATED;
  /** 손으로 큐레이션한 소식은 ko·en 만 번역되어 있어, 그 외 언어에서는 실시간 피드만 보여 준다. */
  const showCurated = lang === "ko" || lang === "en";

  return (
    <div className="newsWrap">
      <section className="panel newsHead">
        <div className="newsHeadTop">
          <h2>{copy.newsTitle}</h2>
          <span className="newsHeadMeta">
            <span className="newsPulse" aria-hidden="true" />
            {copy.newsAuto}
          </span>
        </div>
        <p className="lead">{copy.newsLead}</p>
      </section>

      {/* ── 금주의 주목 소식 (정적 큐레이션) ── */}
      {showCurated ? (
        <section className="newsCurated" aria-label={tx(newsFile.curatedTitle, lang)}>
          <div className="curTop">
            <span className="curBadge">✧ {tx(newsFile.curatedTitle, lang)}</span>
            <time className="curStamp" dateTime={newsFile.updated}>
              {newsFile.updated.replaceAll("-", ".")}
            </time>
          </div>
          <p className="curNote">{tx(newsFile.curatedNote, lang)}</p>

          {feature ? (
            <a className="curFeature" href={feature.url} target="_blank" rel="noopener noreferrer">
              <span className="curTag">{tx(feature.tag, lang)}</span>
              <h3>{tx(feature.title, lang)}</h3>
              <p>{tx(feature.summary, lang)}</p>
              <span className="curMeta">
                <b>{feature.source}</b>
                <i aria-hidden="true">·</i>
                <time dateTime={feature.publishedAt}>{formatNewsDate(feature.publishedAt, lang)}</time>
                <i aria-hidden="true">·</i>
                <span className="curOpen">
                  {copy.newsOpen} <ExternalIcon />
                </span>
              </span>
            </a>
          ) : null}

          {rest.length ? (
            <ul className="curList">
              {rest.map((item) => (
                <li key={item.id}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    <span className="curTag sm">{tx(item.tag, lang)}</span>
                    <span className="curRowTitle">{tx(item.title, lang)}</span>
                    <span className="curRowDate">{formatNewsDate(item.publishedAt, lang)}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {/* ── 실시간 글로벌 피드 ── */}
      <section className="newsLive" aria-label={copy.newsLive}>
        <div className="newsLiveTop">
          <div>
            <h2>
              <span className="liveDot" aria-hidden="true" />
              {copy.newsLive}
            </h2>
            <p className="newsLiveNote">
              {copy.newsLiveNote}
              {items.length ? ` · ${copy.newsCount.replace("{n}", String(items.length))}` : ""}
              {updatedAt ? ` · ${copy.newsUpdated} ${formatNewsDate(updatedAt, lang)}` : ""}
            </p>
          </div>
          <button
            type="button"
            className={`newsRefresh ${loading ? "busy" : ""}`}
            onClick={() => void load(true)}
            disabled={loading}
            aria-label={copy.newsRefresh}
          >
            <RefreshIcon />
            <span>{copy.newsRefresh}</span>
          </button>
        </div>

        {!live && items.length ? <p className="newsBackupNote">{copy.newsBackup}</p> : null}

        {loading && items.length === 0 ? (
          <div className="newsSkeleton" aria-hidden="true">
            <i />
            <i />
            <i />
            <p>{copy.newsLoading}</p>
          </div>
        ) : null}

        {!loading && failed && items.length === 0 ? (
          <div className="newsError">
            <div className="ico">📡</div>
            <h3>{copy.newsError}</h3>
            <button type="button" className="btn" onClick={() => void load(true)}>
              {copy.newsRetry}
            </button>
          </div>
        ) : null}

        {!loading && !failed && items.length === 0 ? (
          <div className="newsError">
            <div className="ico">🗞️</div>
            <h3>{copy.newsEmpty}</h3>
            <button type="button" className="btn" onClick={() => void load(true)}>
              {copy.newsRetry}
            </button>
          </div>
        ) : null}

        <div className="newsList">
          {items.map((item) => (
            <article className="newsItem" key={item.id}>
              <div className="newsMetaRow">
                <span className={`newsSrc ${sourceKind(item.source)}`}>{item.source}</span>
                <time dateTime={item.publishedAt}>{formatNewsDate(item.publishedAt, lang)}</time>
              </div>
              <h3>{item.title}</h3>
              {item.summary ? <p>{item.summary}</p> : null}
              <div className="newsLinks">
                <a className="newsLink" href={item.url} target="_blank" rel="noopener noreferrer">
                  {copy.newsOpen}
                  <ExternalIcon />
                </a>
                {item.feedLang && item.feedLang !== lang ? (
                  <a
                    className="newsLink translate"
                    href={translateUrl(item.url, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {copy.newsTranslate}
                    <ExternalIcon />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
