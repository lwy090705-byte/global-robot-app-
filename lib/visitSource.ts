/**
 * 방문 유입 구분 — 서버 전용 판별.
 *
 * 클라이언트가 주장하는 값은 쓰지 않고, 요청이 도착한 호스트와 User-Agent로만 나눈다.
 *   - pi_mainnet : Pi 메인넷(7090) 주소 — global-robot-hub-pi.vercel.app / globalrobothub7090.pinet.com
 *   - pi_testnet : Pi 테스트넷(6815) 주소 — global-robot-app.vercel.app / globalrobothub6815.pinet.com
 *   - pi_browser : 그 밖의 주소를 Pi Browser에서 연 경우
 *   - web        : 일반 웹 브라우저
 */
export const VISIT_SOURCES = ["pi_mainnet", "pi_testnet", "pi_browser", "web"] as const;
export type VisitSource = (typeof VISIT_SOURCES)[number];

const MAINNET_HOSTS = ["global-robot-hub-pi.vercel.app", "globalrobothub7090.pinet.com"];
const TESTNET_HOSTS = ["global-robot-app.vercel.app", "globalrobothub6815.pinet.com", "localhost", "127.0.0.1"];

export function isVisitSource(value: unknown): value is VisitSource {
  return typeof value === "string" && (VISIT_SOURCES as readonly string[]).includes(value);
}

export function classifyVisitSource(host: string | null | undefined, userAgent: string | null | undefined): VisitSource {
  const hostname = (host ?? "").toLowerCase().split(":")[0].trim();
  const ua = userAgent ?? "";
  const piBrowser = /PiBrowser|Pi\s?Browser/i.test(ua);
  if (MAINNET_HOSTS.includes(hostname)) return "pi_mainnet";
  if (TESTNET_HOSTS.includes(hostname)) return "pi_testnet";
  if (piBrowser) return "pi_browser";
  return "web";
}

/** KST(Asia/Seoul) 오늘 날짜 — YYYY-MM-DD */
export function kstToday(now: number = Date.now()): string {
  return new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
