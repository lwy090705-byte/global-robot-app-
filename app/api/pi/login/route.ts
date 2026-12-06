import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Pi 사용자 인증 (표시용 username 확인).
 *
 * 흐름: 클라이언트 Pi.authenticate() → accessToken만 이 라우트로 전달
 *      → ① App Studio 로그인 엔드포인트로 검증 → ② 실패하면 Pi Platform API /v2/me 로 검증
 *      → 통과한 uid/username만 화면에 쓴다.
 *
 * 클라이언트가 함께 보내는 uid·username은 신뢰하지 않으며 body에서 읽지도 않는다.
 * 이 라우트의 성패는 결제와 무관하다 — 결제는 Pi.authenticate의 payments 스코프 인증과
 * 서버의 결제 검증(/api/pi/payments/*)만으로 진행된다. 여기서는 이름 표시만 담당한다.
 */
const APPSTUDIO_LOGIN_URL =
  "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
const PI_ME_URL = "https://api.minepi.com/v2/me";

const SESSION_COOKIE = "pi_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7일
const TIMEOUT_MS = 8000;

type AppStudioUser = { uid: string; username: string };
type VerifyResult =
  | { ok: true; user: AppStudioUser; sessionToken: string | null }
  | { ok: false; status: number; error: string };

const NO_STORE = { "Cache-Control": "no-store" } as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

/**
 * 응답에서 사용자 정보만 뽑는다. 모양이 조금 달라도 uid·username이 둘 다 문자열일 때만 인정.
 * (/v2/me는 최상위에 uid·username을 주고, App Studio는 user·data.user·profile에 담아 준다)
 */
function readUser(payload: Record<string, unknown>): AppStudioUser | null {
  const nested = asRecord(payload.data);
  const candidate =
    asRecord(payload.user) ??
    (nested ? asRecord(nested.user) : null) ??
    asRecord(payload.profile) ??
    payload;
  if (!candidate) return null;

  const uid = typeof candidate.uid === "string" ? candidate.uid.trim() : "";
  const username =
    typeof candidate.username === "string"
      ? candidate.username.trim()
      : typeof candidate.name === "string"
        ? candidate.name.trim()
        : "";
  if (!uid || !username) return null;
  return { uid, username };
}

function readSessionToken(payload: Record<string, unknown>): string | null {
  const nested = asRecord(payload.data);
  const keys = ["sessionToken", "session_token", "sessionId", "token"] as const;
  for (const source of [payload, nested]) {
    if (!source) continue;
    for (const key of keys) {
      const value = source[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
  }
  return null;
}

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  const text = await response.text();
  try {
    return asRecord(JSON.parse(text));
  } catch {
    return null;
  }
}

/** ① App Studio(Convert App)로 등록된 앱의 로그인 엔드포인트. */
async function verifyWithAppStudio(accessToken: string): Promise<VerifyResult> {
  let upstream: Response;
  try {
    upstream = await fetch(APPSTUDIO_LOGIN_URL, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ accessToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, status: 502, error: "appstudio_unreachable" };
  }

  const payload = await readJson(upstream);
  if (!upstream.ok) {
    const rejected = upstream.status === 401 || upstream.status === 403;
    return {
      ok: false,
      status: rejected ? 401 : 502,
      error: rejected ? "appstudio_rejected" : "appstudio_error",
    };
  }

  const user = payload ? readUser(payload) : null;
  if (!user) return { ok: false, status: 502, error: "appstudio_unexpected_response" };
  return { ok: true, user, sessionToken: payload ? readSessionToken(payload) : null };
}

/** ② Pi Platform API 표준 경로 — Bearer accessToken으로 Pioneer 정보를 읽는다. */
async function verifyWithPiMe(accessToken: string): Promise<VerifyResult> {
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

  const payload = await readJson(upstream);
  if (!upstream.ok) {
    const rejected = upstream.status === 401 || upstream.status === 403;
    return {
      ok: false,
      status: rejected ? 401 : 502,
      error: rejected ? "pi_me_rejected" : "pi_me_error",
    };
  }

  const user = payload ? readUser(payload) : null;
  if (!user) return { ok: false, status: 502, error: "pi_me_unexpected_response" };
  return { ok: true, user, sessionToken: null };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_json", 400);
  }

  const record = asRecord(body);
  const accessToken = record && typeof record.accessToken === "string" ? record.accessToken.trim() : "";
  if (!accessToken) return fail("missing_accessToken", 400);

  const studio = await verifyWithAppStudio(accessToken);
  const verified = studio.ok ? studio : await verifyWithPiMe(accessToken);
  if (!verified.ok) {
    const rejected = verified.status === 401;
    return fail(rejected ? "pi_login_rejected" : "pi_login_unavailable", rejected ? 401 : 502);
  }

  const response = NextResponse.json({ ok: true, user: verified.user }, { headers: NO_STORE });
  if (verified.sessionToken) {
    // Pi Browser는 iframe 안에서 열리므로 cross-site 쿠키가 필요하다.
    response.cookies.set({
      name: SESSION_COOKIE,
      value: verified.sessionToken,
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
  }
  return response;
}
