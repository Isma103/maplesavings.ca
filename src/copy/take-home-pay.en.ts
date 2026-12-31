// The take-home pay calculator (src/pages/take-home-pay.astro, and /fr/salaire-net/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: the page and the
// script compute every amount and rate from the engine and src/lib/tax/params.ts, then format them.
import type { Province } from '../lib/tax/engine';
import { aOrAn, inProvince } from './example-words.en';

export interface ThpArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  /** The tax year the calculator works out (2026). */
  year: number;
  /** The day the rates were last checked, written out. */
  ratesChecked: string;
  /** The example the page opens on, which its FAQ and its answer sentence work out (src/lib/take-home-view.ts),
   *  formatted: the salary (and the amount, for "a" or "an"), its province, take-home pay and its parts. */
  ex: { amount: number; salary: string; code: Province; province: string; net: string; biweekly: string; tax: string; payroll: string };
  /** The "$60,000 after tax" questions: each salary, and its take-home pay in the table's provinces, formatted. */
  at: { amount: number; salary: string; cells: { code: Province; name: string; net: string; biweekly: string }[] }[];
  /** The year's payroll rates and maximums (src/lib/tax/params.ts), formatted. */
  p: {
    cppRate: string; exemption: string; ympe: string; cppMax: string; cpp2Rate: string; yampe: string; cpp2Max: string;
    eiRate: string; eiInsurable: string; eiMax: string; qppRate: string; qppMax: string; eiQcRate: string; eiQcMax: string; qpipRate: string; qpipInsurable: string; qpipMax: string;
    /** The most the Canada employment amount takes off federal tax: the amount times the lowest federal rate. */
    ceaCredit: string;
  };
}
type X = ThpArgs;

/** "a, b, c and d". */
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
/** "Ontario: $45,123 ($1,736 every two weeks)", a row for each province of a common salary. */
const perProvince = (a: X['at'][number]) => `<ul>${a.cells.map((c) => `<li>${c.name}: <strong>${c.net}</strong> (${c.biweekly} every two weeks)</li>`).join('')}</ul>`;

