import { NextResponse, type NextRequest } from "next/server";

/**
 * Pi verification file, served per domain.
 *
 * Pi asks each app to publish its own key at /validation-key.txt. Staging
 * (Testnet) and Production (Mainnet) run on the same Vercel project, so one
 * static file cannot answer both. Production hosts get the Mainnet key here;
 * every other host falls through to public/validation-key.txt, which stays the
 * Staging key.
 */
const MAINNET_VALIDATION_KEY =
  "b04e5afb42144dfddadbcca1bbd8a94e94b13e0d5617df6500921c7f513bbff5b86efa04bdb38aaaf2ca97eefae329deef9c11a51c4b1932e7dcd5766b77d306";

/** Testnet hosts — keep in sync with STAGING_HOSTS in lib/pi-mode.ts. */
const STAGING_HOSTS = [
  "global-robot-app.vercel.app",
  "globalrobothub6815.pinet.com",
  "localhost",
  "127.0.0.1",
];

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const isStaging = STAGING_HOSTS.includes(host);
  if (!isStaging && request.nextUrl.pathname === "/validation-key.txt") {
    return new NextResponse(MAINNET_VALIDATION_KEY, {
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: "/validation-key.txt" };
