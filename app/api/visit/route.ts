import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { grRpc } from "@/lib/grSupabase";
import { classifyVisitSource, kstToday } from "@/lib/visitSource";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;
const VISITOR_ID_RE = /^[A-Za-z0-9:_-]{8,80}$/;

/** 아주 가벼운 IP 기준 요청 제한(인스턴스 메모리, 베스트 에포트). */
const hits = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 240;
const WINDOW_MS = 60_000;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

function overLimit(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 5000) {
      for (const [key, value] of hits) {
        if (value.resetAt <= now) hits.delete(key);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

/**
 * POST /api/visit — 앱 진입 1회를 기록한다.
 *
 * - visitorId(익명, localStorage)는 하루 KST 날짜 기준으로 중복 제거되어 고유 방문(UV)이 된다.
 * - 매 호출은 일일 페이지뷰(PV)를 1 올린다.
 * - 유입 구분은 호스트·User-Agent로 서버가 직접 판별한다(클라이언트 주장 무시).
 * - 기록에 실패해도 앱 화면에는 영향이 없다(이 라우트는 조용히 실패하고 200을 돌려준다).
 */
export async function POST(request: Request) {
  const ip = clientIp(request);
  if (overLimit(ip)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: NO_STORE });
  }

  let body: Record<string, unknown> | null = null;
  try {
    body = asRecord(await request.json());
  } catch {
    body = null;
  }

  const rawId = body && typeof body.visitorId === "string" ? body.visitorId.trim() : "";
  const date = kstToday();
  const source = classifyVisitSource(request.headers.get("host"), request.headers.get("user-agent"));
  // 형식이 맞지 않으면 IP+UA 해시로 대체 — 원본 IP·UA는 저장하지 않는다.
  const visitorId = VISITOR_ID_RE.test(rawId)
    ? rawId
    : `h:${crypto
        .createHash("sha256")
        .update(`${ip}|${request.headers.get("user-agent") ?? ""}`)
        .digest("hex")
        .slice(0, 24)}`;

  const result = await grRpc("gr_track_visit", {
    p_visit_date: date,
    p_visitor_id: visitorId,
    p_source: source,
  });

  if (!result.ok) {
    // 통계 저장소가 아직 준비되지 않았거나 일시 장애여도 앱 동작은 그대로 둔다.
    return NextResponse.json({ ok: false, error: result.error, source, date }, { headers: NO_STORE });
  }

  const row = asRecord(Array.isArray(result.data) ? result.data[0] : result.data) ?? {};
  return NextResponse.json(
    {
      ok: true,
      recorded: row.counted === true,
      pageViews: typeof row.page_views === "number" ? row.page_views : 0,
      source,
      date,
    },
    { headers: NO_STORE },
  );
}
