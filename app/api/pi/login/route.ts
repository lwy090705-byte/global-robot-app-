import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Pi 사용자 인증 (App Studio 방식).
 *
 * 흐름: 클라이언트 Pi.authenticate() → accessToken만 이 라우트로 전달
 *      → 서버가 App Studio 로그인 엔드포인트에서 검증 → App Studio가 준 user(uid, username)만 신뢰.
 *
 * 클라이언트가 함께 보내는 uid·username은 신뢰하지 않으며 body에서 읽지도 않는다.
 * /v2/me 는 직접 호출하지 않는다 (App Studio 환경의 토큰은 이 엔드포인트로만 검증).
 */
const APPSTUDIO_LOGIN_URL =
  "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";

const SESSION_COOKIE = "pi_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7일
const TIMEOUT_MS = 8000;

type AppStudioUser = { uid: string; username: string };

const NO_STORE = { "Cache-Control": "no-store" } as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

/** App Studio 응답에서 사용자 정보만 뽑는다. 모양이 조금 달라도 uid·username이 둘 다 문자열일 때만 인정. */
function readUser(payload: Record<string, unknown>): AppStudioUser | null {
  const nested = asRecord(payload.data);
  const candidate =
    asRecord(payload.user) ??
    (nested ? asRecord(nested.user) : null) ??
    asRecord(payload.profile);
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
    return fail("appstudio_unreachable", 502);
  }

  const text = await upstream.text();
  let payload: Record<string, unknown> | null = null;
  try {
    payload = asRecord(JSON.parse(text));
  } catch {
    payload = null;
  }

  if (!upstream.ok) {
    const rejected = upstream.status === 401 || upstream.status === 403;
    return fail(rejected ? "pi_auth_rejected" : "appstudio_error", rejected ? 401 : 502);
  }

  const user = payload ? readUser(payload) : null;
  if (!user) return fail("unexpected_appstudio_response", 502);

  const sessionToken = payload ? readSessionToken(payload) : null;
  const response = NextResponse.json({ ok: true, user }, { headers: NO_STORE });
  if (sessionToken) {
    // Pi Browser는 iframe 안에서 열리므로 cross-site 쿠키가 필요하다.
    response.cookies.set({
      name: SESSION_COOKIE,
      value: sessionToken,
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
  }
  return response;
}
