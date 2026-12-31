// Each account in three short rows, "Money in", "Money out" and "Limit": the home page's cards
// (factsHtml in src/lib/plan-view.ts). Figures come in as arguments, already written. French twin: ./account-facts.fr.ts.
export interface FactArgs { year: number; fhsaAnnual: string; fhsaLifetime: string; rate: string; rrspMax: string; tfsa: string; tfsaYear: number }
export interface Facts { in: string; out: string; room: string; due: string }
export interface FactsCopy { labels: Facts; of: (a: FactArgs) => Record<'fhsa' | 'rrsp' | 'tfsa', Facts> }

export const FACTS: FactsCopy = {
  labels: { in: 'Money in', out: 'Money out', room: 'Limit', due: 'Deadline' },
  of: (a) => ({
    fhsa: { in: 'Can lower your tax', out: 'Tax-free for a first home, if the withdrawal qualifies', room: `${a.fhsaAnnual} a year, ${a.fhsaLifetime} total`, due: 'December 31, to count for that year' },
    rrsp: { in: 'Can lower your tax', out: 'Taxed as income', room: `${a.rate} of what you earned last year, up to ${a.rrspMax}, plus unused room`, due: '60 days after the year ends' },
    tfsa: { in: 'Doesn’t lower your tax', out: 'Any time, generally tax-free', room: `${a.tfsa} for ${a.tfsaYear}, plus unused room`, due: 'None' },
  }),
};
