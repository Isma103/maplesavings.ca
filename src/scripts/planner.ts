// The home page planner: a sentence with editable words in the hero card, and the plan that
// follows it in the section below. Everything is computed on the device by src/lib/plan-view.ts;
// nothing typed here is sent anywhere. The words follow the page's language (src/copy/plan-view.*.ts):
// the English ones come with this script, the French ones are fetched on /fr/ only, so neither page
// downloads the other language. Anything typed while they are on their way is kept, and if they can't be
// fetched the page says so (src/scripts/lazy-words.ts).
import { planViewIn, planFormat, rowsHtml, routeHtml, extrasHtml, growthPaths, tfsaRoomFromBirthYear, type PlanView, type ViewInput } from '../lib/plan-view';
import { en as wordsEn, type PlanCopy } from '../copy/plan-view.en';
import type { Lang } from '../lib/i18n';
import { startWithWords } from './lazy-words';
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';
import { CURRENT_YEAR } from '../lib/tax/params';
import { roomYear } from '../lib/plan';
import type { Cadence, Goal } from '../lib/plan';
import { clearProfile, guessProvince, readProfile, writeProfile } from '../lib/profile';
import { groupDigits, oncePerFrame, parseAmount, prefersReducedMotion, setMoney, setWords, tweenMoney } from './format';
import { resultShown } from './funnel';

interface State {
  goal: Goal; owned: 'yes' | 'no'; income: number; province: Province; entered: number; cadence: Cadence;
  fhsaRoom?: number; rrspRoom?: number; birthYear?: number; horizon?: number;
}
type Control = HTMLInputElement | HTMLSelectElement;

const EXAMPLE: State = { goal: 'home', owned: 'no', income: 60000, province: 'ON', entered: 200, cadence: 'month' };
const RANGE = { month: { max: 1500, step: 25 }, year: { max: 18000, step: 250 } } as const;
const MAX_INCOME = 5_000_000;
const MAX_AMOUNT = 1_000_000;

export function initPlanner(root: HTMLElement) {
  return startWithWords(root, wordsEn, () => import('../copy/plan-view.fr').then((m) => m.fr), (words, lang) => start(root, lang, words));
}

