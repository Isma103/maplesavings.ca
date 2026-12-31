// The guides are hand-written text with figures in them. These tests pin every worked example to
// the engine, and hold each example inside the room its own salary creates, so a guide can never
// again describe a deposit the account could not take (owner's report, 2026-12-02).
import { describe, expect, it } from 'vitest';
import rrspVsFhsa from '../src/content/pages/blog__rrsp-vs-fhsa.json';
import marginalGuide from '../src/content/pages/blog__marginal-tax-rate-explained.json';
import reduceGuide from '../src/content/pages/blog__how-to-reduce-taxes-canada.json';
import { calculateTax, deductionSavings, marginalRate, type Province } from '../src/lib/tax/engine';
import { PARAMS } from '../src/lib/tax/params';
import { BRACKETS } from '../src/lib/tax/brackets';
import { REFERRAL, referralCopy } from '../src/lib/site';
import { en as ACCOUNTS } from '../src/copy/accounts.en';
import { en as guidesCopy } from '../src/copy/guides.en';
const { lead: REFERRAL_LEAD } = referralCopy('en');

/** A guide's text as a reader sees it: tags removed, spaces collapsed. */
const guide = (j: { body: string; faq: { q: string; a: string }[] }) =>
  `${j.body} ${j.faq.map((f) => `${f.q} ${f.a}`).join(' ')}`.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const money = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;
const emp = (province: Province, income: number) => ({ year: 2026 as const, province, employmentIncome: income });
const L = PARAMS[2026].limits;
/** What an account is: the first sentence of its definition (src/copy/accounts.*.ts). The others say how it is taxed. */
const saidFirst = (s: string) => s.split(/(?<=\.) /)[0];

describe('guide: RRSP vs FHSA', () => {
  const text = guide(rrspVsFhsa);
  it('the worked example is the engine’s figure and fits the room a $90,000 salary creates', () => {
    const fhsa = 8000, rrsp = 16000;
    expect(rrsp).toBeLessThanOrEqual(0.18 * 90000);
    expect(fhsa).toBeLessThanOrEqual(L.fhsaAnnual);
    expect(text).toContain(`$90,000 ${money(fhsa)} in an FHSA and ${money(rrsp)} in an RRSP about ${money(deductionSavings(emp('ON', 90000), fhsa + rrsp))}`);
    expect(text).toContain(`A $90,000 salary the year before creates ${money(0.18 * 90000)} of RRSP room.`);
  });
  it('quotes the limits the engine uses', () => {
    expect(text).toContain(`up to ${money(L.rrspDollar)}`);
    expect(text).toContain(`${money(L.fhsaAnnual)} a year`);
    expect(text).toContain(`${money(L.fhsaLifetime)}`);
    expect(text).toContain(`as much as ${money(L.fhsaAnnual + L.fhsaCarryForwardMax)} in one year`);
    expect(text).toContain(`TFSA limit ${money(L.tfsa)} for 2026`);
  });
});

describe('guide: marginal tax rate', () => {
  const text = guide(marginalGuide);
  it('the $85,000 examples are the engine’s figures and fit one year of room', () => {
    expect(15000).toBeLessThanOrEqual(0.18 * 85000);
    expect(text).toContain(`$15,000 in an RRSP, Ontario about ${money(deductionSavings(emp('ON', 85000), 15000))}`);
    expect(text).toContain(`$15,000 in an RRSP, Quebec about ${money(deductionSavings(emp('QC', 85000), 15000))}`);
    expect(text).toContain(`$8,000 in an FHSA, Ontario about ${money(deductionSavings(emp('ON', 85000), 8000))}`);
    expect(text).toContain(`Room $85,000 creates ${money(0.18 * 85000)} of RRSP room for the next year (18%), with no workplace pension plan.`);
    expect(text).toContain(`An Ontario employee earning $85,000 saves about ${money(deductionSavings(emp('ON', 85000), 10000))} with a $10,000 contribution in 2026 ($10,000 × 29.65%).`);
    // "A bit more than 29.65%": the Ontario Health Premium drops a step as well
    expect(deductionSavings(emp('ON', 85000), 15000)).toBeGreaterThan(0.2965 * 15000);
  });
  it('the table of marginal rates at $85,000 matches the engine', () => {
    const rows: [string, Province][] = [['British Columbia', 'BC'], ['Ontario', 'ON'], ['Alberta', 'AB'], ['Saskatchewan', 'SK'], ['Manitoba', 'MB'], ['Quebec', 'QC']];
    for (const [name, code] of rows) expect(text).toContain(`${name} about ${(marginalRate(emp(code, 85000)) * 100).toFixed(2)}%`);
    const on = calculateTax(emp('ON', 85000));
    expect(Math.round((on.incomeTax / 85000) * 100)).toBe(18);
    expect((marginalRate(emp('ON', 40000)) * 100).toFixed(2)).toBe('24.05');
  });
});

