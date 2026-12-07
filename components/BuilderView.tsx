"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ABILITIES,
  COLORS,
  COLOR_SLOTS,
  DEFAULT_COLOR,
  DEFAULT_PARTS,
  MAX_ABILITIES,
  PARTS,
  ROBOTS,
  SLOTS,
  SLOT_LABEL,
  abilityLabel,
  abilityOf,
  accentOf,
  alphaOf,
  autoName,
  buildSpecs,
  buildStats,
  canDoLine,
  cleanPartColors,
  colorLabel,
  colorOf,
  designCard,
  designCode,
  designJson,
  designKey,
  isAbilityOpen,
  isColorOpen,
  isPartOpen,
  isRobotOpen,
  isUnifiedColor,
  loadDesigns,
  partLabel,
  partOf,
  partsInSlot,
  presetParts,
  robotLabel,
  robotOf,
  saveDesigns,
  slotColor,
  type ColorId,
  type Design,
  type PartColors,
  type Parts,
  type RobotId,
  type SlotId,
} from "@/lib/builder";
import { t } from "@/lib/i18n";
import { MAX_DESIGNS, RANKS, formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import CompletionCard from "./CompletionCard";
import Robot3DViewer from "./Robot3DViewer";
import RobotFigure from "./RobotFigure";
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

type Target = "all" | SlotId;
const STEPS = ["bStepRobot", "bStepParts", "bStepFuncColor", "bStepDone"] as const;

/** 모바일 하단 선택창 — 종류 · 부품 · 컬러 · 기능 */
type MobileSheet = "none" | "type" | "color" | "ability" | SlotId;

const STAT_LABEL_KEY: Record<string, string> = {
  power: "bStatPowerOut",
  armor: "bStatArmor",
  mobility: "bStatMobility",
  ai: "bStatAI",
};

function topStatOf(part: ReturnType<typeof partOf>): { key: string; value: number } {
  const entries: Array<[string, number]> = [
    ["power", part.power],
    ["armor", part.armor],
    ["mobility", part.mobility],
    ["ai", part.ai],
  ];
  let best: [string, number] = ["ai", 0];
  for (const item of entries) {
    if (item[1] > best[1]) best = item;
  }
  return { key: best[0], value: best[1] };
}

/**
 * 커스텀 로봇 설계실 — 진짜 3D 조립.
 *
 * PC: 왼쪽 로봇 종류 · 가운데 3D 스테이지 + 컬러 · 오른쪽 부위별 파츠 (3단 유지)
 * 모바일: 상단 탭 · 화면 절반 이상을 쓰는 3D 로봇 · 2×2 큰 부품 버튼 · 하단 슬라이드업 선택창
 */
export default function BuilderView({ lang, onBack, onToast }: Props) {
  const copy = rc(lang);
  const rank = useRank();
  const level = rank.level;

  const [robot, setRobot] = useState<RobotId>("humanoid");
  const [parts, setParts] = useState<Parts>(DEFAULT_PARTS);
  const [color, setColorBase] = useState<string>(DEFAULT_COLOR);
  const [partColors, setPartColors] = useState<PartColors>({});
  const [target, setTarget] = useState<Target>("all");
  const [abilities, setAbilities] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [tab, setTab] = useState<SlotId>("head");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [flash, setFlash] = useState<{ slot: SlotId; tick: number }>({ slot: "head", tick: 0 });
  const [card, setCard] = useState<{ design: Design; mode: "draft" | "saved" } | null>(null);
  const [cardSaved, setCardSaved] = useState(false);
  const [sheet, setSheet] = useState<"none" | "ability" | "spec" | "hangar">("none");
  const [mSheet, setMSheet] = useState<MobileSheet>("none");
  const stageRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => buildStats(robot, parts, abilities), [robot, parts, abilities]);
  const specs = useMemo(() => buildSpecs(robot, parts, abilities), [robot, parts, abilities]);
  const accent = useMemo(() => accentOf(color), [color]);
  const canDo = useMemo(() => canDoLine(robot, parts, abilities, lang), [robot, parts, abilities, lang]);
  const displayName = name.trim() || autoName(robot, level, lang);
  const baseRobot = robotOf(robot);
  const uniform = isUnifiedColor(partColors);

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

  /* 부품 그림 미리 받기 — 하단 선택창이 즉시 뜨게 */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      PARTS.forEach((part) => {
        const img = new Image();
        img.src = alphaOf(part);
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const pulse = useCallback((slot: SlotId) => setFlash((prev) => ({ slot, tick: prev.tick + 1 })), []);

  const chooseRobot = (id: RobotId) => {
    const next = robotOf(id);
    if (!isRobotOpen(next, level)) {
      onToast(fill(copy.bLockedWhy, { n: next.need }));
      return;
    }
    setRobot(id);
    setParts(presetParts(id, level));
    pulse("body");
    setCard(null);
  };

  const pickColor = (id: string) => {
    const suit = colorOf(id);
    if (!isColorOpen(suit, level)) {
      onToast(fill(copy.bLockedWhy, { n: suit.need }));
      return;
    }
    if (target === "all") {
      setColorBase(id);
      setPartColors({});
      pulse("body");
      return;
    }
    setPartColors((prev) => {
      const next: PartColors = { ...prev };
      if (id === color) delete next[target];
      else next[target] = id as ColorId;
      return next;
    });
    pulse(target);
  };

  const choose = (slot: SlotId, id: string) => {
    const part = partOf(slot, id);
    if (!isPartOpen(part, level)) {
      onToast(fill(copy.bLockedWhy, { n: part.need }));
      return;
    }
    setParts((prev) => ({ ...prev, [slot]: id }));
    pulse(slot);
  };

  const toggleAbility = (id: string) => {
    const ability = abilityOf(id);
    if (!ability) return;
    if (!isAbilityOpen(ability, level)) {
      onToast(fill(copy.bLockedWhy, { n: ability.need }));
      return;
    }
    setAbilities((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_ABILITIES) {
        onToast(fill(copy.bPickCount, { n: MAX_ABILITIES }));
        return prev;
      }
      return [...prev, id];
    });
  };

  const reset = () => {
    setRobot("humanoid");
    setParts({ ...DEFAULT_PARTS });
    setCard(null);
    setColorBase(DEFAULT_COLOR);
    setPartColors({});
    setTarget("all");
    setAbilities([]);
    setName("");
    setCompleted(false);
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
      color: colorOf(color).id,
      partColors: cleanPartColors(partColors),
      parts: { ...parts },
      abilities: [...abilities],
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
    id: designCode(parts, colorOf(color).id, robot, partColors),
    name: displayName,
    created: new Date().toISOString(),
    robot,
    color: colorOf(color).id,
    partColors: cleanPartColors(partColors),
    parts: { ...parts },
    abilities: [...abilities],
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
        buildSpecs(design.robot, design.parts, design.abilities),
        buildStats(design.robot, design.parts, design.abilities),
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
        buildSpecs(targetDesign.robot, targetDesign.parts, targetDesign.abilities),
        buildStats(targetDesign.robot, targetDesign.parts, targetDesign.abilities),
        lang,
      ),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const applyDesign = (design: Design) => {
    setRobot(design.robot ?? "humanoid");
    setParts({ ...design.parts });
    setColorBase(design.color ?? DEFAULT_COLOR);
    setPartColors(cleanPartColors(design.partColors));
    setAbilities([...design.abilities]);
    setName(design.name);
    setCompleted(true);
  };

  const openSavedCard = (design: Design) => {
    applyDesign(design);
    setCardSaved(true);
    setSheet("none");
    setCard({ design, mode: "saved" });
  };

  const removeDesign = (id: string) => persist(designs.filter((d) => d.id !== id));

  const fmtDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  const openMobile = (next: MobileSheet) => {
    setMSheet((prev) => (prev === next ? "none" : next));
  };

  const tabParts = partsInSlot(tab);
  const activeSwatch = target === "all" ? color : partColors[target] ?? color;
  const targetLabel = target === "all" ? copy.bColorTargetAll : copy[SLOT_LABEL[target]].split("·")[0];
  const suit = slotColor(target === "all" ? "body" : target, colorOf(color).id, partColors);
  const shortSlot = (slot: SlotId) => copy[SLOT_LABEL[slot]].split("·")[0].split(" ")[0];

  const slotPartName = (slot: SlotId) => partLabel(partOf(slot, parts[slot]), lang);
  const statusLabel = (slot: SlotId) => (parts[slot] ? slotPartName(slot) : "-");

  const renderPartCards = (slot: SlotId) =>
    partsInSlot(slot).map((part) => {
      const open = isPartOpen(part, level);
      const on = parts[part.slot] === part.id;
      const top = topStatOf(part);
      return (
        <button
          key={part.id}
          type="button"
          className={`bd3Pick ${on ? "on" : ""} ${open ? "" : "lock"}`}
          aria-pressed={on}
          disabled={!open}
          onClick={() => choose(part.slot, part.id)}
        >
          <span className="bd3PickPic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={alphaOf(part)} alt="" loading="lazy" decoding="async" />
            {open ? null : <em aria-hidden="true">🔒</em>}
          </span>
          <b>{partLabel(part, lang)}</b>
          <span className="bd3PickStat">
            +{copy[STAT_LABEL_KEY[top.key]]} {top.value}
          </span>
          {on ? (
            <em className="bd3PickOn">{copy.bEquipped}</em>
          ) : open ? null : (
            <em className="bd3PickLock">LV.{part.need}</em>
          )}
        </button>
      );
    });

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
              className={`bd3Step ${index === 2 ? "feat" : ""} ${
                (index === 0 && "cur") || ""
              }`}
              onClick={() =>
                index === 0
                  ? setSheet("none")
                  : index === 1
                    ? setSheet("none")
                    : index === 2
                      ? setSheet("ability")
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

      {/* ── 모바일 4탭 ── */}
      <nav className="bd3MobTabs" aria-label={copy.bTitle}>
        <button
          type="button"
          className={mSheet === "type" ? "on" : ""}
          aria-pressed={mSheet === "type"}
          onClick={() => openMobile("type")}
        >
          <i aria-hidden="true">1</i> {copy.bTabRobot}
        </button>
        <button
          type="button"
          className={mSheet !== "none" && mSheet !== "type" && mSheet !== "color" && mSheet !== "ability" ? "on" : ""}
          aria-pressed={mSheet !== "none" && mSheet !== "type" && mSheet !== "color" && mSheet !== "ability"}
          onClick={() => openMobile(tab)}
        >
          <i aria-hidden="true">2</i> {copy.bTabParts}
        </button>
        <button
          type="button"
          className={mSheet === "color" ? "on" : ""}
          aria-pressed={mSheet === "color"}
          onClick={() => openMobile("color")}
        >
          <i aria-hidden="true">3</i> {copy.bTabColor}
        </button>
        <button
          type="button"
          className={mSheet === "ability" ? "on" : ""}
          aria-pressed={mSheet === "ability"}
          onClick={() => openMobile("ability")}
        >
          <i aria-hidden="true">4</i> {copy.bTabAbility}
        </button>
      </nav>

      {/* ── 3단 격납고 (PC) · 3D 스테이지 (모바일) ── */}
      <div className="bd3Main">
        {/* 왼쪽: 로봇 종류 */}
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} alt="" loading="lazy" decoding="async" />
                    {open ? null : <em aria-hidden="true">🔒</em>}
                  </span>
                  <span className="bd3BaseName">{robotLabel(item, lang)}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* 가운데: 3D 스테이지 + 컬러 */}
        <section className="bd3Center" ref={stageRef} aria-label={copy.bTitle}>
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

            <div className="bd3Hero">
              <span className="bd3Arc" aria-hidden="true" />
              <span className="bd3Floor" aria-hidden="true" />
              <div
                className="bd3HeroFig"
                role="img"
                aria-label={`${robotLabel(baseRobot, lang)} · ${SLOTS.map((slot) =>
                  partLabel(partOf(slot, parts[slot]), lang),
                ).join(" · ")}`}
              >
                <Robot3DViewer
                  robot={robot}
                  parts={parts}
                  color={color}
                  partColors={partColors}
                  flashSlot={flash.slot}
                  flashTick={flash.tick}
                />
              </div>
              <span className="bd3RotHint">
                <i aria-hidden="true">👆</i> {copy.bDragHint}
              </span>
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

            {/* 컬러 팔레트 — PC */}
            <div className="bd3Palette">
              <div className="bd3Targets" role="group" aria-label={copy.bSlotColor}>
                <button
                  type="button"
                  className={`bd3Target ${target === "all" ? "on" : ""}`}
                  aria-pressed={target === "all"}
                  onClick={() => setTarget("all")}
                >
                  {copy.bColorTargetAll}
                </button>
                {COLOR_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`bd3Target ${target === slot ? "on" : ""} ${partColors[slot] ? "own" : ""}`}
                    aria-pressed={target === slot}
                    onClick={() => setTarget(slot)}
                  >
                    {copy[SLOT_LABEL[slot]].split("·")[0]}
                  </button>
                ))}
              </div>
              <div className="bd3Swatches" role="group" aria-label={copy.bSlotColor}>
                {COLORS.map((item) => {
                  const open = isColorOpen(item, level);
                  const on = activeSwatch === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`bd3Sw ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      style={{ "--sw": item.hex } as CSSProperties}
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
                {targetLabel} · {colorLabel(suit, lang)}
                {target === "all" && !uniform ? ` · ${copy.bColorSlotHint}` : ""}
              </p>
            </div>

            {/* 능력 — PC */}
            <div className="bd3AbMini">
              <div className="bd3AbMiniHead">
                <span>✦ {copy.bAbilityTitle}</span>
                <b>
                  {abilities.length}/{MAX_ABILITIES}
                </b>
              </div>
              <div className="bd3AbChips" role="group" aria-label={copy.bAbilityTitle}>
                {ABILITIES.map((ability) => {
                  const open = isAbilityOpen(ability, level);
                  const on = abilities.includes(ability.id);
                  return (
                    <button
                      key={ability.id}
                      type="button"
                      className={`bd3Chip ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      aria-pressed={on}
                      disabled={!open}
                      title={abilityLabel(ability, lang)}
                      onClick={() => toggleAbility(ability.id)}
                    >
                      <span aria-hidden="true">{ability.emoji}</span>
                      <b>{abilityLabel(ability, lang)}</b>
                    </button>
                  );
                })}
              </div>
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

        {/* 오른쪽: 부위 탭 + 파츠 */}
        <aside className="bd3Rail bd3Parts" aria-label={copy.bStepParts}>
          <div className="bd3RailHead">
            <span aria-hidden="true">▤</span>
            {copy.bStepParts}
          </div>
          <div className="bd3SlotTabs" role="tablist" aria-label={copy.bStepParts}>
            {SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                role="tab"
                aria-selected={tab === slot}
                className={`bd3SlotTab ${tab === slot ? "on" : ""}`}
                onClick={() => setTab(slot)}
                title={copy[SLOT_LABEL[slot]]}
              >
                {copy[SLOT_LABEL[slot]].slice(0, 2)}
              </button>
            ))}
          </div>
          <div className="bd3PartList">
            {tabParts.map((part) => {
              const open = isPartOpen(part, level);
              const on = parts[part.slot] === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  className={`bd3Part ${on ? "on" : ""} ${open ? "" : "lock"}`}
                  aria-pressed={on}
                  disabled={!open}
                  onClick={() => choose(part.slot, part.id)}
                >
                  <span className="bd3PartPic">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={alphaOf(part)} alt="" loading="lazy" decoding="async" />
                    {open ? null : <em aria-hidden="true">🔒</em>}
                  </span>
                  <b>{partLabel(part, lang)}</b>
                  {open ? null : <i className="bd3PartLv">LV.{part.need}</i>}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* ── 모바일 하단 도크: 2×2 큰 버튼 + 컬러/기능 + 액션 ── */}
      <div className="bd3MobDock">
        <div className="bd3MobGrid">
          {(["head", "body", "arm", "leg"] as SlotId[]).map((slot) => (
            <button
              key={slot}
              type="button"
              className={`bd3MobPart ${mSheet === slot ? "on" : ""}`}
              aria-pressed={mSheet === slot}
              onClick={() => {
                setTab(slot);
                openMobile(slot);
              }}
            >
              <b>{shortSlot(slot)}</b>
              <span>{statusLabel(slot)}</span>
            </button>
          ))}
        </div>
        <div className="bd3MobTools">
          <button type="button" className={mSheet === "color" ? "on" : ""} onClick={() => openMobile("color")}>
            🎨 {copy.bSlotColor} · {colorLabel(colorOf(color), lang)}
          </button>
          <button type="button" className={mSheet === "ability" ? "on" : ""} onClick={() => openMobile("ability")}>
            ✨ {copy.bAbilityTitle} · {abilities.length}/{MAX_ABILITIES}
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
      </div>

      {/* ── 모바일 슬라이드업 선택창 ── */}
      {mSheet !== "none" ? (
        <div className="bd3DrawerWrap" role="dialog" aria-modal="true" onClick={() => setMSheet("none")}>
          <div className="bd3Drawer" onClick={(event) => event.stopPropagation()}>
            <div className="bd3DrawerHead">
              <div className="bd3DrawerChips">
                {SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={mSheet === slot ? "on" : ""}
                    onClick={() => {
                      setTab(slot);
                      setMSheet(slot);
                    }}
                  >
                    {shortSlot(slot)}
                  </button>
                ))}
                <button type="button" className={mSheet === "color" ? "on" : ""} onClick={() => setMSheet("color")}>
                  {copy.bSlotColor}
                </button>
                <button type="button" className={mSheet === "ability" ? "on" : ""} onClick={() => setMSheet("ability")}>
                  {copy.bTabAbility}
                </button>
                <button type="button" className={mSheet === "type" ? "on" : ""} onClick={() => setMSheet("type")}>
                  {copy.bTabRobot}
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
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.img} alt="" loading="lazy" decoding="async" />
                          {open ? null : <em aria-hidden="true">🔒</em>}
                        </span>
                        <b>{robotLabel(item, lang)}</b>
                        <span className="bd3PickStat">
                          {Math.max(item.power, item.armor, item.mobility, item.ai)}
                        </span>
                        {on ? <em className="bd3PickOn">{copy.bEquipped}</em> : null}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {mSheet === "color" ? (
              <>
                <p className="bd3DrawerTitle">
                  {copy.bSlotColor} · {targetLabel}
                </p>
                <div className="bd3DrawerTargets">
                  <button type="button" className={target === "all" ? "on" : ""} onClick={() => setTarget("all")}>
                    {copy.bColorTargetAll}
                  </button>
                  {COLOR_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`${target === slot ? "on" : ""} ${partColors[slot] ? "own" : ""}`}
                      onClick={() => setTarget(slot)}
                    >
                      {shortSlot(slot)}
                    </button>
                  ))}
                </div>
                <div className="bd3ColorGrid">
                  {COLORS.map((item) => {
                    const open = isColorOpen(item, level);
                    const on = activeSwatch === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`bd3Color ${on ? "on" : ""} ${open ? "" : "lock"}`}
                        style={{ "--sw": item.hex } as CSSProperties}
                        disabled={!open}
                        aria-pressed={on}
                        onClick={() => pickColor(item.id)}
                      >
                        <i />
                        <b>{colorLabel(item, lang)}</b>
                        {open ? null : <em>LV.{item.need}</em>}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {mSheet === "ability" ? (
              <>
                <p className="bd3DrawerTitle">
                  {copy.bAbilityTitle} · {abilities.length}/{MAX_ABILITIES}
                </p>
                <div className="bd3PickRow bd3AbilityRow">
                  {ABILITIES.map((ability) => {
                    const open = isAbilityOpen(ability, level);
                    const on = abilities.includes(ability.id);
                    return (
                      <button
                        key={ability.id}
                        type="button"
                        className={`bd3Ability ${on ? "on" : ""} ${open ? "" : "lock"}`}
                        disabled={!open}
                        aria-pressed={on}
                        onClick={() => toggleAbility(ability.id)}
                      >
                        <span aria-hidden="true">{ability.emoji}</span>
                        <b>{abilityLabel(ability, lang)}</b>
                        {open ? <em>{on ? "✓" : "+"}</em> : <em>LV.{ability.need}</em>}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {mSheet !== "type" && mSheet !== "color" && mSheet !== "ability" ? (
              <>
                <p className="bd3DrawerTitle">
                  {copy[SLOT_LABEL[mSheet]]} · {copy.bStepParts}
                  <span> ← {copy.bSwipeHint} →</span>
                </p>
                <div className="bd3PickRow">{renderPartCards(mSheet)}</div>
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

      {/* ── 능력 · 스펙 · 격납고 시트 (PC) ── */}
      {sheet !== "none" ? (
        <div className="bd3SheetWrap" role="dialog" aria-modal="true" onClick={() => setSheet("none")}>
          <div className="bd3Sheet" onClick={(event) => event.stopPropagation()}>
            <div className="bd3SheetTop">
              <div className="bd3SheetTabs">
                <button type="button" className={sheet === "ability" ? "on" : ""} onClick={() => setSheet("ability")}>
                  ✦ {copy.bAbilityTitle}
                  <i>
                    {abilities.length}/{MAX_ABILITIES}
                  </i>
                </button>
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

            {sheet === "ability" ? (
              <div className="bd3AbList">
                {ABILITIES.map((ability) => {
                  const open = isAbilityOpen(ability, level);
                  const on = abilities.includes(ability.id);
                  return (
                    <button
                      key={ability.id}
                      type="button"
                      className={`bd3Ab ${on ? "on" : ""} ${open ? "" : "lock"}`}
                      disabled={!open}
                      aria-pressed={on}
                      onClick={() => toggleAbility(ability.id)}
                    >
                      <span aria-hidden="true">{ability.emoji}</span>
                      <b>{abilityLabel(ability, lang)}</b>
                      {open ? null : <i>LV.{ability.need}</i>}
                    </button>
                  );
                })}
              </div>
            ) : null}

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
                  {SLOTS.map((slot) => (
                    <li key={slot}>
                      <i>{copy[SLOT_LABEL[slot]]}</i>
                      <b>{partLabel(partOf(slot, parts[slot]), lang)}</b>
                      <em style={{ background: slotColor(slot, colorOf(color).id, partColors).hex }} />
                    </li>
                  ))}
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
                          <RobotFigure
                            variant="mini"
                            parts={design.parts}
                            color={design.color}
                            partColors={design.partColors}
                            robot={design.robot}
                            showFrame={false}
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

      {/* ── 완성 카드 모달 ── */}
      {card ? (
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
        />
      ) : null}
    </div>
  );
}
