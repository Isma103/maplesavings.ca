// The three accounts, each in one plain sentence. A page says the sentence the first time the account appears in its
// own text, because a reader can land on any page and may never have heard of an RRSP, a TFSA or an FHSA (the
// owner's brief of 2026-12-14). One wording for the whole site, so every page explains an account the same way.
// The French twin is ./accounts.fr.ts. The JSON guides (src/content/pages) type the same sentences into their HTML.
//
// What each sentence may claim, and why it is worded this way:
// - RRSP: contributions are deducted up to the deduction limit; withdrawals are income (CRA, "RRSPs and related plans").
// - FHSA: contributions are deducted up to the participation room; only a *qualifying* withdrawal is tax-free, hence
//   "when the CRA's conditions are met" (CRA, "Withdrawals and transfers out of your FHSAs").
// - TFSA: no deduction; income earned inside is "generally" tax-free (foreign withholding tax and a TFSA that carries on
//   a business are the exceptions), and withdrawals are not taxed (CRA, "Tax-Free Savings Account").
export const en = {
  rrsp: 'An RRSP (Registered Retirement Savings Plan) is a retirement savings account: money you put in lowers the income you pay tax on, and it is taxed when you take it out.',
  fhsa: 'An FHSA (First Home Savings Account) is a savings account for a first home: money you put in lowers the income you pay tax on, and it comes out tax-free for that home when the CRA’s conditions are met.',
  tfsa: 'A TFSA (Tax-Free Savings Account) is a savings account where what your money earns is generally not taxed in Canada, and you can take it out at any time.',
  /** For a first mention in passing, inside another sentence: "an RRSP (a retirement savings account that…)". */
  gloss: {
    rrsp: 'an RRSP (a retirement savings account that lowers the income you pay tax on)',
    fhsa: 'an FHSA (a savings account for a first home that lowers the income you pay tax on)',
    tfsa: 'a TFSA (a savings account whose earnings are generally not taxed in Canada)',
  },
};

export type Copy = typeof en;
