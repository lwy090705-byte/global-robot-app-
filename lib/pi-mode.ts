/**
 * Which Pi network this build talks to.
 *
 * One Vercel project serves two Pi apps:
 *   Staging (Testnet)     → global-robot-app.vercel.app / globalrobothub6815.pinet.com
 *   Production (Mainnet)  → global-robot-hub-pi.vercel.app (and its *.pinet.com address)
 *
 * Pi ties an app to the domain it verified, so the same bundle has to pick its
 * network from the host it is served on. Staging is the list below and nothing
 * else: Pi Browser opens the Production app through a *.pinet.com address that
 * is only known after its domain check passes, so an unknown host is treated as
 * Mainnet.
 */
const STAGING_HOSTS = [
  "global-robot-app.vercel.app",
  "globalrobothub6815.pinet.com",
  "localhost",
  "127.0.0.1",
];

function hostOf(host: string | null | undefined): string {
  return (host ?? "").toLowerCase().split(":")[0];
}

export function isStagingHost(host: string | null | undefined): boolean {
  return STAGING_HOSTS.includes(hostOf(host));
}

/**
 * `NEXT_PUBLIC_PI_SANDBOX` still wins when it is set, so a deploy can be forced
 * to one network; otherwise the host decides.
 */
export function isSandbox(host: string | null | undefined): boolean {
  const flag = process.env.NEXT_PUBLIC_PI_SANDBOX;
  if (flag === "false") return false;
  if (flag === "true") return true;
  return isStagingHost(host);
}

/**
 * Server-side API key for the network this host belongs to.
 *
 * Staging keeps `PI_NETWORK_API_KEY` (its Testnet key); every other host uses
 * `PI_NETWORK_API_KEY_MAINNET`. They are deliberately not mixed: an empty
 * result makes the route answer 503 "not configured" instead of calling Pi
 * with the other network's key.
 */
export function piServerKey(host: string | null | undefined): string {
  const key = isSandbox(host)
    ? process.env.PI_NETWORK_API_KEY
    : process.env.PI_NETWORK_API_KEY_MAINNET;
  return typeof key === "string" && key.trim() ? key.trim() : "";
}
