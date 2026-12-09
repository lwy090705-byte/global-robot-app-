"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BASE_SLOTS,
  MAX_SLOTS,
  MISSIONS,
  SLOT_COSTS,
  UPGRADE_COSTS,
  UPGRADE_MAX,
  dispatchId,
  formatClock,
  gearCost,
  hasAffinity,
  isReady,
  loadMissionState,
  missionOf,
  nextReturnMs,
  readyCount,
  rewardFor,
  saveMissionState,
  upgradeOf,
  type Dispatch,
  type MissionDesign,
  type MissionId,
  type MissionState,
} from "@/lib/missions";
import {
  gearsFor,
  gearLabel,
  gearNeed,
  loadDesigns,
  robotLabel,
  robotOf,
  styleLabel,
  styleOf,
  isGearOpen,
  type Design,
  type StyleId,
} from "@/lib/builder";
import { STYLE_IDS } from "@/lib/renders";
import { formatPoints } from "@/lib/rank";
import { fill, rc } from "@/lib/rankI18n";
import { mc } from "@/lib/missionI18n";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import RobotRender from "./RobotRender";
import { useRank } from "./RankProvider";

type Props = {
  lang: Locale;
  onBack: () => void;
  onDesign: () => void;
  onToast: (message: string) => void;
};

/** 이용 안내를 펼친 채로 두었는지 기억하는 키. 기본은 접힘. */
const GUIDE_KEY = "gr_msn_guide_v1";

function toMissionDesign(design: Design): MissionDesign {
  return {
    id: design.id,
    name: design.name,
    robot: design.robot,
    style: design.style,
    gear: design.gear,
  };
}

/**
 * 로봇 미션 출동소.
 *
 * 설계실에서 저장한 로봇을 현장 미션에 보내고, 복귀 시각이 지나면 보상을 받는다.
 * 출동 시각·복귀 시각은 localStorage에 timestamp로 남겨 앱을 껐다 켜도 이어진다.
 * 받은 포인트는 고급 장비 해금 · 출동 슬롯 · 로봇 강화에 쓴다.
 */
