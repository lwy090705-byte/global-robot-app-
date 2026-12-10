import { findProduct, type PiProduct } from "./piProducts";

/**
 * Pi Platform API 서버 호출 (서버 전용).
 *
 * - 결제 조회·승인·완료는 모두 서버에서만 한다. API 키는 `PI_NETWORK_API_KEY` 환경변수로만 받고
 *   코드·응답·로그에 절대 남기지 않는다.
 * - 클라이언트가 보낸 금액은 신뢰하지 않는다. Pi에서 다시 조회한 PaymentDTO의
 *   direction/amount/metadata.productId를 카탈로그와 대조해 검증한다.
 */

export const PI_API_BASE = "https://api.minepi.com";
const TIMEOUT_MS = 10_000;

export type PiPaymentStatus = {
  developer_approved?: boolean;
  transaction_verified?: boolean;
  developer_completed?: boolean;
  cancelled?: boolean;
  user_cancelled?: boolean;
};

export type PiPayment = {
  identifier?: string;
  user_uid?: string;
  amount?: number | string;
  memo?: string;
  metadata?: Record<string, unknown> | null;
  direction?: string;
  network?: string;
  created_at?: string;
  status?: PiPaymentStatus;
  transaction?: { txid?: string; verified?: boolean } | null;
};

export type PiFailure = { ok: false; error: string; status: number };

/**
 * 이 요청이 쓸 Pi API 키.
 *
 * 같은 Vercel 프로젝트가 Testnet(Staging)과 Mainnet(Production) 두 Pi 앱을 함께
 * 서빙하므로, 라우트가 호스트로 고른 키를 넘겨 준다(`lib/pi-mode.ts`의
 * `piServerKey`). 넘기지 않으면 예전처럼 `PI_NETWORK_API_KEY`(Testnet)를 쓴다.
 */
function apiKey(explicit?: string | null): string | null {
  const candidate =
    typeof explicit === "string" && explicit.trim() ? explicit : process.env.PI_NETWORK_API_KEY;
  return typeof candidate === "string" && candidate.trim() ? candidate.trim() : null;
}

export function hasPiApiKey(explicit?: string | null): boolean {
  return apiKey(explicit) !== null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

async function callPi(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
  explicitKey?: string | null,
): Promise<{ ok: true; payment: PiPayment } | PiFailure> {
  const key = apiKey(explicitKey);
  if (!key) return { ok: false, error: "pi_api_key_not_configured", status: 503 };

  let response: Response;
  try {
    response = await fetch(`${PI_API_BASE}${path}`, {
      method: init.method,
      headers: {
        Authorization: `Key ${key}`,
        accept: "application/json",
        ...(init.body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "pi_network_unreachable", status: 502 };
  }

  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 404) return { ok: false, error: "payment_not_found", status: 404 };
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: "pi_api_key_rejected", status: 502 };
    }
    // Pi가 준 본문은 그대로 흘리지 않는다(내부 정보 노출 방지).
    return { ok: false, error: "pi_api_error", status: 502 };
  }

  const record = asRecord(payload);
  if (!record || typeof record.identifier !== "string") {
    return { ok: false, error: "unexpected_pi_response", status: 502 };
  }
  return { ok: true, payment: record as PiPayment };
}

export function fetchPiPayment(paymentId: string, key?: string | null) {
  return callPi(`/v2/payments/${encodeURIComponent(paymentId)}`, { method: "GET" }, key);
}

export function approvePiPayment(paymentId: string, key?: string | null) {
  return callPi(`/v2/payments/${encodeURIComponent(paymentId)}/approve`, { method: "POST" }, key);
}

export function completePiPayment(paymentId: string, txid: string, key?: string | null) {
  return callPi(
    `/v2/payments/${encodeURIComponent(paymentId)}/complete`,
    { method: "POST", body: { txid } },
    key,
  );
}

export type PaymentCheck = { ok: true; product: PiProduct } | { ok: false; error: string };

