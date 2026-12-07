"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ABILITIES,
  DEFAULT_PARTS,
  MAX_ABILITIES,
  PRESETS,
  SLOTS,
  SLOT_LABEL,
  SLOT_STEP,
  abilityLabel,
  abilityOf,
  accentOf,
  autoName,
  buildSpecs,
  buildStats,
  canDoLine,
  designCard,
  designJson,
  designKey,
  designSummary,
  isAbilityOpen,
  isPartOpen,
  loadDesigns,
  partLabel,
  partOf,
  partsInSlot,
  presetLabel,
  randomName,
  robotRole,
  roleLabel,
  saveDesigns,
  type Design,
  type Parts,
  type SlotId,
  type Stats,
} from "@/lib/builder";
import { t } from "@/lib/i18n";
import { MAX_DESIGNS, RANKS, formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import RobotBlueprint from "./RobotBlueprint";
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

/**
 * 커스텀 로봇 설계실 — 부위별 파츠를 고르면 미리보기가 바로 조립된다.
 * 머리 · 몸통 · 팔 · 다리 · 컬러 · 특별 능력 · 이름 순서로 누구나 쉽게 만든다.
 */
export default function BuilderView({ lang, onBack, onToast }: Props) {
  const copy = rc(lang);
  const rank = useRank();
  const level = rank.level;

  const [parts, setParts] = useState<Parts>(DEFAULT_PARTS);
  const [abilities, setAbilities] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [ready, setReady] = useState(false);

  const stats = useMemo(() => buildStats(parts, abilities), [parts, abilities]);
  const specs = useMemo(() => buildSpecs(parts, abilities), [parts, abilities]);
  const accent = useMemo(() => accentOf(parts), [parts]);
  const summary = useMemo(() => designSummary(parts, stats, lang), [parts, stats, lang]);
  const canDo = useMemo(() => canDoLine(parts, abilities, lang), [parts, abilities, lang]);
  const displayName = name.trim() || autoName(parts, level, lang);

  useEffect(() => {
    setDesigns(loadDesigns());
    setReady(true);
  }, []);

  const choose = (slot: SlotId, id: string) => {
    const part = partOf(slot, id);
    if (!isPartOpen(part, level)) {
      onToast(fill(copy.bLockedWhy, { n: part.need }));
      return;
    }
    setParts((prev) => ({ ...prev, [slot]: id }));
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

  const applyPreset = (presetId: string) => {
    const preset = PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setParts({ ...preset.parts });
    setAbilities(preset.abilities.filter((id) => isPartOpenColorSafe(id, level)));
    onToast(presetLabel(preset, lang));
  };

  /** 프리셋 능력 중 잠긴 것은 빼고 넣는다. */
  function isPartOpenColorSafe(id: string, userLevel: number): boolean {
    const ability = abilityOf(id);
    return ability ? isAbilityOpen(ability, userLevel) : false;
  }

  const persist = (next: Design[]) => {
    setDesigns(next);
    saveDesigns(next);
  };

  const save = () => {
    if (designs.length >= MAX_DESIGNS) {
      onToast(copy.bFull);
      return;
    }
    const trimmed = name.trim().slice(0, 28);
    const design: Design = {
      id: designKey(),
      name: trimmed || autoName(parts, level, lang),
      created: new Date().toISOString(),
      parts: { ...parts },
      abilities: [...abilities],
    };
    persist([design, ...designs]);
    setName("");
    const earned = rank.award();
    onToast(earned > 0 ? `${copy.bSaved} · +${earned}P` : copy.bSaved);
  };

  const copyJson = async () => {
    const target: Design = designs[0] ?? {
      id: "draft",
      name: displayName,
      created: new Date().toISOString(),
      parts,
      abilities,
    };
    const ok = await writeClipboard(
      designJson(target, buildSpecs(target.parts, target.abilities), buildStats(target.parts, target.abilities), lang),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const copyCard = async () => {
    const target: Design = designs[0] ?? {
      id: "draft",
      name: displayName,
      created: new Date().toISOString(),
      parts,
      abilities,
    };
    const ok = await writeClipboard(
      designCard(
        target,
        buildSpecs(target.parts, target.abilities),
        buildStats(target.parts, target.abilities),
        lang,
        level,
      ),
    );
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const loadDesign = (design: Design) => {
    setParts({ ...design.parts });
    setAbilities([...design.abilities]);
    setName(design.name);
    onToast(copy.bLoad);
  };

  const removeDesign = (id: string) => {
    persist(designs.filter((d) => d.id !== id));
  };

  const fmtDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <div className="bldWrap">
      <div className="bldTop">
        <button type="button" className="bldBack" onClick={onBack}>
          ← {t(lang).home}
        </button>
        <span className="bldLv">LV.{level}</span>
      </div>

      <section className="panel bldPanel">
        <span className="bldKicker">{copy.bKicker}</span>
        <h2>{copy.bTitle}</h2>
        <p className="bldIntro">{copy.bIntro}</p>

        <div className="bldLevelNote">
          {level > 1 ? fill(copy.bLevelNote, { cur: level, next: level - 1 }) : copy.pMax}
        </div>

        {/* ── 원터치 빠른 시작 ── */}
        <div className="bldPresets">
          <div className="bldPresetHead">
            <b>⚡ {copy.bPresetTitle}</b>
            <span>{copy.bPresetHint}</span>
          </div>
          <div className="bldPresetRow">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="bldPresetBtn"
                onClick={() => applyPreset(preset.id)}
              >
                <span aria-hidden="true">{preset.emoji}</span>
                {presetLabel(preset, lang)}
              </button>
            ))}
          </div>
        </div>

        {/* ── 미리보기 + 결과 ── */}
        <div className="bldStage">
          <RobotBlueprint parts={parts} accent={accent} />

          {/* 미리보기 바로 아래 늘 보이는 컬러 팔레트 */}
          <div className="bldPalette">
            <div className="bldPaletteHead">
              <span>🎨 {copy.bSlotColor}</span>
              <b>{partLabel(partOf("color", parts.color), lang)}</b>
            </div>
            <div className="bldPaletteRow" role="group" aria-label={copy.bSlotColor}>
              {partsInSlot("color").map((part) => {
                const open = isPartOpen(part, level);
                const on = parts.color === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    className={`bldSwatchBtn ${on ? "on" : ""} ${open ? "" : "lock"}`}
                    style={{ background: part.hex }}
                    aria-pressed={on}
                    aria-label={partLabel(part, lang)}
                    title={open ? partLabel(part, lang) : `${partLabel(part, lang)} · LV.${part.need}`}
                    disabled={!open}
                    onClick={() => choose("color", part.id)}
                  >
                    {open ? (
                      on ? (
                        <span aria-hidden="true">✓</span>
                      ) : null
                    ) : (
                      <span className="lk" aria-hidden="true">
                        🔒
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bldResult">
            <div className="bldResultHead">
              <span>{copy.bResultTitle}</span>
              <b>
                <i className="bldNameDot" style={{ background: accent }} aria-hidden="true" />
                {displayName}
              </b>
            </div>

            <p className="bldCanDo">
              <span>{copy.bCanDo}</span>
              {canDo}
            </p>

            <div className="bldStats">
              <StatBar label={copy.bStatPower} value={stats.strength} icon="💪" color="#ff9a5c" />
              <StatBar label={copy.bStatBrain} value={stats.brain} icon="🧠" color="#7fb4ff" />
              <StatBar label={copy.bStatSpeed} value={stats.speed} icon="⚡" color="#4fe0b4" />
              <StatBar label={copy.bStatCharm} value={stats.charm} icon="💗" color="#ff8fc4" />
            </div>

            <div className="bldSpecs">
              <div className="bldSpec">
                <span>{copy.bPower}</span>
                <b>
                  {specs.power}
                  <i>kW</i>
                </b>
              </div>
              <div className="bldSpec">
                <span>{copy.bPayload}</span>
                <b>
                  {specs.payload}
                  <i>kg</i>
                </b>
              </div>
              <div className="bldSpec">
                <span>{copy.bRuntime}</span>
                <b>
                  {specs.runtime}
                  <i>h</i>
                </b>
              </div>
              <div className="bldSpec">
                <span>{copy.bCost}</span>
                <b>${formatPoints(specs.cost)}</b>
              </div>
            </div>
            <p className="bldSummary">{summary}</p>
          </div>
        </div>

        {/* ── 부위별 파츠 ── */}
        {SLOTS.map((slot, index) => {
          const selected = partOf(slot, parts[slot]);
          return (
            <div className="bldStep" key={slot}>
              <div className="bldStepHead">
                <span className="bldStepNo" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <b>{copy[SLOT_STEP[slot]]}</b>
                  <span>{copy[`${SLOT_STEP[slot]}Hint`]}</span>
                </div>
              </div>

              <div className="bldSlot">
                <div className="bldSlotHead">
                  <b>{copy[SLOT_LABEL[slot]]}</b>
                  <span style={{ color: slot === "color" ? accent : undefined }}>
                    {slot === "color" ? (
                      <>
                        <i className="bldSwatch" style={{ background: accent }} aria-hidden="true" />
                      </>
                    ) : null}
                    {partLabel(selected, lang)}
                  </span>
                </div>

                <div className={`bldOpts ${slot === "color" ? "colors" : ""}`}>
                  {partsInSlot(slot).map((part) => {
                    const open = isPartOpen(part, level);
                    const on = parts[slot] === part.id;
                    const points = NEED_POINTS[part.need] ?? 0;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        className={`bldOpt ${on ? "on" : ""} ${open ? "" : "lock"}`}
                        aria-pressed={on}
                        disabled={!open}
                        onClick={() => choose(slot, part.id)}
                      >
                        <span className="bldOptIco" aria-hidden="true">
                          {slot === "color" ? (
                            <i className="bldSwatch big" style={{ background: part.hex }} />
                          ) : (
                            part.emoji
                          )}
                        </span>
                        <span className="lbl">{partLabel(part, lang)}</span>
                        {open ? (
                          on ? (
                            <span className="ck" aria-hidden="true">
                              ✓
                            </span>
                          ) : null
                        ) : (
                          <span className="need">
                            🔒 LV.{part.need} · {formatPoints(points)}P
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* ── 특별 능력 ── */}
        <div className="bldStep">
          <div className="bldStepHead">
            <span className="bldStepNo" aria-hidden="true">
              {SLOTS.length + 1}
            </span>
            <div>
              <b>{copy.bStepAbility}</b>
              <span>{copy.bAbilityHint}</span>
            </div>
            <em className="bldPickCount">{fill(copy.bPickCount, { n: abilities.length })}</em>
          </div>

          <div className="bldAbilities">
            {ABILITIES.map((ability) => {
              const open = isAbilityOpen(ability, level);
              const on = abilities.includes(ability.id);
              const points = NEED_POINTS[ability.need] ?? 0;
              return (
                <button
                  key={ability.id}
                  type="button"
                  className={`bldAbility ${on ? "on" : ""} ${open ? "" : "lock"}`}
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
        </div>

        {/* ── 이름 짓기 ── */}
        <div className="bldStep">
          <div className="bldStepHead">
            <span className="bldStepNo" aria-hidden="true">
              {SLOTS.length + 2}
            </span>
            <div>
              <b>{copy.bStepName}</b>
              <span>{copy.bStepNameHint}</span>
            </div>
          </div>

          <div className="bldSave">
            <label className="bldName">
              <span>{copy.bNameLabel}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`${copy.bNamePh} · ${displayName}`}
                maxLength={28}
                autoComplete="off"
              />
            </label>
            <button type="button" className="btn bldRandom" onClick={() => setName(randomName())}>
              🎲 {copy.bRandom}
            </button>

            <div className="bldBtns">
              <button type="button" className="btn bldPrimary" onClick={save}>
                ⤓ {copy.bSave}
              </button>
              <button type="button" className="btn bldGhost" onClick={copyJson}>
                {copy.bCopyJson}
              </button>
              <button type="button" className="btn bldGhost" onClick={copyCard}>
                {copy.bCopyText}
              </button>
            </div>
            <p className="bldNote">{copy.bDailyNote}</p>
          </div>
        </div>

        <div className="bldShare" role="note">
          <span aria-hidden="true">⇪</span>
          {copy.bShare}
        </div>
      </section>

      <section className="panel bldHangar">
        <div className="bldHangarHead">
          <h3>{copy.bHangar}</h3>
          <span>{ready ? `${designs.length} / ${MAX_DESIGNS}` : ""}</span>
        </div>
        <p className="lead">{copy.bHangarLead}</p>
        {designs.length === 0 ? (
          <p className="bldEmpty">{copy.bEmpty}</p>
        ) : (
          <ul className="bldList">
            {designs.map((design) => {
              const itemStats: Stats = buildStats(design.parts, design.abilities);
              const itemRole = robotRole(design.parts, design.abilities);
              return (
                <li key={design.id}>
                  <div className="bldItemTop">
                    <b>{design.name}</b>
                    <span>{fill(copy.bSavedAt, { date: fmtDate(design.created) })}</span>
                  </div>
                  <div className="bldItemSpecs">
                    <span>💪 {itemStats.strength}</span>
                    <span>🧠 {itemStats.brain}</span>
                    <span>⚡ {itemStats.speed}</span>
                    <span>💗 {itemStats.charm}</span>
                  </div>
                  <p className="bldItemRole">{roleLabel(itemRole, lang)}</p>
                  <div className="bldItemBtns">
                    <button type="button" onClick={() => loadDesign(design)}>
                      {copy.bLoad}
                    </button>
                    <button type="button" className="del" onClick={() => removeDesign(design.id)}>
                      {copy.bDelete}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="bldNote foot">{copy.bCostNote}</p>
    </div>
  );
}

function StatBar({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
}) {
  return (
    <div className="bldStat">
      <span className="bldStatLbl">
        <i aria-hidden="true">{icon}</i>
        {label}
      </span>
      <span className="bldStatTrack">
        <i style={{ width: `${value}%`, background: color }} />
      </span>
      <b>{value}</b>
    </div>
  );
}
