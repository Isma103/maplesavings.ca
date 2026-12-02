// The home page planner: a sentence with editable words, and the plan that follows it.
// Everything is computed on the device by src/lib/plan-view.ts; nothing typed here is sent anywhere.
import { planView, rowsHtml, routeHtml, extrasHtml, growthPaths, money, tfsaRoomFromBirthYear, type PlanView, type ViewInput } from '../lib/plan-view';
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';
import { CURRENT_YEAR } from '../lib/tax/params';
import type { Cadence, Goal } from '../lib/plan';
import { clearProfile, guessProvince, readProfile, writeProfile } from '../lib/profile';
import { WORLD_COLOURS } from '../lib/site';
import { groupDigits, parseAmount, prefersReducedMotion, setMoney, tweenMoney } from './format';

interface State {
  goal: Goal; owned: 'yes' | 'no'; income: number; province: Province; entered: number; cadence: Cadence;
  fhsaRoom?: number; rrspRoom?: number; birthYear?: number; horizon?: number;
}
type Control = HTMLInputElement | HTMLSelectElement;
type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

const EXAMPLE: State = { goal: 'home', owned: 'no', income: 60000, province: 'ON', entered: 200, cadence: 'month' };
const RANGE = { month: { max: 1500, step: 25 }, year: { max: 18000, step: 250 } } as const;

