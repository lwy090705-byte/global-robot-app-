import { NextRequest, NextResponse } from "next/server";
import { ENTITLEMENT_COOKIE, readEntitlements } from "@/lib/piEntitlements";

/**
 * 이 브라우저에 발급된 Pi 결제 권한을 돌려준다.
 * 쿠키는 httpOnly라 클라이언트가 읽을 수 없으므로, 화면 표시용으로 서명을 검증한 결과만 내려준다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  // 서명 키가 호스트의 네트워크(Testnet/Mainnet)에 따라 파생되므로 호스트를 함께 넘긴다.
  const reading = readEntitlements(
    request.cookies.get(ENTITLEMENT_COOKIE)?.value,
    request.headers.get("host"),
  );
  return NextResponse.json(
    { ok: true, entitlements: reading.entitlements },
    { headers: { "Cache-Control": "no-store" } },
  );
}
