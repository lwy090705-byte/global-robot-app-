"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_PARTS,
  SLOTS,
  SLOT_LABEL,
  autoName,
  buildSpecs,
  designCard,
  designJson,
  designKey,
  designSummary,
  isPartOpen,
  loadDesigns,
  partOf,
  partLabel,
  partsInSlot,
  saveDesigns,
  type Design,
  type Parts,
  type SlotId,
} from "@/lib/builder";
import { t } from "@/lib/i18n";
import { MAX_DESIGNS, formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import type { Locale } from "@/lib/types";
import RobotBlueprint from "./RobotBlueprint";
import { useRank } from "./RankProvider";

type Props = {
  lang: Locale;
  onBack: () => void;
  onToast: (message: string) => void;
};

/** 3단계로 묶은 파츠 슬롯 — 번호와 쉬운 라벨로 순서를 알려 준다. */
const STEPS: { title: string; hint: string; slots: SlotId[] }[] = [
  { title: "bStep1", hint: "bStep1Hint", slots: ["purpose", "mobility"] },
  { title: "bStep2", hint: "bStep2Hint", slots: ["head", "arm"] },
  { title: "bStep3", hint: "bStep3Hint", slots: ["finish"] },
];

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

/** 커스텀 로봇 설계실 — 3단계 파츠 조합, 실시간 공학 스펙, 로컬 격납고. */
export default function BuilderView({ lang, onBack, onToast }: Props) {
  const copy = rc(lang);
  const rank = useRank();
  const level = rank.level;

  const [parts, setParts] = useState<Parts>(DEFAULT_PARTS);
  const [name, setName] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [ready, setReady] = useState(false);

  const specs = useMemo(() => buildSpecs(parts), [parts]);
  const accent = useMemo(() => partOf("finish", parts.finish).accent, [parts.finish]);
  const summary = useMemo(() => designSummary(parts, specs, lang), [parts, specs, lang]);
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
    };
    persist([design, ...designs]);
    setName("");
    const earned = rank.award();
    onToast(earned > 0 ? `${copy.bSaved} · +${earned}P` : copy.bSaved);
  };

  const copyJson = async () => {
    const target = designs[0] ?? {
      id: "draft",
      name: displayName,
      created: new Date().toISOString(),
      parts,
    };
    const ok = await writeClipboard(designJson(target, specs, lang));
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const copyCard = async () => {
    const target = designs[0] ?? {
      id: "draft",
      name: displayName,
      created: new Date().toISOString(),
      parts,
    };
    const ok = await writeClipboard(designCard(target, specs, lang, level));
    onToast(ok ? copy.bCopied : copy.bCopyFail);
  };

  const loadDesign = (design: Design) => {
    setParts({ ...design.parts });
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
        <p className="bldLockHint">🔒 {copy.bLockedHint}</p>

        <div className="bldStage">
          <RobotBlueprint parts={parts} accent={accent} />

          <div className="bldResult">
            <div className="bldResultHead">
              <span className="bldResultKicker">{copy.bResultTitle}</span>
              <b>{displayName}</b>
            </div>
            <p className="bldSummary">{summary}</p>
            <p className="bldResultLead">{copy.bResultLead}</p>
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
          </div>
        </div>

        {STEPS.map((step, stepIndex) => (
          <div className="bldStep" key={step.title}>
            <div className="bldStepHead">
              <span className="bldStepNo" aria-hidden="true">
                {stepIndex + 1}
              </span>
              <div>
                <b>{copy[step.title]}</b>
                <span>{copy[step.hint]}</span>
              </div>
            </div>

            {step.slots.map((slot) => {
              const selected = partOf(slot, parts[slot]);
              return (
                <div className="bldSlot" key={slot}>
                  <div className="bldSlotHead">
                    <b>{copy[SLOT_LABEL[slot]]}</b>
                    <span style={{ color: selected.accent }}>{partLabel(selected, lang)}</span>
                  </div>
                  <div className="bldOpts">
                    {partsInSlot(slot).map((part) => {
                      const open = isPartOpen(part, level);
                      const on = parts[slot] === part.id;
                      return (
                        <button
                          key={part.id}
                          type="button"
                          className={`bldOpt ${on ? "on" : ""} ${open ? "" : "lock"}`}
                          aria-pressed={on}
                          aria-disabled={!open}
                          onClick={() => choose(slot, part.id)}
                        >
                          <span className="dot" style={{ background: open ? part.accent : "#5b7290" }} />
                          <span className="lbl">
                            {partLabel(part, lang)}
                            {!open ? (
                              <em className="need">🔒 {fill(copy.bLockedWhy, { n: part.need })}</em>
                            ) : null}
                          </span>
                          {!open ? null : on ? (
                            <span className="ck" aria-hidden="true">
                              ✓
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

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
              const itemSpecs = buildSpecs(design.parts);
              return (
                <li key={design.id}>
                  <div className="bldItemTop">
                    <b>{design.name}</b>
                    <span>{fill(copy.bSavedAt, { date: fmtDate(design.created) })}</span>
                  </div>
                  <div className="bldItemSpecs">
                    <span>{itemSpecs.power} kW</span>
                    <span>{itemSpecs.payload} kg</span>
                    <span>{itemSpecs.runtime} h</span>
                    <span>${formatPoints(itemSpecs.cost)}</span>
                  </div>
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
