import type { CategoryId, Locale, Localized, PriceStatus } from "./types";
import { LOCALES } from "./types";
import ja from "./i18n/ja";
import zh from "./i18n/zh";
import es from "./i18n/es";
import fr from "./i18n/fr";
import de from "./i18n/de";
import pt from "./i18n/pt";
import hi from "./i18n/hi";
import vi from "./i18n/vi";
import th from "./i18n/th";
import id from "./i18n/id";

/* ─────────────────────────────────────────────────────────────
 * 카테고리·가격 상태·스펙 라벨 (12개국어)
 * 값 순서: ko, en, ja, zh, es, fr, de, pt, hi, vi, th, id
 * ───────────────────────────────────────────────────────────── */

type Row12 = readonly [string, string, string, string, string, string, string, string, string, string, string, string];

function zip(row: Row12): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((lang, i) => [lang, row[i]])) as Record<Locale, string>;
}

export const CATS: Record<CategoryId | "all", Record<Locale, string>> = {
  all: zip(["전체", "All", "すべて", "全部", "Todos", "Tous", "Alle", "Todos", "सभी", "Tất cả", "ทั้งหมด", "Semua"]),
  humanoid: zip(["휴머노이드", "Humanoid", "ヒューマノイド", "人形机器人", "Humanoide", "Humanoïde", "Humanoide", "Humanoide", "ह्यूमनॉइड", "Humanoid", "ฮิวแมนนอยด์", "Humanoid"]),
  home: zip(["가정용", "Home", "家庭用", "家用", "Hogar", "Maison", "Haushalt", "Residencial", "घरेलू", "Gia đình", "ใช้ในบ้าน", "Rumah tangga"]),
  industrial: zip(["산업용", "Industrial", "産業用", "工业", "Industrial", "Industriel", "Industrie", "Industrial", "औद्योगिक", "Công nghiệp", "อุตสาหกรรม", "Industri"]),
  companion: zip(["반려", "Companion", "コンパニオン", "陪伴", "Compañía", "Compagnon", "Begleiter", "Companhia", "साथी", "Bạn đồng hành", "เพื่อนคู่ใจ", "Pendamping"]),
  special: zip(["특수", "Special", "特殊", "特种", "Especial", "Spécial", "Spezial", "Especial", "विशेष", "Đặc biệt", "พิเศษ", "Khusus"]),
};

export const STATUS: Record<PriceStatus, Record<Locale, string>> = {
  official: zip(["공식 판매가", "Official price", "公式販売価格", "官方售价", "Precio oficial", "Prix officiel", "Offizieller Preis", "Preço oficial", "आधिकारिक मूल्य", "Giá chính thức", "ราคาขายอย่างเป็นทางการ", "Harga resmi"]),
  target: zip(["발표 목표가", "Target price", "発表目標価格", "公布目标价", "Precio objetivo", "Prix cible", "Zielpreis", "Preço-alvo", "लक्षित मूल्य", "Giá mục tiêu", "ราคาเป้าหมาย", "Harga target"]),
  quote: zip(["유통사 견적", "Distributor quote", "販売代理店見積", "经销商报价", "Presupuesto de distribuidor", "Devis distributeur", "Händlerangebot", "Cotação de distribuidor", "वितरक कोटेशन", "Báo giá nhà phân phối", "ใบเสนอราคาตัวแทนจำหน่าย", "Penawaran distributor"]),
  undisclosed: zip(["미공개 · B2B", "Undisclosed · B2B", "非公開・B2B", "未公开 · B2B", "No publicado · B2B", "Non communiqué · B2B", "Nicht veröffentlicht · B2B", "Não divulgado · B2B", "अप्रकाशित · B2B", "Không công bố · B2B", "ไม่เปิดเผย · B2B", "Tidak diumumkan · B2B"]),
  discontinued: zip(["판매 종료", "Discontinued", "販売終了", "已停售", "Descatalogado", "Fin de commercialisation", "Nicht mehr erhältlich", "Descontinuado", "बिक्री बंद", "Ngừng bán", "เลิกจำหน่าย", "Dihentikan"]),
};

