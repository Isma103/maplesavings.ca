import { calculateTax, combinedBrackets, deductionSavings, marginalRate, statutoryRates, PROVINCE_NAMES, type Province, type TaxInput } from '../lib/tax/engine';
import { savings, savingsLineText, ladderQuestionText } from '../lib/savings-view';
import { lowIncomeLeftOut } from '../lib/low-income-note';
import { CURRENT_YEAR, DEADLINES, PARAMS, RRSP_FIRST_RATE, type Year } from '../lib/tax/params';
import { TFSA_LIMITS } from '../lib/tfsa';
import { bindMoney, fmt$, fmtK, fmtPct, oncePerFrame, parseMoney, tweenMoney } from './format';
import { FHSA_LIMITS } from '../lib/fhsa';
import { guessProvince, readProfile, writeProfile } from '../lib/profile';
import { countdown, daysLeft, inWindow, phase, sixtiethDay } from '../lib/dated';
import { filledNote, noteWordsFr } from './you-note';
import { resultShown } from './funnel';
import { exampleChip as exampleLabel } from './folds';
import { wirePeek, peekWordsFr } from './peek';
import type { Lang } from '../lib/i18n';
import { startWithWords } from './lazy-words';
import { formatter } from '../lib/i18n/format';
import { provinceName } from '../lib/province-name';
import { en, type CalcContext, type Copy } from '../copy/savings-calculator.en';

// "Deposits made now count for 2027" stops being true as well: for an FHSA when 2027 ends, for an RRSP on
// day 60 of 2028 (the CRA has not published that deadline, so it is never shown: it only ends the wording).
const NEXT_ENDS = {
  fhsa: `${Number(DEADLINES.fhsa.date.slice(0, 4)) + 1}-12-31`,
  rrsp: sixtiethDay(Number(DEADLINES.rrsp.date.slice(0, 4)) + 1),
};

/** The account the call to action names: the deadline card leaves it out, and a TFSA has no deadline at all. */
type Named = 'fhsa' | 'rrsp' | 'tfsa' | null;

/** Starts the calculator in the page's language (<html lang>, set from the URL). English pages start at once with
 *  the English words; French pages fetch the French ones first (and the phone bar's and the note's), so neither
 *  language downloads the other's words. Resolves once it has started, or has said it could not. */
export function initSavingsCalculator(root: HTMLElement) {
  return startWithWords(root, en,
    () => Promise.all([import('../copy/savings-calculator.fr'), peekWordsFr(), noteWordsFr()]).then(([m]) => m.fr),
    (c, lang) => start(root, lang, c));
}

