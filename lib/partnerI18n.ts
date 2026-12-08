import type { Locale } from "./types";
import { LOCALES } from "./types";

/**
 * 협력업체 · 제조사 제휴 신청 문구 (12개국어).
 * 값 순서: ko, en, ja, zh, es, fr, de, pt, hi, vi, th, id
 */
type Row12 = readonly [string, string, string, string, string, string, string, string, string, string, string, string];

function zip(row: Row12): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((lang, i) => [lang, row[i]])) as Record<Locale, string>;
}

const ROWS: Record<string, Row12> = {
  prtKicker: ["PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER", "PARTNER & SUPPLIER"],
  prtTag: ["오픈 준비", "Opening soon", "準備中", "筹备中", "Próximamente", "Bientôt", "In Vorbereitung", "Em breve", "जल्द शुरू", "Sắp mở", "เร็ว ๆ นี้", "Segera hadir"],
  prtTitle: [
    "협력업체 · 제조사 제휴 신청",
    "Partner & supplier inquiry",
    "協力企業・メーカー提携申請",
    "合作企业 · 制造商合作申请",
    "Solicitud de colaboración y proveedores",
    "Demande de partenariat et fournisseurs",
    "Partner- und Lieferantenanfrage",
    "Pedido de parceria e fornecedores",
    "साझेदार व आपूर्तिकर्ता पूछताछ",
    "Đăng ký hợp tác & nhà cung cấp",
    "สมัครความร่วมมือและผู้จำหน่าย",
    "Permintaan mitra & pemasok",
  ],
  prtBody: [
    "로봇 제조사·유통사·렌탈 협력업체의 제휴·입점 문의를 받습니다.",
    "For robot makers, distributors and rental partners — send us a partnership or listing inquiry.",
    "ロボットメーカー・販売代理店・レンタル事業者の提携・掲載のご相談を承ります。",
    "面向机器人制造商、经销商与租赁企业的合作、入驻咨询。",
    "Para fabricantes, distribuidores y empresas de alquiler de robots: envíanos tu propuesta de colaboración.",
    "Fabricants, distributeurs et loueurs de robots : envoyez-nous votre demande de partenariat.",
    "Für Roboterhersteller, Händler und Vermieter: Sende uns deine Partnerschafts- oder Listungsanfrage.",
    "Para fabricantes, distribuidores e locadores de robôs: envie sua proposta de parceria.",
    "रोबोट निर्माता, वितरक और किराये कंपनियों के लिए — साझेदारी या लिस्टिंग के लिए संपर्क करें।",
    "Dành cho nhà sản xuất, nhà phân phối và đơn vị cho thuê robot: gửi đề nghị hợp tác.",
    "สำหรับผู้ผลิต ผู้จัดจำหน่าย และผู้ให้เช่าหุ่นยนต์: ส่งข้อเสนอความร่วมมือมาได้",
    "Untuk produsen, distributor, dan penyedia sewa robot: kirim permintaan kemitraan.",
  ],
  prtCta: ["제휴 문의하기", "Send an inquiry", "提携の相談", "提交合作咨询", "Enviar consulta", "Envoyer une demande", "Anfrage senden", "Enviar consulta", "पूछताछ भेजें", "Gửi đề nghị", "ส่งข้อเสนอ", "Kirim permintaan"],
  prtModalTitle: ["제휴 · 입점 문의", "Partnership inquiry", "提携・掲載のご相談", "合作 · 入驻咨询", "Consulta de colaboración", "Demande de partenariat", "Partnerschaftsanfrage", "Consulta de parceria", "साझेदारी पूछताछ", "Đề nghị hợp tác", "สอบถามความร่วมมือ", "Permintaan kemitraan"],
  prtModalLead: [
    "아래 다섯 항목을 적고 메일로 보내 주세요. 앱은 입력한 내용을 저장하지 않습니다.",
    "Fill in the five fields below and send it by email. The app does not store what you type.",
    "下の5項目を入力してメールでお送りください。入力内容はアプリに保存されません。",
    "填写下面五项并用邮件发送。应用不会保存输入内容。",
    "Completa los cinco campos y envíalo por correo. La app no guarda lo que escribes.",
    "Remplissez les cinq champs et envoyez-le par e-mail. L'app n'enregistre rien.",
    "Fülle die fünf Felder aus und sende per E-Mail. Die App speichert deine Eingaben nicht.",
    "Preencha os cinco campos e envie por e-mail. O app não guarda o que você escreve.",
    "नीचे पाँच जानकारी भरें और ईमेल से भेजें। ऐप आपकी जानकारी सेव नहीं करता।",
    "Điền năm mục dưới đây và gửi bằng email. Ứng dụng không lưu nội dung bạn nhập.",
    "กรอกทั้งห้าช่องแล้วส่งทางอีเมล แอปจะไม่บันทึกข้อมูลที่คุณกรอก",
    "Isi lima kolom di bawah dan kirim lewat email. Aplikasi tidak menyimpan isian Anda.",
  ],
  prtCompany: ["회사명", "Company name", "会社名", "公司名称", "Empresa", "Entreprise", "Unternehmen", "Empresa", "कंपनी का नाम", "Tên công ty", "ชื่อบริษัท", "Nama perusahaan"],
  prtPerson: ["담당자", "Contact person", "担当者", "联系人", "Persona de contacto", "Personne à contacter", "Ansprechpartner", "Pessoa de contato", "संपर्क व्यक्ति", "Người liên hệ", "ผู้ติดต่อ", "Nama kontak"],
  prtPhone: ["연락처 / 전화번호", "Phone number", "連絡先・電話番号", "联系电话", "Teléfono", "Téléphone", "Telefon", "Telefone", "फ़ोन नंबर", "Số điện thoại", "เบอร์โทร", "Nomor telepon"],
  prtEmail: ["이메일", "Email", "メールアドレス", "电子邮箱", "Correo electrónico", "E-mail", "E-Mail", "E-mail", "ईमेल", "Email", "อีเมล", "Email"],
  prtMessage: [
    "문의 내용 (로봇 기종 · 제휴 유형 등)",
    "Inquiry (robot type, partnership type, etc.)",
    "ご相談内容（ロボット機種・提携の種類など）",
    "咨询内容（机器人型号、合作类型等）",
    "Consulta (tipo de robot, tipo de colaboración, etc.)",
    "Demande (type de robot, type de partenariat, etc.)",
    "Anfrage (Robotertyp, Art der Partnerschaft usw.)",
    "Consulta (tipo de robô, tipo de parceria etc.)",
    "पूछताछ (रोबोट प्रकार, साझेदारी का प्रकार आदि)",
    "Nội dung (loại robot, hình thức hợp tác...)",
    "รายละเอียด (ประเภทหุ่น ประเภทความร่วมมือ ฯลฯ)",
    "Pertanyaan (jenis robot, jenis kemitraan, dll.)",
  ],
  prtPhCompany: ["예: 로보테크", "e.g. RoboTech", "例：ロボテック", "例：罗博科技", "Ej.: RoboTech", "Ex. : RoboTech", "z. B. RoboTech", "Ex.: RoboTech", "उदा. RoboTech", "VD: RoboTech", "เช่น RoboTech", "mis. RoboTech"],
  prtPhPerson: ["이름", "Name", "お名前", "姓名", "Nombre", "Nom", "Name", "Nome", "नाम", "Tên", "ชื่อ", "Nama"],
  prtPhPhone: ["010-0000-0000", "+82 10-0000-0000", "090-0000-0000", "+86 138 0000 0000", "+34 600 000 000", "+33 6 00 00 00 00", "+49 170 0000000", "+55 11 90000-0000", "+91 98000 00000", "+84 90 000 0000", "+66 80 000 0000", "+62 812 0000 0000"],
  prtPhEmail: ["email@company.com", "email@company.com", "email@company.com", "email@company.com", "email@empresa.com", "email@societe.com", "mail@firma.de", "email@empresa.com", "email@company.com", "email@congty.com", "email@company.com", "email@perusahaan.com"],
  prtPhMessage: [
    "로봇 기종과 제휴 · 입점 제안 내용을 적어 주세요",
    "Describe the robot model and your partnership or listing proposal",
    "ロボット機種と提携・掲載のご提案内容をご記入ください",
    "请填写机器人型号以及合作或入驻提案",
    "Describe el modelo del robot y tu propuesta",
    "Décrivez le modèle de robot et votre proposition",
    "Beschreibe Robotermodell und dein Angebot",
    "Descreva o modelo do robô e sua proposta",
    "रोबोट मॉडल और अपना प्रस्ताव लिखें",
    "Mô tả mẫu robot và đề nghị của bạn",
    "อธิบายรุ่นหุ่นและข้อเสนอของคุณ",
    "Jelaskan model robot dan proposal Anda",
  ],
  prtSend: ["메일로 보내기", "Send by email", "メールで送る", "用邮件发送", "Enviar por correo", "Envoyer par e-mail", "Per E-Mail senden", "Enviar por e-mail", "ईमेल से भेजें", "Gửi bằng email", "ส่งทางอีเมล", "Kirim lewat email"],
  prtCopyAll: ["문의 내용 + 이메일 복사", "Copy inquiry + email", "内容とメールをコピー", "复制内容 + 邮箱", "Copiar consulta + correo", "Copier la demande + l'e-mail", "Anfrage + E-Mail kopieren", "Copiar consulta + e-mail", "पूछताछ + ईमेल कॉपी करें", "Sao chép nội dung + email", "คัดลอกข้อความ + อีเมล", "Salin isian + email"],
  prtCopied: ["복사했습니다", "Copied", "コピーしました", "已复制", "Copiado", "Copié", "Kopiert", "Copiado", "कॉपी हो गया", "Đã sao chép", "คัดลอกแล้ว", "Tersalin"],
  prtNeed: ["회사명과 담당자를 입력해 주세요", "Please enter the company name and contact person", "会社名と担当者を入力してください", "请填写公司名称和联系人", "Indica la empresa y la persona de contacto", "Indiquez l'entreprise et le contact", "Bitte Unternehmen und Ansprechpartner angeben", "Informe empresa e contato", "कंपनी और संपर्क व्यक्ति भरें", "Nhập tên công ty và người liên hệ", "กรอกชื่อบริษัทและผู้ติดต่อ", "Isi nama perusahaan dan kontak"],
  prtNote: [
    "메일 앱이 열리지 않으면 복사 버튼으로 내용을 복사해 보내 주세요.",
    "If your mail app does not open, use the copy button and send it yourself.",
    "メールアプリが開かない場合は、コピーボタンで内容をコピーしてお送りください。",
    "如果邮件应用没有打开，请用复制按钮复制内容后自行发送。",
    "Si no se abre tu correo, usa el botón de copiar y envíalo tú.",
    "Si l'app mail ne s'ouvre pas, utilisez le bouton copier et envoyez-le vous-même.",
    "Öffnet sich die Mail-App nicht, kopiere den Text und sende selbst.",
    "Se o app de e-mail não abrir, use o botão copiar e envie você mesmo.",
    "मेल ऐप न खुले तो कॉपी बटन से सामग्री कॉपी कर भेजें।",
    "Nếu ứng dụng mail không mở, hãy dùng nút sao chép và tự gửi.",
    "หากอีเมลไม่เปิด ให้ใช้ปุ่มคัดลอกแล้วส่งเอง",
    "Jika aplikasi email tidak terbuka, pakai tombol salin dan kirim sendiri.",
  ],
  prtClose: ["닫기", "Close", "閉じる", "关闭", "Cerrar", "Fermer", "Schließen", "Fechar", "बंद करें", "Đóng", "ปิด", "Tutup"],
  prtMailLabel: ["접수 메일", "Send to", "送信先", "接收邮箱", "Enviar a", "Envoyer à", "Senden an", "Enviar para", "भेजें", "Gửi tới", "ส่งไปที่", "Kirim ke"],
  prtSubject: ["제휴 문의", "Partnership inquiry", "提携のお問い合わせ", "合作咨询", "Consulta de colaboración", "Demande de partenariat", "Partnerschaftsanfrage", "Consulta de parceria", "साझेदारी पूछताछ", "Đề nghị hợp tác", "สอบถามความร่วมมือ", "Permintaan kemitraan"],
};

export type PartnerCopy = Record<string, string>;

const CACHE = new Map<Locale, PartnerCopy>();

export function pc(lang: Locale): PartnerCopy {
  const cached = CACHE.get(lang);
  if (cached) return cached;
  const copy: PartnerCopy = {};
  for (const [key, row] of Object.entries(ROWS)) copy[key] = zip(row)[lang] ?? row[1];
  CACHE.set(lang, copy);
  return copy;
}
