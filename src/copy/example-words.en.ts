// Small pieces the calculators' example sentences need in English (TS-01, 2026-12-09): the article before an
// amount and a province named in a sentence. French has its own (src/copy/calc-province.fr.ts, PROVINCE_IN).
import type { Province } from '../lib/tax/engine';

/** "a" or "an" before an amount said in dollars: "an $80,000 salary", "a $60,000 salary", "an $8,000 deposit".
 *  An amount is said by its first group of digits: "eight", "eighty", "eight hundred", "eleven" and "eighteen"
 *  begin with a vowel sound. */
export function aOrAn(amount: number): 'a' | 'an' {
  const n = Math.round(Math.abs(amount));
  const lead = Number(String(n).slice(0, ((String(n).length - 1) % 3) + 1));
  return String(lead).startsWith('8') || lead === 11 || lead === 18 ? 'an' : 'a';
}

/** "in Ontario", "in the Northwest Territories", "in the Yukon". */
export const inProvince = (code: Province, name: string) => `in ${code === 'NT' || code === 'YT' ? 'the ' : ''}${name}`;

/** What an account calculator's answer sentence under its headline names (TS-01): the example salary, the deposit
 *  (as numbers for "a" or "an", and written out), the income tax it saves, the province and the tax year. */
export interface DepositAnswer { amount: number; income: string; depositAmount: number; deposit: string; saved: string; code: Province; name: string; year: number }

/** A province page's answer sentence: the example salary, its income tax, the rate on the next dollar, the year. */
export interface TaxAnswer { amount: number; income: string; tax: string; marginal: string; year: number }
