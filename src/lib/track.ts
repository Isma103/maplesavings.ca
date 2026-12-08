// The first-party visit log: what may be recorded, as pure functions shared by the browser
// (src/scripts/track.ts), the receiving Worker (analytics/worker/) and the tests (tests/track.test.ts).
//
// The privacy rule (CLAUDE.md rule 4, /privacy/): nothing a visitor types, and nothing worked out from
// it, ever leaves the device. So every value below is one of:
//  - a fixed code from a list in this file;
//  - an identifier taken from our own markup (an element's id, a field's id, a data attribute), with
//    any long number masked, because markup never carries a visitor's figure but a future change might;
//  - a page path, a referring host, or one of our own campaign tags;
//  - a count, a duration, a percentage or a bucketed size.
// Never text from the page (buttons and results show the visitor's own figures), never a field's
// value, never an address's fragment or query string, never an IP address (the Worker never reads it).

/** On since the Worker went live (analytics/DEPLOY.md). Set it to false to stop collecting: nothing is then ever sent. */
export const LIVE = true;

/** The version this tracker sends. 2 (2026-12-07) adds real-visitor speed, script errors and the
 *  "any input at all" flag, and stops sending scroll events and click positions. */
export const SCHEMA_VERSION = 2;
/** What the Worker accepts: tabs opened before a deploy keep sending the older format for a while. */
export const ACCEPTED_VERSIONS: readonly number[] = [1, 2];
export const ENDPOINT = '/api/collect';
export const PRODUCTION_HOSTS = ['maplesavings.ca'];
/** Session storage key for the visit record (random id, start time, page count). Gone when the tab closes. */
export const VISIT_KEY = 'ms:visit:1';
/** A visit ends after 30 minutes without a page view or a flush. */
export const VISIT_IDLE_MS = 30 * 60 * 1000;
/** Active time stops counting after this long without any input. */
export const ACTIVE_IDLE_MS = 2 * 60 * 1000;
/** A section, result or button counts as seen after this long in view. */
export const SEEN_DWELL_MS = 1000;
/** A valid answer that stands this long counts as one answer (the funnel's rule, src/lib/funnel.ts). */
export const ANSWER_SETTLE_MS = 1500;
export const MAX_EVENTS_PER_PAGE = 300;
/** How long one page view may stay open and still be recorded (a tab left open over a weekend). */
export const MAX_PAGE_MS = 7 * 24 * 60 * 60 * 1000;
/** Largest page view id: a random whole number, so two tabs that share a visit never share a page view. */
export const MAX_PV = 2_147_483_647;
/** The most pages one visit may count. */
export const MAX_PAGES = 1000;
/** How many of each event one request may carry. The browser sends a referral or outbound click on its
 *  own, right away, and each funnel step once per page; anything beyond these counts is dropped. */
export const EVENT_CAPS: Record<string, number> = {
  session_start: 1, page_view: 1, page_summary: 1, referral_click: 1, outbound_click: 1,
  calculator_started: 1, answer_prompt: 1, answer_valid: 1, calculator_completed: 1, plan_viewed: 1,
  calculator_viewed: 3, result_seen: 3, cta_seen: 3, scroll: 4, js_error: 5,
};
export const MAX_BATCH = 40;
export const MAX_BODY_BYTES = 16 * 1024;

export const DEVICES = ['phone', 'tablet', 'desktop'] as const;
export const REFS = ['none', 'internal', 'external'] as const;
export const FORMS = ['calc', 'room', 'plan'] as const;
export const CLICK_KINDS = ['link', 'button', 'field', 'fold', 'label', 'other'] as const;
export const ACTIONS = ['none', 'click', 'edit', 'scroll'] as const;
/** The same placement codes as src/lib/funnel.ts (MapleGrowth's dictionary). */
export const PLACEMENTS = ['plan_steps', 'result_panel', 'closing_band', 'guide_body', 'disclosure_page', 'footer', 'other'] as const;
export const TOOLS = ['plan', 'fhsa', 'rrsp', 'tfsa', 'take_home', 'tax_refund', 'capital_gains', 'investment', 'province', 'guide', 'none'] as const;

