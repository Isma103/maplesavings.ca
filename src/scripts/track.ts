// First-party visit log, browser side. The rules and lists are in src/lib/track.ts; the receiving end
// is analytics/worker/ (a Cloudflare Worker writing to D1); what each event means is in analytics/README.md.
//
// What this script reads: which element was clicked (its id or data attributes, never its text), which
// field was used (its id, never its value), what is on screen, the scroll position and timing. It adds
// nothing to the page and changes nothing on it. Every handler is wrapped so a failure here can't
// reach the calculators.
//
// It sends nothing unless all of these hold: LIVE (src/lib/track.ts) or a test's window.__msTrack.force;
// the page is on maplesavings.ca; no Do Not Track or Global Privacy Control signal; not opted out
// (?analytics=off or ?ms_optout=1, kept in localStorage); not an automated browser.
import { scrubPayload } from '../lib/analytics-privacy';
import { placementOf, toolFor } from '../lib/funnel';
import { REFERRAL } from '../lib/site';
import {
  ACTIVE_IDLE_MS, ANSWER_SETTLE_MS, ENDPOINT, LIVE, MAX_BATCH, MAX_EVENTS_PER_PAGE, PRODUCTION_HOSTS, SCHEMA_VERSION,
  SECTION_RULES, SEEN_DWELL_MS, VISIT_KEY,
  deviceFor, hasLongNumber, hostOf, isRage, langCode, newMilestones, nextVisit, pagePath, pctBucket, randomId, roundSize,
  safeKey, utmFrom,
  type ClickMark, type Props, type Visit, type WireEvent,
} from '../lib/track';

declare global {
  interface Window { __msTrack?: { force?: boolean; endpoint?: string; sink?: (body: string) => void } }
  interface Navigator { globalPrivacyControl?: boolean }
}

const test = window.__msTrack;

function optedOut(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    const flag = q.get('analytics');
    if (flag === 'off') localStorage.setItem('ms-analytics', 'off');
    if (flag === 'on') { localStorage.removeItem('ms-analytics'); localStorage.removeItem('ms_optout'); }
    const out = q.get('ms_optout');
    if (out === '1') localStorage.setItem('ms_optout', '1');
    if (out === '0') localStorage.removeItem('ms_optout');
    return localStorage.getItem('ms_optout') !== null || localStorage.getItem('ms-analytics') === 'off';
  } catch {
    return false;
  }
}

function allowed(): boolean {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return false;
  if (optedOut()) return false;
  if (test?.force) return true;
  return LIVE && PRODUCTION_HOSTS.includes(location.hostname) && !navigator.webdriver;
}

/** Wraps a handler so nothing it throws reaches the page or the console. */
const safe = <A extends unknown[]>(fn: (...a: A) => void) => (...a: A) => { try { fn(...a); } catch { /* never surface */ } };

const INTERACTIVE = 'a[href],button,input,select,textarea,label,summary,[role="button"],[role="link"],[tabindex]:not([tabindex="-1"])';
const FIELD = 'input,select,textarea';
const RESULT = '.tool-out,.plan-answer';
const NOTE = '.field-note,.field-warn,[data-rrsp-note],[data-n]';