const KEYROWS: Record<string, Row12> = {
  height: ["키", "Height", "身長", "身高", "Altura", "Taille", "Größe", "Altura", "ऊंचाई", "Chiều cao", "ส่วนสูง", "Tinggi"],
  weight: ["무게", "Weight", "重量", "重量", "Peso", "Poids", "Gewicht", "Peso", "वजन", "Cân nặng", "น้ำหนัก", "Berat"],
  dof: ["관절", "Degrees of freedom", "自由度", "自由度", "Grados de libertad", "Degrés de liberté", "Freiheitsgrade", "Graus de liberdade", "स्वतंत्रता की डिग्री", "Bậc tự do", "องศาอิสระ", "Derajat kebebasan"],
  payload: ["적재 하중", "Payload", "可搬重量", "负载", "Carga útil", "Charge utile", "Nutzlast", "Carga útil", "पेलोड", "Tải trọng", "น้ำหนักบรรทุก", "Beban angkut"],
  battery: ["배터리", "Battery", "バッテリー", "电池", "Batería", "Batterie", "Akku", "Bateria", "बैटरी", "Pin", "แบตเตอรี่", "Baterai"],
  runtime: ["사용 시간", "Runtime", "稼働時間", "续航时间", "Autonomía", "Autonomie", "Laufzeit", "Autonomia", "चलने का समय", "Thời gian hoạt động", "ระยะเวลาทำงาน", "Daya tahan"],
  charge: ["충전", "Charging", "充電", "充电", "Carga", "Recharge", "Laden", "Carregamento", "चार्जिंग", "Sạc", "การชาร์จ", "Pengisian"],
  reach: ["리치", "Reach", "リーチ", "工作半径", "Alcance", "Portée", "Reichweite", "Alcance", "पहुंच", "Tầm với", "ระยะเข้าถึง", "Jangkauan"],
  ip: ["방수·방진", "Ingress protection", "防塵・防水", "防护等级", "Protección IP", "Indice de protection", "Schutzart", "Proteção IP", "वॉटर·डस्ट प्रोटेक्शन", "Chống nước·bụi", "กันน้ำ·กันฝุ่น", "Tahan air·debu"],
  temp: ["작동 온도", "Operating temp.", "動作温度", "工作温度", "Temperatura de trabajo", "Température de service", "Betriebstemperatur", "Temperatura de operação", "कार्य तापमान", "Nhiệt độ hoạt động", "อุณหภูมิใช้งาน", "Suhu operasi"],
  sensor: ["센서", "Sensors", "センサー", "传感器", "Sensores", "Capteurs", "Sensoren", "Sensores", "सेंसर", "Cảm biến", "เซ็นเซอร์", "Sensor"],
  speed: ["속도", "Speed", "速度", "速度", "Velocidad", "Vitesse", "Geschwindigkeit", "Velocidade", "गति", "Tốc độ", "ความเร็ว", "Kecepatan"],
  size: ["크기", "Size", "サイズ", "尺寸", "Tamaño", "Dimensions", "Größe", "Tamanho", "आकार", "Kích thước", "ขนาด", "Ukuran"],
  display: ["화면", "Display", "ディスプレイ", "屏幕", "Pantalla", "Écran", "Display", "Tela", "डिस्प्ले", "Màn hình", "หน้าจอ", "Layar"],
  camera: ["카메라", "Cameras", "カメラ", "摄像头", "Cámaras", "Caméras", "Kameras", "Câmeras", "कैमरा", "Camera", "กล้อง", "Kamera"],
  suction: ["흡입력", "Suction", "吸引力", "吸力", "Succión", "Aspiration", "Saugkraft", "Sucção", "सक्शन", "Lực hút", "แรงดูด", "Daya hisap"],
  arm: ["로봇팔", "Robotic arm", "ロボットアーム", "机械臂", "Brazo robótico", "Bras robotisé", "Roboterarm", "Braço robótico", "रोबोटिक आर्म", "Tay robot", "แขนกล", "Lengan robot"],
  dock: ["도크", "Dock", "ドック", "基站", "Base de carga", "Station", "Station", "Base", "डॉक", "Đế sạc", "แท่นชาร์จ", "Dok"],
  nav: ["주행", "Navigation", "走行", "导航", "Navegación", "Navigation", "Navigation", "Navegação", "नेविगेशन", "Dẫn đường", "การนำทาง", "Navigasi"],
  mop: ["물걸레", "Mopping", "水拭き", "拖地", "Fregado", "Serpillière", "Wischen", "Passar pano", "पोछा", "Lau nhà", "ถูพื้น", "Pel"],
  bag: ["먼지봉투", "Dust bag", "ゴミ袋", "尘袋", "Bolsa de polvo", "Sac à poussière", "Staubbeutel", "Saco de pó", "डस्ट बैग", "Túi bụi", "ถุงเก็บฝุ่น", "Kantong debu"],
  hands: ["손", "Hands", "ハンド", "手部", "Manos", "Mains", "Hände", "Mãos", "हाथ", "Bàn tay", "มือ", "Tangan"],
  hand: ["손", "Hand", "ハンド", "手部", "Mano", "Main", "Hand", "Mão", "हाथ", "Bàn tay", "มือ", "Tangan"],
  ai: ["AI", "AI", "AI", "AI", "IA", "IA", "KI", "IA", "AI", "AI", "AI", "AI"],
  lift: ["리프트", "Lift", "リフト", "举升", "Elevación", "Levage", "Hublast", "Elevação", "लिफ्ट", "Nâng", "ยก", "Angkat"],
  carry: ["운반", "Carry", "運搬", "搬运", "Transporte", "Transport", "Transport", "Transporte", "ढुलाई", "Vận chuyển", "ขนย้าย", "Angkut"],
  torque: ["토크", "Torque", "トルク", "扭矩", "Par", "Couple", "Drehmoment", "Torque", "टॉर्क", "Mô-men xoắn", "แรงบิด", "Torsi"],
  warranty: ["보증", "Warranty", "保証", "保修", "Garantía", "Garantie", "Garantie", "Garantia", "वारंटी", "Bảo hành", "การรับประกัน", "Garansi"],
  rate: ["처리 속도", "Throughput", "処理速度", "处理速度", "Rendimiento", "Débit", "Durchsatz", "Taxa de processamento", "प्रोसेसिंग दर", "Tốc độ xử lý", "อัตราการประมวลผล", "Laju proses"],
  vision: ["비전", "Vision", "ビジョン", "视觉", "Visión", "Vision", "Vision", "Visão", "विज़न", "Thị giác", "วิชัน", "Visi"],
  compute: ["컴퓨팅", "Compute", "演算", "算力", "Cómputo", "Calcul", "Rechenleistung", "Processamento", "कंप्यूट", "Tính toán", "ประมวลผล", "Komputasi"],
  release: ["출시", "Release", "発売", "上市", "Lanzamiento", "Sortie", "Marktstart", "Lançamento", "रिलीज़", "Ra mắt", "วางจำหน่าย", "Rilis"],
  stair: ["계단", "Stairs", "階段", "楼梯", "Escaleras", "Escaliers", "Treppen", "Escadas", "सीढ़ियां", "Cầu thang", "บันได", "Tangga"],
  terrain: ["지형", "Terrain", "走破地形", "地形", "Terreno", "Terrain", "Gelände", "Terreno", "इलाका", "Địa hình", "ภูมิประเทศ", "Medan"],
  lidar: ["라이다", "LiDAR", "LiDAR", "激光雷达", "LiDAR", "LiDAR", "LiDAR", "LiDAR", "LiDAR", "LiDAR", "LiDAR", "LiDAR"],
  eyes: ["눈", "Eyes", "目", "眼睛", "Ojos", "Yeux", "Augen", "Olhos", "आंखें", "Mắt", "ดวงตา", "Mata"],
  net: ["통신", "Network", "通信", "通信", "Conectividad", "Connectivité", "Konnektivität", "Conectividade", "नेटवर्क", "Kết nối", "การเชื่อมต่อ", "Jaringan"],
  plan: ["요금제", "Plan", "料金プラン", "订阅方案", "Suscripción", "Abonnement", "Abo", "Plano", "प्लान", "Gói dịch vụ", "แพ็กเกจ", "Paket"],
  coding: ["코딩", "Coding", "コーディング", "编程", "Programación", "Codage", "Programmierung", "Programação", "कोडिंग", "Lập trình", "การเขียนโค้ด", "Pemrograman"],
  os: ["OS", "OS", "OS", "系统", "SO", "OS", "OS", "SO", "OS", "HĐH", "ระบบปฏิบัติการ", "OS"],
  move: ["이동 방식", "Movement", "移動方式", "移动方式", "Movimiento", "Déplacement", "Fortbewegung", "Movimento", "चलने का तरीका", "Cách di chuyển", "รูปแบบการเคลื่อนที่", "Cara bergerak"],
  repeat: ["반복정밀도", "Repeatability", "繰り返し精度", "重复精度", "Repetibilidad", "Répétabilité", "Wiederholgenauigkeit", "Repetibilidade", "दोहराव सटीकता", "Độ lặp chính xác", "ความแม่นยำซ้ำ", "Akurasi ulang"],
  safety: ["안전", "Safety", "安全", "安全", "Seguridad", "Sécurité", "Sicherheit", "Segurança", "सुरक्षा", "An toàn", "ความปลอดภัย", "Keselamatan"],
  cert: ["인증", "Certification", "認証", "认证", "Certificación", "Certification", "Zertifizierung", "Certificação", "प्रमाणन", "Chứng nhận", "การรับรอง", "Sertifikasi"],
  range: ["주행 거리", "Range", "走行距離", "续航里程", "Autonomía", "Autonomie", "Reichweite", "Autonomia", "रेंज", "Quãng đường", "ระยะทาง", "Jarak tempuh"],
  status: ["현재 상태", "Status", "現在の状況", "当前状态", "Estado actual", "État actuel", "Aktueller Status", "Status atual", "वर्तमान स्थिति", "Tình trạng hiện tại", "สถานะปัจจุบัน", "Status saat ini"],
  modes: ["조작 모드", "Modes", "操作モード", "操作模式", "Modos", "Modes", "Modi", "Modos", "मोड", "Chế độ", "โหมด", "Mode"],
};

