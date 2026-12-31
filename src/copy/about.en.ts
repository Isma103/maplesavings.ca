// The about page (src/pages/about.astro, and /fr/a-propos/ in French). Entries with links or emphasis
// are HTML, written as functions of `x` (links in the page's language, the contact address, the dates
// and counts), so no address or figure is typed here. The page renders them with set:html.
// This page is what a partner's reviewer reads first: the French says exactly what this says.


export interface AboutArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  email: string;
  /** How many provinces and territories have a page (13). */
  provinces: number;
  /** The day the rates were last checked, written out. */
  ratesChecked: string;
  /** The least number of automated checks that run before a change goes live. */
  checks: number;
  /** The year whose TFSA and RRSP limits were added early, and the day they were, written out. */
  nextYear: number;
  limitsAdded: string;
  /** When the first guides were published, written out ("June 2026"; their `published` date, 2026-06-29). */
  since: string;
}
type X = AboutArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;

export const en = {
  title: 'About MapleSavings: Free Canadian Tax Calculators',
  description: 'Free Canadian tax calculators that run in your browser, checked against official sources. Who runs MapleSavings, how it makes money and what it stands for.',
  h1: 'About MapleSavings',
  eyebrow: 'About',
  intro: (x: X) => `Free Canadian tax calculators that answer one question: <strong>how much tax will it actually save me?</strong> For all ${x.provinces} provinces and territories.`,
  who: {
    h: 'Who runs it',
    p: (x: X) => `One person: Ismail, an accounting student in Quebec, since ${x.since}. Ismail is not a financial adviser and is not registered with any securities regulator.`,
  },
  values: {
    h: 'What we care about',
    items: (x: X) => [
      `<strong>Accuracy.</strong> Every rate comes from an official source. See <a href="${x.L('/methodology/')}">how we calculate</a>.`,
      `<strong>Privacy.</strong> We never receive what you type. See our <a href="${x.L('/privacy/')}">privacy policy</a>.`,
      `<strong>Honesty about money.</strong> Our Wealthsimple referral link can pay us a bonus. It never changes a calculation. See the <a href="${x.L('/disclosure/')}">disclosure</a>.`,
    ],
  },
  checks: {
    h: 'How we check the numbers',
    items: (x: X) => [
      `<strong>Official sources only.</strong> The Canada Revenue Agency (CRA), Revenu Québec, Finance Canada and provincial governments, <a href="${x.L('/methodology/')}#sources">each one linked</a>. Rates last checked ${x.ratesChecked}.`,
      '<strong>One tax engine.</strong> Every page uses the same calculation code, so a correction reaches them all.',
      `<strong>Checked before every update.</strong> More than ${x.checks} automated checks run first, including tax examples worked out by hand.`,
      `<strong>Dated.</strong> Each guide shows when it was last updated. The ${x.nextYear} account limits were added on ${x.limitsAdded}.`,
    ],
  },
  not: {
    h: 'What we are not',
    p: 'Not a bank, a registered dealer or adviser, or a tax preparer. Nothing here is personal advice.',
  },
  contact: {
    h: 'Contact',
    p: (x: X) => `Found a number that looks off? Email ${mail(x)}. For a Wealthsimple account or bonus, contact Wealthsimple.`,
  },
};

export type Copy = typeof en;
