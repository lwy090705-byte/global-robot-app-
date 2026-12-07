/**
 * 쿠팡·아마존 제휴 설정.
 *
 * 제휴 ID가 비어 있으면 추적 파라미터 없이 순수 검색 주소만 연다.
 * 발급받은 값을 아래 한 줄에 넣기만 하면 상세 화면의 구매 버튼 전체에 적용된다.
 * 가짜 ID를 넣지 않는다 — 비어 있는 동안에는 수수료가 붙지 않는 검색 링크일 뿐이다.
 */

/** 쿠팡 파트너스 ID (파트너스 화면에서 확인하는 값, 예: AF1234567) */
export const COUPANG_PARTNER_ID = "AF9149247";

/** 아마존 어소시에이트 태그 (예: globalrobot-20) */
export const AMAZON_ASSOCIATE_TAG = "";

const COUPANG_SEARCH = "https://www.coupang.com/np/search";
const AMAZON_SEARCH = "https://www.amazon.com/s";

/** 제휴 ID가 하나라도 설정돼 있으면 제휴 고지 문구를 보여 준다. */
export function affiliateEnabled(): boolean {
  return COUPANG_PARTNER_ID.trim() !== "" || AMAZON_ASSOCIATE_TAG.trim() !== "";
}

/** 검색어: 제조사 + 모델명. 모델명에 이미 제조사가 들어 있으면 중복해서 붙이지 않는다. */
export function searchTerm(name: string, maker: string): string {
  const model = name.trim();
  const brand = maker.trim();
  if (!brand) return model;
  return model.toLowerCase().includes(brand.toLowerCase()) ? model : `${brand} ${model}`;
}

/**
 * 쿠팡 검색 주소. 파트너스 ID가 있으면 `lptag`로 붙는다
 * (쿠팡 파트너스가 상품·페이지 주소에 붙이는 추적 파라미터).
 */
export function coupangSearchUrl(term: string): string {
  const url = new URL(COUPANG_SEARCH);
  url.searchParams.set("q", term);
  const id = COUPANG_PARTNER_ID.trim();
  if (id) url.searchParams.set("lptag", id);
  return url.toString();
}

/** 아마존 검색 주소. 어소시에이트 태그가 있을 때만 `tag`를 붙인다. */
export function amazonSearchUrl(term: string): string {
  const url = new URL(AMAZON_SEARCH);
  url.searchParams.set("k", term);
  const tag = AMAZON_ASSOCIATE_TAG.trim();
  if (tag) url.searchParams.set("tag", tag);
  return url.toString();
}

/** 페이지에서 쓸 외부 링크 rel. 그 링크에 실제 제휴 ID가 붙을 때만 sponsored를 붙인다. */
export function affiliateRel(kind: "coupang" | "amazon"): string {
  const tagged =
    kind === "coupang" ? COUPANG_PARTNER_ID.trim() !== "" : AMAZON_ASSOCIATE_TAG.trim() !== "";
  return tagged ? "sponsored noopener noreferrer" : "noopener noreferrer";
}
