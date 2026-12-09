import { STATUS, t, tx } from "./i18n";
import { photoOf } from "./photos";
import {
  budgetLabel,
  budgetNote,
  checklist,
  purposeLabel,
  recommendRobots,
  type ReportBudget,
  type ReportPurpose,
} from "./report";
import type { Locale } from "./types";

/**
 * 맞춤 로봇 추천 리포트를 실제 PDF 파일로 만든다 (브라우저 안에서, 서버 없이).
 *
 * 12개국어(한글·일본어·중국어·태국어·힌디어 포함)가 깨지지 않도록 글자를 직접 그리는
 * 대신, 기기 글꼴로 캔버스에 문서를 그린 뒤 그 이미지를 PDF 페이지에 넣는다.
 * jsPDF 같은 외부 라이브러리 없이 최소 PDF(1.4) 구조를 직접 조립하므로
 * Pi Browser 인앱 브라우저에서도 새 의존성 없이 Blob 다운로드가 된다.
 *
 * 표준 PDF 글꼴(Helvetica)에는 CJK·태국어·데바나가리 글리프가 없어 글자가 네모(□)로
 * 깨지는 문제가 있으므로, 글꼴을 PDF에 심는 대신 렌더 결과를 이미지로 넣는 방식을 택했다.
 */

const PAGE_W = 794; // A4 96dpi (px)
const PAGE_H = 1123;
const PT_W = 595.28;
const PT_H = 841.89;
const SCALE = 2; // 선명하게 그리기 위한 배율 (PDF 페이지 크기는 그대로)
const MARGIN = 56;
const CONTENT_W = PAGE_W - MARGIN * 2;

const FONT_STACK =
  '"Noto Sans KR","Noto Sans JP","Noto Sans SC","Noto Sans TC","Noto Sans Thai","Noto Sans Devanagari",-apple-system,"Malgun Gothic","Apple SD Gothic Neo","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

type Ctx = CanvasRenderingContext2D;

type Page = {
  canvas: HTMLCanvasElement;
  ctx: Ctx;
  y: number;
};

function font(ctx: Ctx, size: number, weight = 400) {
  ctx.font = `${weight} ${size}px ${FONT_STACK}`;
}

function wrap(ctx: Ctx, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  const paragraphs = String(text ?? "").split("\n");
  for (const paragraph of paragraphs) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    // 한글·일본어·중국어는 띄어쓰기 없이도 줄이 바뀌므로 글자 단위로도 나눠 본다.
    let current = "";
    for (const char of Array.from(paragraph)) {
      const next = current + char;
      if (ctx.measureText(next).width <= maxWidth || current === "") {
        current = next;
      } else {
        lines.push(current);
        current = char.trim() === "" ? "" : char;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [""];
}

function roundedRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    let done = false;
    const finish = (value: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    window.setTimeout(() => finish(null), 4000);
    img.src = src;
  });
}