export const KEYLABEL: Record<string, [string, string]> = Object.fromEntries(
  Object.entries(KEYROWS).map(([key, row]) => [key, [row[0], row[1]]]),
);

const KEYLABEL_ALL: Record<string, Record<Locale, string>> = Object.fromEntries(
  Object.entries(KEYROWS).map(([key, row]) => [key, zip(row)]),
);

export function keyLabel(key: string, lang: Locale): string {
  const row = KEYLABEL_ALL[key];
  return row ? row[lang] : key;
}

/* ─────────────────────────────────────────────────────────────
 * 화면 문구 (12개국어)
 * ───────────────────────────────────────────────────────────── */

export type Dict = {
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
  favLead: string;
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
  newsTranslate: string;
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
  showing: string;
  langLabel: string;
  supporterBadge: string;
  reportLocked: string;
  trend1T: string;
  trend1B: string;
  trend2T: string;
  trend2B: string;
  trend3T: string;
  trend3B: string;
  trend4T: string;
  trend4B: string;
  purposeHome: string;
  purposeStore: string;
  purposeFactory: string;
  purposeResearch: string;
  budgetUpTo2k: string;
  budget2kTo20k: string;
  budgetOver20k: string;
  budgetQuote: string;
  reasonFit: string;
  whyBudget2k: string;
  whyBudget20k: string;
  whyBudgetHigh: string;
  whyBudgetQuote: string;
  whyBudgetOther: string;
  whyOfficial: string;
  whyQuote: string;
  whyUndisclosed: string;
  whyTarget: string;
  whyDiscontinued: string;
  chkHome1: string;
  chkHome2: string;
  chkHome3: string;
  chkHome4: string;
  chkHome5: string;
  chkStore1: string;
  chkStore2: string;
  chkStore3: string;
  chkStore4: string;
  chkStore5: string;
  chkFactory1: string;
  chkFactory2: string;
  chkFactory3: string;
  chkFactory4: string;
  chkFactory5: string;
  chkResearch1: string;
  chkResearch2: string;
  chkResearch3: string;
  chkResearch4: string;
  chkResearch5: string;
  noteBudget2k: string;
  noteBudget20k: string;
  noteBudgetHigh: string;
  noteBudgetQuote: string;
  piStoreKicker: string;
  piStoreTitle: string;
  piStoreLead: string;
  piBrowserOnly: string;
  piBrowserShort: string;
  piSdkError: string;
  piSupporterTitle: string;
  piSupporterDesc: string;
  piReportTitleShort: string;
  piReportDesc: string;
  piPremiumTitle: string;
  piPremiumDesc: string;
  piOwned: string;
  piBuyWith: string;
  piDonateAgain: string;
  piOpenReport: string;
  piPreview: string;
  piThanks: string;
  piPremiumBadge: string;
  piPayPending: string;
  piPayDone: string;
  piPayCancelled: string;
  piPayFailed: string;
  piPayAuthNeeded: string;
  piPayUnavailable: string;
  piStoreNote: string;
  piReportKicker: string;
  piReportHeading: string;
  piReportLead: string;
  piBudgetStep: string;
  piPurposeStep: string;
  piTop3: string;
  piChecklistTitle: string;
  piPreviewBadge: string;
  piLockedNote: string;
  piReportNote: string;
  piReportPdf: string;
  piReportPdfBusy: string;
  piReportPdfFail: string;
  piMatchScore: string;
  piCmpPremiumHint: string;
  piCmpPremiumOn: string;
  piCmpLimitPremium: string;
  piCmpPremiumCta: string;
  piCmpSwipe: string;
  piFavLimit: string;
  introSkip: string;
};

