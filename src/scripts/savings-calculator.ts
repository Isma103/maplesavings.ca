import { calculateTax, combinedBrackets, deductionSavings, marginalRate, PROVINCE_NAMES, type Province, type TaxInput } from '../lib/tax/engine';
import { DEADLINES, PARAMS, type Year } from '../lib/tax/params';
import { bindMoney, fmt$, fmtK, fmtPct, tweenMoney } from './format';

const daysUntil = (iso: string) => Math.max(0, Math.ceil((new Date(`${iso}T23:59:59`).getTime() - Date.now()) / 864e5));

export function initSavingsCalculator(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const out = (key: string) => root.querySelectorAll<HTMLElement>(`[data-out="${key}"]`);
  const setText = (key: string, text: string) => out(key).forEach((el) => (el.textContent = text));
  const setHTML = (key: string, html: string) => out(key).forEach((el) => (el.innerHTML = html));
  const focus = root.dataset.focus ?? 'both';

  let year: Year = 2026;
  const provinceSel = $<HTMLSelectElement>('#c-province');
  const fhsaToggle = $<HTMLInputElement>('input[name="fhsaOn"]');
  const fhsaWrap = $('[data-fhsa-wrap]');
  const range = (id: string) => root.querySelector<HTMLInputElement>(`input[type=range][data-for="${id}"]`);
  const schedule = () => requestAnimationFrame(render);
  const income = bindMoney($<HTMLInputElement>('#c-income'), range('c-income'), schedule);
  const rrsp = bindMoney($<HTMLInputElement>('#c-rrsp'), range('c-rrsp'), schedule);
  const fhsa = bindMoney($<HTMLInputElement>('#c-fhsa'), range('c-fhsa'), schedule);
  const other = bindMoney($<HTMLInputElement>('#c-other'), null, schedule);
  const withheld = bindMoney($<HTMLInputElement>('#c-withheld'), null, schedule);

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
    const fhsaAmt = fhsaOn ? fhsa.get() : 0;
    const rrspAmt = rrsp.get();
    const base: TaxInput = { year, province, employmentIncome: inc, otherIncome: other.get() };

    const before = calculateTax(base);
    // FHSA first (it's the better account for buyers), then the RRSP on top of it
    const fhsaSave = deductionSavings(base, fhsaAmt);
    const rrspSave = deductionSavings({ ...base, deductions: fhsaAmt }, rrspAmt);
    const after = calculateTax({ ...base, deductions: fhsaAmt + rrspAmt });
    const total = fhsaSave + rrspSave;
    const contrib = fhsaAmt + rrspAmt;
    const mBefore = marginalRate(base);
    const mAfter = marginalRate({ ...base, deductions: contrib });
    const provName = PROVINCE_NAMES[province];

    setText('year', String(year));
    setText('year2', String(year));
    setText('taxAfter', fmt$(after.incomeTax));
    tweenMoney(out('savings')[0], total);
    const peek = out('peek')[0];
    if (peek) tweenMoney(peek, total);
    setHTML('savingsLine', inc <= 0
      ? 'Enter your income to see your savings.'
      : contrib <= 0
        ? `Add an RRSP${fhsaOn ? ' or FHSA' : ''} contribution to see how much tax it takes off.`
        : `Every dollar you put in comes back as <b>${Math.round((total / contrib) * 100)}¢</b> of lower tax, so your ${fmt$(contrib)} really costs you ${fmt$(contrib - total)}.`);
    setText('contrib', fmt$(contrib));
    setText('netCost', fmt$(contrib - total));
    setText('mBefore', fmtPct(mBefore));
    setText('mAfter', fmtPct(mAfter));
    setText('avgRate', inc > 0 ? fmtPct(after.incomeTax / (inc + other.get())) : '0%');
    setText('fhsaSave', fmt$(fhsaSave));
    setText('rrspSave', fmt$(rrspSave));
    setText('fedSave', fmt$(before.federal.net - after.federal.net));
    setText('provSave', fmt$(before.provincial.net - after.provincial.net));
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

    renderLadder(province, before.taxableIncome, contrib);
    renderInsights({ province, inc, fhsaOn, fhsaAmt, rrspAmt, base, contrib, mAfter });
    renderCta(fhsaAmt, rrspAmt, total);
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
          return `<div class="lad-band ${filled > 0 ? 'on' : ''}" style="flex:${w} 0 0">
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
      cards.push({ chip: 'Buying a first home?', title: 'An FHSA gives the same deduction, then tax-free withdrawals', body: 'If you haven’t owned a home you lived in this year or in the previous four calendar years, you can likely open an FHSA: $8,000 a year, $40,000 in total.' });
    }
    if (s.mAfter < 0.25 && s.contrib > 0) {
      cards.push({ chip: 'Low bracket', title: 'You could get more by claiming later', body: 'At your rate each dollar saves less than 25¢. You can contribute now and claim the deduction in a year your income is higher; a TFSA may suit you better this year.' });
    }
    const rrspLimit = PARAMS[year].limits.rrspDollar;
    if (s.rrspAmt > rrspLimit || (s.inc > 0 && s.rrspAmt > s.inc * 0.18 + 2000)) {
      cards.push({ chip: 'Check your room', maple: true, title: 'This may be more than your RRSP room', body: `New room is 18% of last year’s earned income, up to ${fmt$(rrspLimit)} for ${year}, plus unused room. Your exact limit is on your Notice of Assessment. Going more than $2,000 over costs 1% a month.` });
    }
    const fDays = daysUntil(DEADLINES.fhsa.date), rDays = daysUntil(DEADLINES.rrsp.date);
    cards.push({
      chip: 'Deadlines', maple: true,
      title: s.fhsaOn ? `FHSA: ${fDays} days left to count for 2026` : `RRSP: ${rDays} days left to count for 2026`,
      body: s.fhsaOn
        ? `FHSA contributions count for 2026 only if they’re in by ${DEADLINES.fhsa.label}; there’s no 60-day grace period. RRSP contributions count until ${DEADLINES.rrsp.label}.`
        : `RRSP contributions made by ${DEADLINES.rrsp.label} can be deducted on your 2026 return, filed by ${DEADLINES.filing.label}.`,
    });
    box.innerHTML = cards.slice(0, 3).map((c) => `<article class="insight"><span class="chip ${c.maple ? 'chip-maple' : ''}">${c.chip}</span><h4>${c.title}</h4><p>${c.body}</p></article>`).join('');
  }

  function renderCta(fhsaAmt: number, rrspAmt: number, total: number) {
    if (fhsaAmt > 0) {
      setText('ctaTitle', `Open your FHSA before December 31 to claim ${fmt$(total)}`);
      setText('ctaBody', `Your ${fmt$(fhsaAmt)} FHSA contribution only reduces your 2026 tax if it’s in the account by ${DEADLINES.fhsa.label}. You can open one online in a few minutes.`);
      setHTML('ctaBtn', 'Open an FHSA with Wealthsimple <span class="arrow" aria-hidden="true">→</span>');
    } else if (rrspAmt > 0) {
      setText('ctaTitle', `Contribute by ${DEADLINES.rrsp.label} to claim ${fmt$(total)}`);
      setText('ctaBody', 'An RRSP contribution made in the first 60 days of 2027 still reduces your 2026 tax. Opening the account first gives your transfer time to land.');
      setHTML('ctaBtn', 'Open an RRSP with Wealthsimple <span class="arrow" aria-hidden="true">→</span>');
    } else {
      setText('ctaTitle', 'Open the account, then contribute before the deadline');
      setText('ctaBody', 'The deduction only exists once the money is in a registered account.');
      setHTML('ctaBtn', 'Open an account with Wealthsimple <span class="arrow" aria-hidden="true">→</span>');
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