/**
 * Page regions, matched from the clicked or visible element outwards. The first rule an element is
 * inside wins, so inner regions come first. Names come from this list only, never from page text.
 */
export const SECTION_RULES: readonly (readonly [selector: string, key: string])[] = [
  ['#calc-menu, #mobile-menu', 'menu'],
  ['.calc-cta', 'result_cta'],
  ['.mobile-peek', 'peek'],
  ['.calc-insights', 'insights'],
  ['#room .tool-out', 'room_result'],
  ['#room form', 'room_form'],
  ['#room', 'room'],
  ['.tool-out', 'result'],
  ['.plan-answer', 'answer'],
  ['.tool-sec form, #estimate form', 'calc_form'],
  ['.tool-sec', 'calculator'],
  ['#estimate', 'top'],
  ['#plan', 'answer'],
  ['#your-plan', 'plan'],
  ['#which-account', 'accounts'],
  ['.section.tools', 'calculator_list'],
  ['.provinces, .others', 'provinces'],
  ['.faq', 'faq'],
  ['.cta-band', 'closing_band'],
  ['.calc-callout', 'callout'],
  ['.masthead', 'top'],
  ['article', 'article'],
  ['main section', 'content'],
  ['main', 'content'],
  ['header', 'site_header'],
  ['footer', 'footer'],
];
/** Every region key above, plus "other" (a test checks the two lists agree). */
export const SECTIONS = [
  'menu', 'result_cta', 'peek', 'insights', 'room_result', 'room_form', 'room', 'result', 'answer', 'calc_form', 'calculator',
  'top', 'plan', 'accounts', 'calculator_list', 'provinces', 'faq', 'closing_band', 'callout', 'article', 'content',
  'site_header', 'footer', 'other',
] as const;

/** What kind of script error it was: the error's class name if it is one of these, never its message. */
export const ERROR_KINDS = ['Error', 'TypeError', 'ReferenceError', 'RangeError', 'SyntaxError', 'SecurityError', 'NetworkError', 'AbortError', 'promise', 'load', 'other'] as const;
/** Real-visitor speed, as coarse classes: a measurement is recorded as the smallest of these it fits
 *  under (the last one means "more"). LCP and INP in milliseconds, CLS in thousandths. The second and
 *  the fourth of each list are the "good" and "poor" lines Google publishes for the Core Web Vitals. */
export const LCP_BUCKETS = [1500, 2500, 3200, 4000, 6000, 10000] as const;
export const INP_BUCKETS = [100, 200, 350, 500, 1000, 2000] as const;
export const CLS_BUCKETS = [50, 100, 170, 250, 500, 1000] as const;
export const bucketOf = (list: readonly number[], v: number) => list.find((b) => v <= b) ?? list[list.length - 1];

export type PropType = 'key' | 'path' | 'host' | 'utm' | 'lang' | 'int' | 'bool' | 'name' | 'line' | 'col' | readonly string[] | readonly number[];

