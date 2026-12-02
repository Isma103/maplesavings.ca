# MapleSavings

Free Canadian savings and tax calculators for people who are new to investing: a one-sentence savings plan (FHSA, RRSP or TFSA first), RRSP, FHSA and TFSA calculators, take-home pay, tax refund, capital gains and investment growth, for all 13 provinces and territories. Live at https://maplesavings.ca.

## Stack

- [Astro](https://astro.build) static site (`npm run build` → `dist/`), deployed by Vercel on every push to `main`, behind Cloudflare.
- TypeScript; small vanilla scripts for interactivity; no UI framework and no animation library (CSS transitions and the browser's View Transition API).
- Self-hosted fonts: Bricolage Grotesque (headings, figures) and Inter (text).
- Design system "Maple Hills": tokens and components in `src/styles/global.css`; cream paper, a peach sky with hills, dark result panels, one accent colour per account.
- The home page plan is one pure function, `planView()` in `src/lib/plan-view.ts`, rendered at build time and in the browser.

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
npm test         # vitest: hand-calculated tax scenarios and the plan view
npm run verify   # typecheck, tests, build and the dist checks (the release gate)
npm run e2e      # Playwright journeys and accessibility checks (Chromium, plus WebKit for the phone journeys; `npx playwright install chromium webkit` once)
npm run build    # static build into dist/
```

## Referral

The Wealthsimple referral link and its disclosed terms are in `src/lib/site.ts` (`REFERRAL`). Every referral link uses `rel="sponsored noopener noreferrer"`.

## History

The pre-2.0 static HTML site is preserved at the git tag `v1-final-2026-12-01` and the `v1-archive` branch.
