// First-party visit log, browser side. The rules and lists are in src/lib/track.ts; the receiving end
// is analytics/worker/ (a Cloudflare Worker writing to D1); what each event means is in analytics/README.md.
//
// What this script reads: which element was clicked (its id or data attributes, never its text), which
// field was used (its id, never its value), what is on screen, the scroll position, timing, how fast
// the page drew, and which kind of script error happened where (never its message). It adds nothing
// to the page and changes nothing on it. Every handler is wrapped so a failure here can't reach the
// calculators.
//
// It sends nothing unless all of these hold: LIVE (src/lib/track.ts) or a test's window.__msTrack.force;
// the page is on maplesavings.ca; no Do Not Track or Global Privacy Control signal; not opted out
// (?analytics=off or ?ms_optout=1, kept in localStorage); not an automated browser.
//
// Size: the built file is about 5,600 bytes gzipped (2026-12-07). The version before it was larger
// and recorded less. The aim of 5,000 was not met without dropping a measurement (DECISIONS.md).
// Measure it after any change (the chunk in dist/_astro/ that contains "ms:visit:1") and do not let
// it grow. So it is written tightly: a page view's state is plain
// variables, what goes out in the page summary is kept under its wire names (`S`), and it imports
// from src/lib/track.ts only what the browser needs (a function there that touches `checkProp` or
// EVENT_SPECS would bring the Worker's whole dictionary along).
import { scrubPayload } from '../lib/analytics-privacy';
import { placementOf, toolFor } from '../lib/funnel';
import { REFERRAL } from '../lib/site';
import {
  ACTIVE_IDLE_MS, ANSWER_SETTLE_MS, CLS_BUCKETS, ENDPOINT, ERROR_NAME, INP_BUCKETS, LCP_BUCKETS, LIVE, MAX_BATCH,
  MAX_EVENTS_PER_PAGE, PRODUCTION_HOSTS, SCHEMA_VERSION, SECTION_RULES, SEEN_DWELL_MS, VISIT_IDLE_MS, VISIT_KEY,
  browserPath, browserUtm, bucketOf, deviceFor, heightClass, hostOf, isRage, langCode, nextVisit, pageId, pctBucket,
  randomId, safeKey, widthClass,
  type ClickMark, type Props, type Visit, type WireEvent,
} from '../lib/track';

declare global {
  interface Window { __msTrack?: { force?: boolean; sink?: (body: string) => void } }
  interface Navigator { globalPrivacyControl?: boolean }
}

const test = window.__msTrack;
const doc = document;
const loc = location;
const nav = navigator;
const shown = () => doc.visibilityState === 'visible';

function optedOut(): boolean {
  try {
    const q = new URLSearchParams(loc.search);
    const ls = localStorage;
    const flag = q.get('analytics');
    if (flag === 'off') ls.setItem('ms-analytics', 'off');
    if (flag === 'on') ls.removeItem('ms-analytics');
    const out = q.get('ms_optout');
    if (out === '1') ls.setItem('ms_optout', '1');
    if (out === '0') ls.removeItem('ms_optout');
    return ls.getItem('ms_optout') !== null || ls.getItem('ms-analytics') === 'off';
  } catch {
    return true; // storage blocked: an opt-out can't be read, so send nothing
  }
}

/** The tab's own storage and the browser's random numbers both work (a visit needs both). */
function able(): boolean {
  try {
    sessionStorage.getItem(VISIT_KEY);
    return crypto.getRandomValues(new Uint8Array(1)).length === 1 && !!IntersectionObserver;
  } catch {
    return false;
  }
}

function allowed(): boolean {
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return false;
  if (optedOut() || !able()) return false;
  if (test?.force) return true;
  return LIVE && PRODUCTION_HOSTS.includes(loc.hostname) && !nav.webdriver;
}

/** Wraps a handler so nothing it throws reaches the page or the console. */
const safe = <A extends unknown[]>(fn: (...a: A) => void) => (...a: A) => { try { fn(...a); } catch { /* never surface */ } };
/** Listens without ever getting in the page's way: wrapped, passive, and on the way down (so it hears
 *  an event the page stops) unless `bubble` is set. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const on = (target: EventTarget, types: string, fn: (e: any) => void, bubble?: boolean) => {
  for (const type of types.split(' ')) target.addEventListener(type, safe(fn), { capture: !bubble, passive: true });
};

const FIELD = 'input,select,textarea';
const INTERACTIVE = `a[href],button,${FIELD},label,summary,[role=button],[role=link],[tabindex]:not([tabindex="-1"])`;
/** Check boxes, radio buttons and drop-down lists, and their labels. Using one at all can give the
 *  answer away (the refund calculator's only boxes are "65 or older" and the disability tax credit,
 *  both unticked until a visitor ticks one; the TFSA's "resident since" list says when someone came to
 *  Canada), so they are not recorded: no event, no click, never the last field or target. */
