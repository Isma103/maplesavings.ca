import { calculateTax, deductionSavings, marginalRate, statutoryRates, PROVINCE_NAMES, type Province } from '../lib/tax/engine';
import { mountPeek } from './peek';
import { DEADLINES, PARAMS, PUBLISHED_2027 } from '../lib/tax/params';
import { fmt$, groupDigits, parseMoney } from './format';

type Plan = 'fhsa' | 'rrsp' | 'compare' | 'tfsa';

/** Rolling-digit number (odometer): each digit is a 0-9 strip shifted into place. */
function renderOdometer(el: HTMLElement, text: string) {
  const chars = [...text];
  if (el.children.length !== chars.length) {
    el.innerHTML = chars.map((c) => /\d/.test(c)
      ? '<span class="odo-col"><span class="odo-strip">' + '0123456789'.split('').map((d) => `<span>${d}</span>`).join('') + '</span></span>'
      : `<span class="odo-sep">${c}</span>`).join('');
  }
  chars.forEach((c, i) => {
    const col = el.children[i] as HTMLElement;
    if (/\d/.test(c)) (col.firstElementChild as HTMLElement).style.transform = `translateY(-${Number(c)}em)`;
    else col.textContent = c;
  });
  el.setAttribute('data-value', text);
}

export function initQuickEstimate(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const incomeEl = $<HTMLInputElement>('#qe-income');
  const provEl = $<HTMLSelectElement>('#qe-province');
  const amountEl = $<HTMLInputElement>('#qe-amount');
  const homeEls = root.querySelectorAll<HTMLInputElement>('input[name="home"]');
  let announce = 0;
  const setPeek = mountPeek(root.querySelector('.qe-form')!, root.querySelector('.qe-result')!);

  const preset = root.dataset.home;
  if (preset) homeEls.forEach((r) => (r.checked = r.value === preset));
  // Goal shortcuts elsewhere on the page can set the home answer
  root.addEventListener('qe:goal', ((e: CustomEvent<{ home?: string }>) => {
    if (e.detail.home) homeEls.forEach((r) => (r.checked = r.value === e.detail.home));
    render();
    incomeEl.focus({ preventScroll: true });
  }) as EventListener);

  const syncRange = () => amountEl.style.setProperty('--pct', `${((Number(amountEl.value) - 500) / 15500) * 100}%`);

  function render() {
    syncRange();
    const income = Math.min(parseMoney(incomeEl.value), 5_000_000);
    const province = provEl.value as Province;
    const home = [...homeEls].find((r) => r.checked)?.value ?? '';
    const amount = Number(amountEl.value);
    $('[data-amount-out]').textContent = fmt$(amount);
    $('[data-per-month]').textContent = fmt$(amount / 12);

    const empty = income <= 0;
    $('[data-qe-empty]').hidden = !empty;
    $('[data-qe-full]').hidden = empty;
    $('[data-qe-next]').hidden = empty;
    if (empty) { setPeek('', ''); return; }

    const base = { year: 2026 as const, province, employmentIncome: income };
    const before = calculateTax(base);
    // First-home savers: FHSA first (up to $8,000 for a first year), anything above goes to an RRSP
    const fhsaAmt = home === 'yes' ? Math.min(amount, 8000) : 0;
    const rrspAmt = amount - fhsaAmt;
    const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
    const rrspSave = Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt));
    const total = fhsaSave + rrspSave;
    const after = Math.max(0, before.incomeTax - total);
    const rate = marginalRate({ ...base, deductions: amount });
    const rateBefore = marginalRate(base);
    const noTax = before.incomeTax < 1;
    const plan: Plan = noTax ? 'tfsa' : fhsaAmt > 0 ? 'fhsa' : rate < 0.25 ? 'compare' : 'rrsp';
    const cents = (r: number) => Math.round(r * 100);
    const bracket = statutoryRates(2026, province, before.taxableIncome).combined;
    const provName = PROVINCE_NAMES[province];

    $('[data-qe-owed]').textContent = fmt$(before.incomeTax);
    renderOdometer($('[data-odo]'), fmt$(total));
    setPeek('Tax you could save', fmt$(total));
    const acctName = fhsaAmt > 0 && rrspAmt > 0 ? 'an FHSA and an RRSP' : fhsaAmt > 0 ? 'an FHSA' : 'an RRSP';
    $('[data-qe-sentence]').innerHTML = noTax
      ? `At ${fmt$(income)} a year in ${provName}, you don’t owe income tax for 2026, so putting money in an RRSP or FHSA wouldn’t lower it right now.`
      : `Putting <b>${fmt$(amount)}</b> into ${acctName} could lower your 2026 income tax by about <b>${fmt$(total)}</b>. The money stays yours; it just costs you ${fmt$(amount - total)} after the tax you save.`;
    const max = Math.max(before.incomeTax, 1);
    $('[data-before]').textContent = fmt$(before.incomeTax);
    $('[data-after]').textContent = fmt$(after);
    $<HTMLElement>('[data-bar-before]').style.width = `${(before.incomeTax / max) * 100}%`;
    $<HTMLElement>('[data-bar-after]').style.width = `${(after / max) * 100}%`;
    $('[data-qe-why-q]').textContent = noTax ? 'Why is it $0?' : 'Why do I save this much?';
    const credit = rateBefore - bracket > 0.015
      ? ` On top of that, a lower income ${province === 'ON' ? 'gets you more of Ontario’s low-income tax credit (LIFT) or lowers the Ontario health premium' : 'gets you more of a tax credit that shrinks as income rises, or lowers a surtax or premium'}, so each dollar you put in saves about ${cents(rateBefore)}¢ in total.`
      : bracket - rateBefore > 0.015 ? ` Credits linked to your income take back a little of that, so each dollar saves about ${cents(rateBefore)}¢.` : ` So each dollar you put in saves about ${cents(rateBefore)}¢ of tax.`;
    $('[data-qe-why]').textContent = noTax
      ? 'Everyone gets a basic personal amount and other credits that cancel the tax on lower incomes. When there’s no tax to reduce, a deduction has nothing to save. You can still contribute and claim the deduction in a later year when your income is higher.'
      : `An RRSP or FHSA contribution is subtracted from your income before tax is worked out. Your last dollars of income in ${provName} fall in the ${(bracket * 100).toFixed(1)}% tax bracket (federal and provincial together).${credit}${Math.abs(rate - rateBefore) > 0.005 ? ` A large contribution moves part of your income into a lower bracket, where each dollar saves about ${cents(rate)}¢.` : ''}`;

    // Which account, in plain words
    const roomNote = rrspAmt > 0
      ? `<p>This assumes you have ${fmt$(rrspAmt)} of RRSP room. Room comes from last year’s earned income (18%, up to ${fmt$(PARAMS[2026].limits.rrspDollar)}) plus any unused room, and your exact limit is on your Notice of Assessment. If you had no earned income last year, you won’t have room yet, so the RRSP part wouldn’t lower this year’s tax.</p>` : '';
    const acct = $('[data-qe-acct]');
    const tfsaRoom = `You can put in up to $7,000 for 2026, plus unused room from past years (room builds from the year you turn 18). Another ${fmt$(PUBLISHED_2027.tfsa)} of room arrives on January 1, 2027.`;
    if (plan === 'tfsa') {
      acct.innerHTML = `<span class="acct-tag">Worth a look: TFSA</span><p><b>A Tax-Free Savings Account (TFSA)</b> doesn’t lower your tax today, but everything your savings earn inside it is tax-free, and you can take money out any time. At your income it’s usually the better first account. ${tfsaRoom}</p>`;
    } else if (plan === 'compare') {
      acct.innerHTML = `<span class="acct-tag">Worth comparing: RRSP or TFSA</span><p>At your income each dollar in an <b>RRSP</b> (a retirement account) saves about ${cents(rate)}¢ of tax. That’s useful, but a <b>Tax-Free Savings Account (TFSA)</b> keeps your money flexible: its growth is tax-free and you can take money out any time. Using a TFSA now also saves your RRSP room for a higher-income year, when it’s worth more. ${tfsaRoom}</p>${home === '' ? '<p>Saving for a first home? Answer question 3: an FHSA gives the same tax break plus tax-free withdrawals for your home.</p>' : ''}`;
    } else if (plan === 'fhsa') {
      acct.innerHTML = `<span class="acct-tag">Fits your answers: FHSA</span><p><b>A First Home Savings Account (FHSA)</b> is for first-time buyers: people who haven’t lived, this year or in the previous four calendar years, in a home owned by them or their current spouse or common-law partner. What you put in lowers your tax now, and when you buy your first home you take it out tax-free. Up to $8,000 a year, $40,000 in total.</p>${rrspAmt > 0 ? `<p>The ${fmt$(rrspAmt)} above $8,000 goes into an <b>RRSP</b>, a retirement account that also lowers your tax today.</p>` : ''}${roomNote}`;
    } else {
      acct.innerHTML = `<span class="acct-tag">Fits your answers: RRSP</span><p><b>A Registered Retirement Savings Plan (RRSP)</b> is a savings account for later in life. What you put in lowers your tax today; you pay tax when you take it out, usually in retirement when your income is lower.</p>${home === '' ? '<p>Saving for a first home? Answer question 3: an FHSA gives the same tax break and tax-free withdrawals for your home.</p>' : ''}${roomNote}`;
    }

    // Next steps and call to action
    const steps = $('[data-next-steps]');
    const btn = $<HTMLAnchorElement>('[data-next-btn]');
    const detail = $<HTMLAnchorElement>('[data-next-detail]');
    const hash = new URLSearchParams({ p: province, i: String(income), r: String(rrspAmt), f: String(fhsaAmt), y: '2026' });
    detail.href = plan === 'tfsa' ? '/investment-calculator/' : `${fhsaAmt > 0 ? '/fhsa-calculator/' : '/rrsp-calculator/'}#${hash}`;
    detail.textContent = plan === 'tfsa' ? 'See how TFSA savings could grow' : 'See the detailed breakdown';
    const step = (b: string, t: string) => `<li><span><b>${b}</b>${t}</span></li>`;
    if (plan === 'fhsa') {
      $('[data-next-title]').textContent = `Open an FHSA by December 31 to save about ${fmt$(fhsaSave)} on your 2026 taxes`;
      steps.innerHTML = step('Open an FHSA online', 'Free to open, a few minutes. You’ll need your SIN and a photo ID.')
        + step(`Add ${fmt$(fhsaAmt)} by ${DEADLINES.fhsa.label}`, 'Move it from your bank account. There’s no 60-day grace period for the FHSA.')
        + step('Keep it as cash or invest it', 'Either way it counts. You can change your mind later.')
        + step('Claim it when you file in 2027', 'It goes on line 20805 of your 2026 return, and the tax software does the math.');
      btn.innerHTML = 'Open an FHSA with Wealthsimple <span class="arrow" aria-hidden="true">→</span>';
    } else if (plan === 'rrsp') {
      $('[data-next-title]').textContent = `Contribute by ${DEADLINES.rrsp.label} to save about ${fmt$(rrspSave)} on your 2026 taxes`;
      steps.innerHTML = step('Open an RRSP online', 'Free to open, a few minutes. You’ll need your SIN and a photo ID.')
        + step(`Add ${fmt$(rrspAmt)} by ${DEADLINES.rrsp.label}`, 'Contributions in the first 60 days of 2027 still count for 2026.')
        + step('Keep it as cash or invest it', 'You can start with cash and invest when you’re ready.')
        + step('Claim it when you file in 2027', 'It goes on line 20800 of your 2026 return.');
      btn.innerHTML = 'Open an RRSP with Wealthsimple <span class="arrow" aria-hidden="true">→</span>';
    } else if (plan === 'compare') {
      $('[data-next-title]').textContent = 'At your tax rate, a TFSA may serve you better this year';
      steps.innerHTML = step('Open a TFSA online', 'Free to open, a few minutes. You’ll need your SIN and a photo ID.')
        + step('Add what you’re comfortable with', 'Growth and withdrawals are tax-free, and you can take it out any time.')
        + step('Prefer the tax break now?', `An RRSP would save you about ${fmt$(total)} for 2026 if you add ${fmt$(amount)} by ${DEADLINES.rrsp.label}.`)
        + step('Or keep your RRSP room for later', 'It carries forward, and it’s worth more when your income is higher.');
      btn.innerHTML = 'Open a TFSA with Wealthsimple <span class="arrow" aria-hidden="true">→</span>';
    } else {
      $('[data-next-title]').textContent = 'Start with a TFSA: your savings grow tax-free';
      steps.innerHTML = step('Open a TFSA online', 'Free to open, a few minutes. You’ll need your SIN and a photo ID.')
        + step('Add what you’re comfortable with', 'Up to $7,000 for 2026, plus unused room from earlier years (room builds from the year you turn 18).')
        + step('Keep it as cash or invest it', 'Growth and withdrawals are tax-free.')
        + step('Keep your RRSP room for later', 'It carries forward, and it’s worth more when your income is higher.');
      btn.innerHTML = 'Open a TFSA with Wealthsimple <span class="arrow" aria-hidden="true">→</span>';
    }

    clearTimeout(announce);
    announce = window.setTimeout(() => {
      $('[data-qe-announce]').textContent = noTax
        ? 'At this income you don’t owe income tax for 2026, so a contribution would not lower it. A TFSA is suggested.'
        : `Estimated income tax ${fmt$(before.incomeTax)}. Estimated tax savings: ${fmt$(total)} on a ${fmt$(amount)} contribution.`;
    }, 400);
  }

  incomeEl.addEventListener('input', () => requestAnimationFrame(render));
  incomeEl.addEventListener('blur', () => { incomeEl.value = groupDigits(parseMoney(incomeEl.value)); });
  provEl.addEventListener('change', render);
  homeEls.forEach((r) => r.addEventListener('change', render));
  amountEl.addEventListener('input', () => requestAnimationFrame(render));
  render();
}
