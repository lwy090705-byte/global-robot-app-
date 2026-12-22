"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import RobotCard from "./RobotCard";
import DetailSheet from "./DetailSheet";
import TrendView from "./TrendView";
import NewsView from "./NewsView";
import SavedView, { type SavedSeg } from "./SavedView";
import SupportView from "./SupportView";
import BuilderView from "./BuilderView";
import MissionView from "./MissionView";
import MissionBanner from "./MissionBanner";
import PartnerCard from "./PartnerCard";
import RankStrip from "./RankStrip";
import RankPanel from "./RankPanel";
import ReportModal from "./ReportModal";
import SiteFooter from "./SiteFooter";
import IntroSplash from "./IntroSplash";
import VisitTracker from "./VisitTracker";
import RentalBanner from "./RentalBanner";
import { RankProvider, useRank } from "./RankProvider";
import { PiProvider, usePiEnv } from "./PiProvider";
import { PiAdsProvider, usePiAds } from "./PiAdsProvider";
import { PI_COPY } from "@/lib/piI18n";
import {
  CalendarIcon,
  CoinIcon,
  CompareIcon,
  GlobeMark,
  GridIcon,
  HeartIcon,
  HomeIcon,
  NewsIcon,
  RocketIcon,
  SearchIcon,
  TrendIcon,
} from "./icons";
import { CATS, t, tx } from "@/lib/i18n";
import { BUDGETS, DATA_UPDATED, ROBOTS, UPCOMING, countByBudget, isUpcoming, pricePass, searchHaystack } from "@/lib/robots";
import { PI_PRICE_INITIAL, fetchPiPrice, type PiPriceState } from "@/lib/piPrice";
import { bumpOpen, emptyRental, loadRental, saveRental, toggleWish, wishTotal, type RentalState } from "@/lib/rentalMarket";
import { rc } from "@/lib/rankI18n";
import type { BudgetId } from "@/lib/robots";
import { LOCALE_CODES, LOCALE_NAMES, LOCALES, isLocale, type CategoryId, type Locale } from "@/lib/types";

type View = "home" | "saved" | "news" | "trend" | "support" | "design" | "missions";

