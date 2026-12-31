// The 2027 bracket guide (/blog/tax-brackets-canada-2027/, src/pages/blog/tax-brackets-canada-2027.astro), in English.
// Every figure, date and link comes in through `x`, written out by src/lib/guide-2027.ts from the published 2027
// figures (src/lib/tax/brackets-2027.ts) and the 2026 tables. Its own words, not the 2025 and 2026 guides' (their
// titles are frozen until 2027-02-01, DECISIONS): this guide shows only what governments have published, and says
// so where Quebec has not.
import type { Jurisdiction2027 } from '../lib/tax/brackets-2027';
import type { Province } from '../lib/tax/engine';

/** One bracket of a table: its income range, its rate, and how far its lower threshold moved from the year before. */
export interface Step { range: string; rate: string; change: string }
/** A schedule in a sentence: each rate and the top of its band (none for the last). */
export interface Band { rate: string; to?: string }

export interface X {
  year: number; prev: number;
  /** The tax year of the return being filed by `filingDue` (FILING), the year every calculator works out
   *  (CURRENT_YEAR; the two move in different months), and the year the 2027 return is filed. */
  taxYear: number; calcYear: number; filingDue: string; returnYear: number;
  checked: string; fedPage: string; payrollPage: string; jan1: string;
  fedIndex: string; fedBands: Band[]; fedRatesSame: boolean; allRatesSame: boolean;
  bpa: string; bpaBefore: string; bpaChange: string; bpaMin: string; bpaFrom: string; bpaTo: string;
  /** How many provinces and territories have published, and which did not move at all. */
  count: number; unmoved: { code: Jurisdiction2027; name: string }[];
  bpaOf: Record<Jurisdiction2027, string>; bandsOf: Record<Jurisdiction2027, Band[]>; indexOf: Record<Jurisdiction2027, string>;
  abatement: string;
  /** B.C.'s pause: its years, the day it was announced, and the Act that enacted it, with the Act's own year. */
  bcFrom: number; bcTo: number; bcAnnounced: string; bcAct: string; bcActYear: number;
  nlBase: string; skStep: string; mb: [string, string]; mbSince: number; mbPhase: [string, string]; onSurtax: [{ from: string; rate: string }, { from: string; rate: string }];
  links: { guide2026: string; deadline: string; quebec: string; marginal: string; rqRates: string; rqChanges: string };
}

/** "14% on the first $60,044 of taxable income, 20.5% up to $120,088, … and 33% above that" */
const bands = (b: Band[]) => b.map((s, i) => (i === 0 ? `${s.rate} on the first ${s.to} of taxable income` : s.to ? `${s.rate} up to ${s.to}` : `and ${s.rate} above that`)).join(', ').replace(', and', ' and');
const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

