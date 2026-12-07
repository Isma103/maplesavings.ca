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

/** Off until the Worker is deployed; see analytics/DEPLOY.md. When false nothing is ever sent. */
export const LIVE = false;

export const SCHEMA_VERSION = 1;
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
export const MAX_BATCH = 40;
export const MAX_BODY_BYTES = 16 * 1024;

export const DEVICES = ['phone', 'tablet', 'desktop'] as const;
export const REFS = ['none', 'internal', 'external'] as const;
export const FORMS = ['calc', 'room', 'plan'] as const;
export const CLICK_KINDS = ['link', 'button', 'field', 'fold', 'label', 'other'] as const;
export const ACTIONS = ['none', 'click', 'edit', 'scroll'] as const;
export const NOTE_KINDS = ['note', 'warn'] as const;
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

export type PropType = 'key' | 'path' | 'host' | 'utm' | 'lang' | 'int' | 'bool' | readonly string[];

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
  },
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
  validation_shown: { field: 'key', kind: NOTE_KINDS },
};
export type EventName = keyof typeof EVENT_SPECS;
export type Props = Record<string, string | number | boolean>;
/** [name, ms since the page view started, props] */
export type WireEvent = [string, number, Props];
export interface Envelope { v: number; sid: string; pv: number; path: string; tool: string; sent: number; ev: WireEvent[] }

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
  path: /^\/[a-z0-9/-]{0,99}$/,
  host: /^(?=.{1,100}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/,
  utm: /^[A-Za-z0-9 _.~+-]{1,100}$/,
  lang: /^[a-z]{2,3}(-[A-Z]{2})?$/,
} as const;
export const MAX_INT = 86_400_000;

/** One property value checked against its type: the clean value, or undefined to drop it. */
export function checkProp(type: PropType, v: unknown): string | number | undefined {
  if (Array.isArray(type)) return typeof v === 'string' && type.includes(v) ? v : undefined;
  switch (type) {
    case 'int':
      return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_INT ? v : undefined;
    case 'bool':
      return v === true || v === 1 ? 1 : v === false || v === 0 ? 0 : undefined;
    case 'utm':
      return typeof v === 'string' && PATTERNS.utm.test(v) ? v : undefined;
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
/** A request body checked from top to bottom: the clean envelope, or null to drop the whole request. */
export function parseEnvelope(body: string): Envelope | null {
  if (body.length > MAX_BODY_BYTES) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== SCHEMA_VERSION || typeof r.sid !== 'string' || !SID.test(r.sid)) return null;
  if (typeof r.pv !== 'number' || !Number.isInteger(r.pv) || r.pv < 1 || r.pv > 10_000) return null;
  if (checkProp('path', r.path) === undefined || !(TOOLS as readonly string[]).includes(r.tool as string)) return null;
  if (checkProp('int', r.sent) === undefined || !Array.isArray(r.ev) || r.ev.length > MAX_BATCH * 2) return null;
  const ev: WireEvent[] = [];
  for (const e of r.ev) {
    if (!Array.isArray(e) || typeof e[0] !== 'string' || checkProp('int', e[1]) === undefined) continue;
    const props = cleanProps(e[0], e[2]);
    if (props) ev.push([e[0], Math.min(e[1] as number, r.sent as number), props]);
  }
  return { v: SCHEMA_VERSION, sid: r.sid, pv: r.pv, path: r.path as string, tool: r.tool as string, sent: r.sent as number, ev };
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

/** A size rounded down to 10 px, so it groups like screens instead of telling them apart. */
export const roundSize = (px: number) => Math.max(0, Math.floor(px / 10) * 10);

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
    if (v && PATTERNS.utm.test(v)) out[k] = v;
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
