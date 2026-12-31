// Numbers and dates the way each language writes them. English Canada: "$60,000", "5.5%",
// "March 1, 2027". French Canada (Office québécois de la langue française): "60 000 $", "5,5 %",
// "1er mars 2027", with a non-breaking space before "$" and "%" and between groups of three digits.
// Pure, so the build, the browser scripts and the tests share it.
//
// English output is exactly what the site printed before it had a French side (src/scripts/format.ts
// until 2026-12-08: Intl 'en-CA' for money and digit groups, "5.00%" with two decimals, "$2.0k" on chart
// axes); tests/format-parity.test.ts holds it to that, value by value.
import type { Lang } from './index';

const NBSP = ' ';
const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
};
const MONTHS_SHORT: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
};

/** Whole number grouped by threes with a non-breaking space (French): 60 000. */
function groupedFr(n: number): string {
  const s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return n < 0 && Math.round(n) !== 0 ? `-${s}` : s;
}

/** A number with a fixed count of decimals, a trailing ".0" dropped ("5.0" → "5", "5.00" stays), in the language's decimal mark. */
function decimal(n: number, digits: number, lang: Lang): string {
  const f = 10 ** digits;
  const s = (Math.round(n * f + 1e-6) / f).toFixed(digits).replace(/\.0$/, '');
  return lang === 'fr' ? s.replace('.', ',') : s;
}

// Both kept: toLocaleString looks its formatter up again for every figure, and a page prints hundreds
let enMoney: Intl.NumberFormat | undefined;
let enNumber: Intl.NumberFormat | undefined;

export interface Formatter {
  lang: Lang;
  /** Whole dollars: "$60,000" / "60 000 $". Negative: "-$500" / "-500 $". */
  money(n: number): string;
  /** Dollars and cents: "$1,234.56" / "1 234,56 $". */
  cents(n: number): string;
  /** A share (0.055) as a percentage: "5.5%" / "5,5 %". */
  pct(n: number, digits?: number): string;
  /** A percentage already in points (5.5): "5.5%" / "5,5 %". */
  points(n: number, digits?: number): string;
  /** Short money for chart axes: "$1.5k" / "1,5 k$" (under 1,000: "$800" / "800 $"). */
  k(n: number): string;
  /** Digits for a money field: "60,000" / "60 000" ('' for 0). */
  digits(n: number): string;
  /** A plain whole number: "1,234" / "1 234". */
  num(n: number): string;
  /** "2026-12-08" → "December 8, 2026" / "8 décembre 2026" ("1er mars 2027"). */
  longDate(iso: string): string;
  /** "2026-12-31" → "December 31" / "31 décembre" ("1er mars"). */
  monthDay(iso: string): string;
  /** "2026-12-31" → "Dec 31" / "31 déc.". */
  shortDay(iso: string): string;
  /** Name of a month, 1 to 12: "March" / "mars". */
  month(m: number): string;
}

const dayFr = (d: number) => (d === 1 ? '1er' : String(d));

export function formatter(lang: Lang): Formatter {
  const fr = lang === 'fr';
  const grouped = (n: number) => (fr ? groupedFr(n) : (enNumber ??= new Intl.NumberFormat('en-CA')).format(Math.round(n)));
  const money = (n: number) => {
    const r = Math.round(n);
    if (!fr) return (enMoney ??= new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })).format(r).replace('CA', '');
    return `${r < 0 ? '-' : ''}${groupedFr(Math.abs(r))}${NBSP}$`;
  };
  const points = (n: number, digits = 1) => `${decimal(n, digits, lang)}${fr ? NBSP : ''}%`;
  const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number];
  return {
    lang,
    money,
    cents: (n) => {
      const abs = Math.abs(n);
      const whole = Math.floor(abs + 0.005);
      const c = String(Math.round((abs - whole) * 100 + 100)).slice(-2);
      const sign = n < -0.004 ? '-' : '';
      return fr ? `${sign}${groupedFr(whole)},${c}${NBSP}$` : `${sign}$${grouped(whole)}.${c}`;
    },
    pct: (n, digits = 1) => points(n * 100, digits),
    points,
    k: (n) => {
      // `!(n >= 1000)`, not `n < 1000`: the same branch as the English code it replaced, NaN included
      if (!(n >= 1000)) return fr ? `${Math.round(n)}${NBSP}$` : `$${Math.round(n)}`;
      const v = (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1);
      return fr ? `${v.replace('.', ',')}${NBSP}k$` : `$${v}k`;
    },
    digits: (n) => (n ? grouped(n) : ''),
    num: (n) => grouped(n),
    longDate: (iso) => {
      const [y, m, d] = parts(iso);
      return fr ? `${dayFr(d)} ${MONTHS.fr[m - 1]} ${y}` : `${MONTHS.en[m - 1]} ${d}, ${y}`;
    },
    monthDay: (iso) => {
      const [, m, d] = parts(iso);
      return fr ? `${dayFr(d)} ${MONTHS.fr[m - 1]}` : `${MONTHS.en[m - 1]} ${d}`;
    },
    shortDay: (iso) => {
      const [, m, d] = parts(iso);
      return fr ? `${dayFr(d)} ${MONTHS_SHORT.fr[m - 1]}` : `${MONTHS_SHORT.en[m - 1]} ${d}`;
    },
    month: (m) => MONTHS[lang][m - 1],
  };
}

/** No calculator has a use for more than a billion dollars; beyond it figures stop fitting the page. */
export const MONEY_CEILING = 1_000_000_000;

const K_EN = /^\s*[-−(]?\s*\$?\s*(\d+(?:[.,]\d+)?)\s*k\s*\)?\s*$/i;
const K_FR = /^\s*[-−(]?\s*\$?\s*(\d+(?:[.,]\d+)?)\s*k\s*\$?\s*\)?\s*$/i;

/**
 * Reads a typed amount in either language's habits. "60k" and "62.5k" (or "62,5k") are thousands.
 * English (unchanged since before the French side): every character but digits and the point is dropped.
 * French: spaces group digits ("60 000"), a comma is the decimal mark ("1 234,56"), but a comma
 * followed by exactly three digits is read as grouping ("60,000" is 60 000, the way many people in
 * Quebec type it), a point is still accepted as a decimal mark, and "62,5 k$" is read too. Points that group
 * digits the European way are read as grouping: "1.234,56" is 1 234,56 and "1.234.567" is 1 234 567. So is a
 * single point followed by exactly three digits and nothing else ("60.000" is 60 000: nobody types a salary to
 * the tenth of a cent), while "1.5" and "12.50" keep the point as a decimal mark. A leading zero ("0.500") is a decimal.
 * A sign or brackets are ignored here: a field that means something by them (a capital loss) reads them itself.
 */
export function parseMoney(s: string, lang: Lang = 'en'): number {
  const str = String(s);
  const k = (lang === 'fr' ? K_FR : K_EN).exec(str);
  let n: number;
  if (k) n = Math.round(Number(k[1].replace(',', '.')) * 1000);
  else if (lang === 'fr') {
    let t = str.replace(/[\s  ]/g, '');
    if (/^[^\d]*[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?[^\d]*$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else t = /^[^,]*,\d{3}(?:,\d{3})*(?:\.\d+)?[^\d]*$/.test(t) ? t.replace(/,/g, '') : t.replace(/,/g, '.');
    n = Number(t.replace(/[^0-9.]/g, ''));
  } else n = Number(str.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.min(n, MONEY_CEILING) : 0;
}
