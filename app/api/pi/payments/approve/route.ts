import { NextResponse } from "next/server";
import { piServerKey } from "@/lib/pi-mode";
import { approvePiPayment, fetchPiPayment, hasPiApiKey, verifyPiPayment } from "@/lib/piServer";

/**
 * Pi 결제 서버 승인 (user_to_app).
 *
 * 1) Pi Platform API에서 결제를 다시 조회한다 (클라이언트가 보낸 금액을 믿지 않는다).
 * 2) direction=user_to_app, metadata.productId=서버 카탈로그, amount=카탈로그 금액을 검증한다.
 * 3) 통과하면 /approve 를 호출한다.
 *
 * API 키가 없으면 503을 돌려주고 키 값은 응답·로그에 절대 쓰지 않는다.
 * Staging(Testnet)과 Production(Mainnet)이 같은 프로젝트에서 서로 다른 키를 쓴다.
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

/** 결제 직후 Pi가 몇백 ms 동안 404(payment_not_found)를 돌려줄 때가 있어 5회까지 다시 조회한다 (최대 2.8초 대기). */
const NOT_FOUND_ATTEMPTS = 5;
const NOT_FOUND_DELAY_MS = 700;

async function fetchPiPaymentRetrying(paymentId: string, key: string) {
  let result = await fetchPiPayment(paymentId, key);
  for (let attempt = 1; attempt < NOT_FOUND_ATTEMPTS; attempt += 1) {
    if (result.ok || result.error !== "payment_not_found") return result;
    await new Promise((resolve) => setTimeout(resolve, NOT_FOUND_DELAY_MS));
    result = await fetchPiPayment(paymentId, key);
  }
  return result;
}

export async function POST(request: Request) {
  // 이 요청이 온 호스트의 네트워크(Testnet/Mainnet) 키를 쓴다.
  const apiKey = piServerKey(request.headers.get("host"));
  if (!hasPiApiKey(apiKey)) return fail("pi_api_key_not_configured", 503);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_json", 400);
  }

  const paymentId = readPaymentId(body);
  if (!paymentId) return fail("invalid_payment_id", 400);

  const found = await fetchPiPaymentRetrying(paymentId, apiKey);
  if (!found.ok) return fail(found.error, found.status);

  const check = verifyPiPayment(found.payment);
  if (!check.ok) return fail(check.error, 400);

  const status = found.payment.status ?? {};
  if (status.cancelled || status.user_cancelled) return fail("payment_cancelled", 409);
  if (status.developer_approved) {
    return NextResponse.json(
      { ok: true, approved: true, alreadyApproved: true, productId: check.product.id },
      { headers: NO_STORE },
    );
  }

  const approved = await approvePiPayment(paymentId, apiKey);
  if (!approved.ok) return fail(approved.error, approved.status);

  return NextResponse.json(
    { ok: true, approved: true, productId: check.product.id },
    { headers: NO_STORE },
  );
}
