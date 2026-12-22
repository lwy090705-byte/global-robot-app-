import crypto from "node:crypto";

/**
 * Global Robot Hub 마스터(운영자) 세션 — 서버 전용.
 *
 * - 마스터 권한은 오직 서버가 Pi Platform API(`GET https://api.minepi.com/v2/me`)로
 *   확인한 username이 허용 목록(`ROBOT_MASTER_PI_USERNAMES`, 기본 `wylee090705`)에
 *   있을 때만 발급된다. 클라이언트가 보낸 username 문자열은 신뢰하지 않는다.
 * - 세션은 HMAC-SHA256 서명 쿠키(`gr_master`, HttpOnly)로만 유지한다.
 *   서명 비밀키는 서버 환경변수 `ROBOT_MASTER_SESSION_SECRET`에만 있다(없으면 fail closed).
 */

export const MASTER_COOKIE = "gr_master";
export const MASTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7일

/** 환경변수가 비어 있을 때의 기본 마스터 Pi username. */
export const DEFAULT_MASTER_USERNAMES = ["wylee090705"];

/**
 * 허용된 마스터 Pi username 목록(소문자).
 * `ROBOT_MASTER_PI_USERNAMES`(쉼표 구분)가 있으면 그것을, 없으면 기본값을 쓴다.
 */
export function masterUsernames(): string[] {
  const raw = process.env.ROBOT_MASTER_PI_USERNAMES;
  const list = (raw ?? "")
    .split(",")
    .map((value) => value.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
  return list.length ? list : DEFAULT_MASTER_USERNAMES;
}

export function isMasterUsername(username: string | null | undefined): boolean {
  const target = (username ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!target) return false;
  return masterUsernames().includes(target);
}

/** 비밀번호 폴백(선택)이 서버에 설정되어 있는지. 값은 절대 노출하지 않는다. */
export function hasAdminPassword(): boolean {
  const value = process.env.ROBOT_ADMIN_PASSWORD;
  return typeof value === "string" && value.trim().length > 0;
}

/** 설정된 비밀번호와 일치하는지 — 길이·내용 타이밍 안전 비교. */
export function checkAdminPassword(candidate: string): boolean {
  const expected = process.env.ROBOT_ADMIN_PASSWORD;
  if (typeof expected !== "string" || !expected.trim() || typeof candidate !== "string") return false;
  const a = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

function sessionSecret(): string | null {
  const secret = process.env.ROBOT_MASTER_SESSION_SECRET;
  return typeof secret === "string" && secret.trim() ? secret.trim() : null;
}

export function hasSessionSecret(): boolean {
  return sessionSecret() !== null;
}

export type MasterSession = {
  /** Pi 검증이면 Pi uid, 비밀번호 폴백이면 "password" */
  uid: string;
  /** 소문자 Pi username, 비밀번호 폴백이면 "admin" */
  username: string;
  /** 만료 시각(초) */
  exp: number;
};

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(data: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

/** 서명 쿠키 값 만들기: `v1.<payload b64url>.<hmac b64url>` */
export function createMasterCookieValue(session: MasterSession): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const payload = b64url(JSON.stringify({ u: session.uid, n: session.username, exp: session.exp }));
  const data = `v1.${payload}`;
  return `${data}.${sign(data, secret)}`;
}

/** 쿠키 값 검증 → 세션(만료·서명 불일치면 null). */
export function readMasterCookie(cookieValue: string | undefined | null): MasterSession | null {
  if (!cookieValue) return null;
  const secret = sessionSecret();
  if (!secret) return null;
  const parts = cookieValue.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;
  const data = `v1.${parts[1]}`;
  const expected = sign(data, secret);
  const given = parts[2];
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as Record<string, unknown>;
    const uid = typeof parsed.u === "string" ? parsed.u : "";
    const username = typeof parsed.n === "string" ? parsed.n : "";
    const exp = typeof parsed.exp === "number" ? parsed.exp : 0;
    if (!uid || !username || !Number.isFinite(exp)) return null;
    if (exp <= Math.floor(Date.now() / 1000)) return null;
    // Pi 세션은 지금도 허용 목록에 있는 username인지 다시 확인한다(목록에서 빼면 즉시 무효).
    if (username !== "admin" && !isMasterUsername(username)) return null;
    if (username === "admin" && !hasAdminPassword()) return null;
    return { uid, username, exp };
  } catch {
    return null;
  }
}