const ko: Dict = {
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
  favLead: "⋆ 버튼으로 담은 로봇입니다. 비교함에 담아 스펙을 나란히 볼 수도 있어요.",
  newsTab: "뉴스",
  newsTitle: "글로벌 로봇 뉴스",
  newsLead: "선택한 언어로 전하는 로봇 뉴스를 1시간마다 자동으로 모아 옵니다.",
  newsLive: "실시간 글로벌 뉴스",
  newsLiveNote: "선택한 언어권 뉴스 자동 수집 · 1시간 캐시",
  newsRefresh: "새로고침",
  newsLoading: "뉴스를 불러오는 중…",
  newsError: "뉴스를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  newsRetry: "다시 시도",
  newsOpen: "원문 보기",
  newsTranslate: "번역 보기",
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
  favEmptyP: "마음에 드는 로봇의 ☆ 버튼을 누르면 여기에 모여요. 나중에 다시 비교할 때 꺼내 보세요.",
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
  roiNote: "입력값으로만 계산한 가정입니다. 세금·감가상각·보험·교육비는 넣지 않았으니 실제 견적과 함께 보세요.",
  affTitle: "가격 확인 · 구매",
  affCoupang: "쿠팡에서 검색·가격 보기",
  affAmazon: "Amazon 검색·가격 보기",
  affNote:
    "제휴 링크입니다. 이 링크로 사면 앱이 수수료를 받을 수 있고, 사는 가격은 달라지지 않습니다. 새 창에서 판매처 검색 결과가 열립니다.",
  affNotePlain: "제조사 공식가와 판매처 가격은 다를 수 있어요. 새 창에서 판매처 검색 결과가 열립니다.",
  lOfficial: "지금 살 수 있는 제조사 공식 가격이에요.",
  lTarget: "판매가가 아니라 회사가 말한 목표가예요.",
  lQuote: "제조사 가격은 비공개, 공식 유통사 견적이에요.",
  lUndisclosed: "가격을 공개하지 않고 견적으로만 판매해요.",
  lDiscontinued: "신품 판매가 끝난 제품이에요.",
  videoTitle: "공식 시연 영상",
  videoBy: "공식 채널",
  watchOnYoutube: "유튜브에서 보기",
  videoVerified: "제조사 공식 채널 영상 · 2026-12-07 확인",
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
  showing: "{shown}종 표시 · 검색 {total}종",
  langLabel: "언어",
  supporterBadge: "후원자",
  reportLocked: "추천 근거 2건은 결제 후 표시됩니다.",
  trend1T: "휴머노이드, 이제 '팔리는' 단계",
  trend1B:
    "Atlas는 2026년 물량이 전량 배정됐고, 테슬라 Optimus는 프리몬트에서 초기 양산을 시작했어요. Figure 03은 가정용을 전면에 내세웠습니다. 아직 일반 소비자가 사는 단계는 아니지만, 기업 도입은 이미 계약으로 움직입니다.",
  trend2T: "가정용은 두 갈래로 갈라진다",
  trend2B:
    "보급형 로봇청소기부터 팔 달린 Saros Z70($1,099.99), 그리고 $20,000짜리 가정용 휴머노이드 NEO까지. '청소 도구'와 '가사 로봇' 사이의 가격 간격이 2026년의 특징입니다.",
  trend3T: "가격을 공개하는 곳과 아닌 곳",
  trend3B:
    "Unitree·1X·Roborock은 공식 스토어에 가격을 씁니다. 반면 Atlas·Figure 03·Spot·ANYmal X와 산업용 로봇은 견적 판매입니다. 견적 제품에 숫자를 붙이면 그 순간 가짜 정보가 됩니다.",
  trend4T: "로봇견은 산업 장비가 됐다",
  trend4B:
    "Spot은 견적 판매, ANYmal X는 폭발위험 Zone 1 인증을 받고 석유·화학 현장에 들어갔어요. Unitree B2는 40 kg을 지고 4~6시간 걷습니다. 가격보다 '어디에 투입되는가'가 중요한 단계입니다.",
  purposeHome: "가정용",
  purposeStore: "매장",
  purposeFactory: "공장",
  purposeResearch: "연구",
  budgetUpTo2k: "$2,000 이하",
  budget2kTo20k: "$2,000 ~ $20,000",
  budgetOver20k: "$20,000 이상",
  budgetQuote: "견적 · B2B",
  reasonFit: "{tag} · {purpose} 용도에 맞는 구성입니다.",
  whyBudget2k: "공식 판매가가 $2,000 이내라 예산 안에서 바로 검토할 수 있습니다.",
  whyBudget20k: "공식·견적 기준 금액이 $20,000 이내입니다.",
  whyBudgetHigh: "고예산 구간($20,000 이상)에 맞는 상위 기종입니다.",
  whyBudgetQuote: "가격이 공개되지 않아 견적·B2B 절차로 도입하는 모델입니다.",
  whyBudgetOther: "예산 조건과 정확히 맞지는 않아 대안으로 함께 비교할 만합니다.",
  whyOfficial: "제조사 공식 판매가가 공개되어 있어 지금 구매 절차를 밟을 수 있습니다.",
  whyQuote: "유통사 견적이 확인된 모델이라 도입 견적을 요청할 수 있습니다.",
  whyUndisclosed: "가격은 비공개이고 견적으로만 판매합니다. 도입 상담이 먼저입니다.",
  whyTarget: "판매가가 아니라 회사가 밝힌 목표가 기준입니다.",
  whyDiscontinued: "판매가 종료된 모델이라 신품 구매는 어렵습니다.",
  chkHome1: "설치할 공간과 바닥 재질(문턱·카펫·계단)을 확인했나요?",
  chkHome2: "충전 도크 위치와 가까운 콘센트가 있나요?",
  chkHome3: "앱 구독료·소모품 등 반복 비용을 확인했나요?",
  chkHome4: "국내 A/S와 보증 기간(수리 가능 여부)을 확인했나요?",
  chkHome5: "카메라·음성 데이터 처리 방식과 개인정보 설정을 확인했나요?",
  chkStore1: "매장 동선과 혼잡 시간대에 시연 테스트를 해 봤나요?",
  chkStore2: "고객 응대 시나리오(인사·안내·호출)를 정했나요?",
  chkStore3: "월 유지보수·구독 비용과 계약 기간을 확인했나요?",
  chkStore4: "전기·네트워크·충전 공간을 확보했나요?",
  chkStore5: "직원 교육과 비상 정지 절차를 마련했나요?",
  chkFactory1: "안전 인증(ISO 10218·ATEX 등)과 위험성 평가를 확인했나요?",
  chkFactory2: "적재 하중·작업 반경이 라인과 맞나요?",
  chkFactory3: "PLC·MES 연동 인터페이스가 제공되나요?",
  chkFactory4: "사이클 타임·가동률을 시뮬레이션해 봤나요?",
  chkFactory5: "견적에 교육·예비 부품·SLA가 포함되나요?",
  chkResearch1: "ROS·SDK·API 접근 범위와 라이선스를 확인했나요?",
  chkResearch2: "연구에 필요한 센서·데이터 수집 스펙이 충분한가요?",
  chkResearch3: "실험실 안전과 비상 정지 방식을 확인했나요?",
  chkResearch4: "장기 유지보수와 부품 수급 계획이 있나요?",
  chkResearch5: "공식 스펙 문서를 인용·재현할 수 있나요?",
  noteBudget2k: "예산 상한 $2,000 기준으로 공식 판매가가 확인된 모델을 우선 배치했습니다.",
  noteBudget20k: "$20,000 이내 모델을 우선 배치하고, 가격 미공개 모델은 후순위로 두었습니다.",
  noteBudgetHigh: "$20,000 이상 상위 기종과 견적 판매 모델을 중심으로 배치했습니다.",
  noteBudgetQuote: "견적·B2B 판매 모델을 우선 배치했습니다. 실제 금액은 견적서로 확인해야 합니다.",
  piStoreKicker: "Global Robot Pi 스토어",
  piStoreTitle: "Pi로 후원하고, 더 깊이 비교하세요",
  piStoreLead:
    "결제는 Pi Browser의 Pi 지갑에서 이뤄집니다. 금액은 서버가 Pi 결제 내역으로 다시 확인한 뒤 권한을 엽니다.",
  piBrowserOnly: "결제는 Pi Browser에서만 가능합니다. 지금은 리포트 미리보기를 볼 수 있어요.",
  piBrowserShort: "Pi Browser에서 결제 가능",
  piSdkError: "Pi SDK를 불러오지 못했습니다. Pi Browser에서 다시 열어 주세요.",
  piSupporterTitle: "개발자 후원하기",
  piSupporterDesc: "1 Pi로 Global Robot Hub를 후원합니다. 후원자 배지와 감사 메시지가 표시됩니다.",
  piReportTitleShort: "AI 맞춤 로봇 추천 리포트",
  piReportDesc:
    "0.5 Pi로 예산·용도(가정용/매장/공장/연구)에 맞는 TOP 3 추천과 도입 체크리스트를 엽니다.",
  piPremiumTitle: "프리미엄 패스",
  piPremiumDesc:
    "2 Pi로 비교 4종 동시 비교 · 무제한 찜 · 프리미엄 배지 · 맞춤 리포트까지 모두 엽니다.",
  piOwned: "보유 중",
  piBuyWith: "{amount} π로 받기",
  piDonateAgain: "다시 후원하기 ({amount} π)",
  piOpenReport: "맞춤 리포트 보기",
  piPreview: "미리보기",
  piThanks: "후원해 주셔서 감사합니다. 후원자 배지가 표시됩니다.",
  piPremiumBadge: "프리미엄",
  piPayPending: "Pi 지갑에서 결제를 확인하는 중…",
  piPayDone: "결제 완료 · 권한이 열렸습니다.",
  piPayCancelled: "결제를 취소했습니다.",
  piPayFailed: "결제를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  piPayAuthNeeded: "Pi 결제 권한 승인이 필요합니다. 다시 눌러 Pi 로그인 창에서 허용해 주세요.",
  piPayUnavailable: "Pi 결제 서버 설정이 아직 완료되지 않았습니다. 관리자에게 알려 주세요.",
  piStoreNote:
    "권한은 결제한 브라우저에 180일간 저장됩니다. 서버는 Pi에서 결제 금액·상품을 다시 조회해 검증하며, 클라이언트가 보낸 금액은 쓰지 않습니다.",
  piReportKicker: "맞춤 로봇 추천 리포트",
  piReportHeading: "예산과 용도를 고르면 TOP 3를 골라 드립니다",
  piReportLead:
    "2026-12-10 기준 공식 페이지로 확인한 26종 데이터에서 용도 적합도와 예산을 기준으로 계산합니다. 확인되지 않은 가격은 만들지 않습니다.",
  piBudgetStep: "예산",
  piPurposeStep: "용도",
  piTop3: "추천 TOP 3",
  piChecklistTitle: "도입 체크리스트",
  piPreviewBadge: "미리보기",
  piLockedNote: "미리보기입니다. 결제하면 추천 근거 전체와 도입 체크리스트가 열립니다.",
  piReportNote:
    "가격은 확인일(2026-12-04 · 신규 6종은 2026-12-07~10) 기준이며 판매처·환율·프로모션에 따라 달라집니다. 구매 전 제조사 공식 페이지에서 다시 확인하세요.",
  piReportPdf: "PDF로 저장",
  piReportPdfBusy: "PDF 만드는 중…",
  piReportPdfFail: "PDF를 저장하지 못했습니다. 다시 시도해 주세요.",
  piMatchScore: "적합도",
  piCmpPremiumHint: "프리미엄 패스로 최대 4종까지 동시 비교할 수 있어요.",
  piCmpPremiumOn: "프리미엄 패스 사용 중 · 최대 4종 비교",
  piCmpLimitPremium: "비교는 4종까지 담을 수 있어요.",
  piCmpPremiumCta: "프리미엄 패스 보기",
  piCmpSwipe: "← 옆으로 밀어 전체 비교 →",
  piFavLimit: "찜은 무료로 5개까지 저장할 수 있어요. 프리미엄 패스로 무제한이 됩니다.",
  introSkip: "건너뛰기",
};