const isChoice = (el: Element | null): boolean => {
  if (!el) return false;
  if (el instanceof HTMLLabelElement) return isChoice(el.control);
  if (el instanceof HTMLInputElement) return el.type === 'checkbox' || el.type === 'radio';
  return el instanceof HTMLSelectElement;
};

/** `background`: the page was opened in a tab nobody was looking at, and has only now been shown. */
function start(background: boolean) {
  const notFound = !!doc.querySelector('meta[name=robots][content*=noindex]');
  const path = browserPath(loc.pathname, notFound);
  const tool = notFound ? 'none' : toolFor(loc.pathname);
  const now = () => performance.now();
  const all = (sel: string) => doc.querySelectorAll<HTMLElement>(sel);

  // ---- The visit (a random id in session storage, gone when the tab closes) and this page view ----
  let visit!: Visit;
  let isNew!: boolean;
  let pv!: number;
  let t0!: number;
  let count!: number; // events queued in this page view
  let sent!: boolean;
  let left!: boolean;
  let active!: number;
  let mark!: number;
  let visible!: boolean;
  let actAt!: number; // when the last click or edit was
  let full!: boolean; // "See the full plan" was pressed
  let rageUntil!: number;
  let sig!: string;
  let fields!: Set<string>;
  let had!: Set<string>;
  let recent!: ClickMark[];
  /** The page summary, under its wire names (EVENT_SPECS in src/lib/track.ts). */
  let S!: ReturnType<typeof blank>;
  const blank = () => ({
    scroll_max: 0, section: 'other', last_action: 'none', last_target: '', last_field: '', edits: 0, answers: 0,
    clicks: 0, interactions: 0, referrals: 0, started: false, completed: false, result_seen: false, cta_seen: false,
    input: false, errors: 0,
  });
  const saveVisit = () => { try { sessionStorage.setItem(VISIT_KEY, JSON.stringify(visit)); } catch { /* storage full or blocked */ } };
  /** A new page view: the next one of the stored visit, or the first of a new visit. */
  const open = () => {
    let stored = null;
    try { stored = sessionStorage.getItem(VISIT_KEY); } catch { /* blocked */ }
    // Read before sending what an earlier page view has left: sending marks the visit as active now,
    // which would make a tab back after 30 minutes look as if it had never been away
    if (S) flush();
    ({ visit, isNew } = nextVisit(stored, Date.now(), () => randomId(crypto.getRandomValues(new Uint8Array(16)))));
    saveVisit();
    pv = pageId(crypto.getRandomValues(new Uint32Array(1)));
    t0 = mark = now();
    count = active = actAt = rageUntil = 0;
    sent = left = full = false;
    visible = shown();
    sig = '';
    fields = new Set();
    had = new Set();
    recent = [];
    S = blank();
  };
  const queue: WireEvent[] = [];
  const t = () => Math.max(0, Math.round(now() - t0));

  const push = (name: string, props: Props = {}) => {
    if (count++ >= MAX_EVENTS_PER_PAGE) return;
    queue.push([name, t(), props]);
    if (queue.length >= MAX_BATCH) flush();
  };
  /** True the first time a key is asked for in this page view. */
  const once = (key: string) => !had.has(key) && !!had.add(key);

  // Active time: counts while the tab is visible, and stops 2 minutes after the last input.
  const lap = () => (visible ? Math.min(now() - mark, ACTIVE_IDLE_MS) : 0);
  const activeMs = () => Math.round(active + lap());
  const activity = () => { active += lap(); mark = now(); };

  // ---- Real-visitor speed: three measurements the browser takes itself, sent as coarse classes ----
  // They belong to the first page view of the document, so a page shown again from the back/forward
  // cache, or a tab that starts a new visit, sends none (`speed`).
  let speed = true;
  let lcp = 0;
  let lcpOpen = !background;
  let inp = 0;
  let cls = -1;
  let burst = 0;
  let burstStart = 0;
  let burstEnd = -1e4;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const perf = (type: string, fn: (e: any) => void, more?: object) => {
    try {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) return false;
      new PerformanceObserver(safe((list: PerformanceObserverEntryList) => list.getEntries().forEach(fn))).observe({ type, buffered: true, ...more });
      return true;
    } catch {
      return false; // a browser without it sends nothing
    }
  };
  // Largest contentful paint: the last one before the tab is hidden (the browser itself reports none
  // after the first click, key press or scroll)
  perf('largest-contentful-paint', (e) => { if (lcpOpen) lcp = e.startTime; });
  // Layout shift: the worst burst (shifts less than 1 s apart, 5 s at most), input-driven ones left out
  if (perf('layout-shift', (e) => {
    if (e.hadRecentInput) return;
    if (e.startTime - burstEnd < 1000 && e.startTime - burstStart < 5000) burst += e.value;
    else { burst = e.value; burstStart = e.startTime; }
    burstEnd = e.startTime;
    cls = Math.max(cls, burst);
  })) cls = 0;
  // Interaction to next paint: the slowest click, tap or key press (the browser reports those over 40 ms)
  perf('event', (e) => { if (e.interactionId) inp = Math.max(inp, e.duration); }, { durationThreshold: 40 });

  const depth = () => { S.scroll_max = Math.max(S.scroll_max, pctBucket(scrollY + innerHeight, doc.documentElement.scrollHeight, 1)); };

  function flush() {
    try {
      const ev = queue.splice(0, MAX_BATCH);
      if (sent || left) {
        // The region in the middle of the screen, read when it is sent (on arrival a page-to-page
        // transition can hide it)
        depth();
        S.section = sectionOf(doc.elementFromPoint(innerWidth / 2, innerHeight / 2));
        const sum: Props = { ...S, active_ms: activeMs(), fields: fields.size };
        if (speed) {
          if (lcp) sum.lcp = bucketOf(LCP_BUCKETS, lcp);
          if (inp) sum.inp = bucketOf(INP_BUCKETS, inp);
          if (cls >= 0) sum.cls = bucketOf(CLS_BUCKETS, Math.round(cls * 1000));
        }
        if (sig !== (sig = JSON.stringify(sum))) ev.push(['page_summary', t(), sum]);
      }
      if (!ev.length) return;
      sent = true;
      visit.last = Date.now();
      saveVisit();
      // Empty values are left out. A second guard: any web address that ever ends up in a payload is
      // cut to origin + path.
      const body = scrubPayload(JSON.stringify(
        { v: SCHEMA_VERSION, sid: visit.id, pv, n: visit.n, path, tool, sent: t(), ev },
        (_, v) => (v === '' ? undefined : v),
      ));
      if (body) {
        test?.sink?.(body);
        // Either way the body goes as text/plain, which needs no permission from the server first
        if (!nav.sendBeacon?.(ENDPOINT, body)) fetch(ENDPOINT, { method: 'POST', body, keepalive: true, credentials: 'omit' }).catch(() => {});
      }
      if (queue.length) flush();
    } catch { /* never surface */ }
  }

  // ---- Where things are ----
  const sectionOf = (el: Element | null): string => {
    if (el) for (const [sel, key] of SECTION_RULES) if (el.closest(sel)) return key;
    return 'other';
  };
  const formOf = (el: Element) => (el.closest('#room') ? 'room' : tool === 'plan' ? 'plan' : 'calc');
  const tagOf = (el: Element) => el.tagName.toLowerCase();
  /** An element's first class, as ".one" (Astro's own scoped classes left out). Only the first: it
   *  is the one written in the markup, and later ones can be set by a result ("owing", "text"). */
  const classes = (el: Element) => [...el.classList].filter((c) => /^(?!astro)[a-z][a-z0-9-]*$/.test(c)).slice(0, 1).map((c) => `.${c}`).join('');
  const attr = (el: Element, name: string) => el.getAttribute(name);

  function fieldKey(el: Element): string {
    if (isChoice(el)) return 'choice';
    const f = el as HTMLInputElement;
    const forId = attr(f, 'data-for');
    return safeKey(f.id || f.name || attr(f, 'data-c') || (forId ? `${forId}:slider` : '') || `${f.type || tagOf(f)}:${sectionOf(f)}`);
  }

  /** An element as an identifier from our markup. Never its text. */
  function targetKey(el: Element): string {
    if (isChoice(el)) return 'choice';
    const tag = tagOf(el);
    const placement = attr(el, 'data-placement');
    const fold = el.closest('summary') && el.closest('details');
    let key = '';
    if (placement) key = `cta:${placementOf(placement)}`;
    else if (el.id) key = `#${el.id}`;
    else if (fold) key = `fold:${attr(fold, 'data-fold') || classes(fold).slice(1)}`;
    else if (el.matches(FIELD)) key = fieldKey(el);
    else if (el instanceof HTMLAnchorElement && el.href) {
      const u = new URL(el.href);
      key = `a:${u.origin !== loc.origin ? hostOf(u.hostname) : browserPath(u.pathname) + (/^#[a-z][a-z-]{0,40}$/.test(u.hash) ? u.hash : '')}`;
    } else {
      for (const name of ['s', 'out', 'c', 'peek', 'fold', 'act-open', '']) {
        const v = attr(el, name ? `data-${name}` : 'name');
        if (v !== null) {
          key = `${tag}[${name || 'name'}${v ? `=${v}` : ''}]`;
          break;
        }
      }
      key ||= tag + classes(el);
    }
    return safeKey(key) || tag;
  }

  const kindOf = (el: Element | null) => (!el ? 'other'
    : el.closest('summary') ? 'fold'
    : el.matches('a[href],[role=link]') ? 'link'
    : el.matches('button,[role=button]') ? 'button'
    : el.matches(FIELD) ? 'field'
    : el.matches('label') ? 'label' : 'other');

  // ---- Seen: a region, a result or a button half in view (or filling half the screen) for 1 s ----
  type Watch = { el: Element; seen: () => void; ready?: () => boolean; wait: number; on?: boolean; done?: boolean; timer?: number };
  const watches: Watch[] = [];
  /** Every change to a watch comes through here, so a running timer is always for the present state. */
  const check = (w: Watch) => {
    clearTimeout(w.timer);
    if (w.on && !w.done && (!w.ready || w.ready())) w.timer = setTimeout(safe(() => { if (shown()) { w.done = true; w.seen(); } }), w.wait);
  };
  const recheck = () => watches.forEach(check);
  const io = new IntersectionObserver(safe((entries: IntersectionObserverEntry[]) => {
    for (const en of entries) {
      for (const w of watches) {
        if (w.el === en.target) {
          w.on = en.isIntersecting && (en.intersectionRatio >= 0.5 || en.intersectionRect.height >= (en.rootBounds?.height || innerHeight) * 0.5);
          check(w);
        }
      }
    }
  }), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  const watch = (el: Element, seen: () => void, ready?: () => boolean, wait = SEEN_DWELL_MS) => {
    watches.push({ el, seen, ready, wait });
    io.observe(el);
  };
  /** Sends `name` with one property, once per value, when an element matching `sel` has been seen. */
  const see = (sel: string, name: string, prop: string, of: (el: HTMLElement) => string, note?: () => void, ready?: () => boolean) => {
    all(sel).forEach((el) => {
      const v = of(el);
      watch(el, () => {
        note?.();
        if (once(name + v)) push(name, { [prop]: v });
      }, ready);
    });
  };
  // Every region but the page's body and the menus
  see(SECTION_RULES.map(([sel]) => sel).filter((sel) => !/^(main$|#calc-menu)/.test(sel)).join(), 'section_seen', 'section', sectionOf);
  see('main form', 'calculator_viewed', 'form', formOf);
  see('.tool-out,.plan-answer', 'result_seen', 'form', formOf, () => { S.result_seen = true; visit.seen = 1; }, () => S.completed);
  see(`a[href^="${REFERRAL.href}"]`, 'cta_seen', 'placement', (a) => placementOf(a.dataset.placement), () => { S.cta_seen = true; });
  // The home page's plan, by the funnel's rule (FunnelLatch.planInView in src/lib/funnel.ts): half in
  // view, with no wait, once the visitor has an answer to their own numbers or has pressed "See the
  // full plan". Counted here, once per page view, so a page shown again counts again.
  if (tool === 'plan') all('#your-plan').forEach((el) => watch(el, () => push('plan_viewed'), () => S.completed || full, 0));

  // ---- Scroll depth (the browser sends one scroll event a frame at most) ----
  on(window, 'scroll', () => {
    activity();
    // A scroll right after a click or an edit is its consequence (a fold opening, a link to a section)
    if (now() - actAt > 1000) S.last_action = 'scroll';
    if (once('y')) S.interactions++;
    depth();
  }, true);
  // Any sign of a person at all: a pointer, a key or a touch. A scroll alone is not one (scripts and
  // links to a section scroll too). Only a press, a key or a touch (the types with "d" or "st" in
  // them) keeps active time running.
  on(window, 'pointerdown keydown touchstart pointermove mousemove wheel', (e: Event) => {
    if (e.isTrusted) S.input = true;
    if (/d|st/.test(e.type)) activity();
  });

  // ---- Clicks, referral clicks and links to other sites. Never where on the screen. ----
  on(doc, 'click auxclick', (e: MouseEvent) => {
    const el = e.target;
    if (!e.isTrusted || (e.type === 'auxclick' && e.button !== 1) || !(el instanceof Element)) return;
    activity();
    const hit = el.closest(INTERACTIVE);
    if (isChoice(hit ?? el)) return;
    const section = sectionOf(el);
    const target = S.last_target = targetKey(hit ?? el);
    S.clicks++;
    S.interactions++;
    S.last_action = 'click';
    // The position stays here: it only tells a burst of clicks on one spot from clicks around the page
    const click: ClickMark = { t: actAt = now(), x: e.clientX, y: e.clientY };
    const rage = isRage(recent, click);
    recent = [...recent.filter((c) => click.t - c.t <= 1000), click];
    // A burst is one rage event, not a row for each click of it
    if (!rage || click.t >= rageUntil) push('click', { target, section, kind: kindOf(hit), rage, dead: !hit });
    if (rage) rageUntil = click.t + 1000;
    const link = el.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    if (e.type === 'click' && link.matches('.pb-more')) { full = true; recheck(); }
    const u = new URL(link.href);
    if (link.href.startsWith(REFERRAL.href)) {
      S.referrals++;
      push('referral_click', {
        placement: placementOf(link.dataset.placement), section, scroll: S.scroll_max, active_ms: activeMs(),
        since_start_ms: Math.max(0, Date.now() - visit.start), page_n: visit.n,
        started: S.started, completed: S.completed, result_seen: S.result_seen, visit_result_seen: !!visit.seen,
      });
    } else if (/^https?:/.test(u.protocol) && u.origin !== loc.origin) {
      push('outbound_click', { host: hostOf(u.hostname), path: browserPath(u.pathname), section });
    } else return;
    flush();
  });

  // ---- Fields: which one was used and in what order. Never the value. ----
  let stepping: EventTarget | null;
  on(doc, 'input change', (e: Event) => {
    const el = e.target;
    if (!e.isTrusted || !(el instanceof Element) || !el.matches(FIELD) || !el.closest('main')) return;
    activity();
    if (isChoice(el)) return;
    const field = S.last_field = S.last_target = fieldKey(el);
    // One per committed change of a typed field (Enter, Tab, leaving it), never one per key pressed,
    // which would tell how many digits were typed. A slider counts once each time it takes focus: each
    // arrow key fires a change, and the number of steps from where it started is the value.
    if (e.type === 'change' && ((el as HTMLInputElement).type !== 'range' || stepping !== (stepping = el))) S.edits++;
    S.last_action = 'edit';
    actAt = now();
    // Started: the first edit of a field in a calculator. The funnel script (src/scripts/funnel.ts) also
    // counts a ticked box or a changed list as a start, which on the refund page would say which box
    // was ticked, so the log keeps its own count from the edits it records.
    if (el.closest('form') && !S.started) { S.started = true; push('calculator_started'); }
    if (!fields.has(field)) {
      S.interactions++;
      push('field_edit', { field, order: fields.add(field).size, form: formOf(el) });
    }
  });
  on(doc, 'focusout', (e: Event) => { if (e.target === stepping) stepping = null; });

  // ---- Answers: from the calculators' own signal (src/scripts/funnel.ts, resultShown) ----
  let settle = 0;
  on(doc, 'ms:result', (e: CustomEvent<{ valid?: boolean }>) => {
    if (!S.started) return;
    clearTimeout(settle);
    if (!e.detail?.valid) { if (once('p')) push('answer_prompt'); return; }
    if (once('a')) push('answer_valid');
    // Completed: a valid answer to the visitor's own numbers that stands 1.5 s with no newer answer,
    // the funnel's rule (src/lib/funnel.ts), timed here so that only a recorded start can complete
    settle = setTimeout(safe(() => {
      S.answers++;
      if (!S.completed) { S.completed = true; push('calculator_completed'); recheck(); }
    }), ANSWER_SETTLE_MS);
  });

  // (A note or warning under a field is not recorded: each appears past a threshold, such as $8,000
  // in the FHSA field, so that it appeared says which side of the threshold the amount was on.)

  // ---- Script errors: which kind, in which of our files, at which line. Never the message or the
  // stack, which can quote what a visitor typed, and never an address. ----
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onError = (e: any) => {
    // Heard on the way down, so a script or a style sheet that failed to load is heard too: there the
    // event's target is the element, not the window
    const el = e.target;
    const failed = el !== window;
    if (failed && !el.matches?.('script,link')) return;
    const name = e.error?.name;
    const kind = e.type !== 'error' ? 'promise' : failed ? 'load' : ERROR_NAME.test(name) ? `${name}` : 'other';
    // The file: "/_astro/planner.Dy3x.js" is recorded as "planner", the page's own scripts (and an
    // error with no file) as "inline", anything from another site as "ext"
    // An error in someone else's script (an extension's, say) is "ext" with no position: a position
    // there would describe their code. One the browser hides the origin of has no file and no line.
    const src = failed ? el.src || el.href : e.filename;
    const u = new URL(src || loc.href, loc.href);
    const key = safeKey(u.pathname.split('/').pop()!.split('.')[0]);
    const ext = u.origin !== loc.origin;
    const file = ext ? 'ext' : u.pathname === loc.pathname ? 'inline' : /^[A-Za-z]/.test(key) ? key : 'other';
    const line = ext ? 0 : e.lineno | 0;
    const col = ext ? 0 : e.colno | 0;
    if (S.errors < 5 && once(kind + file + line + ':' + col)) {
      S.errors++;
      push('js_error', { kind, file, line, col });
    }
  };
  on(window, 'error unhandledrejection', onError);

  // ---- Leaving, coming back, and the back/forward cache ----
  /** A new page view in the same document, and a new visit if the last one has run out. */
  const restart = (ref: string) => {
    open();
    speed = false;
    for (const w of watches) { w.done = false; check(w); }
    // A visit that starts in a tab already open came from nowhere: the campaign tags in the address
    // and the referring site belong to the visit that opened the tab
    begin({ ref });
  };
  on(doc, 'visibilitychange', () => {
    if (shown()) {
      visible = true;
      mark = now();
      // Back to a tab left for more than 30 minutes: a new visit, as if the page had just opened
      if (!left && Date.now() - visit.last > VISIT_IDLE_MS) restart('none');
    } else {
      activity();
      visible = lcpOpen = false;
      // Leaving the page fires pagehide first, which has already sent everything
      if (!left) flush();
    }
  });
  on(window, 'pagehide', () => { activity(); left = true; flush(); });
  on(window, 'pageshow', (e: PageTransitionEvent) => { if (e.persisted) restart('internal'); });
  setInterval(safe(() => { if (queue.length && shown()) flush(); }), 30000);

  // ---- This page view ----
  /** `arrival` (how the visitor got to this address) is given only when the document has just loaded. */
  const begin = (view: Props, arrival?: Props) => {
    if (isNew) {
      push('session_start', {
        landing: path, ...arrival,
        device: deviceFor(matchMedia('(pointer:coarse)').matches, Math.min(screen.width, screen.height)),
        vw: widthClass(innerWidth), vh: heightClass(innerHeight),
        lang: langCode(nav.language),
      });
    }
    push('page_view', view);
    depth();
    // The first batch goes as soon as the page is idle, so a visit that leaves at once is still counted
    const first = safe(flush);
    if (typeof requestIdleCallback === 'function') requestIdleCallback(first, { timeout: 2000 });
    else setTimeout(first, 1000);
  };
  let ref: Props = { ref: 'none' };
  try {
    const r = new URL(doc.referrer);
    ref = r.origin === loc.origin ? { ref: 'internal', from: browserPath(r.pathname) } : { ref: 'external', ref_host: hostOf(r.hostname) };
  } catch { /* no referrer */ }
  open();
  begin(ref, { ref_host: ref.ref_host ?? '', ...browserUtm(loc.search) });
}

try {
  if (allowed()) {
    const go = safe(start);
    if (shown()) go(false);
    // A tab opened in the background: the first change can only be to visible
    else doc.addEventListener('visibilitychange', () => go(true), { once: true });
  }
} catch { /* never surface */ }

export {};