function start(root: HTMLElement, lang: Lang, words: PlanCopy) {
  // The card (root) holds the sentence and the answer; the plan is a separate section of the same page.
  const page: ParentNode = root.closest('main') ?? document.body;
  const say = words.script;
  const f = planFormat(lang);
  const planView = (inp: ViewInput, l: Lang) => planViewIn(inp, l, words);
  const $ = <T extends Element = HTMLElement>(sel: string) => page.querySelector<T>(sel)!;
  const slot = (name: string) => page.querySelector<HTMLElement>(`[data-s="${name}"]`)!;
  const planEl = $('[data-plan]');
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
  const hashGoal = hash.get('g');
  const shared = (hashGoal === 'home' || hashGoal === 'retire' || hashGoal === 'flex') && /^\d+$/.test(hash.get('i') ?? '');
  let touched = shared || saved.income !== undefined || saved.goal !== undefined;
  const s: State = { ...EXAMPLE };
  if (shared) {
    s.goal = hashGoal as Goal;
    s.owned = hash.get('o') === 'yes' ? 'yes' : 'no';
    s.income = clampNum(Number(hash.get('i')), MAX_INCOME);
    const p = hash.get('p');
    if (p && p in PROVINCE_NAMES) s.province = p as Province;
    s.entered = clampNum(Number(hash.get('a')), MAX_AMOUNT);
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
    const tok = el.parentElement!;
    m.textContent = el instanceof HTMLSelectElement ? el.options[el.selectedIndex]?.text ?? '' : el.value || '0';
    el.style.fontSize = '';
    const extra = el instanceof HTMLSelectElement ? parseFloat(getComputedStyle(el).paddingRight) + 4 : 3;
    let width = m.getBoundingClientRect().width + extra;
    // A word longer than the line (Newfoundland and Labrador on a phone, « dans les Territoires du
    // Nord-Ouest » at 320 px) is set smaller, never cut off.
    const cs = getComputedStyle(tok);
    const sign = tok.querySelector<HTMLElement>('.tok-sign');
    const around = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight) + (sign ? sign.getBoundingClientRect().width + 1 : 0);
    const room = (tok.closest('p')?.clientWidth ?? 0) - around;
    if (room > 60 && width > room) {
      const scale = Math.max(0.5, room / width);
      el.style.fontSize = `${(scale * 100).toFixed(1)}%`;
      el.style.width = `${Math.floor(Math.min(room, width * scale))}px`;
      return;
    }
    el.style.width = `${Math.ceil(width)}px`;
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
      fhsaRoom: s.goal === 'home' ? s.fhsaRoom : undefined, rrspRoom: s.goal === 'home' ? undefined : s.rrspRoom, birthYear: s.birthYear, horizon: s.horizon, now: new Date(),
    };
  }

  // A room figure the visitor typed stays on screen even when it moves the plan to another account,
  // so "0" can always be corrected where it was entered.
  const keepRoom = (kind?: string) =>
    (kind === 'fhsa' && s.goal === 'home' && s.owned === 'no' && s.fhsaRoom !== undefined) ||
    (kind === 'rrsp' && s.goal === 'retire' && s.rrspRoom !== undefined);

  let announceTimer = 0;
  function render(v: PlanView, instant: boolean) {
    const text = (name: string, value: string) => { slot(name).textContent = value; };
    // The account sets the accent colour of the card and of the plan
    root.dataset.world = v.world;
    planEl.dataset.world = v.world;

    text('acct', v.tag);
    text('title', v.title);
    text('planTitle', v.planTitle);
    text('why', v.why);
    text('whyMore', v.whyMore);
    slot('whyMore').hidden = !v.whyMore;
    text('bigLabel', v.bigLabel);
    const big = slot('big');
    if (v.bigValue === null) setWords(big, v.big);
    else if (instant) setMoney(big, v.bigValue);
    else tweenMoney(big, v.bigValue);
    text('bigNote', v.bigNote);

    $('[data-split]').hidden = !v.split;
    if (v.split) {
      $('[data-split-you]').style.width = `${v.split.you}%`;
      $('[data-split-back]').style.width = `${v.split.back}%`;
      text('youLabel', v.split.youLabel);
      text('backLabel', v.split.backLabel);
    }
    text('sumTitle', v.sumTitle);
    slot('sum').innerHTML = rowsHtml(v.sum);
    text('timing', v.timing);
    $('[data-work]').hidden = v.work.length === 0;
    slot('work').innerHTML = rowsHtml(v.work);
    text('workNote', v.workNote);
    slot('extras').innerHTML = extrasHtml(v.extras);

    text('roomText', v.room.text);
    page.querySelectorAll<HTMLElement>('[data-room]').forEach((el) => { el.hidden = el.dataset.room !== v.room.kind && !keepRoom(el.dataset.room); });
    const tfsaNote = slot('tfsaRoom');
    const est = s.birthYear === undefined ? null : tfsaRoomFromBirthYear(s.birthYear, v.plan.roomYear);
    // Not 18 yet on a TFSA plan: the line above already gives the year the room starts
    tfsaNote.hidden = !est || (est.room <= 0 && v.room.kind === 'tfsa');
    if (est) {
      tfsaNote.textContent = est.room > 0
        ? say.tfsaNote({ since: est.since, room: f.money(est.room), year: v.plan.roomYear })
        : say.tfsaStarts(est.since);
    }

    slot('routeFirst').innerHTML = routeHtml(v.route.slice(0, 1));
    slot('route').innerHTML = routeHtml(v.route.slice(1));
    text('routeNote', v.routeNote);

    text('growTitle', v.growth.title);
    text('growLead', v.growth.lead);
    text('growWhy', v.growth.why);
    slot('growWhy').hidden = !v.growth.why;
    text('growCaveat', v.growth.caveat);
    const p = v.growth.projection;
    text('gDeposits', f.money(p.deposits));
    text('gMid', f.money(p.mid));
    text('gRange', say.range(f.money(p.low), f.money(p.high)));
    const paths = growthPaths(p);
    (['band', 'mid', 'deposits'] as const).forEach((k) => $(`[data-g="${k}"]`).setAttribute('d', paths[k]));
    const hz = $('[data-horizons]');
    if (hz.dataset.for !== v.growth.horizons.join()) {
      hz.dataset.for = v.growth.horizons.join();
      hz.innerHTML = v.growth.horizons.map((h) => `<button type="button" data-h="${h}">${say.years(h)}</button>`).join('');
    }
    hz.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.h) === v.growth.horizon)));

    text('ctaLead', v.cta.lead);
    text('cta', v.cta.button);
    // With no account to open yet, the referral button leaves together with its disclosure and conditions
    page.querySelectorAll<HTMLElement>('[data-act-open]').forEach((el) => { el.hidden = !v.cta.open; });
    const detail = slot('detail') as HTMLAnchorElement;
    detail.href = v.detail.href;
    detail.textContent = v.detail.label;

    $('[data-owned]').hidden = s.goal !== 'home';
    $('[data-stamp]').hidden = touched;
    $('[data-hint]').hidden = touched;
    $('[data-hint-yours]').hidden = !touched;

    const r = RANGE[s.cadence];
    tryEl.max = String(r.max);
    tryEl.step = String(r.step);
    tryEl.value = String(Math.min(s.entered, r.max));
    tryEl.style.setProperty('--pct', `${(Math.min(s.entered, r.max) / r.max) * 100}%`);
    // A screen reader says "$200 a month" (or "200 $ par mois"), not a bare number
    tryEl.setAttribute('aria-valuetext', words.each(f.money(Number(tryEl.value)), s.cadence === 'month'));

    const saving = v.plan.lead !== 'tfsa' && v.plan.leadSave > 0;
    peek.querySelector('[data-peek-label]')!.textContent = say.peek(v.plan.lead, saving);
    peek.querySelector('[data-peek-value]')!.textContent = saving ? v.big : '';

    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => text('announce', v.announce), 800);
  }

  let first = true;
  let lastCode = '';
  function update(fromRoom = false) {
    const inp = input();
    const v = planView(inp, lang);
    render(v, first);
    first = false;
    resultShown(inp.amount > 0); // with no amount the plan only asks for one
    // A room figure can move the plan to another account, out of sight above: say so where it was typed
    const note = slot('roomSwitch');
    if (fromRoom && lastCode && v.code !== lastCode) {
      note.innerHTML = say.switched(v.plan.lead);
      note.hidden = false;
    } else if (!fromRoom) note.hidden = true;
    lastCode = v.code;
    if (touched) {
      writeProfile({ goal: s.goal, owned: s.owned, income: s.income, province: s.province, amount: s.entered, cadence: s.cadence, fhsaRoom: s.fhsaRoom, rrspRoom: s.rrspRoom, birthYear: s.birthYear });
    }
  }
  const touch = () => { touched = true; };

  // Money words: the plan waits for a pause in typing, so half-typed figures don't repaint the page.
  // What is shown after leaving the word is the figure the plan actually uses (capped at `max`).
  function bindMoneyWord(el: HTMLInputElement, max: number, set: (n: number) => void) {
    let timer = 0;
    const read = () => clampNum(parseAmount(el.value), max);
    const commit = () => { clearTimeout(timer); set(read()); update(); };
    el.addEventListener('focus', () => el.select());
    el.addEventListener('input', () => { touch(); fit(el); clearTimeout(timer); timer = window.setTimeout(commit, 280); });
    el.addEventListener('blur', () => { commit(); el.value = groupDigits(read()) || '0'; fit(el); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
  }
  bindMoneyWord(incomeEl, MAX_INCOME, (n) => { s.income = n; });
  bindMoneyWord(amountEl, MAX_AMOUNT, (n) => { s.entered = n; });

  provEl.addEventListener('change', () => { touch(); s.province = provEl.value as Province; fit(provEl); update(); });
  goalEl.addEventListener('change', () => { touch(); s.goal = goalEl.value as Goal; s.horizon = undefined; fit(goalEl); update(); });
  ownedEl.addEventListener('change', () => { touch(); s.owned = ownedEl.value as 'yes' | 'no'; fit(ownedEl); update(); });
  // Changing the unit keeps the same yearly amount. A monthly figure rounded from a yearly one
  // remembers where it came from, so $1,000 a year -> $83 a month -> $1,000 a year, not $996.
  let rounded: { year: number; month: number } | null = null;
  cadenceEl.addEventListener('change', () => {
    touch();
    const next = cadenceEl.value as Cadence;
    if (next !== s.cadence) {
      if (next === 'month') {
        const month = Math.round(s.entered / 12);
        rounded = { year: s.entered, month };
        s.entered = month;
      } else {
        s.entered = rounded && rounded.month === s.entered ? rounded.year : s.entered * 12;
        rounded = null;
      }
    }
    s.cadence = next;
    amountEl.value = groupDigits(s.entered) || '0';
    fit(cadenceEl); fit(amountEl);
    update();
  });
  const redrawTry = oncePerFrame(() => { fit(amountEl); update(); });
  tryEl.addEventListener('input', () => {
    touch();
    s.entered = Number(tryEl.value);
    amountEl.value = groupDigits(s.entered) || '0';
    redrawTry();
  });

  // Room: blank (or anything that isn't a number) means "not known"; any figure, including 0, means known.
  function bindRoom(el: HTMLInputElement, set: (n: number | undefined) => void, year = false) {
    let timer = 0;
    const known = () => (year ? el.value.replace(/\D/g, '').length === 4 : /\d/.test(el.value));
    const commit = () => {
      set(known() ? (year ? Number(el.value.replace(/\D/g, '')) : parseAmount(el.value)) : undefined);
      update(true);
    };
    el.addEventListener('input', () => { touch(); clearTimeout(timer); timer = window.setTimeout(commit, 280); });
    el.addEventListener('blur', () => {
      clearTimeout(timer);
      commit();
      if (!/\d/.test(el.value)) el.value = '';
      else if (!year) el.value = groupDigits(parseAmount(el.value)) || '0';
    });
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
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = say.copied; }
    catch { history.replaceState(null, '', `#${q}`); copyBtn.textContent = say.inBar; }
    window.setTimeout(() => { copyBtn.textContent = say.copy; }, 3600);
  });

  $('[data-print]').addEventListener('click', () => window.print());

  // "See the full plan": glide down to it, and hand the keyboard and screen readers the plan's heading.
  $('.pb-more').addEventListener('click', (e) => {
    e.preventDefault();
    // One column (phone, small tablet): straight to the first step, so the button to open the account is on the screen it lands on
    const to = window.matchMedia('(max-width: 900px)').matches ? planEl.querySelector<HTMLElement>('.route-first')! : planEl;
    to.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    slot('planTitle').focus({ preventScroll: true });
  });

  $('[data-reset]').addEventListener('click', () => {
    clearProfile();
    touched = false;
    rounded = null;
    Object.assign(s, EXAMPLE, { fhsaRoom: undefined, rrspRoom: undefined, birthYear: undefined, horizon: undefined, province: guessProvince(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language) });
    writeControls();
    update();
    incomeEl.focus();
  });

  // Phone: once the sentence and the answer have scrolled away, a slim bar keeps the answer in view and leads back to it.
  const peek = document.createElement('div');
  peek.className = 'peek-bar plan-peek';
  peek.innerHTML = `<span data-peek-label></span><b class="money" data-peek-value></b><button type="button">${say.change}</button>`;
  document.body.appendChild(peek);
  peek.querySelector('button')!.addEventListener('click', () => {
    root.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    incomeEl.focus({ preventScroll: true });
  });
  if ('IntersectionObserver' in window) {
    let sayIn = true, answerIn = true, planIn = false, actIn = false;
    const show = () => peek.classList.toggle('show', planIn && !sayIn && !answerIn && !actIn);
    new IntersectionObserver(([e]) => { planIn = e.isIntersecting; show(); }).observe(planEl);
    new IntersectionObserver(([e]) => { sayIn = e.isIntersecting; show(); }).observe($('.say'));
    new IntersectionObserver(([e]) => { answerIn = e.isIntersecting; show(); }).observe($('.plan-answer'));
    // The bar would sit on the referral button and its fine print, so it leaves while that card is on screen
    new IntersectionObserver(([e]) => { actIn = e.isIntersecting; show(); }, { threshold: 0.2 }).observe($('.plan-act'));
  }

  // From January 1 the room questions are about the new year (src/lib/plan.ts, roomYear): the page was built for CURRENT_YEAR
  const roomY = roomYear(new Date());
  if (roomY > CURRENT_YEAR) {
    document.querySelectorAll('[data-lookback]').forEach((el) => { el.textContent = String(roomY - 4); });
    document.querySelectorAll('[data-room-year]').forEach((el) => { el.textContent = String(roomY); });
  }

  writeControls();
  update();
  document.fonts?.ready.then(fitAll);
  // On a slow phone a font can still arrive after that: measure the words again in the type they end up in
  document.fonts?.addEventListener('loadingdone', fitAll);
  // Only when the width changes: a phone fires this each time its address bar slides away, in the middle of a scroll
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; fitAll(); } }, { passive: true });
}

function clampNum(n: number, max: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : 0;
}