const en: Dict = {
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
  favLead: "Robots you starred. Add two of them to compare side by side.",
  newsTab: "News",
  newsTitle: "Global robot news",
  newsLead: "Robot stories in the language you picked, collected automatically every hour.",
  newsLive: "Live global feed",
  newsLiveNote: "Collected in your selected language · 1-hour cache",
  newsRefresh: "Refresh",
  newsLoading: "Loading news…",
  newsError: "Couldn't load the news. Please try again in a moment.",
  newsRetry: "Try again",
  newsOpen: "Read original",
  newsTranslate: "Show translation",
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
  showing: "{shown} of {total} robots",
  langLabel: "Language",
  supporterBadge: "Supporter",
  reportLocked: "2 more reasons unlock after payment.",
  trend1T: "Humanoids are moving to real deployments",
  trend1B:
    "All 2026 Atlas units are committed, Tesla has started early Optimus production at Fremont, and Figure 03 targets the home. Not yet consumer retail — but enterprise contracts are real.",
  trend2T: "Home splits in two",
  trend2B:
    "From robot vacuums with arms like the Saros Z70 ($1,099.99) to the $20,000 NEO home humanoid. The price gap between 'cleaning tool' and 'chore robot' defines 2026.",
  trend3T: "Who publishes a price, and who doesn't",
  trend3B:
    "Unitree, 1X and Roborock post prices. Atlas, Figure 03, Spot, ANYmal X and most industrial robots are quote-only. Putting a number on a quote-only robot turns it into fake data.",
  trend4T: "Robot dogs became industrial equipment",
  trend4B:
    "Spot is quote-only, ANYmal X is certified for ATEX Zone 1 and deployed in oil and chemical sites, and Unitree B2 walks 4–6 hours with 40 kg. What matters now is where they work, not the sticker.",
  purposeHome: "Home",
  purposeStore: "Store",
  purposeFactory: "Factory",
  purposeResearch: "Research",
  budgetUpTo2k: "Up to $2,000",
  budget2kTo20k: "$2,000–$20,000",
  budgetOver20k: "$20,000+",
  budgetQuote: "Quote · B2B",
  reasonFit: "{tag} · a fit for {purpose} use.",
  whyBudget2k: "Official price is within $2,000, so it fits the budget as-is.",
  whyBudget20k: "Listed or quoted amount is within $20,000.",
  whyBudgetHigh: "A higher-end model that fits the $20,000+ bracket.",
  whyBudgetQuote: "Price is not published; it is procured through a quote or B2B process.",
  whyBudgetOther: "Not an exact budget match, but worth comparing as an alternative.",
  whyOfficial: "The maker publishes an official price, so you can start a purchase now.",
  whyQuote: "A distributor quote is on record, so you can request a procurement quote.",
  whyUndisclosed: "Price is undisclosed and sold by quote; a consultation comes first.",
  whyTarget: "This is the company's stated target price, not a sale price.",
  whyDiscontinued: "Discontinued, so new units are hard to buy.",
  chkHome1: "Have you checked the floor, thresholds, carpets and stairs where it will run?",
  chkHome2: "Is there a spot for the charging dock near a power outlet?",
  chkHome3: "Did you check recurring costs such as app subscriptions and consumables?",
  chkHome4: "Did you confirm local repair service and the warranty period?",
  chkHome5: "Did you review how camera and voice data are handled and what privacy settings exist?",
  chkStore1: "Have you tested it in the store's layout during busy hours?",
  chkStore2: "Have you defined the customer-facing script (greeting, guidance, escalation)?",
  chkStore3: "Did you check monthly maintenance/subscription costs and contract length?",
  chkStore4: "Is power, network and charging space secured?",
  chkStore5: "Are staff training and an emergency-stop procedure in place?",
  chkFactory1: "Did you check safety certifications (ISO 10218, ATEX, etc.) and risk assessment?",
  chkFactory2: "Do payload and reach match the production line?",
  chkFactory3: "Is a PLC/MES integration interface provided?",
  chkFactory4: "Have you simulated cycle time and uptime?",
  chkFactory5: "Does the quote include training, spare parts and an SLA?",
  chkResearch1: "Did you check ROS/SDK/API access and licensing?",
  chkResearch2: "Are the sensor and data-collection specs sufficient for your research?",
  chkResearch3: "Have you reviewed lab safety and emergency-stop behavior?",
  chkResearch4: "Is there a plan for long-term maintenance and spare parts?",
  chkResearch5: "Can the official spec sheet be cited and reproduced?",
  noteBudget2k: "Ranked with priority on models with an official price at or under $2,000.",
  noteBudget20k: "Models under $20,000 were ranked first; undisclosed-price models come later.",
  noteBudgetHigh: "Focused on $20,000+ models and quote-only enterprise robots.",
  noteBudgetQuote: "Prioritised quote-only and B2B models; actual amounts need a written quote.",
  piStoreKicker: "Global Robot Pi Store",
  piStoreTitle: "Support with Pi, compare deeper",
  piStoreLead:
    "Payments run in the Pi Wallet inside Pi Browser. The server re-checks each payment with Pi before unlocking anything.",
  piBrowserOnly: "Payment works only in Pi Browser. You can preview the report here.",
  piBrowserShort: "Pay in Pi Browser",
  piSdkError: "The Pi SDK did not load. Please reopen in Pi Browser.",
  piSupporterTitle: "Support the developer",
  piSupporterDesc:
    "Support Global Robot Hub with 1 Pi and get a supporter badge and thank-you message.",
  piReportTitleShort: "AI robot recommendation report",
  piReportDesc:
    "For 0.5 Pi, open a TOP 3 recommendation and adoption checklist tailored to your budget and use case.",
  piPremiumTitle: "Premium pass",
  piPremiumDesc:
    "For 2 Pi: compare up to 4 robots, unlimited saves, a premium badge and the full report.",
  piOwned: "Owned",
  piBuyWith: "Get for {amount} π",
  piDonateAgain: "Donate again ({amount} π)",
  piOpenReport: "Open my report",
  piPreview: "Preview",
  piThanks: "Thank you for your support. Your supporter badge is now shown.",
  piPremiumBadge: "Premium",
  piPayPending: "Confirming the payment in your Pi Wallet…",
  piPayDone: "Payment complete — your access is unlocked.",
  piPayCancelled: "Payment cancelled.",
  piPayFailed: "The payment did not complete. Please try again in a moment.",
  piPayAuthNeeded: "Pi payment permission is needed. Tap again and allow the Pi sign-in prompt.",
  piPayUnavailable: "Pi payment isn't configured on the server yet. Please tell the operator.",
  piStoreNote:
    "Access is stored in the purchasing browser for 180 days. The server re-reads amount and product from Pi; client-supplied amounts are never trusted.",
  piReportKicker: "Robot recommendation report",
  piReportHeading: "Pick a budget and use case — we rank the top 3",
  piReportLead:
    "Computed from 26 robots checked against official pages as of Dec 10, 2026, scored by use-case fit and budget. No unverified prices are invented.",
  piBudgetStep: "Budget",
  piPurposeStep: "Use case",
  piTop3: "Top 3 picks",
  piChecklistTitle: "Adoption checklist",
  piPreviewBadge: "Preview",
  piLockedNote: "This is a preview. Payment unlocks the full reasoning and the adoption checklist.",
  piReportNote:
    "Prices are as of Dec 4, 2026 (the six newer robots, Dec 7–10) and change with sellers, currency and promotions. Re-check on the maker's official page before buying.",
  piReportPdf: "Save as PDF",
  piReportPdfBusy: "Making PDF…",
  piReportPdfFail: "Couldn't save the PDF. Please try again.",
  piMatchScore: "Match",
  piCmpPremiumHint: "With the premium pass you can compare up to 4 robots at once.",
  piCmpPremiumOn: "Premium pass active · up to 4 robots",
  piCmpLimitPremium: "You can compare up to 4 robots.",
  piCmpPremiumCta: "See premium pass",
  piCmpSwipe: "← swipe to see all →",
  piFavLimit: "Free saves are limited to 5. The premium pass makes them unlimited.",
  introSkip: "Skip",
};

export const DICTS: Record<Locale, Dict> = {
  ko,
  en,
  ja,
  zh,
  es,
  fr,
  de,
  pt,
  hi,
  vi,
  th,
  id,
};

export function t(lang: Locale): Dict {
  return DICTS[lang] ?? ko;
}

export function tx(value: string | Localized | null | undefined, lang: Locale): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] || value.en || value.ko || "";
}
