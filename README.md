# Global Robot · 전세계 로봇

세계 최고의 로봇 20종을 **공식 스펙·가격으로 비교**하는 Next.js 웹앱입니다.
가격은 제조사가 공개한 공식가와, 견적·목표가·미공개를 구분해 보여 주고, 공개 거래소의
**현재 Pi 시세로 환산한 참고가**를 함께 표시합니다.

- 프로토타입: `mini-apps/global-robot-prototype/index.html` (사이버 블루 다크 글래스 UI)
- 데이터: `data/robots.json` — 2026-12-04에 제조사 공식 페이지·공식 발표로 확인한 값
- 사진 20장: `public/images/robots/*.jpg` (600×400, 로컬 서빙)

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run typecheck
```

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4

## 기능

- **검색**: 로봇 이름·제조사·스펙·가격 문자열
- **예산 필터**: 전체 / $2,000 이하 / $20,000 이하 / 미공개·B2B
- **카테고리**: 휴머노이드 · 가정용 · 산업용 · 반려 · 특수
- **하단 4탭**: 홈 · 비교 · 트렌드 · 찜 (찜·비교는 localStorage에 저장)
- **상세 모달**: 가격 근거·출처, 전체 스펙, 공식 시연 영상, 사진 출처/라이선스
- **2종 비교**: 담은 두 로봇의 가격·스펙을 같은 줄에서 비교 (프리미엄 패스는 4종)
- **KO/EN 전환**
- **Pi 스토어**: 후원 1 π · 맞춤 추천 리포트 0.5 π · 프리미엄 패스 2 π (아래 참고)
- **Pi 시세 환산**: `/api/pi-price`가 OKX(우선)·CoinGecko(대체)에서 Pi/USD를 받아 5분 캐시.
  실패하면 환산가를 표시하지 않습니다(추정값 없음).

## Pi 연동

`components/PiProvider.tsx`가 **Pi Browser에서만** `https://sdk.minepi.com/pi-sdk.js`를
불러오고 `window.Pi.init({ version: "2.0", sandbox })`를 호출합니다.

- `sandbox`는 `NEXT_PUBLIC_PI_SANDBOX !== "false"` — 지금은 `develop.pinet.com`에 등록한 **Pi Testnet** 앱이라 기본이 테스트넷입니다.
  메인넷 앱으로 옮길 때 Vercel 환경변수 `NEXT_PUBLIC_PI_SANDBOX=false`만 넣으면 됩니다.
- 현재 SDK는 init의 sandbox 값 대신 부모 프레임(`sandbox.minepi.com`)·주소(`sandbox=true`)로 테스트넷을 판별하므로,
  Pi Browser에서 이 앱이 **테스트넷 앱으로 등록된 주소**로 열려야 테스트넷 결제가 됩니다.
- 일반 브라우저에서는 앱은 그대로 동작하고 결제 자리에 "Pi Browser에서 결제 가능" 안내만 뜹니다.
- 결제 버튼은 `payments` 스코프 인증을 먼저 보장한 뒤 `Pi.createPayment`를 호출합니다. 인증이 끝나기 전에 눌러도 인증부터 진행합니다.
- `Pi.authenticate`가 성공하면 accessToken만으로 결제를 진행하며, 표시용 username 확인(`/api/pi/login` — App Studio → `/v2/me` 순)이 실패해도 결제를 막지 않습니다.
- 결제 실패 시 화면에 사유 코드(`pi_auth_required`, `payment_not_found`, `amount_mismatch`, `pi_api_key_rejected` 등)를 작게 함께 표시합니다.

### 결제 상품 (`lib/piProducts.ts` — 서버 기준 카탈로그)

| 상품 | 금액 | 메모 | 발급 권한 |
| --- | --- | --- | --- |
| `supporter_1pi` | 1 π | Global Robot Hub 후원 (1 Pi) | `supporter` (후원자 배지·감사 메시지) |
| `custom_report_05pi` | 0.5 π | Global Robot Hub 맞춤 추천 리포트 (0.5 Pi) | `report` (TOP 3 추천·도입 체크리스트) |
| `premium_pass_2pi` | 2 π | Global Robot Hub 프리미엄 패스 (2 Pi) | `premium` + `report` (비교 4종·무제한 찜·배지) |

결제는 Pi SDK `Pi.createPayment({ amount, memo, metadata: { productId } })`로 시작하고,
`Pi.authenticate(["username", "payments"], onIncompletePaymentFound)`로 `payments` 스코프를 받습니다.

### 서버 검증 (`app/api/pi/payments/*`)

모든 검증은 서버가 Pi Platform API(`https://api.minepi.com`, `Authorization: Key $PI_NETWORK_API_KEY`)에서
결제를 **다시 조회**해 수행합니다. 클라이언트가 보낸 금액은 쓰지 않습니다.

- `POST /api/pi/payments/approve` — `direction=user_to_app`, `metadata.productId`(카탈로그 존재),
  `amount`(카탈로그와 일치)를 확인한 뒤 `/v2/payments/{id}/approve` 호출.