function drawImageCover(
  ctx: Ctx,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const ratio = w / h;
  const ir = img.width / img.height;
  let sw = img.width;
  let sh = img.height;
  if (ir > ratio) sw = img.height * ratio;
  else sh = img.width / ratio;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.save();
  roundedRect(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

export type ReportPdfOptions = {
  lang: Locale;
  purpose: ReportPurpose;
  budget: ReportBudget;
};

function fileNameFor(lang: Locale, purpose: ReportPurpose): string {
  const today = new Date();
  const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
    today.getDate(),
  ).padStart(2, "0")}`;
  return `global-robot-report-${stamp}-${lang}-${purpose}.pdf`;
}

/** 리포트 PDF를 만들어 Blob으로 돌려준다. */
export async function buildReportPdf(
  options: ReportPdfOptions,
): Promise<{ blob: Blob; fileName: string }> {
  const { lang, purpose, budget } = options;
  const copy = t(lang);
  const picks = recommendRobots(purpose, budget, lang, 3);
  const images = await Promise.all(picks.map((pick) => loadImage(photoOf(pick.robot.id)?.src ?? "")));
  const measureCanvas = document.createElement("canvas");
  const meas = measureCanvas.getContext("2d");
  if (!meas) throw new Error("canvas_2d_unavailable");

  const pages: Page[] = [];
  let page: Page | null = null;
  const contentTop = 96;
  const contentBottom = PAGE_H - 74;

  const newPage = (): Page => {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W * SCALE;
    canvas.height = PAGE_H * SCALE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas_2d_unavailable");
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.textBaseline = "alphabetic";
    const created: Page = { canvas, ctx, y: contentTop };
    pages.push(created);
    page = created;
    return created;
  };

  const ensure = (needed: number) => {
    if (!page) newPage();
    if ((page as Page).y + needed > contentBottom) newPage();
    return page as Page;
  };

  // ── 1페이지 머리글 ──────────────────────────────────────────────
  const first = newPage();
  const ctx0 = first.ctx;
  ctx0.fillStyle = "#0b2550";
  ctx0.fillRect(0, 0, PAGE_W, 10);

  ctx0.fillStyle = "#0b6ea8";
  font(ctx0, 13, 800);
  ctx0.fillText("GLOBAL ROBOT HUB", MARGIN, 58);

  const today = new Date();
  const dateStamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
    today.getDate(),
  ).padStart(2, "0")}`;
  ctx0.fillStyle = "#5f7d9b";
  font(ctx0, 11, 600);
  ctx0.textAlign = "right";
  ctx0.fillText(dateStamp, PAGE_W - MARGIN, 58);
  ctx0.textAlign = "left";

  ctx0.fillStyle = "#0b6ea8";
  font(ctx0, 11, 800);
  ctx0.fillText(tx(copy.piReportKicker, lang).toUpperCase(), MARGIN, 84);

  let y = 116;
  ctx0.fillStyle = "#0a2440";
  font(ctx0, 24, 800);
  for (const line of wrap(ctx0, tx(copy.piReportHeading, lang), CONTENT_W)) {
    ctx0.fillText(line, MARGIN, y);
    y += 31;
  }
  y += 4;
  ctx0.fillStyle = "#33567c";
  font(ctx0, 12, 400);
  for (const line of wrap(ctx0, tx(copy.piReportLead, lang), CONTENT_W)) {
    ctx0.fillText(line, MARGIN, y);
    y += 18;
  }
  y += 10;

  // 조건 상자
  const cond = `${purposeLabel(purpose, lang)} · ${budgetLabel(budget, lang)} · ${budgetNote(
    budget,
    lang,
  )}`;
  font(ctx0, 11.5, 600);
  const condLines = wrap(ctx0, cond, CONTENT_W - 24);
  const condH = condLines.length * 17 + 16;
  const p0 = ensure(condH);
  p0.ctx.fillStyle = "#eef7ff";
  roundedRect(p0.ctx, MARGIN, y, CONTENT_W, condH, 8);
  p0.ctx.fill();
  p0.ctx.strokeStyle = "#c9e2f7";
  p0.ctx.lineWidth = 1;
  roundedRect(p0.ctx, MARGIN, y, CONTENT_W, condH, 8);
  p0.ctx.stroke();
  p0.ctx.fillStyle = "#0b5f92";
  font(p0.ctx, 11.5, 600);
  let cy = y + 20;
  for (const line of condLines) {
    p0.ctx.fillText(line, MARGIN + 12, cy);
    cy += 17;
  }
  p0.y = y + condH + 22;
  y = p0.y;

  // ── 추천 TOP 3 ─────────────────────────────────────────────────
  const sectionTitle = (text: string) => {
    const current = ensure(46);
    current.ctx.fillStyle = "#0a2440";
    font(current.ctx, 14, 800);
    current.ctx.fillText(text, MARGIN, current.y + 12);
    current.ctx.strokeStyle = "#0b6ea8";
    current.ctx.lineWidth = 2;
    current.ctx.beginPath();
    current.ctx.moveTo(MARGIN, current.y + 22);
    current.ctx.lineTo(MARGIN + 34, current.y + 22);
    current.ctx.stroke();
    current.y += 34;
  };

  sectionTitle(tx(copy.piTop3, lang));

  picks.forEach((pick, index) => {
    const robot = pick.robot;
    const photo = photoOf(robot.id);
    const img = images[index];
    const textX = MARGIN + 96;
    const textW = CONTENT_W - 96 - 16;

    // 카드 높이: 오른쪽 글자 블록을 먼저 계산한다.
    font(meas, 15, 800);
    const nameLines = wrap(meas, robot.name, textW);
    font(meas, 11, 400);
    const makerLines = wrap(meas, robot.maker, textW);
    font(meas, 12, 800);
    const priceText = `${STATUS[robot.price.status][lang]} · ${tx(robot.price.amount, lang)}`;
    const priceLines = wrap(meas, priceText, textW);
    font(meas, 11, 400);
    const reasonLines = pick.reasons.flatMap((reason) => wrap(meas, `• ${reason}`, textW));
    const creditText = photo ? tx(photo.credit, lang) : "";

    const textHeight =
      nameLines.length * 19 +
      makerLines.length * 15 +
      4 +
      priceLines.length * 16 +
      6 +
      reasonLines.length * 16 +
      (creditText ? 14 : 0);
    const cardH = Math.max(96, textHeight + 24);

    const current = ensure(cardH + 12);
    const ctx = current.ctx;
    const top = current.y;

    ctx.fillStyle = "#f6fbff";
    roundedRect(ctx, MARGIN, top, CONTENT_W, cardH, 12);
    ctx.fill();
    ctx.strokeStyle = "#d3e6f8";
    ctx.lineWidth = 1;
    roundedRect(ctx, MARGIN, top, CONTENT_W, cardH, 12);
    ctx.stroke();

    // 사진
    if (img) drawImageCover(ctx, img, MARGIN + 12, top + 12, 76, 54);
    else {
      ctx.fillStyle = "#e3f0fb";
      roundedRect(ctx, MARGIN + 12, top + 12, 76, 54, 8);
      ctx.fill();
    }

    // 순번 — 사진 위에 얹어 카드 모서리를 덮는다
    ctx.fillStyle = "#1668d8";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MARGIN + 20, top + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    font(ctx, 11.5, 800);
    ctx.textAlign = "center";
    ctx.fillText(String(index + 1), MARGIN + 20, top + 24);
    ctx.textAlign = "left";

    let ty = top + 30;
    ctx.fillStyle = "#0a2440";
    font(ctx, 15, 800);
    for (const line of nameLines) {
      ctx.fillText(line, textX, ty);
      ty += 19;
    }
    ctx.fillStyle = "#5f7d9b";
    font(ctx, 11, 400);
    for (const line of makerLines) {
      ctx.fillText(line, textX, ty);
      ty += 15;
    }
    ty += 4;
    ctx.fillStyle = "#0b5f92";
    font(ctx, 12, 800);
    for (const line of priceLines) {
      ctx.fillText(line, textX, ty);
      ty += 16;
    }
    ty += 6;
    ctx.fillStyle = "#274766";
    font(ctx, 11, 400);
    for (const line of reasonLines) {
      ctx.fillText(line, textX, ty);
      ty += 16;
    }
    if (creditText) {
      ty += 2;
      ctx.fillStyle = "#7b93ab";
      font(ctx, 8.5, 400);
      ctx.fillText(wrap(ctx, creditText, textW)[0], textX, ty);
    }

    current.y = top + cardH + 12;
  });

  // ── 도입 체크리스트 ────────────────────────────────────────────
  // 체크리스트와 마지막 안내문이 한 장에 함께 들어가도록 미리 자리를 계산한다.
  // (안내문 한 줄만 다음 장에 남는 어색한 페이지를 만들지 않는다.)
  const items = checklist(purpose, lang);
  font(meas, 11.5, 400);
  const itemRows = items.map((item) => {
    const lines = wrap(meas, item, CONTENT_W - 46);
    return { item, lines, rowH: Math.max(30, lines.length * 17 + 14) };
  });
  font(meas, 10, 400);
  const noteLines = wrap(meas, tx(copy.piReportNote, lang), CONTENT_W);
  const noteHeight = noteLines.length * 14 + 26;
  const checkBlockHeight =
    34 + itemRows.reduce((sum, row) => sum + row.rowH + 4, 0) + noteHeight;
  const currentPage = ensure(0);
  if (currentPage.y + checkBlockHeight > contentBottom) newPage();

  sectionTitle(tx(copy.piChecklistTitle, lang));
  itemRows.forEach(({ lines, rowH }) => {
    const current = ensure(rowH + 8);
    const ctx = current.ctx;
    const top = current.y;
    ctx.fillStyle = "#f6fbff";
    roundedRect(ctx, MARGIN, top, CONTENT_W, rowH - 4, 9);
    ctx.fill();
    ctx.strokeStyle = "#d9e9f8";
    ctx.lineWidth = 1;
    roundedRect(ctx, MARGIN, top, CONTENT_W, rowH - 4, 9);
    ctx.stroke();
    ctx.strokeStyle = "#0b6ea8";
    ctx.lineWidth = 1.4;
    roundedRect(ctx, MARGIN + 12, top + 10, 13, 13, 3);
    ctx.stroke();
    ctx.fillStyle = "#274766";
    font(ctx, 11.5, 400);
    let ly = top + 22;
    for (const line of lines) {
      ctx.fillText(line, MARGIN + 36, ly);
      ly += 17;
    }
    current.y = top + rowH + 4;
  });

  // ── 마지막 안내문 ──────────────────────────────────────────────
  const notePage = ensure(noteLines.length * 14 + 30);
  notePage.ctx.fillStyle = "#5f7d9b";
  font(notePage.ctx, 10, 400);
  let ny = notePage.y + 12;
  for (const line of noteLines) {
    notePage.ctx.fillText(line, MARGIN, ny);
    ny += 14;
  }

  // ── 모든 페이지 바닥글 ─────────────────────────────────────────
  pages.forEach((p, i) => {
    const ctx = p.ctx;
    ctx.strokeStyle = "#dbe9f6";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN, PAGE_H - 52);
    ctx.lineTo(PAGE_W - MARGIN, PAGE_H - 52);
    ctx.stroke();
    ctx.fillStyle = "#7b93ab";
    font(ctx, 9.5, 400);
    ctx.fillText("Global Robot Hub · global-robot-app.vercel.app", MARGIN, PAGE_H - 34);
    ctx.textAlign = "right";
    ctx.fillText(`${i + 1} / ${pages.length}`, PAGE_W - MARGIN, PAGE_H - 34);
    ctx.textAlign = "left";
  });

  // ── PDF 조립 ──────────────────────────────────────────────────
  const encoded: { jpeg: Uint8Array; w: number; h: number }[] = [];
  for (const p of pages) {
    const dataUrl = p.canvas.toDataURL("image/jpeg", 0.88);
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    encoded.push({ jpeg: bytes, w: p.canvas.width, h: p.canvas.height });
  }

  return { blob: assemblePdf(encoded), fileName: fileNameFor(lang, purpose) };
}

