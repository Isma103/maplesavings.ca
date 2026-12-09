---
name: tax-year-update
description: Add or correct a tax year's parameters in the MapleSavings engine (brackets, basic personal amounts, CPP/QPP/EI/QPIP, RRSP/TFSA/FHSA limits, credits, deadlines) from official sources, with tests and independent verification. Use for the annual January update, mid-year budget changes, or any reported tax-number error.
---

# Tax year update

Accuracy is the site's first priority. No value enters the engine without an official source and date.

## When
- Nov–Dec: CRA publishes next-year indexation, CPP (YMPE/YAMPE), EI rates, RRSP/TFSA limits, and the January T4127 payroll formulas. Add the new year once the values are published; switch the default year when the year starts (take-home pay uses the new year from January 1; refund estimates keep the previous tax year until filing season ends).
- Provincial or federal budgets (spring, sometimes fall) and any change announced mid-year.
- Any bug report about a number.

## Steps
1. **Collect sources** into `docs/TAX-SOURCES.md` (value, official URL, date checked):
   - CRA "Tax rates and income brackets for individuals" (federal plus every province/territory), T4127 (BPA, surtaxes, reductions, Ontario health premium, provincial indexation), TD1 forms (2026 values: td1-26e.pdf, td1on-26e.pdf, and so on), canada.ca CPP/CPP2/EI pages, "MP, DB, RRSP, DPSP, ALDA, TFSA limits", FHSA pages.
   - Quebec: Revenu Québec (brackets, basic amount, QPP, QPIP, deduction for workers). Automated fetches get a 403: use the owner's `claude --chrome` session (ListAgents → SendMessage with a precise, read-only request) or ask the owner.
2. **Edit data**: `src/lib/tax/brackets.ts` (add the year key for federal + 13 jurisdictions) and `src/lib/tax/params.ts` (`YEARS`, `Year`, `PARAMS[year]`, `CURRENT_YEAR` when switching). Update the sources header with the check date, and move `RATES_CHECKED` (the date shown under every tax result) to the day the rates were checked. **`DEADLINES` does not move with `CURRENT_YEAR`:** `DEADLINES.taxYear` and its dates move only once the CRA has published the next RRSP deadline, so the RRSP deadline and refund guides keep speaking about the year being filed until March 1 (DECISIONS and PROGRESS v13; `tests/engine-session2.test.ts` checks every date belongs to it). When it moves, `TFSA_LIMITS[taxYear + 1]` and the next RRSP limit must exist or the guides' build throws; re-read the guide sources in `src/copy/guide-sources.ts` too. **`FILING` does not move with `DEADLINES`:** it holds the dates of the return being filed (the filing-deadline guide and the refund estimator read it) and moves only once that year's June 15 has passed; until then point `DEADLINES` at the next year's dates and leave `FILING` on the year being filed (`src/lib/tax/params.ts`; `tests/filing-deadline.test.ts`). When `FILING` moves, move the refund estimator's `YEAR` with it (its build throws until they match).
3. **Tests first-class**: add hand-calculated scenarios to `tests/` for the new year (at least: $45k, $75k, $120k and $250k ON; one QC; one AB; one with RRSP/FHSA deductions crossing a bracket; a payroll maximums test). Show the arithmetic in comments, as in the existing tests. Run `npm test`.
4. **Copy and labels, in both languages**: search for hard-coded years and deadlines (`grep -rn "202[4-9]" src`; the copy is in `src/copy/<page>.{en,fr}.ts` and the JSON guides in `src/content/pages/` and `src/content/pages/fr/`), FAQs, guides (`/blog/tax-brackets-canada-<year>/` and `/fr/guides/paliers-imposition-canada-<year>/`), meta titles and the methodology page. A figure belongs in the engine, never typed into either language's copy (`docs/FRENCH.md`). Keep previous-year pages, because they still rank.
5. **Independent verification**: run the `tax-accuracy-reviewer` subagent on the diff. It must PASS. Fix and re-run on FAIL.
6. **Ship** with the `deploy-maplesavings` skill, then spot-check 3 calculators on production against your hand calculations, and one of them on its French page.
7. **Record** in CHANGELOG.md, PROGRESS.md and DECISIONS.md (for example, which year is the default where, and why).

## Traps (learned the hard way)
- Manitoba froze its bracket thresholds; Yukon's top bracket starts at $500,000; PEI and NL have extra brackets; Alberta has an 8% first bracket (from 2025). Never copy one year forward with a uniform indexation factor.
- The federal lowest rate is 14% in 2026, and the blended rate is 14.5% in 2025. Non-refundable credits use the same rate.
- The FHSA deadline is December 31 of the year, with no 60-day window. The RRSP deadline is 60 days after year end, moved to the next business day when it falls on a weekend.
- Quebec gets the 16.5% federal abatement, uses QPP and QPIP, and has a lower EI rate.
- Show savings from a deduction as the tax difference (with vs without), not the marginal rate × amount, when the deduction crosses brackets.