const LANG_KEY = "gr_lang";
const FAV_KEY = "gr_favs_v1";
const CMP_KEY = "gr_cmp_v1";
const VIEW_KEY = "gr_view";
const SEG_KEY = "gr_saved_seg";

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
  const ads = usePiAds();
  const rank = useRank();
  const premium = pi.entitlements.premium;
  const cmpLimit = premium ? CMP_PREMIUM_LIMIT : CMP_FREE_LIMIT;
  const [lang, setLang] = useState<Locale>("ko");
  const [langOpen, setLangOpen] = useState(false);
  const [langPos, setLangPos] = useState<{ top: number; right: number } | null>(null);
  const langBox = useRef<HTMLDivElement | null>(null);
  const langMenu = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<View>("home");
  const [savedSeg, setSavedSeg] = useState<SavedSeg>("compare");
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState<BudgetId>("all");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [rental, setRental] = useState<RentalState>(emptyRental);
  const [openId, setOpenId] = useState<string | null>(null);
  const [rankOpen, setRankOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [piPrice, setPiPrice] = useState<PiPriceState>(PI_PRICE_INITIAL);
  const [ready, setReady] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = t(lang);

  /* ── 저장된 설정·찜·비교 복원 ── */
  useEffect(() => {
    // 공유된 ?lang= 주소로 들어오면 그 언어를 먼저 따른다(약관·개인정보 화면과 같은 규칙).
    const fromQuery = new URLSearchParams(window.location.search).get("lang");
    const storedLang = localStorage.getItem(LANG_KEY);
    if (isLocale(fromQuery)) setLang(fromQuery);
    else if (isLocale(storedLang)) setLang(storedLang);
    else {
      // 저장된 선택이 없으면 브라우저 언어가 12개국어 안에 있으면 그 언어로 시작한다.
      const browser = (navigator.languages?.[0] || navigator.language || "").slice(0, 2).toLowerCase();
      if (isLocale(browser)) setLang(browser);
    }
    setFavs(readList(FAV_KEY));
    setCompare(readList(CMP_KEY).slice(0, CMP_PREMIUM_LIMIT));
    setRental(loadRental());
    const storedView = sessionStorage.getItem(VIEW_KEY);
    if (
      storedView === "home" ||
      storedView === "saved" ||
      storedView === "news" ||
      storedView === "trend" ||
      storedView === "support" ||
      storedView === "design" ||
      storedView === "missions"
    ) {
      setView(storedView);
    } else if (storedView === "compare") {
      setView("saved");
      setSavedSeg("compare");
    } else if (storedView === "fav") {
      setView("saved");
      setSavedSeg("fav");
    }
    const storedSeg = sessionStorage.getItem(SEG_KEY);
    if (storedSeg === "compare" || storedSeg === "fav") setSavedSeg(storedSeg);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang, ready]);

  /* 언어 선택기 바깥을 누르거나 Esc를 누르면 닫는다. 메뉴는 body로 포털되므로 따로 확인한다. */
  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langBox.current?.contains(target) || langMenu.current?.contains(target)) return;
      setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  /* 메뉴는 히어로의 잘림·검색창 겹침을 피하려고 body로 포털해 버튼 바로 아래에 띄운다. */
  const openLangMenu = () => {
    if (langOpen) {
      setLangOpen(false);
      return;
    }
    const rect = langBox.current?.getBoundingClientRect();
    if (!rect) return;
    setLangPos({ top: rect.bottom + 6, right: Math.max(10, window.innerWidth - rect.right) });
    setLangOpen(true);
  };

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
    sessionStorage.setItem(SEG_KEY, savedSeg);
  }, [view, savedSeg, ready]);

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
          showToast(tx(PI_COPY.favLimit, lang));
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
      if (compare.includes(id)) {
        setCompare((prev) => prev.filter((x) => x !== id));
        showToast(copy.cmpRemoved);
        return;
      }
      if (compare.length >= cmpLimit) {
        showToast(premium ? tx(PI_COPY.cmpLimitPremium, lang) : copy.cmpLimit);
        return;
      }
      setCompare((prev) => [...prev, id]);
      rank.award();
      showToast(copy.cmpAdded);
    },
    [cmpLimit, compare, copy.cmpAdded, copy.cmpLimit, copy.cmpRemoved, lang, premium, rank, showToast],
  );

  /* 로봇 상세를 열면 경험치를 소소하게 적립하고, 렌탈 인기순위의 열람 점수도 올린다. */
  const openRobot = useCallback(
    (id: string) => {
      setOpenId(id);
      rank.award();
      setRental((prev) => {
        const next = bumpOpen(prev, id);
        saveRental(next);
        return next;
      });
    },
    [rank],
  );

  /* 빌려보고 싶어요 — 기기에 저장하고 바로 순위에 반영한다. */
  const toggleWishFor = useCallback(
    (id: string) => {
      const market = rc(lang);
      setRental((prev) => {
        const next = toggleWish(prev, id);
        saveRental(next);
        showToast(next.wishes.includes(id) ? market.rmWished : market.rmWish);
        return next;
      });
    },
    [lang, showToast],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ROBOTS.filter((robot) => {
      if (upcomingOnly && !isUpcoming(robot)) return false;
      if (cat !== "all" && robot.cat !== cat) return false;
      if (!pricePass(robot, budget)) return false;
      if (!needle) return true;
      return searchHaystack(robot).includes(needle);
    });
  }, [budget, cat, query, upcomingOnly]);

  /* 필터를 한 번에 되돌린다 — 0개일 때 눈에 띄는 버튼과 상단 칩이 같이 쓴다. */
  const resetFilters = useCallback(() => {
    setQuery("");
    setBudget("all");
    setCat("all");
    setUpcomingOnly(false);
  }, []);

  const budgetLabel = (id: BudgetId) =>
    id === "all" ? copy.all : id === "b2b" ? copy.b2b : id === "u2000" ? copy.u2000 : copy.u20000;

  const filtersActive =
    query.trim() !== "" || budget !== "all" || cat !== "all" || upcomingOnly;
  const activeFilters = [
    cat !== "all" ? CATS[cat][lang] : null,
    budget !== "all" ? budgetLabel(budget) : null,
    upcomingOnly ? copy.upcoming : null,
    query.trim() ? `“${query.trim()}”` : null,
  ].filter((value): value is string => Boolean(value));

  const saved = useMemo(() => ROBOTS.filter((r) => favs.includes(r.id)), [favs]);
  const compareRobots = useMemo(() => ROBOTS.filter((r) => compare.includes(r.id)), [compare]);
  const openRobots = openId ? ROBOTS.find((r) => r.id === openId) ?? null : null;

  const goHome = () => setView("home");

  const onSearch = (value: string) => {
    setQuery(value);
    if (value && view !== "home") setView("home");
  };

  return (
    <>
      <VisitTracker />
      <div className="shell">
        {view !== "design" && view !== "missions" ? (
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
            <div className="lang" role="group" aria-label={copy.langLabel} ref={langBox}>
              <button
                type="button"
                className="langCurrent"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                onClick={openLangMenu}
              >
                <span className="globe" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <ellipse cx="12" cy="12" rx="4" ry="9" />
                    <path d="M3 12h18" />
                    <path d="M4.6 7.5h14.8M4.6 16.5h14.8" />
                  </svg>
                </span>
                <span className="langName">{LOCALE_NAMES[lang]}</span>
                <span className={`caret ${langOpen ? "up" : ""}`} aria-hidden="true">
                  ▾
                </span>
              </button>
              {langOpen && langPos
                ? createPortal(
                    <div
                      className="langMenu"
                      role="listbox"
                      aria-label={copy.langLabel}
                      ref={langMenu}
                      style={{ position: "fixed", top: langPos.top, right: langPos.right }}
                    >
                      {LOCALES.map((code) => (
                        <button
                          key={code}
                          type="button"
                          role="option"
                          aria-selected={lang === code}
                          className={lang === code ? "on" : ""}
                          onClick={() => {
                            setLang(code);
                            setLangOpen(false);
                          }}
                        >
                          <b>{LOCALE_CODES[code]}</b>
                          <span>{LOCALE_NAMES[code]}</span>
                          <i aria-hidden="true">{lang === code ? "✓" : ""}</i>
                        </button>
                      ))}
                    </div>,
                    document.body,
                  )
                : null}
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
        ) : null}

        {view !== "news" && view !== "support" && view !== "design" && view !== "missions" ? (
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
        ) : null}

        {view === "home" ? (
          <RankStrip
            lang={lang}
            onOpen={() => setRankOpen(true)}
            onDesign={() => setView("design")}
            onToast={showToast}
          />
        ) : null}

        {view === "home" ? <MissionBanner lang={lang} onOpen={() => setView("missions")} /> : null}

        {view === "home" ? (
          <RentalBanner
            variant="home"
            kicker={rc(lang).rmKicker}
            soon={rc(lang).rmSoon}
            title={rc(lang).rmTitle}
            body={rc(lang).rmBody}
            cta={rc(lang).rmCta}
            totalLabel={rc(lang).rmTotal.replace("{n}", String(wishTotal(rental)))}
            wishCount={wishTotal(rental)}
            onOpen={() => setView("trend")}
          />
        ) : null}

        {view === "home" ? <PartnerCard lang={lang} /> : null}

        {view === "home" ? (
          <section className="controls" aria-label={`${copy.budget} · ${copy.cat}`}>
            <div className="fblock">
              <div className="filterLabel">
                <CoinIcon />
                {copy.budget}
              </div>
              <div className="chips">
                {BUDGETS.map((id) => {
                  const label = budgetLabel(id);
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

            <div className="fblock">
              <div className="filterLabel">
                <RocketIcon />
                {copy.releaseFilter}
              </div>
              <div className="chips">
                <button
                  type="button"
                  className={`chip ${upcomingOnly ? "" : "on"}`}
                  onClick={() => setUpcomingOnly(false)}
                  aria-pressed={!upcomingOnly}
                >
                  {copy.all}
                </button>
                <button
                  type="button"
                  className={`chip ${upcomingOnly ? "on" : ""}`}
                  onClick={() => setUpcomingOnly(true)}
                  aria-pressed={upcomingOnly}
                >
                  {copy.upcoming}
                  <span className="n">{UPCOMING.length}</span>
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {view === "home" ? (
          <div className="metaRow">
            <div className="result" aria-live="polite">
            {view === "home" ? (
              <>
                {copy.showing
                  .replace("{shown}", String(filtered.length))
                  .replace("{total}", String(ROBOTS.length))}
              </>
            ) : null}
            </div>
            <div className="metaActions">
              {filtersActive ? (
                <button type="button" className="resetChip" onClick={resetFilters}>
                  ↺ {copy.reset}
                </button>
              ) : null}
              <div className="stamp">
                <CalendarIcon />
                {DATA_UPDATED.replaceAll("-", ".")}
              </div>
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
                    wished={rental.wishes.includes(robot.id)}
                    onOpen={openRobot}
                    onToggleFav={toggleFav}
                    onToggleCompare={toggleCompare}
                    onToggleWish={toggleWishFor}
                  />
                ))}
              </div>
            ) : (
              <div className="panel">
                <div className="empty">
                  <div className="ico">🛰️</div>
                  <h3>{copy.noResultT}</h3>
                  <p>{copy.noResultP}</p>
                  {activeFilters.length ? (
                    <p className="emptyFilters">
                      {copy.noResultActive} · {activeFilters.join(" · ")}
                    </p>
                  ) : null}
                  <button type="button" className="btn resetAll" onClick={resetFilters}>
                    ↺ {copy.resetAll}
                  </button>
                </div>
              </div>
            )
          ) : null}

          {view === "saved" ? (
            <SavedView
              seg={savedSeg}
              onSeg={setSavedSeg}
              saved={saved}
              compareRobots={compareRobots}
              lang={lang}
              piPrice={piPrice}
              premium={premium}
              limit={cmpLimit}
              onOpenStore={() => setView("support")}
              onRemove={(id) => setCompare((prev) => prev.filter((x) => x !== id))}
              onGoHome={goHome}
              onOpen={openRobot}
              onToggleFav={toggleFav}
              onToggleCompare={toggleCompare}
              wishes={rental.wishes}
              onToggleWish={toggleWishFor}
            />
          ) : null}

          {view === "news" ? <NewsView lang={lang} /> : null}

          {view === "trend" ? (
            <TrendView
              lang={lang}
              piPrice={piPrice}
              rental={rental}
              favs={favs}
              compare={compare}
              onToggleWish={toggleWishFor}
              onOpenRobot={openRobot}
            />
          ) : null}

          {view === "support" ? (
            <SupportView
              lang={lang}
              onOpenRank={() => setRankOpen(true)}
              onOpenDesign={() => setView("design")}
            />
          ) : null}

          {view === "design" ? (
            <BuilderView
              lang={lang}
              onBack={() => {
                // 설계실을 나가는 화면 전환 지점 — 홈을 먼저 열고, 광고는 조건이 맞을 때만 겹쳐 띄운다.
                goHome();
                ads.maybeShow("design");
              }}
              onToast={showToast}
            />
          ) : null}

          {view === "missions" ? (
            <MissionView lang={lang} onBack={goHome} onDesign={() => setView("design")} onToast={showToast} />
          ) : null}
        </main>

        <SiteFooter lang={lang} />
      </div>

      <nav className="dock" aria-label="Main">
        <div className="dockIn">
          {(
            [
              { id: "home" as View, label: copy.home, icon: <HomeIcon />, count: 0 },
              {
                id: "saved" as View,
                label: copy.savedTab,
                icon: <CompareIcon />,
                count: compare.length + saved.length,
              },
              { id: "news" as View, label: copy.newsTab, icon: <NewsIcon />, count: 0 },
              { id: "trend" as View, label: copy.trend, icon: <TrendIcon />, count: 0 },
              { id: "support" as View, label: copy.supportTab, icon: <HeartIcon />, count: 0 },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`dockTab ${view === tab.id || (tab.id === "home" && (view === "design" || view === "missions")) ? "on" : ""}`}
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

      {openRobots ? (
        <DetailSheet
          robot={openRobots}
          lang={lang}
          piPrice={piPrice}
          fav={favs.includes(openRobots.id)}
          inCompare={compare.includes(openRobots.id)}
          wished={rental.wishes.includes(openRobots.id)}
          onClose={() => {
            // 상세를 닫는 화면 전환 지점 — 닫은 뒤에만 광고를 시도한다(상세를 가리지 않는다).
            setOpenId(null);
            ads.maybeShow("detail");
          }}
          onToggleFav={toggleFav}
          onToggleCompare={toggleCompare}
          onToggleWish={toggleWishFor}
        />
      ) : null}

      {rankOpen ? (
        <RankPanel
          lang={lang}
          onClose={() => setRankOpen(false)}
          onDesign={() => {
            setRankOpen(false);
            setView("design");
          }}
          onMission={() => {
            setRankOpen(false);
            setView("missions");
          }}
          onOpenReport={() => setReportOpen(true)}
          onToast={showToast}
        />
      ) : null}

      {reportOpen ? (
        <ReportModal
          lang={lang}
          onClose={() => setReportOpen(false)}
          ticketCount={rank.state.tickets}
          onUseTicket={rank.consumeTicket}
        />
      ) : null}

      <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>

      {/* 첫 진입 오프닝 — 하루 1회, ?intro=1 로 다시 보기. 언어 복원이 끝난 뒤에 띄운다. */}
      {ready ? <IntroSplash lang={lang} /> : null}
    </>
  );
}

export default function App() {
  return (
    <PiProvider>
      <PiAdsProvider>
        <RankProvider>
          <AppShell />
        </RankProvider>
      </PiAdsProvider>
    </PiProvider>
  );
}
