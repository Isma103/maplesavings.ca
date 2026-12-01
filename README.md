# MapleSavings

Free Canadian tax calculators: RRSP and FHSA tax savings, take-home pay, tax refund, capital gains and investment growth, for all 13 provinces and territories. Live at https://maplesavings.ca.

## Stack

- [Astro](https://astro.build) static site (`npm run build` → `dist/`), deployed by Vercel on every push to `main`, behind Cloudflare.
- TypeScript; small vanilla scripts for interactivity; [Motion](https://motion.dev) for number animation.
- Self-hosted fonts: Manrope (interface) and Fraunces (headlines, money).
- Design tokens and components: `src/styles/global.css`.

## Tax engine

Everything that calculates tax lives in `src/lib/tax/`:

- `brackets.ts`: federal, provincial and territorial brackets and basic personal amounts, 2024 to 2026.
- `params.ts`: CPP/QPP, EI, QPIP, federal BPA phase-out, Canada employment amount, Ontario surtax/reduction, LIFT, BC reduction, Quebec deduction for workers, RRSP/TFSA/FHSA limits, deadlines. Sources are listed at the top of the file.
- `engine.ts`: `calculateTax`, `deductionSavings`, `marginalRate`, `combinedBrackets`.
- `refund.ts`: fuller return for the refund estimator (self-employment CPP, dividends, credits).
- `../invest.ts`: compound growth and goal solving.

When rates change each year: update `brackets.ts` and `params.ts` from CRA and Revenu Québec, update the expected values in `tests/`, then run the tests.

## Commands

```bash
npm install
npm run dev      # local dev server
npm test         # vitest: hand-calculated tax scenarios
npm run build    # static build into dist/
```

## Referral

The Wealthsimple referral link and its disclosed terms are in `src/lib/site.ts` (`REFERRAL`). Every referral link uses `rel="sponsored noopener noreferrer"`.

## History

The pre-2.0 static HTML site is preserved at the git tag `v1-final-2026-12-01` and the `v1-archive` branch.
