"use client";

import { useEffect } from "react";

/** 익명 방문자 ID — 기기에 한 번 만들어 localStorage에 둔다(개인정보 없음). */
const VISITOR_KEY = "gr_visitor_id";
const SESSION_SENT_KEY = "gr_visit_sent_v1";
const VISITOR_ID_RE = /^[A-Za-z0-9:_-]{8,80}$/;

function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && VISITOR_ID_RE.test(existing)) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `v:${crypto.randomUUID()}`
        : `v:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return "";
  }
}

/**
 * 앱 진입 시 1회 `POST /api/visit`로 방문을 기록한다.
 * - 서버가 KST 날짜 기준으로 visitorId를 중복 제거(UV)하고 페이지뷰(PV)를 센다.
 * - 한 세션(탭)에서는 한 번만 보내 새로고침 연타로 페이지뷰가 부풀지 않게 한다.
 * - 실패해도 앱 화면·기능에는 아무 영향이 없다.
 */
export default function VisitTracker() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_SENT_KEY)) return;
      sessionStorage.setItem(SESSION_SENT_KEY, "1");
    } catch {
      /* sessionStorage가 막힌 환경이면 그대로 진행 */
    }
    const visitorId = getVisitorId();
    if (!visitorId) return;
    void fetch("/api/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ visitorId }),
      cache: "no-store",
      keepalive: true,
    }).catch(() => {
      /* 조용히 무시 */
    });
  }, []);

  return null;
}