function start() {
  const endpoint = test?.endpoint ?? ENDPOINT;
  const notFound = Boolean(document.querySelector('meta[name="robots"][content*="noindex"]'));
  const path = pagePath(location.pathname, notFound);
  const tool = notFound ? 'none' : toolFor(location.pathname);
  const now = () => performance.now();

  // The visit: a random id in session storage, gone when the tab closes.
  let store: Storage | null = null;
  try { store = window.sessionStorage; } catch { store = null; }
  const readVisit = () => { try { return store?.getItem(VISIT_KEY) ?? null; } catch { return null; } };
  const saveVisit = (v: Visit) => { try { store?.setItem(VISIT_KEY, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
  const newId = () => randomId(crypto.getRandomValues(new Uint8Array(16)));
  const first = nextVisit(readVisit(), Date.now(), newId);
  let visit = first.visit;
  saveVisit(visit);

  const fresh = (pv: number) => ({
    pv, t0: now(), count: 0, sentFirst: false,
    active: 0, mark: now(), visible: document.visibilityState === 'visible',
    scrollMax: 0, scrolled: false, section: 'other', lastAction: 'none', lastTarget: '', lastField: '', actAt: 0, left: false,
    fields: new Set<string>(), edits: 0, answers: 0, clicks: 0, interactions: 0, referrals: 0,
    started: false, completed: false, resultSeen: false, ctaSeen: false,
    once: new Set<string>(), recent: [] as ClickMark[], rageUntil: 0, lastSig: '',
  });
  let P = fresh(visit.n);
  let queue: WireEvent[] = [];
  const t = () => Math.max(0, Math.round(now() - P.t0));

  const push = (name: string, props: Props = {}) => {
    if (P.count >= MAX_EVENTS_PER_PAGE) return;
    P.count++;
    const clean: Props = {};
    for (const [k, v] of Object.entries(props)) if (v !== '' && v !== undefined) clean[k] = v;
    queue.push([name, t(), clean]);
    if (queue.length >= MAX_BATCH) flush();
  };
  const once = (key: string, fn: () => void) => { if (!P.once.has(key)) { P.once.add(key); fn(); } };

  // Active time: counts while the tab is visible, and stops 2 minutes after the last input.
  const activeMs = () => Math.round(P.visible ? P.active + Math.min(now() - P.mark, ACTIVE_IDLE_MS) : P.active);
  const activity = () => { const n = now(); if (P.visible) P.active += Math.min(n - P.mark, ACTIVE_IDLE_MS); P.mark = n; };

  const summary = (): Props => ({
    active_ms: activeMs(), scroll_max: P.scrollMax, section: P.section, last_action: P.lastAction,
    last_target: P.lastTarget, last_field: P.lastField, fields: P.fields.size, edits: P.edits, answers: P.answers,
    clicks: P.clicks, interactions: P.interactions, referrals: P.referrals,
    started: P.started, completed: P.completed, result_seen: P.resultSeen, cta_seen: P.ctaSeen,
  });

  function send(body: string) {
    test?.sink?.(body);
    const blob = new Blob([body], { type: 'text/plain' });
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(endpoint, blob)) return;
    fetch(endpoint, { method: 'POST', body, keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain' } }).catch(() => {});
  }

  function flush() {
    try {
      const ev = queue.splice(0, MAX_BATCH);
      if (P.sentFirst) {
        const sum = summary();
        const sig = JSON.stringify(sum);
        if (sig !== P.lastSig) {
          P.lastSig = sig;
          const clean: Props = {};
          for (const [k, v] of Object.entries(sum)) if (v !== '') clean[k] = v;
          ev.push(['page_summary', t(), clean]);
        }
      }
      if (!ev.length) return;
      P.sentFirst = true;
      visit = { ...visit, last: Date.now() };
      saveVisit(visit);
      // A second guard: any web address that ever ends up in a payload is cut to origin + path.
      const body = scrubPayload(JSON.stringify({ v: SCHEMA_VERSION, sid: visit.id, pv: P.pv, path, tool, sent: t(), ev }));
      if (body !== null) send(body);
      if (queue.length) flush();
    } catch { /* never surface */ }
  }

  // ---- Where things are ----
  const sectionOf = (el: Element | null): string => {
    if (!el) return 'other';
    for (const [sel, key] of SECTION_RULES) if (el.closest(sel)) return key;
    return 'other';
  };
  const formOf = (el: Element) => (el.closest('#room') ? 'room' : tool === 'plan' ? 'plan' : 'calc');
  const classes = (el: Element) => [...el.classList].filter((c) => /^[a-z][a-z0-9-]*$/.test(c) && !c.startsWith('astro')).slice(0, 2);

  function fieldKey(el: Element): string {
    const f = el as HTMLInputElement;
    const forId = f.getAttribute('data-for');
    const k = el.id || f.name || f.getAttribute('data-c') || (forId ? `${forId}:slider` : '') || `${f.type || el.tagName.toLowerCase()}:${sectionOf(el)}`;
    return safeKey(k);
  }

  function linkKey(a: HTMLAnchorElement): string {
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return `a:${hostOf(u.hostname)}`;
    const anchor = /^#[a-z][a-z-]{0,40}$/.test(u.hash) ? u.hash : '';
    return `a:${pagePath(u.pathname, false)}${anchor}`;
  }

  /** An element as an identifier from our markup. Never its text. */
  function targetKey(el: Element): string {
    const h = el as HTMLElement;
    let key = '';
    if (h.dataset?.placement) key = `cta:${placementOf(h.dataset.placement)}`;
    else if (el.id) key = `#${el.id}`;
    else if (el.closest('summary')) {
      const d = el.closest('details');
      key = `fold:${d?.getAttribute('data-fold') || (d ? classes(d).join('.') : '')}`;
    } else if (el.matches(FIELD)) key = fieldKey(el);
    else if (el instanceof HTMLAnchorElement && el.href) key = linkKey(el);
    else {
      const tag = el.tagName.toLowerCase();
      for (const attr of ['data-s', 'data-out', 'data-for', 'data-c', 'data-peek', 'data-fold', 'data-act-open', 'name']) {
        if (el.hasAttribute(attr)) {
          const v = el.getAttribute(attr);
          key = `${tag}[${attr.replace(/^data-/, '')}${v ? `=${v}` : ''}]`;
          break;
        }
      }
      if (!key) key = [tag, ...classes(el)].join('.');
    }
    return safeKey(key) || el.tagName.toLowerCase();
  }

  function kindOf(el: Element): 'link' | 'button' | 'field' | 'fold' | 'label' | 'other' {
    if (el.closest('summary')) return 'fold';
    if (el.matches('a[href],[role="link"]')) return 'link';
    if (el.matches('button,[role="button"]')) return 'button';
    if (el.matches(FIELD)) return 'field';
    if (el.matches('label')) return 'label';
    return 'other';
  }

  // ---- Seen: a region, a result or a button half in view (or filling half the screen) for 1 s ----
  type Watch = { el: Element; seen: () => void; ready: () => boolean; visible: boolean; done: boolean; timer: number };
  const watches = new Map<Element, Watch[]>();
  const setVisible = (w: Watch, visible: boolean) => {
    w.visible = visible;
    window.clearTimeout(w.timer);
    if (visible && !w.done && w.ready()) {
      w.timer = window.setTimeout(safe(() => {
        if (w.visible && !w.done && w.ready() && document.visibilityState === 'visible') { w.done = true; w.seen(); }
      }), SEEN_DWELL_MS);
    }
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(safe((entries: IntersectionObserverEntry[]) => {
    for (const en of entries) {
      const screen = en.rootBounds?.height || window.innerHeight;
      const visible = en.isIntersecting && (en.intersectionRatio >= 0.5 || en.intersectionRect.height >= screen * 0.5);
      for (const w of watches.get(en.target) ?? []) setVisible(w, visible);
    }
  }), { threshold: [0, 0.25, 0.5, 0.75, 1] }) : null;
  const watch = (el: Element, seen: () => void, ready: () => boolean = () => true) => {
    if (!io) return;
    const w: Watch = { el, seen, ready, visible: false, done: false, timer: 0 };
    const list = watches.get(el);
    if (list) list.push(w); else { watches.set(el, [w]); io.observe(el); }
  };
  const recheck = (sel: string) => { for (const [el, list] of watches) if (el.matches(sel)) for (const w of list) setVisible(w, w.visible); };

  const regions = new Set<Element>();
  for (const [sel] of SECTION_RULES) {
    if (sel === 'main' || sel.startsWith('#calc-menu')) continue;
    document.querySelectorAll(sel).forEach((el) => regions.add(el));
  }
  for (const el of regions) {
    const key = sectionOf(el);
    watch(el, () => once(`sec:${key}`, () => push('section_seen', { section: key })));
  }
  document.querySelectorAll('main form').forEach((form) => {
    const f = formOf(form);
    watch(form, () => once(`view:${f}`, () => push('calculator_viewed', { form: f })));
  });
  document.querySelectorAll(RESULT).forEach((el) => {
    const f = formOf(el);
    watch(el, () => {
      P.resultSeen = true;
      if (!visit.seen) { visit = { ...visit, seen: 1 }; saveVisit(visit); }
      once(`result:${f}`, () => push('result_seen', { form: f }));
    }, () => P.completed);
  });
  document.querySelectorAll(`a[href^="${REFERRAL.href}"]`).forEach((a) => {
    const placement = placementOf((a as HTMLElement).dataset.placement);
    watch(a, () => { P.ctaSeen = true; once(`cta:${placement}`, () => push('cta_seen', { placement })); });
  });

  // ---- Scroll depth and the region in the middle of the screen ----
  const measure = (byUser: boolean) => {
    const height = document.documentElement.scrollHeight;
    const pct = pctBucket(window.scrollY + window.innerHeight, height, 1);
    if (pct > P.scrollMax) {
      for (const m of newMilestones(P.scrollMax, pct)) push('scroll', { pct: m });
      P.scrollMax = pct;
    }
    if (byUser && !P.scrolled) { P.scrolled = true; P.interactions++; }
    P.section = sectionOf(document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2));
  };
  let ticking = false;
  window.addEventListener('scroll', safe(() => {
    activity();
    // A scroll right after a click or an edit is its consequence (a fold opening, a link to a section)
    if (now() - P.actAt > 1000) P.lastAction = 'scroll';
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(safe(() => { ticking = false; measure(true); }));
  }), { passive: true });
  for (const type of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(type, safe(activity), { passive: true, capture: true });

  // ---- Clicks, referral clicks and links to other sites ----
  const onClick = safe((e: MouseEvent) => {
    if (!e.isTrusted || (e.type === 'auxclick' && e.button !== 1)) return;
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    activity();
    const hit = el.closest(INTERACTIVE);
    const target = targetKey(hit ?? el);
    const section = sectionOf(el);
    P.clicks++;
    P.interactions++;
    P.lastAction = 'click';
    P.actAt = now();
    P.lastTarget = target;
    const mark: ClickMark = { t: now(), x: e.clientX, y: e.clientY };
    const rage = isRage(P.recent, mark);
    P.recent = [...P.recent.filter((c) => mark.t - c.t <= 1000), mark];
    const inBurst = rage && mark.t < P.rageUntil;
    if (rage) P.rageUntil = mark.t + 1000;
    if (!inBurst) {
      push('click', {
        target, section, kind: hit ? kindOf(hit) : 'other',
        x: pctBucket(e.clientX, window.innerWidth, 5),
        y: pctBucket(e.pageY, document.documentElement.scrollHeight, 2),
        rage, dead: !hit,
      });
    }
    const link = el.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    if (link.href.startsWith(REFERRAL.href)) {
      P.referrals++;
      push('referral_click', {
        placement: placementOf(link.dataset.placement), section, scroll: P.scrollMax, active_ms: activeMs(),
        since_start_ms: Math.max(0, Date.now() - visit.start), page_n: P.pv,
        started: P.started, completed: P.completed, result_seen: P.resultSeen, visit_result_seen: Boolean(visit.seen),
      });
      flush();
      return;
    }
    const u = new URL(link.href, location.href);
    if ((u.protocol === 'https:' || u.protocol === 'http:') && u.origin !== location.origin) {
      const p = u.pathname.toLowerCase();
      push('outbound_click', { host: hostOf(u.hostname), path: hasLongNumber(p) ? '/other/' : pagePath(p, false), section });
      flush();
    }
  });
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);

  // ---- Fields: which one was used and in what order. Never the value. ----
  const onEdit = safe((e: Event) => {
    if (!e.isTrusted) return;
    const el = e.target instanceof Element ? e.target : null;
    if (!el || !el.matches(FIELD) || !el.closest('main')) return;
    const key = fieldKey(el);
    activity();
    P.edits++;
    P.lastField = key;
    P.lastAction = 'edit';
    P.actAt = now();
    P.lastTarget = key;
    if (el.closest('form')) P.started = true;
    if (!P.fields.has(key)) {
      P.fields.add(key);
      P.interactions++;
      push('field_edit', { field: key, order: P.fields.size, form: formOf(el) });
    }
  });
  document.addEventListener('input', onEdit, true);
  document.addEventListener('change', onEdit, true);

  // ---- Answers: from the calculators' own signal (src/scripts/funnel.ts, resultShown) ----
  let settle = 0;
  document.addEventListener('ms:result', safe((e: Event) => {
    if (!P.started) return;
    window.clearTimeout(settle);
    if (!(e as CustomEvent<{ valid?: boolean }>).detail?.valid) { once('prompt', () => push('answer_prompt')); return; }
    once('valid', () => push('answer_valid'));
    settle = window.setTimeout(() => { P.answers++; }, ANSWER_SETTLE_MS);
  }));
  // The funnel's own events, same definitions as before (src/lib/funnel.ts)
  document.addEventListener('ms:analytics', safe((e: Event) => {
    const name = (e as CustomEvent<{ name?: string }>).detail?.name;
    if (name === 'calculator_started') push('calculator_started');
    else if (name === 'plan_viewed') push('plan_viewed');
    else if (name === 'calculator_completed') {
      P.completed = true;
      push('calculator_completed');
      recheck(RESULT);
    }
  }));

  // ---- Notes and warnings a calculator shows under a field (which one, never its words) ----
  if ('MutationObserver' in window) {
    new MutationObserver(safe((records: MutationRecord[]) => {
      if (!P.edits) return;
      for (const r of records) {
        const el = r.target;
        if (!(el instanceof HTMLElement) || el.hidden || !el.matches(NOTE)) continue;
        const d = el.dataset;
        const field = safeKey(d.note ?? d.warn ?? d.n ?? (el.hasAttribute('data-rrsp-note') ? 'rrsp' : 'field')) || 'field';
        const kind = el.classList.contains('field-warn') ? 'warn' : 'note';
        once(`note:${field}:${kind}`, () => push('validation_shown', { field, kind }));
      }
    })).observe(document.querySelector('main') ?? document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  }

  // ---- Leaving, coming back, and the back/forward cache ----
  document.addEventListener('visibilitychange', safe(() => {
    if (document.visibilityState === 'hidden') {
      activity();
      P.visible = false;
      // Leaving the page fires pagehide first, which has already sent everything
      if (!P.left) { measure(false); flush(); }
    } else {
      P.visible = true;
      P.mark = now();
    }
  }));
  // Where the screen was is measured again here: on arrival a page-to-page transition can hide it
  window.addEventListener('pagehide', safe(() => { activity(); measure(false); P.left = true; flush(); }));
  window.addEventListener('pageshow', safe((e: PageTransitionEvent) => {
    if (!e.persisted) return;
    visit = nextVisit(readVisit(), Date.now(), newId).visit;
    saveVisit(visit);
    P = fresh(visit.n);
    for (const list of watches.values()) for (const w of list) { w.done = false; setVisible(w, w.visible); }
    push('page_view', { ref: 'internal' });
    measure(false);
  }));
  window.setInterval(safe(() => { if (queue.length && document.visibilityState === 'visible') flush(); }), 20000);

  // ---- This page view ----
  let ref: Props = { ref: 'none' };
  try {
    if (document.referrer) {
      const r = new URL(document.referrer);
      ref = r.origin === location.origin ? { ref: 'internal', from: pagePath(r.pathname, false) } : { ref: 'external', ref_host: hostOf(r.hostname) };
    }
  } catch { ref = { ref: 'none' }; }
  if (first.isNew) {
    push('session_start', {
      landing: path,
      ref_host: typeof ref.ref_host === 'string' ? ref.ref_host : '',
      ...utmFrom(location.search),
      device: deviceFor(window.matchMedia('(pointer: coarse)').matches, Math.min(screen.width, screen.height)),
      vw: roundSize(window.innerWidth), vh: roundSize(window.innerHeight),
      lang: langCode(navigator.language),
    });
  }
  push('page_view', ref);
  measure(false);
  const firstFlush = safe(flush);
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(firstFlush, { timeout: 2000 });
  else window.setTimeout(firstFlush, 1000);
}

try {
  if (allowed()) {
    if (document.visibilityState === 'visible') safe(start)();
    else {
      const onVisible = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', onVisible);
        safe(start)();
      };
      document.addEventListener('visibilitychange', onVisible);
    }
  }
} catch { /* never surface */ }

export {};