function start(root: HTMLElement, lang: Lang, c: Copy) {
  // Every word below comes from the copy files, and every figure is written the way the page's language writes
  // it. The component never needs the page's help.
  const s = c.script;
  const F = formatter(lang);
  // The tax year the deadlines are for (2026), written out once for every sentence that names them
  const taxYear = Number(DEADLINES.fhsa.date.slice(0, 4));
  const x: CalcContext = {
    y: taxYear, next: taxYear + 1,
    fhsaDue: F.longDate(DEADLINES.fhsa.date), rrspDue: F.longDate(DEADLINES.rrsp.date), filingDue: F.longDate(DEADLINES.filing.date),
    fhsaDay: F.monthDay(DEADLINES.fhsa.date),
  };
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const out = (key: string) => root.querySelectorAll<HTMLElement>(`[data-out="${key}"]`);
  const setText = (key: string, text: string) => out(key).forEach((el) => (el.textContent = text));
  const setHTML = (key: string, html: string) => out(key).forEach((el) => (el.innerHTML = html));
  // The CTA heading: a written-out deadline never breaks across two lines ("December 31, | 2026"). Spans, not
  // non-breaking spaces, so the heading's text stays what the copy says.
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const keep = [...new Set([x.fhsaDue, x.rrspDue, x.fhsaDay].map(esc))].sort((a, b) => b.length - a.length);
  const keepRe = new RegExp(keep.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const setTitle = (text: string) => setHTML('ctaTitle', esc(text).replace(keepRe, (m) => `<span class="nw">${m}</span>`));
  const row = (key: string) => root.querySelector<HTMLElement>(`[data-row="${key}"]`)!;
  const focus = root.dataset.focus ?? 'both';
  const provincePage = $('.calc-result').dataset.lead === 'tax';

  // The rates year (params.ts); the year switch offers the one before it too
  let year: Year = CURRENT_YEAR;
  let announceTimer = 0;
  let saveTimer = 0;
  let ready = false;
  let saving = false; // the answer shows a saving (something is contributed)
  const provinceSel = $<HTMLSelectElement>('#c-province');
  const fhsaToggle = $<HTMLInputElement>('input[name="fhsaOn"]');
  const fhsaWrap = $('[data-fhsa-wrap]');
  const youNote = $('[data-you]');
  // The "Example" chip on the answer: shown while the figures are the page's own example; then "Your figures" in its
  // place, the line keeping its height so the answer under it doesn't jump (src/scripts/folds.ts, QA-W2-01)
  const exampleChip = $('[data-example]');
  const label = exampleLabel($('.tool-in'), exampleChip);
  const showExample = (on: boolean, hold = true) => (on ? label.show() : label.hide(hold));
  const folds = [...root.querySelectorAll<HTMLDetailsElement>('[data-fold]')];
  // The chart's labels are spaced for its width: again when that changes, or when its fold opens
  if ('ResizeObserver' in window) {
    const chart = $('[data-ladder]');
    new ResizeObserver(() => spaceLabels(chart)).observe(chart);
  }
  const range = (id: string) => root.querySelector<HTMLInputElement>(`input[type=range][data-for="${id}"]`);
  const schedule = oncePerFrame(() => render());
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
  roomEl.addEventListener('blur', () => { if (roomEl.value.trim() !== '') roomEl.value = F.num(Math.round(parseMoney(roomEl.value))); });
  // The room estimate further down the page can hand its figure up to this field.
  document.addEventListener('ms:rrsp-room', (e) => {
    roomEl.value = F.num(Math.round((e as CustomEvent<number>).detail));
    if (rrsp.get() <= 0) rrsp.set(Math.min(5000, (e as CustomEvent<number>).detail));
    const fold = roomEl.closest('details'); // the limit field lives in a fold: show where the figure went
    if (fold) fold.open = true;
    // The visitor's own room estimate: the figures are no longer the page's example (wave-1 code review CODE-6)
    edited();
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
  // A general calculator opens on the visitor's likely province (time zone, never sent anywhere); the picker
  // stays on screen so a wrong guess is one tap away. A province page keeps its own. The page's language, not the
  // browser's, settles Eastern time, so the page opens on the example its HTML already answers (TS-01): Ontario in
  // English, Quebec in French.
  const startProvince = provincePage ? (root.dataset.province ?? 'ON') : guessProvince(Intl.DateTimeFormat().resolvedOptions().timeZone, document.documentElement.lang);
  const exampleSays = root.querySelector<HTMLElement>('[data-example-says]');
  provinceSel.value = startProvince;
  const you = readProfile();
  if (you.income !== undefined) {
    income.set(you.income);
    if (you.province && !provincePage) provinceSel.value = you.province;
    if (you.rrspRoom !== undefined) roomEl.value = F.num(Math.round(you.rrspRoom));
    showExample(false, false);
    filledNote(youNote, s.filled, () => {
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
    if (hash.get('y') === String(CURRENT_YEAR - 1)) year = (CURRENT_YEAR - 1) as Year;
    youNote.hidden = true;
    showExample(false, false);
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
    // An income of 0 that was typed is an answer too: no tax, so nothing for a deposit to lower (audit CRO-01)
    const incomeTyped = $<HTMLInputElement>('#c-income').value.trim() !== '';
    // The same function as the page's HTML (src/lib/savings-view.ts), so the example the page opens on never changes
    // when this script takes over. Each piece rounded once; every total derived from the rounded pieces.
    const v = savings({ year, province, income: inc, other: oth, rrspIn, roomLimit, fhsaAmt, incomeTyped });
    const { rrspAmt, rrspLater, base, before, after, fhsaSave, rrspSave, total, fedSave, deducted, contrib, taxBefore, mBefore, mAfter, qcDed } = v;
    $('[data-room-wrap]').hidden = rrspIn <= 0;
    root.classList.toggle('is-empty', inc + oth <= 0);
    // While the figures are the example, the sentence beside its label says what they are worked out for
    // On a province page the first-home card can turn the FHSA on while the figures are still the example: the
    // sentence then names the deposit it now includes (wave-1 code review CODE-6)
    // Once the figures are the visitor's, the same sentence names theirs, beside "Your figures" (a deposit of nothing is
    // left out of it, so the line never reads "$0 into an RRSP")
    const says = provincePage ? (fhsaAmt > 0 ? 'fhsa' : 'tax') : focus === 'fhsa' ? (fhsaAmt > 0 ? 'fhsa' : 'tax') : rrspIn > 0 ? 'rrsp' : 'tax';
    if (exampleSays) exampleSays.textContent = s.example[says]({ amount: inc, income: fmt$(inc), fhsa: fmt$(fhsaAmt), rrsp: fmt$(rrspIn), code: province, name: provinceName(lang, province), year });
    // Screen readers hear the slider's amount, not a bare number (audit F5)
    range('c-income')?.setAttribute('aria-valuetext', fmt$(inc));
    range('c-rrsp')?.setAttribute('aria-valuetext', fmt$(rrspIn));
    range('c-fhsa')?.setAttribute('aria-valuetext', fmt$(fhsa.get()));
    // A Quebec employee's own Quebec tax is on the RL-1, so the hint names both slips there (audit D15)
    root.querySelectorAll<HTMLElement>('[data-withheld-hint]').forEach((el) => { el.hidden = (el.dataset.withheldHint === 'qc') !== (province === 'QC'); });
    // Quebec taxes taxable income less the deduction for workers (qcDed): the chart and the rates move by it (audit S2-T06)
    const provName = provinceName(lang, province);

    // Validation messages
    const limit = PARAMS[year].limits.rrspDollar;
    const warn = $('[data-warn="rrsp"]');
    const note = $('[data-note="rrsp"]');
    // One box per field. Grey when the figure rests on room we can't see; red only when a limit the
    // visitor gave is passed (a penalty can follow) or we changed their number.
    note.hidden = !(rrspIn > 0 && roomLimit === null);
    note.textContent = rrspIn > limit ? s.rrspNote.over(fmt$(rrspIn), fmt$(limit)) : s.rrspNote.within(fmt$(rrspIn));
    warn.hidden = rrspLater <= 0;
    // Over the limit by more than $2,000, the excess is taxed at 1% a month (CRA)
    if (rrspLater > 0) warn.textContent = s.rrspWarn({ deductible: rrspAmt > 0 ? fmt$(rrspAmt) : null, later: fmt$(rrspLater), year, buffer: fmt$(2000), penalty: fmtPct(0.01) });
    const fhsaWarned = fhsaOn && (fhsa.get() > 16000 || fhsaCut);
    $('[data-warn="fhsa"]').hidden = !fhsaWarned;
    // A new FHSA has one year of room; anything above it needs room carried forward from an earlier year
    $('[data-note="fhsa"]').hidden = fhsaWarned || !(fhsaOn && fhsaAmt > PARAMS[year].limits.fhsaAnnual);

    for (const k of ['year', 'year3', 'dataYear']) setText(k, String(year));
    setText('taxBefore', fmt$(taxBefore));
    setText('taxAfter', fmt$(v.taxAfter));
    setText('fedTax', fmt$(v.fedTax));
    setText('provTax', fmt$(v.provTax));
    setText('taxAfterLabel', c.detail.taxAfter[contrib > 0 ? 1 : 0]);
    $('[data-cut-key]').hidden = contrib <= 0;
    tweenMoney(out('savings')[0], total);
    setText('savingsNeg', `−${fmt$(total)}`);
    const peek = out('peek')[0];
    if (peek) tweenMoney(peek, contrib > 0 ? total : taxBefore);
    setText('peekLabel', contrib > 0 ? s.peek.saving : s.peek.tax);
    saving = contrib > 0 && inc + oth > 0;
    peekRefresh?.();
    // A deposit that saves nothing says why instead of "about 0¢ comes back" (CRO-01, CRO-02)
    setHTML('savingsLine', savingsLineText(s, v.line, { fhsaOn, year, rrspIn, contrib, fmt$, fmtPct }));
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
    setText('avgRate', fmtPct(v.avgAfter));
    // Province pages answer their own question under the tax: the rate on the next dollar and the share
    // of income, before any contribution; and they show no saving at all until there is a contribution.
    setText('mNow', same ? fmtPct(mBefore) : `${fmtPct(mBefore)} → ${fmtPct(mAfter)}`);
    setText('avgNow', fmtPct(v.avgNow));
    $('.res-save').hidden = provincePage && contrib <= 0;
    setText('ladQ', ladderQuestionText(s, v.ladder));
    setText('fhsaSave', fmt$(fhsaSave));
    setText('rrspSave', fmt$(rrspSave));
    setText('fedSave', fmt$(fedSave));
    setText('provSave', fmt$(total - fedSave));
    for (const k of ['provName', 'provName2', 'provName3', 'provName4']) setText(k, s.provOf(province, provName));
    row('fhsa').hidden = !fhsaOn;
    row('rrsp').hidden = rrspIn <= 0;
    // Nothing put in, nothing saved: no "$0" lines (TS-01; a province page opens that way)
    row('fedSave').hidden = contrib <= 0;
    row('provSave').hidden = contrib <= 0;
    $('[data-split]').hidden = contrib <= 0;
    $('[data-sum]').hidden = contrib <= 0;
    $<HTMLElement>('[data-bar="you"]').style.width = `${v.bar.you}%`;
    $<HTMLElement>('[data-bar="back"]').style.width = `${v.bar.back}%`;
    setText('youLabel', s.youLabel(fmt$(contrib - total)));
    setText('backLabel', s.backLabel(fmt$(total)));

    // Refund estimate when tax withheld is known
    const wh = withheld.get();
    const refundRow = row('refund');
    refundRow.hidden = wh <= 0;
    if (wh > 0) {
      const diff = wh - (taxBefore - total);
      setText('refundLabel', diff >= 0 ? s.refund : s.owing);
      setText('refund', fmt$(Math.abs(diff)));
    }

    // One sentence, the answer's own label and figure, once the visitor stops typing; nothing on load (audit a11y)
    clearTimeout(announceTimer);
    if (ready && inc + oth > 0) {
      const said = contrib > 0 ? s.announce.saving(year, fmt$(total)) : s.announce.tax(year, fmt$(taxBefore));
      announceTimer = window.setTimeout(() => setText('announce', said), 700);
    }
    // Newfoundland and Labrador, Nova Scotia, New Brunswick: their low-income reductions aren't modelled (S2-T08)
    const lowNote = root.querySelector<HTMLElement>('[data-out="lowNote"]');
    if (lowNote) {
      lowNote.hidden = !(inc + oth > 0 && lowIncomeLeftOut(province, after.netIncome, Math.round(before.provincial.net)));
      if (!lowNote.hidden) lowNote.textContent = s.lowIncome(s.provOf(province, provName));
    }
    renderLadder(province, before.taxableIncome, deducted, qcDed);
    {
      // The chart shows bracket rates; say so when credits or premiums make the real saving per dollar differ
      const bracket = statutoryRates(year, province, before.taxableIncome, qcDed).combined;
      const lad = root.querySelector<HTMLElement>('[data-out="ladNote"]')!;
      const gap = mBefore - bracket;
      const rates = Math.abs(gap) <= 0.015 ? '' : gap > 0 ? s.ladderNote.above(fmtPct(bracket), fmtPct(mBefore), province === 'ON') : s.ladderNote.below(fmtPct(bracket), fmtPct(mBefore));
      // In Quebec the chart's thresholds sit above the published ones, by the deduction for workers (S2-T06)
      const quebec = qcDed > 0 ? s.ladderNote.quebec : '';
      lad.hidden = inc + oth <= 0 || !(rates || quebec);
      lad.textContent = [rates, quebec].filter(Boolean).join(' ');
    }
    // A province page with nothing contributed: what an example RRSP deposit would do at this income.
    // $5,000 from $50,000 of pay, $2,000 from $20,000, none below that; never more than a limit the visitor gave.
    const sampleBase = provincePage && contrib <= 0 ? (inc >= 50000 ? 5000 : inc >= 20000 ? 2000 : 0) : 0;
    const sampleAmt = roomLimit === null ? sampleBase : Math.min(sampleBase, roomLimit);
    const sample = sampleAmt > 0 ? { amt: sampleAmt, save: Math.round(deductionSavings(base, sampleAmt)) } : null;
    const named = renderCta({ fhsaAmt, rrspIn, rrspAmt, roomLimit, fhsaSave, rrspSave, mRate: mAfter, taxLeft: taxBefore - total }, sample);
    // Who can open an FHSA, under the steps that ask the visitor to open one (audit CRO-09)
    const who = root.querySelector<HTMLElement>('[data-out="ctaWho"]');
    if (who) { root.querySelector<HTMLElement>('[data-who]')!.hidden = named !== 'fhsa'; who.textContent = s.cta.who; }
    renderInsights({ province, inc, fhsaOn, fhsaAmt, rrspAmt, base, contrib: deducted, mAfter, named, qcDed });
    recap({ fhsaOn, fhsaAmt, rrspIn, roomLimit, oth, wh });
    resultShown();
  }

  // Each fold's summary says what was changed inside it, or else what it holds, so a closed fold never
  // hides a setting the answer rests on.
  const opened = new Map<HTMLDetailsElement, number>();
  function recap(s: { fhsaOn: boolean; fhsaAmt: number; rrspIn: number; roomLimit: number | null; oth: number; wh: number }) {
    const yearGroup = root.querySelector('[data-year]');
    const say = c.script.recap;
    for (const fold of folds) {
      const has = (el: Element | null) => !!el && fold.contains(el);
      const parts: string[] = [];
      if (has(provinceSel) && provincePage && provinceSel.value !== root.dataset.province) parts.push(provinceName(lang, provinceSel.value as Province));
      if (has(yearGroup) && year !== CURRENT_YEAR) parts.push(say.year(year));
      if (has($('#c-rrsp')) && s.rrspIn > 0) parts.push(say.rrsp(fmt$(s.rrspIn)));
      if (has(roomEl) && s.rrspIn > 0 && s.roomLimit !== null) parts.push(say.room(fmt$(s.roomLimit)));
      if (has(fhsaWrap) && focus !== 'fhsa' && s.fhsaOn) parts.push(say.fhsa(fmt$(s.fhsaAmt)));
      if (has($('#c-other')) && s.oth > 0) parts.push(say.other(fmt$(s.oth)));
      if (has($('#c-withheld')) && s.wh > 0) parts.push(say.withheld(fmt$(s.wh)));
      const hint = fold.querySelector<HTMLElement>('[data-recap]');
      if (hint) hint.textContent = parts.length ? parts.join(' · ') : (hint.dataset.empty ?? '');
      opened.set(fold, parts.length);
    }
  }

  function renderLadder(province: Province, taxable: number, cut: number, qcDed: number) {
    const el = $('[data-ladder]');
    const bands = combinedBrackets(year, province, qcDed);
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
          // `here`: the band the taxable income is in, whose rate wins when two labels collide
          const here = taxable > b.lower && taxable <= b.upper;
          return `<div class="lad-band ${filled > 0 ? 'on' : ''} ${w < 9 ? 'narrow' : ''} ${here ? 'here' : ''}" style="flex:${w} 0 0">
            <span class="lad-rate">${fmtPct(b.combined)}</span>
            <div class="lad-col" style="height:${h}%">
              <div class="lad-fill" style="width:${filled * 100}%">
                <div class="lad-prov" style="height:${(1 - fedShare) * 100}%"></div><div class="lad-fed" style="height:${fedShare * 100}%"></div>
              </div>
              ${cutShare > 0 ? `<div class="lad-cut" style="left:${cutLeft * 100}%;width:${cutShare * 100}%"></div>` : ''}
            </div>
            <span class="lad-tick">${b.lower === 0 ? fmt$(0) : fmtK(b.lower)}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="lad-marker ${pos > 70 ? 'end' : pos < 22 ? 'start' : ''}" style="left:${pos}%"><span>${s.marker(fmtK(taxable))}</span></div>`;
    el.setAttribute('aria-label', s.chartLabel(fmt$(taxable), fmtPct(bands.filter((b) => b.lower < taxable).at(-1)?.combined ?? 0), fmt$(cut)));
    spaceLabels(el);
  }

  // Thresholds close together put two labels on top of each other ("$58k" over "$59k", and longer in French:
  // "58 k$"). Left to right, a label that would touch the last one kept is hidden; a rate label of the band the
  // income is in wins over its neighbour. Visibility only, so nothing moves. Runs again when the chart's width
  // changes (a closed fold has no width: nothing is measured or hidden until it opens).
  function spaceLabels(el: HTMLElement) {
    for (const sel of ['.lad-tick', '.lad-rate']) {
      const labels = [...el.querySelectorAll<HTMLElement>(sel)];
      for (const l of labels) l.style.visibility = '';
      let kept: { el: HTMLElement; right: number } | null = null;
      for (const l of labels) {
        const r = l.getBoundingClientRect();
        if (r.width === 0 || getComputedStyle(l).visibility === 'hidden') continue;
        if (kept && r.left < kept.right + 2) {
          const wins = sel === '.lad-rate' && !!l.closest('.here') && !kept.el.closest('.here');
          (wins ? kept.el : l).style.visibility = 'hidden';
          if (wins) kept = { el: l, right: r.right };
          continue;
        }
        kept = { el: l, right: r.right };
      }
    }
  }

  function renderInsights(s: { province: Province; inc: number; fhsaOn: boolean; fhsaAmt: number; rrspAmt: number; base: TaxInput; contrib: number; mAfter: number; named: Named; qcDed: number }) {
    const say = c.script.insights;
    const box = $('[data-insights]');
    const cards: { title: string; body: string; act?: string }[] = [];
    const taxableAfter = calculateTax({ ...s.base, deductions: s.contrib }).taxableIncome;
    const bands = combinedBrackets(year, s.province, s.qcDed);
    const band = bands.filter((b) => b.lower < taxableAfter).at(-1);
    if (band && band.lower > 0 && s.inc > 0) {
      const room = taxableAfter - band.lower;
      const below = marginalRate({ ...s.base, deductions: s.contrib + room + 100 });
      // Only when the next band down really saves less per dollar (credits can make the two rates equal)
      if (Math.round(below * 100) < Math.round(s.mAfter * 100)) cards.push({ title: say.band.title(fmt$(room), Math.round(s.mAfter * 100)), body: say.band.body(Math.round(below * 100)) });
    }
    if (s.fhsaOn && s.fhsaAmt < 8000) {
      cards.push(say.fhsaFirst);
    } else if (!s.fhsaOn && focus !== 'rrsp') {
      cards.push({ title: say.firstHome.title, body: say.firstHome.body(fmt$(FHSA_LIMITS.annual), fmt$(FHSA_LIMITS.lifetime)), act: `<button type="button" class="cta-try" data-turn-fhsa>${say.firstHome.act} <span aria-hidden="true">→</span></button>` });
    }
    if (s.mAfter < RRSP_FIRST_RATE && s.contrib > 0) {
      const pct = Math.round(RRSP_FIRST_RATE * 100);
      cards.push({ title: say.later.title, body: s.fhsaAmt > 0 ? say.later.fhsa(pct) : say.later.rrsp(pct) });
    }
    const rrspLimit = PARAMS[year].limits.rrspDollar;
    if (s.rrspAmt > 0 && roomEl.value.trim() === '') {
      // New room is 18% of last year's earned income (CRA)
      cards.push({ title: say.limit.title, body: say.limit.body(fmtPct(0.18), fmt$(rrspLimit), year) });
    }
    // The deadline card: how long is left; once the day has passed, what a deposit made now counts
    // for; and nothing once that has stopped being true as well.
    const fWhen = phase(DEADLINES.fhsa.date, NEXT_ENDS.fhsa), rWhen = phase(DEADLINES.rrsp.date, NEXT_ENDS.rrsp);
    const stillRates = say.stillRates(x);
    const dueCard = s.fhsaOn
      ? fWhen === 'this'
        ? { title: say.fhsaThis.title(x, countdown(DEADLINES.fhsa.date, new Date(), lang) ?? ''), body: say.fhsaThis.body(x) }
        : fWhen === 'next' ? { title: say.fhsaNext.title(x), body: say.fhsaNext.body(x, stillRates) } : null
      : rWhen === 'this'
        ? { title: say.rrspThis.title(x, countdown(DEADLINES.rrsp.date, new Date(), lang) ?? ''), body: say.rrspThis.body(x) }
        : rWhen === 'next' ? { title: say.rrspNext.title(x), body: say.rrspNext.body(x, stillRates) } : null;
    // Not when the button's own heading already names that deadline: one idea per block. Not either when the
    // heading points to a TFSA, which has no deadline (audit CRO-06).
    if (year === CURRENT_YEAR && dueCard && s.named !== 'tfsa' && s.named !== (s.fhsaOn ? 'fhsa' : 'rrsp')) cards.splice(Math.min(1, cards.length), 0, dueCard);
    box.innerHTML = cards.slice(0, 3).map((c) => `<article class="insight"><h3>${c.title}</h3><p>${c.body}</p>${c.act ?? ''}</article>`).join('');
    root.querySelector<HTMLElement>('[data-insights-fold]')!.hidden = cards.length === 0;
  }

  // Returns the account the heading names, so the deadline card isn't shown twice (or at all, for a TFSA)
  function renderCta(v: { fhsaAmt: number; rrspIn: number; rrspAmt: number; roomLimit: number | null; fhsaSave: number; rrspSave: number; mRate: number; taxLeft: number }, sample: { amt: number; save: number } | null = null): Named {
    const { fhsaAmt, rrspAmt, fhsaSave, rrspSave, mRate } = v;
    const say = c.script.cta;
    // The label is one run of text, so it wraps as one centred block ("Ouvrir un CELIAPP / chez Wealthsimple").
    // A span around " at Wealthsimple" made it a second flex item of the button, and the French label split
    // into two side-by-side columns at 390px (post-deploy design review, F1).
    const btn = (label: string) => setText('ctaBtn', label);
    const left = (iso: string) => { const c = countdown(iso, new Date(), lang) ?? ''; return c.charAt(0).toUpperCase() + c.slice(1); };
    const steps = (items: string[]) => setHTML('ctaSteps', items.map((s) => `<li>${s}</li>`).join(''));
    // A Quebec resident claims the RRSP deduction twice: on the federal return and on Quebec's own (line 214)
    const qc = provinceSel.value === 'QC';
    const claim = (y?: number) => say.claim(qc, y);
    // The FHSA deduction can wait for a later year (CRA): say so when it saves little now, or only in part
    const fhsaClaim = (y: number) => v.taxLeft <= 0 ? say.claimFhsaPart(y) : mRate < RRSP_FIRST_RATE ? say.claimFhsaLow(y) : say.claimFhsa(y);
    if (year !== CURRENT_YEAR) {
      setTitle(say.pastYear.title(new Date().getFullYear() > CURRENT_YEAR, x.y));
      const fhsaAhead = daysLeft(DEADLINES.fhsa.date) > 0, rrspAhead = daysLeft(DEADLINES.rrsp.date) > 0;
      setText('ctaBody', say.pastYear.body(x, year, fhsaAhead ? 'both' : rrspAhead ? 'rrsp' : 'none'));
      steps([]); btn(say.button.any);
      return null;
    }
    // New TFSA room arrives every January 1: say which, for as long as it is the latest
    const tfsaRoomStep = () => {
      const today = new Date();
      // From the rates year and the next year's published limit (src/lib/tfsa.ts); none published, no date named
      const Y = CURRENT_YEAR, nextLimit = TFSA_LIMITS[Y + 1];
      if (nextLimit === undefined) return say.tfsa.room;
      return inWindow(today, undefined, `${Y}-12-31`)
        ? say.tfsa.before(fmt$(PARAMS[Y].limits.tfsa), Y, fmt$(nextLimit), F.longDate(`${Y + 1}-01-01`))
        : inWindow(today, `${Y + 1}-01-01`, `${Y + 1}-12-31`)
          ? say.tfsa.arrived(fmt$(nextLimit), F.longDate(`${Y + 1}-01-01`))
          : say.tfsa.room;
    };
    // An RRSP deposit with an RRSP limit of 0 given: never ask for it (audit CRO-02). The TFSA has its own room.
    if (fhsaAmt === 0 && v.rrspIn > 0 && rrspAmt === 0 && v.roomLimit !== null) {
      setTitle(say.noRoom.title);
      setText('ctaBody', say.noRoom.body(x, fmt$(Math.max(0, v.roomLimit))));
      steps([say.tfsa.open, tfsaRoomStep(), say.noRoom.wait]);
      btn(say.button.tfsa);
      return 'tfsa';
    }
    if (mRate < RRSP_FIRST_RATE && fhsaAmt === 0) {
      setTitle(say.tfsa.title);
      setText('ctaBody', say.tfsa.body(Math.round(RRSP_FIRST_RATE * 100)));
      steps([say.tfsa.open, tfsaRoomStep(), say.tfsa.keep]);
      btn(say.button.tfsa);
      return 'tfsa';
    }
    const fWhen = phase(DEADLINES.fhsa.date, NEXT_ENDS.fhsa), rWhen = phase(DEADLINES.rrsp.date, NEXT_ENDS.rrsp);
    // While the figures are still the page's own example, the heading says so: the saving is not yet the visitor's
    const ex = !exampleChip.hidden;
    // More than one year of new room only fits an FHSA that already has room carried forward
    const newRoom = PARAMS[CURRENT_YEAR].limits.fhsaAnnual;
    const fhsaFirst = fhsaAmt > newRoom ? say.fhsaOpen.existing : say.fhsaOpen.fresh;
    const fhsaPut = (by: string) => say.fhsaPut(fmt$(fhsaAmt), by, fhsaAmt > newRoom ? fmt$(newRoom) : null);
    if (fhsaAmt > 0 && fWhen === 'next') {
      // The 2026 FHSA deadline has passed: nothing here may ask for a deposit "by December 31, 2026"
      setTitle(say.fhsaNext.title(x));
      // No tax to lower: no "would save about $0", and no amount asked for (audit CRO-01)
      if (fhsaSave === 0) {
        setText('ctaBody', say.fhsaNext.bodyNoTax(x));
        steps([fhsaFirst, say.fhsaPutSome(F.longDate(NEXT_ENDS.fhsa)), say.claimFhsaLater(x.next)]);
      } else {
        setText('ctaBody', say.fhsaNext.body(x, fmt$(fhsaAmt), fmt$(fhsaSave)));
        steps([fhsaFirst, fhsaPut(F.longDate(NEXT_ENDS.fhsa)), fhsaClaim(x.next)]);
      }
      btn(say.button.fhsa);
      return 'fhsa';
    } else if (fhsaAmt > 0 && fWhen === 'this' && fhsaSave === 0) {
      // No tax to lower: opening the account still starts its room (audit CRO-01)
      setTitle(say.fhsaThis.noTax(x));
      setText('ctaBody', say.fhsaThis.noTaxBody(x, fmt$(newRoom)));
      steps([fhsaFirst, say.fhsaPutSome(x.fhsaDue), say.claimFhsaLater(x.y)]);
      btn(say.button.fhsa);
      return 'fhsa';
    } else if (fhsaAmt > 0 && fWhen === 'this') {
      setTitle(ex ? say.fhsaThis.example(x, fmt$(fhsaAmt), fmt$(fhsaSave))
        : fhsaAmt > newRoom ? say.fhsaThis.contribute(x, fmt$(fhsaSave)) : say.fhsaThis.open(x, fmt$(fhsaSave)));
      setText('ctaBody', rrspSave > 0
        ? say.fhsaThis.withRrsp(x, left(DEADLINES.fhsa.date), fmt$(rrspSave))
        : say.fhsaThis.alone(x, left(DEADLINES.fhsa.date), ex, fmt$(fhsaAmt)));
      steps([fhsaFirst, fhsaPut(x.fhsaDue), fhsaClaim(x.y)]);
      btn(say.button.fhsa);
      return 'fhsa';
    } else if (fhsaAmt === 0 && rrspAmt > 0 && rWhen === 'next') {
      setTitle(say.rrspNext.title(x));
      setText('ctaBody', say.rrspNext.body(x, fmt$(rrspAmt), fmt$(rrspSave)));
      steps([say.rrspOpen, say.rrspNext.put(fmt$(rrspAmt)), claim()]);
      btn(say.button.rrsp);
      return 'rrsp';
    } else if (fhsaAmt === 0 && rrspAmt > 0 && rWhen === 'this') {
      setTitle(ex ? say.rrspThis.example(x, fmt$(rrspAmt), fmt$(rrspSave)) : say.rrspThis.title(x, fmt$(rrspSave)));
      setText('ctaBody', say.rrspThis.body(x, left(DEADLINES.rrsp.date)));
      steps([say.rrspOpen, say.rrspThis.put(x, fmt$(rrspAmt)), claim(x.y)]);
      btn(say.button.rrsp);
      return 'rrsp';
    } else if (sample && sample.save > 0 && rWhen !== 'past') {
      // A province page before any contribution is typed: an example at the visitor's income, labelled as
      // one and conditional on room. The figure is the engine's, for exactly this deposit at this income.
      const tryIt = `<button type="button" class="cta-try" data-try>${say.sample.tryIt} <span aria-hidden="true">→</span></button>`;
      if (rWhen === 'this') {
        setTitle(say.sample.thisTitle(fmt$(sample.amt), fmt$(sample.save)));
        setHTML('ctaBody', `${say.sample.thisBody(x, fmt$(sample.amt))}${tryIt}`);
        steps([say.rrspOpen, say.sample.put(x), claim(x.y)]);
      } else {
        setTitle(say.sample.nextTitle(x, fmt$(sample.amt), fmt$(sample.save)));
        setHTML('ctaBody', `${say.sample.nextBody(x, fmt$(sample.amt))}${tryIt}`);
        steps([say.rrspOpen, say.sample.putLater, claim()]);
      }
      btn(say.button.rrsp);
      return 'rrsp';
    } else {
      // No amount yet, or a page so old that neither "for 2026" nor "for 2027" is true any more
      setTitle(c.cta.title);
      setText('ctaBody', c.cta.body);
      steps([]); btn(say.button.any);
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
    try { await navigator.clipboard.writeText(url); shareBtn.textContent = s.shared.copied; }
    catch { history.replaceState(null, '', `#${p}`); shareBtn.textContent = s.shared.updated; }
    setTimeout(() => (shareBtn.textContent = c.share), 3500);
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
  ready = true;
}