describe('guide: how to reduce your income tax', () => {
  const text = guide(reduceGuide);
  it('both worked examples are the engine’s figures and fit one year of room', () => {
    expect(5000).toBeLessThanOrEqual(0.18 * 75000);
    expect(10000).toBeLessThanOrEqual(0.18 * 85000);
    // $1,632.50 is written as "about $1,633", as the calculators round it (tax review, 2026-12-02)
    expect(deductionSavings(emp('ON', 75000), 5000)).toBeCloseTo(1632.5, 2);
    expect(text).toContain(`$75,000 salary, $5,000 contribution: about ${money(1632.5)}`);
    expect(text).toContain(`$85,000 salary, $10,000 contribution: about ${money(deductionSavings(emp('ON', 85000), 10000))}`);
  });
  it('quotes the limits and the basic personal amount the engine uses', () => {
    expect(text).toContain(`up to a maximum of ${money(L.rrspDollar)}`);
    expect(text).toContain(`2026 contribution limit ${money(L.tfsa)}`);
    expect(text).toContain(`${money(PARAMS[2026].federal.bpaMax)}`);
    expect(text).toContain(`about ${money(PARAMS[2026].federal.bpaMax * 0.14)}`);
  });
});

describe('guides: rules stated the way the CRA states them (tax review, second pass)', () => {
  it('an FHSA closes on the earliest of three dates, not two', () => {
    const text = guide(rrspVsFhsa);
    expect(text).toContain('How long it stays open Until the end of the earliest of these: the year after your first withdrawal for a home, the 15th year after you open your first FHSA, the year you turn 71. A second FHSA Doesn\'t restart the clock.');
    expect(text).not.toContain('Up to 15 years, or until the end of the year you turn 71');
  });
  it('RRSP contributions need room, not current earned income, and stop at 71', () => {
    const text = guide(reduceGuide);
    expect(text).toContain('You can keep contributing while you have room, until the end of the year you turn 71.');
    expect(text).not.toContain('as long as you have earned income');
  });
});

describe('guides: the smaller worked examples (audit 2026-12-08, F08/F14)', () => {
  const reduce = guide(reduceGuide);
  const fed = PARAMS[2026].federal;
  it('$3,000 at $45,000 in Ontario saves about $722, in all three guides', () => {
    // 3,000 x 24.05% (14% federal + 5.05% Ontario + 5% as the Ontario LIFT credit is clawed back) = 721.50
    expect(deductionSavings(emp('ON', 45000), 3000)).toBeCloseTo(721.5, 2);
    expect(reduce).toContain(`In Ontario, for 2026: $45,000 salary, $3,000 contribution: about ${money(721.5)}`);
    expect(guide(rrspVsFhsa)).toContain(`$45,000 $3,000 in an FHSA or an RRSP about ${money(721.5)}`);
    // The marginal guide says the rate at $45,000 is the one it gave for $40,000
    expect(marginalRate(emp('ON', 45000))).toBeCloseTo(marginalRate(emp('ON', 40000)), 4);
    expect(guide(marginalGuide)).toContain(`$45,000 salary The same rate: $3,000 in an RRSP or FHSA saves about ${money(721.5)}.`);
  });
  it('the deductions and credits section uses the engine and the federal rate', () => {
    // Union dues are a deduction like an RRSP deposit: 600 x 24.05% = 144.30
    expect(deductionSavings(emp('ON', 45000), 600)).toBeCloseTo(144.3, 2);
    expect(reduce).toContain(`On a $45,000 salary in Ontario, $600 of dues saves about ${money(144.3)}.`);
    // Federal credits are worth the lowest federal rate: 6,000 x 14% = 840; 1,501 x 14% = 210.14
    const low = BRACKETS[2026].federal.brackets[0][1];
    expect(low).toBe(0.14);
    expect(reduce).toContain(`$6,000 of tuition takes ${money(6000 * low)} off your federal tax (14%)`);
    expect(fed.canadaEmploymentAmount).toBe(1501);
    expect(reduce).toContain(`on up to ${money(fed.canadaEmploymentAmount)} of pay for 2026, so about ${money(fed.canadaEmploymentAmount * low)} off federal tax`);
  });
  it('states the rules the CRA states (G2, G3, G5, G10)', () => {
    for (const text of [reduce, guide(rrspVsFhsa)]) {
      expect(text).toContain("can't deduct that $2,000 until new room covers it");
      expect(text).toContain("generally isn't taxed in Canada, even when you take it out");
      expect(text).not.toMatch(/withdrawals are tax-free\./);
    }
    expect(guide(rrspVsFhsa)).toContain('15th year after you open your first FHSA');
    // The Home Buyers' Plan is explained in one guide; the other links to its section
    expect(guide(rrspVsFhsa)).toContain("the CRA's 89-day rule");
    expect(reduceGuide.faq.map((f) => f.a).join(' ')).toContain('/blog/rrsp-vs-fhsa/#home-buyers-plan');
  });
});

