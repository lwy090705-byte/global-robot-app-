import type { CategoryId, Locale, PriceStatus } from "./types";

export const CATS: Record<CategoryId | "all", { ko: string; en: string }> = {
  all: { ko: "전체", en: "All" },
  humanoid: { ko: "휴머노이드", en: "Humanoid" },
  home: { ko: "가정용", en: "Home" },
  industrial: { ko: "산업용", en: "Industrial" },
  companion: { ko: "반려", en: "Companion" },
  special: { ko: "특수", en: "Special" },
};

export const STATUS: Record<PriceStatus, { ko: string; en: string }> = {
  official: { ko: "공식 판매가", en: "Official price" },
  target: { ko: "발표 목표가", en: "Target price" },
  quote: { ko: "유통사 견적", en: "Distributor quote" },
  undisclosed: { ko: "미공개 · B2B", en: "Undisclosed · B2B" },
  discontinued: { ko: "판매 종료", en: "Discontinued" },
};

export const KEYLABEL: Record<string, [string, string]> = {
  height: ["키", "Height"],
  weight: ["무게", "Weight"],
  dof: ["관절", "Degrees of freedom"],
  payload: ["적재 하중", "Payload"],
  battery: ["배터리", "Battery"],
  runtime: ["사용 시간", "Runtime"],
  charge: ["충전", "Charging"],
  reach: ["리치", "Reach"],
  ip: ["방수·방진", "Ingress protection"],
  temp: ["작동 온도", "Operating temp."],
  sensor: ["센서", "Sensors"],
  speed: ["속도", "Speed"],
  size: ["크기", "Size"],
  display: ["화면", "Display"],
  camera: ["카메라", "Cameras"],
  suction: ["흡입력", "Suction"],
  arm: ["로봇팔", "Robotic arm"],
  dock: ["도크", "Dock"],
  nav: ["주행", "Navigation"],
  mop: ["물걸레", "Mopping"],
  bag: ["먼지봉투", "Dust bag"],
  hands: ["손", "Hands"],
  hand: ["손", "Hand"],
  ai: ["AI", "AI"],
  lift: ["리프트", "Lift"],
  carry: ["운반", "Carry"],
  torque: ["토크", "Torque"],
  warranty: ["보증", "Warranty"],
  rate: ["처리 속도", "Throughput"],
  vision: ["비전", "Vision"],
  compute: ["컴퓨팅", "Compute"],
  release: ["출시", "Release"],
  stair: ["계단", "Stairs"],
  terrain: ["지형", "Terrain"],
  lidar: ["라이다", "LiDAR"],
  eyes: ["눈", "Eyes"],
  net: ["통신", "Network"],
  plan: ["요금제", "Plan"],
  coding: ["코딩", "Coding"],
  os: ["OS", "OS"],
  move: ["이동 방식", "Movement"],
  repeat: ["반복정밀도", "Repeatability"],
  safety: ["안전", "Safety"],
  cert: ["인증", "Certification"],
  range: ["주행 거리", "Range"],
  status: ["현재 상태", "Status"],
  modes: ["조작 모드", "Modes"],
};

export function keyLabel(key: string, lang: Locale): string {
  const pair = KEYLABEL[key];
  return pair ? (lang === "ko" ? pair[0] : pair[1]) : key;
}