export default function MissionView({ lang, onBack, onDesign, onToast }: Props) {
  const copy = mc(lang);
  const rank = useRank();
  const points = rank.state.points;

  const [state, setState] = useState<MissionState>(() => ({
    v: 1,
    dispatches: [],
    slots: BASE_SLOTS,
    unlocked: [],
    upgrades: {},
  }));
  const [designs, setDesigns] = useState<Design[]>([]);
  const [now, setNow] = useState(() => Date.now());

  /* 출동 준비 시트 */
  const [pickSlot, setPickSlot] = useState<number | null>(null);
  const [pickDesign, setPickDesign] = useState<string | null>(null);
  const [pickMission, setPickMission] = useState<MissionId>("fire");

  const [styleTab, setStyleTab] = useState<StyleId>("slim");

  /* 이용 안내 */
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    setState(loadMissionState());
    setDesigns(loadDesigns());
    setNow(Date.now());
    try {
      setGuideOpen(window.localStorage.getItem(GUIDE_KEY) === "1");
    } catch {
      /* 저장소를 막은 브라우저는 접힌 채로 둔다 */
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (pickSlot === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [pickSlot]);

  const persist = useCallback((next: MissionState) => {
    setState(next);
    saveMissionState(next);
  }, []);

  const bySlot = useMemo(() => {
    const map = new Map<number, Dispatch>();
    for (const dispatch of state.dispatches) map.set(dispatch.slot, dispatch);
    return map;
  }, [state.dispatches]);

  const ready = readyCount(state, now);
  const nextReturn = nextReturnMs(state, now);

  const toggleGuide = () => {
    setGuideOpen((open) => {
      const next = !open;
      try {
        window.localStorage.setItem(GUIDE_KEY, next ? "1" : "0");
      } catch {
        /* 저장 실패는 무시하고 이번 화면만 펼친다 */
      }
      return next;
    });
  };

  const guideSteps = [
    { title: copy.msnGuideS1, body: copy.msnGuideB1 },
    { title: copy.msnGuideS2, body: copy.msnGuideB2 },
    { title: copy.msnGuideS3, body: copy.msnGuideB3 },
  ];

  const durationLabel = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0) return fill(copy.msnTimeHm, { h, m });
    return fill(copy.msnTimeM, { m });
  };

  const openPicker = (slot: number) => {
    if (!designs.length) {
      onToast(copy.msnNoDesigns);
      return;
    }
    setPickDesign(designs[0]?.id ?? null);
    setPickMission("fire");
    setPickSlot(slot);
  };

  const startDispatch = () => {
    if (pickSlot === null) return;
    const design = designs.find((item) => item.id === pickDesign);
    if (!design) return;
    const mission = missionOf(pickMission);
    const upgrade = upgradeOf(state, design.id);
    const start = Date.now();
    const dispatch: Dispatch = {
      id: dispatchId(),
      mission: mission.id,
      design: toMissionDesign(design),
      start,
      end: start + mission.minutes * 60_000,
      reward: rewardFor(mission, toMissionDesign(design), upgrade),
      slot: pickSlot,
    };
    persist({ ...state, dispatches: [...state.dispatches.filter((item) => item.slot !== pickSlot), dispatch] });
    setNow(start);
    setPickSlot(null);
    onToast(fill(copy.msnSent, { name: design.name }));
  };

  const claim = (dispatch: Dispatch) => {
    if (!isReady(dispatch, Date.now())) return;
    rank.credit(dispatch.reward);
    persist({ ...state, dispatches: state.dispatches.filter((item) => item.id !== dispatch.id) });
    onToast(fill(copy.msnGot, { n: formatPoints(dispatch.reward) }));
  };

  const buySlot = () => {
    const next = state.slots + 1;
    if (next > MAX_SLOTS) return;
    const cost = SLOT_COSTS[next];
    if (!cost) return;
    if (points < cost) {
      onToast(copy.msnNoPts);
      return;
    }
    if (!rank.spend(cost)) {
      onToast(copy.msnNoPts);
      return;
    }
    persist({ ...state, slots: next });
  };

  const unlockGear = (style: StyleId, gearId: Design["gear"]) => {
    const cost = gearCost(gearsFor(style).map((item) => item.id), gearId);
    if (!cost) return;
    const key = `${style}-${gearId}`;
    if (state.unlocked.includes(key)) return;
    if (points < cost) {
      onToast(copy.msnNoPts);
      return;
    }
    if (!rank.spend(cost)) {
      onToast(copy.msnNoPts);
      return;
    }
    persist({ ...state, unlocked: [...state.unlocked, key] });
  };

  const upgrade = (design: Design) => {
    const lv = upgradeOf(state, design.id);
    if (lv >= UPGRADE_MAX) return;
    const cost = UPGRADE_COSTS[lv] ?? UPGRADE_COSTS[UPGRADE_COSTS.length - 1];
    if (points < cost) {
      onToast(copy.msnNoPts);
      return;
    }
    if (!rank.spend(cost)) {
      onToast(copy.msnNoPts);
      return;
    }
    persist({ ...state, upgrades: { ...state.upgrades, [design.id]: lv + 1 } });
  };

  const pickedDesign = designs.find((item) => item.id === pickDesign) ?? null;
  const pickedMission = missionOf(pickMission);
  const pickedUpgrade = pickedDesign ? upgradeOf(state, pickedDesign.id) : 0;
  const pickedReward = pickedDesign
    ? rewardFor(pickedMission, toMissionDesign(pickedDesign), pickedUpgrade)
    : pickedMission.reward;

  const styleGears = gearsFor(styleTab).slice(5);

  return (
    <div className="msn">
      <header className="msnTop">
        <button type="button" className="msnBack" onClick={onBack}>
          ← {t(lang).home}
        </button>
        <div className="msnHead">
          <span className="msnKicker">{copy.msnHomeKicker}</span>
          <h1>{copy.msnTitle}</h1>
        </div>
        <span className="msnWallet">
          <b>{formatPoints(points)}</b>
          <i>P</i>
        </span>
      </header>

      <div className="msnIntro">
        <p className="msnLead">{copy.msnLead}</p>
        <button
          type="button"
          className="msnGuideBtn"
          aria-expanded={guideOpen}
          aria-controls="msnGuidePanel"
          onClick={toggleGuide}
        >
          <span className="msnGuideQ" aria-hidden="true">
            ?
          </span>
          <span className="msnGuideBtnText">{copy.msnGuideBtn}</span>
          <span className="msnGuideCaret" aria-hidden="true">
            ▾
          </span>
        </button>
      </div>

      {guideOpen ? (
        <div className="msnGuide" id="msnGuidePanel" role="region" aria-label={copy.msnGuideTitle}>
          <div className="msnGuideHead">
            <b>{copy.msnGuideTitle}</b>
            <span aria-hidden="true">1 → 2 → 3</span>
          </div>
          <ol className="msnGuideSteps">
            {guideSteps.map((step, index) => (
              <li key={step.title} className="msnGuideStep">
                <span className="msnGuideNum" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="msnGuideText">
                  <b>{step.title}</b>
                  <span>{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {/* ── 출동 슬롯 ── */}
      <section className="msnSec" aria-label={copy.msnSlots}>
        <div className="msnSecHead">
          <h2>{copy.msnSlots}</h2>
          <span>
            {copy.msnActiveN.replace("{n}", String(state.dispatches.length))} ·{" "}
            {copy.msnReadyN.replace("{n}", String(ready))}
          </span>
        </div>

        <div className="msnSlots">
          {Array.from({ length: state.slots }, (_, slot) => {
            const dispatch = bySlot.get(slot);
            if (!dispatch) {
              return (
                <button key={slot} type="button" className="msnSlot empty" onClick={() => openPicker(slot)}>
                  <span className="msnSlotTag">{fill(copy.msnSlot, { n: slot + 1 })}</span>
                  <span className="msnSlotPlus" aria-hidden="true">
                    +
                  </span>
                  <b>{copy.msnEmpty}</b>
                  <span className="msnSlotGo">{copy.msnDispatch} →</span>
                </button>
              );
            }
            const mission = missionOf(dispatch.mission);
            const done = isReady(dispatch, now);
            const span = Math.max(1, dispatch.end - dispatch.start);
            const pct = Math.min(100, Math.max(0, ((now - dispatch.start) / span) * 100));
            return (
              <div key={slot} className={`msnSlot live ${done ? "done" : ""}`}>
                <span className="msnSlotTag">{fill(copy.msnSlot, { n: slot + 1 })}</span>
                <div className="msnSlotBody">
                  <span className="msnSlotPic" aria-hidden="true">
                    <RobotRender robot={dispatch.design.robot} style={dispatch.design.style} gear={dispatch.design.gear} variant="thumb" />
                  </span>
                  <div className="msnSlotText">
                    <span className="msnSlotMission">
                      <i aria-hidden="true">{mission.emoji}</i>
                      {copy[mission.nameKey]}
                    </span>
                    <b>{dispatch.design.name}</b>
                    <span className="msnSlotState">
                      {done ? copy.msnReady : `${copy.msnLeft} ${formatClock(dispatch.end - now)}`}
                    </span>
                  </div>
                </div>
                <span className="msnBar" aria-hidden="true">
                  <i style={{ width: `${pct}%` }} />
                </span>
                <div className="msnSlotFoot">
                  <span className="msnReward">{fill(copy.msnReward, { n: formatPoints(dispatch.reward) })}</span>
                  <button type="button" className={`msnClaim ${done ? "on" : ""}`} onClick={() => claim(dispatch)} disabled={!done}>
                    {done ? copy.msnClaim : copy.msnActive}
                  </button>
                </div>
              </div>
            );
          })}

          {state.slots < MAX_SLOTS ? (
            <button type="button" className="msnSlot buy" onClick={buySlot}>
              <span className="msnSlotTag">{fill(copy.msnSlot, { n: state.slots + 1 })}</span>
              <span className="msnSlotPlus" aria-hidden="true">
                🔓
              </span>
              <b>{copy.msnSlotAdd}</b>
              <span className="msnSlotGo">{fill(copy.msnBuySlot, { n: formatPoints(SLOT_COSTS[state.slots + 1] ?? 0) })}</span>
            </button>
          ) : (
            <div className="msnSlot full">
              <span className="msnSlotTag">MAX</span>
              <b>{copy.msnSlotsFull}</b>
            </div>
          )}
        </div>
        <p className="msnTip">{copy.msnTip}</p>
      </section>

      {/* ── 미션 목록 ── */}
      <section className="msnSec" aria-label={copy.msnListTitle}>
        <div className="msnSecHead">
          <h2>{copy.msnListTitle}</h2>
          {nextReturn !== null && nextReturn > 0 ? (
            <span>{fill(copy.msnNext, { t: formatClock(nextReturn) })}</span>
          ) : null}
        </div>
        <div className="msnMissions">
          {MISSIONS.map((mission) => (
            <div key={mission.id} className="msnMission">
              <span className="msnMissionIcon" aria-hidden="true">
                {mission.emoji}
              </span>
              <div className="msnMissionText">
                <b>{copy[mission.nameKey]}</b>
                <span>{copy[mission.descKey]}</span>
                <span className="msnMissionTags">
                  <i>{fill(copy.msnEta, { t: durationLabel(mission.minutes) })}</i>
                  <i>{fill(copy.msnBase, { n: mission.reward })}</i>
                  <i className="fit">
                    {copy.msnAffinity}: {mission.affinity.map((id) => styleLabel(styleOf(id), lang)).join(" · ")}
                  </i>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 포인트 사용처 ── */}
      <section className="msnSec" aria-label={copy.msnGearTitle}>
        <div className="msnSecHead">
          <h2>{copy.msnGearTitle}</h2>
          <span>{copy.msnGearLead}</span>
        </div>
        <div className="msnStyleTabs" role="tablist">
          {STYLE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={styleTab === id}
              className={styleTab === id ? "on" : ""}
              onClick={() => setStyleTab(id)}
            >
              {styleLabel(styleOf(id), lang)}
            </button>
          ))}
        </div>
        <div className="msnGears">
          {styleGears.map((gear) => {
            const key = `${styleTab}-${gear.id}`;
            const owned = state.unlocked.includes(key);
            const openByLevel = isGearOpen(styleTab, gear, rank.level);
            const cost = gearCost(gearsFor(styleTab).map((item) => item.id), gear.id) ?? 0;
            const need = gearNeed(styleTab, gear.id);
            return (
              <div key={gear.id} className={`msnGear ${owned || openByLevel ? "open" : ""}`}>
                <span className="msnGearPic" aria-hidden="true">
                  <RobotRender robot="humanoid" style={styleTab} gear={gear.id} variant="thumb" />
                </span>
                <div className="msnGearText">
                  <b>
                    {gear.emoji} {gearLabel(gear, lang)}
                  </b>
                  <span>
                    {owned || openByLevel ? copy.msnUnlocked : fill(copy.msnLvNeed, { n: need })}
                  </span>
                </div>
                {owned || openByLevel ? (
                  <span className="msnGearOn">✓</span>
                ) : (
                  <button type="button" className="msnGearBtn" onClick={() => unlockGear(styleTab, gear.id)}>
                    {formatPoints(cost)}P
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="msnSecHead sub">
          <h2>{copy.msnUpgradeTitle}</h2>
          <span>{copy.msnUpgradeLead}</span>
        </div>
        {designs.length ? (
          <div className="msnUpgrades">
            {designs.map((design) => {
              const lv = upgradeOf(state, design.id);
              const cost = lv >= UPGRADE_MAX ? 0 : (UPGRADE_COSTS[lv] ?? 0);
              return (
                <div key={design.id} className="msnUpgrade">
                  <span className="msnGearPic" aria-hidden="true">
                    <RobotRender robot={design.robot} style={design.style} gear={design.gear} variant="thumb" />
                  </span>
                  <div className="msnGearText">
                    <b>{design.name}</b>
                    <span>
                      {lv >= UPGRADE_MAX ? copy.msnMaxed : fill(copy.msnUpgradeLv, { n: lv })} ·{" "}
                      {fill(copy.msnUpgraded, { n: Math.round(lv * 5) })}
                    </span>
                  </div>
                  {lv >= UPGRADE_MAX ? (
                    <span className="msnGearOn">MAX</span>
                  ) : (
                    <button type="button" className="msnGearBtn" onClick={() => upgrade(design)}>
                      {formatPoints(cost)}P
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <button type="button" className="msnDesignCta" onClick={onDesign}>
            🔧 {copy.msnGoDesign}
          </button>
        )}
      </section>

      {/* ── 출동 준비 시트 ── */}
      {pickSlot !== null ? (
        <div className="msnPickerWrap" role="dialog" aria-modal="true" onClick={() => setPickSlot(null)}>
          <div className="msnPicker" onClick={(event) => event.stopPropagation()}>
            <div className="msnPickerHead">
              <b>{copy.msnPickTitle}</b>
              <span>{fill(copy.msnSlot, { n: pickSlot + 1 })}</span>
              <button type="button" className="msnPickerX" onClick={() => setPickSlot(null)} aria-label={copy.msnClose}>
                ✕
              </button>
            </div>

            <p className="msnPickerLabel">{copy.msnPickDesign}</p>
            {designs.length ? (
              <div className="msnDesignRow">
                {designs.map((design) => (
                  <button
                    key={design.id}
                    type="button"
                    className={`msnDesignPick ${pickDesign === design.id ? "on" : ""}`}
                    onClick={() => setPickDesign(design.id)}
                    aria-pressed={pickDesign === design.id}
                  >
                    <span className="msnDesignPic">
                      <RobotRender robot={design.robot} style={design.style} gear={design.gear} variant="thumb" />
                    </span>
                    <b>{design.name}</b>
                    <span>{robotLabel(robotOf(design.robot), lang)}</span>
                    <i>
                      {copy.msnStyle}: {styleLabel(styleOf(design.style), lang)}
                    </i>
                    {pickedDesign?.id === design.id && hasAffinity(pickedMission, toMissionDesign(design)) ? (
                      <em className="msnFit">{copy.msnBonus}</em>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <div className="msnNoDesign">
                <p>{copy.msnNoDesigns}</p>
                <button type="button" onClick={onDesign}>
                  🔧 {copy.msnGoDesign}
                </button>
              </div>
            )}

            <p className="msnPickerLabel">{copy.msnPickMission}</p>
            <div className="msnMissionRow">
              {MISSIONS.map((mission) => (
                <button
                  key={mission.id}
                  type="button"
                  className={`msnMissionPick ${pickMission === mission.id ? "on" : ""}`}
                  onClick={() => setPickMission(mission.id)}
                  aria-pressed={pickMission === mission.id}
                >
                  <i aria-hidden="true">{mission.emoji}</i>
                  <b>{copy[mission.nameKey]}</b>
                  <span>{durationLabel(mission.minutes)}</span>
                </button>
              ))}
            </div>

            <div className="msnPickerFoot">
              <div className="msnPickerEta">
                <span>{copy.msnExpected}</span>
                <b>+{formatPoints(pickedReward)}P</b>
                <i>{fill(copy.msnEta, { t: durationLabel(pickedMission.minutes) })}</i>
              </div>
              <div className="msnPickerBtns">
                <button type="button" className="cancel" onClick={() => setPickSlot(null)}>
                  {copy.msnCancel}
                </button>
                <button type="button" className="go" onClick={startDispatch} disabled={!pickedDesign}>
                  {copy.msnStart}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
