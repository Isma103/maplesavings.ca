import { calculateTax, combinedBrackets, deductionSavings, marginalRate, statutoryRates, PROVINCE_NAMES, type Province, type TaxInput } from '../lib/tax/engine';
import { DEADLINES, PARAMS, PUBLISHED_2027, type Year } from '../lib/tax/params';
import { bindMoney, fmt$, fmtK, fmtPct, parseMoney, tweenMoney } from './format';
import { rrspDeductible } from '../lib/fhsa';

const daysUntil = (iso: string) => Math.max(0, Math.ceil((new Date(`${iso}T23:59:59`).getTime() - Date.now()) / 864e5));

export function initSavingsCalculator(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const out = (key: string) => root.querySelectorAll<HTMLElement>(`[data-out="${key}"]`);
  const setText = (key: string, text: string) => out(key).forEach((el) => (el.textContent = text));
  const setHTML = (key: string, html: string) => out(key).forEach((el) => (el.innerHTML = html));
  const focus = root.dataset.focus ?? 'both';

  let year: Year = 2026;
  let announceTimer = 0;
  const provinceSel = $<HTMLSelectElement>('#c-province');
  const fhsaToggle = $<HTMLInputElement>('input[name="fhsaOn"]');
  const fhsaWrap = $('[data-fhsa-wrap]');
  const range = (id: string) => root.querySelector<HTMLInputElement>(`input[type=range][data-for="${id}"]`);
  const schedule = () => requestAnimationFrame(render);
  const income = bindMoney($<HTMLInputElement>('#c-income'), range('c-income'), schedule);
  const rrsp = bindMoney($<HTMLInputElement>('#c-rrsp'), range('c-rrsp'), schedule);
  const fhsa = bindMoney($<HTMLInputElement>('#c-fhsa'), range('c-fhsa'), schedule);
  $<HTMLInputElement>('#c-fhsa').addEventListener('blur', () => { if (fhsa.get() > 16000) { fhsa.set(16000); render(); } });
  const other = bindMoney($<HTMLInputElement>('#c-other'), null, schedule);
  const withheld = bindMoney($<HTMLInputElement>('#c-withheld'), null, schedule);
  // RRSP deduction limit: blank = unknown (result is conditional), any number including 0 = known
  const roomEl = $<HTMLInputElement>('#c-room');
  roomEl.addEventListener('input', schedule);
  roomEl.addEventListener('blur', () => { if (roomEl.value.trim() !== '') roomEl.value = Math.round(parseMoney(roomEl.value)).toLocaleString('en-CA'); });

  // Initial values: page defaults, overridden by a shared #fragment (never sent to a server)
  income.set(Number(root.dataset.income));
  rrsp.set(Number(root.dataset.rrsp));
  fhsa.set(Number(root.dataset.fhsa) || 8000);
  fhsaToggle.checked = focus !== 'rrsp';
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.get('i')) {
    const p = hash.get('p') as Province | null;
    if (p && p in PROVINCE_NAMES) provinceSel.value = p;
    income.set(Number(hash.get('i')));
    rrsp.set(Number(hash.get('r') ?? 0));
    const f = Number(hash.get('f') ?? 0);
    fhsaToggle.checked = f > 0;
    if (f) fhsa.set(f);
    if (hash.get('y') === '2025') year = 2025;
  }

  root.querySelectorAll<HTMLButtonElement>('[data-year]').forEach((b) => {
    b.setAttribute('aria-pressed', String(Number(b.dataset.year) === year));
    b.addEventListener('click', () => {
      year = Number(b.dataset.year) as Year;
      root.querySelectorAll('[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    });
  });
  provinceSel.addEventListener('change', render);
  fhsaToggle.addEventListener('change', render);

  function render() {
    const province = provinceSel.value as Province;
    const fhsaOn = fhsaToggle.checked;
    fhsaWrap.classList.toggle('off', !fhsaOn);
    const inc = income.get();
    const oth = other.get();
    // FHSA can't exceed $16,000 in a year ($8,000 + max $8,000 carried forward)
    const fhsaAmt = fhsaOn ? Math.min(fhsa.get(), 16000) : 0;
    const rrspIn = rrsp.get();
    // Only the part within the deduction limit reduces this year's tax; the rest carries forward
    const roomLimit = roomEl.value.trim() === '' ? null : parseMoney(roomEl.value);
    const { deductible: rrspAmt, carriedForward: rrspLater } = rrspDeductible(rrspIn, roomLimit);
    $('[data-room-wrap]').hidden = rrspIn <= 0;
    const base: TaxInput = { year, province, employmentIncome: inc, otherIncome: oth };
    root.classList.toggle('is-empty', inc + oth <= 0);

    const before = calculateTax(base);
    // FHSA first (it's the better account for buyers), then the RRSP on top of it.
    // Round each piece once and derive every displayed total from the rounded pieces.
    const fhsaSave = Math.round(deductionSavings(base, fhsaAmt));
    const rrspSave = Math.round(deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt));
    const after = calculateTax({ ...base, deductions: fhsaAmt + rrspAmt });
    const total = fhsaSave + rrspSave;
    const fedSave = Math.round(before.federal.net - after.federal.net);
    const deducted = fhsaAmt + rrspAmt;
    const contrib = fhsaAmt + rrspIn;
    const mBefore = marginalRate(base);
    const mAfter = marginalRate({ ...base, deductions: deducted });
    const provName = PROVINCE_NAMES[province];

    // Validation messages
    const limit = PARAMS[year].limits.rrspDollar;
    const warn = $('[data-warn="rrsp"]');
    const note = $('[data-note="rrsp"]');
    note.hidden = !(rrspIn > 0 && roomLimit === null);
    note.textContent = `This assumes you have ${fmt$(rrspIn)} of RRSP room. Room comes from last year’s earned income (18%, up to ${fmt$(limit)}), plus unused room from earlier years. If you had no earned income last year, you have none yet.`;
    const overRoom = rrspLater > 0 || (roomLimit === null && rrspIn > limit);
    warn.hidden = !overRoom;
    if (rrspLater > 0) warn.textContent = `${rrspAmt > 0 ? `Only ${fmt$(rrspAmt)} can be deducted for ${year}. You can deduct the other ${fmt$(rrspLater)}` : `None of this can be deducted for ${year}. You can deduct it`} in a later year once you have room, but more than $2,000 over your limit is taxed at 1% a month.`;
    else if (overRoom) warn.textContent = `More than the ${fmt$(limit)} yearly maximum. That only works if you have unused room from earlier years; check your Notice of Assessment.`;
    $('[data-warn="fhsa"]').hidden = !(fhsaOn && fhsa.get() > 16000);
    const overIncome = contrib > inc + oth && inc + oth > 0;

    setText('year', String(year));
    setText('year2', String(year));
    setText('dataYear', String(year));
    setText('year3', String(year));
    setText('taxBefore', fmt$(before.incomeTax));
    setText('taxAfter', fmt$(after.incomeTax));
    tweenMoney(out('savings')[0], total);
    const peek = out('peek')[0];
    if (peek) tweenMoney(peek, total);
    setHTML('savingsLine', inc + oth <= 0
      ? 'Enter your income to see your savings.'
      : contrib <= 0
        ? `Add an RRSP${fhsaOn ? ' or FHSA' : ''} contribution to see how much tax it takes off.`
        : overIncome
          ? 'Your contributions are larger than your income, so part of the deduction has nothing to reduce. You can carry unused deductions to a later year.'
          : `Every dollar you put in comes back as <b>${Math.round((total / contrib) * 100)}¢</b> of lower tax, so your ${fmt$(contrib)} really costs you ${fmt$(contrib - total)}${rrspIn > 0 && roomLimit === null ? ', if you have the RRSP room' : ''}.`);
    setText('contrib', fmt$(contrib));
    setText('netCost', fmt$(contrib - total));
    const same = fmtPct(mBefore) === fmtPct(mAfter);
    setText('mBefore', fmtPct(mBefore));
    setText('mAfter', same ? '(unchanged)' : fmtPct(mAfter));
    root.querySelector<HTMLElement>('.r-stats .arrow')!.hidden = same;
    setText('avgRate', inc + oth > 0 ? fmtPct(after.incomeTax / (inc + oth)) : '0%');
    setText('fhsaSave', fmt$(fhsaSave));
    setText('rrspSave', fmt$(rrspSave));
    setText('fedSave', fmt$(fedSave));
    setText('provSave', fmt$(total - fedSave));
    setText('provName', provName);
    setText('provName2', provName);
    root.querySelector<HTMLElement>('[data-row="fhsa"]')!.hidden = !fhsaOn;
    const segF = $('[data-bar="fhsa"]'), segR = $('[data-bar="rrsp"]');
    segF.style.width = total ? `${(fhsaSave / total) * 100}%` : '0';
    segR.style.width = total ? `${(rrspSave / total) * 100}%` : '0';

    // Refund estimate when tax withheld is known
    const wh = withheld.get();
    const refundRow = root.querySelector<HTMLElement>('[data-row="refund"]')!;
    refundRow.hidden = wh <= 0;
    if (wh > 0) {
      const diff = wh - after.incomeTax;
      setText('refundLabel', diff >= 0 ? 'Estimated refund' : 'Estimated balance owing');
      setText('refund', fmt$(Math.abs(diff)));
    }

    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => setText('announce', `Estimated tax saved: ${fmt$(total)}. Real cost after tax: ${fmt$(contrib - total)}.`), 700);
    renderLadder(province, before.taxableIncome, deducted);
    {
      // The chart shows bracket rates; say so when credits or premiums make the real saving per dollar differ
      const bracket = statutoryRates(year, province, before.taxableIncome).combined;
      const note = root.querySelector<HTMLElement>('[data-out="ladNote"]')!;
      const gap = mBefore - bracket;
      note.hidden = inc + oth <= 0 || Math.abs(gap) <= 0.015;
      note.textContent = gap > 0
        ? `Your bracket rate is ${fmtPct(bracket)}, but your marginal rate is ${fmtPct(mBefore)}: at your income a lower taxable income also ${province === 'ON' ? 'gets you more of Ontario’s low-income tax credit (LIFT) or lowers the Ontario health premium' : 'gets you more of a credit that shrinks as income rises, or lowers a surtax or premium'}, so each dollar saves more than the bracket alone.`
        : `Your bracket rate is ${fmtPct(bracket)}, but credits linked to your income bring your marginal rate to ${fmtPct(mBefore)}.`;
    }
    renderInsights({ province, inc, fhsaOn, fhsaAmt, rrspAmt, base, contrib: deducted, mAfter });
    renderCta(fhsaAmt, rrspAmt, fhsaSave, rrspSave, mAfter);
  }

  function renderLadder(province: Province, taxable: number, cut: number) {
    const el = $('[data-ladder]');
    const bands = combinedBrackets(year, province);
    const top = Math.max(60000, taxable * 1.12);
    const visible = bands.filter((b) => b.lower < top);
    const maxRate = Math.max(...visible.map((b) => b.combined));
    const cutFrom = Math.max(0, taxable - cut);
    const pos = Math.min(100, (taxable / top) * 100);
    el.innerHTML = `
      <div class="lad-bars">
        ${visible.map((b) => {
          const upper = Math.min(b.upper, top);
          const w = ((upper - b.lower) / top) * 100;
          const filled = Math.max(0, Math.min(upper, taxable) - b.lower) / (upper - b.lower);
          const h = 28 + (b.combined / maxRate) * 72;
          const fedShare = b.federal / b.combined;
          const cutShare = Math.max(0, Math.min(upper, taxable) - Math.max(b.lower, cutFrom)) / (upper - b.lower);
          const cutLeft = Math.max(0, Math.max(b.lower, cutFrom) - b.lower) / (upper - b.lower);
          return `<div class="lad-band ${filled > 0 ? 'on' : ''} ${w < 9 ? 'narrow' : ''}" style="flex:${w} 0 0">
            <span class="lad-rate">${fmtPct(b.combined)}</span>
            <div class="lad-col" style="height:${h}%">
              <div class="lad-fill" style="width:${filled * 100}%">
                <div class="lad-prov" style="height:${(1 - fedShare) * 100}%"></div><div class="lad-fed" style="height:${fedShare * 100}%"></div>
              </div>
              ${cutShare > 0 ? `<div class="lad-cut" style="left:${cutLeft * 100}%;width:${cutShare * 100}%"></div>` : ''}
            </div>
            <span class="lad-tick">${b.lower === 0 ? '$0' : fmtK(b.lower)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="lad-marker ${pos > 70 ? 'end' : pos < 22 ? 'start' : ''}" style="left:${pos}%"><span>Your taxable income ${fmtK(taxable)}</span></div>`;
    el.setAttribute('aria-label', `Bracket chart: taxable income ${fmt$(taxable)} reaches a combined rate of ${fmtPct(bands.filter((b) => b.lower < taxable).at(-1)?.combined ?? 0)}; contributions remove the top ${fmt$(cut)}.`);
  }

  function renderInsights(s: { province: Province; inc: number; fhsaOn: boolean; fhsaAmt: number; rrspAmt: number; base: TaxInput; contrib: number; mAfter: number }) {
    const box = $('[data-insights]');
    const cards: { chip: string; maple?: boolean; title: string; body: string }[] = [];
    const taxableAfter = calculateTax({ ...s.base, deductions: s.contrib }).taxableIncome;
    const bands = combinedBrackets(year, s.province);
    const band = bands.filter((b) => b.lower < taxableAfter).at(-1);
    if (band && band.lower > 0 && s.inc > 0) {
      const room = taxableAfter - band.lower;
      const below = marginalRate({ ...s.base, deductions: s.contrib + room + 100 });
      cards.push({
        chip: 'Bracket edge',
        title: `Your next ${fmt$(room)} of deductions still saves about ${Math.round(s.mAfter * 100)}¢ per dollar`,
        body: `After that you drop into a lower bracket and each extra dollar saves about ${Math.round(below * 100)}¢. Anything beyond can wait for a higher-income year: unused RRSP and FHSA deductions carry forward.`,
      });
    }
    if (s.fhsaOn && s.fhsaAmt < 8000) {
      cards.push({ chip: 'FHSA first', title: 'Fill the FHSA before the RRSP', body: 'Both are deductible, but FHSA withdrawals for a first home are tax-free and never repaid. Home Buyers’ Plan withdrawals from an RRSP must be paid back over 15 years.' });
    } else if (!s.fhsaOn && focus !== 'rrsp') {
      cards.push({ chip: 'Buying a first home?', title: 'An FHSA gives the same deduction, then tax-free withdrawals', body: 'If, this year and in the previous four calendar years, you haven’t lived in a home owned by you or your current spouse or common-law partner, you can likely open an FHSA: $8,000 a year, $40,000 in total.' });
    }
    if (s.mAfter < 0.25 && s.contrib > 0) {
      cards.push({ chip: 'Low bracket', title: 'You could get more by claiming later', body: 'At your rate each dollar saves less than 25¢. You can contribute now and claim the deduction in a year your income is higher; a TFSA may suit you better this year.' });
    }
    const rrspLimit = PARAMS[year].limits.rrspDollar;
    if (s.rrspAmt > 0 && roomEl.value.trim() === '') {
      cards.push({ chip: 'Check your room', maple: true, title: 'The RRSP saving depends on your deduction limit', body: `New room is 18% of last year’s earned income, up to ${fmt$(rrspLimit)} for ${year}, plus unused room. Your exact limit is on your Notice of Assessment or in CRA My Account. Enter it above to see what you can deduct this year.` });
    }
    const fDays = daysUntil(DEADLINES.fhsa.date), rDays = daysUntil(DEADLINES.rrsp.date);
    if (year === 2026) cards.push({
      chip: 'Deadlines', maple: true,
      title: s.fhsaOn ? `FHSA: ${fDays} days left to count for 2026` : `RRSP: ${rDays} days left to count for 2026`,
      body: s.fhsaOn
        ? `FHSA contributions count for 2026 only if they’re in by ${DEADLINES.fhsa.label}; there’s no 60-day grace period. RRSP contributions count until ${DEADLINES.rrsp.label}.`
        : `RRSP contributions made by ${DEADLINES.rrsp.label} can be deducted on your 2026 return, filed by ${DEADLINES.filing.label}.`,
    });
    box.innerHTML = cards.slice(0, 3).map((c) => `<article class="insight"><span class="chip ${c.maple ? 'chip-maple' : ''}">${c.chip}</span><h4>${c.title}</h4><p>${c.body}</p></article>`).join('');
  }

  function renderCta(fhsaAmt: number, rrspAmt: number, fhsaSave: number, rrspSave: number, mRate: number) {
    const btn = (label: string) => setHTML('ctaBtn', `${label} <span class="arrow" aria-hidden="true">→</span>`);
    const steps = (items: string[]) => setHTML('ctaSteps', items.map((s) => `<li>${s}</li>`).join(''));
    if (year !== 2026) {
      setText('ctaTitle', 'Planning ahead? Switch to 2026 to see this year’s savings');
      setText('ctaBody', `The ${year} contribution deadlines have passed. The same accounts work for 2026: FHSA by ${DEADLINES.fhsa.label}, RRSP by ${DEADLINES.rrsp.label}.`);
      steps([]); btn('Open an account with Wealthsimple');
      return;
    }
    if (mRate < 0.25 && fhsaAmt === 0) {
      setText('ctaTitle', 'At your tax rate, a TFSA may serve you better this year');
      setText('ctaBody', 'Your RRSP deduction saves less than 25¢ per dollar right now. A TFSA grows tax-free and keeps your RRSP room for a higher-income year, when the deduction is worth more.');
      steps(['Open a TFSA (a few minutes online)', `Contribute up to $7,000 for 2026 plus unused room (${fmt$(PUBLISHED_2027.tfsa)} more from January 1, 2027)`, 'Keep your RRSP room for later']);
      btn('Open a TFSA with Wealthsimple');
      return;
    }
    if (fhsaAmt > 0) {
      setText('ctaTitle', `Open your FHSA by December 31 to claim ${fmt$(fhsaSave)}`);
      setText('ctaBody', rrspSave > 0
        ? `That’s the FHSA part of your saving. The other ${fmt$(rrspSave)} comes from your RRSP, which you can fund until ${DEADLINES.rrsp.label}.`
        : `Your ${fmt$(fhsaAmt)} FHSA contribution only reduces your 2026 tax if it’s in the account by ${DEADLINES.fhsa.label}.`);
      steps(['Open an FHSA (a few minutes online)', `Contribute ${fmt$(fhsaAmt)} by December 31, 2026`, 'Claim it on line 20805 of your 2026 return']);
      btn('Open an FHSA with Wealthsimple');
    } else if (rrspAmt > 0) {
      setText('ctaTitle', `Contribute by ${DEADLINES.rrsp.label} to claim ${fmt$(rrspSave)}`);
      setText('ctaBody', 'An RRSP contribution made in the first 60 days of 2027 still reduces your 2026 tax. Opening the account first gives your transfer time to land.');
      steps(['Open an RRSP (a few minutes online)', `Contribute ${fmt$(rrspAmt)} by ${DEADLINES.rrsp.label}`, 'Claim it on line 20800 of your 2026 return']);
      btn('Open an RRSP with Wealthsimple');
    } else {
      setText('ctaTitle', 'Open the account, then contribute before the deadline');
      setText('ctaBody', 'The deduction only exists once the money is in a registered account.');
      steps([]); btn('Open an account with Wealthsimple');
    }
  }

  // Share a scenario: values live in the #fragment, which browsers never send to a server
  const shareBtn = $<HTMLButtonElement>('[data-share]');
  shareBtn.addEventListener('click', async () => {
    const p = new URLSearchParams({ p: provinceSel.value, i: String(income.get()), r: String(rrsp.get()), f: String(fhsaToggle.checked ? fhsa.get() : 0), y: String(year) });
    const url = `${location.origin}${location.pathname}#${p}`;
    try { await navigator.clipboard.writeText(url); shareBtn.textContent = 'Link copied. Your numbers stay in the link, not on our server.'; }
    catch { history.replaceState(null, '', `#${p}`); shareBtn.textContent = 'Link updated in your address bar'; }
    setTimeout(() => (shareBtn.textContent = 'Copy a link to this scenario'), 3500);
  });

  // Mobile: show a slim savings bar while the inputs are on screen and the result isn't
  const peekEl = root.querySelector<HTMLElement>('[data-peek]');
  if (peekEl && 'IntersectionObserver' in window) {
    let formIn = false, resultIn = false;
    const update = () => peekEl.classList.toggle('show', formIn && !resultIn);
    new IntersectionObserver(([e]) => { formIn = e.isIntersecting; update(); }).observe($('.calc-inputs'));
    new IntersectionObserver(([e]) => { resultIn = e.isIntersecting; update(); }, { threshold: 0.25 }).observe($('.calc-result'));
  }

  render();
}
