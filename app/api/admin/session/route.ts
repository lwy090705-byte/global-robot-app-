import { NextResponse, type NextRequest } from "next/server";
import { MASTER_COOKIE, hasAdminPassword, readMasterCookie } from "@/lib/masterAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

/**
 * GET /api/admin/session — 현재 브라우저가 마스터 세션을 가진지 알려 주는 확인용.
 * 세션이 없으면 200 `{ master: false }` (일반 화면 콘솔에 401 오류가 남지 않게).
 * 실제 통계는 GET /api/admin/stats 가 세션 없으면 401/403 으로 막는다.
 */
export async function GET(request: NextRequest) {
  const session = readMasterCookie(request.cookies.get(MASTER_COOKIE)?.value);
  if (!session) {
    return NextResponse.json(
      { ok: true, master: false, passwordLogin: hasAdminPassword() },
      { headers: NO_STORE },
    );
  }
  return NextResponse.json(
    { ok: true, master: true, username: session.username, passwordLogin: hasAdminPassword() },
    { headers: NO_STORE },
  );
}
