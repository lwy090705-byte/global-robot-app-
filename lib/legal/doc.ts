import type { Locale } from "../types";
import { LOCALES } from "../types";

/**
 * 약관·개인정보처리방침 12개국어 문서.
 *
 * 각 문장을 12개 언어 배열(Row)로 두고 언어별 문서로 풀어 낸다.
 * 값 순서: ko, en, ja, zh, es, fr, de, pt, hi, vi, th, id
 * 여기 적힌 내용은 실제 구현과 맞춰 둔다 —
 *  · 등급·출석·퀴즈·설계는 브라우저 localStorage에만 저장
 *  · Pi 로그인은 서버에서 App Studio/Pi Platform API로 검증(별도 DB 없음)
 *  · 결제 권한은 서명 쿠키(180일)
 *  · 현재 제3자 광고는 게재하지 않으며, 도입 시 고지
 */

export type LegalLang = Locale;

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

export type Row = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

export function zip(row: Row): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((lang, i) => [lang, row[i]])) as Record<Locale, string>;
}

export type DocDef = {
  title: Row;
  intro: Row[];
  sections: { heading: Row; paragraphs?: Row[]; list?: Row[] }[];
  footer: Row;
};

/** 언어별 문서 12벌로 전개한다. */
export function buildDoc(def: DocDef, updated: string): Record<Locale, LegalDoc> {
  const out = {} as Record<Locale, LegalDoc>;
  LOCALES.forEach((lang, i) => {
    out[lang] = {
      title: def.title[i],
      updated,
      intro: def.intro.map((row) => row[i]),
      sections: def.sections.map((section) => ({
        heading: section.heading[i],
        paragraphs: section.paragraphs?.map((row) => row[i]),
        list: section.list?.map((row) => row[i]),
      })),
      footer: def.footer[i],
    };
  });
  return out;
}

/** 약관 화면의 고정 문구 (시행일·언어 선택·안내). */
export const LEGAL_UI = {
  effective: zip([
    "시행일",
    "Effective",
    "施行日",
    "生效日",
    "En vigor",
    "En vigueur",
    "Gültig ab",
    "Em vigor",
    "प्रभावी तिथि",
    "Hiệu lực",
    "มีผลบังคับ",
    "Berlaku",
  ]),
  language: zip([
    "언어",
    "Language",
    "言語",
    "语言",
    "Idioma",
    "Langue",
    "Sprache",
    "Idioma",
    "भाषा",
    "Ngôn ngữ",
    "ภาษา",
    "Bahasa",
  ]),
  notice: zip([
    "이 문서는 12개국어로 제공됩니다. 오른쪽 언어 버튼에서 바꿀 수 있습니다.",
    "This document is available in 12 languages. Switch it with the language button.",
    "この文書は12言語で提供されています。右上の言語ボタンで切り替えられます。",
    "本文件提供 12 种语言版本，可用右上角的语言按钮切换。",
    "Este documento está disponible en 12 idiomas. Cámbialo con el botón de idioma.",
    "Ce document est disponible en 12 langues. Changez avec le bouton de langue.",
    "Dieses Dokument gibt es in 12 Sprachen. Wechsle sie über die Sprachschaltfläche.",
    "Este documento está disponível em 12 idiomas. Troque no botão de idioma.",
    "यह दस्तावेज़ 12 भाषाओं में उपलब्ध है। भाषा बटन से बदलें।",
    "Tài liệu này có 12 ngôn ngữ. Đổi bằng nút ngôn ngữ.",
    "เอกสารนี้มี 12 ภาษา เปลี่ยนได้ที่ปุ่มภาษา",
    "Dokumen ini tersedia dalam 12 bahasa. Ubah lewat tombol bahasa.",
  ]),
  allLangs: zip([
    "12개국어",
    "12 languages",
    "12言語",
    "12 种语言",
    "12 idiomas",
    "12 langues",
    "12 Sprachen",
    "12 idiomas",
    "12 भाषाएँ",
    "12 ngôn ngữ",
    "12 ภาษา",
    "12 bahasa",
  ]),
};
