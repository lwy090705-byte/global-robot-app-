import type { RobotVideo } from "./types";

/**
 * 제조사(또는 제조사의 공식 지역 채널)가 올린 영상만 넣었다.
 * 모든 ID는 2026-12-04에 YouTube oEmbed(https://www.youtube.com/oembed)로
 * 영상 제목과 채널명을 직접 확인했다. 확인되지 않은 ID는 넣지 않는다.
 */
export const VIDEOS: Record<string, RobotVideo> = {
  atlas: {
    youtubeId: "F_7IPm7f1vI",
    title: { ko: "아틀라스, 직접 손으로 작업하다", en: "Atlas Goes Hands On" },
    channel: "Boston Dynamics",
  },
  optimus: {
    youtubeId: "0jHCsY8MnmQ",
    title: { ko: "옵티머스, 레드카펫 데뷔", en: "Optimus’ red carpet debut" },
    channel: "Tesla",
    year: "2025",
  },
  g1: {
    youtubeId: "GzX1qOIO1bE",
    title: { ko: "유니트리 G1 휴머노이드 에이전트 소개", en: "Unitree Introducing | G1 Humanoid Agent" },
    channel: "Unitree Robotics",
    year: "2024",
  },
  figure03: {
    youtubeId: "Eu5mYMavctM",
    title: { ko: "Figure 03 소개", en: "Introducing Figure 03" },
    channel: "Figure",
    year: "2025",
  },
  astro: {
    youtubeId: "YiHE5y1L2Bk",
    title: { ko: "아스트로의 기술 들여다보기", en: "The Science Behind Astro" },
    channel: "amazon",
    year: "2021",
    note: {
      ko: "아마존 공식 채널의 Astro 기술·주행 소개 영상입니다.",
      en: "Amazon's official channel explains Astro's navigation and sensing.",
    },
  },
  sarosz70: {
    youtubeId: "5QxM64bX_LU",
    title: { ko: "사로스 Z70 — 신발 집기 POV", en: "Saros Z70 - POV: Shoe Pickup" },
    channel: "Roborock Global",
    year: "2025",
  },
  x8pro: {
    youtubeId: "PxbX4eKLICU",
    title: {
      ko: "X8 Pro Omni 가장자리 청소 시연",
      en: "TrueEdge 2.0 adaptive edge cleaning | DEEBOT X8 PRO OMNI",
    },
    channel: "ECOVACS Italia",
    note: {
      ko: "ECOVACS 이탈리아 공식 채널의 제품 시연 영상입니다(이탈리아어).",
      en: "Product demo from ECOVACS' official Italian channel (Italian narration).",
    },
  },
  neo: {
    youtubeId: "LTYMWadOW7c",
    title: { ko: "NEO 가정용 휴머노이드, 주문 시작", en: "NEO The Home Robot | Order Today" },
    channel: "1X",
    year: "2025",
  },
  walkers2: {
    youtubeId: "mHP1WGlw5Wk",
    title: {
      ko: "월커 S2 — 배터리 자동 교체 시연",
      en: "Walker S2 - Autonomous Battery Swapping",
    },
    channel: "UBTECH Robotics",
    year: "2025",
  },
  digit5: {
    youtubeId: "oyq9BOwK5XI",
    title: { ko: "Digit 5 소개", en: "Introducing Digit 5" },
    channel: "Agility",
    year: "2026",
  },
  stretch: {
    youtubeId: "yYUuWWnfRsk",
    title: { ko: "스트레치 소개 (1세대)", en: "Introducing Stretch | Boston Dynamics" },
    channel: "Boston Dynamics",
    year: "2021",
    note: {
      ko: "2021년 공개된 1세대 Stretch 공식 영상입니다. Stretch Gen 2(2026-11-03 공개)의 공식 시연 영상은 아직 공개되지 않았습니다.",
      en: "Official footage of the first-generation Stretch (2021). Boston Dynamics has not published a Stretch Gen 2 demo video yet.",
    },
  },
  yumi: {
    youtubeId: "-AitCwCF5VM",
    title: { ko: "YuMi — 너와 나, 함께", en: "ABB Robotics - YuMi. You and Me. Together." },
    channel: "ABB Robotics",
  },
  go2: {
    youtubeId: "6zPvT0ig1VM",
    title: { ko: "유니트리 Go2 소개", en: "Introducing Unitree Go2" },
    channel: "Unitree Robotics",
    year: "2023",
  },
  aibo: {
    youtubeId: "1UgK6umAHm0",
    title: { ko: "aibo와의 일상", en: "Aibo is the perfect low maintenance cuddle." },
    channel: "Sony Electronics",
    year: "2023",
  },
  lovot: {
    youtubeId: "bIeHvf_fb_g",
    title: { ko: "LOVOT 3.0 브랜드 무비", en: "【LOVOT 3.0】 Brand Movie" },
    channel: "LOVOT OFFICIAL",
    year: "2024",
  },
  loona: {
    youtubeId: "5BUa8lGpREY",
    title: { ko: "루나 펫봇 소개", en: "Meet Loona - The most Intelligent Petbot" },
    channel: "LOONA PETBOT",
  },
  spot: {
    youtubeId: "tf7IEVTDjng",
    title: { ko: "스팟 소개 (2016)", en: "Introducing Spot (previously SpotMini)" },
    channel: "Boston Dynamics",
    year: "2016",
    note: {
      ko: "2016년 공개된 Spot 공식 소개 영상입니다. 현재 산업용 Spot의 최신 영상은 bostondynamics.com/videos 에서 볼 수 있습니다.",
      en: "Boston Dynamics' original Spot introduction (2016). For current industrial Spot footage, see bostondynamics.com/videos.",
    },
  },
  anymalx: {
    youtubeId: "RYVbMafGMTc",
    title: {
      ko: "ANYmal X 소개 — 폭발위험 구역용 자율 점검 로봇",
      en: "Introducing ANYmal X - The autonomous inspection robot for explosive atmospheres",
    },
    channel: "ANYbotics",
    year: "2026",
  },
  b2: {
    youtubeId: "-0n_MFLKD3M",
    title: { ko: "유니트리 B2 공개", en: "Unitree Released B2 | Beyond the Limit" },
    channel: "Unitree Robotics",
  },
  pepper: {
    youtubeId: "In_SlrDXYP4",
    title: { ko: "페퍼 발표회 다이제스트", en: "Pepper（ペッパー）発表会 ダイジェスト映像" },
    channel: "ソフトバンク（SoftBank）",
    year: "2014",
  },
  "xpeng-iron": {
    youtubeId: "8F40ds2TBu0",
    title: {
      ko: "XPENG IRON, AI Day 무대에서 직접 발언하다",
      en: "XPENG IRON Takes the Stage and Makes a Speech",
    },
    channel: "XPENG",
    year: "2026",
  },
  airzero: {
    youtubeId: "at93mwysgm4",
    title: {
      ko: "대차 이동형 양팔 로봇 VS-MPR-01 제품 영상",
      en: "Mobile dual-arm robot VS-MPR-01 product video",
    },
    channel: "Vstone (ヴイストン)",
    year: "2026",
  },
  cinnamon2: {
    youtubeId: "QYKn59-dymY",
    title: { ko: "donutAI cinnamon2 음료 시연", en: "donutAI cinnamon2 drink" },
    channel: "donutrobotics Co., Ltd.",
    year: "2026",
  },
};

export function videoOf(id: string): RobotVideo | null {
  return VIDEOS[id] ?? null;
}

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
