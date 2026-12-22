import { NextResponse, type NextRequest } from "next/server";
import { MASTER_COOKIE, hasAdminPassword, readMasterCookie } from "@/lib/masterAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

/** GET /api/admin/session — 현재 브라우저가 마스터 세션을 가진 경우에만 200. */
export async function GET(request: NextRequest) {
  const session = readMasterCookie(request.cookies.get(MASTER_COOKIE)?.value);
  if (!session) {
    return NextResponse.json(
      { ok: false, master: false, passwordLogin: hasAdminPassword() },
      { status: 401, headers: NO_STORE },
    );
  }
  return NextResponse.json(
    { ok: true, master: true, username: session.username, passwordLogin: hasAdminPassword() },
    { headers: NO_STORE },
  );
}