export function initPlanner(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const slot = (name: string) => root.querySelector<HTMLElement>(`[data-s="${name}"]`)!;
  const incomeEl = $<HTMLInputElement>('#s-income');
  const provEl = $<HTMLSelectElement>('#s-province');
  const amountEl = $<HTMLInputElement>('#s-amount');
  const cadenceEl = $<HTMLSelectElement>('#s-cadence');
  const goalEl = $<HTMLSelectElement>('#s-goal');
  const ownedEl = $<HTMLSelectElement>('#s-owned');
  const tryEl = $<HTMLInputElement>('#p-try');
  const fhsaRoomEl = $<HTMLInputElement>('#r-fhsa');
  const rrspRoomEl = $<HTMLInputElement>('#r-rrsp');
  const bornEl = $<HTMLInputElement>('#r-born');
  const controls: Control[] = [incomeEl, provEl, amountEl, cadenceEl, goalEl, ownedEl];

  // Starting point: a shared link wins, then what this visitor entered earlier in the visit, then the example.
  const saved = readProfile();
  const hash = new URLSearchParams(location.hash.slice(1));
  const shared = hash.has('g') && hash.has('i');
  let touched = shared || saved.income !== undefined || saved.goal !== undefined;
  const s: State = { ...EXAMPLE };
  if (shared) {
    const g = hash.get('g');
    if (g === 'home' || g === 'retire' || g === 'flex') s.goal = g;
    s.owned = hash.get('o') === 'yes' ? 'yes' : 'no';
    s.income = clampNum(Number(hash.get('i')), 5_000_000);
    const p = hash.get('p');
    if (p && p in PROVINCE_NAMES) s.province = p as Province;
    s.entered = clampNum(Number(hash.get('a')), 1_000_000);
    s.cadence = hash.get('c') === 'year' ? 'year' : 'month';
  } else if (touched) {
    Object.assign(s, {
      goal: saved.goal ?? s.goal, owned: saved.owned ?? s.owned, income: saved.income ?? s.income, province: saved.province ?? s.province,
      entered: saved.amount ?? s.entered, cadence: saved.cadence ?? s.cadence, fhsaRoom: saved.fhsaRoom, rrspRoom: saved.rrspRoom, birthYear: saved.birthYear,
    });
  } else {
    s.province = saved.province ?? guessProvince(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language);
  }

  // Words sized to what they say: a hidden twin of each control measures its text in the same type.
  const mirrors = new Map<Control, HTMLSpanElement>();
  for (const el of controls) {
    const m = document.createElement('span');
    m.className = 'tok-mirror';
    m.setAttribute('aria-hidden', 'true');
    el.parentElement!.appendChild(m);
    mirrors.set(el, m);
  }
  function fit(el: Control) {
    const m = mirrors.get(el)!;
    m.textContent = el instanceof HTMLSelectElement ? el.options[el.selectedIndex]?.text ?? '' : el.value || '0';
    const extra = el instanceof HTMLSelectElement ? parseFloat(getComputedStyle(el).fontSize) * 0.62 : 2;
    el.style.width = `${Math.ceil(m.getBoundingClientRect().width + extra)}px`;
  }
  const fitAll = () => controls.forEach(fit);

  function writeControls() {
    incomeEl.value = groupDigits(s.income) || '0';
    provEl.value = s.province;
    amountEl.value = groupDigits(s.entered) || '0';
    cadenceEl.value = s.cadence;
    goalEl.value = s.goal;
    ownedEl.value = s.owned;
    fhsaRoomEl.value = s.fhsaRoom === undefined ? '' : groupDigits(s.fhsaRoom) || '0';
    rrspRoomEl.value = s.rrspRoom === undefined ? '' : groupDigits(s.rrspRoom) || '0';
    bornEl.value = s.birthYear === undefined ? '' : String(s.birthYear);
    fitAll();
  }

  function input(): ViewInput {
    return {
      goal: s.goal, ownedRecently: s.goal === 'home' ? s.owned === 'yes' : undefined, income: s.income, province: s.province,
      amount: s.cadence === 'month' ? s.entered * 12 : s.entered, cadence: s.cadence, entered: s.entered,
      fhsaRoom: s.goal === 'home' ? s.fhsaRoom : undefined, rrspRoom: s.goal === 'home' ? undefined : s.rrspRoom, horizon: s.horizon, now: new Date(),
    };
  }

  let announceTimer = 0;
  function render(v: PlanView, instant: boolean) {
    const text = (name: string, value: string) => { slot(name).textContent = value; };
    document.body.dataset.world = v.world;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', WORLD_COLOURS[v.world]);

    const bullet = slot('bullet');
    bullet.className = `bullet bullet-${v.code.toLowerCase()}`;
    bullet.textContent = v.letter;
    text('acct', `${v.code} · ${v.full}`);
    text('title', v.title);
    text('why', v.why);
    text('bigLabel', v.bigLabel);
    const big = slot('big');
    if (v.plan.lead === 'tfsa' || instant) setMoney(big, v.plan.lead === 'tfsa' ? 0 : v.plan.leadSave);
    else tweenMoney(big, v.plan.leadSave);
    text('bigNote', v.bigNote);

    $('[data-split]').hidden = !v.split;
    if (v.split) {
      $('[data-split-you]').style.width = `${v.split.you}%`;
      $('[data-split-back]').style.width = `${v.split.back}%`;
      text('youLabel', v.split.youLabel);
      text('backLabel', v.split.backLabel);
    }
    slot('sum').innerHTML = rowsHtml(v.sum);
    text('timing', v.timing);
    $('[data-work]').hidden = v.work.length === 0;
    slot('work').innerHTML = rowsHtml(v.work);
    text('workNote', v.workNote);
    slot('extras').innerHTML = extrasHtml(v.extras);

    text('roomText', v.room.text);
    root.querySelectorAll<HTMLElement>('[data-room]').forEach((el) => { el.hidden = el.dataset.room !== v.room.kind; });
    const tfsaNote = slot('tfsaRoom');
    const est = s.birthYear === undefined ? null : tfsaRoomFromBirthYear(s.birthYear);
    tfsaNote.hidden = !est;
    if (est) {
      tfsaNote.textContent = est.room > 0
        ? `If you’ve lived in Canada since ${est.since} and never put money in a TFSA, you have about ${money(est.room)} of room for ${CURRENT_YEAR}. CRA My Account shows your exact figure.`
        : `TFSA room starts the year you turn 18, which for you is ${est.since}.`;
    }

    slot('route').innerHTML = routeHtml(v.route);
    text('routeNote', v.routeNote);

    text('growTitle', v.growth.title);
    text('growText', v.growth.text);
    text('growCaveat', v.growth.caveat);
    const p = v.growth.projection;
    text('gDeposits', money(p.deposits));
    text('gMid', money(p.mid));
    text('gRange', `${money(p.low)} to ${money(p.high)}`);
    const paths = growthPaths(p);
    (['band', 'mid', 'deposits'] as const).forEach((k) => $(`[data-g="${k}"]`).setAttribute('d', paths[k]));
    const hz = $('[data-horizons]');
    if (hz.dataset.for !== v.growth.horizons.join()) {
      hz.dataset.for = v.growth.horizons.join();
      hz.innerHTML = v.growth.horizons.map((h) => `<button type="button" data-h="${h}">${h} years</button>`).join('');
    }
    hz.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.h) === v.growth.horizon)));

    text('ctaLead', v.cta.lead);
    text('cta', v.cta.button);
    const detail = slot('detail') as HTMLAnchorElement;
    detail.href = v.detail.href;
    detail.textContent = v.detail.label;

    $('[data-owned]').hidden = s.goal !== 'home';
    $('[data-owned-hint]').hidden = s.goal !== 'home';
    $('[data-stamp]').hidden = touched;
    $('[data-hint]').hidden = touched;
    $('[data-hint-yours]').hidden = !touched;

    const r = RANGE[s.cadence];
    tryEl.max = String(r.max);
    tryEl.step = String(r.step);
    tryEl.value = String(Math.min(s.entered, r.max));
    tryEl.style.setProperty('--pct', `${(Math.min(s.entered, r.max) / r.max) * 100}%`);

    peek.querySelector('[data-peek-label]')!.textContent = v.plan.lead === 'tfsa' ? `${v.code} first` : `${v.code} first, less tax`;
    peek.querySelector('[data-peek-value]')!.textContent = v.plan.lead === 'tfsa' ? '' : v.big;

    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => text('announce', v.announce), 800);
  }

  // A change of account repaints the page from the word that caused it.
  let first = true;
  function update(origin?: Element | null) {
    const v = planView(input());
    const doc = document as ViewTransitionDoc;
    const worldChanges = v.world !== document.body.dataset.world;
    if (worldChanges && origin && doc.startViewTransition && !prefersReducedMotion()) {
      const r = origin.getBoundingClientRect();
      const html = document.documentElement;
      html.style.setProperty('--wipe-x', `${r.left + r.width / 2}px`);
      html.style.setProperty('--wipe-y', `${r.top + r.height / 2}px`);
      html.classList.add('world-wipe');
      doc.startViewTransition(() => render(v, true)).finished.finally(() => html.classList.remove('world-wipe'));
    } else render(v, worldChanges || first);
    first = false;
    if (touched) {
      writeProfile({ goal: s.goal, owned: s.owned, income: s.income, province: s.province, amount: s.entered, cadence: s.cadence, fhsaRoom: s.fhsaRoom, rrspRoom: s.rrspRoom, birthYear: s.birthYear });
    }
  }
  const touch = () => { touched = true; };

  // Money words: the plan waits for a pause in typing, so half-typed figures don't repaint the page.
  function bindMoneyWord(el: HTMLInputElement, set: (n: number) => void) {
    let timer = 0;
    const commit = () => { clearTimeout(timer); set(parseAmount(el.value)); update(); };
    el.addEventListener('focus', () => el.select());
    el.addEventListener('input', () => { touch(); fit(el); clearTimeout(timer); timer = window.setTimeout(commit, 280); });
    el.addEventListener('blur', () => { commit(); el.value = groupDigits(parseAmount(el.value)) || '0'; fit(el); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
  }
  bindMoneyWord(incomeEl, (n) => { s.income = clampNum(n, 5_000_000); });
  bindMoneyWord(amountEl, (n) => { s.entered = clampNum(n, 1_000_000); });

  const tok = (el: Element) => el.closest('.tok');
  provEl.addEventListener('change', () => { touch(); s.province = provEl.value as Province; fit(provEl); update(tok(provEl)); });
  goalEl.addEventListener('change', () => { touch(); s.goal = goalEl.value as Goal; s.horizon = undefined; fit(goalEl); update(tok(goalEl)); });
  ownedEl.addEventListener('change', () => { touch(); s.owned = ownedEl.value as 'yes' | 'no'; fit(ownedEl); update(tok(ownedEl)); });
  cadenceEl.addEventListener('change', () => {
    touch();
    const next = cadenceEl.value as Cadence;
    // Keep the same yearly amount when the unit changes, so the plan doesn't jump.
    if (next !== s.cadence) s.entered = next === 'year' ? s.entered * 12 : Math.round(s.entered / 12);
    s.cadence = next;
    amountEl.value = groupDigits(s.entered) || '0';
    fit(cadenceEl); fit(amountEl);
    update();
  });
  tryEl.addEventListener('input', () => {
    touch();
    s.entered = Number(tryEl.value);
    amountEl.value = groupDigits(s.entered) || '0';
    fit(amountEl);
    update();
  });

  // Room: blank means "not known", any figure (including 0) means known.
  function bindRoom(el: HTMLInputElement, set: (n: number | undefined) => void, year = false) {
    let timer = 0;
    const commit = () => {
      const raw = el.value.trim();
      const n = year ? Number(raw) : parseAmount(raw);
      set(raw === '' || (year && raw.length < 4) ? undefined : n);
      update();
    };
    el.addEventListener('input', () => { touch(); clearTimeout(timer); timer = window.setTimeout(commit, 280); });
    el.addEventListener('blur', () => { clearTimeout(timer); commit(); if (!year && el.value.trim() !== '') el.value = groupDigits(parseAmount(el.value)) || '0'; });
  }
  bindRoom(fhsaRoomEl, (n) => { s.fhsaRoom = n; });
  bindRoom(rrspRoomEl, (n) => { s.rrspRoom = n; });
  bindRoom(bornEl, (n) => { s.birthYear = n; }, true);

  $('[data-horizons]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-h]');
    if (!b) return;
    s.horizon = Number(b.dataset.h);
    update();
  });

  // A link that reopens this plan. The figures sit after the #, which browsers never send to a server.
  const copyBtn = $<HTMLButtonElement>('[data-copy]');
  copyBtn.addEventListener('click', async () => {
    const q = new URLSearchParams({ g: s.goal, o: s.owned, i: String(s.income), p: s.province, a: String(s.entered), c: s.cadence });
    const url = `${location.origin}${location.pathname}#${q}`;
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = 'Link copied. The numbers are in the link, not on a server.'; }
    catch { history.replaceState(null, '', `#${q}`); copyBtn.textContent = 'The link is now in your address bar'; }
    window.setTimeout(() => { copyBtn.textContent = 'Copy a link to this plan'; }, 3600);
  });

  $('[data-print]').addEventListener('click', () => window.print());

  $('[data-reset]').addEventListener('click', () => {
    clearProfile();
    touched = false;
    Object.assign(s, EXAMPLE, { fhsaRoom: undefined, rrspRoom: undefined, birthYear: undefined, horizon: undefined, province: guessProvince(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language) });
    writeControls();
    update(tok(goalEl));
    incomeEl.focus();
  });

  // Phone: once the sentence has scrolled away, a slim bar keeps the answer in view and leads back to it.
  const peek = document.createElement('div');
  peek.className = 'peek-bar plan-peek';
  peek.innerHTML = '<span data-peek-label></span><b class="money" data-peek-value></b><button type="button">Change</button>';
  document.body.appendChild(peek);
  peek.querySelector('button')!.addEventListener('click', () => {
    root.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    incomeEl.focus({ preventScroll: true });
  });
  if ('IntersectionObserver' in window) {
    let fieldIn = true, topIn = true, planIn = false;
    const show = () => peek.classList.toggle('show', planIn && !fieldIn && !topIn);
    new IntersectionObserver(([e]) => { planIn = e.isIntersecting; show(); }).observe($('[data-plan]'));
    new IntersectionObserver(([e]) => { fieldIn = e.isIntersecting; show(); }).observe($('.planner-field'));
    new IntersectionObserver(([e]) => { topIn = e.isIntersecting; show(); }).observe($('.plan-answer'));
  }

  // The list on the field marks the part of the plan being read.
  const tocLinks = [...root.querySelectorAll<HTMLAnchorElement>('[data-toc-for]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const targets = tocLinks.map((a) => document.getElementById(a.dataset.tocFor!)).filter((el): el is HTMLElement => !!el);
    const mark = () => {
      const line = innerHeight * 0.35;
      let current = targets[0];
      for (const t of targets) if (t.getBoundingClientRect().top <= line) current = t;
      tocLinks.forEach((a) => (a.dataset.tocFor === current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    };
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); } }, { passive: true });
    mark();
  }

  writeControls();
  update();
  document.fonts?.ready.then(fitAll);
  addEventListener('resize', fitAll, { passive: true });
}

function clampNum(n: number, max: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : 0;
}
