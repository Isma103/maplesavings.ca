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
// Each sentence is its own constant: a copy file that only needs one imports that one, and a browser script that
// imports a copy file for other words does not carry these along (a read such as ACCOUNTS.rrsp at the top of a
// module is something the bundler cannot prove harmless, so it keeps the whole module: the planner's script grew
// by the French plan that way, 2026-12-14).
export const RRSP = 'An RRSP (Registered Retirement Savings Plan) is a retirement savings account: money you put in, up to your limit, lowers the income you pay tax on, and it is taxed when you take it out.';
export const FHSA = 'An FHSA (First Home Savings Account) is a savings account for a first home: money you put in, up to your limit, lowers the income you pay tax on, and it comes out tax-free for that home when the CRA’s conditions are met.';
export const TFSA = 'A TFSA (Tax-Free Savings Account) is a savings account where what your money earns is generally not taxed in Canada, and you can take it out at any time.';
/** For a first mention in passing, inside another sentence: "an RRSP (a retirement savings account that…)". */
export const RRSP_GLOSS = 'an RRSP (a retirement savings account that lowers the income you pay tax on)';
export const FHSA_GLOSS = 'an FHSA (a savings account for a first home that lowers the income you pay tax on)';
export const TFSA_GLOSS = 'a TFSA (a savings account whose earnings are generally not taxed in Canada)';

export const en = { rrsp: RRSP, fhsa: FHSA, tfsa: TFSA, gloss: { rrsp: RRSP_GLOSS, fhsa: FHSA_GLOSS, tfsa: TFSA_GLOSS } };

export type Copy = typeof en;
