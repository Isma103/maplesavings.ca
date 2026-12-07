// Cookieless, aggregate page views: Vercel Web Analytics (first-party script path). How pages and
// calculators are used is recorded by our own visit log, src/scripts/track.ts (analytics/README.md).
// Privacy rules (see /privacy/ and CLAUDE.md):
//  - Addresses are cut to origin + path before Vercel sees them, keeping only our own campaign
//    tags (utm_*): calculators and the home planner's links keep numbers after "#", so the
//    fragment and every other query parameter are removed (src/lib/analytics-privacy.ts).
//  - No calculator input, amount or identifier is ever sent. No cookies or local identifiers.
//  - Nothing loads for Do Not Track / Global Privacy Control, off-production hosts, and the owner
//    (visit any page once with ?analytics=off; ?analytics=on re-enables).
import { cleanUrl } from '../lib/analytics-privacy';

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

const privacySignal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
if (PRODUCTION_HOSTS.includes(location.hostname) && !privacySignal && !optedOut()) {
  window.va = window.va || ((...args: unknown[]) => { (window.vaq = window.vaq || []).push(args); });
  window.va('beforeSend', (event: { url: string }) => ({ ...event, url: cleanUrl(event.url) }));
  const vercel = document.createElement('script');
  vercel.defer = true;
  vercel.src = '/_vercel/insights/script.js';
  document.head.appendChild(vercel);
}

// No form on this site is ever sent anywhere: the calculators work in the page. Pressing Enter in a
// one-field form would otherwise reload the page with the typed number in its address, where the
// server's request log and any analytics would see it.
document.addEventListener('submit', (e) => e.preventDefault(), true);

export {};
