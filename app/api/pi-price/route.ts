import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 5 * 60 * 1000; // 성공 시 5분
const FAILURE_TTL_MS = 30 * 1000; // 실패는 30초만 기억하고 다시 시도
const TIMEOUT_MS = 4500;

type PiPrice = {
  usd: number | null;
  source: string | null;
  fetchedAt: string | null;
};

let cached: { data: PiPrice; at: number } | null = null;

function positiveNumber(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : null;
}

/** OKX 공개 시세 (PI/USDT 마지막 체결가) */
async function fromOkx(): Promise<number | null> {
  const res = await fetch("https://www.okx.com/api/v5/market/ticker?instId=PI-USDT", {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { accept: "application/json" },
  });
  if (!res.ok) return null;
  const json: unknown = await res.json();
  const data = (json as { code?: string; data?: Array<{ last?: string }> }).data;
  const code = (json as { code?: string }).code;
  if (code !== "0" || !Array.isArray(data) || data.length === 0) return null;
  return positiveNumber(data[0]?.last);
}

/** CoinGecko 공개 시세 (pi-network / usd) — OKX가 실패할 때만 */
async function fromCoinGecko(): Promise<number | null> {
  const res = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=pi-network&vs_currencies=usd",
    {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: "application/json" },
    },
  );
  if (!res.ok) return null;
  const json: unknown = await res.json();
  const usd = (json as { "pi-network"?: { usd?: number } })["pi-network"]?.usd;
  return positiveNumber(usd);
}

export async function GET() {
  const now = Date.now();
  if (cached) {
    const ttl = cached.data.usd != null ? CACHE_TTL_MS : FAILURE_TTL_MS;
    if (now - cached.at < ttl) {
      return respond(cached.data, cached.data.usd != null);
    }
  }

  let usd: number | null = null;
  let source: string | null = null;

  try {
    usd = await fromOkx();
    if (usd != null) source = "OKX PI/USDT";
  } catch {
    usd = null;
  }

  if (usd == null) {
    try {
      usd = await fromCoinGecko();
      if (usd != null) source = "CoinGecko pi-network";
    } catch {
      usd = null;
    }
  }

  const data: PiPrice = {
    usd,
    source,
    fetchedAt: usd != null ? new Date().toISOString() : null,
  };
  cached = { data, at: now };
  return respond(data, usd != null);
}

function respond(data: PiPrice, ok: boolean) {
  return NextResponse.json(
    { ok, ...data },
    {
      headers: ok
        ? { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=120" }
        : { "Cache-Control": "no-store" },
    },
  );
}
