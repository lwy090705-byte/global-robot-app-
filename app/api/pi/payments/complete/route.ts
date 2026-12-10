import { NextRequest, NextResponse } from "next/server";
import {
  ENTITLEMENT_COOKIE,
  entitlementCookieOptions,
  hasEntitlementKey,
  issueEntitlements,
} from "@/lib/piEntitlements";
import { piServerKey } from "@/lib/pi-mode";
import { hasPiApiKey, settlePiPayment } from "@/lib/piServer";

/**
 * Pi 결제 서버 완료 (user_to_app).
 *
 * 1) Pi에서 결제를 다시 조회해 direction/amount/metadata.productId/txid를 검증한다.
 * 2) 아직 완료가 아니면 /complete 를 호출한다.
 * 3) 성공하면 상품에 해당하는 권한(후원자·리포트·프리미엄)을 서명 쿠키로 발급한다.
 *
 * 멱등성: 이미 개발자 완료 상태인 paymentId는 Pi에 다시 완료 요청을 보내지 않고
 * 같은 권한을 다시 서명해 돌려준다(중복 결제·중복 발급 없음).
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" } as const;

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

function readBody(body: unknown): { paymentId: string; txid: string } {
  const record = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : null;
  const paymentId =
    record && typeof record.paymentId === "string" ? record.paymentId.trim() : "";
  const txid = record && typeof record.txid === "string" ? record.txid.trim().toLowerCase() : "";
  return {
    paymentId: /^[A-Za-z0-9_-]{6,128}$/.test(paymentId) ? paymentId : "",
    txid: /^[a-f0-9]{16,128}$/.test(txid) ? txid : "",
  };
}

export async function POST(request: NextRequest) {
  // 이 요청이 온 호스트의 네트워크(Testnet/Mainnet) 키와 그 키에서 파생한 서명 키를 쓴다.
  const host = request.headers.get("host");
  const apiKey = piServerKey(host);
  if (!hasPiApiKey(apiKey)) return fail("pi_api_key_not_configured", 503);
  if (!hasEntitlementKey(host)) return fail("entitlement_secret_not_configured", 503);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_json", 400);
  }

  const { paymentId, txid } = readBody(body);
  if (!paymentId) return fail("invalid_payment_id", 400);
  if (!txid) return fail("invalid_txid", 400);

  const outcome = await settlePiPayment(paymentId, txid, apiKey);
  if (!outcome.ok) return fail(outcome.error, outcome.status);
  if (!outcome.completed) {
    // Pi 쪽에 아직 txid가 보이지 않는다. SDK가 약 10초 간격으로 다시 호출한다.
    return fail("transaction_not_found", 409);
  }

  const issued = issueEntitlements(
    request.cookies.get(ENTITLEMENT_COOKIE)?.value,
    outcome.product,
    paymentId,
    host,
  );
  if (!issued) return fail("entitlement_secret_not_configured", 503);

  const response = NextResponse.json(
    {
      ok: true,
      completed: true,
      alreadyCompleted: outcome.alreadyCompleted,
      productId: outcome.product.id,
      entitlements: issued.entitlements,
      txid: outcome.alreadyCompleted ? undefined : txid,
    },
    { headers: NO_STORE },
  );
  response.cookies.set({
    name: ENTITLEMENT_COOKIE,
    value: issued.token,
    ...entitlementCookieOptions(),
  });
  return response;
}
