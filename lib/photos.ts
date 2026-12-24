import type { PhotoCredit } from "./types";

const dir = "/images/robots";

/**
 * 33종 실제 제품 사진의 출처와 라이선스.
 * robots-data.md(2026-12-04 조사)의 사진 출처 표를 그대로 옮겼다.
 * Wikimedia Commons CC BY-SA 4.0 사진(Optimus, aibo)은 배포 시 저작자·라이선스 표기가 필요하다.
 */
export const PHOTOS: Record<string, PhotoCredit> = {
  atlas: {
    src: `${dir}/atlas.jpg`,
    sourceUrl: "https://bostondynamics.com/products/atlas/",
    credit: {
      ko: "bostondynamics.com · Atlas 제품 페이지",
      en: "bostondynamics.com · Atlas product page",
    },
  },
  optimus: {
    src: `${dir}/optimus.jpg`,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Optimus_bot_at_Tesla_showroom_-_20251118_-_02.jpg",
    credit: {
      ko: "Wikimedia Commons · Sikander, CC BY-SA 4.0",
      en: "Wikimedia Commons · Sikander, CC BY-SA 4.0",
    },
    author: "Sikander",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  g1: {
    src: `${dir}/g1.jpg`,
    sourceUrl: "https://shop.unitree.com/products/unitree-g1",
    credit: {
      ko: "shop.unitree.com · G1 제품 이미지",
      en: "shop.unitree.com · G1 product image",
    },
  },
  figure03: {
    src: `${dir}/figure03.jpg`,
    sourceUrl: "https://www.figure.ai/figure",
    credit: {
      ko: "figure.ai · Figure 03 제품 페이지",
      en: "figure.ai · Figure 03 product page",
    },
  },
  astro: {
    src: `${dir}/astro.jpg`,
    sourceUrl:
      "https://www.aboutamazon.com/news/devices/meet-astro-a-home-robot-unlike-any-other",
    credit: {
      ko: "aboutamazon.com · Astro 발표 기사",
      en: "aboutamazon.com · Astro announcement",
    },
  },
  sarosz70: {
    src: `${dir}/sarosz70.jpg`,
    sourceUrl: "https://global.roborock.com/pages/roborock-saros-z70",
    credit: {
      ko: "Roborock 공식 제품 이미지",
      en: "Roborock official product image",
    },
  },
  x8pro: {
    src: `${dir}/x8pro.jpg`,
    sourceUrl:
      "https://www.ecovacs.com/us/shop/deebot-robotic-vacuum-cleaner/deebot-x8-pro-omni",
    credit: {
      ko: "ecovacs.com · DEEBOT X8 Pro Omni 제품 이미지",
      en: "ecovacs.com · DEEBOT X8 Pro Omni product image",
    },
  },
  neo: {
    src: `${dir}/neo.jpg`,
    sourceUrl: "https://www.1x.tech/neo",
    credit: { ko: "1x.tech · NEO 제품 페이지", en: "1x.tech · NEO product page" },
  },
  walkers2: {
    src: `${dir}/walkers2.jpg`,
    sourceUrl: "https://www.ubtrobot.com/en/humanoid/products/walker-s2",
    credit: {
      ko: "ubtrobot.com · Walker S2 제품 페이지",
      en: "ubtrobot.com · Walker S2 product page",
    },
  },
  digit5: {
    src: `${dir}/digit5.jpg`,
    sourceUrl: "https://www.agilityrobotics.com/solutions/digit-5",
    credit: {
      ko: "agilityrobotics.com · Digit 5 제품 페이지",
      en: "agilityrobotics.com · Digit 5 product page",
    },
  },
  stretch: {
    src: `${dir}/stretch.jpg`,
    sourceUrl:
      "https://bostondynamics.com/news/boston-dynamics-launches-next-generation-stretch-robot/",
    credit: {
      ko: "bostondynamics.com · Stretch Gen 2 발표 자료",
      en: "bostondynamics.com · Stretch Gen 2 announcement",
    },
  },
  yumi: {
    src: `${dir}/yumi.jpg`,
    sourceUrl:
      "https://www.abb.com/global/en/areas/robotics/products/robots/collaborative-robots/dual-arm-yumi",
    credit: {
      ko: "abb.com · YuMi IRB 14000 제품 페이지",
      en: "abb.com · YuMi IRB 14000 product page",
    },
  },
  go2: {
    src: `${dir}/go2.jpg`,
    sourceUrl: "https://shop.unitree.com/products/unitree-go2",
    credit: {
      ko: "shop.unitree.com · Go2 제품 이미지",
      en: "shop.unitree.com · Go2 product image",
    },
  },
  aibo: {
    src: `${dir}/aibo.jpg`,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:AIBO_Sony.jpg",
    credit: {
      ko: "Wikimedia Commons · Aniol, CC BY-SA 4.0",
      en: "Wikimedia Commons · Aniol, CC BY-SA 4.0",
    },
    author: "Aniol",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  lovot: {
    src: `${dir}/lovot.jpg`,
    sourceUrl: "https://lovot.life/",
    credit: { ko: "lovot.life · LOVOT 3.0", en: "lovot.life · LOVOT 3.0" },
  },
  loona: {
    src: `${dir}/loona.jpg`,
    sourceUrl: "https://us.keyirobot.com/pages/loonadetail",
    credit: {
      ko: "KEYi 공식 스토어 · Loona Petbot",
      en: "KEYi official store · Loona Petbot",
    },
  },
  spot: {
    src: `${dir}/spot.jpg`,
    sourceUrl: "https://bostondynamics.com/products/spot/",
    credit: {
      ko: "bostondynamics.com · Spot 제품 페이지",
      en: "bostondynamics.com · Spot product page",
    },
  },
  anymalx: {
    src: `${dir}/anymalx.jpg`,
    sourceUrl:
      "https://info.anybotics.com/hubfs/Technical%20Documents/ANYmalX_Brochure_web.pdf",
    credit: {
      ko: "anybotics.com · ANYmal X 브로슈어",
      en: "anybotics.com · ANYmal X brochure",
    },
  },
  b2: {
    src: `${dir}/b2.jpg`,
    sourceUrl: "https://shop.unitree.com/products/unitree-b2",
    credit: {
      ko: "shop.unitree.com · B2 제품 이미지",
      en: "shop.unitree.com · B2 product image",
    },
  },
  pepper: {
    src: `${dir}/pepper.jpg`,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:SoftBank_pepper.JPG",
    credit: {
      ko: "Wikimedia Commons · Tokumeigakarinoaoshima, CC0",
      en: "Wikimedia Commons · Tokumeigakarinoaoshima, CC0",
    },
    author: "Tokumeigakarinoaoshima",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  "xpeng-iron": {
    src: `${dir}/xpeng-iron.jpg`,
    sourceUrl: "https://www.xpeng.com/technology/ai_robot_iron",
    credit: {
      ko: "xpeng.com · XPENG IRON 공식 이미지",
      en: "xpeng.com · XPENG IRON official image",
    },
  },
  airzero: {
    src: `${dir}/airzero.jpg`,
    sourceUrl: "https://www.vstone.co.jp/products/vs_mpr_01/index.html",
    credit: {
      ko: "vstone.co.jp · AirZero (VS-MPR-01) 공식 제품 이미지",
      en: "vstone.co.jp · AirZero (VS-MPR-01) official product image",
    },
  },
  cinnamon2: {
    src: `${dir}/cinnamon2.jpg`,
    sourceUrl: "https://news.mynavi.jp/techplus/article/20261204-5471647/",
    credit: {
      ko: "TECH+ (마이나비) · 도넛츠 로보틱스 발표회 사진 (Racco/Yoshitomo-Obuchi)",
      en: "TECH+ (Mynavi) · Donut Robotics press event photo (Racco/Yoshitomo-Obuchi)",
    },
  },
  honghu: {
    src: `${dir}/honghu.jpg`,
    sourceUrl: "https://sichuan.scol.com.cn/ggxw/202612/83367326.html",
    credit: {
      ko: "사천온라인 · 창홍(장홍) 홀딩스 그룹 제공 사진",
      en: "Sichuan Online · photo provided by Changhong Holding Group",
    },
  },
  honghu2: {
    src: `${dir}/honghu2.jpg`,
    sourceUrl: "https://www.globaltimes.cn/page/202612/1375819.shtml",
    credit: {
      ko: "Global Times · 청두 휴머노이드로봇혁신센터 발표 자료 사진",
      en: "Global Times · photo from the Chengdu Humanoid Robot Innovation Center unveiling",
    },
  },
  "figurobot-nia": {
    src: `${dir}/figurobot-nia.jpg`,
    sourceUrl: "https://www.atpress.ne.jp/news/656107",
    credit: {
      ko: "FIGUROBOT · NIA 제품 발표 사진 (atpress 배포)",
      en: "FIGUROBOT · NIA product photo (atpress press release)",
    },
  },
  "ff-nova": {
    src: `${dir}/ff-nova.jpg`,
    sourceUrl: "https://shop.ff.com/products/ff-nova",
    credit: {
      ko: "shop.ff.com · FF Nova 공식 제품 이미지",
      en: "shop.ff.com · FF Nova official product image",
    },
  },
  "ff-nova-mini": {
    src: `${dir}/ff-nova-mini.jpg`,
    sourceUrl: "https://shop.ff.com/products/ff-nova-mini",
    credit: {
      ko: "shop.ff.com · FF Nova Mini 공식 제품 이미지",
      en: "shop.ff.com · FF Nova Mini official product image",
    },
  },
  "allex-02": {
    src: `${dir}/allex-02.jpg`,
    sourceUrl: "https://www.etoday.co.kr/news/view/2660298",
    credit: {
      ko: "위로보틱스 제공 사진 (이투데이 2026-12-14)",
      en: "Photo provided by WIRobotics (etoday, Dec 14 2026)",
    },
  },
  "uni-doggie": {
    src: `${dir}/uni-doggie.jpg`,
    sourceUrl: "https://unidoggie.com/",
    credit: {
      ko: "Star Plus Legend·Unitree 제품 사진 (The Gadgeteer 2026-11-09)",
      en: "Star Plus Legend/Unitree product photo (The Gadgeteer, Nov 9 2026)",
    },
  },
  "aidol-2-oem": {
    src: `${dir}/aidol-2-oem.jpg`,
    sourceUrl: "https://aidoltech.ru/oem",
    credit: {
      ko: "aidoltech.ru · AIDOL 2.0 OEM 공식 제품 이미지",
      en: "aidoltech.ru · AIDOL 2.0 OEM official product image",
    },
  },
  "wyndme-o1-pro": {
    src: `${dir}/wyndme-o1-pro.jpg`,
    sourceUrl: "https://prtimes.jp/main/html/rd/p/000000001.000196457.html",
    credit: {
      ko: "奎牛智能科技 · Wyndme O1 PRO 공식 제품 이미지 (PR TIMES 2026-12-17)",
      en: "Kuiniu Intelligent Technology · Wyndme O1 PRO official product image (PR TIMES, Dec 17 2026)",
    },
  },
  "zeroth-walle": {
    src: `${dir}/zeroth-walle.jpg`,
    sourceUrl: "https://www.geekpark.net/news/375754",
    credit: {
      ko: "元点机器人 · Zeroth WALL·E 공식 제품 이미지 (极客公园 2026-12-22)",
      en: "Zeroth · WALL·E official product image (Geekpark, Dec 22 2026)",
    },
  },
};

export function photoOf(id: string): PhotoCredit | null {
  return PHOTOS[id] ?? null;
}
