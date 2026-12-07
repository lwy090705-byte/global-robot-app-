"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  COLORS,
  GEARS,
  ROBOTS,
  STYLES,
  accentOf,
  autoName,
  buildSpecs,
  buildStats,
  canDoLine,
  colorLabel,
  colorOf,
  designCard,
  designCode,
  designJson,
  designKey,
  gearLabel,
  gearOf,
  gearsFor,
  isColorOpen,
  isGearOpen,
  isRobotOpen,
  isStyleOpen,
  loadDesigns,
  robotLabel,
  robotOf,
  saveDesigns,
  styleLabel,
  styleOf,
  stylesFor,
  type ColorId,
  type Design,
  type GearId,
  type RobotId,
  type StyleId,
} from "@/lib/builder";
import { DEFAULT_GEAR, DEFAULT_STYLE, hasRender, resolveLoadout, stylesOf } from "@/lib/renders";
import { t } from "@/lib/i18n";
import { MAX_DESIGNS, RANKS, formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import CompletionCard from "./CompletionCard";
import RobotRender from "./RobotRender";
import { useRank } from "./RankProvider";

type Props = {
  lang: Locale;
  onBack: () => void;
  onToast: (message: string) => void;
};

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const NEED_POINTS: Record<number, number> = Object.fromEntries(RANKS.map((rank) => [rank.level, rank.need]));
void NEED_POINTS;

const STEPS = ["bStepRobot", "bStepStyle", "bStepGear", "bStepDone"] as const;

/** 모바일 하단 선택창 — 기종 · 스타일 · 장비 · 컬러 */
type MobileSheet = "none" | "type" | "style" | "gear" | "color";
/** PC 오른쪽 레일 탭 */
type RailTab = "style" | "gear" | "color";

const STAT_LABEL_KEY: Record<string, string> = {
  power: "bStatPowerOut",
  armor: "bStatArmor",
  mobility: "bStatMobility",
  ai: "bStatAI",
};

function topStatOf(item: { power: number; armor: number; mobility: number; ai: number }): { key: string; value: number } {
  const entries: Array<[string, number]> = [
    ["power", item.power],
    ["armor", item.armor],
    ["mobility", item.mobility],
    ["ai", item.ai],
  ];
  let best: [string, number] = ["ai", -99];
  for (const entry of entries) {
    if (entry[1] > best[1]) best = entry;
  }
  return { key: best[0], value: best[1] };
}

/**
 * 커스텀 로봇 설계실 — 영화 CG급 완성 렌더 매칭.
 *
 * 기종을 고르고, 신체·장갑 스타일과 장착 장비를 바꾸면 그 조합에 맞는 완성 로봇
 * 렌더가 홀로그램 스캔과 함께 바뀐다. 컬러는 같은 렌더에 메탈릭 틴트를 입힌다.
 */
export default function BuilderView({ lang, onBack, onToast }: Props) {
  const copy = rc(lang);
  const rank = useRank();
  const level = rank.level;

  const [robot, setRobot] = useState<RobotId>("humanoid");
  const [style, setStyle] = useState<StyleId>(DEFAULT_STYLE.humanoid);
  const [gear, setGear] = useState<GearId>(DEFAULT_GEAR.humanoid);
  const [color, setColor] = useState<string>(COLORS[0].id);
  const [name, setName] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [scan, setScan] = useState(0);
  const [card, setCard] = useState<{ design: Design; mode: "draft" | "saved" } | null>(null);
  const [cardSaved, setCardSaved] = useState(false);
  const [rail, setRail] = useState<RailTab>("style");
  const [sheet, setSheet] = useState<"none" | "spec" | "hangar">("none");
  const [mSheet, setMSheet] = useState<MobileSheet>("none");

  const stats = useMemo(() => buildStats(robot, style, gear), [robot, style, gear]);
  const specs = useMemo(() => buildSpecs(robot, style, gear), [robot, style, gear]);
  const accent = useMemo(() => accentOf(color), [color]);
  const canDo = useMemo(() => canDoLine(robot, style, gear, lang), [robot, style, gear, lang]);
  const displayName = name.trim() || autoName(robot, level, lang);
  const baseRobot = robotOf(robot);
  const baseStyle = styleOf(style);
  const baseGear = gearOf(gear);
  const suit = colorOf(color);

  const robotStyles = useMemo(() => stylesFor(baseRobot.id), [baseRobot.id]);
  const styleGears = useMemo(() => gearsFor(baseRobot.id, baseStyle.id), [baseRobot.id, baseStyle.id]);

  useEffect(() => {
    setDesigns(loadDesigns());
    setReady(true);
  }, []);

  /* 카드·시트가 열려 있는 동안 뒤 화면 스크롤을 잠근다 */
  useEffect(() => {
    if (!card && sheet === "none" && mSheet === "none") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setCard(null);
      setSheet("none");
      setMSheet("none");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [card, sheet, mSheet]);

  const bump = useCallback(() => setScan((value) => value + 1), []);

  const chooseRobot = (id: RobotId) => {
    const next = robotOf(id);
    if (!isRobotOpen(next, level)) {
      onToast(fill(copy.bLockedWhy, { n: next.need }));
      return;
    }
    const nextStyle = stylesOf(id).includes(style) ? style : DEFAULT_STYLE[id];
    const nextGear = hasRender(id, nextStyle, gear) ? gear : DEFAULT_GEAR[id];
    setRobot(id);
    setStyle(nextStyle);
    setGear(nextGear);
    setCompleted(false);
    setCard(null);
    bump();
  };

  const chooseStyle = (id: StyleId) => {
    const next = styleOf(id);
    if (!isStyleOpen(next, level)) {
      onToast(fill(copy.bLockedWhy, { n: next.need }));
      return;
    }
    const fixed = resolveLoadout(baseRobot.id, next.id, gear, "style");
    setStyle(fixed.style);
    setGear(fixed.gear);
    setCompleted(false);
    bump();
  };

  const chooseGear = (id: GearId) => {
    const next = gearOf(id);
    if (!isGearOpen(next, level)) {
      onToast(fill(copy.bLockedWhy, { n: next.need }));
      return;
    }
    const fixed = resolveLoadout(baseRobot.id, style, next.id, "gear");
    setStyle(fixed.style);
    setGear(fixed.gear);
    setCompleted(false);
    bump();
  };

  const pickColor = (id: string) => {
    const next = colorOf(id);
    if (!isColorOpen(next, level)) {
      onToast(fill(copy.bLockedWhy, { n: next.need }));
      return;
    }
    setColor(id);
    bump();
  };

  const reset = () => {
    setRobot("humanoid");
    setStyle(DEFAULT_STYLE.humanoid);
    setGear(DEFAULT_GEAR.humanoid);
    setColor(COLORS[0].id);
    setName("");
    setCompleted(false);
    setCard(null);
    bump();
    onToast(copy.bReset);
  };

  const persist = (next: Design[]) => {
    setDesigns(next);
    saveDesigns(next);
  };

  const persistDesign = (savedName: string): Design | null => {
    if (designs.length >= MAX_DESIGNS) {
      onToast(copy.bFull);
      return null;
    }
    const trimmed = savedName.trim().slice(0, 28);
    const design: Design = {
      id: designKey(),
      name: trimmed || autoName(robot, level, lang),
      created: new Date().toISOString(),
      robot,
      style,
      gear,
      color: colorOf(color).id,
    };
    persist([design, ...designs]);
    const earned = rank.award();
    onToast(earned > 0 ? `${copy.bSaved} · +${earned}P` : copy.bSaved);
    return design;
  };

  const save = () => {
    if (persistDesign(name)) setName("");
  };

  const draftDesign = (): Design => ({
    id: designCode(robot, style, gear, colorOf(color).id),
    name: displayName,
    created: new Date().toISOString(),
    robot,
    style,
    gear,
    color: colorOf(color).id,
  });

  const assemble = () => {
    setCompleted(true);
    setCardSaved(false);
    setCard({ design: draftDesign(), mode: "draft" });
    setMSheet("none");
  };

  const saveFromCard = () => {
    const saved = persistDesign(name);
    if (saved) {
      setCardSaved(true);
      setName("");
    }
  };

  const copyDesignCard = async (design: Design) => {
    const ok = await writeClipboard(
      designCard(
        design,
        buildSpecs(design.robot, design.style, design.gear),
        buildStats(design.robot, design.style, design.gear),
        lang,
        level,
      ),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const copyJson = async () => {
    const targetDesign = designs[0] ?? draftDesign();
    const ok = await writeClipboard(
      designJson(
        targetDesign,
        buildSpecs(targetDesign.robot, targetDesign.style, targetDesign.gear),
        buildStats(targetDesign.robot, targetDesign.style, targetDesign.gear),
        lang,
      ),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const applyDesign = (design: Design) => {
    setRobot(design.robot);
    setStyle(design.style);
    setGear(design.gear);
    setColor(design.color);
    setName(design.name);
    setCompleted(true);
  };

  const openSavedCard = (design: Design) => {
    applyDesign(design);
    setCardSaved(true);
    setSheet("none");
    setCard({ design, mode: "saved" });
    bump();
  };

  const removeDesign = (id: string) => persist(designs.filter((design) => design.id !== id));

  const fmtDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  const openMobile = (next: MobileSheet) => {
    setMSheet((prev) => (prev === next ? "none" : next));
  };

  const shortLabel = (text: string) => text.split("·")[0].split(" ")[0];

  const renderStyleCards = () =>
    robotStyles.map((item) => {
      const open = isStyleOpen(item, level);
      const on = style === item.id;
      const top = topStatOf(item);
      return (
        <button
          key={item.id}
          type="button"
          className={`bd3Pick ${on ? "on" : ""} ${open ? "" : "lock"}`}
          aria-pressed={on}
          disabled={!open}
          onClick={() => chooseStyle(item.id)}
        >
          <span className="bd3PickPic">
            <RobotRender robot={baseRobot.id} style={item.id} gear="none" color={color} variant="thumb" />
            {open ? null : <em aria-hidden="true">🔒</em>}
          </span>
          <b>{styleLabel(item, lang)}</b>
          <span className="bd3PickStat">
            +{copy[STAT_LABEL_KEY[top.key]]} {top.value}
          </span>
          {on ? <em className="bd3PickOn">{copy.bEquipped}</em> : open ? null : <em className="bd3PickLock">LV.{item.need}</em>}
        </button>
      );
    });

  const renderGearCards = () =>
    styleGears.map((item) => {
      const open = isGearOpen(item, level);
      const on = gear === item.id;
      const top = topStatOf(item);
      return (
        <button
          key={item.id}
          type="button"
          className={`bd3Pick ${on ? "on" : ""} ${open ? "" : "lock"}`}
          aria-pressed={on}
          disabled={!open}
          onClick={() => chooseGear(item.id)}
        >
          <span className="bd3PickPic">
            <RobotRender robot={baseRobot.id} style={style} gear={item.id} color={color} variant="thumb" />
            {open ? null : <em aria-hidden="true">🔒</em>}
          </span>
          <b>
            {item.emoji} {gearLabel(item, lang)}
          </b>
          <span className="bd3PickStat">
            +{copy[STAT_LABEL_KEY[top.key]]} {top.value}
          </span>
          {on ? <em className="bd3PickOn">{copy.bEquipped}</em> : open ? null : <em className="bd3PickLock">LV.{item.need}</em>}
        </button>
      );
    });

  const renderColorCards = () =>
    COLORS.map((item) => {
      const open = isColorOpen(item, level);
      const on = color === item.id;
      return (
        <button
          key={item.id}
          type="button"
          className={`bd3Color ${on ? "on" : ""} ${open ? "" : "lock"}`}
          style={{ "--sw": item.hex, "--sw2": item.hex2 } as CSSProperties}
          disabled={!open}
          aria-pressed={on}
          onClick={() => pickColor(item.id)}
        >
          <i />
          <b>{colorLabel(item, lang)}</b>
          {open ? null : <em>LV.{item.need}</em>}
        </button>
      );
    });

  const stageLabel = `${robotLabel(baseRobot, lang)} · ${styleLabel(baseStyle, lang)} · ${gearLabel(baseGear, lang)}`;

  return (
    <div className={`bd3 ${mSheet !== "none" ? "sheet-open" : ""}`} data-robot={robot}>
      {/* ── 상단: 홈 · 타이틀 · 단계 · 등급 ── */}
      <header className="bd3Top">
        <button type="button" className="bd3Back" onClick={onBack}>
          ← {t(lang).home}
        </button>
        <span className="bd3MobTitle">MY ROBOT DESIGN</span>
        <nav className="bd3Steps" aria-label={copy.bTitle}>
          {STEPS.map((key, index) => (
            <button
              key={key}
              type="button"
              className={`bd3Step ${index === 2 ? "feat" : ""} ${index === 0 ? "cur" : ""}`}
              onClick={() =>
                index === 0
                  ? setMSheet("type")
                  : index === 1
                    ? setMSheet("style")
                    : index === 2
                      ? setMSheet("gear")
                      : assemble()
              }
            >
              <i aria-hidden="true">{index + 1}</i>
              <span>{copy[key]}</span>
            </button>
          ))}
        </nav>
        <span className="bd3Lv">LV.{level}</span>
      </header>

      {/* ── 모바일 4단계 탭 ── */}
      <nav className="bd3MobTabs" aria-label={copy.bTitle}>
        <button type="button" className={mSheet === "type" ? "on" : ""} aria-pressed={mSheet === "type"} onClick={() => openMobile("type")}>
          <i aria-hidden="true">1</i> {copy.bTabRobot}
        </button>
        <button type="button" className={mSheet === "style" ? "on" : ""} aria-pressed={mSheet === "style"} onClick={() => openMobile("style")}>
          <i aria-hidden="true">2</i> {copy.bTabStyle}
        </button>
        <button type="button" className={mSheet === "gear" ? "on" : ""} aria-pressed={mSheet === "gear"} onClick={() => openMobile("gear")}>
          <i aria-hidden="true">3</i> {copy.bTabGear}
        </button>
        <button type="button" className="go" onClick={assemble}>
          <i aria-hidden="true">4</i> {copy.bStepDone}
        </button>
      </nav>

      {/* ── 3단 격납고 (PC) · 스테이지 (모바일) ── */}
      <div className="bd3Main">
        {/* 왼쪽: 로봇 기종 */}
        <aside className="bd3Rail bd3Base" aria-label={copy.bStepRobot}>
          <div className="bd3RailHead">
            <span aria-hidden="true">⌂</span>
            {copy.bStepRobot}
          </div>
          <div className="bd3BaseList">
            {ROBOTS.map((item) => {
              const open = isRobotOpen(item, level);
              const on = robot === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bd3BaseBtn ${on ? "on" : ""} ${open ? "" : "lock"}`}
                  aria-pressed={on}
                  disabled={!open}
                  onClick={() => chooseRobot(item.id)}
                  title={open ? robotLabel(item, lang) : `${robotLabel(item, lang)} · LV.${item.need}`}
                >
                  <span className="bd3BasePic">
                    <RobotRender
                      robot={item.id}
                      style={DEFAULT_STYLE[item.id]}
                      gear="none"
                      color="pearl"
                      variant="thumb"
                    />
                    {open ? null : <em aria-hidden="true">🔒</em>}
                  </span>
                  <span className="bd3BaseName">{robotLabel(item, lang)}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* 가운데: 완성 렌더 스테이지 + 컬러 */}
        <section className="bd3Center" aria-label={copy.bTitle}>
          <div className={`bd3Stage ${completed ? "done" : ""}`} style={{ "--accent": accent } as CSSProperties}>
            <div className="bd3StageTop">
              <span className="bd3Bay">
                <i aria-hidden="true" />
                IRON HANGAR · 07
              </span>
              <span className="bd3StageName">
                {completed ? "✓ " : ""}
                {robotLabel(baseRobot, lang)}
              </span>
            </div>

            <div className="bd3Hero" role="img" aria-label={stageLabel}>
              <RobotRender
                robot={baseRobot.id}
                style={baseStyle.id}
                gear={baseGear.id}
                color={color}
                scan={scan}
                variant="stage"
              />
              <span className="bd3HeroName">{displayName}</span>
            </div>

            <div className="bd3Stats">
              <span>
                <i style={{ background: "#ff9a5c" }} />
                {stats.power}
              </span>
              <span>
                <i style={{ background: "#8fc4ff" }} />
                {stats.armor}
              </span>
              <span>
                <i style={{ background: "#4fe0b4" }} />
                {stats.mobility}
              </span>
              <span>
                <i style={{ background: "#c79bff" }} />
                {stats.ai}
              </span>
              <button type="button" className="bd3More" onClick={() => setSheet("spec")}>
                ⌄
              </button>
            </div>

            {/* 컬러 팔레트 — 항상 보이게 */}
            <div className="bd3Palette">
              <div className="bd3Swatches" role="group" aria-label={copy.bSlotColor}>
                {COLORS.map((item) => {
                  const open = isColorOpen(item, level);
                  const on = color === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`bd3Sw ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      style={{ "--sw": item.hex, "--sw2": item.hex2 } as CSSProperties}
                      aria-label={colorLabel(item, lang)}
                      aria-pressed={on}
                      disabled={!open}
                      onClick={() => pickColor(item.id)}
                    >
                      <i />
                    </button>
                  );
                })}
              </div>
              <p className="bd3PalHint">
                {copy.bSlotColor} · {colorLabel(suit, lang)}
              </p>
            </div>

            {/* 스펙 — PC */}
            <div className="bd3SpecMini">
              <div>
                <span>{copy.bPower}</span>
                <b>
                  {specs.power}
                  <i>kW</i>
                </b>
              </div>
              <div>
                <span>{copy.bPayload}</span>
                <b>
                  {specs.payload}
                  <i>kg</i>
                </b>
              </div>
              <div>
                <span>{copy.bRuntime}</span>
                <b>
                  {specs.runtime}
                  <i>h</i>
                </b>
              </div>
              <div>
                <span>{copy.bCost}</span>
                <b>${formatPoints(specs.cost)}</b>
              </div>
            </div>
            <p className="bd3CanDo">
              <span>{copy.bCanDo}</span>
              {canDo}
            </p>
          </div>

          {/* 모바일: 이름 · 4대 스탯 · 예상 가격 */}
          <div className="bd3MobInfo">
            <b>{displayName}</b>
            <span>
              <i className="p" />
              {copy.bStatPowerOut} {stats.power}
              <i className="a" />
              {copy.bStatArmor} {stats.armor}
              <i className="m" />
              {copy.bStatMobility} {stats.mobility}
              <i className="i" />
              {copy.bStatAI} {stats.ai}
            </span>
            <em>${formatPoints(specs.cost)}</em>
          </div>
        </section>

        {/* 오른쪽: 스타일 · 장비 · 컬러 */}
        <aside className="bd3Rail bd3Parts" aria-label={copy.bStepParts}>
          <div className="bd3RailHead">
            <span aria-hidden="true">▤</span>
            {copy.bTabStyle} · {copy.bTabGear} · {copy.bTabColor}
          </div>
          <div className="bd3SlotTabs" role="tablist" aria-label={copy.bStepParts}>
            {(["style", "gear", "color"] as RailTab[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={rail === key}
                className={`bd3SlotTab ${rail === key ? "on" : ""}`}
                onClick={() => setRail(key)}
              >
                {key === "style" ? copy.bTabStyle : key === "gear" ? copy.bTabGear : copy.bTabColor}
              </button>
            ))}
          </div>
          <div className="bd3PartList">
            {rail === "style"
              ? robotStyles.map((item) => {
                  const open = isStyleOpen(item, level);
                  const on = style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`bd3Part ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      aria-pressed={on}
                      disabled={!open}
                      onClick={() => chooseStyle(item.id)}
                    >
                      <span className="bd3PartPic">
                        <RobotRender robot={baseRobot.id} style={item.id} gear="none" color={color} variant="thumb" />
                        {open ? null : <em aria-hidden="true">🔒</em>}
                      </span>
                      <b>{styleLabel(item, lang)}</b>
                      {open ? null : <i className="bd3PartLv">LV.{item.need}</i>}
                    </button>
                  );
                })
              : null}
            {rail === "gear"
              ? styleGears.map((item) => {
                  const open = isGearOpen(item, level);
                  const on = gear === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`bd3Part ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      aria-pressed={on}
                      disabled={!open}
                      onClick={() => chooseGear(item.id)}
                    >
                      <span className="bd3PartPic">
                        <RobotRender robot={baseRobot.id} style={style} gear={item.id} color={color} variant="thumb" />
                        {open ? null : <em aria-hidden="true">🔒</em>}
                      </span>
                      <b>{gearLabel(item, lang)}</b>
                      {open ? null : <i className="bd3PartLv">LV.{item.need}</i>}
                    </button>
                  );
                })
              : null}
            {rail === "color"
              ? COLORS.map((item) => {
                  const open = isColorOpen(item, level);
                  const on = color === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`bd3Part ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      aria-pressed={on}
                      disabled={!open}
                      onClick={() => pickColor(item.id)}
                    >
                      <span className="bd3Sw" style={{ "--sw": item.hex, "--sw2": item.hex2 } as CSSProperties} aria-hidden="true">
                        <i />
                      </span>
                      <b>{colorLabel(item, lang)}</b>
                      {open ? null : <i className="bd3PartLv">LV.{item.need}</i>}
                    </button>
                  );
                })
              : null}
          </div>
        </aside>
      </div>

      {/* ── 모바일 하단 도크: 카테고리 2×2 + 액션 ── */}
      <div className="bd3MobDock">
        <div className="bd3MobGrid">
          <button type="button" className={`bd3MobPart ${mSheet === "type" ? "on" : ""}`} aria-pressed={mSheet === "type"} onClick={() => openMobile("type")}>
            <b>{shortLabel(copy.bTabRobot)}</b>
            <span>{robotLabel(baseRobot, lang)}</span>
          </button>
          <button type="button" className={`bd3MobPart ${mSheet === "style" ? "on" : ""}`} aria-pressed={mSheet === "style"} onClick={() => openMobile("style")}>
            <b>{shortLabel(copy.bTabStyle)}</b>
            <span>{styleLabel(baseStyle, lang)}</span>
          </button>
          <button type="button" className={`bd3MobPart ${mSheet === "gear" ? "on" : ""}`} aria-pressed={mSheet === "gear"} onClick={() => openMobile("gear")}>
            <b>{shortLabel(copy.bTabGear)}</b>
            <span>{gearLabel(baseGear, lang)}</span>
          </button>
          <button type="button" className={`bd3MobPart ${mSheet === "color" ? "on" : ""}`} aria-pressed={mSheet === "color"} onClick={() => openMobile("color")}>
            <b>{shortLabel(copy.bSlotColor)}</b>
            <span>{colorLabel(suit, lang)}</span>
          </button>
        </div>
        <div className="bd3MobTools">
          <button type="button" onClick={() => setSheet("hangar")}>
            ▤ {copy.bHangar} · {designs.length}/{MAX_DESIGNS}
          </button>
          <button type="button" onClick={() => setSheet("spec")}>
            ▦ {copy.bCost} · ${formatPoints(specs.cost)}
          </button>
        </div>
        <div className="bd3MobActions">
          <button type="button" className="reset" onClick={reset}>
            {copy.bResetShort}
          </button>
          <button type="button" className="go" onClick={assemble}>
            🔧 {copy.bAssemble}
          </button>
          <button type="button" className="save" onClick={save}>
            💾 {copy.bSaveShort}
          </button>
        </div>
      </div>

      {/* ── PC 하단 액션 ── */}
      <div className="bd3Actions">
        <button type="button" className="bd3Act reset" onClick={reset}>
          <span aria-hidden="true">↺</span> {copy.bResetShort}
        </button>
        <button type="button" className="bd3Act go" onClick={assemble}>
          <span aria-hidden="true">🔧</span> {copy.bAssemble}
        </button>
        <button type="button" className="bd3Act save" onClick={save}>
          <span aria-hidden="true">💾</span> {copy.bSaveShort}
        </button>
        <button type="button" className="bd3Act hangar" onClick={() => setSheet("hangar")}>
          <span aria-hidden="true">▤</span> {copy.bHangar} {designs.length}/{MAX_DESIGNS}
        </button>
      </div>

      {/* ── 모바일 슬라이드업 선택창 ── */}
      {mSheet !== "none" ? (
        <div className="bd3DrawerWrap" role="dialog" aria-modal="true" onClick={() => setMSheet("none")}>
          <div className="bd3Drawer" onClick={(event) => event.stopPropagation()}>
            <div className="bd3DrawerHead">
              <div className="bd3DrawerChips">
                <button
                  type="button"
                  className={mSheet === "type" ? "on" : ""}
                  onClick={() => setMSheet("type")}
                >
                  {shortLabel(copy.bTabRobot)}
                </button>
                <button
                  type="button"
                  className={mSheet === "style" ? "on" : ""}
                  onClick={() => setMSheet("style")}
                >
                  {shortLabel(copy.bTabStyle)}
                </button>
                <button
                  type="button"
                  className={mSheet === "gear" ? "on" : ""}
                  onClick={() => setMSheet("gear")}
                >
                  {shortLabel(copy.bTabGear)}
                </button>
                <button
                  type="button"
                  className={mSheet === "color" ? "on" : ""}
                  onClick={() => setMSheet("color")}
                >
                  {shortLabel(copy.bSlotColor)}
                </button>
              </div>
              <button type="button" className="bd3DrawerX" aria-label={copy.bCardClose} onClick={() => setMSheet("none")}>
                ✕
              </button>
            </div>

            {mSheet === "type" ? (
              <>
                <p className="bd3DrawerTitle">{copy.bStepRobot}</p>
                <div className="bd3PickRow">
                  {ROBOTS.map((item) => {
                    const open = isRobotOpen(item, level);
                    const on = robot === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`bd3Pick bd3PickRobot ${on ? "on" : ""} ${open ? "" : "lock"}`}
                        disabled={!open}
                        aria-pressed={on}
                        onClick={() => chooseRobot(item.id)}
                      >
                        <span className="bd3PickPic">
                          <RobotRender
                            robot={item.id}
                            style={DEFAULT_STYLE[item.id]}
                            gear="none"
                            color={color}
                            variant="thumb"
                          />
                          {open ? null : <em aria-hidden="true">🔒</em>}
                        </span>
                        <b>{robotLabel(item, lang)}</b>
                        <span className="bd3PickStat">{Math.max(item.power, item.armor, item.mobility, item.ai)}</span>
                        {on ? <em className="bd3PickOn">{copy.bEquipped}</em> : null}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {mSheet === "style" ? (
              <>
                <p className="bd3DrawerTitle">{copy.bStyleName}</p>
                <div className="bd3PickRow">{renderStyleCards()}</div>
              </>
            ) : null}

            {mSheet === "gear" ? (
              <>
                <p className="bd3DrawerTitle">{copy.bGearName}</p>
                <div className="bd3PickRow gearGrid">{renderGearCards()}</div>
              </>
            ) : null}

            {mSheet === "color" ? (
              <>
                <p className="bd3DrawerTitle">
                  {copy.bSlotColor} · {colorLabel(suit, lang)}
                </p>
                <div className="bd3ColorGrid">{renderColorCards()}</div>
              </>
            ) : null}

            <div className="bd3DrawerFoot">
              <button type="button" className="reset" onClick={reset}>
                {copy.bResetShort}
              </button>
              <button type="button" className="go" onClick={assemble}>
                🔧 {copy.bAssemble}
              </button>
              <button type="button" className="save" onClick={save}>
                💾 {copy.bSaveShort}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── 스펙 · 격납고 시트 (PC) ── */}
      {sheet !== "none" ? (
        <div className="bd3SheetWrap" role="dialog" aria-modal="true" onClick={() => setSheet("none")}>
          <div className="bd3Sheet" onClick={(event) => event.stopPropagation()}>
            <div className="bd3SheetTop">
              <div className="bd3SheetTabs">
                <button type="button" className={sheet === "spec" ? "on" : ""} onClick={() => setSheet("spec")}>
                  ▦ {copy.bPower} · {copy.bCost}
                </button>
                <button type="button" className={sheet === "hangar" ? "on" : ""} onClick={() => setSheet("hangar")}>
                  ▤ {copy.bHangar}
                  <i>
                    {designs.length}/{MAX_DESIGNS}
                  </i>
                </button>
              </div>
              <button type="button" className="bd3SheetX" onClick={() => setSheet("none")} aria-label={copy.bCardClose}>
                ✕
              </button>
            </div>

            {sheet === "spec" ? (
              <div className="bd3Spec">
                <p className="bd3SpecName">{displayName}</p>
                <p className="bd3SpecLine">{canDo}</p>
                <dl>
                  <div>
                    <dt>{copy.bPower}</dt>
                    <dd>
                      {specs.power}
                      <i>kW</i>
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.bPayload}</dt>
                    <dd>
                      {specs.payload}
                      <i>kg</i>
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.bRuntime}</dt>
                    <dd>
                      {specs.runtime}
                      <i>h</i>
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.bCost}</dt>
                    <dd>${formatPoints(specs.cost)}</dd>
                  </div>
                </dl>
                <ul className="bd3SpecParts">
                  <li>
                    <i>{copy.bStepRobot}</i>
                    <b>{robotLabel(baseRobot, lang)}</b>
                  </li>
                  <li>
                    <i>{copy.bStyleName}</i>
                    <b>{styleLabel(baseStyle, lang)}</b>
                  </li>
                  <li>
                    <i>{copy.bGearName}</i>
                    <b>{gearLabel(baseGear, lang)}</b>
                  </li>
                  <li>
                    <i>{copy.bSlotColor}</i>
                    <b>{colorLabel(suit, lang)}</b>
                    <em style={{ background: suit.hex }} />
                  </li>
                </ul>
                <div className="bd3SpecBtns">
                  <button type="button" onClick={copyJson}>
                    {copy.bCopyJson}
                  </button>
                  <button type="button" onClick={() => copyDesignCard(draftDesign())}>
                    {copy.bCardCopy}
                  </button>
                  <button type="button" onClick={() => setSheet("hangar")}>
                    {copy.bHangar}
                  </button>
                </div>
                <p className="bd3Note">{copy.bCostNote}</p>
              </div>
            ) : null}

            {sheet === "hangar" ? (
              <div className="bd3Hangar">
                {!ready ? null : designs.length === 0 ? (
                  <p className="bd3Empty">{copy.bEmpty}</p>
                ) : (
                  <ul>
                    {designs.map((design) => (
                      <li key={design.id}>
                        <span className="bd3HangarPic" aria-hidden="true">
                          <RobotRender
                            robot={design.robot}
                            style={design.style}
                            gear={design.gear}
                            color={design.color}
                            variant="thumb"
                          />
                        </span>
                        <div className="bd3HangarBody">
                          <b>{design.name}</b>
                          <span>{fill(copy.bSavedAt, { date: fmtDate(design.created) })}</span>
                          <div className="bd3HangarBtns">
                            <button type="button" onClick={() => openSavedCard(design)}>
                              🪪 {copy.bCardOpen}
                            </button>
                            <button type="button" onClick={() => removeDesign(design.id)}>
                              {copy.bDelete}
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* ── 완성 카드 모달 (body 포털 — 하단 독·앱 셸 위에 뜨게) ── */}
      {card && typeof document !== "undefined"
        ? createPortal(
            <CompletionCard
              design={card.design}
              mode={card.mode}
              name={name}
              saved={cardSaved}
              lang={lang}
              copy={copy}
              onName={setName}
              onSave={saveFromCard}
              onCopy={() => copyDesignCard(card.design)}
              onClose={() => setCard(null)}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
