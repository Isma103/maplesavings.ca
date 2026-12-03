// Cookieless, aggregate analytics: Vercel Web Analytics (page views, first-party script path) and
// Ahrefs Web Analytics (page views, link clicks, and the four funnel events that src/scripts/funnel.ts
// announces: calculator_started, calculator_completed, plan_viewed, referral_clicked, each with
// fixed codes only).
// Privacy rules (see /privacy/ and CLAUDE.md):
//  - Addresses are cut to origin + path before any tool sees them, keeping only our own campaign
//    tags (utm_*): calculators and the home planner's links keep numbers after "#", so the
//    fragment and every other query parameter are removed (src/lib/analytics-privacy.ts).
//  - No calculator input, amount or identifier is ever sent. No cookies or local identifiers.
//  - Nothing loads for Do Not Track / Global Privacy Control, off-production hosts, and the owner
//    (visit any page once with ?analytics=off; ?analytics=on re-enables).
import { cleanUrl, scrubPayload } from '../lib/analytics-privacy';
import type { FunnelDetail } from './funnel';

declare global {
  interface Window {
    va?: (...args: unknown[]) => void;
    vaq?: unknown[][];
    AhrefsAnalytics?: { sendEvent: (name: string, options?: { props?: Record<string, string> }) => void };
  }
  interface Navigator { globalPrivacyControl?: boolean }
}

const PRODUCTION_HOSTS = ['maplesavings.ca'];
/** The Ahrefs project's data-key. Public by design: it is in every page that loads the script. */
const AHREFS_KEY = '6u5BiMxvDy3qzStU7k2YMQ';
const AHREFS_ORIGIN = 'https://analytics.ahrefs.com/';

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

/**
 * Every request to Ahrefs passes through scrubPayload first. Its script reads the address of each
 * clicked link itself (no hook to change it), and the planner's links carry the visitor's numbers
 * after "#". Fails closed: a body that can't be read and cleaned is not sent.
 */
function guardAhrefsRequests() {
  const toAhrefs = (url: string | URL | undefined) => url !== undefined && String(url).startsWith(AHREFS_ORIGIN);

  const proto = XMLHttpRequest.prototype as unknown as {
    open: (this: XMLHttpRequest, ...args: unknown[]) => void;
    send: (this: XMLHttpRequest, body?: unknown) => void;
  };
  const targets = new WeakMap<XMLHttpRequest, string>();
  const open = proto.open;
  const send = proto.send;
  proto.open = function (...args) {
    targets.set(this, String(args[1]));
    return open.apply(this, args);
  };
  proto.send = function (body) {
    if (!toAhrefs(targets.get(this))) return send.call(this, body);
    const clean = typeof body === 'string' ? scrubPayload(body) : null;
    if (clean !== null) send.call(this, clean);
  };

  if (typeof navigator.sendBeacon === 'function') {
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => {
      if (!toAhrefs(url)) return beacon(url, data);
      const text = typeof data === 'string' ? Promise.resolve(data) : data instanceof Blob ? data.text() : Promise.resolve(null);
      text.then((t) => {
        const clean = t === null ? null : scrubPayload(t);
        if (clean !== null) beacon(url, new Blob([clean], { type: 'text/plain' }));
      }).catch(() => {});
      return true;
    };
  }

  const fetchFn = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!toAhrefs(url) || (!(input instanceof Request) && init?.body == null)) return fetchFn(input, init);
    const clean = !(input instanceof Request) && typeof init?.body === 'string' ? scrubPayload(init.body) : null;
    return clean === null ? Promise.resolve(new Response(null, { status: 204 })) : fetchFn(input, { ...init, body: clean });
  };
}

const privacySignal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
if (PRODUCTION_HOSTS.includes(location.hostname) && !privacySignal && !optedOut()) {
  window.va = window.va || ((...args: unknown[]) => { (window.vaq = window.vaq || []).push(args); });
  window.va('beforeSend', (event: { url: string }) => ({ ...event, url: cleanUrl(event.url) }));
  const vercel = document.createElement('script');
  vercel.defer = true;
  vercel.src = '/_vercel/insights/script.js';
  document.head.appendChild(vercel);

  guardAhrefsRequests();
  const ahrefs = document.createElement('script');
  ahrefs.async = true;
  ahrefs.src = `${AHREFS_ORIGIN}analytics.js`;
  ahrefs.setAttribute('data-key', AHREFS_KEY);
  // The address Ahrefs reports for this page (it reads this attribute for every event)
  ahrefs.setAttribute('data-page-location', cleanUrl(location.href));
  document.head.appendChild(ahrefs);

  // Funnel events: sent through Ahrefs' own API (and so through the scrub above). Events from before
  // its script is ready wait in a short queue.
  const queue: FunnelDetail[] = [];
  const send = (d: FunnelDetail) => {
    if (window.AhrefsAnalytics?.sendEvent) window.AhrefsAnalytics.sendEvent(d.name, { props: d.props });
    else if (queue.length < 20) queue.push(d);
  };
  document.addEventListener('ms:analytics', (e) => send((e as CustomEvent<FunnelDetail>).detail));
  document.addEventListener('AhrefsAnalytics-ready', () => queue.splice(0).forEach(send));
}

// No form on this site is ever sent anywhere: the calculators work in the page. Pressing Enter in a
// one-field form would otherwise reload the page with the typed number in its address, and Ahrefs
// reports a form submission with the page's full address (it skips one whose default is prevented).
document.addEventListener('submit', (e) => e.preventDefault(), true);

export {};
