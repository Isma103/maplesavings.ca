import { animate } from 'motion/mini';
import { buildPlan, type Goal, type Plan } from '../lib/plan';
import { PROVINCE_NAMES, type Province } from '../lib/tax/engine';
import { DEADLINES, PARAMS, PUBLISHED_2027, CURRENT_YEAR } from '../lib/tax/params';
import { fmt$, groupDigits, parseMoney, prefersReducedMotion } from './format';
import { renderOdometer } from './odometer';

type Step = 'goal' | 'owned' | 'income' | 'province' | 'amount';
const LIMITS = PARAMS[CURRENT_YEAR].limits;

export function initPlanBuilder(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const form = $<HTMLFormElement>('[data-pb-form]');
  const result = $('[data-pb-result]');
  const back = $<HTMLButtonElement>('[data-pb-back]');
  const count = $('[data-pb-count]');
  const rail = $('[data-pb-rail]');
  const incomeEl = $<HTMLInputElement>('#pb-income');
  const provEl = $<HTMLSelectElement>('#pb-province');
  const amountEl = $<HTMLInputElement>('#pb-amount');
  const steps = new Map<Step, HTMLFieldSetElement>();
  root.querySelectorAll<HTMLFieldSetElement>('[data-step]').forEach((f) => steps.set(f.dataset.step as Step, f));

  let current: Step = 'goal';
  let pointerPick = false;

  const goal = () => form.querySelector<HTMLInputElement>('input[name="goal"]:checked')?.value as Goal | undefined;
  const owned = () => form.querySelector<HTMLInputElement>('input[name="owned"]:checked')?.value;
  const order = (): Step[] => (goal() === 'home' ? ['goal', 'owned', 'income', 'province', 'amount'] : ['goal', 'income', 'province', 'amount']);

  function syncRail(showingResult = false) {
    const seq = order();
    const idx = showingResult ? seq.length : seq.indexOf(current);
    if (rail.children.length !== seq.length) rail.innerHTML = seq.map(() => '<li></li>').join('');
    [...rail.children].forEach((li, i) => { li.className = i < idx ? 'done' : i === idx ? 'now' : ''; });
    count.textContent = showingResult ? 'Your plan' : `Question ${idx + 1} of ${seq.length}`;
    back.hidden = idx === 0;
  }

  function slide(el: HTMLElement, dir: 1 | -1) {
    if (prefersReducedMotion()) return;
    animate(el, { opacity: [0, 1], transform: [`translateX(${dir * 22}px)`, 'translateX(0)'] }, { duration: 0.32, ease: [0.16, 1, 0.3, 1] });
  }

  function show(step: Step, dir: 1 | -1 = 1, focus = true) {
    current = step;
    result.hidden = true;
    form.hidden = false;
    steps.forEach((f, k) => (f.hidden = k !== step));
    const f = steps.get(step)!;
    syncRail();
    slide(f, dir);
    if (focus) f.querySelector<HTMLElement>('.pb-q')?.focus({ preventScroll: true });
  }

  function next() {
    const seq = order();
    const stepEl = steps.get(current)!;
    if ((current === 'goal' || current === 'owned') && !stepEl.querySelector('input:checked')) {
      stepEl.querySelector<HTMLElement>('[data-pick-err]')!.hidden = false;
      stepEl.querySelector<HTMLInputElement>('input[type="radio"]')!.focus();
      return;
    }
    if (current === 'income' && parseMoney(incomeEl.value) <= 0) {
      $('[data-err]').hidden = false;
      incomeEl.setAttribute('aria-invalid', 'true');
      incomeEl.focus();
      return;
    }
    const i = seq.indexOf(current);
    if (i < seq.length - 1) {
      show(seq[i + 1], 1, true);
      if (seq[i + 1] === 'income') incomeEl.focus({ preventScroll: true });
    } else showResult();
  }

  // Choice steps: a pointer pick moves on by itself; keyboard users confirm with Continue,
  // because arrow keys change the radio selection too.
  form.addEventListener('pointerdown', () => { pointerPick = true; });
  form.addEventListener('keydown', () => { pointerPick = false; });
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.type !== 'radio') return;
    const step = t.closest<HTMLFieldSetElement>('[data-step]')!;
    step.querySelector<HTMLElement>('[data-pick-err]')!.hidden = true;
    if (t.name === 'goal') syncRail();
    if (pointerPick) setTimeout(() => { if (current === step.dataset.step) next(); }, 260);
  });
  root.querySelectorAll<HTMLButtonElement>('[data-next]').forEach((b) => b.addEventListener('click', next));
  form.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  back.addEventListener('click', () => {
    const seq = order();
    if (!result.hidden) { show(seq[seq.length - 1], -1); return; }
    const i = seq.indexOf(current);
    if (i > 0) show(seq[i - 1], -1);
  });

  // Income: quick picks, digit grouping, Enter moves on
  root.querySelectorAll<HTMLButtonElement>('[data-chip]').forEach((c) => c.addEventListener('click', () => {
    incomeEl.value = groupDigits(Number(c.dataset.chip));
    root.querySelectorAll('[data-chip]').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    $('[data-err]').hidden = true;
    incomeEl.removeAttribute('aria-invalid');
  }));
  incomeEl.addEventListener('input', () => {
    $('[data-err]').hidden = true;
    incomeEl.removeAttribute('aria-invalid');
    root.querySelectorAll('[data-chip]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  });
  incomeEl.addEventListener('blur', () => { incomeEl.value = groupDigits(parseMoney(incomeEl.value)); });
  incomeEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); next(); } });

  // Amount slider
  const syncAmount = () => {
    const v = Number(amountEl.value);
    amountEl.style.setProperty('--pct', `${((v - Number(amountEl.min)) / (Number(amountEl.max) - Number(amountEl.min))) * 100}%`);
    $('[data-amount-out]').textContent = fmt$(v);
    $('[data-per-month]').textContent = fmt$(v / 12);
  };
  amountEl.addEventListener('input', syncAmount);
  syncAmount();

  $('[data-r-edit]').addEventListener('click', () => show('goal', -1));

  function showResult() {
    const income = parseMoney(incomeEl.value);
    const province = provEl.value as Province;
    const amount = Number(amountEl.value);
    const g = goal() ?? 'flex';
    const plan = buildPlan({ goal: g, ownedRecently: owned() === 'yes', income, province, amount });
    renderPlan(plan, { income, province, amount, goal: g });
    form.hidden = true;
    result.hidden = false;
    syncRail(true);
    slide(result, 1);
    $('[data-r-title]').focus({ preventScroll: true });
    const top = root.getBoundingClientRect().top;
    if (top < 0) root.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function renderPlan(p: Plan, a: { income: number; province: Province; amount: number; goal: Goal }) {
    const prov = PROVINCE_NAMES[a.province];
    const cents = (r: number) => `${Math.round(r * 100)}¢`;
    const deductible = p.kind !== 'tfsa';
    const tag = $('[data-r-tag]');
    const tagFor = { fhsa: ['fhsa', 'FHSA · First Home Savings Account'], rrsp: ['rrsp', 'RRSP · Registered Retirement Savings Plan'], compare: ['tfsa', 'TFSA first, RRSP to compare'], tfsa: ['tfsa', 'TFSA · Tax-Free Savings Account'] }[p.kind];
    tag.className = `tag tag-${tagFor[0]}`;
    tag.textContent = tagFor[1];
    const both = p.fhsaAmt > 0 && p.rrspAmt > 0;
    $('[data-r-title]').textContent = {
      fhsa: both ? 'Start with an FHSA, then top up an RRSP' : 'Start with an FHSA',
      rrsp: 'Start with an RRSP',
      compare: 'Start with a TFSA, and keep an RRSP in mind',
      tfsa: 'Start with a TFSA',
    }[p.kind];

    const roomNote = p.rrspAmt > 0 ? ' if you have the RRSP room' : '';
    const acct = both ? 'an FHSA and an RRSP' : p.fhsaAmt > 0 ? 'an FHSA' : 'an RRSP';
    const bars = $('[data-r-bars]');
    if (deductible) {
      $('[data-r-label]').textContent = p.kind === 'compare' ? `What an RRSP would save you for ${CURRENT_YEAR}, if you have the room` : `Less income tax for ${CURRENT_YEAR}${roomNote}`;
      renderOdometer($('[data-r-num]'), fmt$(p.taxSaved));
      $('[data-r-sentence]').innerHTML = `Putting <b>${fmt$(a.amount)}</b> in ${acct} lowers your estimated ${CURRENT_YEAR} income tax from <b>${fmt$(p.taxBefore)}</b> to <b>${fmt$(p.taxAfter)}</b>. The money stays yours, so it really costs you ${fmt$(a.amount - p.taxSaved)}.`;
      const max = Math.max(p.taxBefore, 1);
      bars.innerHTML = `<div class="bar-row"><span>Tax without it</span><div class="bar"><i class="i-before" data-w="${(p.taxBefore / max) * 100}"></i></div><b>${fmt$(p.taxBefore)}</b></div>`
        + `<div class="bar-row"><span>Tax with it</span><div class="bar"><i class="i-after" data-w="${(p.taxAfter / max) * 100}"></i></div><b>${fmt$(p.taxAfter)}</b></div>`;
    } else {
      $('[data-r-label]').textContent = `Could grow to, in ${p.growth.years} years`;
      renderOdometer($('[data-r-num]'), fmt$(p.growth.value));
      $('[data-r-sentence]').innerHTML = `If you put <b>${fmt$(a.amount)}</b> in a TFSA each year and it earned ${Math.round(p.growth.rate * 100)}% a year, you’d have about <b>${fmt$(p.growth.value)}</b> after ${p.growth.years} years: ${fmt$(p.growth.deposits)} you saved plus ${fmt$(p.growth.value - p.growth.deposits)} of growth that’s never taxed. ${Math.round(p.growth.rate * 100)}% is only an example; returns aren’t guaranteed.`;
      const dep = (p.growth.deposits / p.growth.value) * 100;
      bars.innerHTML = `<div class="bar-row"><span>You put in</span><div class="bar"><i class="i-dep" data-w="${dep}"></i></div><b>${fmt$(p.growth.deposits)}</b></div>`
        + `<div class="bar-row"><span>Tax-free growth</span><div class="bar"><i class="i-grow" data-w="${100 - dep}"></i></div><b>${fmt$(p.growth.value - p.growth.deposits)}</b></div>`;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => bars.querySelectorAll<HTMLElement>('i').forEach((i) => (i.style.width = `${i.dataset.w}%`))));

    // One honest note for the situation
    const tfsaRoom = `You can add up to ${fmt$(LIMITS.tfsa)} for ${CURRENT_YEAR}, plus unused room from past years (room builds from the year you turn 18), and another ${fmt$(PUBLISHED_2027.tfsa)} arrives on January 1, ${CURRENT_YEAR + 1}.`;
    const rrspRoom = `RRSP room is 18% of last year’s earned income, up to ${fmt$(LIMITS.rrspDollar)}, plus unused room; your exact limit is on your Notice of Assessment. In a first job, you may have no room yet.`;
    let note = '';
    if (p.kind === 'fhsa') note = `From your answer, you meet the FHSA’s first-time buyer test. You also need to live in Canada and be 18 to 71. You can put in up to ${fmt$(LIMITS.fhsaAnnual)} a year and ${fmt$(LIMITS.fhsaLifetime)} in total, and your room starts the year you open it.${p.rrspAmt > 0 ? ` ${rrspRoom}` : ''}`;
    else if (p.kind === 'rrsp') note = `This assumes you have ${fmt$(p.rrspAmt)} of RRSP room. ${rrspRoom}`;
    else if (p.kind === 'compare') note = `At your income each RRSP dollar saves about ${cents(p.rateAfter)} of tax. That’s useful, but a TFSA keeps your money flexible and its growth tax-free, and RRSP room is worth more in a higher-income year. ${tfsaRoom}`;
    else if (p.noTax) note = `At ${fmt$(a.income)} a year in ${prov} you don’t owe income tax for ${CURRENT_YEAR}, so an RRSP or FHSA deduction wouldn’t lower it now. Your RRSP room waits for a higher-income year. ${tfsaRoom}`;
    else if (p.fhsaBlocked) note = `Because you lived in a home that you or your partner owned since January 1, ${CURRENT_YEAR - 4}, the FHSA isn’t open to you right now. A TFSA works well for a down payment. ${tfsaRoom}`;
    else note = `Prefer a tax break today? Putting ${fmt$(a.amount)} in an RRSP instead would lower your ${CURRENT_YEAR} tax by about ${fmt$(p.taxSaved)}, if you have the room. ${tfsaRoom}`;
    $('[data-r-note]').textContent = note;

    // Next steps
    const step = (b: string, t: string) => `<li><span><b>${b}</b>${t}</span></li>`;
    const open = (acc: string) => step(`Open ${acc} online`, 'It’s free and takes a few minutes. You’ll need your Social Insurance Number and a photo ID.');
    const invest = step('Keep it as cash or invest it', 'Either way it counts, and you can change your mind later.');
    let html = '';
    if (p.kind === 'fhsa') html = open('an FHSA') + step(`Add ${fmt$(p.fhsaAmt)} by ${DEADLINES.fhsa.label}`, 'The FHSA has no 60-day grace period after the year ends.') + invest + step(`Claim it on your ${CURRENT_YEAR} return`, `Line 20805. Your tax software does the math${p.rrspAmt > 0 ? '; the RRSP part goes on line 20800' : ''}.`);
    else if (p.kind === 'rrsp') html = open('an RRSP') + step(`Add ${fmt$(p.rrspAmt)} by ${DEADLINES.rrsp.label}`, `Contributions in the first 60 days of ${CURRENT_YEAR + 1} still count for ${CURRENT_YEAR}.`) + invest + step(`Claim it on your ${CURRENT_YEAR} return`, 'Line 20800. It usually shows up as a bigger refund.');
    else html = open('a TFSA') + step('Add what you’re comfortable with', 'There’s no deadline, and you can add a little each month.') + invest + step('Take money out any time', 'Withdrawals are tax-free, and the room comes back on January 1 of the next year.');
    $('[data-r-steps]').innerHTML = html;

    // Call to action and the detailed calculator (inputs travel in the URL fragment, never to a server)
    const cta = $<HTMLAnchorElement>('[data-r-cta]');
    const ctaAcct = p.kind === 'fhsa' ? 'an FHSA' : p.kind === 'rrsp' ? 'an RRSP' : 'a TFSA';
    cta.innerHTML = `Open ${ctaAcct} with Wealthsimple <span class="arrow" aria-hidden="true">→</span>`;
    const detail = $<HTMLAnchorElement>('[data-r-detail]');
    const hash = new URLSearchParams({ p: a.province, i: String(a.income), r: String(p.rrspAmt), f: String(p.fhsaAmt), y: String(CURRENT_YEAR) });
    detail.href = deductible ? `${p.fhsaAmt > 0 ? '/fhsa-calculator/' : '/rrsp-calculator/'}#${hash}` : '/investment-calculator/';
    detail.textContent = deductible ? 'See the full breakdown' : 'Try other amounts and returns';

    // Why this number
    $('[data-r-why-q]').textContent = deductible ? 'Why do I save this much?' : 'Why a TFSA?';
    const credit = p.rateBefore - p.bracket > 0.015
      ? ` A lower income also gets you more of a credit that shrinks as income rises${a.province === 'ON' ? ' (in Ontario, the LIFT credit or a lower health premium)' : ''}, so each dollar saves about ${cents(p.rateBefore)} in total.`
      : p.bracket - p.rateBefore > 0.015 ? ` Credits linked to your income take back a little, so each dollar saves about ${cents(p.rateBefore)}.` : ` So each dollar you put in saves about ${cents(p.rateBefore)} of tax.`;
    $('[data-r-why]').textContent = deductible
      ? `An RRSP or FHSA contribution is subtracted from your income before tax is worked out. Your last dollars of income in ${prov} are taxed at ${(p.bracket * 100).toFixed(1)}% (federal and provincial together).${credit}${Math.abs(p.rateAfter - p.rateBefore) > 0.005 ? ` A large contribution reaches into a lower bracket, where each dollar saves about ${cents(p.rateAfter)}.` : ''}`
      : p.noTax
        ? 'Everyone gets a basic personal amount and other credits that cancel the tax on lower incomes. With no tax to reduce, a deduction has nothing to save today, while a TFSA still shelters every dollar of growth.'
        : 'A TFSA doesn’t lower your tax today, but everything your savings earn inside it is tax-free, and you can take money out whenever you need it. That flexibility suits savings you may need before retirement.';

    $('[data-r-announce]').textContent = deductible
      ? `Your plan: ${tagFor[1]}. Estimated tax saved for ${CURRENT_YEAR}: ${fmt$(p.taxSaved)}.`
      : `Your plan: ${tagFor[1]}. Saving ${fmt$(a.amount)} a year could grow to about ${fmt$(p.growth.value)} in ${p.growth.years} years at an example 5% return.`;
  }

  syncRail();
}
