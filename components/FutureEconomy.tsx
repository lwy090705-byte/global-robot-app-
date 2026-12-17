"use client";

import { useMemo, useRef, useState } from "react";
import { CATS } from "@/lib/i18n";
import { fill, gc } from "@/lib/gigI18n";
import { ROBOTS } from "@/lib/robots";
import {
  DAYS,
  JOBS,
  PRICED_ROBOTS,
  SITES,
  calcGig,
  comboStats,
  jobById,
  suggestionsFor,
  usd,
  usdRate,
  type GigJobId,
  type SiteId,
} from "@/lib/gigModel";
import type { CategoryId, Locale } from "@/lib/types";

type Props = {
  lang: Locale;
  /** 제휴·렌탈 문의 모달(기존 PartnerCard)을 바로 연다 */
  onContact: () => void;
};

const SKILLS = [
  { id: "barista", label: "gigSkillBarista" },
  { id: "patrol", label: "gigSkillPatrol" },
  { id: "care", label: "gigSkillCare" },
  { id: "lang", label: "gigSkillLang" },
] as const;

type SkillId = (typeof SKILLS)[number]["id"];

const JOB_KEYS: Record<GigJobId, "gigJobServe" | "gigJobPatrol" | "gigJobDelivery" | "gigJobCare"> = {
  serve: "gigJobServe",
  patrol: "gigJobPatrol",
  delivery: "gigJobDelivery",
  care: "gigJobCare",
};

const SITE_KEYS: Record<SiteId, "gigSiteCafe" | "gigSiteGuard" | "gigSiteStore" | "gigSiteFarm" | "gigSiteCare"> = {
  cafe: "gigSiteCafe",
  guard: "gigSiteGuard",
  store: "gigSiteStore",
  farm: "gigSiteFarm",
  care: "gigSiteCare",
};

const TOGETHER_KEYS: Record<SiteId, "gigTogCafe" | "gigTogGuard" | "gigTogStore" | "gigTogFarm" | "gigTogCare"> = {
  cafe: "gigTogCafe",
  guard: "gigTogGuard",
  store: "gigTogStore",
  farm: "gigTogFarm",
  care: "gigTogCare",
};

const FLOW = [
  { emo: "🚁", title: "gigFlow1T", body: "gigFlow1B" },
  { emo: "🐕", title: "gigFlow2T", body: "gigFlow2B" },
  { emo: "🔧", title: "gigFlow3T", body: "gigFlow3B" },
  { emo: "⚡", title: "gigFlow4T", body: "gigFlow4B" },
] as const;

/** 기종을 고르는 순서 — 카테고리 순서대로 묶어 보여 준다. */
const CAT_ORDER: CategoryId[] = ["humanoid", "home", "industrial", "companion", "special"];

