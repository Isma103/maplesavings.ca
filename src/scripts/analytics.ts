// Cookieless, aggregate page analytics (Vercel Web Analytics, first-party script path).
// Privacy rules (see /privacy/ and CLAUDE.md):
//  - Only the page path is sent: query strings and #fragments are removed before sending,
//    because shared scenario links keep calculator inputs in the fragment.
//  - No calculator input, amount or identifier is ever sent. No cookies or local identifiers.
//  - Skipped for Do Not Track / Global Privacy Control, off-production hosts, and the owner
//    (visit any page once with ?analytics=off; ?analytics=on re-enables).
declare global {
  interface Window {
    va?: (...args: unknown[]) => void;
    vaq?: unknown[][];
  }
  interface Navigator { globalPrivacyControl?: boolean }
}

const PRODUCTION_HOSTS = ['maplesavings.ca'];

function optedOut(): boolean {
  try {
    const flag = new URLSearchParams(location.search).get('analytics');
    if (flag === 'off') localStorage.setItem('ms-analytics', 'off');
    if (flag === 'on') localStorage.removeItem('ms-analytics');
    return localStorage.getItem('ms-analytics') === 'off';
  } catch {
    return false;
  }
}

/** Reduce any URL to origin + path. Exported for tests. */
export function sanitizeUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.origin + u.pathname;
  } catch {
    return location.origin + location.pathname;
  }
}

const privacySignal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
if (PRODUCTION_HOSTS.includes(location.hostname) && !privacySignal && !optedOut()) {
  window.va = window.va || ((...args: unknown[]) => { (window.vaq = window.vaq || []).push(args); });
  window.va('beforeSend', (event: { url: string }) => ({ ...event, url: sanitizeUrl(event.url) }));
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.appendChild(s);
}

export {};
