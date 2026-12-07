// What an analytics tool may learn from a web address. Pure functions, unit-tested in
// tests/analytics-privacy.test.ts; used by src/scripts/analytics.ts (Vercel) and src/scripts/track.ts (our visit log).
// The rule (CLAUDE.md, /privacy/): no calculator input or amount ever leaves the visitor's device.
// Calculators keep shared numbers after "#" in the address, and the home planner's links carry
// them there too, so every address is cut down to origin + path before it is sent.

/** Campaign tags we write on our own links (Reels, posts). They describe the link, not the visitor. */
const CAMPAIGN_TAG = /^utm_(source|medium|campaign|content|term)$/;

/**
 * Origin + path, plus only our campaign tags (values capped at 100 characters). The fragment and
 * every other query parameter are removed. A relative address is resolved against `base` when
 * given; anything unparseable is cut at its first "?" or "#".
 */
export function cleanUrl(url: string, base?: string): string {
  try {
    const u = new URL(url, base);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return url.split(/[?#]/)[0];
    const kept = new URLSearchParams();
    u.searchParams.forEach((value, key) => {
      if (CAMPAIGN_TAG.test(key)) kept.append(key, value.slice(0, 100));
    });
    const query = kept.toString();
    return u.origin + u.pathname + (query ? `?${query}` : '');
  } catch {
    return url.split(/[?#]/)[0];
  }
}

const ABSOLUTE_URL = /https?:\/\/[^\s"'<>\\]+/gi;

/** A string with every web address inside it cleaned. A string that is itself JSON is cleaned inside. */
function scrubString(s: string): string {
  const t = s.trim();
  if (t.startsWith('{') || t.startsWith('[')) {
    try {
      return JSON.stringify(scrubValue(JSON.parse(t)));
    } catch {
      // not JSON: clean it as text
    }
  }
  if (t.startsWith('/')) return cleanUrl(t);
  return s.replace(ABSOLUTE_URL, (m) => cleanUrl(m));
}

/** Any JSON value with every web address in it cleaned, at any depth. */
export function scrubValue(v: unknown): unknown {
  if (typeof v === 'string') return scrubString(v);
  if (Array.isArray(v)) return v.map(scrubValue);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scrubValue(x)]));
  return v;
}

/** An analytics request body with every address cleaned, or null (send nothing) when it isn't JSON. */
export function scrubPayload(body: string): string | null {
  try {
    return JSON.stringify(scrubValue(JSON.parse(body)));
  } catch {
    return null;
  }
}
