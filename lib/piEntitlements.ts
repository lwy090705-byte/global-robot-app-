import { createHmac, timingSafeEqual } from "node:crypto";
import {
  emptyEntitlements,
  entitlementsOf,
  mergeEntitlements,
  type Entitlements,
  type PiProduct,
} from "./piProducts";
import { piServerKey } from "./pi-mode";

/**
 * Pi 결제 권한(후원자·리포트·프리미엄)을 서버 서명 쿠키로 발급한다 (서버 전용).
 *
 * DB 없이도 사용자가 결제한 권한을 위조할 수 없도록 HMAC-SHA256 서명을 붙인다.
 * 서명 키는 `PI_ENTITLEMENT_SECRET`이 있으면 그것을, 없으면 `PI_NETWORK_API_KEY`에서
 * HKDF처럼 파생한 값을 쓴다(키 자체는 어디에도 노출되지 않는다).
 */

export const ENTITLEMENT_COOKIE = "gr_pi_entitlements_v1";
export const ENTITLEMENT_MAX_AGE = 60 * 60 * 24 * 180; // 180일
const MAX_TRACKED_PAYMENTS = 20;

type Claims = {
  v: 1;
  e: Partial<Record<keyof Entitlements, true>>;
  /** 이미 권한을 발급한 paymentId (멱등 추적용) */
  p: string[];
  iat: number;
};

export type EntitlementReading = {
  entitlements: Entitlements;
  paymentIds: string[];
};

function signingKey(host?: string | null): string | null {
  const secret = process.env.PI_ENTITLEMENT_SECRET;
  if (typeof secret === "string" && secret.trim().length >= 16) return secret.trim();
  // 호스트별 Pi 키에서 파생한다. Testnet·Mainnet 키가 다르므로 파생 키도 따로 가고,
  // 쿠키는 도메인별로 저장되니 서로 섞이지 않는다.
  const apiKey = piServerKey(host);
  if (apiKey) {
    return createHmac("sha256", apiKey)
      .update("global-robot-app/pi-entitlements/v1")
      .digest("hex");
  }
  return null;
}

export function hasEntitlementKey(host?: string | null): boolean {
  return signingKey(host) !== null;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function claimsToEntitlements(claims: Claims): Entitlements {
  const base = emptyEntitlements();
  for (const key of Object.keys(base) as Array<keyof Entitlements>) {
    if (claims.e[key] === true) base[key] = true;
  }
  return base;
}

function parseClaims(raw: string): Claims | null {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    if (record.v !== 1) return null;
    const e = typeof record.e === "object" && record.e !== null ? (record.e as Record<string, unknown>) : {};
    const p = Array.isArray(record.p) ? record.p.filter((x): x is string => typeof x === "string") : [];
    const iat = typeof record.iat === "number" ? record.iat : 0;
    return { v: 1, e: e as Claims["e"], p, iat };
  } catch {
    return null;
  }
}

/** 쿠키 값을 검증해 권한과 처리 이력을 돌려준다. 서명이 틀리면 아무 권한도 주지 않는다. */
export function readEntitlements(
  token: string | undefined | null,
  host?: string | null,
): EntitlementReading {
  const empty: EntitlementReading = { entitlements: emptyEntitlements(), paymentIds: [] };
  if (!token) return empty;
  const key = signingKey(host);
  if (!key) return empty;

  const dot = token.lastIndexOf(".");
  if (dot <= 0 || dot === token.length - 1) return empty;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(payload, key);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return empty;

  const claims = parseClaims(payload);
  if (!claims) return empty;
  return { entitlements: claimsToEntitlements(claims), paymentIds: claims.p };
}

/**
 * 기존 권한에 이번 상품의 권한을 더해 새 서명 쿠키 값을 만든다.
 * 같은 paymentId를 다시 완료해도 권한은 한 번만 생기고 결과는 같다(멱등).
 */
export function issueEntitlements(
  existingToken: string | undefined | null,
  product: PiProduct,
  paymentId: string,
  host?: string | null,
): { token: string; entitlements: Entitlements } | null {
  const key = signingKey(host);
  if (!key) return null;

  const current = readEntitlements(existingToken, host);
  const entitlements = mergeEntitlements(current.entitlements, entitlementsOf([product]));
  const paymentIds = [paymentId, ...current.paymentIds.filter((id) => id !== paymentId)].slice(
    0,
    MAX_TRACKED_PAYMENTS,
  );

  const claims: Claims = {
    v: 1,
    e: {
      ...(entitlements.supporter ? { supporter: true as const } : {}),
      ...(entitlements.report ? { report: true as const } : {}),
      ...(entitlements.premium ? { premium: true as const } : {}),
    },
    p: paymentIds,
    iat: Math.floor(Date.now() / 1000),
  };

  const payload = b64url(JSON.stringify(claims));
  return { token: `${payload}.${sign(payload, key)}`, entitlements };
}

export function entitlementCookieOptions() {
  return {
    httpOnly: true,
    secure: true,
    // Pi Browser는 iframe 안에서 열리므로 cross-site 쿠키가 필요하다.
    sameSite: "none" as const,
    path: "/",
    maxAge: ENTITLEMENT_MAX_AGE,
  };
}
