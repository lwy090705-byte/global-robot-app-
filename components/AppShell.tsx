"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import RobotCard from "./RobotCard";
import DetailSheet from "./DetailSheet";
import CompareView from "./CompareView";
import TrendView from "./TrendView";
import { PiProvider, usePiEnv } from "./PiProvider";
import { PI_COPY } from "@/lib/piI18n";
import {
  CalendarIcon,
  CoinIcon,
  CompareIcon,
  GlobeMark,
  GridIcon,
  HomeIcon,
  SearchIcon,
  StarIcon,
  TrendIcon,
} from "./icons";
import { CATS, t } from "@/lib/i18n";
import {
  BUDGETS,
  DATA_UPDATED,
  ROBOTS,
  countByBudget,
  pricePass,
  searchHaystack,
} from "@/lib/robots";
import { PI_PRICE_INITIAL, fetchPiPrice, type PiPriceState } from "@/lib/piPrice";
import type { BudgetId } from "@/lib/robots";
import type { CategoryId, Locale } from "@/lib/types";

type View = "home" | "compare" | "trend" | "fav";

const LANG_KEY = "gr_lang";
const FAV_KEY = "gr_favs_v1";
const CMP_KEY = "gr_cmp_v1";
const VIEW_KEY = "gr_view";

/** 무료 찜 한도. 프리미엄 패스는 무제한. */
const FREE_FAV_LIMIT = 5;
/** 무료 비교는 2종, 프리미엄 패스는 4종. */
const CMP_FREE_LIMIT = 2;
const CMP_PREMIUM_LIMIT = 4;

