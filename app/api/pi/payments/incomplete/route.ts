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
 * 미완료 결제 정리.
 *
 * Pi.authenticate 의 onIncompletePaymentFound 가 알려 준 paymentId를 받아,
 * 미승인이면 승인 검증 후 승인하고, txid가 있고 아직 완료가 아니면 완료 처리해
 * 권한을 발급한다. 사용자가 지갑에서 결제를 마쳤는데 앱이 닫혀 완료를 못 한 경우를 구제한다.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" } as const;

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

function readPaymentId(body: unknown): string {
  const record = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : null;
  const value = record && typeof record.paymentId === "string" ? record.paymentId.trim() : "";
  return /^[A-Za-z0-9_-]{6,128}$/.test(value) ? value : "";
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

  const paymentId = readPaymentId(body);
  if (!paymentId) return fail("invalid_payment_id", 400);

  const outcome = await settlePiPayment(paymentId, undefined, apiKey);
  if (!outcome.ok) return fail(outcome.error, outcome.status);

  if (!outcome.completed) {
    // 승인까지는 마쳤고 사용자의 지갑 트랜잭션을 기다리는 상태.
    return NextResponse.json(
      { ok: true, completed: false, approved: outcome.approved, productId: outcome.product.id },
      { headers: NO_STORE },
    );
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