/** Every event and the only properties it may carry. The Worker drops anything else. */
export const EVENT_SPECS: Record<string, Record<string, PropType>> = {
  session_start: {
    landing: 'path', ref_host: 'host',
    utm_source: 'utm', utm_medium: 'utm', utm_campaign: 'utm', utm_content: 'utm', utm_term: 'utm',
    device: DEVICES, vw: 'int', vh: 'int', lang: 'lang',
  },
  page_view: { ref: REFS, from: 'path', ref_host: 'host' },
  page_summary: {
    active_ms: 'int', scroll_max: 'int', section: SECTIONS, last_action: ACTIONS, last_target: 'key', last_field: 'key',
    fields: 'int', edits: 'int', answers: 'int', clicks: 'int', interactions: 'int', referrals: 'int',
    started: 'bool', completed: 'bool', result_seen: 'bool', cta_seen: 'bool',
    // v2: whether the visitor used a pointer, a key or a touch at all; speed classes; script errors counted
    input: 'bool', lcp: LCP_BUCKETS, inp: INP_BUCKETS, cls: CLS_BUCKETS, errors: 'int',
  },
  // v1 only: v2 sends the deepest scroll with the page summary instead
  scroll: { pct: 'int' },
  section_seen: { section: SECTIONS },
  click: { target: 'key', section: SECTIONS, kind: CLICK_KINDS, x: 'int', y: 'int', rage: 'bool', dead: 'bool' },
  outbound_click: { host: 'host', path: 'path', section: SECTIONS },
  referral_click: {
    placement: PLACEMENTS, section: SECTIONS, scroll: 'int', active_ms: 'int', since_start_ms: 'int', page_n: 'int',
    started: 'bool', completed: 'bool', result_seen: 'bool', visit_result_seen: 'bool',
  },
  calculator_viewed: { form: FORMS },
  calculator_started: {},
  answer_valid: {},
  answer_prompt: {},
  calculator_completed: {},
  plan_viewed: {},
  result_seen: { form: FORMS },
  cta_seen: { placement: PLACEMENTS },
  field_edit: { field: 'key', order: 'int', form: FORMS },
  // v2. Which kind of error, in which of our script files, at which line and column. Never its
  // message or its stack, which can quote what a visitor typed.
  js_error: { kind: ERROR_KINDS, file: 'name', line: 'line', col: 'col' },
};
export type EventName = keyof typeof EVENT_SPECS;
export type Props = Record<string, string | number | boolean>;
/** [name, ms since the page view started, props] */
export type WireEvent = [string, number, Props];
/** One request. `pv` is the page view's random id, `n` its place in the visit (1 for the first page). */
export interface Envelope { v: number; sid: string; pv: number; n: number; path: string; tool: string; sent: number; ev: WireEvent[] }

const YEAR = /^(19|20)\d\d$/;
/** True when a string holds a run of 3 or more digits that isn't a year. */
export function hasLongNumber(s: string): boolean {
  return (s.match(/\d{3,}/g) ?? []).some((run) => !YEAR.test(run));
}
/** An identifier from our markup, safe to send: odd characters dropped first (so "1,234" becomes one
 *  run of digits), then long numbers masked, then capped at 80. */
