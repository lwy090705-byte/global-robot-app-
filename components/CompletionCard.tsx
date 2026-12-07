"use client";

import {
  SLOTS,
  SLOT_LABEL,
  buildStats,
  canDoLine,
  colorLabel,
  colorOf,
  designCode,
  partLabel,
  partOf,
  robotLabel,
  robotOf,
  slotColor,
  type Design,
} from "@/lib/builder";
import type { Locale } from "@/lib/types";
import Robot3DViewer from "./Robot3DViewer";

/**
 * [나만의 커스텀 로봇 완성 카드] — '조립 완성!'을 누르면 화면 한가운데 뜨는 결과 카드.
 * 방금 조립한 파츠 조합을 그대로 크게 보여 주고, 이름 · 고유 코드 · 사양 · 저장/복사/닫기를 담는다.
 */

type Props = {
  design: Design;
  mode: "draft" | "saved";
  name: string;
  saved: boolean;
  lang: Locale;
  copy: Record<string, string>;
  onName: (value: string) => void;
  onSave: () => void;
  onCopy: () => void;
  onClose: () => void;
};

const STAT_COLORS: Array<[keyof ReturnType<typeof buildStats>, string]> = [
  ["power", "#ff9a5c"],
  ["armor", "#8fc4ff"],
  ["mobility", "#4fe0b4"],
  ["ai", "#c79bff"],
];

export default function CompletionCard({
  design,
  mode,
  name,
  saved,
  lang,
  copy,
  onName,
  onSave,
  onCopy,
  onClose,
}: Props) {
  const stats = buildStats(design.robot, design.parts, design.abilities);
  const suit = colorOf(design.color);
  const code = designCode(design.parts, design.color, design.robot, design.partColors);
  const canDo = canDoLine(design.robot, design.parts, design.abilities, lang);
  const labels: Record<string, string> = {
    power: copy.bStatPowerOut,
    armor: copy.bStatArmor,
    mobility: copy.bStatMobility,
    ai: copy.bStatAI,
  };

  return (
    <div className="grCard" role="dialog" aria-modal="true" aria-label={copy.bCardTitle} onClick={onClose}>
      <div className="grCardSheet" onClick={(event) => event.stopPropagation()}>
        <span className="grCardGlow" aria-hidden="true" />
        <button type="button" className="grCardX" onClick={onClose} aria-label={copy.bCardClose}>
          ✕
        </button>

        <header className="grCardHead">
          <span className="grCardKicker">
            <i aria-hidden="true" />
            GLOBAL ROBOT · ASSEMBLY COMPLETE
          </span>
          <h2>{copy.bCardTitle}</h2>
          {mode === "draft" ? (
            <input
              className="grCardName"
              value={name}
              onChange={(event) => onName(event.target.value)}
              placeholder={design.name}
              maxLength={28}
              autoComplete="off"
              aria-label={copy.bNameLabel}
            />
          ) : (
            <p className="grCardNameRO">{design.name}</p>
          )}
          <p className="grCardCode">
            <span>{copy.bCardCode}</span>
            <code>{code}</code>
          </p>
        </header>

        <div className="grCardStage">
          <span className="grCardGrid" aria-hidden="true" />
          <span className="grCardRing" aria-hidden="true" />
          <Robot3DViewer
            variant="card"
            interactive={false}
            parts={design.parts}
            color={design.color}
            partColors={design.partColors}
            robot={design.robot}
          />
          <span className="grCardTag">
            {robotLabel(robotOf(design.robot), lang)} · {colorLabel(suit, lang)}
          </span>
        </div>

        <ul className="grCardParts">
          {SLOTS.map((slot) => {
            const own = slotColor(slot, design.color, design.partColors);
            return (
              <li key={slot} className={`s-${slot}`}>
                <i>{copy[SLOT_LABEL[slot]]}</i>
                <b>{partLabel(partOf(slot, design.parts[slot]), lang)}</b>
                <em className="grCardDot" style={{ background: own.hex }} title={colorLabel(own, lang)} />
              </li>
            );
          })}
        </ul>

        <ul className="grCardStats">
          {STAT_COLORS.map(([key, hue]) => (
            <li key={key}>
              <span>{labels[key]}</span>
              <i>
                <em style={{ width: `${Math.min(100, stats[key])}%`, background: hue }} />
              </i>
              <b>{stats[key]}</b>
            </li>
          ))}
        </ul>

        <p className="grCardCanDo">
          <span>{copy.bCanDo}</span>
          {canDo}
        </p>

        <div className="grCardBtns">
          <button type="button" className="save" onClick={onSave} disabled={saved}>
            {saved ? `✓ ${copy.bCardSaved}` : `💾 ${copy.bCardSave}`}
          </button>
          <button type="button" className="copy" onClick={onCopy}>
            📋 {copy.bCardCopy}
          </button>
          <button type="button" className="close" onClick={onClose}>
            {copy.bCardClose}
          </button>
        </div>
        <p className="grCardNote">{copy.bCostNote}</p>
      </div>
    </div>
  );
}
