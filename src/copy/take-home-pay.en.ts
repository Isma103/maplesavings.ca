// The take-home pay calculator (src/pages/take-home-pay.astro, and /fr/salaire-net/ in French).
// `en` is what the page prints at build time; `enScript` is what its script writes once someone types,
// kept apart so the browser loads only the script's words. No figure is typed here: the page and the
// script compute every amount and rate from the engine and src/lib/tax/params.ts, then format them.
import type { Province } from '../lib/tax/engine';
import { RRSP_GLOSS, FHSA_GLOSS } from './accounts.en';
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
/** "$45,123 in Ontario ($1,736 every two weeks)", for each province of a common salary. */
const perProvince = (a: X['at'][number]) => list(a.cells.map((c) => `<strong>${c.net}</strong> ${inProvince(c.code, c.name)} (${c.biweekly} every two weeks)`));

export const en = {
  title: (year: number) => `Take-Home Pay Calculator Canada ${year}`,
  description: (year: number) => `Free ${year} take-home pay calculator for every province: net salary after federal and provincial tax, CPP or QPP, EI and QPIP, per year, month and pay cheque.`,
  /** The calculator's name: breadcrumbs and structured data. */
  name: 'Take-home pay calculator',
  h1: 'Take-home pay calculator',
  /** What the calculator works out, then what the amounts taken off a pay are called (plain-language pass, 2026-12-14). */
  lede: 'This calculator shows what is left of your salary after income tax and the other amounts taken off your pay. Those are CPP or QPP (the Canada or Quebec Pension Plan), EI (Employment Insurance) and, in Quebec, QPIP (the Quebec Parental Insurance Plan).',
  /** The example's answer, after the lede: a figure and a year in the page's first lines (TS-01). */
  answer: (x: X) => `Example: in ${x.year}, ${aOrAn(x.ex.amount)} ${x.ex.salary} salary ${inProvince(x.ex.code, x.ex.province)} takes home about ${x.ex.net} a year (${x.ex.biweekly} every two weeks) after income tax, ${x.ex.code === 'QC' ? 'QPP, EI and QPIP' : 'CPP and EI'}.`,
  form: {
    label: 'Your salary',
    salary: 'Your salary for the year',
    salaryHint: 'before tax',
    slider: 'Salary slider',
    province: 'Province or territory',
    more: 'More options',
    /** On the closed fold: the page's first mention of an RRSP, so it carries the site's short gloss (./accounts.en.ts).
     *  A function, so the script that imports `enScript` from this file does not carry the page's words (see `next.body`). */
    moreEmpty: () => `Money put into ${RRSP_GLOSS}`,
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
    sub: 'What is left of your salary for the year, once the amounts below are taken off.',
    monthly: 'A month',
    biweekly: 'Every 2 weeks',
    semimonthly: 'Twice a month',
    weekly: 'A week',
    gross: 'Salary before tax',
    fed: 'Federal income tax',
    /** The provincial row: words before the province's name, the name shown until the script runs, words after it. */
    prov: { before: '', name: 'Provincial', after: ' income tax' },
    /** The pension row as the example prints it ($80,000 in Ontario, above the first ceiling, so CPP2 applies);
     *  the script rewrites it for the province's plan and the salary (enScript.pension). */
    pension: 'CPP, including CPP2',
    ei: 'EI premiums',
    qpip: 'QPIP premiums',
    rrsp: 'Into your RRSP',
    net: 'Take-home pay',
    how: 'How it’s worked out',
    avg: 'Share of your pay that is taken off',
    // The engine's marginal rate (the next $100 of income), the same figure the RRSP calculator and the
    // guides show: it is what a deduction saves per dollar, not what the next dollar of salary costs (S2-T07)
    marg: 'Marginal tax rate (about what each $1 deducted for an RRSP saves in tax)',
    fine: (x: X) => `An estimate for one employee with no other income. It uses the ${x.year} rates of the CRA (Canada Revenue Agency) and Revenu Québec, checked ${x.ratesChecked}. Your CRA assessment may differ. Your numbers stay on this device.`,
    fineLink: 'How we calculate',
  },
  /** The card under the answer, beside the referral button: what the two accounts are and what a deposit does, as
   *  information, never an instruction to open one. `body` is one short paragraph per entry; the accounts' sentences
   *  are the site's own (./accounts.en.ts). */
  next: {
    title: 'An RRSP or FHSA deposit can lower your income tax',
    button: 'Open a Wealthsimple account',
    more: 'See what a deposit would save you',
    // A function on purpose: the page's script imports `enScript` from this file, and a value read from another
    // module at the top level (RRSP as a plain property) would keep the whole page copy in the script.
    body: () => [
      `If your income is high enough to pay income tax and you have room (the most you can put in and deduct), a deposit into ${RRSP_GLOSS} or ${FHSA_GLOSS} can lower your income tax.`,
      'You usually see the saving when you file your tax return, not on your pay cheque. Only first-time home buyers can open an FHSA, and RRSP money is taxed when you take it out.',
    ],
  },
  /** The table of common salaries (search wave 2, item 11): the deductions are explained once, here. */
  common: {
    h: (year: number) => `Take-home pay on common salaries in ${year}`,
    intro: 'Each figure is what is left of the salary after federal and provincial income tax, CPP or QPP contributions, EI premiums and, in Quebec, QPIP premiums. It is for one employee with no other income or deductions. Under it is the pay every two weeks: the year’s take-home pay divided by 26. These are estimates: your pay cheques also depend on how your employer takes tax off, and on benefits, pension plans and union dues.',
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
    intro: (code: Province, name: string, abatement: string, ympe: string) => {
      const plan = code === 'QC' ? 'QPP' : 'CPP';
      const first = code === 'QC'
        ? `The same salaries in Quebec, line by line. Federal tax is shown after the Quebec abatement, which takes ${abatement} off the federal tax of Quebec residents.`
        : `The same salaries ${inProvince(code, name)}, line by line.${code === 'ON' ? ' Ontario tax includes the Ontario Health Premium.' : ''}`;
      return `${first} The ${plan} column includes the second contribution (${plan}2) on pay above ${ympe}. Each line is rounded to the dollar, so take-home pay is the salary less the lines.`;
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
    { q: 'How is take-home pay calculated?', a: `<p>It is your salary before tax, minus federal and provincial income tax, CPP or QPP contributions (including the second contribution, CPP2 or QPP2, on pay above ${x.p.ympe}), EI premiums and, in Quebec, QPIP premiums. Income tax is lowered by the basic personal amount (a tax credit every resident of Canada can claim), the Canada employment amount (a federal credit for employees, worth up to about ${x.p.ceaCredit} for ${x.year}) and credits for your CPP and EI contributions. In Quebec, the credits for QPP, EI and QPIP contributions are on the federal return only.</p>` },
    { q: `What is the take-home pay on ${x.ex.salary} ${inProvince(x.ex.code, x.ex.province)}?`, a: `<p>About <strong>${x.ex.net}</strong> a year in ${x.year}, or ${x.ex.biweekly} every two weeks. Income tax is about ${x.ex.tax} and ${x.ex.code === 'QC' ? 'QPP, QPP2, EI and QPIP' : 'CPP, CPP2 and EI'} add up to ${x.ex.payroll}.</p>` },
    { q: `What are the ${x.year} CPP and EI maximums?`, a: `<p>CPP: ${x.p.cppRate} of earnings between ${x.p.exemption} and ${x.p.ympe}, a maximum of ${x.p.cppMax}, plus CPP2 of ${x.p.cpp2Rate} between ${x.p.ympe} and ${x.p.yampe} (up to ${x.p.cpp2Max}). EI: ${x.p.eiRate} up to ${x.p.eiInsurable} of insurable earnings, a maximum of ${x.p.eiMax}. In Quebec, QPP is ${x.p.qppRate} (up to ${x.p.qppMax}), EI is ${x.p.eiQcRate} and QPIP is ${x.p.qpipRate} up to ${x.p.qpipInsurable}.</p>` },
    { q: 'Why is my pay cheque different from this estimate?', a: '<p>Your employer works out the tax to take off one pay period at a time, without the deductions or credits you claim when you file your tax return. Benefits, pension contributions, union dues and bonuses also change your pay cheque. The yearly figure here is closer to what you owe for the whole year.</p>' },
    { q: 'Does an RRSP contribution increase my take-home pay?', a: '<p>Not your pay cheque, unless your employer runs a group RRSP through payroll. If you have the room, it lowers your income tax for the year, which usually shows up when you file your tax return, as a bigger refund or a smaller balance owing (tax you still have to pay).</p>' },
    ...x.at.map((a) => ({ q: `How much is ${a.salary} a year after tax?`, a: `<p>In ${x.year}, take-home pay on ${aOrAn(a.amount)} ${a.salary} salary is about ${perProvince(a)}, for one employee with no other income. Use the calculator above for any other province or salary.</p>` })),
  ],
  /** Where to go next, beside the questions. Keys are English paths. `year`: the year the calculator works out, whose
   *  brackets guide is linked (SEO-W3-04); `ahead`: the next year's guide while it is published ahead of the
   *  calculators, else null (SEO-W3-01). */
  more: (year: number, ahead: string | null) => [
    { href: '/blog/marginal-tax-rate-explained/', label: 'Marginal tax rate, explained' },
    { href: `/blog/tax-brackets-canada-${year}/`, label: 'Tax brackets for every province' },
    ...(ahead ? [{ href: ahead, label: `The ${year + 1} brackets, for pay from January` }] : []),
    { href: '/rrsp-calculator/', label: 'What an RRSP deposit saves' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'How to reduce your income tax' },
    { href: '/investment-calculator/', label: 'See what regular savings could grow to' },
  ],
  /** The closing band, beside the referral button: a statement with its condition, not an instruction. */
  cta: {
    title: 'An RRSP or FHSA can lower the tax on what you earn',
    body: 'Part of your pay put into an RRSP or FHSA can come off the income you pay tax on, if you have the room. You then pay less tax on it.',
  },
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
    return second ? `${plan}, including ${plan}2` : plan;
  },
  /** Said once by screen readers, a moment after the last change: the year, then take-home pay a year and a month. */
  announce: (year: number, net: string, month: string) => `Take-home pay for ${year}: ${net} a year, ${month} a month.`,
  /** Under the answer in Newfoundland and Labrador, Nova Scotia and New Brunswick at a low income (src/lib/low-income-note.ts). */
  lowIncome: (_code: Province, name: string) => `If your income is low, ${name}’s low-income tax reduction can lower your provincial tax further, sometimes to zero. This estimate leaves it out.`,
  /** The deposit was more than the salary: the sentence put before the room note. */
  over: (used: string) => `That is more than the salary above, so we’ve used ${used}. `,
  /** The deposit needs more room than one year gives. */
  beyond: (put: string, max: string) => `This assumes you have ${put} of RRSP room. One year adds ${max} at most, so that much only fits with room you haven’t used from earlier years.`,
  /** The deposit fits one year's room: what "room" is, and where the visitor's own limit is written. */
  assumes: (put: string) => `This assumes you have ${put} of RRSP room (the most you can put in and deduct). Your limit is on your Notice of Assessment, the summary the CRA sends after you file.`,
  /** The closed fold's summary once a deposit is typed. */
  recap: (put: string) => `RRSP ${put}`,
};

export type ScriptCopy = typeof enScript;
