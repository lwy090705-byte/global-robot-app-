"use client";

import { HeartIcon } from "./icons";

/**
 * "빌려보고 싶어요" 버튼.
 *
 * 카드에서는 사진 위에 얹는 작은 알약(chip)으로, 상세에서는 폭을 다 쓰는
 * 버튼으로 나온다. 이미 표시했으면 채워진 하트와 완료 문구로 바뀌고, 한 번 더
 * 누르면 취소된다. 클릭은 카드 열기와 겹치지 않게 부모에서 stopPropagation 한다.
 */

type Props = {
  active: boolean;
  label: string;
  activeLabel: string;
  variant?: "chip" | "cta";
  onToggle: () => void;
};

export default function WishButton({ active, label, activeLabel, variant = "chip", onToggle }: Props) {
  return (
    <button
      type="button"
      className={`wish ${variant} ${active ? "on" : ""}`}
      aria-pressed={active}
      aria-label={active ? activeLabel : label}
      title={active ? activeLabel : label}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <HeartIcon filled={active} />
      <span>{active ? activeLabel : label}</span>
    </button>
  );
}
