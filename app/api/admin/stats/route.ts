import { NextResponse, type NextRequest } from "next/server";
import { MASTER_COOKIE, readMasterCookie } from "@/lib/masterAuth";
import { grRpc } from "@/lib/grSupabase";
import { VISIT_SOURCES, kstToday, type VisitSource } from "@/lib/visitSource";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

type WindowStats = { daily: number; weekly: number; monthly: number; total: number };
type DayPoint = { date: string; uv: number; pv: number };

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toCount(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0;
}

function parseWindow(raw: unknown): WindowStats {
  const o = asRecord(raw) ?? {};
  return {
    daily: toCount(o.daily),
    weekly: toCount(o.weekly),
    monthly: toCount(o.monthly),
    total: toCount(o.total),
  };
}

function parseStats(raw: unknown, today: string) {
  const o = asRecord(raw) ?? {};
  const rawBySource = asRecord(o.bySource) ?? {};
  const bySource = {} as Record<VisitSource, WindowStats>;
  for (const source of VISIT_SOURCES) {
    bySource[source] = parseWindow(rawBySource[source]);
  }
  const rawSeries = Array.isArray(o.last14) ? o.last14 : [];
  const last14: DayPoint[] = rawSeries.map((item) => {
    const row = asRecord(item) ?? {};
    return {
      date: typeof row.date === "string" ? row.date : "",
      uv: toCount(row.uv),
      pv: toCount(row.pv),
    };
  }).filter((row) => row.date);

  return {
    daily: toCount(o.daily),
    weekly: toCount(o.weekly),
    monthly: toCount(o.monthly),
    total: toCount(o.total),
    pvToday: toCount(o.pv_today),
    pvTotal: toCount(o.pv_total),
    today: typeof o.today === "string" ? o.today : today,
    timezone: typeof o.timezone === "string" ? o.timezone : "Asia/Seoul",
    bySource,
    last14,
  };
}

/**
 * GET /api/admin/stats — 마스터 전용 방문 통계.
 * 서명 쿠키(gr_master)가 없거나 틀리면 401. 통계는 server role로만 조회한다.
 */
export async function GET(request: NextRequest) {
  const session = readMasterCookie(request.cookies.get(MASTER_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "master_session_required" }, { status: 401, headers: NO_STORE });
  }

  const today = kstToday();
  const result = await grRpc("gr_get_stats", { p_today: today });
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status === 503 ? 503 : 502, headers: NO_STORE },
    );
  }

  const row = Array.isArray(result.data) ? result.data[0] : result.data;
  return NextResponse.json(
    { ok: true, username: session.username, stats: parseStats(row, today) },
    { headers: NO_STORE },
  );
}