function readList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function AppShell() {
  const pi = usePiEnv();
  const premium = pi.entitlements.premium;
  const cmpLimit = premium ? CMP_PREMIUM_LIMIT : CMP_FREE_LIMIT;
  const [lang, setLang] = useState<Locale>("ko");
  const [view, setView] = useState<View>("home");
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState<BudgetId>("all");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [favs, setFavs] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [piPrice, setPiPrice] = useState<PiPriceState>(PI_PRICE_INITIAL);
  const [ready, setReady] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = t(lang);

  /* ── 저장된 설정·찜·비교 복원 ── */
  useEffect(() => {
    const storedLang = localStorage.getItem(LANG_KEY);
    if (storedLang === "en" || storedLang === "ko") setLang(storedLang);
    setFavs(readList(FAV_KEY));
    setCompare(readList(CMP_KEY).slice(0, CMP_PREMIUM_LIMIT));
    const storedView = sessionStorage.getItem(VIEW_KEY);
    if (storedView === "home" || storedView === "compare" || storedView === "trend" || storedView === "fav") {
      setView(storedView);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }, [favs, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CMP_KEY, JSON.stringify(compare));
  }, [compare, ready]);

  /* 프리미엄 패스가 없으면 비교함을 무료 한도(2종)로 되돌린다 — 저장된 찜은 지우지 않는다. */
  useEffect(() => {
    if (!pi.entitlementsReady || premium) return;
    setCompare((prev) => (prev.length > CMP_FREE_LIMIT ? prev.slice(0, CMP_FREE_LIMIT) : prev));
  }, [pi.entitlementsReady, premium]);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(VIEW_KEY, view);
  }, [view, ready]);

  /* ── Pi 시세 (서버에서 5분 캐시, 실패하면 표시하지 않음) ── */
  useEffect(() => {
    let alive = true;
    const load = () => {
      void fetchPiPrice().then((next) => {
        if (alive) setPiPrice(next);
      });
    };
    load();
    const timer = setInterval(load, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1900);
  }, []);

  const toggleFav = useCallback(
    (id: string) => {
      setFavs((prev) => {
        const has = prev.includes(id);
        if (!has && !premium && prev.length >= FREE_FAV_LIMIT) {
          showToast(PI_COPY.favLimit[lang]);
          return prev;
        }
        showToast(has ? copy.favRemoved : copy.favAdded);
        return has ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [copy.favAdded, copy.favRemoved, lang, premium, showToast],
  );

  const toggleCompare = useCallback(
    (id: string) => {
      setCompare((prev) => {
        if (prev.includes(id)) {
          showToast(copy.cmpRemoved);
          return prev.filter((x) => x !== id);
        }
        if (prev.length >= cmpLimit) {
          showToast(premium ? PI_COPY.cmpLimitPremium[lang] : copy.cmpLimit);
          return prev;
        }
        showToast(copy.cmpAdded);
        return [...prev, id];
      });
    },
    [cmpLimit, copy.cmpAdded, copy.cmpLimit, copy.cmpRemoved, lang, premium, showToast],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ROBOTS.filter((robot) => {
      if (cat !== "all" && robot.cat !== cat) return false;
      if (!pricePass(robot, budget)) return false;
      if (!needle) return true;
      return searchHaystack(robot).includes(needle);
    });
  }, [budget, cat, query]);

  const saved = useMemo(() => ROBOTS.filter((r) => favs.includes(r.id)), [favs]);
  const compareRobots = useMemo(() => ROBOTS.filter((r) => compare.includes(r.id)), [compare]);
  const openRobot = openId ? ROBOTS.find((r) => r.id === openId) ?? null : null;

  const goHome = () => setView("home");

  const onSearch = (value: string) => {
    setQuery(value);
    if (value && view !== "home") setView("home");
  };

  return (
    <>
      <div className="shell">
        <header className="hero">
          <div className="heroMedia" aria-hidden="true">
            <img
              src="/images/hero-robot-bg.jpg"
              alt=""
              width={1672}
              height={941}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <span className="heroVeil" />
          </div>

          <div className="heroInner">
            <div className="lang" role="group" aria-label="Language">
              {(["ko", "en"] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={lang === code ? "on" : ""}
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="heroCopy">
              <div className="heroBrand">
                <span className="heroMark" aria-hidden="true">
                  <GlobeMark />
                </span>
                <div className="wordmark" aria-hidden="true">
                  <span>GLOBAL</span>
                  <span>ROBOT</span>
                </div>
              </div>
              <h1 className="heroTitle">{copy.title}</h1>
              <p className="heroSub">{copy.sub}</p>
              <div className="heroNav">
                <i aria-hidden="true" />
                <span>{copy.heroNav}</span>
                <i aria-hidden="true" />
              </div>
            </div>
          </div>
        </header>

        <section className="searchBar" aria-label={copy.search}>
          <div className="search">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={copy.search}
              aria-label={copy.search}
              autoComplete="off"
            />
            <button
              type="button"
              className={`clear ${query ? "show" : ""}`}
              onClick={() => setQuery("")}
              aria-label={copy.reset}
            >
              ×
            </button>
          </div>
        </section>

        {view === "home" ? (
          <section className="controls" aria-label={`${copy.budget} · ${copy.cat}`}>
            <div className="fblock">
              <div className="filterLabel">
                <CoinIcon />
                {copy.budget}
              </div>
              <div className="chips">
                {BUDGETS.map((id) => {
                  const label =
                    id === "all" ? copy.all : id === "b2b" ? copy.b2b : id === "u2000" ? copy.u2000 : copy.u20000;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`chip ${budget === id ? "on" : ""}`}
                      onClick={() => setBudget(id)}
                      aria-pressed={budget === id}
                    >
                      {label}
                      <span className="n">{id === "all" ? ROBOTS.length : countByBudget(id)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fblock">
              <div className="filterLabel">
                <GridIcon />
                {copy.cat}
              </div>
              <div className="chips">
                {(["all", "humanoid", "home", "industrial", "companion", "special"] as Array<CategoryId | "all">).map(
                  (id) => {
                    const n = id === "all" ? ROBOTS.length : ROBOTS.filter((r) => r.cat === id).length;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`chip ${cat === id ? "on" : ""}`}
                        onClick={() => setCat(id)}
                        aria-pressed={cat === id}
                      >
                        {CATS[id][lang]}
                        <span className="n">{n}</span>
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          </section>
        ) : null}

        {view === "home" ? (
          <div className="metaRow">
            <div className="result" aria-live="polite">
            {view === "home" ? (
              lang === "ko" ? (
                <>
                  <b>{filtered.length}</b>종 표시 · 검색 <b>{ROBOTS.length}</b>종
                </>
              ) : (
                <>
                  Showing <b>{filtered.length}</b> of <b>{ROBOTS.length}</b>
                </>
              )
            ) : view === "fav" ? (
              <>
                {copy.favOn} · {saved.length}
              </>
            ) : null}
            </div>
            <div className="stamp">
              <CalendarIcon />
              {DATA_UPDATED.replaceAll("-", ".")}
            </div>
          </div>
        ) : null}

        <main>
          {view === "home" ? (
            filtered.length ? (
              <div className="grid">
                {filtered.map((robot) => (
                  <RobotCard
                    key={robot.id}
                    robot={robot}
                    lang={lang}
                    piUsd={piPrice.usd}
                    fav={favs.includes(robot.id)}
                    inCompare={compare.includes(robot.id)}
                    onOpen={setOpenId}
                    onToggleFav={toggleFav}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            ) : (
              <div className="panel">
                <div className="empty">
                  <div className="ico">🛰️</div>
                  <h3>{copy.noResultT}</h3>
                  <p>{copy.noResultP}</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setQuery("");
                      setBudget("all");
                      setCat("all");
                    }}
                  >
                    {copy.reset}
                  </button>
                </div>
              </div>
            )
          ) : null}

          {view === "compare" ? (
            <CompareView
              robots={compareRobots}
              lang={lang}
              piPrice={piPrice}
              premium={premium}
              limit={cmpLimit}
              onOpenStore={() => setView("trend")}
              onRemove={(id) => setCompare((prev) => prev.filter((x) => x !== id))}
              onGoHome={goHome}
            />
          ) : null}

          {view === "trend" ? <TrendView lang={lang} piPrice={piPrice} /> : null}

          {view === "fav" ? (
            saved.length ? (
              <>
                <div className="panel slim">
                  <h2>
                    {copy.favOn} · {saved.length}
                  </h2>
                  <p className="lead">
                    {lang === "ko"
                      ? "⋆ 버튼으로 담은 로봇입니다. 비교함에 담아 스펙을 나란히 볼 수도 있어요."
                      : "Robots you starred. Add two of them to compare side by side."}
                  </p>
                </div>
                <div className="grid">
                  {saved.map((robot) => (
                    <RobotCard
                      key={robot.id}
                      robot={robot}
                      lang={lang}
                      piUsd={piPrice.usd}
                      fav
                      inCompare={compare.includes(robot.id)}
                      onOpen={setOpenId}
                      onToggleFav={toggleFav}
                      onToggleCompare={toggleCompare}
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
                  <button type="button" className="btn" onClick={goHome}>
                    {copy.goHome}
                  </button>
                </div>
              </div>
            )
          ) : null}
        </main>
      </div>

      <nav className="dock" aria-label="Main">
        <div className="dockIn">
          {(
            [
              { id: "home" as View, label: copy.home, icon: <HomeIcon />, count: 0 },
              { id: "compare" as View, label: copy.compare, icon: <CompareIcon />, count: compare.length },
              { id: "trend" as View, label: copy.trend, icon: <TrendIcon />, count: 0 },
              { id: "fav" as View, label: copy.favTab, icon: <StarIcon />, count: saved.length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`dockTab ${view === tab.id ? "on" : ""}`}
              onClick={() => setView(tab.id)}
              aria-current={view === tab.id ? "page" : "false"}
            >
              <span className="icwrap">
                {tab.icon}
                {tab.count ? <i className="badge">{tab.count}</i> : null}
              </span>
              <span className="lbl">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {openRobot ? (
        <DetailSheet
          robot={openRobot}
          lang={lang}
          piPrice={piPrice}
          fav={favs.includes(openRobot.id)}
          inCompare={compare.includes(openRobot.id)}
          onClose={() => setOpenId(null)}
          onToggleFav={toggleFav}
          onToggleCompare={toggleCompare}
        />
      ) : null}

      <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}

export default function App() {
  return (
    <PiProvider>
      <AppShell />
    </PiProvider>
  );
}