export const en = {
  page: {
    title: (x: X) => `Tax Brackets ${x.year} Canada: Federal & Provinces`,
    eyebrow: (x: X) => `Tax brackets ${x.year}`,
    description: (x: X) => `The ${x.year} federal tax brackets and basic personal amount, and the CRA’s ${x.year} figures for ${x.count} provinces and territories, with what changed from ${x.prev}.`,
    h1: (x: X) => `Canadian tax brackets for ${x.year}: federal and provincial`,
  },
  short: {
    label: 'Short answer:',
    text: (x: X) => `In ${x.year}, federal rates run from ${x.fedBands[0].rate} on the first ${x.fedBands[0].to} of taxable income to ${x.fedBands[x.fedBands.length - 1].rate} above ${x.fedBands[x.fedBands.length - 2].to}.`,
    quebec: (x: X) => `Quebec has not published its ${x.year} brackets yet (checked ${x.checked}).`,
  },
  table: {
    income: 'Taxable income',
    rate: 'Rate',
    change: (x: X) => `Change from ${x.prev}`,
    first: (to: string) => `Up to ${to}`,
    range: (from: string, to: string) => `${from} to ${to}`,
    over: (from: string) => `Over ${from}`,
    up: (amount: string) => `+${amount}`,
    none: 'none',
  },
  fed: {
    h: (x: X) => `Federal tax brackets for ${x.year}`,
    caption: (x: X) => `Federal tax brackets for ${x.year}, and how far each threshold moved from ${x.prev}`,
    /** Under the table: what taxable income and a bracket are, then what moved. */
    how: 'Taxable income is your income after deductions. Each rate applies only to the part of it inside its bracket.',
    moved: (x: X) => `From ${x.prev}, the thresholds (the incomes where each rate starts) rose ${x.fedIndex}${x.fedRatesSame ? ' and the rates did not change' : ''}.`,
    moreH: 'Basic personal amount and marginal rate',
    more: (x: X) => [
      `The federal basic personal amount (a tax credit every resident of Canada can claim) is ${x.bpa} for ${x.year}, ${x.bpaChange} more than in ${x.prev}.`,
      `It takes an amount off your tax at the lowest rate, so in effect your first ${x.bpa} of income pays no federal tax. Above ${x.bpaFrom} of net income it shrinks, down to ${x.bpaMin} from ${x.bpaTo}.`,
      `Moving into a higher bracket raises the tax on the dollars above the line, not on all your income. The rate on your last dollars of income is your marginal rate: <a href="${x.links.marginal}">how it works</a>.`,
    ],
  },
  glance: {
    h: (x: X) => `Basic personal amounts for ${x.year}, by province and territory`,
    intro: (x: X) => [
      'Each province and territory adds its own tax to the federal tax, with its own brackets and its own basic personal amount.',
      `These figures are in the payroll formulas of the CRA (Canada Revenue Agency) for ${x.jan1}: the rules employers use to work out the tax taken off pay. The formulas include some recently announced changes the CRA applies if enacted as proposed.`,
      `${x.allRatesSame ? `Every rate is the same as in ${x.prev}. Only thresholds and amounts moved, each by its own indexation (the yearly adjustment for inflation)` : 'Thresholds and amounts moved by each one’s indexation (the yearly adjustment for inflation)'}, and ${list(x.unmoved.map((u) => u.name))} did not move at all.`,
    ],
    caption: (x: X) => `Indexation and basic personal amount for ${x.year} in each province and territory, and the change from ${x.prev}`,
    place: 'Province or territory',
    /** Under each name: how its amounts moved for the year (a rate, or one of the words below). */
    indexed: (how: string) => `indexation: ${how}`,
    bpa: (x: X) => `Basic personal amount ${x.year}`,
    paused: 'paused',
    fixed: 'set in law',
    /** Under each basic personal amount: its change, as written in the tables, or null when it did not move. */
    since: (change: string | null, x: X) => (change ? `${change} from ${x.prev}` : `same as in ${x.prev}`),
    notIndexed: 'none',
    quebec: (x: X) => `not published yet (checked ${x.checked})`,
  },
  prov: {
    h2: (x: X) => `Each province and territory’s ${x.year} brackets`,
    h: (code: Jurisdiction2027, name: string, x: X) => `${name} tax brackets for ${x.year}`,
    caption: (code: Jurisdiction2027, name: string, x: X) => `${name} tax brackets for ${x.year}, and how far each threshold moved from ${x.prev}`,
    /** `change`: written as in the tables ("+$427"), or null when the amount did not move. */
    bpa: (name: string, amount: string, change: string | null, x: X) => `Basic personal amount for ${x.year}: ${amount}${change ? ` (${change} from ${x.prev})` : `, the same as in ${x.prev}`}.`,
    /** The link to the province page, named as the calculator that page is (SEO-W3-03): "Work out your 2026 tax with
     *  the Ontario income tax calculator." `calcPre` comes before the link, `calc` is its text. */
    calcPre: (x: X) => `Work out your ${x.calcYear} tax with the`,
    calc: (code: Province, name: string, x: X) => `${name} income tax calculator`,
    /** One more fact where a province's figures need it, each from the CRA's payroll formulas or the province's law. */
    note: (code: Jurisdiction2027, x: X): string | undefined => ({
      AB: `Alberta raises its amounts by inflation or ${x.indexOf.AB}, whichever is lower.`,
      // Enacted: the Budget Measures Implementation Act, 2026, S.B.C. 2026, c. 5 (tax review of wave 3, #4; NOTES_2027.bcPause)
      BC: `British Columbia paused the indexation of its brackets and non-refundable tax credits for ${x.bcFrom} to ${x.bcTo} (announced on ${x.bcAnnounced}, and enacted in its ${x.bcAct}), so its ${x.year} figures are its ${x.prev} ones, as in the CRA’s payroll formulas.`,
      MB: `Manitoba’s thresholds are set in its Income Tax Act at ${x.mb[0]} and ${x.mb[1]} for ${x.mbSince} and every year after, so they do not move. (The CRA’s own page of ${x.prev} rates shows indexed figures that neither the Act nor the CRA’s payroll formulas use.) Its basic personal amount of ${x.bpaOf.MB} also shrinks between ${x.mbPhase[0]} and ${x.mbPhase[1]} of net income, to nothing from ${x.mbPhase[1]}.`,
      NL: `Newfoundland and Labrador announced a basic personal amount of ${x.nlBase} plus indexation for ${x.year}. The CRA’s payroll formulas, which apply it if enacted as proposed, put it at ${x.bpaOf.NL}.`,
      ON: `Ontario also adds a surtax: ${x.onSurtax[0].rate} of its basic tax above ${x.onSurtax[0].from}, and another ${x.onSurtax[1].rate} above ${x.onSurtax[1].from}.`,
      PE: `Prince Edward Island did not index its brackets or its basic personal amount for ${x.year}.`,
      SK: `Saskatchewan’s basic personal amount includes ${x.skStep} more on top of indexation, under the Saskatchewan Affordability Act.`,
      YT: `The Yukon’s basic personal amount is the federal one, so it also shrinks above ${x.bpaFrom} of net income.`,
    } as Partial<Record<Jurisdiction2027, string>>)[code],
  },
  quebec: {
    h: (x: X) => `Quebec: ${x.year} brackets not published yet`,
    p: (x: X) => [
      `Revenu Québec and Finances Québec have not published Quebec’s ${x.year} brackets, rates or basic personal amount yet. This guide adds Quebec once they are published.`,
      `On ${x.checked}, Revenu Québec’s <a href="${x.links.rqRates}">income tax rates</a> page showed ${x.prev} and ${x.prev - 1} only, and its page of <a href="${x.links.rqChanges}">principal changes for ${x.year}</a> said the content would be available soon.`,
      `The federal part is known: a Quebec resident pays federal tax on the federal brackets above, less the Quebec abatement, a reduction of ${x.abatement} of basic federal tax.`,
      `Quebec’s ${x.prev} brackets are in the <a href="${x.links.guide2026}">${x.prev} guide</a> and on the <a href="${x.links.quebec}">Quebec page</a>.`,
    ],
  },
  which: {
    h: 'Which year’s brackets your return uses',
    p: (x: X) => [
      `The return you file by ${x.filingDue} is for ${x.taxYear}, so it uses the <a href="${x.links.guide2026}">${x.taxYear} brackets</a>, not these.`,
      `The ${x.year} brackets apply to income earned from ${x.jan1}. Employers use them for the tax they take off pay from January, and they are the ones on the return you file in ${x.returnYear}.`,
      `Every calculator on this site works out ${x.calcYear}. The <a href="${x.links.deadline}">filing deadline guide</a> has every date of the coming season.`,
    ],
  },
  final: {
    h: 'How final these figures are',
    p: (x: X) => [
      `The federal figures are final: the CRA’s indexation page, updated ${x.fedPage}, gives them, raised ${x.fedIndex} as the Income Tax Act requires each year.`,
      `The provincial and territorial figures are the ones in the CRA’s payroll formulas effective ${x.jan1} (updated ${x.payrollPage}), which include some recently announced changes the CRA applies if enacted as proposed; Manitoba’s thresholds are set in its Income Tax Act.`,
      `On ${x.checked}, the CRA’s page of tax rates and income brackets did not have ${x.year} yet.`,
    ],
  },
  toPrev: (x: X) => `Filing your ${x.prev} return? See the <a href="${x.links.guide2026}">${x.prev} tax brackets</a>.`,
  faq: (x: X) => [
    { q: `What are the federal tax brackets for ${x.year}?`, a: `<p>Federal income tax is ${bands(x.fedBands)}. The thresholds are ${x.fedIndex} higher than in ${x.prev}${x.fedRatesSame ? ', and the rates are the same' : ''}.</p>` },
    { q: `What is the basic personal amount for ${x.year}?`, a: `<p>${x.bpa} federally, up from ${x.bpaBefore} in ${x.prev}. It is a tax credit every resident of Canada can claim. It shrinks above ${x.bpaFrom} of net income, down to ${x.bpaMin} from ${x.bpaTo}. Each province and territory has its own: ${x.bpaOf.ON} in Ontario, ${x.bpaOf.AB} in Alberta and ${x.bpaOf.BC} in British Columbia, for example.</p>` },
    { q: `What are Ontario’s tax brackets for ${x.year}?`, a: `<p>Ontario’s rates are ${bands(x.bandsOf.ON)}, with a basic personal amount of ${x.bpaOf.ON}. Ontario also adds a surtax of ${x.onSurtax[0].rate} of its basic tax above ${x.onSurtax[0].from} and ${x.onSurtax[1].rate} more above ${x.onSurtax[1].from}.</p>` },
    { q: `What are Quebec’s tax brackets for ${x.year}?`, a: `<p>They are not published yet: on ${x.checked}, Revenu Québec showed ${x.prev} and earlier only. A Quebec resident’s federal tax uses the federal brackets, less the ${x.abatement} Quebec abatement. The combined federal and Quebec rate for ${x.year} can only be worked out once they are published.</p>` },
    { q: `How do the ${x.year} brackets compare with ${x.prev}?`, a: `<p>${x.allRatesSame ? 'The rates are the same. ' : ''}The federal thresholds rose ${x.fedIndex}, and each province’s moved by its own indexation; ${list(x.unmoved.map((u) => u.name))} did not move. The tables above show the change in every threshold.</p>` },
    { q: `Do I use the ${x.year} brackets on my ${x.taxYear} tax return?`, a: `<p>No. The return for ${x.taxYear}, due ${x.filingDue}, uses the ${x.taxYear} brackets. The ${x.year} brackets apply to income earned in ${x.year}, which you report in ${x.returnYear}.</p>` },
  ],
};
export type Copy = typeof en;
