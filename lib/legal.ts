/**
 * 이용약관 · 개인정보처리방침 본문 (한국어 / English).
 *
 * 다른 10개 언어는 영문본을 함께 제공한다는 안내를 화면에 표시한다.
 * 여기 적힌 내용은 실제 구현과 맞춰 둔다 —
 *  · 등급·출석·퀴즈·설계는 브라우저 localStorage에만 저장
 *  · Pi 로그인은 서버에서 App Studio/Pi Platform API로 검증(별도 DB 없음)
 *  · 결제 권한은 서명 쿠키(180일)
 *  · 현재 제3자 광고는 게재하지 않으며, 도입 시 고지
 */

export type LegalLang = "ko" | "en";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
};

export type LegalDoc = {
  title: string;
  updated: string;
  intro: string[];
  sections: LegalSection[];
  footer: string;
};

export const CONTACT_URL = "https://github.com/lwy090705-byte/global-robot-app-/issues";
export const EFFECTIVE = "2026-12-07";

export const TERMS: Record<LegalLang, LegalDoc> = {
  ko: {
    title: "이용약관",
    updated: EFFECTIVE,
    intro: [
      "이 약관은 개인 개발자가 운영하는 『Global Robot Hub』(이하 ‘앱’)의 이용 조건과 절차, 이용자와 운영자의 권리·의무를 정합니다.",
      "앱을 내려받거나 사용하면 이 약관에 동의한 것으로 봅니다. 동의하지 않으시면 앱을 사용하지 마세요.",
    ],
    sections: [
      {
        heading: "1. 서비스 소개",
        paragraphs: [
          "앱은 세계의 휴머노이드·가정용·산업용·반려·특수 로봇을 제조사 공식 자료를 기준으로 소개하고, 가격·스펙·공식 시연 영상을 한 화면에서 비교하도록 돕는 정보 제공 서비스입니다.",
          "앱은 로봇을 판매·중개하지 않으며, 구매 계약은 이용자와 제조사·판매처 사이에 직접 성립합니다.",
        ],
      },
      {
        heading: "2. 계정과 Pi 로그인",
        list: [
          "별도 아이디·비밀번호를 만들지 않습니다. Pi Browser에서 Pi 계정으로 로그인하면 Pi SDK가 발급한 인증 토큰을 서버가 Pi 측에 검증해 사용자 이름만 확인합니다.",
          "브라우저가 임의로 보낸 uid·username은 신뢰하지 않으며, 서버가 검증한 값만 화면에 표시합니다.",
          "Pi 계정의 관리·복구는 Pi Network의 정책을 따르며, 운영자는 Pi 계정에 접근할 수 없습니다.",
        ],
      },
      {
        heading: "3. 메카 등급·포인트·출석·퀴즈",
        list: [
          "출석 체크, 오늘의 퀴즈, 로봇 상세·비교·설계 저장 활동으로 앱 안의 경험치(포인트)를 받습니다.",
          "포인트와 등급은 앱 안에서만 쓰이는 표시이며, 현금·Pi 코인·상품으로 교환하거나 다른 사람에게 양도할 수 없습니다.",
          "등급·출석·퀴즈·설계 기록은 서버 계정이 아니라 이용자 브라우저의 로컬 저장소에만 보관됩니다. 브라우저 데이터를 지우거나 다른 기기·다른 브라우저를 쓰면 처음부터 다시 시작합니다.",
          "7일 연속 출석 보상으로 드리는 ‘무료 리포트 열람권’은 해당 기기에서 한 번 사용할 수 있는 앱 내 권한이며, 현금 가치가 없습니다.",
          "부정한 방법으로 포인트를 반복 적립하는 행위가 확인되면 해당 기록을 조정할 수 있습니다.",
          "운영자는 서비스 개선을 위해 적립 규칙과 보상을 바꿀 수 있으며, 중요한 변경은 앱 안에서 미리 알립니다.",
        ],
      },
      {
        heading: "4. 유료 상품과 Pi 결제",
        list: [
          "후원(1π), AI 맞춤 로봇 추천 리포트(0.5π), 프리미엄 패스(2π)는 Pi Browser의 Pi 지갑에서 Pi로 결제합니다.",
          "결제 금액과 상품 정보는 서버 카탈로그에만 있으며, 서버가 Pi Platform API로 결제 내역을 다시 조회해 금액·상품을 확인한 뒤에만 권한을 엽니다.",
          "앱은 비수탁(non-custodial) 방식입니다. 이용자의 Pi 지갑 개인키를 받거나 보관하지 않으며, 지갑 접근 권한도 갖지 않습니다.",
          "결제 권한은 결제한 브라우저에 180일간 유지되는 서명 쿠키로 발급됩니다. 브라우저 데이터를 지우면 권한이 사라질 수 있습니다.",
          "리포트·프리미엄 패스는 결제 즉시 내용이 열리는 디지털 콘텐츠입니다. 이용이 시작된 뒤에는 청약철회가 제한될 수 있으나, 결제 오류·중복 결제·콘텐츠 미제공 같은 운영자 책임 사유가 있으면 Pi 결제 내역을 확인한 뒤 환불 또는 재발급으로 처리합니다.",
          "환불·오류 문의는 아래 문의처로 Pi 결제 식별자(paymentId)와 함께 보내 주세요.",
        ],
      },
      {
        heading: "5. 광고와 제휴 링크",
        list: [
          "앱은 현재 제3자 광고를 게재하지 않습니다. 광고를 도입하면 게재 사실과 맞춤형 광고 설정 방법을 이 약관과 개인정보처리방침에 먼저 알립니다.",
          "상세 화면의 ‘쿠팡에서 검색’·‘Amazon 검색’은 제휴(어필리에이트) 링크입니다. 이 링크를 통해 구매하면 앱이 판매처로부터 수수료를 받을 수 있으나, 이용자가 실제로 지불하는 가격은 달라지지 않습니다.",
          "제휴 링크는 새 창에서 판매처 검색 결과를 열며, 그 이후의 거래·배송·환불은 해당 판매처의 약관을 따릅니다.",
        ],
      },
      {
        heading: "6. 정보의 정확성",
        list: [
          "가격·스펙은 2026년 12월 4일 제조사 공식 페이지·공식 발표로 확인한 값이며, 화면에 기준일을 표시합니다.",
          "가격은 판매처·환율·프로모션에 따라 달라질 수 있으므로 구매 전 제조사 공식 페이지에서 다시 확인하세요.",
          "가격 미공개 모델은 견적·B2B 판매로 안내하며, 확인되지 않은 금액을 임의로 만들지 않습니다.",
          "설계실의 출력·가반하중·가동시간·추정 원가는 선택한 파츠 조합으로 계산한 가정값입니다. 실제 제품 스펙·견적·판매가가 아닙니다.",
          "앱의 정보는 투자·구매 판단의 참고 자료이며, 투자 자문이나 구매 권유가 아닙니다.",
        ],
      },
      {
        heading: "7. 이용자의 의무",
        list: [
          "앱의 데이터를 자동 수집(스크래핑)·복제해 상업적으로 재배포하는 행위",
          "앱이나 서버의 취약점을 악용하거나 정상 운영을 방해하는 행위",
          "포인트·결제 권한을 부정한 방법으로 얻거나 조작하는 행위",
          "타인의 권리(저작권·상표권·개인정보)를 침해하는 행위",
        ],
        paragraphs: ["다음 행위는 금지되며, 위반 시 이용을 제한할 수 있습니다."],
      },
      {
        heading: "8. 지식재산권",
        paragraphs: [
          "앱의 화면 구성·문구·번역·설계실 로직은 운영자에게 권리가 있습니다.",
          "로봇 사진·상표·시연 영상은 각 제조사 또는 권리자에게 권리가 있으며, 앱은 제품을 식별·소개하는 목적으로 출처를 표시해 사용합니다. Wikimedia Commons의 CC BY-SA 4.0 사진은 저작자·라이선스를 화면에 표시합니다.",
          "권리자의 요청이 있으면 해당 자료를 지체 없이 내리겠습니다.",
        ],
      },
      {
        heading: "9. 서비스의 변경·중단",
        paragraphs: [
          "앱은 무료로 제공되는 정보 서비스이며, 운영자는 기능 추가·수정·중단을 할 수 있습니다.",
          "서버·외부 데이터(Pi Network, 뉴스 피드, 시세 API) 장애로 일부 기능이 일시적으로 멈출 수 있습니다.",
          "서비스를 영구 종료할 경우 앱 안에서 미리 알립니다.",
        ],
      },
      {
        heading: "10. 책임의 제한",
        paragraphs: [
          "앱은 ‘있는 그대로’ 제공되며, 정보의 완전성·최신성·특정 목적 적합성을 보증하지 않습니다.",
          "운영자는 앱의 정보를 신뢰해 내린 구매·투자 결정, 제3자 판매처와의 거래, 브라우저 데이터 삭제로 인한 기록·권한 손실에 대해 책임을 지지 않습니다.",
          "다만 운영자의 고의·중과실로 인한 손해와 관련 법령이 정한 책임은 제한하지 않습니다.",
        ],
      },
      {
        heading: "11. 준거법과 분쟁",
        paragraphs: [
          "이 약관은 대한민국 법률에 따릅니다.",
          "분쟁이 생기면 먼저 문의처를 통해 성실히 협의하고, 합의가 되지 않으면 관련 법령이 정한 절차에 따릅니다.",
        ],
      },
      {
        heading: "12. 약관의 변경",
        paragraphs: [
          "운영자는 약관을 바꿀 수 있으며, 바뀐 약관은 앱 안에 게시한 날부터 효력이 생깁니다.",
          "이용자에게 불리한 중요한 변경은 시행일 7일 전부터 알립니다.",
        ],
      },
    ],
    footer: "문의: GitHub 이슈(운영자 확인 후 답변) · 시행일 2026-12-07",
  },
  en: {
    title: "Terms of Service",
    updated: EFFECTIVE,
    intro: [
      "These terms set the conditions for using “Global Robot Hub” (the “app”), operated by an individual developer, and the rights and duties of users and the operator.",
      "By using the app you agree to these terms. If you do not agree, please do not use the app.",
    ],
    sections: [
      {
        heading: "1. About the service",
        paragraphs: [
          "The app presents humanoid, home, industrial, companion and special robots from makers' official sources, and helps you compare prices, specs and official demo videos on one screen.",
          "The app does not sell or broker robots. Any purchase contract is made directly between you and the maker or seller.",
        ],
      },
      {
        heading: "2. Account and Pi sign-in",
        list: [
          "There is no separate ID or password. Signing in with a Pi account inside Pi Browser gives the app a token from the Pi SDK, which our server verifies with Pi to read your username.",
          "Values sent by the browser (uid, username) are never trusted; only the server-verified name is displayed.",
          "Managing or recovering a Pi account follows Pi Network's policies. The operator cannot access your Pi account.",
        ],
      },
      {
        heading: "3. Mecha ranks, points, check-ins and quiz",
        list: [
          "Daily check-ins, the daily quiz, and viewing details, comparing or saving designs earn in-app experience points.",
          "Points and ranks are an in-app display only. They cannot be exchanged for cash, Pi or goods, or transferred to another person.",
          "Rank, check-in, quiz and design records live in your browser's local storage, not on a server account. Clearing browser data or switching device or browser starts you over.",
          "The “free report pass” awarded for a 7-day streak is an in-app right usable once on that device and has no cash value.",
          "If repeated point farming is detected, the affected records may be adjusted.",
          "The operator may change earning rules and rewards to improve the service, and will announce material changes in the app.",
        ],
      },
      {
        heading: "4. Paid items and Pi payments",
        list: [
          "Support (1π), the AI robot recommendation report (0.5π) and the premium pass (2π) are paid in Pi from the Pi Wallet inside Pi Browser.",
          "Amounts and product details exist only in the server catalogue. The server re-reads each payment from the Pi Platform API and confirms amount and product before unlocking anything.",
          "The app is non-custodial: it never receives or stores your Pi wallet private keys and has no access to your wallet.",
          "Access is issued as a signed cookie valid for 180 days in the purchasing browser. Clearing browser data may remove it.",
          "Reports and the premium pass are digital content unlocked immediately on payment. Withdrawal may be restricted once use has begun, but for payment errors, duplicate charges or non-delivery we will verify the Pi payment record and refund or re-issue.",
          "For refunds or errors, contact us with the Pi payment identifier (paymentId).",
        ],
      },
      {
        heading: "5. Ads and affiliate links",
        list: [
          "The app currently shows no third-party ads. If ads are introduced, we will disclose it and explain personalised-ad settings in these terms and in the Privacy Policy first.",
          "“Search on Coupang” and “Search on Amazon” in detail pages are affiliate links. A purchase through them may earn the app a commission, but the price you pay does not change.",
          "Affiliate links open a marketplace search in a new tab. The transaction, delivery and refunds after that follow the marketplace's terms.",
        ],
      },
      {
        heading: "6. Accuracy of information",
        list: [
          "Prices and specs were checked against makers' official pages and announcements on 4 December 2026, and the app shows that date.",
          "Prices differ by seller, exchange rate and promotion — please re-check the maker's official page before buying.",
          "Models with no published price are shown as quote/B2B; we do not invent amounts.",
          "Power, payload, runtime and estimated cost in the design lab are assumptions computed from the selected parts. They are not real specs, quotes or sale prices.",
          "Information here is reference material; it is not investment advice or a solicitation to buy.",
        ],
      },
      {
        heading: "7. Prohibited conduct",
        paragraphs: ["The following are prohibited and may lead to restricted access."],
        list: [
          "Scraping or copying the app's data for commercial redistribution",
          "Exploiting vulnerabilities or interfering with normal operation",
          "Obtaining or manipulating points or payment access unfairly",
          "Infringing others' copyrights, trademarks or personal data",
        ],
      },
      {
        heading: "8. Intellectual property",
        paragraphs: [
          "The app's layout, copy, translations and design-lab logic belong to the operator.",
          "Robot photos, trademarks and demo videos belong to their respective owners and are used with source credit to identify and introduce products. CC BY-SA 4.0 photos from Wikimedia Commons show author and licence in the app.",
          "Rights holders may ask us to remove material and we will do so promptly.",
        ],
      },
      {
        heading: "9. Changes and suspension",
        paragraphs: [
          "The app is a free information service; the operator may add, change or stop features.",
          "Server or third-party outages (Pi Network, news feeds, price APIs) may pause some features.",
          "If the service ends permanently, we will announce it in the app first.",
        ],
      },
      {
        heading: "10. Limitation of liability",
        paragraphs: [
          "The app is provided “as is”, without warranty of completeness, currency or fitness for a particular purpose.",
          "The operator is not liable for purchase or investment decisions based on the app, transactions with third-party sellers, or records and access lost when browser data is cleared.",
          "Nothing here limits liability for wilful misconduct or gross negligence, or liability required by law.",
        ],
      },
      {
        heading: "11. Governing law",
        paragraphs: [
          "These terms are governed by the laws of the Republic of Korea.",
          "Disputes should first be discussed in good faith through the contact channel, then resolved under applicable law.",
        ],
      },
      {
        heading: "12. Changes to these terms",
        paragraphs: [
          "The operator may update these terms; the updated version takes effect when posted in the app.",
          "Material changes that disadvantage users are announced at least 7 days before they take effect.",
        ],
      },
    ],
    footer: "Contact: GitHub issues (answered after operator review) · Effective 7 December 2026",
  },
};

