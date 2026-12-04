export type PiPriceState = {
  status: "loading" | "ready" | "failed";
  usd: number | null;
  source: string | null;
  fetchedAt: string | null;
};

export const PI_PRICE_INITIAL: PiPriceState = {
  status: "loading",
  usd: null,
  source: null,
  fetchedAt: null,
};

type ApiResponse = {
  ok?: boolean;
  usd?: number | null;
  source?: string | null;
  fetchedAt?: string | null;
};

/** /api/pi-price 응답을 화면 상태로 바꾼다. 실패하면 usd=null → 환산가를 표시하지 않는다. */
export async function fetchPiPrice(): Promise<PiPriceState> {
  try {
    const res = await fetch("/api/pi-price", { cache: "no-store" });
    if (!res.ok) return { status: "failed", usd: null, source: null, fetchedAt: null };
    const data = (await res.json()) as ApiResponse;
    if (typeof data.usd === "number" && Number.isFinite(data.usd) && data.usd > 0) {
      return {
        status: "ready",
        usd: data.usd,
        source: data.source ?? null,
        fetchedAt: data.fetchedAt ?? null,
      };
    }
    return { status: "failed", usd: null, source: null, fetchedAt: null };
  } catch {
    return { status: "failed", usd: null, source: null, fetchedAt: null };
  }
}
