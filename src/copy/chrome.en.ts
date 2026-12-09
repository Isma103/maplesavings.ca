// The words of the parts every page shares: the header, the footer, the top of a page, the questions
// block, the closing band, the next-step card and the 404 page. Each component picks this file or
// ./chrome.fr.ts by the page's language (`pickLang(langOf(Astro.url.pathname), en, fr)`).
// Figures (the tax years, the referral's days and dates) come in as arguments.

export const en = {
  base: { skip: 'Skip to content' },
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
    about: (year: number) => `Independent tax calculators for Canadians. Built on CRA and Revenu Québec data for the ${year} tax year, run entirely in your browser.`,
    contact: 'Questions or a number that looks off?',
    calculators: 'Calculators',
    /** The provinces column: its name for screen readers, and its title. */
    provinces: 'Provinces and territories',
    provincesTitle: 'Provinces & territories',
    company: 'Company',
    links: { guides: 'Guides', method: 'How we calculate', about: 'About', disclosure: 'Referral disclosure', privacy: 'Privacy', terms: 'Terms' },
    howReferral: 'How the referral works',
    legal: (from: number, to: number) => `Estimates and general information only, not tax, legal or investment advice. MapleSavings is not a registered dealer or adviser, and its opinions are its own, not Wealthsimple’s. Tax data: CRA and Revenu Québec, ${from}–${to} tax years. © 2026 MapleSavings.`,
  },
  masthead: { crumbs: 'Breadcrumb' },
  faq: { title: 'Questions people ask', more: 'Keep going' },
  article: {
    home: 'Home',
    guides: 'Guides',
    guide: 'Guide',
    callout: { title: 'See what this means for you', body: 'One sentence about you, and the plan that follows: which account to use first and what it does to your tax.', label: 'Make my plan' },
    /** Under the headline. `date` is already written out ("December 8, 2026"). */
    updated: (date: string, guide: boolean) => `Updated ${date}${guide ? '. Figures from the CRA and Revenu Québec.' : '.'}`,
  },
  cta: {
    title: 'Ready to put the deduction to work?',
    body: 'Open an RRSP or FHSA online in a few minutes, and what you put in can come off your taxable income. A TFSA gives no deduction, but what it earns is generally not taxed in Canada, even when you take it out.',
    button: 'Open a Wealthsimple account',
    checked: (date: string) => `Terms checked ${date}.`,
    disclosure: 'Full disclosure',
  },
  nextStep: { sameRules: 'Any bank or investing app that offers these accounts follows the same tax rules.', howReferral: 'How the referral works' },
  /** The app sign-up line: the words before the code, and after it. */
  referralCode: {
    before: 'Signing up in the Wealthsimple app instead? Use our referral code, ',
    after: (days: number) => ` (gift icon, Invite friends, Enter referral code), before your first deposit or within ${days} days after it.`,
  },
  wsQuestions: { summary: 'Questions about Wealthsimple', which: { q: 'Which account do I get?', a: 'The link opens Wealthsimple’s sign-up page, and you choose the account there.' } },
  notFound: {
    title: 'Page not found',
    description: 'This page doesn\'t exist. Try one of our tax calculators.',
    h1: 'That page isn’t here.',
    lede: 'It may have moved. These are:',
  },
};

export type Copy = typeof en;
