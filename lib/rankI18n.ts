import type { Locale, Localized } from "./types";
import { LOCALES } from "./types";

/**
 * 등급·출석·퀴즈·설계실·푸터 문구 (12개국어).
 * 값 순서: ko, en, ja, zh, es, fr, de, pt, hi, vi, th, id
 */
type Row12 = readonly [string, string, string, string, string, string, string, string, string, string, string, string];

function zip(row: Row12): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((lang, i) => [lang, row[i]])) as Record<Locale, string>;
}

/** 등급 이름 — 배지 이미지의 한국어 라벨을 대신하는 12개국어 표기 */
export const RANK_NAMES: Record<string, Record<Locale, string>> = {
  lv6: zip(["스파크 루키", "Spark Rookie", "スパークルーキー", "火花新秀", "Novato Chispa", "Recrue Étincelle", "Funken-Neuling", "Novato Faísca", "स्पार्क रूकी", "Tân binh Tia lửa", "สปาร์ค รุกกี้", "Spark Rookie"]),
  lv5: zip(["메카 엔지니어", "Mecha Engineer", "メカエンジニア", "机甲工程师", "Ingeniero Mecha", "Ingénieur Méca", "Mecha-Ingenieur", "Engenheiro Mecha", "मेका इंजीनियर", "Kỹ sư Mecha", "เมกะเอนจินเนียร์", "Insinyur Mecha"]),
  lv4: zip(["사이버 파일럿", "Cyber Pilot", "サイバーパイロット", "赛博驾驶员", "Piloto Ciber", "Pilote Cyber", "Cyber-Pilot", "Piloto Ciber", "साइबर पायलट", "Phi công Cyber", "ไซเบอร์ไพลอต", "Pilot Cyber"]),
  lv3: zip(["테크 캡틴", "Tech Captain", "テックキャプテン", "科技舰长", "Capitán Tech", "Capitaine Tech", "Tech-Kapitän", "Capitão Tech", "टेक कैप्टन", "Thuyền trưởng Tech", "เทคกัปตัน", "Kapten Tech"]),
  lv2: zip(["기가 커맨더", "Giga Commander", "ギガコマンダー", "千兆指挥官", "Comandante Giga", "Commandant Giga", "Giga-Kommandant", "Comandante Giga", "गीगा कमांडर", "Chỉ huy Giga", "กิกะคอมแมนเดอร์", "Komandan Giga"]),
  lv1: zip(["슈퍼레인저", "Super Ranger", "スーパーレンジャー", "超级游侠", "Super Ranger", "Super Ranger", "Super-Ranger", "Super Ranger", "सुपर रेंजर", "Siêu Kiểm lâm", "ซูเปอร์เรนเจอร์", "Super Ranger"]),
};

