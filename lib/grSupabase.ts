/**
 * 서버 전용 Supabase REST 호출 (service role).
 *
 * `@supabase/supabase-js` 의존성 없이 표준 fetch로 PostgREST만 호출한다.
 * 키는 서버 환경변수에만 있고 클라이언트 번들에 들어가지 않는다.
 *
 * 사용하는 테이블·함수는 모두 `gr_` 접두어의 새 오브젝트뿐이다
 * (다른 앱과 공유하는 Supabase 프로젝트의 기존 테이블은 건드리지 않는다).
 */

const TIMEOUT_MS = 10_000;

export type GrSupabaseConfig = { url: string; key: string };

export function grSupabaseConfig(): GrSupabaseConfig | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !key) return null;
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    console.error("[security] NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY must not be set — remove it");
    return null;
  }
  return { url, key };
}

type RpcResult = { ok: true; data: unknown } | { ok: false; error: string; status: number };

export async function grRpc(fn: string, body: Record<string, unknown>): Promise<RpcResult> {
  const config = grSupabaseConfig();
  if (!config) return { ok: false, error: "supabase_not_configured", status: 503 };

  let response: Response;
  try {
    response = await fetch(`${config.url}/rest/v1/rpc/${encodeURIComponent(fn)}`, {
      method: "POST",
      headers: {
        apikey: config.key,
        authorization: `Bearer ${config.key}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "supabase_unreachable", status: 502 };
  }

  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    console.error("[gr-supabase] rpc failed", fn, response.status);
    return { ok: false, error: "supabase_rpc_failed", status: 502 };
  }
  return { ok: true, data: payload };
}
