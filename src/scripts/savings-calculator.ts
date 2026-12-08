import { calculateTax, combinedBrackets, deductionSavings, marginalRate, statutoryRates, PROVINCE_NAMES, type Province, type TaxInput } from '../lib/tax/engine';
import { DEADLINES, PARAMS, PUBLISHED_2027, type Year } from '../lib/tax/params';
import { bindMoney, fmt$, fmtK, fmtPct, parseMoney, tweenMoney } from './format';
import { rrspDeductible } from '../lib/fhsa';
import { guessProvince, readProfile, writeProfile } from '../lib/profile';
import { countdown, daysLeft, inWindow, phase, sixtiethDay } from '../lib/dated';
import { filledNote } from './you-note';
import { resultShown } from './funnel';
import { wirePeek } from './peek';

// "Deposits made now count for 2027" stops being true as well: for an FHSA when 2027 ends, for an RRSP on
// day 60 of 2028 (the CRA has not published that deadline, so it is never shown: it only ends the wording).
const NEXT_ENDS = {
  fhsa: `${Number(DEADLINES.fhsa.date.slice(0, 4)) + 1}-12-31`,
  rrsp: sixtiethDay(Number(DEADLINES.rrsp.date.slice(0, 4)) + 1),
};

export function initSavingsCalculator(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const out = (key: string) => root.querySelectorAll<HTMLElement>(`[data-out="${key}"]`);
  const setText = (key: string, text: string) => out(key).forEach((el) => (el.textContent = text));
  const setHTML = (key: string, html: string) => out(key).forEach((el) => (el.innerHTML = html));
  const row = (key: string) => root.querySelector<HTMLElement>(`[data-row="${key}"]`)!;
  const focus = root.dataset.focus ?? 'both';
  const provincePage = $('.calc-result').dataset.lead === 'tax';

  let year: Year = 2026;
  let announceTimer = 0;
  let saveTimer = 0;
  let ready = false;
  let saving = false; // the answer shows a saving (something is contributed)
  const provinceSel = $<HTMLSelectElement>('#c-province');
  const fhsaToggle = $<HTMLInputElement>('input[name="fhsaOn"]');
  const fhsaWrap = $('[data-fhsa-wrap]');
  const youNote = $('[data-you]');
  // The "Example" chip on the answer: shown while the figures are the page's own example
  const exampleChip = $('[data-example]');
  const showExample = (on: boolean) => { exampleChip.hidden = !on; };
  const folds = [...root.querySelectorAll<HTMLDetailsElement>('[data-fold]')];
  const ladderFold = $<HTMLDetailsElement>('[data-ladder-fold]');
  const range = (id: string) => root.querySelector<HTMLInputElement>(`input[type=range][data-for="${id}"]`);
  const schedule = () => requestAnimationFrame(render);
  // What the visitor types here follows them to the other calculators for the rest of the visit.
  const remember = () => {
    if (!ready) return;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      writeProfile({ income: income.get(), province: provinceSel.value as Province, rrspRoom: roomEl.value.trim() === '' ? undefined : parseMoney(roomEl.value) });
      youNote.hidden = true;
    }, 400);
  };
  const income = bindMoney($<HTMLInputElement>('#c-income'), range('c-income'), () => { remember(); schedule(); });
  const rrsp = bindMoney($<HTMLInputElement>('#c-rrsp'), range('c-rrsp'), schedule);
  const fhsa = bindMoney($<HTMLInputElement>('#c-fhsa'), range('c-fhsa'), schedule);
  // An FHSA figure above the yearly ceiling is cut to it on leaving the field. The warning that says
  // why stays on screen until the figure is edited again.
  let fhsaCut = false;
  $<HTMLInputElement>('#c-fhsa').addEventListener('blur', () => { if (fhsa.get() > 16000) { fhsa.set(16000); fhsaCut = true; render(); } });
  $<HTMLInputElement>('#c-fhsa').addEventListener('input', () => { fhsaCut = false; });
  range('c-fhsa')?.addEventListener('input', () => { fhsaCut = false; });
  const other = bindMoney($<HTMLInputElement>('#c-other'), null, schedule);
  const withheld = bindMoney($<HTMLInputElement>('#c-withheld'), null, schedule);
  // RRSP deduction limit: blank = unknown (result is conditional), any number including 0 = known
  const roomEl = $<HTMLInputElement>('#c-room');
  roomEl.addEventListener('input', () => { remember(); schedule(); });
  roomEl.addEventListener('blur', () => { if (roomEl.value.trim() !== '') roomEl.value = Math.round(parseMoney(roomEl.value)).toLocaleString('en-CA'); });
  // The room estimate further down the page can hand its figure up to this field.
  document.addEventListener('ms:rrsp-room', (e) => {
    roomEl.value = Math.round((e as CustomEvent<number>).detail).toLocaleString('en-CA');
    if (rrsp.get() <= 0) rrsp.set(Math.min(5000, (e as CustomEvent<number>).detail));
    const fold = roomEl.closest('details'); // the limit field lives in a fold: show where the figure went
    if (fold) fold.open = true;
    remember();
    render();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Starting values: the page's example, then what this visitor already told the site during the
  // visit, then a shared #fragment (which is never sent to a server).
  income.set(Number(root.dataset.income));
  rrsp.set(Number(root.dataset.rrsp));
  fhsa.set(Number(root.dataset.fhsa) || 8000);
  fhsaToggle.checked = root.dataset.fhsaOn === '1';
  // A general calculator opens on the visitor's likely province (time zone and language, never sent
  // anywhere); the picker stays on screen so a wrong guess is one tap away. A province page keeps its own.
  const startProvince = provincePage ? (root.dataset.province ?? 'ON') : guessProvince(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language);
  provinceSel.value = startProvince;
  const you = readProfile();
  if (you.income !== undefined) {
    income.set(you.income);
    if (you.province && !provincePage) provinceSel.value = you.province;
    if (you.rrspRoom !== undefined) roomEl.value = Math.round(you.rrspRoom).toLocaleString('en-CA');
    showExample(false);
    filledNote(youNote, 'Filled in with what you entered earlier in this visit. It stays on this device.', () => {
      income.set(Number(root.dataset.income));
      provinceSel.value = startProvince;
      roomEl.value = '';
      showExample(true);
      render();
    });
  }
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.get('i')) {
    const p = hash.get('p') as Province | null;
    if (p && p in PROVINCE_NAMES) provinceSel.value = p;
    income.set(Number(hash.get('i')));
    rrsp.set(Number(hash.get('r') ?? 0));
    const f = Number(hash.get('f') ?? 0);
    // The FHSA calculator is about the FHSA: it has no switch to turn the account off
    fhsaToggle.checked = f > 0 || focus === 'fhsa';
    if (f) fhsa.set(f);
    if (hash.get('y') === '2025') year = 2025;
    youNote.hidden = true;
    showExample(false);
  }
  // The first change makes the figures the visitor's own
  const edited = () => showExample(false);
  $('.tool-in').addEventListener('input', edited);
  $('.tool-in').addEventListener('change', edited);

  root.querySelectorAll<HTMLButtonElement>('[data-year]').forEach((b) => {
    b.setAttribute('aria-pressed', String(Number(b.dataset.year) === year));
    b.addEventListener('click', () => {
      year = Number(b.dataset.year) as Year;
      root.querySelectorAll('[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      edited();
      render();
    });
  });
  provinceSel.addEventListener('change', () => { remember(); render(); });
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
    const taxBefore = Math.round(before.incomeTax);
    const mBefore = marginalRate(base);
    const mAfter = marginalRate({ ...base, deductions: deducted });
    const provName = PROVINCE_NAMES[province];

    // Validation messages
    const limit = PARAMS[year].limits.rrspDollar;
    const warn = $('[data-warn="rrsp"]');
    const note = $('[data-note="rrsp"]');
    // One box per field. Grey when the figure rests on room we can't see; red only when a limit the
    // visitor gave is passed (a penalty can follow) or we changed their number.
    note.hidden = !(rrspIn > 0 && roomLimit === null);
    note.textContent = rrspIn > limit
      ? `This assumes you have ${fmt$(rrspIn)} of RRSP room. One year adds ${fmt$(limit)} at most, so that much only fits with room you haven’t used from earlier years.`
      : `Assumes ${fmt$(rrspIn)} of RRSP room. No earnings last year means no new room.`;
    warn.hidden = rrspLater <= 0;
    if (rrspLater > 0) warn.textContent = `${rrspAmt > 0 ? `Only ${fmt$(rrspAmt)} can be deducted for ${year}. You can deduct the other ${fmt$(rrspLater)}` : `None of this can be deducted for ${year}. You can deduct it`} in a later year once you have room, but more than $2,000 over your limit is taxed at 1% a month.`;
    const fhsaWarned = fhsaOn && (fhsa.get() > 16000 || fhsaCut);
    $('[data-warn="fhsa"]').hidden = !fhsaWarned;
    // A new FHSA has one year of room; anything above it needs room carried forward from an earlier year
    $('[data-note="fhsa"]').hidden = fhsaWarned || !(fhsaOn && fhsaAmt > PARAMS[year].limits.fhsaAnnual);
    const overIncome = contrib > inc + oth && inc + oth > 0;

    for (const k of ['year', 'year3', 'dataYear']) setText(k, String(year));
    setText('taxBefore', fmt$(taxBefore));
    setText('taxAfter', fmt$(taxBefore - total));
    tweenMoney(out('savings')[0], total);
    setText('savingsNeg', `−${fmt$(total)}`);
    const peek = out('peek')[0];
    if (peek) tweenMoney(peek, contrib > 0 ? total : taxBefore);
    setText('peekLabel', contrib > 0 ? 'Less tax' : 'Income tax');
    saving = contrib > 0 && inc + oth > 0;
    peekRefresh?.();
    setHTML('savingsLine', inc + oth <= 0
      ? 'Enter your income to see your savings.'
      : contrib <= 0
        ? `Add an amount for your ${fhsaOn ? 'FHSA or RRSP' : 'RRSP'} to see what it takes off your tax.`
        : overIncome
          ? 'You’re putting in more than you earn, so part of the deduction has nothing to reduce. You can claim the unused part in a later year.'
          : `About <b>${Math.round((total / contrib) * 100)}¢</b> comes back for each dollar you put in${rrspIn > 0 && roomLimit === null ? ', if you have the RRSP room' : ''}. You still put in the full ${fmt$(contrib)}; the saving arrives when you file.`);
    setText('fhsaIn', fmt$(fhsaAmt));
    setText('rrspIn', fmt$(rrspIn));
    row('fhsaIn').hidden = !fhsaOn;
    row('rrspIn').hidden = rrspIn <= 0 && fhsaOn;
    setText('netCost', fmt$(contrib - total));
    const same = fmtPct(mBefore) === fmtPct(mAfter);
    setText('mBefore', fmtPct(mBefore));
    setText('mAfter', same ? '' : fmtPct(mAfter));
    const arrow = root.querySelector<HTMLElement>('.marg-arrow');
    if (arrow) arrow.hidden = same;
    setText('avgRate', inc + oth > 0 ? fmtPct((taxBefore - total) / (inc + oth)) : '0%');
    // Province pages answer their own question under the tax: the rate on the next dollar and the share
    // of income, before any contribution; and they show no saving at all until there is a contribution.
    setText('mNow', same ? fmtPct(mBefore) : `${fmtPct(mBefore)} → ${fmtPct(mAfter)}`);
    setText('avgNow', inc + oth > 0 ? fmtPct(taxBefore / (inc + oth)) : '0%');
    $('.res-save').hidden = provincePage && contrib <= 0;
    {
      const cents = Math.round((contrib > 0 ? total / contrib : mBefore) * 100);
      setText('ladQ', cents <= 0 ? 'Why a deduction saves nothing at this income' : contrib > 0 ? `Why each dollar saves about ${cents}¢` : `Why your next dollar is taxed about ${cents}¢`);
    }
    setText('fhsaSave', fmt$(fhsaSave));
    setText('rrspSave', fmt$(rrspSave));
    setText('fedSave', fmt$(fedSave));
    setText('provSave', fmt$(total - fedSave));
    for (const k of ['provName', 'provName2', 'provName3']) setText(k, provName);
    row('fhsa').hidden = !fhsaOn;
    row('rrsp').hidden = rrspIn <= 0;
    $('[data-split]').hidden = contrib <= 0;
    const share = (k: string, v: number) => ($(`[data-bar="${k}"]`).style.width = contrib > 0 ? `${(Math.max(0, v) / contrib) * 100}%` : '0');
    share('you', contrib - total); share('back', total);
    setText('youLabel', `${fmt$(contrib - total)} from you`);
    setText('backLabel', `${fmt$(total)} back at tax time`);

    // Refund estimate when tax withheld is known
    const wh = withheld.get();
    const refundRow = row('refund');
    refundRow.hidden = wh <= 0;
    if (wh > 0) {
      const diff = wh - (taxBefore - total);
      setText('refundLabel', diff >= 0 ? 'Estimated refund' : 'Estimated balance owing');
      setText('refund', fmt$(Math.abs(diff)));
    }

    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => setText('announce', `Estimated income tax: ${fmt$(taxBefore)}. Your contributions take off ${fmt$(total)}, so they cost you ${fmt$(contrib - total)} after tax.`), 700);
    renderLadder(province, before.taxableIncome, deducted);
    {
      // The chart shows bracket rates; say so when credits or premiums make the real saving per dollar differ
      const bracket = statutoryRates(year, province, before.taxableIncome).combined;
      const lad = root.querySelector<HTMLElement>('[data-out="ladNote"]')!;
      const gap = mBefore - bracket;
      lad.hidden = inc + oth <= 0 || Math.abs(gap) <= 0.015;
      lad.textContent = gap > 0
        ? `Your bracket rate is ${fmtPct(bracket)}, but your marginal rate is ${fmtPct(mBefore)}: at your income a lower taxable income also ${province === 'ON' ? 'gets you more of Ontario’s low-income tax credit (LIFT) or lowers the Ontario health premium' : 'gets you more of a credit that shrinks as income rises, or lowers a surtax or premium'}, so each dollar saves more than the bracket alone.`
        : `Your bracket rate is ${fmtPct(bracket)}, but credits linked to your income bring your marginal rate to ${fmtPct(mBefore)}.`;
    }
    // A province page with nothing contributed: what an example RRSP deposit would do at this income.
    // $5,000 from $50,000 of pay, $2,000 from $20,000, none below that; never more than a limit the visitor gave.
    const sampleBase = provincePage && contrib <= 0 ? (inc >= 50000 ? 5000 : inc >= 20000 ? 2000 : 0) : 0;
    const sampleAmt = roomLimit === null ? sampleBase : Math.min(sampleBase, roomLimit);
    const sample = sampleAmt > 0 ? { amt: sampleAmt, save: Math.round(deductionSavings(base, sampleAmt)) } : null;
    const named = renderCta(fhsaAmt, rrspAmt, fhsaSave, rrspSave, mAfter, sample);
    renderInsights({ province, inc, fhsaOn, fhsaAmt, rrspAmt, base, contrib: deducted, mAfter, named });
    recap({ fhsaOn, fhsaAmt, rrspIn, roomLimit, oth, wh });
    resultShown();
  }

  // Each fold's summary says what was changed inside it, or else what it holds, so a closed fold never
  // hides a setting the answer rests on.
  const opened = new Map<HTMLDetailsElement, number>();
  function recap(s: { fhsaOn: boolean; fhsaAmt: number; rrspIn: number; roomLimit: number | null; oth: number; wh: number }) {
    const yearGroup = root.querySelector('[data-year]');
    for (const fold of folds) {
      const has = (el: Element | null) => !!el && fold.contains(el);
      const parts: string[] = [];
      if (has(provinceSel) && provincePage && provinceSel.value !== root.dataset.province) parts.push(PROVINCE_NAMES[provinceSel.value as Province]);
      if (has(yearGroup) && year !== 2026) parts.push(`Tax year ${year}`);
      if (has($('#c-rrsp')) && s.rrspIn > 0) parts.push(`RRSP ${fmt$(s.rrspIn)}`);
      if (has(roomEl) && s.rrspIn > 0 && s.roomLimit !== null) parts.push(`RRSP limit ${fmt$(s.roomLimit)}`);
      if (has(fhsaWrap) && focus !== 'fhsa' && s.fhsaOn) parts.push(`FHSA ${fmt$(s.fhsaAmt)}`);
      if (has($('#c-other')) && s.oth > 0) parts.push(`Other income ${fmt$(s.oth)}`);
      if (has($('#c-withheld')) && s.wh > 0) parts.push(`Tax taken off ${fmt$(s.wh)}`);
      const hint = fold.querySelector<HTMLElement>('[data-recap]');
      if (hint) hint.textContent = parts.length ? parts.join(' · ') : (hint.dataset.empty ?? '');
      opened.set(fold, parts.length);
    }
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

  function renderInsights(s: { province: Province; inc: number; fhsaOn: boolean; fhsaAmt: number; rrspAmt: number; base: TaxInput; contrib: number; mAfter: number; named: 'fhsa' | 'rrsp' | null }) {
    const box = $('[data-insights]');
    const cards: { title: string; body: string; act?: string }[] = [];
    const taxableAfter = calculateTax({ ...s.base, deductions: s.contrib }).taxableIncome;
    const bands = combinedBrackets(year, s.province);
    const band = bands.filter((b) => b.lower < taxableAfter).at(-1);
    if (band && band.lower > 0 && s.inc > 0) {
      const room = taxableAfter - band.lower;
      const below = marginalRate({ ...s.base, deductions: s.contrib + room + 100 });
      cards.push({
        title: `Your next ${fmt$(room)} of deductions still saves about ${Math.round(s.mAfter * 100)}¢ per dollar`,
        body: `After that you drop into a lower bracket and each extra dollar saves about ${Math.round(below * 100)}¢. Anything beyond can wait for a higher-income year: unused RRSP and FHSA deductions carry forward.`,
      });
    }
    if (s.fhsaOn && s.fhsaAmt < 8000) {
      cards.push({ title: 'Fill the FHSA before the RRSP', body: 'Both are deductible, but FHSA withdrawals for a first home are tax-free and never repaid. Home Buyers’ Plan withdrawals from an RRSP must be paid back over 15 years.' });
    } else if (!s.fhsaOn && focus !== 'rrsp') {
      cards.push({ title: 'Buying a first home? An FHSA (First Home Savings Account) gives the same deduction, then tax-free withdrawals', body: 'If, this year and in the previous four calendar years, you haven’t lived in a home owned by you or your current spouse or common-law partner, you can likely open an FHSA: $8,000 a year, $40,000 in total.', act: '<button type="button" class="cta-try" data-turn-fhsa>See what an FHSA would save you <span aria-hidden="true">→</span></button>' });
    }
    if (s.mAfter < 0.25 && s.contrib > 0) {
      cards.push({ title: 'You could get more by claiming later', body: s.fhsaAmt > 0
        ? 'At your rate each dollar saves less than 25¢. With an FHSA you can put the money in now and claim the deduction in a later year, when your income is higher.'
        : 'At your rate each dollar saves less than 25¢. You can contribute now and claim the deduction in a year your income is higher; a TFSA may suit you better this year.' });
    }
    const rrspLimit = PARAMS[year].limits.rrspDollar;
    if (s.rrspAmt > 0 && roomEl.value.trim() === '') {
      cards.push({ title: 'The RRSP saving depends on your deduction limit', body: `New room is 18% of last year’s earned income, up to ${fmt$(rrspLimit)} for ${year}, plus unused room. Your exact limit is on your Notice of Assessment or in CRA My Account. Add it to the calculator to see what you can deduct this year.` });
    }
    // The deadline card: how long is left; once the day has passed, what a deposit made now counts
    // for; and nothing once that has stopped being true as well.
    const fWhen = phase(DEADLINES.fhsa.date, NEXT_ENDS.fhsa), rWhen = phase(DEADLINES.rrsp.date, NEXT_ENDS.rrsp);
    const stillRates = 'The figures here are still 2026 rates: they show what a 2026 deposit saved, and roughly what the same deposit would save for 2027.';
    const dueCard = s.fhsaOn
      ? fWhen === 'this'
        ? { title: `FHSA: ${countdown(DEADLINES.fhsa.date)} to count for 2026`, body: `FHSA contributions count for 2026 only if they’re in by ${DEADLINES.fhsa.label}; there’s no 60-day grace period. RRSP contributions count until ${DEADLINES.rrsp.label}.` }
        : fWhen === 'next' ? { title: 'FHSA: deposits made now count for 2027', body: `The 2026 deadline was ${DEADLINES.fhsa.label}, and the FHSA has no grace period. ${stillRates}` } : null
      : rWhen === 'this'
        ? { title: `RRSP: ${countdown(DEADLINES.rrsp.date)} to count for 2026`, body: `RRSP contributions made by ${DEADLINES.rrsp.label} can be deducted on your 2026 return, filed by ${DEADLINES.filing.label}.` }
        : rWhen === 'next' ? { title: 'RRSP: deposits made now count for 2027', body: `The 2026 deadline was ${DEADLINES.rrsp.label}. ${stillRates}` } : null;
    // Not when the button's own heading already names that deadline: one idea per block
    if (year === 2026 && dueCard && s.named !== (s.fhsaOn ? 'fhsa' : 'rrsp')) cards.splice(Math.min(1, cards.length), 0, dueCard);
    box.innerHTML = cards.slice(0, 3).map((c) => `<article class="insight"><h3>${c.title}</h3><p>${c.body}</p>${c.act ?? ''}</article>`).join('');
  }

  // Returns the deadline the heading names, so the deadline card isn't shown twice
  function renderCta(fhsaAmt: number, rrspAmt: number, fhsaSave: number, rrspSave: number, mRate: number, sample: { amt: number; save: number } | null = null): 'fhsa' | 'rrsp' | null {
    // On the narrowest phones the button keeps one line: "Open an FHSA"; the disclosure beside it names Wealthsimple
    const btn = (label: string) => setHTML('ctaBtn', label.replace(' at Wealthsimple', '<span class="cta-at"> at Wealthsimple</span>'));
    const left = (iso: string) => { const c = countdown(iso) ?? ''; return c.charAt(0).toUpperCase() + c.slice(1); };
    const steps = (items: string[]) => setHTML('ctaSteps', items.map((s) => `<li>${s}</li>`).join(''));
    // A Quebec resident claims the RRSP deduction twice: on the federal return and on Quebec's own (line 214)
    const qc = provinceSel.value === 'QC';
    const claim = (y: string) => (qc ? `Claim it on line 20800 of your ${y}federal return and line 214 of your Québec return` : `Claim it on line 20800 of your ${y}return`);
    if (year !== 2026) {
      setText('ctaTitle', `Planning ahead? Switch to 2026 to see ${new Date().getFullYear() > 2026 ? 'the latest' : 'this year’s'} savings`);
      const fhsaAhead = daysLeft(DEADLINES.fhsa.date) > 0, rrspAhead = daysLeft(DEADLINES.rrsp.date) > 0;
      setText('ctaBody', `The ${year} contribution deadlines have passed.` + (fhsaAhead
        ? ` The same accounts work for 2026: FHSA by ${DEADLINES.fhsa.label}, RRSP by ${DEADLINES.rrsp.label}.`
        : rrspAhead ? ` For 2026, an RRSP deposit still counts until ${DEADLINES.rrsp.label}.` : ''));
      steps([]); btn('Open a Wealthsimple account');
      return null;
    }
    if (mRate < 0.25 && fhsaAmt === 0) {
      setText('ctaTitle', 'At your tax rate, a TFSA may serve you better this year');
      setText('ctaBody', 'Your RRSP deduction saves less than 25¢ per dollar right now. A TFSA grows tax-free and keeps your RRSP room for a higher-income year, when the deduction is worth more.');
      // New room arrives every January 1: say which, for as long as it is the latest
      const today = new Date();
      steps(['Open a TFSA (a few minutes online)', inWindow(today, undefined, '2026-12-31')
        ? `Contribute up to $7,000 for 2026 plus unused room (${fmt$(PUBLISHED_2027.tfsa)} more from January 1, 2027)`
        : inWindow(today, '2027-01-01', '2027-12-31')
          ? `Contribute up to your room (${fmt$(PUBLISHED_2027.tfsa)} of new room arrived on January 1, 2027)`
          : 'Contribute up to your room', 'Keep your RRSP room for later']);
      btn('Open a TFSA at Wealthsimple');
      return null;
    }
    const fWhen = phase(DEADLINES.fhsa.date, NEXT_ENDS.fhsa), rWhen = phase(DEADLINES.rrsp.date, NEXT_ENDS.rrsp);
    // While the figures are still the page's own example, the heading says so: the saving is not yet the visitor's
    const ex = !exampleChip.hidden;
    // More than one year of new room only fits an FHSA that already has room carried forward
    const newRoom = PARAMS[2026].limits.fhsaAnnual;
    const fhsaFirst = fhsaAmt > newRoom ? 'Open an FHSA, or use the one you have' : 'Open an FHSA (a few minutes online)';
    const fhsaPut = (by: string) => fhsaAmt > newRoom
      ? `Contribute ${fmt$(fhsaAmt)} by ${by} if your FHSA has that much room (a new one has ${fmt$(newRoom)})`
      : `Contribute ${fmt$(fhsaAmt)} by ${by}`;
    if (fhsaAmt > 0 && fWhen === 'next') {
      // The 2026 FHSA deadline has passed: nothing here may ask for a deposit "by December 31, 2026"
      setText('ctaTitle', 'An FHSA deposit made now counts for 2027');
      setText('ctaBody', `The 2026 deadline was ${DEADLINES.fhsa.label}. Opening the account still starts your room, and what you put in during 2027 comes off your 2027 income. At 2026 rates, ${fmt$(fhsaAmt)} would save about ${fmt$(fhsaSave)}.`);
      steps([fhsaFirst, fhsaPut('December 31, 2027'), 'Claim it on line 20805 of your 2027 return']);
      btn('Open an FHSA at Wealthsimple');
      return 'fhsa';
    } else if (fhsaAmt > 0 && fWhen === 'this') {
      setText('ctaTitle', ex ? `Example: ${fmt$(fhsaAmt)} in an FHSA by ${DEADLINES.fhsa.label} cuts 2026 tax by about ${fmt$(fhsaSave)}`
        : fhsaAmt > newRoom ? `Contribute by December 31 to save about ${fmt$(fhsaSave)} in tax` : `Open your FHSA by December 31 to save about ${fmt$(fhsaSave)} in tax`);
      setText('ctaBody', rrspSave > 0
        ? `${left(DEADLINES.fhsa.date)} to count for 2026, with no 60-day grace period. That’s the FHSA part of your saving; the other ${fmt$(rrspSave)} comes from your RRSP, which you can fund until ${DEADLINES.rrsp.label}.`
        : `${left(DEADLINES.fhsa.date)} to count for 2026. ${ex ? 'This' : 'Your'} ${fmt$(fhsaAmt)} only reduces ${ex ? '' : 'your '}2026 tax if it’s in the FHSA by ${DEADLINES.fhsa.label}: there’s no 60-day grace period.`);
      steps([fhsaFirst, fhsaPut('December 31, 2026'), 'Claim it on line 20805 of your 2026 return']);
      btn('Open an FHSA at Wealthsimple');
      return 'fhsa';
    } else if (fhsaAmt === 0 && rrspAmt > 0 && rWhen === 'next') {
      setText('ctaTitle', 'An RRSP deposit made now counts for 2027');
      setText('ctaBody', `The 2026 deadline was ${DEADLINES.rrsp.label}. What you put in now is deducted on your 2027 return, or a later one if you choose. At 2026 rates, ${fmt$(rrspAmt)} would save about ${fmt$(rrspSave)}.`);
      steps(['Open an RRSP (a few minutes online)', `Contribute ${fmt$(rrspAmt)} when you’re ready`, claim('')]);
      btn('Open an RRSP at Wealthsimple');
      return 'rrsp';
    } else if (fhsaAmt === 0 && rrspAmt > 0 && rWhen === 'this') {
      setText('ctaTitle', ex ? `Example: ${fmt$(rrspAmt)} in an RRSP by ${DEADLINES.rrsp.label} cuts 2026 tax by about ${fmt$(rrspSave)}` : `Contribute by ${DEADLINES.rrsp.label} to save about ${fmt$(rrspSave)} in tax`);
      setText('ctaBody', `${left(DEADLINES.rrsp.date)} to count for 2026. A contribution made in the first 60 days of 2027 still reduces your 2026 tax; opening the account first gives your transfer time to land.`);
      steps(['Open an RRSP (a few minutes online)', `Contribute ${fmt$(rrspAmt)} by ${DEADLINES.rrsp.label}`, claim('2026 ')]);
      btn('Open an RRSP at Wealthsimple');
      return 'rrsp';
    } else if (sample && sample.save > 0 && rWhen !== 'past') {
      // A province page before any contribution is typed: an example at the visitor's income, labelled as
      // one and conditional on room. The figure is the engine's, for exactly this deposit at this income.
      const needs = `An RRSP (Registered Retirement Savings Plan) is a retirement account: what you put in comes off your taxable income, and it’s taxed when you take it out. You haven’t entered a contribution, so this uses ${fmt$(sample.amt)} as an example. It needs ${fmt$(sample.amt)} of RRSP room (it’s on your notice of assessment): a workplace pension, or low earnings last year, can leave you less.`;
      const tryIt = '<button type="button" class="cta-try" data-try>Try your own amount <span aria-hidden="true">→</span></button>';
      if (rWhen === 'this') {
        setText('ctaTitle', `Example: ${fmt$(sample.amt)} into an RRSP would take about ${fmt$(sample.save)} off this tax`);
        setHTML('ctaBody', `${needs} It’s tax you’d no longer owe for 2026, not a refund amount.${tryIt}`);
        steps(['Open an RRSP (a few minutes online)', `Contribute by ${DEADLINES.rrsp.label}`, claim('2026 ')]);
      } else {
        setText('ctaTitle', `Example: ${fmt$(sample.amt)} into an RRSP would save about ${fmt$(sample.save)} in tax, at 2026 rates`);
        setHTML('ctaBody', `${needs} The 2026 deadline was ${DEADLINES.rrsp.label}: a deposit made now is deducted on your 2027 return or a later one.${tryIt}`);
        steps(['Open an RRSP (a few minutes online)', 'Contribute when you’re ready', claim('')]);
      }
      btn('Open an RRSP at Wealthsimple');
      return 'rrsp';
    } else {
      // No amount yet, or a page so old that neither "for 2026" nor "for 2027" is true any more
      setText('ctaTitle', 'Open the account, then contribute by the deadline');
      setText('ctaBody', 'The deduction only exists once the money is in a registered account.');
      steps([]); btn('Open a Wealthsimple account');
    }
    return null;
  }

  // "Try your own amount" under the province page's example: open the fold and put the cursor in the RRSP field
  root.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-try]')) return;
    const field = $<HTMLInputElement>('#c-rrsp');
    const fold = field.closest('details');
    if (fold) fold.open = true;
    field.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    field.focus({ preventScroll: true });
  });

  // "See what an FHSA would save you" on the first-home card: turn the FHSA on in this calculator and put
  // the cursor in its amount. Not a change event: the figures stay labelled as an example until the visitor types.
  root.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('[data-turn-fhsa]')) return;
    fhsaToggle.checked = true;
    render();
    const field = $<HTMLInputElement>('#c-fhsa');
    const fold = field.closest('details');
    if (fold) fold.open = true;
    field.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    field.focus({ preventScroll: true });
  });

  // Share a scenario: values live in the #fragment, which browsers never send to a server
  const shareBtn = $<HTMLButtonElement>('[data-share]');
  shareBtn.addEventListener('click', async () => {
    const p = new URLSearchParams({ p: provinceSel.value, i: String(income.get()), r: String(rrsp.get()), f: String(fhsaToggle.checked ? fhsa.get() : 0), y: String(year) });
    const url = `${location.origin}${location.pathname}#${p}`;
    try { await navigator.clipboard.writeText(url); shareBtn.textContent = 'Link copied. Your numbers stay in the link, not on our server.'; }
    catch { history.replaceState(null, '', `#${p}`); shareBtn.textContent = 'Link updated in your address bar'; }
    setTimeout(() => (shareBtn.textContent = 'Copy a link to this scenario'), 3500);
  });

  // Phone: a slim bar shows the saving while the inputs are on screen and the result isn't; a tap
  // jumps to the next step under the answer (src/scripts/peek.ts)
  const peekEl = root.querySelector<HTMLElement>('[data-peek]');
  // The step is about the bar's figure only when that figure is a saving; a bare tax figure leads to the answer
  const peekRefresh = peekEl ? wirePeek(peekEl, $('.tool-in'), $('.calc-result'), () => (saving ? $('[data-cta]') : null), root) : null;

  render();
  // A fold that already holds a changed setting (a shared link, the room estimate, earlier in the visit)
  // opens, so nothing that changes the answer is hidden while closed.
  for (const [fold, n] of opened) if (n > 0) fold.open = true;
  // The bracket chart sits below the fold on a wide screen, so opening it there shifts nothing in view
  if (window.matchMedia('(min-width: 901px)').matches) ladderFold.open = true;
  ready = true;
}
