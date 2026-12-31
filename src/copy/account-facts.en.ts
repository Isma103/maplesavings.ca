// Each account in three short rows, "Money in", "Money out" and "Limit": the home page's cards
// (factsHtml in src/lib/plan-view.ts). Figures come in as arguments, already written. French twin: ./account-facts.fr.ts.
export interface FactArgs { year: number; fhsaAnnual: string; fhsaLifetime: string; rate: string; rrspMax: string; tfsa: string; tfsaYear: number }
export interface Facts { in: string; out: string; room: string }
export interface FactsCopy { labels: Facts; of: (a: FactArgs) => Record<'fhsa' | 'rrsp' | 'tfsa', Facts> }

export const FACTS: FactsCopy = {
  labels: { in: 'Money in', out: 'Money out', room: 'Limit' },
  of: (a) => ({
    fhsa: { in: 'Can lower your tax', out: 'Tax-free for a first home that qualifies', room: `${a.fhsaAnnual} a year, ${a.fhsaLifetime} in all` },
    rrsp: { in: 'Can lower your tax', out: 'Taxed as income', room: `${a.rate} of last year’s earned income, up to ${a.rrspMax} for ${a.year}` },
    tfsa: { in: 'Doesn’t lower your tax', out: 'Any time, generally tax-free', room: `${a.tfsa} for ${a.tfsaYear}, plus unused room` },
  }),
};