function monthsText(months: number): string {
  if (months >= 100) return String(Math.round(months)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (months >= 12) return String(Math.round(months));
  return months.toFixed(1);
}

function comma(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 성능 등급을 보안 등급 표기로 — 높을수록 A에 가깝다. */
function securityGrade(tier: number): string {
  if (tier >= 4) return "A";
  if (tier === 3) return "B+";
  if (tier === 2) return "B";
  return "C";
}

export default function FutureEconomy({ lang, onContact }: Props) {
  const copy = gc(lang);
  const topRef = useRef<HTMLDivElement | null>(null);

  const [robotId, setRobotId] = useState("g1");
  const [jobId, setJobId] = useState<GigJobId>("serve");
  const [hours, setHours] = useState(8);
  const [skills, setSkills] = useState<SkillId[]>([]);
  const [siteId, setSiteId] = useState<SiteId>("cafe");

  const robot = useMemo(() => ROBOTS.find((item) => item.id === robotId) ?? PRICED_ROBOTS[0], [robotId]);
  const job = jobById(jobId);
  const result = useMemo(() => calcGig(robot, job, hours, skills.length), [robot, job, hours, skills.length]);
  const totalSkills = SKILLS.length;

  const toggleSkill = (id: SkillId) => {
    setSkills((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const site = SITES.find((item) => item.id === siteId) ?? SITES[0];
  const combo = useMemo(() => comboStats(site), [site]);

  /* 현장 추천 조합을 시뮬레이터로 그대로 옮겨 계산해 볼 수 있게 한다. */
  const applyCombo = () => {
    setRobotId(site.robots[0]);
    setJobId(site.job);
    setHours(site.hours);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const suggestion = suggestionsFor(job, 2);
  const blockedText = fill(copy.gigBlocked, {
    job: copy[JOB_KEYS[jobId]],
    names: suggestion.map((item) => item.name).join(" · "),
  });

  const skillPct = Math.round(skills.length * 10);

  return (
    <section className="gig" aria-label={copy.gigTitle}>
      <div className="gigTop" ref={topRef}>
        <span className="gigKicker">{copy.gigKicker}</span>
        <h3 className="gigTitle">{copy.gigTitle}</h3>
        <p className="gigLead">{copy.gigLead}</p>
      </div>

      <div className="gigCard">
        <div className="gigField">
          <div className="gigRowHead">
            <label htmlFor="gig-robot">{copy.gigRobot}</label>
            <i>
              {fill(copy.gigTierUnit, { n: String(result.tier) })} · {robot.price.usd != null ? usd(robot.price.usd) : copy.gigPriceLabel}
            </i>
          </div>
          <div className="gigSelectWrap">
            <select
              id="gig-robot"
              className="gigSelect"
              value={robot.id}
              onChange={(event) => setRobotId(event.target.value)}
            >
              {CAT_ORDER.map((cat) => {
                const list = PRICED_ROBOTS.filter((item) => item.cat === cat);
                if (!list.length) return null;
                return (
                  <optgroup key={cat} label={CATS[cat][lang]}>
                    {list.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} · {usd(item.price.usd ?? 0)}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
            <span className="gigCaret" aria-hidden="true">
              ▾
            </span>
          </div>
          <p className="gigHint">{fill(copy.gigPricedOnly, { n: String(PRICED_ROBOTS.length) })}</p>
        </div>

        <div className="gigField">
          <div className="gigRowHead">
            <span className="gigLabelText">{copy.gigJob}</span>
            <i>{usdRate(job.rate)}/h</i>
          </div>
          <div className="chips gigChips" role="group" aria-label={copy.gigJob}>
            {JOBS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${jobId === item.id ? "on" : ""}`}
                aria-pressed={jobId === item.id}
                onClick={() => setJobId(item.id)}
              >
                {copy[JOB_KEYS[item.id]]}
              </button>
            ))}
          </div>
        </div>

        <div className="gigField">
          <div className="gigRowHead">
            <label htmlFor="gig-hours">{copy.gigHours}</label>
            <b className="gigHoursValue">{fill(copy.gigHourUnit, { n: String(hours) })}</b>
          </div>
          <input
            id="gig-hours"
            type="range"
            min={4}
            max={16}
            step={1}
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
            aria-valuetext={fill(copy.gigHourUnit, { n: String(hours) })}
          />
        </div>

        {/* KYA 신분증 — 이 로봇이 어떤 자격으로 일하는지 한 장으로 보여 준다 */}
        <div className="kyaCard">
          <div className="kyaHead">
            <span className="kyaMark" aria-hidden="true">
              🪪
            </span>
            <span className="kyaHeadText">
              <b>{copy.kyaTitle}</b>
              <i>{copy.kyaSub}</i>
            </span>
            <span className="kyaGrade">{securityGrade(result.tier)}</span>
          </div>
          <div className="kyaName">
            <b>{robot.name}</b>
            <span>{robot.maker}</span>
          </div>
          <div className="kyaRows">
            <div>
              <span>{copy.kyaName}</span>
              <b className="ok">✓ {copy.kyaNameOk}</b>
            </div>
            <div>
              <span>{copy.kyaInsurance}</span>
              <b>{copy.kyaInsuranceVal}</b>
            </div>
            <div>
              <span>{copy.kyaSecurity}</span>
              <b>{securityGrade(result.tier)}</b>
            </div>
            <div>
              <span>{copy.kyaSkills}</span>
              <b>{fill(copy.kyaSkillUnit, { n: String(skills.length) })}</b>
            </div>
          </div>
          <div className="kyaSerial">
            {copy.kyaSerial} · KYA-{robot.id.toUpperCase()}-{result.tier}
          </div>
          <p className="kyaNote">{copy.kyaNote}</p>
        </div>

        <div className="gigField">
          <div className="gigRowHead">
            <span className="gigLabelText">{copy.gigSkillTitle}</span>
            <i>
              {fill(copy.gigSkillBonus, { n: String(skillPct) })}
              {skills.length ? ` · ${skills.length}/${totalSkills}` : ""}
            </i>
          </div>
          <div className="chips gigChips" role="group" aria-label={copy.gigSkillTitle}>
            {SKILLS.map((item) => {
              const on = skills.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${on ? "on" : ""}`}
                  aria-pressed={on}
                  onClick={() => toggleSkill(item.id)}
                >
                  <span aria-hidden="true">{on ? "✓" : "＋"}</span>
                  {copy[item.label]}
                </button>
              );
            })}
          </div>
          <p className="gigHint">{copy.gigSkillLead}</p>
        </div>

        {result.ok ? (
          <div className="gigOut" aria-live="polite">
            <div className="gigMath">
              <div className="gigMathRow">
                <span>{copy.gigRevenue}</span>
                <b>{usd(result.revenue)}</b>
              </div>
              <div className="gigMathRow minus">
                <span>{copy.gigCost}</span>
                <b>−{usd(result.cost)}</b>
              </div>
              <div className="gigParts">
                <span>
                  {copy.gigElec} {usd(result.electricity)}
                </span>
                <span>
                  {copy.gigInsurance} {usd(result.insurance)}
                </span>
                <span>
                  {copy.gigPlan} {usd(result.plan)}
                </span>
              </div>
            </div>

            <div className="gigBigs">
              <div className="gigBig main">
                <span>{copy.gigNet}</span>
                <b>{usd(result.net)}</b>
                <i>
                  {usdRate(result.rate)} · {fill(copy.gigHourUnit, { n: String(hours) })} × {DAYS}
                </i>
              </div>
              <div className="gigBig">
                <span>{copy.gigPayback}</span>
                <b>
                  {result.payback != null
                    ? fill(copy.gigMonths, { n: monthsText(result.payback) })
                    : copy.gigNever}
                </b>
                <i>{copy.gigPriceLabel} {usd(robot.price.usd ?? 0)}</i>
              </div>
            </div>

            <div className="gigFoot">
              <span>
                {copy.gigMonthlyHours} · {fill(copy.gigHourShort, { n: comma(result.monthlyHours) })}
              </span>
              <span>
                {copy.gigThreeYear} · {usd(result.net * 36)}
              </span>
            </div>

            {result.payback == null ? <p className="gigWarn">{copy.gigNeverNote}</p> : null}
          </div>
        ) : (
          <div className="gigBlock" role="status">
            <span className="gigBlockIco" aria-hidden="true">
              🚧
            </span>
            <p>{blockedText}</p>
            <div className="chips gigChips">
              {suggestion.map((item) => (
                <button key={item.id} type="button" className="chip" onClick={() => setRobotId(item.id)}>
                  {item.name} · {usd(item.price.usd ?? 0)}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="gigNote">{copy.gigNote}</p>
      </div>

      {/* 우리 동네 생활 현장 — 추천 조합 2대와 사람과의 협업 */}
      <div className="gigSites">
        <h4 className="gigSecTitle">{copy.gigSiteTitle}</h4>
        <p className="gigSecLead">{copy.gigSiteLead}</p>
        <div className="chips gigChips" role="group" aria-label={copy.gigSiteTitle}>
          {SITES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${siteId === item.id ? "on" : ""}`}
              aria-pressed={siteId === item.id}
              onClick={() => setSiteId(item.id)}
            >
              {copy[SITE_KEYS[item.id]]}
            </button>
          ))}
        </div>

        <div className="gigSiteCard">
          <div className="gigSiteHead">
            <b>{copy[SITE_KEYS[site.id]]}</b>
            <span>{copy[JOB_KEYS[site.job]]}</span>
          </div>
          <div className="gigComboLabel">{copy.gigCombo}</div>
          <div className="gigCombo">
            {combo.parts.map((part) => (
              <div className="gigComboRow" key={part.robot.id}>
                <span className="gigComboName">{part.robot.name}</span>
                <i>{part.robot.maker}</i>
                <b>{usd(part.result.net)}</b>
              </div>
            ))}
          </div>
          <div className="gigSiteNums">
            <div>
              <span>{copy.gigSiteNet}</span>
              <b>{usd(combo.net)}</b>
            </div>
            <div>
              <span>{copy.gigPayback}</span>
              <b>
                {combo.payback != null
                  ? fill(copy.gigMonths, { n: monthsText(combo.payback) })
                  : copy.gigNever}
              </b>
            </div>
          </div>
          <p className="gigSiteHuman">👥 {copy.gigSiteHours.replace("{n}", comma(combo.humanHours))}</p>
          <p className="gigSiteTog">
            <b>{copy.gigTogether}</b>
            {copy[TOGETHER_KEYS[site.id]]}
          </p>
          <div className="gigSiteBtns">
            <button type="button" className="gigApply" onClick={applyCombo}>
              ↺ {copy.gigSiteApply}
            </button>
            <button type="button" className="gigContact" onClick={onContact}>
              🤝 {copy.gigSiteCta}
            </button>
          </div>
        </div>
      </div>

      {/* 로봇끼리 자동 하청 · 자동 정산 4단계 */}
      <div className="gigFlow">
        <span className="gigKicker">{copy.gigFlowKicker}</span>
        <h4>{copy.gigFlowTitle}</h4>
        <div className="gigSteps">
          {FLOW.map((step, index) => (
            <div className="gigStep" key={step.title}>
              <span className="gigStepNum">{index + 1}</span>
              <span className="gigStepEmo" aria-hidden="true">
                {step.emo}
              </span>
              <span className="gigStepText">
                <b>{copy[step.title]}</b>
                <i>{copy[step.body]}</i>
              </span>
            </div>
          ))}
        </div>
        <p className="gigFlowNote">{copy.gigFlowNote}</p>
      </div>
    </section>
  );
}
