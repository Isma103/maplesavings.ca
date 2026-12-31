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
    about: (year: number) => `Independent tax calculators for Canadians. Built on official federal, Quebec and provincial tax data for the ${year} tax year, run entirely in your browser.`,
    contact: 'Questions or a number that looks off?',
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
    legal: (from: number, to: number) => `Estimates and general information only, not tax, legal or investment advice. MapleSavings is not a registered dealer or adviser, and its opinions are its own, not Wealthsimple’s. Tax data: CRA, Revenu Québec and provincial law, ${from}–${to} tax years. © 2026 MapleSavings.`,
  },
  masthead: { crumbs: 'Breadcrumb' },
  faq: { title: 'Questions people ask', more: 'Keep going' },
  article: {
    home: 'Home',
    guides: 'Guides',
    guide: 'Guide',
    callout: { title: 'See what this means for you', body: 'One sentence about you, and the plan that follows: which account it starts with and what that does to your tax.', label: 'Build my plan' },
    /** Under the headline. `date` is already written out ("December 8, 2026"). */
    updated: (date: string) => `Updated ${date}.`,
    /** A guide's line goes on: "Figures checked against official sources." (the link goes to /methodology/). */
    checked: { before: 'Figures checked against ', link: 'official sources', after: '.' },
  },
  cta: {
    title: 'Where these accounts are opened',
    body: 'A bank or an investing app opens these accounts, often online in a few minutes. An RRSP is for retirement and an FHSA is for a first home: what you put in either one can come off your taxable income. A TFSA is for anything: it gives no deduction, but what it earns is generally not taxed in Canada, even when you take it out.',
    button: 'Open a Wealthsimple account',
    /** Read by screen readers inside every referral button (they open Wealthsimple in a new tab). */
    newTab: ' (opens in a new tab)',
  },
  nextStep: { sameRules: 'Any bank or investing app that offers these accounts follows the same tax rules.' },
  referralTerms: {
    disclosure: 'Full disclosure',
    how: 'How the bonus works',
    /** The conditions (site.en.ts, `conditions`) by their place in that list, under three headings. */
    groups: [['To get it and keep it', [0, 1, 2, 4, 5]], ['What you get', [3, 8]], ['Fees and tax', [6, 7, 9]]] as [string, number[]][],
    /** `date`: the day the terms were checked, in words. A link to the terms follows. */
    checked: (date: string) => `Checked against Wealthsimple’s published terms on ${date}. They can change:`,
    readTerms: 'read Wealthsimple’s terms',
  },
  /** The app sign-up line: the words before the code, and after it. */
  referralCode: {
    before: 'Using the Wealthsimple app instead of our link? Enter our referral code, ',
    after: (days: number) => ` (gift icon, Invite friends, Enter referral code), before your first deposit or within ${days} days after it.`,
  },
  wsQuestions: { summary: 'Questions about Wealthsimple', which: { q: 'Which account do I get?', a: 'Wealthsimple’s sign-up page opens in a new tab, so this page stays open with your numbers, and you choose the account there. An account with a tax advantage (a “registered” account) needs your Social Insurance Number.' } },
  notFound: {
    title: 'Page not found',
    description: 'This page doesn\'t exist. Try one of our tax calculators.',
    h1: 'That page isn’t here.',
    lede: 'It may have moved. Try one of these:',
  },
};

export type Copy = typeof en;