function assemblePdf(pages: { jpeg: Uint8Array; w: number; h: number }[]): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let length = 0;
  const push = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };

  const pageCount = pages.length;
  const objectCount = 2 + pageCount * 3;
  const offsets: number[] = new Array(objectCount + 1).fill(0);

  push("%PDF-1.4\n");

  const beginObj = (n: number) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
  };
  const endObj = () => push("\nendobj\n");

  beginObj(1);
  push("<< /Type /Catalog /Pages 2 0 R >>");
  endObj();

  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  beginObj(2);
  push(`<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`);
  endObj();

  pages.forEach((page, i) => {
    const pageNo = 3 + i * 3;
    const contentNo = pageNo + 1;
    const imageNo = pageNo + 2;

    beginObj(pageNo);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT_W.toFixed(2)} ${PT_H.toFixed(
        2,
      )}] /Resources << /XObject << /Im0 ${imageNo} 0 R >> /ProcSet [/PDF /ImageC] >> /Contents ${contentNo} 0 R >>`,
    );
    endObj();

    const content = `q\n${PT_W.toFixed(2)} 0 0 ${PT_H.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encoder.encode(content);
    beginObj(contentNo);
    push(`<< /Length ${contentBytes.length} >>\nstream\n`);
    push(contentBytes);
    push("endstream");
    endObj();

    beginObj(imageNo);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${page.w} /Height ${page.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
    );
    push(page.jpeg);
    push("\nendstream");
    endObj();
  });

  const xrefOffset = length;
  const pad10 = (n: number) => String(n).padStart(10, "0");
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f\r\n`;
  for (let n = 1; n <= objectCount; n += 1) {
    xref += `${pad10(offsets[n])} 00000 n\r\n`;
  }
  xref += `trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  push(xref);

  const blob = new Blob(chunks as BlobPart[], { type: "application/pdf" });
  return blob;
}

/**
 * 만든 PDF를 기기에 저장한다.
 * Pi Browser·인앱 웹뷰에서는 <a download>가 막히는 경우가 있어,
 * 그때는 새 창(브라우저 PDF 뷰어)으로 열어 저장 메뉴를 쓸 수 있게 한다.
 */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  let saved = false;
  try {
    const link = document.createElement("a");
    if (typeof link.download === "undefined") throw new Error("no_download_attr");
    link.href = url;
    link.download = fileName;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    saved = true;
  } catch {
    saved = false;
  }
  if (!saved) {
    const opened = window.open(url, "_blank");
    if (!opened) {
      URL.revokeObjectURL(url);
      throw new Error("download_blocked");
    }
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