type Dict = {
  title: string;
  sub: string;
  heroNav: string;
  search: string;
  budget: string;
  cat: string;
  all: string;
  u2000: string;
  u20000: string;
  b2b: string;
  home: string;
  compare: string;
  trend: string;
  fav: string;
  favTab: string;
  savedTab: string;
  segCompare: string;
  segSaved: string;
  savedTitle: string;
  savedLead: string;
  newsTab: string;
  newsTitle: string;
  newsLead: string;
  newsLive: string;
  newsLiveNote: string;
  newsRefresh: string;
  newsLoading: string;
  newsError: string;
  newsRetry: string;
  newsOpen: string;
  newsUpdated: string;
  newsBackup: string;
  newsEmpty: string;
  newsCount: string;
  newsAuto: string;
  supportTab: string;
  supportTitle: string;
  supportLead: string;
  detail: string;
  addCmp: string;
  inCmp: string;
  favOn: string;
  favCta: string;
  faved: string;
  specs: string;
  source: string;
  official: string;
  photoCredit: string;
  close: string;
  kicker: string;
  cmpEmptyT: string;
  cmpEmptyP: string;
  cmpTitle: string;
  cmpLead: string;
  cmpNeed: string;
  goHome: string;
  cmpLimit: string;
  favAdded: string;
  favRemoved: string;
  cmpAdded: string;
  cmpRemoved: string;
  favEmptyT: string;
  favEmptyP: string;
  trendTitle: string;
  trendLead: string;
  statRobots: string;
  statCats: string;
  statOfficial: string;
  legendTitle: string;
  noteTitle: string;
  note: string;
  rowPrice: string;
  rowStatus: string;
  rowMaker: string;
  rowCat: string;
  remove: string;
  noResultT: string;
  noResultP: string;
  reset: string;
  resetAll: string;
  noResultActive: string;
  releaseFilter: string;
  upcoming: string;
  roiTitle: string;
  roiLead: string;
  roiCurrency: string;
  roiKrw: string;
  roiUsd: string;
  roiCost: string;
  roiSave: string;
  roiMaint: string;
  roiPayback: string;
  roiMonths: string;
  roiYears: string;
  roiNoPayback: string;
  roiNoPaybackNote: string;
  roiAnnual: string;
  roiThree: string;
  roiMonthlyNet: string;
  roiBar: string;
  roiNote: string;
  affTitle: string;
  affCoupang: string;
  affAmazon: string;
  affNote: string;
  affNotePlain: string;
  lOfficial: string;
  lTarget: string;
  lQuote: string;
  lUndisclosed: string;
  lDiscontinued: string;
  videoTitle: string;
  videoBy: string;
  watchOnYoutube: string;
  videoVerified: string;
  piReference: string;
  piRateLine: string;
  piUnavailable: string;
  piNote: string;
  piSdkReady: string;
  piSdkBrowser: string;
  piSdkChecking: string;
  piSdkNote: string;
  piSignedIn: string;
  piSignIn: string;
  piSigningIn: string;
  priceReference: string;
};

