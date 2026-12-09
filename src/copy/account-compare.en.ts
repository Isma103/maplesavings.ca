// The words of src/components/AccountCompare.astro: the RRSP, FHSA and TFSA table on the home page.
// Figures and dates come in as arguments, already written in the page's language. French twin: ./account-compare.fr.ts.

/** The figures a row can quote. */
export interface CompareArgs {
  year: number; prevYear: number; rate: string; rrspMax: string; fhsaAnnual: string; fhsaLifetime: string;
  tfsa: string; carry: string; rrspDeadline: string; fhsaDeadline: string;
}

export const en = {
  region: 'Scrollable table',
  caption: (year: number) => `RRSP, FHSA and TFSA compared for ${year}`,
  feature: 'Feature',
  /** Column heads, in the table's order: RRSP, FHSA, TFSA. */
  heads: ['RRSP', 'FHSA', 'TFSA'],
  /** Each row: its label, then the RRSP, FHSA and TFSA cells. */
  rows: (a: CompareArgs): [string, string, string, string][] => [
    ['Contribution lowers your taxable income', 'Yes', 'Yes', 'No'],
    [`${a.year} limit`, `${a.rate} of ${a.prevYear} earned income, up to ${a.rrspMax}`, `${a.fhsaAnnual} a year, ${a.fhsaLifetime} lifetime`, `${a.tfsa} plus unused room`],
    ['Unused room carries forward', 'Yes, indefinitely', `Up to ${a.carry}`, 'Yes, indefinitely'],
    ['Withdrawals are taxed', 'Yes, as income', 'No, for a qualifying first home', 'No'],
    [`Deadline to count for ${a.year}`, a.rrspDeadline, a.fhsaDeadline, 'No deadline'],
    ['Best for', 'Higher earners saving for retirement', 'First-time buyers, before anything else', 'Flexible savings, lower brackets'],
  ],
};

export type Copy = typeof en;