export const PRIVACY: Record<LegalLang, LegalDoc> = {
  ko: {
    title: "개인정보처리방침",
    updated: EFFECTIVE,
    intro: [
      "『Global Robot Hub』는 이용자의 개인정보를 최소한으로만 다룹니다. 이 방침은 어떤 정보를 어떤 목적으로 다루고, 어디에 보관하며, 이용자가 무엇을 할 수 있는지 설명합니다.",
      "앱은 회원 DB를 운영하지 않습니다. 등급·출석·퀴즈·설계 기록은 서버로 보내지 않고 이용자 브라우저에만 저장합니다.",
    ],
    sections: [
      {
        heading: "1. 처리하는 정보",
        list: [
          "기기 저장 정보(localStorage): 선택한 언어, 찜·비교 목록, 메카 등급·포인트·출석일·퀴즈 결과, 저장한 로봇 설계와 설계 이름, 무료 리포트 열람권 수량. 모두 이용자 기기 안에만 있고 서버로 전송되지 않습니다.",
          "Pi 로그인 정보: Pi Browser에서 Pi.authenticate로 받은 인증 토큰을 서버가 App Studio 또는 Pi Platform API로 검증해 사용자 이름(username)과 uid를 확인합니다. 서버는 이 값을 DB에 저장하지 않고 응답으로만 돌려줍니다. App Studio가 세션 토큰을 주는 경우 HttpOnly 쿠키(pi_session, 7일)에 담습니다.",
          "결제 정보: 결제 식별자(paymentId), 거래 해시(txid), 상품 ID, 금액을 Pi Platform API로 조회해 검증합니다. 검증 결과(후원자·리포트·프리미엄 여부)와 결제 식별자는 서명된 쿠키(gr_pi_entitlements_v1, 180일)에 담기며, 별도 DB에 저장하지 않습니다. 카드번호·지갑 개인키는 받지 않습니다.",
          "접속 기록: 호스팅 사업자(Vercel)가 서비스 제공·보안을 위해 IP 주소, 브라우저 정보, 요청 시각 등 표준 접속 로그를 남길 수 있습니다.",
          "뉴스·시세: 뉴스와 Pi 시세는 서버가 외부 피드·거래소에서 가져오며, 이 과정에서 이용자의 개인정보를 외부로 보내지 않습니다.",
        ],
      },
      {
        heading: "2. 이용 목적",
        list: [
          "선택한 언어와 찜·비교 목록을 다음 방문에도 유지",
          "등급·출석·퀴즈·설계 기능 제공과 보상 지급",
          "Pi 로그인 사용자 이름 표시, 결제 검증과 권한 부여",
          "오류 대응과 서비스 보안 유지",
        ],
      },
      {
        heading: "3. 보관 기간",
        list: [
          "기기 저장 정보: 이용자가 브라우저 데이터를 지울 때까지 기기에 남습니다. 앱 안에서 설계를 삭제하면 해당 설계는 즉시 지워집니다.",
          "pi_session 쿠키: 최대 7일",
          "gr_pi_entitlements_v1 쿠키: 최대 180일",
          "서버는 회원 정보·포인트를 보관하지 않으므로 별도의 회원 탈퇴 절차가 없습니다.",
        ],
      },
      {
        heading: "4. 제3자 서비스와 국외 이전",
        list: [
          "Pi Network / Pi App Studio: Pi 로그인 검증과 결제 처리를 위해 인증 토큰·결제 정보가 전송됩니다.",
          "Vercel: 웹 호스팅과 배포. 서버가 국외에 있을 수 있습니다.",
          "쿠팡 파트너스·Amazon Associates: 제휴 링크를 누르면 해당 사이트로 이동하며, 이후의 정보 처리는 그 사이트의 방침을 따릅니다.",
          "Google AdSense 등 제3자 광고: 현재 게재하지 않습니다. 도입 시 쿠키 사용과 맞춤형 광고 거부 방법을 이 방침에 먼저 밝힙니다.",
        ],
        paragraphs: [
          "위 서비스는 국외 서버를 사용할 수 있습니다. 국외 이전이 필요한 경우 이 방침에 적힌 범위 안에서만 이뤄집니다.",
        ],
      },
      {
        heading: "5. 쿠키와 로컬 저장소",
        list: [
          "gr_lang: 언어 선택",
          "gr_favs_v1 · gr_cmp_v1: 찜·비교 목록",
          "gr_rank_v1: 등급·포인트·출석·퀴즈·열람권",
          "gr_designs_v1: 저장한 로봇 설계",
          "gr_pi_entitlements_v1: 결제 권한(서명 쿠키, 180일)",
          "pi_session: Pi 로그인 세션(서명·HttpOnly 쿠키, 7일)",
        ],
        paragraphs: [
          "브라우저 설정에서 쿠키와 사이트 데이터를 지우면 위 정보가 모두 삭제되고 등급·설계도 초기화됩니다.",
        ],
      },
      {
        heading: "6. 이용자의 권리",
        list: [
          "브라우저 설정에서 언제든 저장된 데이터를 확인·삭제할 수 있습니다.",
          "앱 안의 격납고에서 저장한 설계를 직접 삭제할 수 있습니다.",
          "Pi 계정 정보의 열람·정정은 Pi Network의 절차를 따릅니다.",
          "문의처로 요청하면 처리 중인 정보의 범위를 확인해 답변합니다.",
        ],
      },
      {
        heading: "7. 안전성 확보 조치",
        list: [
          "모든 통신은 HTTPS로 암호화합니다.",
          "Pi API 키·쿠키 서명 키는 서버 환경변수로만 보관하고 화면에 노출하지 않습니다.",
          "결제 금액·상품은 클라이언트가 보낸 값을 믿지 않고 Pi에서 다시 조회합니다.",
          "Pi 지갑 개인키를 받거나 보관하지 않습니다(비수탁).",
        ],
      },
      {
        heading: "8. 아동의 개인정보",
        paragraphs: [
          "앱은 아동을 대상으로 하지 않으며, 아동의 개인정보를 알면서 수집하지 않습니다. Pi 계정 이용 가능 연령은 Pi Network 정책을 따릅니다.",
        ],
      },
      {
        heading: "9. 방침의 변경",
        paragraphs: [
          "이 방침을 바꾸면 앱 안에 게시하고 시행일을 표시합니다. 이용자에게 중요한 변경은 미리 알립니다.",
        ],
      },
      {
        heading: "10. 문의처",
        paragraphs: [
          "개인정보 처리에 관한 문의는 GitHub 이슈로 보내 주시면 확인 후 답변합니다.",
        ],
      },
    ],
    footer: "시행일 2026-12-07 · 문의: GitHub 이슈",
  },
  en: {
    title: "Privacy Policy",
    updated: EFFECTIVE,
    intro: [
      "Global Robot Hub handles as little personal data as possible. This policy explains what we handle, why, where it is kept, and what you can do about it.",
      "The app runs no member database. Rank, check-in, quiz and design records are never sent to a server; they stay in your browser.",
    ],
    sections: [
      {
        heading: "1. What we handle",
        list: [
          "On-device data (localStorage): chosen language, saved and compared robots, mecha rank, points, check-in days, quiz result, saved robot designs and their names, and free report passes. All of it stays on your device and is not sent to a server.",
          "Pi sign-in: the token from Pi.authenticate is verified by our server with App Studio or the Pi Platform API to read your username and uid. We do not store them in a database; they are returned in the response. When App Studio issues a session token, it is kept in an HttpOnly cookie (pi_session, 7 days).",
          "Payments: paymentId, txid, product ID and amount are read from the Pi Platform API for verification. The resulting entitlements and payment IDs live in a signed cookie (gr_pi_entitlements_v1, 180 days), not a database. We never receive card numbers or wallet private keys.",
          "Access logs: our host (Vercel) may keep standard logs such as IP address, browser information and request time for delivery and security.",
          "News and price data: news feeds and Pi prices are fetched server-side; no personal data is sent to those providers.",
        ],
      },
      {
        heading: "2. Why we use it",
        list: [
          "Keep your language, saved and compared robots across visits",
          "Provide ranks, check-ins, quizzes and the design lab, and pay rewards",
          "Show the Pi username and verify payments to grant access",
          "Diagnose errors and keep the service secure",
        ],
      },
      {
        heading: "3. Retention",
        list: [
          "On-device data stays until you clear browser data. Deleting a design in the app removes it immediately.",
          "pi_session cookie: up to 7 days",
          "gr_pi_entitlements_v1 cookie: up to 180 days",
          "We keep no member accounts or points on a server, so there is no separate account deletion step.",
        ],
      },
      {
        heading: "4. Third parties and transfers",
        list: [
          "Pi Network / Pi App Studio: authentication tokens and payment data are sent for sign-in verification and payment processing.",
          "Vercel: web hosting and deployment; its servers may be outside your country.",
          "Coupang Partners and Amazon Associates: following an affiliate link takes you to their site, where their own policy applies.",
          "Third-party ads such as Google AdSense: none are shown today. If introduced, we will first disclose cookie use and how to opt out of personalised ads.",
        ],
        paragraphs: [
          "These services may process data outside your country; any transfer stays within the scope described here.",
        ],
      },
      {
        heading: "5. Cookies and local storage",
        list: [
          "gr_lang: language choice",
          "gr_favs_v1 · gr_cmp_v1: saved and compared robots",
          "gr_rank_v1: rank, points, check-ins, quiz, passes",
          "gr_designs_v1: saved robot designs",
          "gr_pi_entitlements_v1: payment access (signed cookie, 180 days)",
          "pi_session: Pi sign-in session (signed, HttpOnly, 7 days)",
        ],
        paragraphs: [
          "Clearing cookies and site data in your browser deletes all of this, resetting your rank and designs.",
        ],
      },
      {
        heading: "6. Your choices",
        list: [
          "You can view or delete stored data in your browser settings at any time.",
          "You can delete saved designs in the app's hangar.",
          "Access to and correction of Pi account data follows Pi Network's procedures.",
          "Ask us through the contact channel and we will confirm what we hold.",
        ],
      },
      {
        heading: "7. Security",
        list: [
          "All traffic is encrypted with HTTPS.",
          "Pi API keys and cookie signing keys live only in server environment variables and are never shown in the app.",
          "Payment amount and product are re-read from Pi, never trusted from the client.",
          "We do not receive or store Pi wallet private keys (non-custodial).",
        ],
      },
      {
        heading: "8. Children",
        paragraphs: [
          "The app is not directed to children and we do not knowingly collect their data. Age eligibility for Pi accounts follows Pi Network's policy.",
        ],
      },
      {
        heading: "9. Changes",
        paragraphs: [
          "If this policy changes we post it in the app with an effective date, and announce material changes in advance.",
        ],
      },
      {
        heading: "10. Contact",
        paragraphs: ["For privacy questions, open a GitHub issue and we will reply after review."],
      },
    ],
    footer: "Effective 7 December 2026 · Contact: GitHub issues",
  },
};