- `POST /api/pi/payments/complete` — 같은 검증 + `txid` 일치 확인 후 `/complete`.
  성공하면 HMAC 서명 쿠키(`gr_pi_entitlements_v1`, httpOnly·Secure·SameSite=None, 180일)로 권한 발급.
  이미 완료된 `paymentId`는 Pi에 다시 완료를 보내지 않고 같은 권한을 재서명합니다(멱등).
- `POST /api/pi/payments/incomplete` — `onIncompletePaymentFound`가 준 paymentId를 승인/완료 처리.
- `GET /api/pi/entitlements` — 현재 브라우저의 권한(서명 검증 후)을 돌려줍니다.

`PI_NETWORK_API_KEY`가 없으면 세 결제 라우트는 `503 { ok: false, error: "pi_api_key_not_configured" }`를
돌려주며 키 값을 응답·로그에 남기지 않습니다. 서명 키는 `PI_ENTITLEMENT_SECRET`(16자 이상)이 있으면
그것을, 없으면 API 키에서 파생한 값을 씁니다.

```bash
# Vercel 프로젝트 환경변수
PI_NETWORK_API_KEY=...        # Pi Developer Portal의 App API Key (필수)
PI_ENTITLEMENT_SECRET=...     # 선택. 직접 정한 16자 이상 무작위 문자열
```

> 실제 결제가 되려면 Pi Developer Portal에서 앱에 지갑이 연결돼 있어야 하고,
> 위 환경변수가 Vercel에 설정돼 있어야 합니다. 설정 전에는 결제 라우트가 503으로 안전하게 거절합니다.

### 무료/프리미엄

- 비교: 무료 2종 → 프리미엄 4종 (모바일은 표를 옆으로 밀어 봅니다)
- 찜: 무료 5개 → 프리미엄 무제한 (기존에 담아 둔 찜은 지우지 않습니다)
- 맞춤 리포트: 0.5 π 단품 또는 프리미엄 패스에 포함

## 공식 시연 영상

`lib/videos.ts`의 20개 영상은 모두 **제조사 또는 제조사의 공식 지역 채널**이 올린 것이며,
2026-12-04에 YouTube oEmbed(`https://www.youtube.com/oembed`)로 영상 제목과 채널명을
직접 확인했습니다. 확인되지 않은 ID는 넣지 않았습니다. 임베드는
`youtube-nocookie.com/embed/...`를 사용합니다.

- Stretch: 2021년 1세대 공식 영상(Gen 2 공식 영상은 아직 없음) — 화면에 그 사실을 표기
- Spot: 2016년 공식 소개 영상 — 화면에 연도 표기
- DEEBOT X8 Pro Omni: ECOVACS 이탈리아 공식 채널(이탈리아어) — 화면에 표기

## 사진 출처·라이선스

상세 모달 하단에 사진마다 출처를 표시합니다. Wikimedia Commons 사진 2장은
**CC BY-SA 4.0**이라 저작자·라이선스 표기가 필요합니다.

| 사진 | 저작자 | 라이선스 |
| --- | --- | --- |
| Optimus | Sikander | CC BY-SA 4.0 |
| aibo | Aniol | CC BY-SA 4.0 |
| Pepper | Tokumeigakarinoaoshima | CC0 |

나머지는 제조사 공식 제품 페이지·발표 자료 이미지입니다(각 모달에 출처 URL 표기).
외부 배포 시 각 제조사 이미지의 이용 조건을 확인하세요.

## 데이터 주의

- 가격은 확인일(2026-12-04) 기준이며 판매처·환율·프로모션에 따라 달라집니다.
- 엔·유로 가격의 달러 환산은 **예산 필터와 Pi 환산용 참고값**입니다.
- Pi 환산가는 공개 거래소 시세 기반 참고값이며 결제 금액이 아닙니다.

## 필터 · ROI 계산기 · 제휴 링크 (2026-12-07)

- **필터**: 예산·카테고리·검색어 조합이 0종이면 `필터 모두 초기화` 버튼이 뜨고, 상단 결과 줄에도 `필터 초기화` 칩이 생깁니다. `출시 예정` 칩은 `data/robots.json`의 `availability: "upcoming"` 로봇만 모읍니다(현재 Atlas·Optimus·Figure 03·Digit 5 — 각 로봇의 `price.note`에 근거).
- **ROI 계산기**: 트렌드 탭의 `components/RoiCalculator.tsx`. 원화/달러를 따로 다루며 환율을 코드에 넣지 않습니다(통화별 기본값만 있음). 세금·감가상각·보험·교육비는 계산에 넣지 않았다고 화면에 표시합니다.
- **제휴 링크**: `lib/affiliate.ts`의 `COUPANG_PARTNER_ID`(예: `AF1234567`)와 `AMAZON_ASSOCIATE_TAG`(예: `globalrobot-20`) **한 줄씩만** 채우면 상세 모달의 쿠팡·아마존 버튼에 추적 파라미터(`lptag`, `tag`)가 붙고 제휴 고지 문구로 바뀝니다. 비어 있으면 추적 없는 순수 검색 링크입니다. 가짜 ID는 넣지 않습니다.