export const T: Record<Locale, Dict> = {
  ko: {
    title: "글로벌 로봇",
    sub: "전 세계 로봇의 모든 것",
    heroNav: "소개 · 기능 · 가격 비교",
    search: "로봇 · 제조사 검색",
    budget: "예산",
    cat: "카테고리",
    all: "전체",
    u2000: "$2,000 이하",
    u20000: "$20,000 이하",
    b2b: "미공개·B2B",
    home: "홈",
    compare: "비교",
    trend: "트렌드",
    fav: "찜",
    favTab: "찜",
    savedTab: "비교·찜",
    segCompare: "비교함",
    segSaved: "찜 목록",
    savedTitle: "비교·찜",
    savedLead: "담아 둔 로봇을 스펙으로 나란히 비교하거나, ☆로 찜한 로봇을 다시 꺼내 보세요.",
    newsTab: "뉴스",
    newsTitle: "글로벌 로봇 뉴스",
    newsLead: "전 세계 로봇 전문 매체의 새 기사를 1시간마다 자동으로 모아 옵니다.",
    newsLive: "실시간 글로벌 뉴스",
    newsLiveNote: "The Robot Report · IEEE Spectrum 자동 수집 · 1시간 캐시",
    newsRefresh: "새로고침",
    newsLoading: "뉴스를 불러오는 중…",
    newsError: "뉴스를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.",
    newsRetry: "다시 시도",
    newsOpen: "원문 보기",
    newsUpdated: "업데이트",
    newsBackup: "외부 피드가 잠시 응답하지 않아 저장된 백업 목록을 보여 줍니다.",
    newsEmpty: "표시할 기사가 없어요.",
    newsCount: "{n}건",
    newsAuto: "1시간마다 자동 업데이트",
    supportTab: "후원",
    supportTitle: "후원 & 프리미엄",
    supportLead: "Pi로 앱을 후원하고, 맞춤 추천 리포트와 프리미엄 패스를 이용해 보세요.",
    detail: "자세히 보기",
    addCmp: "비교 담기",
    inCmp: "비교함에 있음",
    favOn: "찜한 로봇",
    favCta: "찜하기",
    faved: "찜 완료",
    specs: "주요 스펙",
    source: "출처",
    official: "공식 페이지 열기",
    photoCredit: "사진 출처",
    close: "닫기",
    kicker: "로봇 상세",
    cmpEmptyT: "비교함이 비어 있어요",
    cmpEmptyP:
      "카드나 상세 화면의 ⇄ 버튼으로 로봇을 2개까지 담으면 스펙과 가격을 나란히 볼 수 있어요.",
    cmpTitle: "스펙 비교",
    cmpLead: "담은 로봇 2개의 가격·스펙을 같은 줄에서 비교합니다.",
    cmpNeed: "한 대 더 담으면 비교가 완성됩니다.",
    goHome: "로봇 둘러보기",
    cmpLimit: "비교는 2개까지 담을 수 있어요.",
    favAdded: "찜 목록에 담았어요",
    favRemoved: "찜에서 뺐어요",
    cmpAdded: "비교함에 담았어요",
    cmpRemoved: "비교함에서 뺐어요",
    favEmptyT: "아직 찜한 로봇이 없어요",
    favEmptyP:
      "마음에 드는 로봇의 ☆ 버튼을 누르면 여기에 모여요. 나중에 다시 비교할 때 꺼내 보세요.",
    trendTitle: "2026 로봇 시장, 이렇게 읽으면 됩니다",
    trendLead:
      "가격 숫자보다 중요한 건 '이 가격이 어떤 성격인지'입니다. 아래 4가지와 가격 표기 규칙만 기억하면 시안 속 숫자에 속지 않습니다.",
    statRobots: "수록 로봇",
    statCats: "카테고리",
    statOfficial: "공식가 확인",
    legendTitle: "가격 표기 규칙",
    noteTitle: "데이터 기준일",
    note:
      "가격·스펙은 2026년 12월 4일 제조사 공식 페이지와 공식 발표로 확인한 값입니다. 가격은 판매처·환율·프로모션에 따라 바뀌니 구매 전 공식 페이지에서 다시 확인하세요. 엔·유로 가격의 달러 환산은 예산 필터용 참고값입니다.",
    rowPrice: "가격",
    rowStatus: "가격 상태",
    rowMaker: "제조사",
    rowCat: "카테고리",
    remove: "빼기",
    noResultT: "검색 결과가 없어요",
    noResultP: "다른 이름이나 제조사로 찾아보세요.",
    reset: "필터 초기화",
    resetAll: "필터 모두 초기화",
    noResultActive: "적용된 필터",
    releaseFilter: "출시",
    upcoming: "출시 예정",
    roiTitle: "로봇 도입 ROI · 투자회수 계산기",
    roiLead:
      "도입가·월 절감액·유지비를 조절하면 몇 달 만에 본전을 뽑는지 바로 계산해요. 값은 모두 가정이니 직접 바꿔 보세요.",
    roiCurrency: "통화",
    roiKrw: "원화",
    roiUsd: "달러",
    roiCost: "로봇 도입가",
    roiSave: "월 절감(인건비·시간 가치)",
    roiMaint: "월 유지비(전기·구독·소모품)",
    roiPayback: "손익분기",
    roiMonths: "{n}개월",
    roiYears: "약 {n}년",
    roiNoPayback: "회수 불가",
    roiNoPaybackNote: "월 유지비가 월 절감액보다 크면 아무리 오래 써도 본전을 못 뽑습니다.",
    roiAnnual: "연간 순절감액",
    roiThree: "3년 누적 효과",
    roiMonthlyNet: "월 순절감",
    roiBar: "3년간 도입가 회수율",
    roiNote:
      "입력값으로만 계산한 가정입니다. 세금·감가상각·보험·교육비는 넣지 않았으니 실제 견적과 함께 보세요.",
    affTitle: "가격 확인 · 구매",
    affCoupang: "쿠팡에서 검색·가격 보기",
    affAmazon: "Amazon에서 검색·가격 보기",
    affNote:
      "제휴 링크입니다. 이 링크로 사면 앱이 수수료를 받을 수 있고, 사는 가격은 달라지지 않습니다. 새 창에서 판매처 검색 결과가 열립니다.",
    affNotePlain:
      "제조사 공식가와 판매처 가격은 다를 수 있어요. 새 창에서 판매처 검색 결과가 열립니다.",
    lOfficial: "지금 살 수 있는 제조사 공식 가격이에요.",
    lTarget: "판매가가 아니라 회사가 말한 목표가예요.",
    lQuote: "제조사 가격은 비공개, 공식 유통사 견적이에요.",
    lUndisclosed: "가격을 공개하지 않고 견적으로만 판매해요.",
    lDiscontinued: "신품 판매가 끝난 제품이에요.",
    videoTitle: "공식 시연 영상",
    videoBy: "공식 채널",
    watchOnYoutube: "유튜브에서 보기",
    videoVerified: "제조사 공식 채널 영상 · 2026-12-04 확인",
    piReference: "약 {amount} π · 참고용",
    piRateLine: "현재 Pi 시세 ${rate} 기준 · 5분마다 갱신",
    piUnavailable: "Pi 시세를 불러오지 못해 환산가를 표시하지 않습니다.",
    piNote: "Pi 환산가는 공개 거래소 시세로 계산한 참고값이며 결제 금액이 아닙니다.",
    piSdkReady: "Pi Browser 감지 · Pi SDK 준비됨",
    piSdkBrowser: "일반 브라우저 · Pi 로그인은 Pi Browser에서",
    piSdkChecking: "Pi 환경 확인 중…",
    piSdkNote:
      "Pi SDK는 Pi Browser에서 Pi 계정으로 로그인할 때만 쓰입니다. 로그인 정보는 서버에서 App Studio로 검증하며, 일반 브라우저에서는 로봇 정보만 보입니다.",
    piSignedIn: "Pi 로그인됨",
    piSignIn: "Pi로 로그인",
    piSigningIn: "Pi 로그인 중…",
    priceReference: "참고 환산",
  },
  en: {
    title: "Global Robots",
    sub: "Every robot in the world, in one place",
    heroNav: "About · Features · Price compare",
    search: "Search robot or maker",
    budget: "Budget",
    cat: "Category",
    all: "All",
    u2000: "Under $2,000",
    u20000: "Under $20,000",
    b2b: "Undisclosed · B2B",
    home: "Home",
    compare: "Compare",
    trend: "Trend",
    fav: "Saved",
    favTab: "Saved",
    savedTab: "Saved",
    segCompare: "Compare",
    segSaved: "Saved",
    savedTitle: "Compare & saved",
    savedLead: "Line up the robots you picked, or bring back the ones you starred.",
    newsTab: "News",
    newsTitle: "Global robot news",
    newsLead: "New stories from robot media around the world, collected automatically every hour.",
    newsLive: "Live global feed",
    newsLiveNote: "Auto-collected from The Robot Report and IEEE Spectrum · 1-hour cache",
    newsRefresh: "Refresh",
    newsLoading: "Loading news…",
    newsError: "Couldn't load the news. Please try again in a moment.",
    newsRetry: "Try again",
    newsOpen: "Read original",
    newsUpdated: "Updated",
    newsBackup: "The external feed isn't responding, so this is the saved backup list.",
    newsEmpty: "No stories to show.",
    newsCount: "{n} stories",
    newsAuto: "Updates hourly",
    supportTab: "Support",
    supportTitle: "Support & premium",
    supportLead: "Back the app with Pi and unlock a tailored report and the premium pass.",
    detail: "Details",
    addCmp: "Compare",
    inCmp: "In compare",
    favOn: "Saved robots",
    favCta: "Save",
    faved: "Saved",
    specs: "Key specs",
    source: "Source",
    official: "Open official page",
    photoCredit: "Photo",
    close: "Close",
    kicker: "Robot detail",
    cmpEmptyT: "Nothing to compare yet",
    cmpEmptyP:
      "Tap ⇄ on a card or in the detail view to add up to two robots and see their specs and prices side by side.",
    cmpTitle: "Spec comparison",
    cmpLead: "Prices and specs of your two robots, row by row.",
    cmpNeed: "Add one more robot to complete the comparison.",
    goHome: "Browse robots",
    cmpLimit: "You can compare two robots at a time.",
    favAdded: "Saved to your list",
    favRemoved: "Removed from saved",
    cmpAdded: "Added to compare",
    cmpRemoved: "Removed from compare",
    favEmptyT: "No saved robots yet",
    favEmptyP: "Tap ☆ on a robot you like and it will wait for you here.",
    trendTitle: "How to read the 2026 robot market",
    trendLead:
      "What matters more than the number is what kind of number it is. These four shifts and the price-label rules will keep you from being fooled by mock-up prices.",
    statRobots: "Robots",
    statCats: "Categories",
    statOfficial: "Official prices",
    legendTitle: "How prices are labelled",
    noteTitle: "Data as of",
    note:
      "Prices and specs were checked on Dec 4, 2026 against makers' official pages and announcements. Prices move with sellers, currency and promotions, so confirm on the official page before buying. USD figures for yen and euro prices are rough conversions used only for filtering.",
    rowPrice: "Price",
    rowStatus: "Price status",
    rowMaker: "Maker",
    rowCat: "Category",
    remove: "Remove",
    noResultT: "No robots found",
    noResultP: "Try another name or maker.",
    reset: "Reset filters",
    resetAll: "Reset all filters",
    noResultActive: "Active filters",
    releaseFilter: "Release",
    upcoming: "Coming soon",
    roiTitle: "Robot ROI & payback calculator",
    roiLead:
      "Adjust the cost, monthly savings and upkeep to see how many months until the robot pays for itself. Every number is an assumption you can change.",
    roiCurrency: "Currency",
    roiKrw: "KRW",
    roiUsd: "USD",
    roiCost: "Robot cost",
    roiSave: "Monthly savings (labour, time)",
    roiMaint: "Monthly upkeep (power, plan, parts)",
    roiPayback: "Payback",
    roiMonths: "{n} months",
    roiYears: "about {n} years",
    roiNoPayback: "Never pays back",
    roiNoPaybackNote: "When upkeep is higher than savings, it never pays for itself.",
    roiAnnual: "Net savings per year",
    roiThree: "3-year net",
    roiMonthlyNet: "Net per month",
    roiBar: "Cost recovered in 3 years",
    roiNote:
      "Calculated from your assumptions only. Tax, depreciation, insurance and training are not included — compare with a real quote.",
    affTitle: "Check price & buy",
    affCoupang: "Search on Coupang",
    affAmazon: "Search on Amazon",
    affNote:
      "Affiliate link: the app may earn a commission at no extra cost to you. A marketplace search opens in a new tab.",
    affNotePlain:
      "Marketplace prices can differ from the maker's official price. A marketplace search opens in a new tab.",
    lOfficial: "A maker's own price you can buy at today.",
    lTarget: "Not a sale price — a target the company has stated.",
    lQuote: "No maker list price; a quote from an official distributor.",
    lUndisclosed: "Price not published; sold by quote.",
    lDiscontinued: "No longer sold new.",
    videoTitle: "Official demo video",
    videoBy: "Official channel",
    watchOnYoutube: "Watch on YouTube",
    videoVerified: "Maker's official channel · checked Dec 4, 2026",
    piReference: "≈ {amount} π · for reference",
    piRateLine: "at Pi ${rate} · refreshed every 5 min",
    piUnavailable: "Pi price is unavailable, so no conversion is shown.",
    piNote: "The Pi figure is a reference conversion from a public exchange rate, not a payment amount.",
    piSdkReady: "Pi Browser detected · Pi SDK ready",
    piSdkBrowser: "Standard browser · Pi sign-in runs in Pi Browser",
    piSdkChecking: "Checking Pi environment…",
    piSdkNote:
      "The Pi SDK is used only to sign in with a Pi account inside Pi Browser. Sign-in is verified server-side with App Studio; a standard browser sees robot info only.",
    piSignedIn: "Signed in with Pi",
    piSignIn: "Sign in with Pi",
    piSigningIn: "Signing in…",
    priceReference: "Reference",
  },
};

export function t(lang: Locale): Dict {
  return T[lang];
}

export function tx(value: string | { ko: string; en: string } | null | undefined, lang: Locale): string {
  if (value == null) return "";
  return typeof value === "object" ? value[lang] || value.ko : value;
}