const ROWS: Record<string, Row12> = {
  /* ── 상단 등급 스트립 ── */
  deckTitle: ["메카 등급", "Mecha rank", "メカランク", "机甲等级", "Rango mecha", "Rang méca", "Mecha-Rang", "Patente mecha", "मेका रैंक", "Cấp bậc Mecha", "อันดับเมกะ", "Pangkat Mecha"],
  deckNext: ["{n}P 남음", "{n}P to next", "次まで{n}P", "距下一级 {n}P", "Faltan {n}P", "Encore {n}P", "Noch {n}P", "Faltam {n}P", "अगले तक {n}P", "Còn {n}P", "อีก {n}P", "{n}P lagi"],
  deckMax: ["최고 등급", "Top rank", "最高ランク", "最高等级", "Rango máximo", "Rang maximal", "Höchster Rang", "Patente máxima", "सर्वोच्च रैंक", "Cấp cao nhất", "อันดับสูงสุด", "Pangkat tertinggi"],
  deckAttend: ["출석", "Check in", "出席", "签到", "Asistir", "Présence", "Einchecken", "Presença", "उपस्थिति", "Điểm danh", "เช็คอิน", "Absen"],
  deckAttended: ["출석 완료", "Checked in", "出席済み", "已签到", "Asistido", "Présent", "Eingecheckt", "Presente", "हो गया", "Đã điểm danh", "เช็คอินแล้ว", "Sudah absen"],
  deckQuiz: ["퀴즈", "Quiz", "クイズ", "测验", "Quiz", "Quiz", "Quiz", "Quiz", "क्विज़", "Quiz", "ควิซ", "Kuis"],
  deckQuizDone: ["완료", "Done", "完了", "完成", "Hecho", "Fait", "Fertig", "Feito", "पूरा", "Xong", "เสร็จ", "Selesai"],
  deckRanks: ["등급표", "Rank chart", "ランク表", "等级表", "Tabla", "Tableau", "Rangliste", "Tabela", "रैंक तालिका", "Bảng cấp", "ตารางอันดับ", "Tabel pangkat"],
  deckDesign: ["설계실", "Design lab", "設計室", "设计室", "Taller", "Atelier", "Designlabor", "Laboratório", "डिज़ाइन लैब", "Xưởng thiết kế", "ห้องออกแบบ", "Studio desain"],

  /* ── 등급 패널 ── */
  panelTitle: ["메카 등급 · 출석 · 퀴즈", "Mecha rank · check-in · quiz", "メカランク・出席・クイズ", "机甲等级 · 签到 · 测验", "Rango · asistencia · quiz", "Rang · présence · quiz", "Rang · Einchecken · Quiz", "Patente · presença · quiz", "रैंक · उपस्थिति · क्विज़", "Cấp bậc · điểm danh · quiz", "อันดับ · เช็คอิน · ควิซ", "Pangkat · absen · kuis"],
  panelLead: [
    "출석과 퀴즈로 포인트를 모으면 메카 등급이 올라갑니다. 등급이 높을수록 설계실에서 열리는 파츠가 많아집니다.",
    "Collect points from daily check-ins and quizzes to raise your mecha rank. Higher ranks unlock more parts in the design lab.",
    "出席とクイズでポイントを貯めるとメカランクが上がります。ランクが高いほど設計室で使えるパーツが増えます。",
    "签到和测验累积积分即可提升机甲等级。等级越高，设计室中可用的部件越多。",
    "Suma puntos con la asistencia diaria y el quiz para subir de rango. Cuanto mayor sea el rango, más piezas se abren en el taller.",
    "Cumulez des points avec la présence et le quiz pour monter en rang. Plus le rang est élevé, plus de pièces s'ouvrent dans l'atelier.",
    "Sammle Punkte mit Einchecken und Quiz, um im Mecha-Rang aufzusteigen. Höhere Ränge schalten mehr Teile im Designlabor frei.",
    "Junte pontos com a presença diária e o quiz para subir de patente. Quanto maior a patente, mais peças abrem no laboratório.",
    "रोज़ की उपस्थिति और क्विज़ से पॉइंट जोड़कर मेका रैंक बढ़ाएँ। रैंक जितना ऊँचा, डिज़ाइन लैब में उतने ज़्यादा पार्ट्स खुलते हैं।",
    "Tích điểm từ điểm danh và quiz để tăng cấp bậc Mecha. Cấp càng cao, càng nhiều linh kiện mở trong xưởng thiết kế.",
    "สะสมคะแนนจากการเช็คอินและควิซเพื่อเลื่อนอันดับเมกะ อันดับยิ่งสูง ยิ่งปลดล็อกชิ้นส่วนในห้องออกแบบมากขึ้น",
    "Kumpulkan poin dari absen dan kuis untuk menaikkan pangkat Mecha. Semakin tinggi pangkat, semakin banyak komponen terbuka di studio desain.",
  ],
  pTotal: ["보유 포인트", "Points", "保有ポイント", "现有积分", "Puntos", "Points", "Punkte", "Pontos", "पॉइंट", "Điểm", "คะแนน", "Poin"],
  pNextTo: ["다음 등급까지 {n}P", "{n}P to the next rank", "次のランクまで{n}P", "距下一等级 {n}P", "Faltan {n}P para el siguiente", "Encore {n}P avant le rang suivant", "Noch {n}P bis zum nächsten Rang", "Faltam {n}P para a próxima", "अगले रैंक तक {n}P", "Còn {n}P đến cấp tiếp theo", "อีก {n}P ถึงอันดับถัดไป", "{n}P menuju pangkat berikutnya"],
  pMax: ["최고 등급입니다", "You are at the top rank", "最高ランクです", "已达最高等级", "Estás en el rango máximo", "Vous êtes au rang maximal", "Du bist im höchsten Rang", "Você está na patente máxima", "आप सर्वोच्च रैंक पर हैं", "Bạn đang ở cấp cao nhất", "คุณอยู่อันดับสูงสุดแล้ว", "Anda di pangkat tertinggi"],
  attendTitle: ["7일 출석 스탬프", "7-day check-in", "7日出席スタンプ", "7天签到印章", "Sello de 7 días", "Tampon 7 jours", "7-Tage-Stempel", "Selo de 7 dias", "7-दिन उपस्थिति", "Điểm danh 7 ngày", "สแตมป์ 7 วัน", "Stempel 7 hari"],
  attendLead: [
    "하루 한 번 출석하면 +100P, 7일 연속이면 +500P와 무료 리포트 열람권 1장을 받습니다.",
    "Check in once a day for +100P. Seven days in a row adds +500P and one free report pass.",
    "1日1回の出席で+100P、7日連続で+500Pと無料レポート閲覧券1枚。",
    "每天签到 +100P，连续 7 天再加 +500P 和 1 张免费报告券。",
    "Asiste una vez al día y gana +100P. Siete días seguidos suman +500P y un pase de informe gratis.",
    "Une présence par jour : +100P. Sept jours d'affilée : +500P et un accès rapport offert.",
    "Einmal täglich einchecken: +100P. Sieben Tage in Folge: +500P und ein Gratis-Report.",
    "Presença uma vez ao dia: +100P. Sete dias seguidos: +500P e um relatório grátis.",
    "रोज़ एक बार उपस्थिति पर +100P, लगातार 7 दिन पर +500P और एक मुफ़्त रिपोर्ट पास।",
    "Điểm danh mỗi ngày +100P, bảy ngày liên tiếp thêm +500P và một lượt xem báo cáo miễn phí.",
    "เช็คอินวันละครั้ง +100P ครบ 7 วันติดเพิ่ม +500P และสิทธิ์ดูรายงานฟรี 1 ครั้ง",
    "Absen sekali sehari +100P. Tujuh hari berturut-turut menambah +500P dan satu tiket laporan gratis.",
  ],
  attendBtn: ["출석 체크 +100P", "Check in +100P", "出席 +100P", "签到 +100P", "Asistir +100P", "Présence +100P", "Einchecken +100P", "Presença +100P", "उपस्थिति +100P", "Điểm danh +100P", "เช็คอิน +100P", "Absen +100P"],
  attendDone: ["오늘 출석 완료", "Checked in today", "本日出席済み", "今日已签到", "Asistencia de hoy hecha", "Présence du jour faite", "Heute eingecheckt", "Presença de hoje feita", "आज की उपस्थिति हो गई", "Đã điểm danh hôm nay", "เช็คอินวันนี้แล้ว", "Sudah absen hari ini"],
  attendStreak: ["연속 {n}일", "{n}-day streak", "{n}日連続", "连续 {n} 天", "Racha de {n} días", "Série de {n} jours", "{n} Tage in Folge", "Sequência de {n} dias", "{n} दिन लगातार", "Chuỗi {n} ngày", "ต่อเนื่อง {n} วัน", "{n} hari berturut"],
  attendBonusLine: [
    "7일 연속 달성 시 +500P · 무료 리포트 열람권 1장",
    "7 days in a row: +500P and 1 free report pass",
    "7日連続で+500P・無料レポート閲覧券1枚",
    "连续 7 天：+500P 和 1 张免费报告券",
    "7 días seguidos: +500P y 1 pase de informe",
    "7 jours d'affilée : +500P et 1 accès rapport",
    "7 Tage in Folge: +500P und 1 Gratis-Report",
    "7 dias seguidos: +500P e 1 relatório grátis",
    "लगातार 7 दिन: +500P और 1 मुफ़्त रिपोर्ट पास",
    "7 ngày liên tiếp: +500P và 1 lượt xem báo cáo",
    "ครบ 7 วันติด: +500P และสิทธิ์ดูรายงาน 1 ครั้ง",
    "7 hari berturut: +500P dan 1 tiket laporan",
  ],
  attendGot: ["출석 완료 · +{n}P", "Checked in · +{n}P", "出席完了 · +{n}P", "签到完成 · +{n}P", "Asistencia registrada · +{n}P", "Présence enregistrée · +{n}P", "Eingecheckt · +{n}P", "Presença registrada · +{n}P", "उपस्थिति दर्ज · +{n}P", "Đã điểm danh · +{n}P", "เช็คอินแล้ว · +{n}P", "Absen tercatat · +{n}P"],
  attendGotBonus: [
    "7일 연속 달성 · +{n}P + 열람권 1장",
    "7-day streak · +{n}P and 1 report pass",
    "7日連続達成 · +{n}P＋閲覧券1枚",
    "连续 7 天达成 · +{n}P + 报告券 1 张",
    "Racha de 7 días · +{n}P y 1 pase",
    "Série de 7 jours · +{n}P et 1 accès",
    "7-Tage-Serie · +{n}P und 1 Report",
    "Sequência de 7 dias · +{n}P e 1 relatório",
    "7-दिन की श्रृंखला · +{n}P और 1 रिपोर्ट पास",
    "Chuỗi 7 ngày · +{n}P và 1 lượt báo cáo",
    "ครบ 7 วัน · +{n}P และสิทธิ์รายงาน 1 ครั้ง",
    "Rentetan 7 hari · +{n}P dan 1 tiket laporan",
  ],
  stampDay: ["{n}일", "Day {n}", "{n}日目", "第 {n} 天", "Día {n}", "Jour {n}", "Tag {n}", "Dia {n}", "दिन {n}", "Ngày {n}", "วันที่ {n}", "Hari {n}"],

  quizLead: ["10초 안에 정답을 고르면 +150P", "Answer within 10 seconds for +150P", "10秒以内に正解で+150P", "10 秒内答对 +150P", "Acierta en 10 segundos y gana +150P", "Bonne réponse en 10 secondes : +150P", "Richtig in 10 Sekunden: +150P", "Acerte em 10 segundos: +150P", "10 सेकंड में सही उत्तर पर +150P", "Trả lời đúng trong 10 giây: +150P", "ตอบถูกใน 10 วินาที รับ +150P", "Benar dalam 10 detik: +150P"],
  quizQmaker: [
    "‘{name}’을(를) 만든 제조사는?",
    "Who makes the “{name}”?",
    "「{name}」を作ったメーカーは？",
    "“{name}”的制造商是？",
    "¿Qué fabricante hace el “{name}”?",
    "Quel constructeur fabrique le « {name} » ?",
    "Welcher Hersteller baut den „{name}“?",
    "Qual fabricante faz o “{name}”?",
    "“{name}” किस निर्माता ने बनाया?",
    "Hãng nào sản xuất “{name}”?",
    "“{name}” ผลิตโดยบริษัทใด?",
    "Siapa pembuat “{name}”?",
  ],
  quizQcat: [
    "‘{name}’의 카테고리는?",
    "Which category is the “{name}”?",
    "「{name}」のカテゴリーは？",
    "“{name}” 属于哪一类？",
    "¿A qué categoría pertenece el “{name}”?",
    "À quelle catégorie appartient le « {name} » ?",
    "In welche Kategorie gehört der „{name}“?",
    "A que categoria pertence o “{name}”?",
    "“{name}” किस श्रेणी में है?",
    "“{name}” thuộc nhóm nào?",
    "“{name}” อยู่ในหมวดใด?",
    "“{name}” termasuk kategori apa?",
  ],
  quizQstatus: [
    "‘{name}’의 가격 표기는?",
    "How is the “{name}” price labelled?",
    "「{name}」の価格表記は？",
    "“{name}” 的价格标注是？",
    "¿Cómo se etiqueta el precio del “{name}”?",
    "Comment est étiqueté le prix du « {name} » ?",
    "Wie ist der Preis des „{name}“ gekennzeichnet?",
    "Como o preço do “{name}” é rotulado?",
    "“{name}” का मूल्य किस रूप में दर्शाया है?",
    "Giá của “{name}” được ghi thế nào?",
    "ราคาของ “{name}” ระบุแบบใด?",
    "Bagaimana harga “{name}” ditandai?",
  ],
  quizRight: ["정답입니다 · +150P", "Correct · +150P", "正解 · +150P", "答对了 · +150P", "Correcto · +150P", "Bonne réponse · +150P", "Richtig · +150P", "Correto · +150P", "सही · +150P", "Chính xác · +150P", "ถูกต้อง · +150P", "Benar · +150P"],
  quizWrong: ["정답은 ‘{answer}’입니다", "The answer was “{answer}”", "正解は「{answer}」", "正确答案是“{answer}”", "La respuesta era «{answer}»", "La bonne réponse était « {answer} »", "Richtig war „{answer}“", "A resposta era “{answer}”", "सही उत्तर “{answer}” था", "Đáp án đúng là “{answer}”", "คำตอบคือ “{answer}”", "Jawabannya “{answer}”"],
  quizTimeout: ["10초 초과 · 정답은 ‘{answer}’", "Out of time · the answer was “{answer}”", "時間切れ · 正解は「{answer}」", "超时 · 正确答案是“{answer}”", "Se acabó el tiempo · la respuesta era «{answer}»", "Temps écoulé · la réponse était « {answer} »", "Zeit abgelaufen · richtig war „{answer}“", "Tempo esgotado · a resposta era “{answer}”", "समय समाप्त · सही उत्तर “{answer}”", "Hết giờ · đáp án là “{answer}”", "หมดเวลา · คำตอบคือ “{answer}”", "Waktu habis · jawabannya “{answer}”"],
  quizDone: [
    "오늘의 퀴즈를 마쳤습니다. 내일 또 만나요.",
    "You finished today's quiz. See you tomorrow.",
    "今日のクイズは終了しました。また明日。",
    "今天的测验已完成，明天再来。",
    "Has terminado el quiz de hoy. Hasta mañana.",
    "Quiz du jour terminé. À demain.",
    "Quiz für heute geschafft. Bis morgen.",
    "Você concluiu o quiz de hoje. Até amanhã.",
    "आज का क्विज़ पूरा हुआ। कल फिर मिलेंगे।",
    "Bạn đã hoàn thành quiz hôm nay. Hẹn gặp lại mai.",
    "ทำควิซวันนี้เสร็จแล้ว พรุ่งนี้มาใหม่",
    "Kuis hari ini selesai. Sampai jumpa besok.",
  ],
  quizSecs: ["{n}초", "{n}s", "{n}秒", "{n} 秒", "{n} s", "{n} s", "{n} s", "{n} s", "{n} सेकंड", "{n} giây", "{n} วิ", "{n} dtk"],
  quizAnswer: ["정답", "Answer", "正解", "正确答案", "Respuesta", "Réponse", "Lösung", "Resposta", "उत्तर", "Đáp án", "คำตอบ", "Jawaban"],
  quizStart: ["퀴즈 시작", "Start quiz", "クイズ開始", "开始测验", "Empezar", "Commencer", "Quiz starten", "Começar", "क्विज़ शुरू करें", "Bắt đầu", "เริ่มควิซ", "Mulai kuis"],

  tableTitle: ["6단계 메카 등급표", "Six-tier mecha ranks", "6段階メカランク表", "六级机甲等级表", "Seis rangos mecha", "Six rangs méca", "Sechs Mecha-Ränge", "Seis patentes mecha", "छह-स्तरीय मेका रैंक", "Sáu cấp bậc Mecha", "หกอันดับเมกะ", "Enam pangkat Mecha"],
  tableLead: [
    "포인트가 쌓이면 등급이 오르고, 상위 등급일수록 설계실 파츠가 더 열립니다.",
    "Points raise your rank, and higher ranks unlock more parts in the design lab.",
    "ポイントが貯まるとランクが上がり、上位ランクほど設計室のパーツが増えます。",
    "积分累积会提升等级，等级越高设计室解锁的部件越多。",
    "Los puntos suben tu rango y los rangos altos abren más piezas en el taller.",
    "Les points font monter votre rang, et les rangs élevés ouvrent plus de pièces.",
    "Punkte erhöhen den Rang, höhere Ränge schalten mehr Teile im Designlabor frei.",
    "Os pontos sobem sua patente, e patentes altas abrem mais peças no laboratório.",
    "पॉइंट से रैंक बढ़ता है, और ऊँचे रैंक डिज़ाइन लैब में ज़्यादा पार्ट्स खोलते हैं।",
    "Điểm nâng cấp bậc, cấp càng cao mở càng nhiều linh kiện trong xưởng.",
    "คะแนนทำให้อันดับสูงขึ้น อันดับสูงปลดล็อกชิ้นส่วนในห้องออกแบบมากขึ้น",
    "Poin menaikkan pangkat, pangkat tinggi membuka lebih banyak komponen di studio.",
  ],
  tableHere: ["현재", "Now", "現在", "当前", "Ahora", "Actuel", "Jetzt", "Agora", "अभी", "Hiện tại", "ตอนนี้", "Sekarang"],
  tableNeed: ["{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P", "{n}P"],

  ticketTitle: ["무료 리포트 열람권", "Free report pass", "無料レポート閲覧券", "免费报告券", "Pase de informe gratis", "Accès rapport offert", "Gratis-Report", "Relatório grátis", "मुफ़्त रिपोर्ट पास", "Lượt báo cáo miễn phí", "สิทธิ์รายงานฟรี", "Tiket laporan gratis"],
  ticketHave: ["{n}장 보유", "{n} in hand", "{n}枚保有", "持有 {n} 张", "{n} disponible(s)", "{n} en stock", "{n} verfügbar", "{n} disponível(is)", "{n} उपलब्ध", "Có {n} lượt", "มี {n} ครั้ง", "Punya {n}"],
  ticketNone: ["7일 연속 출석으로 받기", "Earn one with a 7-day streak", "7日連続出席で獲得", "连续签到 7 天获得", "Consigue uno con 7 días seguidos", "Obtenez-en un avec 7 jours d'affilée", "Mit 7-Tage-Serie verdienen", "Ganhe com 7 dias seguidos", "7 दिन लगातार उपस्थिति से पाएँ", "Nhận bằng chuỗi 7 ngày", "รับได้ด้วยการเช็คอิน 7 วันติด", "Dapatkan dengan 7 hari berturut"],
  ticketOpen: ["리포트 열기", "Open report", "レポートを開く", "打开报告", "Abrir informe", "Ouvrir le rapport", "Report öffnen", "Abrir relatório", "रिपोर्ट खोलें", "Mở báo cáo", "เปิดรายงาน", "Buka laporan"],
  ticketUse: ["열람권 사용 ({n}장)", "Use pass ({n} left)", "閲覧券を使う（{n}枚）", "使用报告券（{n} 张）", "Usar pase ({n})", "Utiliser un accès ({n})", "Pass nutzen ({n})", "Usar passe ({n})", "पास इस्तेमाल करें ({n})", "Dùng lượt ({n})", "ใช้สิทธิ์ ({n})", "Pakai tiket ({n})"],
  openDesign: ["설계실 열기", "Open design lab", "設計室を開く", "打开设计室", "Abrir el taller", "Ouvrir l'atelier", "Designlabor öffnen", "Abrir o laboratório", "डिज़ाइन लैब खोलें", "Mở xưởng thiết kế", "เปิดห้องออกแบบ", "Buka studio desain"],
  pointsNote: [
    "포인트는 앱 안에서만 쓰는 경험치이고 현금·Pi로 바꿀 수 없습니다. 이 기기에만 저장됩니다.",
    "Points are in-app experience only, cannot be exchanged for cash or Pi, and are stored on this device.",
    "ポイントはアプリ内の経験値で、現金やPiに交換できません。この端末にのみ保存されます。",
    "积分为应用内经验值，不可兑换现金或 Pi，仅保存在本设备。",
    "Los puntos son experiencia dentro de la app, no se cambian por dinero ni Pi y solo se guardan en este dispositivo.",
    "Les points sont une expérience interne, non échangeables contre de l'argent ou des Pi, et stockés sur cet appareil.",
    "Punkte sind reine App-Erfahrung, nicht in Geld oder Pi umtauschbar und nur auf diesem Gerät gespeichert.",
    "Pontos são experiência do app, não viram dinheiro nem Pi e ficam só neste dispositivo.",
    "पॉइंट सिर्फ़ ऐप का अनुभव हैं, नकद या Pi में नहीं बदले जा सकते, और सिर्फ़ इसी डिवाइस में रहते हैं।",
    "Điểm chỉ là kinh nghiệm trong ứng dụng, không đổi được ra tiền hay Pi và chỉ lưu trên thiết bị này.",
    "คะแนนเป็นประสบการณ์ในแอปเท่านั้น แลกเป็นเงินหรือ Pi ไม่ได้ และเก็บไว้ในเครื่องนี้เท่านั้น",
    "Poin hanya pengalaman dalam aplikasi, tidak bisa ditukar uang atau Pi, dan hanya tersimpan di perangkat ini.",
  ],

  /* ── 설계실 ── */
  bTitle: ["커스텀 로봇 설계실", "Custom robot design lab", "カスタムロボット設計室", "定制机器人设计室", "Taller de robots a medida", "Atelier de robot sur mesure", "Custom-Roboterlabor", "Laboratório de robô customizado", "कस्टम रोबोट डिज़ाइन लैब", "Xưởng thiết kế robot", "ห้องออกแบบหุ่นยนต์", "Studio robot kustom"],
  bKicker: ["HOLOGRAPHIC BLUEPRINT", "HOLOGRAPHIC BLUEPRINT", "HOLOGRAPHIC BLUEPRINT", "HOLOGRAPHIC BLUEPRINT", "PLANO HOLOGRÁFICO", "PLAN HOLOGRAPHIQUE", "HOLO-BAUPLAN", "PLANTA HOLOGRÁFICA", "होलोग्राफ़िक ब्लूप्रिंट", "BẢN VẼ HOLOGRAM", "พิมพ์เขียวโฮโลแกรม", "CETAK BIRU HOLOGRAM"],
  bLead: [
    "용도와 하드웨어를 조합하면 출력·가반하중·가동시간·추정 원가가 실시간으로 다시 계산됩니다. 등급이 높을수록 상위 파츠가 열립니다.",
    "Combine a mission profile with hardware and power, payload, runtime and cost recalculate live. Higher ranks unlock better parts.",
    "用途とハードウェアを組み合わせると、出力・可搬重量・稼働時間・推定コストが即時に再計算されます。ランクが高いほど上位パーツが使えます。",
    "组合用途与硬件后，输出、负载、续航与预估成本会实时重算。等级越高可用部件越好。",
    "Combina el uso y el hardware y la potencia, carga, autonomía y coste se recalculan al instante. A mayor rango, mejores piezas.",
    "Combinez usage et matériel : puissance, charge, autonomie et coût se recalculent en direct. Plus le rang est haut, meilleures sont les pièces.",
    "Kombiniere Einsatzzweck und Hardware – Leistung, Nutzlast, Laufzeit und Kosten werden sofort neu berechnet. Höhere Ränge, bessere Teile.",
    "Combine o uso e o hardware: potência, carga, autonomia e custo são recalculados na hora. Patente maior, peças melhores.",
    "उपयोग और हार्डवेयर चुनते ही पावर, भार, चलने का समय और लागत तुरंत फिर से जुड़ते हैं। ऊँचा रैंक बेहतर पार्ट्स खोलता है।",
    "Kết hợp mục đích và linh kiện, công suất, tải trọng, thời gian chạy và chi phí tự tính lại ngay. Cấp càng cao, linh kiện càng tốt.",
    "เลือกการใช้งานและฮาร์ดแวร์แล้ว กำลัง โหลดได้ ระยะเวลาใช้งาน และต้นทุนจะคำนวณใหม่ทันที อันดับสูงได้ชิ้นส่วนที่ดีกว่า",
    "Kombinasikan penggunaan dan perangkat keras: daya, beban, waktu operasi, dan biaya dihitung ulang seketika. Pangkat tinggi, komponen lebih baik.",
  ],
  bPurpose: ["용도", "Mission", "用途", "用途", "Uso", "Usage", "Einsatz", "Uso", "उपयोग", "Mục đích", "การใช้งาน", "Penggunaan"],
  bHead: ["헤드 · 비전", "Head · vision", "ヘッド・ビジョン", "头部 · 视觉", "Cabeza · visión", "Tête · vision", "Kopf · Vision", "Cabeça · visão", "हेड · विज़न", "Đầu · thị giác", "หัว · วิชัน", "Kepala · visi"],
  bArm: ["매니퓰레이터", "Manipulator", "マニピュレータ", "机械臂", "Manipulador", "Manipulateur", "Manipulator", "Manipulador", "मैनिपुलेटर", "Tay máy", "แขนกล", "Manipulator"],
  bMobility: ["구동부 · 하체", "Drive · legs", "駆動部・脚", "驱动 · 下肢", "Tracción · patas", "Motricité · jambes", "Antrieb · Beine", "Tração · pernas", "ड्राइव · पैर", "Truyền động · chân", "ระบบขับ · ขา", "Penggerak · kaki"],
  bFinish: ["중량급 · 외장", "Chassis · finish", "重量級・外装", "重量 · 外壳", "Chasis · acabado", "Châssis · finition", "Chassis · Finish", "Chassi · acabamento", "चेसिस · फ़िनिश", "Khung · lớp phủ", "โครง · วัสดุ", "Rangka · lapisan"],
  bPower: ["출력", "Power", "出力", "功率", "Potencia", "Puissance", "Leistung", "Potência", "पावर", "Công suất", "กำลัง", "Daya"],
  bPayload: ["가반하중", "Payload", "可搬重量", "负载", "Carga", "Charge", "Nutzlast", "Carga", "भार", "Tải trọng", "น้ำหนักบรรทุก", "Beban"],
  bRuntime: ["가동시간", "Runtime", "稼働時間", "续航", "Autonomía", "Autonomie", "Laufzeit", "Autonomia", "चलने का समय", "Thời gian chạy", "ระยะใช้งาน", "Waktu operasi"],
  bCost: ["추정 원가", "Est. cost", "推定コスト", "预估成本", "Coste est.", "Coût est.", "Kostenschätzung", "Custo est.", "अनुमानित लागत", "Chi phí ước tính", "ต้นทุนประมาณ", "Perkiraan biaya"],
  bSpecTitle: ["공학 스펙", "Engineering specs", "工学スペック", "工程规格", "Ficha técnica", "Fiche technique", "Technische Daten", "Ficha técnica", "इंजीनियरिंग स्पेक", "Thông số kỹ thuật", "สเปกวิศวกรรม", "Spesifikasi teknik"],
  bPurposeHome: ["가정", "Home", "家庭", "家用", "Hogar", "Maison", "Haushalt", "Casa", "घर", "Gia đình", "บ้าน", "Rumah"],
  bPurposeStore: ["매장", "Retail", "店舗", "门店", "Tienda", "Commerce", "Handel", "Loja", "दुकान", "Cửa hàng", "ร้านค้า", "Toko"],
  bPurposeFactory: ["공장", "Factory", "工場", "工厂", "Fábrica", "Usine", "Fabrik", "Fábrica", "फ़ैक्टरी", "Nhà máy", "โรงงาน", "Pabrik"],
  bPurposeSurvey: ["탐사", "Survey", "探査", "勘探", "Exploración", "Exploration", "Erkundung", "Exploração", "अन्वेषण", "Thăm dò", "สำรวจ", "Eksplorasi"],
  bPurposePet: ["반려", "Companion", "伴侶", "陪伴", "Compañía", "Compagnon", "Begleiter", "Companhia", "साथी", "Đồng hành", "เพื่อนคู่ใจ", "Pendamping"],
  bHeadAI: ["AI 비전", "AI vision", "AIビジョン", "AI 视觉", "Visión IA", "Vision IA", "KI-Vision", "Visão IA", "AI विज़न", "Thị giác AI", "วิชัน AI", "Visi AI"],
  bHeadLidar: ["LiDAR 스캐너", "LiDAR scanner", "LiDARスキャナー", "LiDAR 扫描仪", "Escáner LiDAR", "Scanner LiDAR", "LiDAR-Scanner", "Scanner LiDAR", "LiDAR स्कैनर", "Máy quét LiDAR", "สแกนเนอร์ LiDAR", "Pemindai LiDAR"],
  bHeadScreen: ["홀로그램 스크린", "Holo screen", "ホロスクリーン", "全息屏", "Pantalla holo", "Écran holo", "Holo-Display", "Tela holográfica", "होलो स्क्रीन", "Màn hình hologram", "จอโฮโลแกรม", "Layar hologram"],
  bArmGrip: ["정밀 5지 핸드", "Precision 5-finger hand", "精密5指ハンド", "精密五指手", "Mano de 5 dedos", "Main 5 doigts", "5-Finger-Hand", "Mão de 5 dedos", "5-उँगली हाथ", "Bàn tay 5 ngón", "มือ 5 นิ้ว", "Tangan 5 jari"],
  bArmDual: ["듀얼 파워 암", "Dual power arm", "デュアルパワーアーム", "双动力臂", "Brazo doble", "Double bras", "Dual-Kraftarm", "Braço duplo", "डुअल पावर आर्म", "Tay đôi công suất", "แขนคู่กำลังสูง", "Lengan ganda"],
  bArmTip: ["센서 팁 암", "Sensor tip arm", "センサーチップアーム", "传感指尖臂", "Brazo con sensores", "Bras à capteurs", "Sensorarm", "Braço com sensores", "सेंसर टिप आर्म", "Tay cảm biến", "แขนปลายเซ็นเซอร์", "Lengan sensor"],
  bMobWheel: ["옴니 휠", "Omni wheel", "オムニホイール", "全向轮", "Rueda omni", "Roues omni", "Omni-Rad", "Roda omni", "ओमनी व्हील", "Bánh omni", "ล้อออมนิ", "Roda omni"],
  bMobBiped: ["2족 보행", "Biped", "2足歩行", "双足", "Bípedo", "Bipède", "Zweibeiner", "Bípede", "द्विपाद", "Hai chân", "สองขา", "Dua kaki"],
  bMobQuad: ["4족 보행", "Quadruped", "4足歩行", "四足", "Cuadrúpedo", "Quadrupède", "Vierbeiner", "Quadrúpede", "चतुष्पाद", "Bốn chân", "สี่ขา", "Empat kaki"],
  bFinTitanium: ["티타늄", "Titanium", "チタン", "钛合金", "Titanio", "Titane", "Titan", "Titânio", "टाइटेनियम", "Titan", "ไทเทเนียม", "Titanium"],
  bFinCarbon: ["카본", "Carbon", "カーボン", "碳纤维", "Carbono", "Carbone", "Karbon", "Carbono", "कार्बन", "Carbon", "คาร์บอน", "Karbon"],
  bFinSapphire: ["사파이어", "Sapphire", "サファイア", "蓝宝石", "Zafiro", "Saphir", "Saphir", "Safira", "नीलम", "Sapphire", "แซฟไฟร์", "Safir"],
  bFinGold: ["골드", "Gold", "ゴールド", "黄金", "Oro", "Or", "Gold", "Ouro", "गोल्ड", "Vàng", "ทอง", "Emas"],
  bLockedAt: ["LV.{n} 해금", "Unlocks at LV.{n}", "LV.{n}で解放", "LV.{n} 解锁", "Se abre en LV.{n}", "Débloqué au LV.{n}", "Ab LV.{n}", "Abre no LV.{n}", "LV.{n} पर खुलेगा", "Mở ở LV.{n}", "ปลดล็อกที่ LV.{n}", "Terbuka di LV.{n}"],
  bNeedLevel: ["LV.{n}부터 사용할 수 있습니다", "Available from LV.{n}", "LV.{n}から使用できます", "LV.{n} 起可用", "Disponible desde LV.{n}", "Disponible à partir du LV.{n}", "Verfügbar ab LV.{n}", "Disponível a partir do LV.{n}", "LV.{n} से उपलब्ध", "Dùng được từ LV.{n}", "ใช้ได้ตั้งแต่ LV.{n}", "Tersedia dari LV.{n}"],
  bSave: ["격납고에 저장", "Save to hangar", "格納庫に保存", "存入机库", "Guardar en hangar", "Garder au hangar", "Im Hangar speichern", "Salvar no hangar", "हैंगर में रखें", "Lưu vào kho", "บันทึกเข้าฮangar", "Simpan ke hangar"],
  bSaved: ["저장되었습니다", "Saved", "保存しました", "已保存", "Guardado", "Enregistré", "Gespeichert", "Salvo", "सहेजा गया", "Đã lưu", "บันทึกแล้ว", "Tersimpan"],
  bFull: ["격납고가 가득 찼습니다 (최대 10종)", "Hangar is full (max 10)", "格納庫がいっぱいです（最大10種）", "机库已满（最多 10 台）", "El hangar está lleno (máx. 10)", "Hangar plein (10 max.)", "Hangar voll (max. 10)", "Hangar cheio (máx. 10)", "हैंगर भर गया (अधिकतम 10)", "Kho đã đầy (tối đa 10)", "ฮangar เต็ม (สูงสุด 10)", "Hangar penuh (maks. 10)"],
  bCopyJson: ["JSON 복사", "Copy JSON", "JSONをコピー", "复制 JSON", "Copiar JSON", "Copier le JSON", "JSON kopieren", "Copiar JSON", "JSON कॉपी", "Sao chép JSON", "คัดลอก JSON", "Salin JSON"],
  bCopyText: ["스펙 카드 복사", "Copy spec card", "スペックカードをコピー", "复制规格卡", "Copiar ficha", "Copier la fiche", "Datenblatt kopieren", "Copiar ficha", "स्पेक कार्ड कॉपी", "Sao chép phiếu", "คัดลอกการ์ดสเปก", "Salin kartu spesifikasi"],
  bCopied: ["복사했습니다", "Copied", "コピーしました", "已复制", "Copiado", "Copié", "Kopiert", "Copiado", "कॉपी हो गया", "Đã sao chép", "คัดลอกแล้ว", "Tersalin"],
  bCopyFail: ["복사하지 못했습니다. 길게 눌러 직접 복사해 주세요.", "Couldn't copy. Press and hold to copy manually.", "コピーできませんでした。長押しでコピーしてください。", "复制失败，请长按手动复制。", "No se pudo copiar. Mantén pulsado para copiar.", "Copie impossible. Appuyez longuement pour copier.", "Kopieren fehlgeschlagen. Zum Kopieren lange drücken.", "Não foi possível copiar. Toque e segure para copiar.", "कॉपी नहीं हो सका। दबाकर खुद कॉपी करें।", "Không sao chép được. Nhấn giữ để tự sao chép.", "คัดลอกไม่สำเร็จ กดค้างเพื่อคัดลอกเอง", "Gagal menyalin. Tekan lama untuk menyalin."],
  bHangar: ["로컬 격납고", "Local hangar", "ローカル格納庫", "本地机库", "Hangar local", "Hangar local", "Lokaler Hangar", "Hangar local", "लोकल हैंगर", "Kho cục bộ", "ฮangar ในเครื่อง", "Hangar lokal"],
  bHangarLead: ["이 기기에 최대 10종까지 저장됩니다.", "Up to 10 designs are stored on this device.", "この端末に最大10種まで保存されます。", "最多在本设备保存 10 台。", "Se guardan hasta 10 diseños en este dispositivo.", "Jusqu'à 10 designs sur cet appareil.", "Bis zu 10 Entwürfe auf diesem Gerät.", "Até 10 projetos neste dispositivo.", "इस डिवाइस में अधिकतम 10 डिज़ाइन।", "Lưu tối đa 10 bản trên thiết bị này.", "เก็บได้สูงสุด 10 แบบในเครื่องนี้", "Maksimal 10 desain di perangkat ini."],
  bEmpty: ["저장한 설계가 없습니다.", "No saved designs yet.", "保存した設計はありません。", "还没有保存的设计。", "Aún no hay diseños guardados.", "Aucun design enregistré.", "Noch keine Entwürfe.", "Nenhum projeto salvo.", "अभी कोई डिज़ाइन सहेजा नहीं गया।", "Chưa có bản thiết kế nào.", "ยังไม่มีแบบที่บันทึก", "Belum ada desain tersimpan."],
  bLoad: ["불러오기", "Load", "読み込む", "载入", "Cargar", "Charger", "Laden", "Carregar", "लोड करें", "Tải lại", "โหลด", "Muat"],
  bDelete: ["삭제", "Delete", "削除", "删除", "Borrar", "Supprimer", "Löschen", "Excluir", "हटाएँ", "Xóa", "ลบ", "Hapus"],
  bShare: [
    "자랑 게시판 공유는 Supabase 연동 후 열립니다.",
    "Sharing to the showcase board opens after the Supabase integration.",
    "自慢ボードへの共有はSupabase連携後に開放されます。",
    "分享到展示板将在接入 Supabase 后开放。",
    "Compartir en el tablón se abrirá tras integrar Supabase.",
    "Le partage au tableau s'ouvrira après l'intégration de Supabase.",
    "Teilen im Showcase folgt nach der Supabase-Anbindung.",
    "Compartilhar no mural abre após a integração com o Supabase.",
    "शोकेस बोर्ड पर साझा करना Supabase जुड़ने के बाद खुलेगा।",
    "Chia sẻ lên bảng trưng bày sẽ mở sau khi tích hợp Supabase.",
    "แชร์ขึ้นกระดานจะเปิดหลังเชื่อม Supabase",
    "Berbagi ke papan pameran terbuka setelah integrasi Supabase.",
  ],
  bNameLabel: ["설계 이름", "Design name", "設計名", "设计名称", "Nombre", "Nom du design", "Entwurfsname", "Nome do projeto", "डिज़ाइन नाम", "Tên thiết kế", "ชื่อแบบ", "Nama desain"],
  bNamePh: ["비우면 자동 이름", "Blank for auto name", "空欄で自動命名", "留空自动命名", "Vacío: nombre automático", "Vide : nom auto", "Leer: automatisch", "Vazio: nome auto", "खाली छोड़ें: अपने आप", "Để trống: tự đặt", "เว้นว่าง: ตั้งชื่ออัตโนมัติ", "Kosong: otomatis"],
  bAutoName: ["GR-{lv} {purpose}형", "GR-{lv} {purpose}", "GR-{lv} {purpose}型", "GR-{lv} {purpose}型", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}", "GR-{lv} {purpose}"],
  bCostNote: [
    "추정 원가는 선택한 파츠 조합으로 계산한 가정값이며 실제 견적·판매가가 아닙니다.",
    "Estimated cost is derived from the selected parts and is not a real quote or sale price.",
    "推定コストは選択したパーツ構成から計算した仮定値で、実際の見積もりや販売価格ではありません。",
    "预估成本由所选部件推算，仅供参考，并非实际报价或售价。",
    "El coste estimado se calcula con las piezas elegidas; no es un presupuesto ni un precio real.",
    "Le coût estimé découle des pièces choisies ; ce n'est ni un devis ni un prix réel.",
    "Die Kostenschätzung folgt aus den gewählten Teilen und ist kein echtes Angebot oder Verkaufspreis.",
    "O custo estimado vem das peças escolhidas e não é orçamento nem preço real.",
    "अनुमानित लागत चुने गए पार्ट्स से निकाली गई है, यह असली कोटेशन या कीमत नहीं है।",
    "Chi phí ước tính tính từ linh kiện đã chọn, không phải báo giá hay giá bán thật.",
    "ต้นทุนประมาณคำนวณจากชิ้นส่วนที่เลือก ไม่ใช่ใบเสนอราคาหรือราคาขายจริง",
    "Perkiraan biaya dihitung dari komponen terpilih, bukan penawaran atau harga jual sebenarnya.",
  ],
  bDailyNote: ["저장할 때마다 +20P (하루 최대 100P)", "+20P per save (up to 100P a day)", "保存ごとに+20P（1日最大100P）", "每次保存 +20P（每日上限 100P）", "+20P por guardar (máx. 100P al día)", "+20P par sauvegarde (100P/jour max)", "+20P pro Speichern (max. 100P/Tag)", "+20P por salvar (até 100P/dia)", "हर सेव पर +20P (रोज़ 100P तक)", "+20P mỗi lần lưu (tối đa 100P/ngày)", "+20P ต่อการบันทึก (สูงสุด 100P/วัน)", "+20P per simpan (maks. 100P/hari)"],
  bLevelNote: ["현재 LV.{cur} · LV.{next}에서 더 많은 파츠가 열립니다", "You are LV.{cur} · more parts open at LV.{next}", "現在LV.{cur} · LV.{next}でさらに解放", "当前 LV.{cur} · LV.{next} 解锁更多部件", "Estás en LV.{cur} · más piezas en LV.{next}", "Vous êtes LV.{cur} · plus de pièces au LV.{next}", "Du bist LV.{cur} · mehr Teile ab LV.{next}", "Você está no LV.{cur} · mais peças no LV.{next}", "अभी LV.{cur} · LV.{next} पर और पार्ट्स", "Bạn ở LV.{cur} · LV.{next} mở thêm linh kiện", "ตอนนี้ LV.{cur} · LV.{next} ปลดล็อกเพิ่ม", "Anda LV.{cur} · lebih banyak di LV.{next}"],
  bSavedAt: ["저장 {date}", "Saved {date}", "保存 {date}", "保存于 {date}", "Guardado {date}", "Enregistré {date}", "Gespeichert {date}", "Salvo {date}", "सहेजा {date}", "Đã lưu {date}", "บันทึก {date}", "Disimpan {date}"],

  /* ── 푸터 ── */
  ftTerms: ["이용약관", "Terms of Service", "利用規約", "使用条款", "Términos del servicio", "Conditions d'utilisation", "Nutzungsbedingungen", "Termos de serviço", "सेवा की शर्तें", "Điều khoản dịch vụ", "ข้อกำหนดการใช้งาน", "Ketentuan layanan"],
  ftPrivacy: ["개인정보처리방침", "Privacy Policy", "プライバシーポリシー", "隐私政策", "Política de privacidad", "Politique de confidentialité", "Datenschutzerklärung", "Política de privacidade", "गोपनीयता नीति", "Chính sách riêng tư", "นโยบายความเป็นส่วนตัว", "Kebijakan privasi"],
  ftNote: [
    "가격·스펙은 제조사 공식 자료를 기준으로 하며 실제와 다를 수 있습니다. 제휴 링크로 수수료를 받을 수 있지만 구매 가격은 달라지지 않습니다.",
    "Prices and specs follow makers' official sources and may differ in practice. Affiliate links may earn us a commission at no extra cost to you.",
    "価格・スペックはメーカー公式資料が基準で、実際と異なる場合があります。アフィリエイトリンクで手数料を得ることがありますが、購入価格は変わりません。",
    "价格与规格依据制造商官方资料，可能与实际不同。联盟链接可能带来佣金，但不影响您的购买价格。",
    "Los precios y especificaciones siguen fuentes oficiales y pueden variar. Los enlaces de afiliado pueden darnos comisión sin coste extra para ti.",
    "Les prix et specs suivent les sources officielles et peuvent différer. Les liens d'affiliation peuvent nous rapporter une commission, sans surcoût pour vous.",
    "Preise und Specs folgen offiziellen Quellen und können abweichen. Affiliate-Links können uns eine Provision bringen, ohne Mehrkosten für dich.",
    "Preços e specs seguem fontes oficiais e podem variar. Links de afiliado podem render comissão, sem custo extra para você.",
    "कीमत और स्पेक आधिकारिक स्रोतों पर आधारित हैं और अलग हो सकते हैं। संबद्ध लिंक से कमीशन मिल सकता है, आपकी कीमत नहीं बदलती।",
    "Giá và thông số theo nguồn chính thức và có thể khác thực tế. Liên kết tiếp thị có thể mang lại hoa hồng, giá bạn mua không đổi.",
    "ราคาและสเปกอ้างอิงแหล่งทางการและอาจแตกต่างได้ ลิงก์พันธมิตรอาจให้ค่าคอมมิชชันโดยราคาที่คุณจ่ายไม่เปลี่ยน",
    "Harga dan spesifikasi mengikuti sumber resmi dan bisa berbeda. Tautan afiliasi dapat memberi komisi tanpa mengubah harga Anda.",
  ],
  ftPi: [
    "Pi 결제는 Pi Browser의 Pi 지갑에서 이뤄지며, 앱은 개인키를 보관하지 않습니다.",
    "Pi payments happen in the Pi Wallet inside Pi Browser; this app never holds private keys.",
    "Pi決済はPi BrowserのPiウォレットで行われ、アプリは秘密鍵を保持しません。",
    "Pi 支付在 Pi Browser 的 Pi 钱包中完成，应用不保存私钥。",
    "Los pagos con Pi se hacen en la Pi Wallet dentro de Pi Browser; la app no guarda claves privadas.",
    "Les paiements Pi se font dans le Pi Wallet de Pi Browser ; l'app ne détient aucune clé privée.",
    "Pi-Zahlungen laufen in der Pi Wallet im Pi Browser; die App verwahrt keine privaten Schlüssel.",
    "Pagamentos Pi ocorrem na Pi Wallet dentro do Pi Browser; o app não guarda chaves privadas.",
    "Pi भुगतान Pi Browser के Pi वॉलेट में होता है; ऐप निजी कुंजी नहीं रखता।",
    "Thanh toán Pi diễn ra trong Pi Wallet trên Pi Browser; ứng dụng không giữ khóa riêng.",
    "การชำระด้วย Pi เกิดใน Pi Wallet บน Pi Browser แอปไม่เก็บกุญแจส่วนตัว",
    "Pembayaran Pi berlangsung di Pi Wallet dalam Pi Browser; aplikasi tidak menyimpan kunci privat.",
  ],
  ftRights: ["© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub", "© 2026 Global Robot Hub"],
  ftData: [
    "등급·출석·설계는 이 브라우저에만 저장됩니다.",
    "Ranks, check-ins and designs are stored only in this browser.",
    "ランク・出席・設計はこのブラウザにのみ保存されます。",
    "等级、签到与设计仅保存在此浏览器。",
    "Rango, asistencia y diseños solo se guardan en este navegador.",
    "Rang, présences et designs sont stockés dans ce navigateur uniquement.",
    "Rang, Check-ins und Entwürfe liegen nur in diesem Browser.",
    "Patente, presenças e projetos ficam só neste navegador.",
    "रैंक, उपस्थिति और डिज़ाइन सिर्फ़ इसी ब्राउज़र में रहते हैं।",
    "Cấp bậc, điểm danh và thiết kế chỉ lưu trong trình duyệt này.",
    "อันดับ การเช็คอิน และแบบ เก็บไว้ในเบราว์เซอร์นี้เท่านั้น",
    "Pangkat, absen, dan desain hanya tersimpan di peramban ini.",
  ],
};

export type RankCopy = Record<string, string>;

const CACHE = new Map<Locale, RankCopy>();

export function rc(lang: Locale): RankCopy {
  const cached = CACHE.get(lang);
  if (cached) return cached;
  const copy: RankCopy = {};
  for (const [key, row] of Object.entries(ROWS)) copy[key] = zip(row)[lang] ?? row[1];
  for (const [key, row] of Object.entries(RANK_NAMES)) copy[`name:${key}`] = row[lang] ?? row.en;
  CACHE.set(lang, copy);
  return copy;
}

/** {n} 같은 자리표시자를 채운다. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function rankName(id: string, lang: Locale): string {
  const row = RANK_NAMES[id];
  return row ? row[lang] ?? row.en : id;
}

/** 배지 이름을 Localized 형태로 (다른 모듈에서 재사용할 때) */
export function rankNameLocalized(id: string): Localized {
  const row = RANK_NAMES[id];
  return row ? ({ ...row } as Localized) : { ko: id, en: id };
}
