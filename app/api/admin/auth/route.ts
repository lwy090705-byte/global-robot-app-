import { NextResponse, type NextRequest } from "next/server";
import {
  MASTER_COOKIE,
  MASTER_COOKIE_MAX_AGE,
  checkAdminPassword,
  createMasterCookieValue,
  hasAdminPassword,
  isMasterUsername,
} from "@/lib/masterAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;
const PI_ME_URL = "https://api.minepi.com/v2/me";
const TIMEOUT_MS = 8000;

/** 아주 가벼운 IP 기준 요청 제한. */
const hits = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 30;
const WINDOW_MS = 60_000;

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

function overLimit(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

type PiIdentity = { uid: string; username: string };

/**
 * Pi Browser가 준 accessToken을 Pi Platform API `/v2/me`로 직접 검증한다.
 * 응답의 uid·username만 신뢰한다(클라이언트가 body에 넣은 username은 읽지도 않는다).
 */
async function verifyPiAccessToken(accessToken: string): Promise<
  | { ok: true; user: PiIdentity }
  | { ok: false; status: number; error: string }
> {
  let upstream: Response;
  try {
    upstream = await fetch(PI_ME_URL, {
      method: "GET",
      headers: { authorization: `Bearer ${accessToken}`, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, status: 502, error: "pi_me_unreachable" };
  }

  let payload: Record<string, unknown> | null = null;
  try {
    payload = asRecord(JSON.parse(await upstream.text()));
  } catch {
    payload = null;
  }

  if (!upstream.ok) {
    const rejected = upstream.status === 401 || upstream.status === 403;
    return { ok: false, status: rejected ? 401 : 502, error: rejected ? "pi_token_rejected" : "pi_me_error" };
  }
  if (!payload) return { ok: false, status: 502, error: "pi_me_unexpected_response" };

  const candidate = asRecord(payload.user) ?? asRecord(payload.data) ?? payload;
  const uid = candidate && typeof candidate.uid === "string" ? candidate.uid.trim() : "";
  const username = candidate && typeof candidate.username === "string" ? candidate.username.trim() : "";
  if (!uid || !username) return { ok: false, status: 502, error: "pi_me_unexpected_response" };
  return { ok: true, user: { uid, username } };
}

function issueCookie(response: NextResponse, uid: string, username: string) {
  const value = createMasterCookieValue({
    uid,
    username,
    exp: Math.floor(Date.now() / 1000) + MASTER_COOKIE_MAX_AGE,
  });
  if (!value) return false;
  response.cookies.set({
    name: MASTER_COOKIE,
    value,
    httpOnly: true,
    secure: true,
    // Pi Browser는 iframe(크로스 사이트) 안이므로 SameSite=None + Secure 가 필요하다.
    sameSite: "none",
    path: "/",
    maxAge: MASTER_COOKIE_MAX_AGE,
  });
  return true;
}

/**
 * POST /api/admin/auth
 *  - { accessToken } : Pi 검증(/v2/me) 후 username이 마스터 허용 목록이면 서명 쿠키 발급
 *  - { password }    : (선택) ROBOT_ADMIN_PASSWORD 가 설정된 경우에만 비밀번호 폴백
 */
export async function POST(request: NextRequest) {
  if (overLimit(clientIp(request))) return fail(429, "rate_limited");

  let body: Record<string, unknown> | null = null;
  try {
    body = asRecord(await request.json());
  } catch {
    return fail(400, "invalid_json");
  }
  if (!body) return fail(400, "invalid_json");

  const accessToken = typeof body.accessToken === "string" ? body.accessToken.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (accessToken) {
    const verified = await verifyPiAccessToken(accessToken);
    if (!verified.ok) return fail(verified.status, verified.error);

    if (!isMasterUsername(verified.user.username)) {
      return fail(403, "not_master");
    }

    const response = NextResponse.json(
      { ok: true, master: true, username: verified.user.username.toLowerCase() },
      { headers: NO_STORE },
    );
    if (!issueCookie(response, verified.user.uid, verified.user.username.toLowerCase())) {
      return fail(503, "master_session_secret_missing");
    }
    return response;
  }

  if (password) {
    if (!hasAdminPassword()) return fail(401, "password_login_disabled");
    if (!checkAdminPassword(password)) return fail(401, "wrong_password");

    const response = NextResponse.json({ ok: true, master: true, username: "admin" }, { headers: NO_STORE });
    if (!issueCookie(response, "password", "admin")) {
      return fail(503, "master_session_secret_missing");
    }
    return response;
  }

  return fail(400, "missing_credentials");
}
