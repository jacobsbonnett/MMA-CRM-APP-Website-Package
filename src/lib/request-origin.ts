/** Compare against the configured public origin behind production proxies.
 * Development treats localhost and 127.0.0.1 as aliases on the same port.
 * Never trust client-supplied forwarded-host headers for this allowlist.
 */
export function isAllowedOrigin(
  origin: string | null,
  requestUrl: string,
  configuredOrigin?: string,
  development = false,
): boolean {
  if (!origin || origin === "null") return false;
  try {
    const supplied = new URL(origin);
    const expected = new URL(configuredOrigin || requestUrl);
    if (supplied.origin === expected.origin) return true;
    const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);
    return (
      development &&
      !configuredOrigin &&
      loopback.has(supplied.hostname) &&
      loopback.has(expected.hostname) &&
      supplied.protocol === expected.protocol &&
      supplied.port === expected.port
    );
  } catch {
    return false;
  }
}