describe('guides: each account in its one plain sentence, where the guide first names it (plain-language pass, 2026-12-14)', () => {
  /** The paragraphs, list items, quotes and table cells of a guide's body, in order, as plain text. Headings aside. */
  const blocks = (body: string) => body.replace(/<h[23]\b[^>]*>[\s\S]*?<\/h[23]>/g, '\n').split(/<\/?(?:p|li|ul|ol|dl|dt|dd|blockquote|td|th|tr|table|thead|tbody|div)\b[^>]*>/)
    .map((b) => b.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const first = (body: string, name: RegExp) => blocks(body).find((b) => name.test(b)) ?? '';
  const cases: [string, { body: string }, ('rrsp' | 'fhsa' | 'tfsa')[]][] = [
    ['RRSP vs FHSA', rrspVsFhsa, ['rrsp', 'fhsa', 'tfsa']],
    ['how to reduce your income tax', reduceGuide, ['rrsp', 'fhsa', 'tfsa']],
    ['marginal tax rate', marginalGuide, ['rrsp', 'fhsa']],
  ];
  const NAME = { rrsp: /\bRRSPs?\b/, fhsa: /\bFHSAs?\b/, tfsa: /\bTFSAs?\b/ };
  for (const [name, g, accounts] of cases) {
    it(`${name}: the first paragraph that names an account says what it is`, () => {
      for (const a of accounts) {
        expect(first(g.body, NAME[a]), `${name}: ${a}`).toContain(saidFirst(ACCOUNTS[a]));
        // and the guide says the rest of the definition, how the account is taxed, further down
        for (const s of ACCOUNTS[a].split(/(?<=\.) /)) expect(g.body, `${name}: ${a}`).toContain(s);
      }
    });
  }
  it('the guides index gives the three sentences before its own words name an account', () => {
    const t = guidesCopy.index;
    expect(t.accounts).toEqual([ACCOUNTS.rrsp, ACCOUNTS.tfsa, ACCOUNTS.fhsa].map(saidFirst));
    for (const s of [t.lede(2026), t.startH, t.startLede]) expect(s).not.toMatch(/\b(RRSP|TFSA|FHSA)s?\b/);
  });
});

describe('referral line', () => {
  it('every amount in the terms shown beside a referral button has its dollar sign', () => {
    for (const line of [REFERRAL_LEAD]) {
      for (const n of REFERRAL.bonusUsual) expect(line).toContain(`$${n}`);
      expect(line).toContain(`$${REFERRAL.minDeposit}`);
      // No bare amount: every number that is one of the two money figures is preceded by "$"
      for (const n of [...REFERRAL.bonusUsual, REFERRAL.minDeposit]) expect(line).not.toMatch(new RegExp(`(^|[^$\\d])${n}(?!\\d| days)`));
    }
  });
});
