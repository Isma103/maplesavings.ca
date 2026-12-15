// The about page (src/pages/about.astro, and /fr/a-propos/ in French). Entries with links or emphasis
// are HTML, written as functions of `x` (links in the page's language, the contact address, the dates
// and counts), so no address or figure is typed here. The page renders them with set:html.
// This page is what a partner's reviewer reads first: the French says exactly what this says.
import { RRSP_GLOSS, FHSA_GLOSS, TFSA_GLOSS } from './accounts.en';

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
  intro: (x: X) => `MapleSavings is a set of free Canadian tax calculators. It started with one question many people can’t answer before they put money into ${RRSP_GLOSS} or ${FHSA_GLOSS}. <strong>How much tax will it actually save me?</strong> It now covers take-home pay, refunds, capital gains, investment growth and all ${x.provinces} provinces and territories.`,
  who: {
    h: 'Who runs it',
    p: (x: X) => `MapleSavings is built and run by one person, Ismail, an accounting student in Quebec, and has published guides since ${x.since}. Ismail is not a financial adviser and is not registered with any securities regulator. Every figure is checked against official sources, as described below: the Canada Revenue Agency (CRA), Revenu Québec and provincial governments. Corrections are welcome at ${mail(x)}.`,
  },
  values: {
    h: 'What we care about',
    items: (x: X) => [
      `<strong>Accuracy.</strong> Every rate comes from an official source (the CRA, Revenu Québec, Finance Canada or a provincial government). The tax engine, the code that does every calculation, is tested against examples worked out by hand every time it changes. See <a href="${x.L('/methodology/')}">how we calculate</a>.`,
      `<strong>Privacy.</strong> The calculators run in your browser. We never receive what you type. See our <a href="${x.L('/privacy/')}">privacy policy</a>.`,
      `<strong>Honesty about money.</strong> We earn a referral bonus when someone opens and funds a Wealthsimple account through our link. It never changes a calculation, and you never need an account to use the site. See the <a href="${x.L('/disclosure/')}">disclosure</a>.`,
    ],
  },
  checks: {
    h: 'How we check the numbers',
    items: (x: X) => [
      `<strong>Official sources only.</strong> Tax brackets, credits, pension contributions (CPP and QPP), Employment Insurance (EI) premiums and account limits come from the CRA, Revenu Québec, Finance Canada and provincial governments. Manitoba’s brackets, for example, come from its Income Tax Act. The <a href="${x.L('/methodology/')}#sources">methodology page</a> links each source. We record where each figure comes from and when it was last checked. Rates were last checked ${x.ratesChecked}.`,
      '<strong>One tax engine.</strong> Every calculator, province page and guide table uses the same engine, so a correction reaches every page at once.',
      `<strong>Checked before every update.</strong> More than ${x.checks} automated checks run before any change goes live. They include tax examples worked out by hand and every worked example in the guides. They also include the rules for how much can go into an RRSP, an FHSA or ${TFSA_GLOSS}. If one check fails, the update doesn’t go live.`,
      `<strong>Dated.</strong> Each guide shows the date it was last updated. We move the site to each new tax year once its rates are published, and add new limits when the CRA announces them. The ${x.nextYear} TFSA and RRSP limits were added on ${x.limitsAdded}.`,
    ],
  },
  not: {
    h: 'What we are not',
    p: 'We are not a bank, a registered dealer or adviser, or a tax preparer, and nothing here is personal advice: the calculators apply published tax rules to the figures you enter. Use the results to understand your options, then confirm with your Notice of Assessment (the summary the CRA sends after you file), your tax software or a professional.',
  },
  contact: {
    h: 'Contact',
    p: (x: X) => `Found a number that looks off, or have a suggestion? Email ${mail(x)}. For questions about a Wealthsimple account or bonus, contact Wealthsimple directly.`,
  },
};

export type Copy = typeof en;
