// @vegastack site@0.176.0 sha256-8iY1bvrsAKbnI1+cg14t5M1fa4BZ6iQ2+bbXXMEoKq4=

/**
 * site — a site is a bare host name, never an address, so nothing else can be asked for through
 * an app's favicon route (`GET /api/favicon?site=`). Used by site icons (an answer's sources, a
 * connection's logo) and by the app's favicon route, which reads the same host back. No I/O: the
 * browser builds the path, the server checks it with the same function.
 */

const LABEL = "[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?";
const HOST = new RegExp(`^${LABEL}(\\.${LABEL})+$`, "u");

/**
 * A typed site's host, lower-cased and without `www.`; null for anything that isn't one (an
 * address with a path, a port, credentials, an IP address, a single label).
 *
 * @example
 * normalizeSite("WWW.Example.com") // "example.com"
 * normalizeSite("example.com/a")   // null
 */
export function normalizeSite(raw: string): string | null {
  const typed = raw.trim().replace(/\.$/u, "");
  if (!typed || /[/:@?#*\s\\]/u.test(typed)) return null;
  const host = URL.parse(`https://${typed}/`)?.hostname.toLowerCase();
  if (!host || host.length > 255 || host.startsWith("[")) return null;
  // Checked once `www.` is gone: `www.localhost` is a single label, `www.1.2.3.4` an address.
  const site = host.replace(/^www\./u, "");
  if (/^\d+(\.\d+){3}$/u.test(site) || !HOST.test(site)) return null;
  return site;
}

/**
 * The host of a web address (`http`/`https` only), as `normalizeSite` reads it.
 *
 * @example
 * siteOfUrl("https://www.ies.org/standards") // "ies.org"
 */
export function siteOfUrl(href: string): string | null {
  const url = URL.parse(href);
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:"))
    return null;
  return normalizeSite(url.hostname);
}

/**
 * Where a site's icon is served from the app (`/api/favicon?site=`); null when `href` names no
 * site.
 *
 * @example
 * siteIconPath("https://ies.org/a") // "/api/favicon?site=ies.org"
 */
export function siteIconPath(href: string | null | undefined): string | null {
  const site = href ? siteOfUrl(href) : null;
  return site ? `/api/favicon?site=${encodeURIComponent(site)}` : null;
}