export const en = {
  title: (year: number) => `Take-Home Pay Calculator Canada ${year}`,
  description: (year: number) => `Free ${year} take-home pay calculator for every province: net salary after federal and provincial tax, CPP or QPP, EI and QPIP, per year, month and pay cheque.`,
  /** The calculator's name: breadcrumbs and structured data. */
  name: 'Take-home pay calculator',
  h1: 'Take-home pay calculator',
  /** What the calculator works out, in one sentence; the panel's rows name each amount taken off. */
  lede: 'See what is left of your salary after income tax and the other amounts taken off your pay.',
  form: {
    label: 'Your salary',
    salary: 'Your salary for the year',
    salaryHint: 'before tax',
    slider: 'Salary slider',
    province: 'Province or territory',
    more: 'More options',
    /** On the closed fold. */
    moreEmpty: 'Money put into an RRSP (a retirement account)',
    rrsp: 'Money you put into an RRSP this year',
    rrspHint: 'lowers income tax',
  },
  out: {
    label: 'Your take-home pay',
    example: 'Example',
    /** The same label once the visitor has changed a figure (the answer's first line keeps its place, QA-W2-01). */
    yours: 'Your figures',
    slipLabel: (year: number) => `Take-home pay for ${year}`,
    /** Under the big figure: what the number is, in one sentence that stays true whatever is typed (an RRSP deposit is one of the amounts below). */
    sub: 'What you keep for the year, after the amounts below.',
    monthly: 'A month',
    biweekly: 'Every 2 weeks',
    semimonthly: 'Twice a month',
    weekly: 'A week',
    gross: 'Salary before tax',
    fed: 'Federal income tax',
    /** The provincial row: words before the province's name, the name shown until the script runs, words after it. */
    prov: { before: '', name: 'Provincial', after: ' income tax' },
    /** The pension row as the example prints it ($80,000 in Ontario, above the first ceiling, so CPP2 applies), with the plan's name in full;
     *  the script rewrites it for the province's plan and the salary (enScript.pension). */
    pension: 'CPP and CPP2 (Canada Pension Plan)',
    ei: 'EI (Employment Insurance)',
    qpip: 'QPIP (parental insurance)',
    rrsp: 'Into your RRSP',
    net: 'Take-home pay',
    how: 'How it’s worked out',
    avg: 'Share of your pay that is taken off',
    // The engine's marginal rate (the next $100 of income), the same figure the RRSP calculator and the
    // guides show: it is what a deduction saves per dollar, not what the next dollar of salary costs (S2-T07)
    marg: 'Marginal tax rate (about what each $1 deducted for an RRSP saves in tax)',
    fine: (x: X) => `Estimates only. Results may differ from your official CRA assessment. One employee, no other income. Rates checked ${x.ratesChecked}.`,
    fineLink: 'Our method',
  },
  /** The card under the answer, beside the referral button: what the two accounts are and what a deposit does, as
   *  information, never an instruction to open one. */
  next: {
    title: 'An RRSP or FHSA deposit can lower your income tax',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit could save you',
    body: 'An RRSP is for retirement; an FHSA is for a first home. Up to your limit, money in lowers the income you pay tax on.',
  },
  /** The table of common salaries (search wave 2, item 11): the deductions are explained once, here. */
  common: {
    h: (year: number) => `Take-home pay on common salaries in ${year}`,
    intro: 'What is left after income tax, CPP or QPP, EI and, in Quebec, QPIP. One employee, no other income or deductions.',
    /** `places`: the table's provinces, in its order, with their names in the page's language. */
    caption: (year: number, places: { code: Province; name: string }[]) => `Take-home pay in ${year} on common salaries, a year and every two weeks, in ${list(places.map((p) => p.name))}`,
    salary: 'Salary',
    /** A column heading shown short on every screen (the full name is read out instead, and is in the caption). */
    short: { BC: 'B.C.' } as Partial<Record<Province, string>>,
    /** Read after each figure by screen readers and text-only readers; not shown. */
    perYear: 'a year',
    perTwoWeeks: 'every two weeks',
  },
  /** The same salaries in the example's province, line by line. */
  breakdown: {
    h: (code: Province, name: string) => `Where the money goes ${inProvince(code, name)}`,
    /** `ympe`: the first earnings ceiling, above which the second contribution (CPP2 or QPP2) applies. */
    intro: (code: Province, _name: string, abatement: string, ympe: string) => {
      const plan = code === 'QC' ? 'QPP' : 'CPP';
      const first = code === 'QC'
        ? `Federal tax is after the Quebec abatement, which takes ${abatement} off the federal tax of Quebec residents.`
        : code === 'ON' ? 'Ontario tax includes the Ontario Health Premium.' : '';
      return `${first} ${plan} includes ${plan}2, the second contribution, on pay above ${ympe}.`.trim();
    },
    caption: (year: number, code: Province, name: string) => `Income tax, payroll contributions and take-home pay ${inProvince(code, name)} in ${year}, by salary`,
    th: (code: Province, name: string) => ({
      salary: 'Salary',
      fed: code === 'QC' ? 'Federal tax after abatement' : 'Federal tax',
      prov: `${name} tax`,
      cpp: code === 'QC' ? 'QPP' : 'CPP',
      ei: 'EI',
      qpip: 'QPIP',
      net: 'Take-home',
    }),
  },
  faqTitle: 'Take-home pay questions',
  faq: (x: X) => [
    { q: 'How is take-home pay calculated?', a: `<p>Your salary before tax, minus:</p><ul><li>federal and provincial income tax;</li><li>CPP (Canada Pension Plan) or, in Quebec, QPP (Quebec Pension Plan), with a second contribution (CPP2 or QPP2, on pay above ${x.p.ympe});</li><li>EI and, in Quebec, QPIP.</li></ul><p>Credits lower the tax: the basic personal amount, the Canada employment amount (a federal credit for employees, worth up to about ${x.p.ceaCredit} for ${x.year}) and those contributions (in Quebec, on the federal return only).</p>` },
    { q: `What is the take-home pay on ${x.ex.salary} ${inProvince(x.ex.code, x.ex.province)}?`, a: `<p>About <strong>${x.ex.net}</strong> a year in ${x.year}, or ${x.ex.biweekly} every two weeks. Income tax is about ${x.ex.tax} and ${x.ex.code === 'QC' ? 'QPP, QPP2, EI and QPIP' : 'CPP, CPP2 and EI'} add up to ${x.ex.payroll}.</p>` },
    { q: `What are the ${x.year} CPP and EI maximums?`, a: `<ul><li><strong>CPP:</strong> ${x.p.cppRate} of earnings between ${x.p.exemption} and ${x.p.ympe}, at most ${x.p.cppMax}.</li><li><strong>CPP2:</strong> ${x.p.cpp2Rate} between ${x.p.ympe} and ${x.p.yampe}, at most ${x.p.cpp2Max}.</li><li><strong>EI:</strong> ${x.p.eiRate} up to ${x.p.eiInsurable}, at most ${x.p.eiMax}.</li><li><strong>In Quebec:</strong> QPP ${x.p.qppRate}, at most ${x.p.qppMax}; EI ${x.p.eiQcRate}, at most ${x.p.eiQcMax}; QPIP ${x.p.qpipRate} up to ${x.p.qpipInsurable}, at most ${x.p.qpipMax}.</li></ul>` },
    { q: 'Why is my pay cheque different from this estimate?', a: '<p>Your employer works out tax one pay period at a time, without the deductions and credits you claim on your return.</p><p>Benefits, pension contributions, union dues and bonuses change it too. The yearly figure here is closer to what you owe for the year.</p>' },
    { q: 'Does an RRSP contribution increase my take-home pay?', a: '<p>Not your pay cheque, unless your employer runs a group RRSP through payroll.</p><p>If you have the room, it lowers your income tax for the year: when you file, a bigger refund or a smaller balance owing (tax you still have to pay). RRSP money is taxed when you take it out.</p>' },
    ...x.at.map((a) => ({ q: `How much is ${a.salary} a year after tax?`, a: `<p>In ${x.year}, about:</p>${perProvince(a)}<p>For one employee with no other income.</p>` })),
  ],
  /** Where to go next, beside the questions. Keys are English paths. `year`: the year the calculator works out, whose
   *  brackets guide is linked (SEO-W3-04); `ahead`: the next year's guide while it is published ahead of the
   *  calculators, else null (SEO-W3-01). */
  more: (year: number, ahead: string | null) => [
    { href: `/blog/tax-brackets-canada-${year}/`, label: 'Tax brackets for every province' },
    ...(ahead ? [{ href: ahead, label: `The ${year + 1} brackets, for pay from January` }] : []),
    { href: '/rrsp-calculator/', label: 'What an RRSP deposit saves' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'How to reduce your income tax' },
  ],
};

