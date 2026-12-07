"use client";

import { HeartIcon, RocketIcon } from "./icons";

/**
 * 로봇 렌탈 · 스킬 마켓 (오픈 예정) 배너.
 *
 * 홈에서는 크게 한 번(누르면 트렌드의 렌탈 인기순위로 이동), 트렌드에서는 순위
 * 섹션 바로 위에 얇게 한 번 보여 준다. 문구는 12개국어 그대로 넘겨받는다.
 */

type Props = {
  kicker: string;
  soon: string;
  title: string;
  body: string;
  cta: string;
  totalLabel: string;
  wishCount: number;
  variant?: "home" | "trend";
  onOpen?: () => void;
};

export default function RentalBanner({
  kicker,
  soon,
  title,
  body,
  cta,
  totalLabel,
  wishCount,
  variant = "home",
  onOpen,
}: Props) {
  if (variant === "trend") {
    return (
      <div className="rmBanner trend">
        <span className="rmIcon" aria-hidden="true">
          <RocketIcon />
        </span>
        <div className="rmText">
          <span className="rmKicker">
            {kicker}
            <em>{soon}</em>
          </span>
          <p>{body}</p>
        </div>
        <span className="rmTotal">
          <HeartIcon filled={wishCount > 0} />
          {totalLabel}
        </span>
      </div>
    );
  }

  return (
    <button type="button" className="rmBanner home" onClick={onOpen}>
      <span className="rmGlow" aria-hidden="true" />
      <span className="rmIcon" aria-hidden="true">
        <RocketIcon />
      </span>
      <span className="rmText">
        <span className="rmKicker">
          {kicker}
          <em>{soon}</em>
        </span>
        <b>{title}</b>
        <span className="rmBody">{body}</span>
        <span className="rmCtaRow">
          <span className="rmCta">{cta} →</span>
          <span className="rmTotal">
            <HeartIcon filled={wishCount > 0} />
            {totalLabel}
          </span>
        </span>
      </span>
    </button>
  );
}
