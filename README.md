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
- **2종 비교**: 담은 두 로봇의 가격·스펙을 같은 줄에서 비교
- **KO/EN 전환**
- **Pi 시세 환산**: `/api/pi-price`가 OKX(우선)·CoinGecko(대체)에서 Pi/USD를 받아 5분 캐시.
  실패하면 환산가를 표시하지 않습니다(추정값 없음).

## Pi 연동

`components/PiProvider.tsx`가 **Pi Browser에서만** `https://sdk.minepi.com/pi-sdk.js`를
불러오고 `window.Pi.init({ version: "2.0", sandbox })`를 호출합니다.
일반 브라우저에서는 스크립트를 요청조차 하지 않으므로 앱은 그대로 동작합니다.
`develop.pinet.com`에서 앱을 등록한 뒤에는 이 컨텍스트의 상태(`ready`)를 기준으로
로그인·결제를 붙이면 됩니다. 테스트넷은 `NEXT_PUBLIC_PI_SANDBOX=true`로 전환합니다.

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