export type Copy = typeof en;

/** What the page's script writes. Amounts arrive formatted in the page's language. */
export const enScript = {
  /** The label of the phone results bar. */
  peek: 'Take-home, a month',
  /** After the "Example" label, while the figures are the page's example: what it is worked out for. */
  example: (amount: number, salary: string, code: Province, name: string, year: number) => `${aOrAn(amount) === 'an' ? 'An' : 'A'} ${salary} salary ${inProvince(code, name)}, ${year}.`,
  filled: 'Filled in with what you entered earlier in this visit. It stays on this device.',
  /** The provincial row's name: `name` is the province's English name. */
  provName: (_code: Province, name: string) => name,
  /** The pension row: the province's plan, and its second contribution only when the salary is above the first ceiling. */
  pension: (quebec: boolean, second: boolean): string => {
    const plan = quebec ? 'QPP' : 'CPP';
    return `${second ? `${plan} and ${plan}2` : plan} (${quebec ? 'Quebec' : 'Canada'} Pension Plan)`;
  },
  /** Said once by screen readers, a moment after the last change: the year, then take-home pay a year and a month. */
  announce: (year: number, net: string, month: string) => `Take-home pay for ${year}: ${net} a year, ${month} a month.`,
  /** Under the answer in Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income (src/lib/low-income-note.ts). */
  lowIncome: (_code: Province, name: string) => `Left out: ${name}’s low-income tax reduction. If your income is low, your provincial tax can be lower, sometimes zero.`,
  /** The deposit was more than the salary: the sentence put before the room note. */
  over: (used: string) => `More than the salary above, so we’ve used ${used}. `,
  /** The deposit needs more room than one year gives. */
  beyond: (put: string, max: string) => `Assumes ${put} of RRSP room. One year adds ${max} at most; the rest has to be unused room from earlier years.`,
  /** The deposit fits one year's room: what "room" is, and where the visitor's own limit is written. */
  assumes: (put: string) => `Assumes ${put} of RRSP room (the most you can put in and deduct). Your limit is on your latest Notice of Assessment from the CRA.`,
  /** The closed fold's summary once a deposit is typed. */
  recap: (put: string) => `RRSP ${put}`,
};

export type ScriptCopy = typeof enScript;