/**
 * Pi가 돌려준 결제가 이 앱의 user_to_app 상품과 정확히 일치하는지 확인한다.
 * - direction은 user_to_app 이어야 한다 (app_to_user 지급 결제를 승인하면 안 됨).
 * - productId는 서버 카탈로그에 있어야 한다.
 * - amount는 카탈로그 금액과 같아야 한다 (클라이언트가 보낸 값이 아니라 Pi가 가진 값 기준).
 */
export function verifyPiPayment(payment: PiPayment): PaymentCheck {
  if (payment.direction !== "user_to_app") return { ok: false, error: "invalid_payment_direction" };
  const metadata = asRecord(payment.metadata);
  const product = findProduct(metadata ? metadata.productId : null);
  if (!product) return { ok: false, error: "unknown_product" };
  const amount = Number(payment.amount);
  if (!Number.isFinite(amount) || amount !== product.amount) {
    return { ok: false, error: "amount_mismatch" };
  }
  return { ok: true, product };
}

export function paymentTxid(payment: PiPayment): string {
  const tx = asRecord(payment.transaction);
  return tx && typeof tx.txid === "string" ? tx.txid : "";
}

export type SettleOutcome =
  | {
      ok: true;
      paymentId: string;
      product: PiProduct;
      approved: boolean;
      completed: boolean;
      alreadyCompleted: boolean;
    }
  | PiFailure;

/** 같은 paymentId에 대한 동시 요청을 한 줄로 세워 승인·완료를 두 번 보내지 않는다. */
const inFlight = new Map<string, Promise<SettleOutcome>>();

/**
 * 미완료 결제 정리 겸 승인·완료 처리.
 * 1) Pi에서 결제를 다시 조회해 검증한다.
 * 2) 아직 승인이 아니면 승인한다.
 * 3) 블록체인 txid가 있고 아직 완료가 아니면 완료 처리한다.
 * 4) 이미 개발자 완료 상태면 아무것도 다시 보내지 않고 성공으로 돌려준다(멱등).
 */
export function settlePiPayment(
  paymentId: string,
  txid?: string,
  key?: string | null,
): Promise<SettleOutcome> {
  const existing = inFlight.get(paymentId);
  if (existing) return existing;

  const run = (async (): Promise<SettleOutcome> => {
    const found = await fetchPiPayment(paymentId, key);
    if (!found.ok) return found;

    const payment = found.payment;
    const check = verifyPiPayment(payment);
    if (!check.ok) return { ok: false, error: check.error, status: 400 };

    const status = payment.status ?? {};
    if (status.cancelled || status.user_cancelled) {
      return { ok: false, error: "payment_cancelled", status: 409 };
    }

    let approved = Boolean(status.developer_approved);
    if (!approved) {
      const approvedRes = await approvePiPayment(paymentId, key);
      if (!approvedRes.ok) return approvedRes;
      approved = true;
    }

    if (status.developer_completed) {
      return {
        ok: true,
        paymentId,
        product: check.product,
        approved,
        completed: true,
        alreadyCompleted: true,
      };
    }

    const actualTxid = paymentTxid(payment);
    if (!actualTxid) {
      // 사용자가 아직 지갑에서 트랜잭션을 보내지 않았다. 승인까지만 하고 기다린다.
      return {
        ok: true,
        paymentId,
        product: check.product,
        approved,
        completed: false,
        alreadyCompleted: false,
      };
    }
    // txid는 16진 문자열이라 대소문자 차이로 결제를 막지 않는다.
    if (txid && txid.toLowerCase() !== actualTxid.toLowerCase()) {
      return { ok: false, error: "txid_mismatch", status: 400 };
    }
    const tx = asRecord(payment.transaction);
    if (tx && tx.verified === false) {
      return { ok: false, error: "transaction_not_verified", status: 409 };
    }

    const completedRes = await completePiPayment(paymentId, actualTxid, key);
    if (!completedRes.ok) return completedRes;

    return {
      ok: true,
      paymentId,
      product: check.product,
      approved,
      completed: true,
      alreadyCompleted: false,
    };
  })().finally(() => {
    inFlight.delete(paymentId);
  });

  inFlight.set(paymentId, run);
  return run;
}