export function safeKey(s: string): string {
  return s.replace(/[^A-Za-z0-9_.:#>/[\]=-]/g, '').replace(/\d{3,}/g, (run) => (YEAR.test(run) ? run : 'n')).slice(0, 80);
}

const PATTERNS = {
  key: /^[A-Za-z#[][A-Za-z0-9_.:#>/[\]=-]{0,79}$/,
  path: /^\/[a-z0-9/._-]{0,99}$/,
  host: /^(?=.{1,100}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/,
  utm: /^[A-Za-z0-9 _.~+-]{1,100}$/,
  lang: /^[a-z]{2,3}(-[A-Z]{2})?$/,
} as const;
export const MAX_INT = 86_400_000;

/** One property value checked against its type: the clean value, or undefined to drop it. */
export function checkProp(type: PropType, v: unknown): string | number | undefined {
  if (Array.isArray(type)) return (typeof v === 'string' || typeof v === 'number') && (type as readonly (string | number)[]).includes(v) ? v : undefined;
  switch (type) {
    case 'name':
      // a script's file name without its folder, hash or extension: never a URL
      return typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(v) && !hasLongNumber(v) ? v : undefined;
    case 'line':
    case 'col':
      // a position in a source file, nothing larger
      return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= (type === 'line' ? 100_000 : 2_000_000) ? v : undefined;
    case 'int':
      return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_INT ? v : undefined;
    case 'bool':
      return v === true || v === 1 ? 1 : v === false || v === 0 ? 0 : undefined;
    case 'utm':
      // Our own tags may number things (a film's link, `v021-link`); an amount (4 digits or more,
      // years aside) is dropped, since a search's words can end up in utm_term
      return typeof v === 'string' && PATTERNS.utm.test(v) && (v.match(/\d{4,}/g) ?? []).every((run) => YEAR.test(run)) ? v : undefined;
    default: {
      if (typeof v !== 'string' || !PATTERNS[type as 'key' | 'path' | 'host' | 'lang'].test(v)) return undefined;
      return (type === 'key' || type === 'path' || type === 'host') && hasLongNumber(v) ? undefined : v;
    }
  }
}

/** An event's props reduced to what its spec allows, or null when the event name is unknown. */
export function cleanProps(name: string, props: unknown): Record<string, string | number> | null {
  const spec = Object.prototype.hasOwnProperty.call(EVENT_SPECS, name) ? EVENT_SPECS[name] : undefined;
  if (!spec) return null;
  const out: Record<string, string | number> = {};
  if (props && typeof props === 'object' && !Array.isArray(props)) {
    for (const [k, type] of Object.entries(spec)) {
      const v = checkProp(type, (props as Record<string, unknown>)[k]);
      if (v !== undefined) out[k] = v;
    }
  }
  return out;
}

const SID = /^[A-Za-z0-9_-]{16,32}$/;
/** Why a request body was refused, for the health panel's counts (never the body itself). */
export type Refusal = 'size' | 'json' | 'version' | 'shape';
/** A request body checked from top to bottom: the clean envelope, or null to drop the whole request. */
export function parseEnvelope(body: string): Envelope | null {
  const e = readEnvelope(body);
  return typeof e === 'string' ? null : e;
}
/** The same check, saying why a body was refused. */
export function readEnvelope(body: string): Envelope | Refusal {
  if (body.length > MAX_BODY_BYTES) return 'size';
  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return 'json';
  }
  if (!raw || typeof raw !== 'object') return 'json';
  const r = raw as Record<string, unknown>;
  if (typeof r.v !== 'number' || !ACCEPTED_VERSIONS.includes(r.v)) return 'version';
  if (typeof r.sid !== 'string' || !SID.test(r.sid)) return 'shape';
  const whole = (v: unknown, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
  if (!whole(r.pv, MAX_PV) || r.pv < 1 || !whole(r.n, MAX_PAGES) || r.n < 1) return 'shape';
  if (checkProp('path', r.path) === undefined || !(TOOLS as readonly string[]).includes(r.tool as string)) return 'shape';
  if (!whole(r.sent, MAX_PAGE_MS) || !Array.isArray(r.ev) || r.ev.length > MAX_BATCH + 1) return 'shape';
  const ev: WireEvent[] = [];
  const seen: Record<string, number> = {};
  for (const e of r.ev) {
    if (!Array.isArray(e) || typeof e[0] !== 'string' || !whole(e[1], MAX_PAGE_MS)) continue;
    const props = cleanProps(e[0], e[2]);
    if (!props) continue;
    seen[e[0]] = (seen[e[0]] ?? 0) + 1;
    if (seen[e[0]] > (EVENT_CAPS[e[0]] ?? MAX_BATCH)) continue;
    ev.push([e[0], Math.min(e[1], r.sent), props]);
  }
  return { v: r.v, sid: r.sid, pv: r.pv, n: r.n, path: r.path as string, tool: r.tool as string, sent: r.sent, ev };
}

// ---- Browser-side helpers (pure, so they can be tested without a browser) ----

export interface Visit { id: string; start: number; last: number; n: number; seen: 0 | 1 }

/** The visit this page view belongs to: the stored one, or a new one after 30 idle minutes. */
export function nextVisit(stored: string | null, now: number, newId: () => string): { visit: Visit; isNew: boolean } {
  let prev: Visit | null = null;
  try {
    const v = stored ? JSON.parse(stored) : null;
    if (v && typeof v.id === 'string' && SID.test(v.id) && typeof v.start === 'number' && typeof v.last === 'number' && typeof v.n === 'number') prev = v;
  } catch {
    prev = null;
  }
  if (!prev || now - prev.last > VISIT_IDLE_MS || now < prev.last) {
    return { visit: { id: newId(), start: now, last: now, n: 1, seen: 0 }, isNew: true };
  }
  return { visit: { ...prev, last: now, n: prev.n + 1, seen: prev.seen ? 1 : 0 }, isNew: false };
}

/** 22 URL-safe characters from 16 random bytes. Not derived from anything about the visitor. */
export function randomId(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function deviceFor(coarse: boolean, shortSide: number): (typeof DEVICES)[number] {
  if (!coarse) return 'desktop';
  return shortSide < 600 ? 'phone' : 'tablet';
}

/** Window widths that matter to the layout. A width is recorded as the largest of these it reaches, and
 *  a height rounded down to 100 px, so the size groups like screens and can't single a visitor out. */
export const WIDTHS = [0, 320, 360, 375, 390, 414, 430, 480, 600, 768, 1024, 1280, 1440, 1920] as const;
export const widthClass = (px: number) => WIDTHS.filter((w) => px >= w).at(-1) ?? 0;
export const heightClass = (px: number) => Math.max(0, Math.floor(px / 100) * 100);
/** A random page view id (see MAX_PV). */
export const pageId = (r: Uint32Array) => (r[0] % MAX_PV) + 1;

/** A position as a whole percentage, rounded down to `step`. */
export const pctBucket = (part: number, whole: number, step: number) =>
  whole > 0 ? Math.min(100, Math.max(0, Math.floor(((part / whole) * 100) / step) * step)) : 0;

/** "en-ca" → "en-CA"; anything unusual → "". */
export function langCode(raw: string | undefined): string {
  const m = /^([a-zA-Z]{2,3})(?:[-_]([a-zA-Z]{2}))?/.exec(raw ?? '');
  if (!m) return '';
  return m[1].toLowerCase() + (m[2] ? `-${m[2].toUpperCase()}` : '');
}

/** A host as recorded: lower case, without "www.". */
export const hostOf = (h: string) => h.toLowerCase().replace(/^www\./, '');

/** Our campaign tags from a query string, each checked; everything else in it is ignored. */
export function utmFrom(search: string): Props {
  const out: Props = {};
  const q = new URLSearchParams(search);
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = q.get(k)?.trim().slice(0, 100);
    if (v && checkProp('utm', v) !== undefined) out[k] = v;
  }
  return out;
}

/** The path we record for a page: our own paths as they are, the 404 page as "/404/". */
export function pagePath(pathname: string, isNotFound: boolean): string {
  if (isNotFound) return '/404/';
  const p = pathname.toLowerCase();
  return PATTERNS.path.test(p) && !hasLongNumber(p) ? p : '/other/';
}

/** Scroll milestones newly reached, given the previous maximum and the new one. */
export function newMilestones(prevMax: number, max: number): number[] {
  return [25, 50, 75, 100].filter((m) => prevMax < m && max >= m);
}

export interface ClickMark { t: number; x: number; y: number }
/** Rage click: this click is the third or later within 1 s, all within 40 px of it. */
export function isRage(recent: ClickMark[], now: ClickMark): boolean {
  const near = recent.filter((c) => now.t - c.t <= 1000 && Math.abs(c.x - now.x) <= 40 && Math.abs(c.y - now.y) <= 40);
  return near.length >= 2;
}

// ---- The browser's own copies of three checks ----
// The tracker (src/scripts/track.ts) is kept as small as it can be. `pagePath` and `utmFrom` above
// bring `checkProp` and every pattern with them, and ERROR_KINDS its whole list, so the browser uses
// these instead. Each must give exactly what its twin gives: keep them in step (tests/track.test.ts).

const BROWSER_PATH = /^\/[a-z0-9/._-]{0,99}$/;
/** `pagePath`, for the browser. */
export function browserPath(pathname: string, isNotFound?: boolean): string {
  const p = pathname.toLowerCase();
  return isNotFound ? '/404/' : BROWSER_PATH.test(p) && !hasLongNumber(p) ? p : '/other/';
}

const BROWSER_UTM = /^[A-Za-z0-9 _.~+-]{1,100}$/;
/** `utmFrom`, for the browser. */
export function browserUtm(search: string): Props {
  const out: Props = {};
  const q = new URLSearchParams(search);
  for (const tag of ['source', 'medium', 'campaign', 'content', 'term']) {
    const v = q.get(`utm_${tag}`)?.trim().slice(0, 100);
    if (v && BROWSER_UTM.test(v) && (v.match(/\d{4,}/g) ?? []).every((run) => YEAR.test(run))) out[`utm_${tag}`] = v;
  }
  return out;
}

/** An error's class name that is in ERROR_KINDS (those ending in "Error"). */
export const ERROR_NAME = /^(Type|Reference|Range|Syntax|Security|Network|Abort)?Error$/;
