// The three accounts, each in two or three short sentences: what it is, what money put in does to your tax, and what
// happens when the money comes out. (One sentence each until 2026-12-15: 29 to 43 words in English and up to 53 in French,
// the longest sentence on most pages.) A page says them the first time the account appears in its own text, because a reader can land on any page and may never have heard of an RRSP, a TFSA or an FHSA (the
// owner's brief of 2026-12-14). One wording for the whole site, so every page explains an account the same way.
// The French twin is ./accounts.fr.ts. The JSON guides (src/content/pages) type the same sentences into their HTML.
//
// What each sentence may claim, and why it is worded this way:
// - RRSP: contributions are deducted up to the deduction limit; withdrawals are income (CRA, "RRSPs and related plans").
// - FHSA: contributions are deducted up to the participation room; only a *qualifying* withdrawal is tax-free, hence
//   "when the CRA's conditions are met" (CRA, "Withdrawals and transfers out of your FHSAs").
// - TFSA: no deduction; income earned inside is "generally" tax-free (foreign withholding tax and a TFSA that carries on
//   a business are the exceptions), and withdrawals are not taxed (CRA, "Tax-Free Savings Account").
// RRSP_IS and FHSA_IS are the first sentence alone, and RRSP_TAX and FHSA_TAX the other two: the RRSP and FHSA
// calculators say the first in their intro and the rest under the account’s own field, so the first field stays on a
// phone’s first screen. RRSP and FHSA are always the two parts joined by a space (tests/first-mention.test.ts).
// Each sentence is its own constant: a copy file that only needs one imports that one, and a browser script that
// imports a copy file for other words does not carry these along (a read such as ACCOUNTS.rrsp at the top of a
// module is something the bundler cannot prove harmless, so it keeps the whole module: the planner's script grew
// by the French plan that way, 2026-12-14).
export const RRSP_IS = 'An RRSP (Registered Retirement Savings Plan) is a retirement savings account.';
export const RRSP_TAX = 'Money you put in, up to your limit, lowers the income you pay tax on. The money is taxed when you take it out.';
export const RRSP = 'An RRSP (Registered Retirement Savings Plan) is a retirement savings account. Money you put in, up to your limit, lowers the income you pay tax on. The money is taxed when you take it out.';
export const FHSA_IS = 'An FHSA (First Home Savings Account) is a savings account for a first home.';
export const FHSA_TAX = 'Money you put in, up to your limit, lowers the income you pay tax on. The money comes out tax-free for a first home when the CRA’s conditions are met.';
export const FHSA = 'An FHSA (First Home Savings Account) is a savings account for a first home. Money you put in, up to your limit, lowers the income you pay tax on. The money comes out tax-free for a first home when the CRA’s conditions are met.';
// A TFSA has no deduction: its first sentence already says what it does to your tax (said alone, "A TFSA is a
// savings account." told the reader nothing; French review of 2026-12-15). The TFSA calculator's intro says it alone.
export const TFSA_IS = 'A TFSA (Tax-Free Savings Account) is a savings account whose earnings are generally not taxed in Canada.';
export const TFSA_OUT = 'You can take your money out at any time.';
export const TFSA = 'A TFSA (Tax-Free Savings Account) is a savings account whose earnings are generally not taxed in Canada. You can take your money out at any time.';
/** For a first mention in passing, inside another sentence. Kept to what the account is, so the sentence around it
 *  stays short: the RRSP and FHSA forms said "… that lowers the income you pay tax on" until 2026-12-15, which put
 *  12 more words, twice, into sentences that were about something else. */
export const RRSP_GLOSS = 'an RRSP (a retirement savings account)';
export const FHSA_GLOSS = 'an FHSA (a savings account for a first home)';
export const TFSA_GLOSS = 'a TFSA (a savings account whose earnings are generally not taxed in Canada)';
/** The two accounts that give a deduction, in two short sentences: for a field or a note that names both at once. */
export const PAIR = 'An RRSP is a retirement savings account and an FHSA is a savings account for a first home. Money you put into either one, up to your limit, lowers the income you pay tax on.';
/** The three accounts by their full names: for a sentence that only names them ("You can open … there"). */
export const NAMED = 'an RRSP (Registered Retirement Savings Plan), an FHSA (First Home Savings Account) or a TFSA (Tax-Free Savings Account)';

export const en = { rrsp: RRSP, fhsa: FHSA, tfsa: TFSA, is: { rrsp: RRSP_IS, fhsa: FHSA_IS }, tax: { rrsp: RRSP_TAX, fhsa: FHSA_TAX }, gloss: { rrsp: RRSP_GLOSS, fhsa: FHSA_GLOSS, tfsa: TFSA_GLOSS }, pair: PAIR, named: NAMED };

export type Copy = typeof en;
