"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ABILITIES,
  COLORS,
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
  colorLabel,
  colorOf,
  designCard,
  designCode,
  designJson,
  designKey,
  loadDesigns,
  isAbilityOpen,
  isColorOpen,
  isPartOpen,
  isRobotOpen,
  partLabel,
  partOf,
  partsInSlot,
  presetParts,
  randomName,
  robotLabel,
  robotOf,
  saveDesigns,
  type Design,
  type Parts,
  type RobotId,
  type SlotId,
} from "@/lib/builder";
import { t } from "@/lib/i18n";
import { MAX_DESIGNS, RANKS, formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import CompletionCard from "./CompletionCard";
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
    /* 아래 fallback으로 넘어간다 */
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

/** 등급 번호 → 그 등급이 열리는 포인트 (잠금 조건 표시용) */
const NEED_POINTS: Record<number, number> = Object.fromEntries(RANKS.map((rank) => [rank.level, rank.need]));

const STEPS = [
  { id: "bldx-robot", key: "bStepRobot" },
  { id: "bldx-parts", key: "bStepParts" },
  { id: "bldx-func", key: "bStepFuncColor" },
  { id: "bldx-done", key: "bStepDone" },
] as const;

/**
 * 커스텀 로봇 설계실 — 3D 아이언맨 격납고.
 * 로봇 종류를 고르고 부위별 3D 부품을 붙이면, 스테이지의 3D 로봇과 네 스탯,
 * 스펙이 그 자리에서 다시 계산된다. 컬러를 누르면 CSS 필터와 컬러 라이팅으로
 * 아머 색이 즉시 바뀐다.
 */
export default function BuilderView({ lang, onBack, onToast }: Props) {
  const copy = rc(lang);
  const rank = useRank();
  const level = rank.level;

  const [robot, setRobot] = useState<RobotId>("humanoid");
  const [parts, setParts] = useState<Parts>(DEFAULT_PARTS);
  const [color, setColor] = useState<string>(DEFAULT_COLOR);
  const [abilities, setAbilities] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [tab, setTab] = useState<SlotId>("head");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [step, setStep] = useState(1);
  const [flash, setFlash] = useState<{ slot: SlotId; tick: number }>({ slot: "head", tick: 0 });
  const [card, setCard] = useState<{ design: Design; mode: "draft" | "saved" } | null>(null);
  const [cardSaved, setCardSaved] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => buildStats(robot, parts, abilities), [robot, parts, abilities]);
  const specs = useMemo(() => buildSpecs(robot, parts, abilities), [robot, parts, abilities]);
  const accent = useMemo(() => accentOf(color), [color]);
  const suit = useMemo(() => colorOf(color), [color]);
  const canDo = useMemo(() => canDoLine(robot, parts, abilities, lang), [robot, parts, abilities, lang]);
  const displayName = name.trim() || autoName(robot, level, lang);
  const baseRobot = robotOf(robot);
  const moduleLabel = partLabel(partOf("module", parts.module), lang);
  const firstAbility = abilities.length > 0 ? abilityLabel(abilityOf(abilities[0])!, lang) : "";

  useEffect(() => {
    setDesigns(loadDesigns());
    setReady(true);
  }, []);

  /* 스크롤에 따라 상단 단계 바를 갱신한다 — 화면을 가장 많이 차지한 단계를 켠다. */
  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight;
      const top = 96;
      let current = 1;
      let best = 0;
      STEPS.forEach((item, index) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, top);
        if (visible > best) {
          best = visible;
          current = index + 1;
        }
      });
      setStep(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* 완성 카드가 열려 있는 동안 뒤 화면은 잠그고, ESC로 닫는다. */
  useEffect(() => {
    if (!card) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCard(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [card]);

  /* 부품 그림은 한 번 받아 두면 교체가 즉시 된다 — 첫 화면 뒤에 조용히 미리 받는다. */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      PARTS.forEach((part) => {
        const img = new Image();
        img.src = alphaOf(part);
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const goStep = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: "smooth" });
  };

  /** 부위가 방금 교체됐다는 신호 — 키가 바뀌어 찰칵 애니메이션이 다시 돈다. */
  const pulse = (slot: SlotId) => setFlash((prev) => ({ slot, tick: prev.tick + 1 }));

  const chooseRobot = (id: RobotId) => {
    const target = robotOf(id);
    if (!isRobotOpen(target, level)) {
      onToast(fill(copy.bLockedWhy, { n: target.need }));
      return;
    }
    setRobot(id);
    setParts(presetParts(id, level));
    pulse("body");
    setCard(null);
  };

  const chooseColor = (id: string) => {
    const target = colorOf(id);
    if (!isColorOpen(target, level)) {
      onToast(fill(copy.bLockedWhy, { n: target.need }));
      return;
    }
    setColor(id);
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
    setColor(DEFAULT_COLOR);
    setAbilities([]);
    setName("");
    setCompleted(false);
    onToast(copy.bReset);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const persist = (next: Design[]) => {
    setDesigns(next);
    saveDesigns(next);
  };

  /** 지금 화면의 조합을 그대로 저장한다. 저장본을 돌려주고, 한도에 걸리면 null. */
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

  /** 완성 카드용 초안 — 아직 저장하지 않은 지금 조합. */
  const draftDesign = (): Design => ({
    id: designCode(parts, colorOf(color).id, robot),
    name: displayName,
    created: new Date().toISOString(),
    robot,
    color: colorOf(color).id,
    parts: { ...parts },
    abilities: [...abilities],
  });

  /** '조립 완성!' — 완성 카드 모달을 띄운다. */
  const assemble = () => {
    setCompleted(true);
    setCardSaved(false);
    setCard({ design: draftDesign(), mode: "draft" });
  };

  const saveFromCard = () => {
    const saved = persistDesign(name);
    if (saved) {
      setCardSaved(true);
      setName("");
    }
  };

  const closeCard = () => setCard(null);

  const completeDesign = draftDesign;

  const copyJson = async () => {
    const target = designs[0] ?? completeDesign();
    const ok = await writeClipboard(
      designJson(target, buildSpecs(target.robot, target.parts, target.abilities), buildStats(target.robot, target.parts, target.abilities), lang),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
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

  const copyCard = () => copyDesignCard(designs[0] ?? completeDesign());

  const applyDesign = (design: Design) => {
    setRobot(design.robot ?? "humanoid");
    setParts({ ...design.parts });
    setColor(design.color ?? DEFAULT_COLOR);
    setAbilities([...design.abilities]);
    setName(design.name);
    setCompleted(true);
  };

  const loadDesign = (design: Design) => {
    applyDesign(design);
    onToast(copy.bLoad);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** 격납고 카드 — 조합을 스테이지에 다시 올리고, 그 조합의 완성 카드를 연다. */
  const openSavedCard = (design: Design) => {
    applyDesign(design);
    setCardSaved(true);
    setCard({ design, mode: "saved" });
  };

  const removeDesign = (id: string) => {
    persist(designs.filter((d) => d.id !== id));
  };

  const fmtDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  const tabParts = partsInSlot(tab);

  return (
    <div className="bldx">
      <div className="bldxHead">
        <div className="bldxTop">
          <button type="button" className="bldxBack" onClick={onBack}>
            ← {t(lang).home}
          </button>
          <span className="bldxLv">LV.{level}</span>
        </div>

        <nav className="bldxSteps" aria-label={copy.bTitle}>
          {STEPS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`bldxStep ${step >= index + 1 ? "on" : ""} ${step === index + 1 ? "cur" : ""}`}
              onClick={() => goStep(item.id)}
            >
              <i aria-hidden="true">{index + 1}</i>
              <span>{copy[item.key]}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* ── 격납고 스테이지 ── */}
      <section
        id="bldx-robot"
        className={`bldxStage ${completed ? "done" : ""}`}
        data-base={robot}
        ref={stageRef}
        aria-label={copy.bTitle}
      >
        <div className="bldxStageHead">
          <span className="bldxBay">
            <i aria-hidden="true" />
            IRON HANGAR · BAY 07
          </span>
          <span className="bldxStageLv">
            {completed ? "✓ " : ""}
            {robotLabel(baseRobot, lang)}
          </span>
        </div>

        <div className="bldxStageBody">
          <div className="bldxGridBg" aria-hidden="true" />
          <div className="bldxArc" style={{ "--accent": accent } as CSSProperties} aria-hidden="true" />
          <div className="bldxFloor" style={{ "--accent": accent } as CSSProperties} aria-hidden="true" />

          <div
            className="bldxHero"
            role="img"
            aria-label={`${robotLabel(baseRobot, lang)} · ${colorLabel(suit, lang)} · ${SLOTS.map((slot) =>
              partLabel(partOf(slot, parts[slot]), lang),
            ).join(" · ")}`}
          >
            <RobotFigure
              parts={parts}
              color={color}
              robot={robot}
              flashSlot={flash.slot}
              flashTick={flash.tick}
            />
          </div>

          <div className="bldxRim" style={{ "--accent": accent } as CSSProperties} aria-hidden="true" />
          <div className="bldxScanline" aria-hidden="true" />

          <div className="bldxBadges">
            <span className="bldxBadge b1">⚙ {fill(copy.bBadgeEquip, { name: moduleLabel })}</span>
            {firstAbility ? (
              <span className="bldxBadge b2">✦ {fill(copy.bBadgeEquip, { name: firstAbility })}</span>
            ) : (
              <span className="bldxBadge b2">🔧 {fill(copy.bBadgeEquip, { name: partLabel(partOf("arm", parts.arm), lang) })}</span>
            )}
            {abilities[1] ? (
              <span className="bldxBadge b3">✦ {fill(copy.bBadgeEquip, { name: abilityLabel(abilityOf(abilities[1])!, lang) })}</span>
            ) : (
              <span className="bldxBadge b3">🦿 {fill(copy.bBadgeEquip, { name: partLabel(partOf("leg", parts.leg), lang) })}</span>
            )}
          </div>

          <span className="bldxC tl" aria-hidden="true" />
          <span className="bldxC tr" aria-hidden="true" />
          <span className="bldxC bl" aria-hidden="true" />
          <span className="bldxC br" aria-hidden="true" />

          <div className="bldxHeroName">
            <span>{copy.bResultTitle}</span>
            <b>{displayName}</b>
          </div>
        </div>

        {/* 미리보기 바로 아래 컬러 팔레트 */}
        <div className="bldxPalette">
          <div className="bldxPaletteHead">
            <span>🎨 {copy.bSlotColor}</span>
            <b>{colorLabel(suit, lang)}</b>
          </div>
          <div className="bldxPaletteRow" role="group" aria-label={copy.bSlotColor}>
            {COLORS.map((item) => {
              const open = isColorOpen(item, level);
              const on = color === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bldxSw ${on ? "on" : ""} ${open ? "" : "lock"}`}
                  style={{ "--sw": item.hex } as CSSProperties}
                  aria-pressed={on}
                  aria-label={open ? colorLabel(item, lang) : `${colorLabel(item, lang)} · LV.${item.need}`}
                  title={open ? colorLabel(item, lang) : `${colorLabel(item, lang)} · LV.${item.need}`}
                  disabled={!open}
                  onClick={() => chooseColor(item.id)}
                >
                  <i aria-hidden="true" />
                  {open ? null : <span className="lk" aria-hidden="true">🔒</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 격납고 로봇 베이 선택 */}
        <div className="bldxBays" role="group" aria-label={copy.bStepRobot}>
          <div className="bldxBaysHead">
            <span>01 · {copy.bStepRobot}</span>
            <b>{copy.bRobotHint}</b>
          </div>
          <div className="bldxBayRow">
            {ROBOTS.map((item) => {
              const open = isRobotOpen(item, level);
              const on = robot === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bldxBayBtn ${on ? "on" : ""} ${open ? "" : "lock"}`}
                  aria-pressed={on}
                  aria-label={open ? robotLabel(item, lang) : `${robotLabel(item, lang)} · LV.${item.need}`}
                  title={open ? robotLabel(item, lang) : `${robotLabel(item, lang)} · LV.${item.need} · ${formatPoints(NEED_POINTS[item.need] ?? 0)}P`}
                  disabled={!open}
                  onClick={() => chooseRobot(item.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.img} alt="" loading="lazy" decoding="async" />
                  <span>{robotLabel(item, lang)}</span>
                  {open ? null : <em aria-hidden="true">🔒</em>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 실시간 스탯 */}
        <div className="bldxStats">
          <Stat label={copy.bStatPowerOut} value={stats.power} color="#ff9a5c" />
          <Stat label={copy.bStatArmor} value={stats.armor} color="#8fc4ff" />
          <Stat label={copy.bStatMobility} value={stats.mobility} color="#4fe0b4" />
          <Stat label={copy.bStatAI} value={stats.ai} color="#c79bff" />
        </div>

        <p className="bldxCanDo">
          <span>{copy.bCanDo}</span>
          {canDo}
        </p>

        <div className="bldxSpecs">
          <div>
            <span>{copy.bPower}</span>
            <b>{specs.power}<i>kW</i></b>
          </div>
          <div>
            <span>{copy.bPayload}</span>
            <b>{specs.payload}<i>kg</i></b>
          </div>
          <div>
            <span>{copy.bRuntime}</span>
            <b>{specs.runtime}<i>h</i></b>
          </div>
          <div>
            <span>{copy.bCost}</span>
            <b>${formatPoints(specs.cost)}</b>
          </div>
        </div>
      </section>

      {/* ── 2. 부품 선택 ── */}
      <section className="bldxSec" id="bldx-parts">
        <div className="bldxSecHead">
          <span className="bldxSecNo">02</span>
          <div>
            <b>{copy.bStepParts}</b>
            <p>{copy.bPartsHint}</p>
          </div>
        </div>

        <div className="bldxTabs" role="tablist" aria-label={copy.bStepParts}>
          {SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              role="tab"
              aria-selected={tab === slot}
              className={`bldxTab ${tab === slot ? "on" : ""}`}
              onClick={() => setTab(slot)}
            >
              {copy[SLOT_LABEL[slot]]}
              <i>{partLabel(partOf(slot, parts[slot]), lang)}</i>
            </button>
          ))}
        </div>

        <div className="bldxParts">
          {tabParts.map((part) => {
            const open = isPartOpen(part, level);
            const on = parts[part.slot] === part.id;
            const points = NEED_POINTS[part.need] ?? 0;
            const strongest = (
              [
                [copy.bStatPowerOut, part.power],
                [copy.bStatArmor, part.armor],
                [copy.bStatMobility, part.mobility],
                [copy.bStatAI, part.ai],
              ] as [string, number][]
            ).sort((a, b) => b[1] - a[1])[0];
            return (
              <button
                key={part.id}
                type="button"
                className={`bldxPart ${on ? "on" : ""} ${open ? "" : "lock"}`}
                aria-pressed={on}
                disabled={!open}
                onClick={() => choose(part.slot, part.id)}
              >
                <span className="bldxPartPic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={part.img} alt="" loading="lazy" decoding="async" />
                  {on ? <em className="bldxOn" aria-hidden="true">✓</em> : null}
                  {open ? null : (
                    <em className="bldxLock">
                      <span aria-hidden="true">🔒</span>
                      LV.{part.need} · {formatPoints(points)}P
                    </em>
                  )}
                </span>
                <span className="bldxPartMeta">
                  <b>{partLabel(part, lang)}</b>
                  <i>
                    {strongest[1] > 0 ? `+${strongest[0]} ${strongest[1]}` : `$${formatPoints(part.cost)}`}
                  </i>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 3. 기능·컬러 ── */}
      <section className="bldxSec" id="bldx-func">
        <div className="bldxSecHead">
          <span className="bldxSecNo">03</span>
          <div>
            <b>{copy.bStepFuncColor}</b>
            <p>{copy.bFuncHint}</p>
          </div>
          <em className="bldxPick">{fill(copy.bPickCount, { n: abilities.length })}</em>
        </div>

        <div className="bldxAbilities">
          {ABILITIES.map((ability) => {
            const open = isAbilityOpen(ability, level);
            const on = abilities.includes(ability.id);
            const points = NEED_POINTS[ability.need] ?? 0;
            return (
              <button
                key={ability.id}
                type="button"
                className={`bldxAbility ${on ? "on" : ""} ${open ? "" : "lock"}`}
                aria-pressed={on}
                disabled={!open}
                onClick={() => toggleAbility(ability.id)}
              >
                <span aria-hidden="true">{ability.emoji}</span>
                {abilityLabel(ability, lang)}
                {open ? null : (
                  <em>
                    🔒 LV.{ability.need} · {formatPoints(points)}P
                  </em>
                )}
              </button>
            );
          })}
        </div>

        <div className="bldxPalette inline">
          <div className="bldxPaletteHead">
            <span>🎨 {copy.bSlotColor}</span>
            <b>{colorLabel(suit, lang)}</b>
          </div>
          <div className="bldxPaletteRow" role="group" aria-label={copy.bSlotColor}>
            {COLORS.map((item) => {
              const open = isColorOpen(item, level);
              const on = color === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`bldxSw ${on ? "on" : ""} ${open ? "" : "lock"}`}
                  style={{ "--sw": item.hex } as CSSProperties}
                  aria-pressed={on}
                  aria-label={open ? colorLabel(item, lang) : `${colorLabel(item, lang)} · LV.${item.need}`}
                  disabled={!open}
                  onClick={() => chooseColor(item.id)}
                >
                  <i aria-hidden="true" />
                  {open ? null : <span className="lk" aria-hidden="true">🔒</span>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. 완성 ── */}
      <section className={`bldxSec bldxDone ${completed ? "isDone" : ""}`} id="bldx-done">
        <div className="bldxSecHead">
          <span className="bldxSecNo">04</span>
          <div>
            <b>{copy.bCompleteTitle}</b>
            <p>{copy.bCompleteLead}</p>
          </div>
        </div>

        <div className="bldxFinish">
          <div className="bldxFinishMain">
            <span>{copy.bResultTitle}</span>
            <b>{displayName}</b>
            <p>{canDo}</p>
          </div>
          <dl className="bldxFinishSpecs">
            <div><dt>{copy.bStatPowerOut}</dt><dd>{stats.power}</dd></div>
            <div><dt>{copy.bStatArmor}</dt><dd>{stats.armor}</dd></div>
            <div><dt>{copy.bStatMobility}</dt><dd>{stats.mobility}</dd></div>
            <div><dt>{copy.bStatAI}</dt><dd>{stats.ai}</dd></div>
          </dl>
        </div>

        <label className="bldxName">
          <span>{copy.bNameLabel}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`${copy.bNamePh} · ${displayName}`}
            maxLength={28}
            autoComplete="off"
          />
        </label>
        <div className="bldxMiniBtns">
          <button type="button" onClick={() => setName(randomName())}>
            🎲 {copy.bRandom}
          </button>
          <button type="button" onClick={copyCard}>
            {copy.bCopyText}
          </button>
          <button type="button" onClick={copyJson}>
            {copy.bCopyJson}
          </button>
        </div>
        <p className="bldxNote">{copy.bDailyNote}</p>
      </section>

      {/* ── 격납고 저장 목록 ── */}
      <section className="bldxHangar">
        <div className="bldxHangarHead">
          <h3>{copy.bHangar}</h3>
          <span>{ready ? `${designs.length} / ${MAX_DESIGNS}` : ""}</span>
        </div>
        <p className="bldxHangarLead">{copy.bHangarLead}</p>
        {designs.length === 0 ? (
          <p className="bldxEmpty">{copy.bEmpty}</p>
        ) : (
          <ul className="bldxList">
            {designs.map((design) => {
              const itemStats = buildStats(design.robot, design.parts, design.abilities);
              return (
                <li key={design.id}>
                  <span className="bldxListPic" aria-hidden="true">
                    <RobotFigure
                      variant="mini"
                      parts={design.parts}
                      color={design.color}
                      robot={design.robot}
                      showFrame={false}
                    />
                  </span>
                  <div className="bldxListBody">
                    <div className="bldxListTop">
                      <b>{design.name}</b>
                      <span>{fill(copy.bSavedAt, { date: fmtDate(design.created) })}</span>
                    </div>
                    <div className="bldxListSpecs">
                      <span>⚙ {itemStats.power}</span>
                      <span>🛡 {itemStats.armor}</span>
                      <span>🌀 {itemStats.mobility}</span>
                      <span>🧠 {itemStats.ai}</span>
                    </div>
                    <div className="bldxListBtns">
                      <button type="button" className="card" onClick={() => openSavedCard(design)}>
                        🪪 {copy.bCardOpen}
                      </button>
                      <button type="button" onClick={() => loadDesign(design)}>
                        {copy.bLoad}
                      </button>
                      <button type="button" className="del" onClick={() => removeDesign(design.id)}>
                        {copy.bDelete}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="bldxShare" role="note">
        <span aria-hidden="true">⇪</span>
        {copy.bShare}
      </div>

      {/* ── 하단 액션 바 ── */}
      <div className="bldxActions">
        <button type="button" className="bldxAct reset" onClick={reset}>
          ↺ {copy.bResetShort}
        </button>
        <button type="button" className="bldxAct go" onClick={assemble}>
          🔧 {copy.bAssemble}
        </button>
        <button type="button" className="bldxAct save" onClick={save}>
          💾 {copy.bSaveShort}
        </button>
      </div>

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
          onClose={closeCard}
        />
      ) : null}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bldxStat">
      <span>{label}</span>
      <span className="bldxTrack">
        <i style={{ width: `${Math.min(100, value)}%`, background: color }} />
      </span>
      <b>{value}</b>
    </div>
  );
}
