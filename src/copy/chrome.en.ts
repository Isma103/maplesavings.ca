// The words of the parts every page shares: the header, the footer, the top of a page, the questions
// block, the closing band, the next-step card and the 404 page. Each component picks this file or
// ./chrome.fr.ts by the page's language (`pickLang(langOf(Astro.url.pathname), en, fr)`).
// Figures (the tax years, the referral's days and dates) come in as arguments.

export const en = {
  base: {
    skip: 'Skip to content',
    /** The Organization's description in the structured data. */
    org: 'Free Canadian tax calculators and plain-language guides, checked against official sources.',
    /** The share image's alt text (SHARE_IMAGE in src/lib/site.ts: the home page's example plan, drawn by scripts/og-image.mjs). */
    ogAlt: 'MapleSavings: a one-sentence savings plan and the tax it can save',
    /** Shown at the top of a calculator whose words could not be fetched (src/scripts/lazy-words.ts). English pages
     *  never fetch words, so only the French one is rendered (in a <template>, src/layouts/Base.astro). */
    loadFailed: 'The calculator could not load. Reload the page to use it.',
    /** Above a table wider than the screen, while it is (src/scripts/tables.ts). Its first column stays put. */
    tableHint: 'Slide sideways to see every column',
  },
  header: {
    home: 'MapleSavings home',
    nav: 'Main',
    calculators: 'Calculators',
    groups: ['Plan and accounts', 'Pay, tax and growth'] as [string, string],
    provinces: 'By province and territory',
    cta: 'Build my plan',
    learn: 'Learn',
    about: 'About',
    /** The language switch: the other language's short code, and its name for screen readers. */
    switchTo: { code: 'FR', name: 'Français' },
  },
  footer: {
    about: (year: number) => `Free, independent tax calculators for Canadians. ${year} official tax data. Nothing you type leaves your device.`,
    contact: 'Questions?',
    calculators: 'Calculators',
    /** The provinces column: its name for screen readers, and its title. */
    provinces: 'Provinces and territories',
    provincesTitle: 'Provinces & territories',
    company: 'Company',
    /** The guides column: the RRSP and FHSA season's guides first, the least-linked ones included (TS-08).
     *  `year`: the tax year of the brackets guide it links (src/components/Footer.astro). */
    guidesTitle: 'Guides',
    guides: (year: number) => [
      { to: '/blog/rrsp-deadline/', label: 'RRSP deadline' },
      { to: '/blog/tax-filing-deadline/', label: 'Tax filing deadline' },
      { to: '/blog/rrsp-tax-refund/', label: 'How much tax an RRSP gets you back' },
      { to: '/blog/fhsa-deadline/', label: 'FHSA deadline' },
      { to: '/blog/rrsp-vs-fhsa/', label: 'RRSP or FHSA first' },
      { to: '/blog/rrsp-tfsa-fhsa-limits/', label: 'RRSP, TFSA and FHSA limits' },
      // The address follows the year, so a year with no guide yet fails the build's link check instead of mislabelling it
      { to: `/blog/tax-brackets-canada-${year}/`, label: `Tax brackets ${year}` },
      { to: '/blog/how-to-reduce-taxes-canada/', label: 'How to pay less tax' },
    ],
    links: { guides: 'All guides', method: 'How we calculate', about: 'About', disclosure: 'Referral disclosure', privacy: 'Privacy', terms: 'Terms' },
    howReferral: 'How the referral works',
    legal: (from: number, to: number) => `Estimates only, not tax, legal or investment advice. Not a registered dealer or adviser. Opinions are ours, not Wealthsimple’s. Tax data: CRA, Revenu Québec and provincial law, ${from}–${to}. © 2026 MapleSavings.`,
  },
  masthead: { crumbs: 'Breadcrumb' },
  faq: { title: 'Questions people ask', more: 'Keep going' },
  article: {
    home: 'Home',
    guides: 'Guides',
    guide: 'Guide',
    callout: { title: 'Which account first?', body: 'Answer a few questions, get a plan.', label: 'Build my plan' },
    /** Under the headline. `date` is already written out ("December 8, 2026"). */
    updated: (date: string) => `Updated ${date}.`,
    /** A guide's line goes on: "Figures checked against official sources." (the link goes to /methodology/). */
    checked: { before: 'Figures checked against ', link: 'official sources', after: '.' },
  },
  cta: {
    title: 'The next step: an account',
    button: 'Open a Wealthsimple account',
    /** Under the closing band's button, to the home page's plan. */
    which: 'Not sure which one? Build my plan',
    /** Read by screen readers inside every referral button (they open Wealthsimple in a new tab). */
    newTab: ' (opens in a new tab)',
  },
  referralTerms: {
    disclosure: 'Full referral disclosure',
    how: 'How the bonus works',
    /** The conditions (site.en.ts, `conditions`) by their place in that list, one row each, the catch first. */
    groups: [['The catch', [5]], ['Who', [0]], ['Deposit', [2]], ['Timing', [1]], ['Amount', [3]], ['Claim it', [4]], ['Tax', [6]]] as [string, number[]][],
    /** `date`: the day the terms were checked, in words. A link to the terms follows. */
    checked: (date: string) => `Terms checked ${date}. They can change:`,
    readTerms: 'read Wealthsimple’s terms',
  },
  /** The app sign-up line: the words before the code, and after it. */
  referralCode: {
    before: 'Signing up in the app? Enter our code, ',
    after: (days: number) => ` (gift icon, Invite friends, Enter referral code), before your first deposit or within ${days} days after it.`,
  },
  wsQuestions: { summary: 'Questions about Wealthsimple', which: { q: 'Which account do I get?', a: 'The one you choose on Wealthsimple’s sign-up page, which opens in a new tab. Have your Social Insurance Number ready.' } },
  notFound: {
    title: 'Page not found',
    description: 'This page doesn\'t exist. Try one of our tax calculators.',
    h1: 'That page isn’t here.',
    lede: 'It may have moved. Try one of these:',
  },
};

export type Copy = typeof en;
