# TAX-SOURCES (value → official source → date checked)

Full per-parameter sources are in the header of `src/lib/tax/params.ts`. This file records what was independently verified and what still needs a human.

## Verified 2026-12-01 (independent reviewer, after the Codex audit)
| Item | Value | Source |
|---|---|---|
| FHSA room | $8,000/yr, carry-forward = min($8,000, prior-year unused), lifetime $40,000; RRSP transfers use room; room starts the year the first FHSA opens | canada.ca …/first-home-savings-account/contributing-your-fhsa.html |
| FHSA first-time buyer | you didn't live (this year before opening, or the 4 prior calendar years) in a home owned by you or your spouse/common-law partner at opening | …/first-home-savings-account/opening-your-fhsas.html |
| RRSP deduction limit | unused room + min(18% of PRIOR-year earned income, $33,810 for 2026) − PA | …/contributions-affect-your-rrsp-prpp-deduction-limit.html |
| ON428 order | credits (incl. donations) → surtax → DTC → reduction → LIFT → + health premium | CRA 5006-c-25e.pdf |
| PEI low-income reduction | $350 single, 5% over $21,500 (2024) / $22,650 (2025) / $23,000 (2026); family net income; age 19+, or married, or a parent | PE428 2024/25 (5002-c-24e/25e), PEI Income Tax Act s.32 |
| Donation rates (over $200) | AB 60%/21%; BC 5.60% (2025 5.06%)/16.8%, 20.5% top split; PE 20% (2025 19%, 2024 18.75%); ON 11.16; MB 17.4; SK 14.5; NB 17.95; NS 21; NL 21.8; YT 12.8; NT 14.05; NU 11.5; federal 29%, 33% split above $258,482 | CRA 428 forms 2025; Alberta Budget 2026 fiscal plan p.132 |
| Quebec tuition | 8%, non-refundable, carry-forward | Québec Finance fiche 110504 (rate on RQ line 398, see below) |
| BC 2025 | BPA 12,932; 49,279 / 98,560 / 113,158 / 137,407 / 186,306 / 259,829 | CRA 5010-c-25e.pdf |
| PEI 2026 | 20% above $200,000 | T4127 July 2026 |
| 2027 limits | TFSA $7,500; RRSP $35,390; YMPE $76,700; YAMPE $87,400 | …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html |
| 2027 federal (published, not yet in engine) | indexation 2.6%; brackets 60,044 / 120,088 / 186,157 / 265,203; BPA 16,879 max / 15,214 min; CEA $1,540 | …/adjustment-personal-income-tax-benefit-amounts.html |
| 2027 CPP / EI (not yet in engine) | CPP 5.75% (announced intention; confirm enactment), max $4,209; EI 1.64%, MIE $70,800 (QC 1.29%) | canada.ca CPP and EI rate pages |

## Verified 2026-12-02 (independent reviewer, two passes: room limits in the plan, calculators and guides)
| Item | Value | Source |
|---|---|---|
| TFSA dollar limits | 2009–12 $5,000; 2013–14 $5,500; 2015 $10,000; 2016–18 $5,500; 2019–22 $6,000; 2023 $6,500; 2024–26 $7,000; 2027 $7,500. Total 2009–2026: $109,000. Room builds from the year you turn 18, only for years you are resident; a new resident builds room from the year they arrive | canada.ca …/tax-free-savings-account/contributing/before.html (page 2026-02-20); …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html (page 2026-12-01) |
| Opening a TFSA | resident of Canada, 18 or older, valid SIN. In some provinces a contract needs age 19; the room from 18 is kept | …/tax-free-savings-account/opening.html (page 2025-10-10) |
| TFSA excess | 1% of the highest excess amount in each month | ITA s. 207.02; …/tax-free-savings-account/contributing/overcontribute.html |
| FHSA participation room | $8,000 in the year the first FHSA is opened; later years $8,000 plus a carry-forward equal to the lesser of $8,000 and last year's unused room; $40,000 less everything already contributed or transferred; excess taxed 1% a month | …/first-home-savings-account/contributing-your-fhsa.html (page 2026-09-17) |
| FHSA deduction | contributions not yet deducted carry forward and can be claimed in a later year (CRA's example: $8,000 carried plus $5,000 deposited = $13,000). Transfers from an RRSP, and contributions after the first qualifying withdrawal, are not deductible. FHSAs began in 2023, so at most $8,000 × (year − 2022) can have gone in by the end of a year | …/first-home-savings-account/tax-deductions-fhsa-contributions.html |
| FHSA closing | December 31 of the earliest of: the 15th anniversary of the first FHSA, the year you turn 71, the year after the first qualifying withdrawal | …/first-home-savings-account/closing-your-fhsa.html |
| RRSP deduction limit | unused room + min(18% of the previous year's earned income, the year's dollar limit) − pension adjustment. Dollar limit 2026 $33,810, 2027 $35,390, 2028 $36,390 (published, not used: the plan counts every later year at the 2027 figure). Money purchase limit 2027 $36,390 | …/contributions-affect-your-rrsp-prpp-deduction-limit.html; …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html (page 2026-12-01) |
| RRSP contributions | need room, not current earned income, and stop at the end of the year you turn 71; 2026 deadline March 1, 2027 (day 60 after December 31) | same |
| 2026 federal brackets | 58,523 / 117,045 / 181,440 / 258,482 at 14 / 20.5 / 26 / 29 / 33% | …/tax-rates-brackets/current-year.html |
| Guide examples, recomputed by hand | ON $90,000 with $24,000 deducted: $4,920 federal + $2,196 Ontario + $150 health premium = $7,266. ON $85,000 with $15,000: $4,597.50. QC $85,000 with $15,000: $5,417.63 | reviewer's arithmetic, against the engine |
| Growth arithmetic | $8,000 at each year end for 5 years, then 5 years alone: $49,237.95 / $56,418.09 / $64,525.67 at 3 / 5 / 7% | reviewer's arithmetic; pinned in tests/room-limits.test.ts |

Not re-fetched in this review (existing engine values, last verified 2026-12-01): Ontario's 2026 thresholds and Health Premium schedule; Quebec's 2026 brackets (Revenu Québec returns 403 to automated fetches). The RC4466 TFSA guide returned 404 to an automated fetch; the age-19 rule above is from CRA's "opening" page.

## Verified 2026-12-02 (independent reviewer: v6 guides and calculator copy)
| Item | Value | Source |
|---|---|---|
| RRSP deadline, 2026 tax year | Monday, March 1, 2027 (day 60). The 2025-year deadline was Monday, March 2, 2026 because day 60 fell on a Sunday. Age 71: December 31 of that year, no 60 days | canada.ca …/rrsps-related-plans/important-dates-rrsp-rrif-rdsp.html (2026-11-17) |
| Contributions for 2026 | March 3, 2026 to March 1, 2027; undeducted ones go on Schedule 7 and carry forward | …/contributing-a-rrsp-prpp/what-unused-rrsp-prpp-contributions.html (2026-11-17) |
| Deduction limit | 18% of prior-year earned income up to $33,810, less PA, plus unused room; shown as $0 if you never filed; NOA, CRA account, T1028 | …/where-you-find-your-rrsp-prpp-deduction-limit.html; …/questions-answers-about-contributing-rrsp.html (2026-11-17) |
| RRSP over-contribution | $2,000 without penalty once you turned 18 in an earlier year (ITA 204.2(1.1)); 1% a month; T1-OVP within 90 days of year end; waiver on RC2503 | …/what-happens-you-over-your-rrsp-prpp-deduction-limit.html (2026-11-17) |
| Refund timing | within 2 weeks for an electronic return filed on time | …/about-your-tax-return/refunds.html (2026-10-22) |
| TFSA excess | 1% of the highest excess each month; removing it in the same month still owes that month; RC243 by June 30 of the next year; waiver by letter; institutions report by the end of February | …/tax-free-savings-account/owing-tax/excess.html (2025-10-14); …/owing-tax/pay.html (2025-10-10); …/contributing/calculate-room.html (2026-02-20) |
| TFSA opening age | room from the year you turn 18; some provinces require 19 to sign the contract | …/tax-free-savings-account/opening.html |
| 2026 brackets | federal, ON, AB, BC and NU match `brackets.ts` | …/tax-rates-brackets/current-year.html (2026-06-25) |
| Limits | TFSA $7,000 / $7,500 (2027); RRSP $33,810 / $35,390 (2027); YMPE $74,600; YAMPE $85,000 | …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html (2026-12-01) |
| Engine figures, hand-checked | $5,000 saves: ON $60k 1,216.78, $75k 1,632.50 (includes $150 of Health Premium), $80k and $90k 1,482.50, $30k 715.90; QC $60k 1,516.00. Refund example ON $75k with $14,000 withheld: federal 8,258.60, Ontario 4,446.06 (refund $1,295); with $5,000 RRSP 7,233.60 and 3,838.56 ($2,927). Growth link: $246.42 a month | tests/rrsp-guides.test.ts |

Verified in the owner's Chrome, 2026-12-02 (Revenu Québec returns 403 to automated fetches):
| Item | Value | Source |
|---|---|---|
| Quebec RRSP deduction | line 214 "corresponds to the RRSP or PRPP deduction entered on line 20800" of the federal return, so the same contributions count | revenuquebec.ca …/line-by-line-help/201-to-260-net-income/line-214/ |
| Quebec 2026 brackets | 14% to $54,345; 19% to $108,680; 24% to $132,245; 25.75% above (2025: $53,255 / $106,495 / $129,590); match `brackets.ts` | revenuquebec.ca …/income-tax-rates/ |

Needs a human: the Ontario Health Premium schedule from a primary source (ontario.ca returns 403 to automated fetches; checked only against TaxTips). In January 2027, the CRA's "Filing dates for 2026 taxes" page, to confirm April 30 and June 15, 2027. Quebec's provincial withholding on RRSP lump sums (the guides don't state it).

## Verified 2026-12-02 (independent reviewer: v5 home copy, the two new guides, the Wealthsimple answers)
| Item | Value | Source |
|---|---|---|
| FHSA first-time buyer test | no qualifying home you lived in as your main home, owned or jointly owned by you, or owned by your current spouse or common-law partner, this year before opening or in the 4 prior calendar years; homes abroad count; a rental or a parent's home does not | canada.ca …/first-home-savings-account/opening-your-fhsas.html (page 2026-02-10) |
| FHSA deduction carried forward | no time limit; Schedule 15 is filed with the return for the year the first FHSA is opened and every year with a contribution, even with no income; no 60-day window after December 31 | …/first-home-savings-account/tax-deductions-fhsa-contributions.html (2026-04-15); …/reporting-fhsa-activities-income-benefit-return.html (2026-02-05) |
| RRSP contributions not deducted | reported on Schedule 7 and carried forward | CRA Schedule 7 |
| Wealthsimple referral terms | $25 each; new client deposits or transfers $100 net (withdrawals subtracted) from outside Wealthsimple within 30 days; paid into a Wealthsimple chequing account; must stay at Wealthsimple 180 days. Terms last updated 2026-09-11 | help.wealthsimple.com article 19646567019035 (read through the Zendesk API: the HTML page returns 403 to automated fetches) |
| Wealthsimple protection | Wealthsimple Investments Inc. is a CIRO member; investment accounts are CIPF-covered within limits. Cash in a Registered Savings Account (the cash option for an RRSP, TFSA or FHSA) is CDIC-covered up to $100,000 through partner banks, not CIPF | help.wealthsimple.com articles 28982790577691 and 360056590614 (edited 2026-11-25) |
| Opening fees | "There are no fees associated with the creation of a Wealthsimple Account" | Wealthsimple terms |
| RRSP dollar limit | 2026 $33,810; 2027 $35,390. TFSA 2026 $7,000; 2027 $7,500 | …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html |
Needs a human: the live referral amount on the owner's in-app referral screen.

## Verified in the owner's Chrome, 2026-12-01
| Item | Result | Source |
|---|---|---|
| Quebec tuition credit | 8% for fees from 2013 on (20% for older fees); fees must exceed $100/year; carry-forward allowed | revenuquebec.ca line 398 |
| Quebec donations | 20% on the first $200, then 24% or 25.75%; 5-year carry-forward | revenuquebec.ca line 395 |
| PEI 2026 | brackets 33,928 / 65,820 / 106,890 / 142,520 / 200,000 at 9.5 / 13.47 / 16.6 / 17.62 / 19 / 20%; BPA $15,000; low-income reduction threshold $23,000; law via Bill 23. Age amount $6,510 (engine approximates provincial age amounts with federal ones) | princeedwardisland.ca provincial personal income tax |
| CPP 2027 | YMPE $76,700, exemption $3,500, rate 5.75%, max $4,209.00 (self-employed $8,418), shown by CRA without a "proposed" qualifier | canada.ca CPP contribution rates |
| CPP2 2027 | YAMPE $87,400, 4%, max $428 | canada.ca second additional CPP |
| Wealthsimple referral terms | $25 each; new clients; $100+ external within 30 days; chequing payout (90 days to open); 180-day hold; referrer needs $100 net deposits; no friends-only clause in adult terms. Page updated Nov 29, 2026 (terms last updated Sep 11, 2026) | help.wealthsimple.com article 19646567019035 |

Nothing still needs a human check, apart from re-checking the Wealthsimple terms monthly.

## 2026 cross-check, 2026-12-08
Every 2026 schedule in `brackets.ts` was compared, threshold by threshold and rate by rate, with the CRA page "Tax rates and income brackets for individuals: 2026" (canada.ca …/tax-rates-brackets/current-year.html): federal and 11 of the 12 provinces and territories other than Quebec **match**. **Manitoba does not, and the CRA page is the one that is wrong** (corrected the same day, see "Verified 2026-12-08" below): the page shows 47,564 / 101,200, the law is 47,000 / 100,000. Quebec 2026 matches Revenu Québec's "Income tax rates" page (54,345 / 108,680 / 132,245 at 14 / 19 / 24 / 25.75%), read in the owner's Chrome.

## Verified 2026-12-08 (accuracy audit before the Wealthsimple review; an independent verifier re-fetched every source)
| Item | Value | Source |
|---|---|---|
| **Manitoba 2026 brackets (corrected)** | 0 / 47,000 / 100,000 at 10.8 / 12.75 / 17.4%; BPA 15,780. The engine had 47,564 / 101,200, copied from CRA's "Tax rates and income brackets: 2026" page (modified 2026-06-25), which is 47,000 and 100,000 × 1.012, the 2025 indexation Manitoba cancelled. Effect: $66.80 too little tax above $101,200 | Manitoba Income Tax Act, C.C.S.M. c. I10, s. 4.1(2) ("for the 2024 taxation year and each subsequent taxation year") and s. 4.1(3) (indexing 2017 to 2023 only), web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10 (current to 2026-12-05); Manitoba Budget 2025 Bulletin 125 (freeze) and Budget 2026 Bulletin 126 (no change); CRA T4127 July 2026 Table 8.1, T4008-MB January 2026, TD1MB 2026, MB428 2025 |
| Federal 2026 | brackets 58,523 / 117,045 / 181,440 / 258,482; BPA 16,452 / 14,829; Canada employment amount 1,501 | canada.ca …/tax-rates-brackets/current-year.html; …/adjustment-personal-income-tax-benefit-amounts.html (2026-11-26) |
| Quebec 2026 | brackets 54,345 / 108,680 / 132,245; BPA 18,952; deduction for workers 1,450; QPP 6.30%, max 4,479.30; QPIP 0.430%, MIE 103,000 | revenuquebec.ca …/income-tax-rates/ (read in the owner's Chrome in the morning, and it also answered a plain fetch for the verifier later that day); Finance Québec, Paramètres du régime d'imposition des particuliers 2026, Table 3; Revenu Québec QPP and QPIP pages |
| Ontario 2026 | BPA 12,989; surtax 20% over 5,818 and 36% over 7,446; LIFT $875 or 5.05%, less 5% over $32,500 | T4127 July 2026; ontario.ca/page/low-income-workers-tax-credit (2026-07-15) |
| BC 2026 | tax reduction 690, less 3.56% over 25,570 | T4127 July 2026 |
| PEI 2026 | low-income threshold 23,000; BPA 15,000; 20% over 200,000; no surtax (Act s. 31(2): not for years after 2023) | princeedwardisland.ca …/provincial-personal-income-tax (2026-06-22, read in Chrome); PEI Income Tax Act |
| Payroll 2026 | EI max 1,123.07; CPP base max 3,519.45 | T4127 July 2026 |
| Limits | RRSP 33,810 / 35,390 (2027); TFSA 7,000 / 7,500 (2027); RRSP deadline March 1, 2027 | …/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html (2026-12-01); …/important-dates-rrsp-rrif-rdsp.html |
| FHSA excess | room = $8,000 + carry-forward − the excess amount at the end of the prior year, so an excess bigger than a year of room lowers more than one later year (`fhsa.ts` corrected) | …/first-home-savings-account/contributing-your-fhsa.html (2026-09-17) |
| Net capital loss | "You can use a net capital loss to reduce your taxable capital gain in any of the 3 previous years or in any future year" | CRA line 25300 (2026-02-05) |
| Canada workers benefit (not modelled, now named as left out) | single maximum 1,665 for 2026 | CRA indexation page |
| Wealthsimple referral terms | as before, plus: 90 days to open a chequing account after Wealthsimple's notice or the bonus is forfeited; "There are tax implications to bonuses of this nature in most instances", no tax slip; past 30 days support "cannot guarantee" adding a referral | help.wealthsimple.com articles 19646567019035 (terms last updated 2026-09-11) and 32862920204187 (2026-11-26) |
| Hand-checked engine figures | ON $60,000: 8,320.50. QC $75,000: 15,321.56 (abatement 1,354.72). ON $1,000,000 other income: 490,629.98. PE $25,000: 1,279.44. BC $30,000: 1,679.87. MB $120,000 other income: 32,264.51. ON $60,000 with $8,000 FHSA then $8,000 RRSP: 1,810.58 + 2,002.25 | verifier's arithmetic; Manitoba pinned in tests/audit-2026-12-08.test.ts |

Still open: confirm Manitoba against the 2026 MB428 when CRA publishes it (5007-c-26e.pdf returned 404 on 2026-12-08). The Ontario Health Premium is still checked against CRA forms only.

## Verified 2026-12-08 (v12.1): the growth calculator's return range
- Institute of Financial Planning and FP Canada Standards Council, Projection Assumption Guidelines for 2026 (https://institutpf.org/en/projection-assumption-guidelines, read 2026-12-08): "before any adjustments for administrative and investment management fees", inflation 2.10%, short-term 2.40%, fixed income 3.20%, Canadian equities 6.30%, U.S. equities 6.40%, international developed-market equities 6.60%, emerging-market equities 7.50%, borrowing rate 4.40%. Updated each April: re-read then. Used in `src/pages/investment-calculator.astro` ("What return should I assume?"). FP Canada's own pages for the guidelines returned 404 that day.

## Verified 2026-12-09 (pre-merge review of the French branch: an independent tax reviewer, and the fix wave's sources)
Read 2026-12-09 by the reviewer unless the row says otherwise. Tests: `tests/engine-session2.test.ts` (the hand-checked figures below), `tests/fhsa-october-rule.test.ts` (the October 1 wording).

| Item | Value | Source |
|---|---|---|
| Nova Scotia 2024 basic personal amount | $8,481 plus up to $3,000, the $3,000 reduced by 6% of line 26000 over $25,000 (gone at $75,000); maximum $11,481. 2025 and 2026 stay flat. Engine: `PARAMS[2024].nsBpa`. $40k salary: tax $77.18 above a flat $11,481, marginal rate 30.4774%; $90k: $263.70 above (3,000 × 8.79%) | Worksheet NS428 2024, canada.ca/content/dam/cra-arc/formspubs/pbg/5003-d/5003-d-24e.pdf; TD1NS 2024 and TD1NS-WS 2024 (td1ns-24e.pdf, td1ns-ws-24e.pdf, read 2026-12-08) |
| Nova Scotia low-income reduction (not modelled; the site says so under $22,000) | $300 less 5% of net income over $15,000, so nothing left from $21,000 | NS428 2024 and 2025, …/5003-c/5003-c-24e.pdf and 5003-c-25e.pdf |
| Newfoundland and Labrador low-income reduction (not modelled; said under $32,000) | 2025: $997 ($557 for a spouse), less 16% over $23,928 ($40,460 with a spouse), so nothing left from $30,159. 2024: $974, $23,390 (ends at $29,478). 2026: $842 / $563, threshold not yet published | NL428 2025 and 2024, …/5001-c/5001-c-25e.pdf and 5001-c-24e.pdf; NL Reg. 18/26, assembly.nl.ca/Legislation/sr/Regulations/rc260018.htm |
| New Brunswick low-income reduction (not modelled; said under $50,000) | 2025: $802 (maximum $1,604), less 3% over $21,920; single filer under $48,653, family under $75,387. 2024: $781, $21,343 (ends at $47,376) | NB428 2025 and 2024, …/5004-c/5004-c-25e.pdf and 5004-c-24e.pdf |
| The site's cut-offs for those three notes (`LOW_INCOME_REDUCTION_LEFT_OUT` in `engine.ts`) | NL $32,000, NS $22,000, NB $50,000. Re-check when the 2026 NL428, NS428 and NB428 are out (January 2027): New Brunswick 2026 with 2% indexing would end near $49,625 | the three forms above |
| Quebec 2026 | brackets 54,345 / 108,680 / 132,245; basic personal amount 18,952; deduction for workers maximum 1,420 (2025) and 1,450 (2026). With the $1,450 deduction the thresholds move to 55,795 / 110,130 / 133,695 for a salaried person | Finances Québec, Parameters of the Personal Income Tax System for 2026 (cdn-contenu.quebec.ca, AUTEN_IncomeTax2026.pdf) |
| Quebec Health Services Fund (not modelled; now named as left out on /methodology/ and in the refund FAQ, `QC_HEALTH_FUND_MAX`) | 1% of income other than employment income above the first threshold, at most $150 in the first band and $1,000 in all (TP-1 line 446) | Finances Québec, Parameters … for 2026, Table 3 ("1% contribution by individuals to the Health Services Fund") |
| Quebec self-employed, 2026 (hand-checked) | $40k of self-employment: QPP $4,599, deduction $2,664.50, net $37,335.50; federal tax $2,215.14 after the 16.5% abatement; Quebec tax $2,370.69 on $35,885.50 after the $1,450 deduction for workers. $30k salary + $10k self-employment: Quebec tax $2,604.42. $50k self-employment: Quebec $3,668.49, federal $3,236.84 | reviewer's arithmetic on the rules in the next two rows |
| Quebec rule 1: the deduction for workers counts net business income (`TaxInput.quebecWorkIncome`) | 6% of eligible work income, up to $1,450 for 2026 | **Secondary sources only; to confirm on revenuquebec.ca in the owner's browser.** CFFP Sherbrooke fiche « Déduction pour travailleurs » (2025 parameters); TaxTips.ca qctax/deductionforworkers.htm (read 2026-12-08). Revenu Québec returns 403 to automated reads: revenuquebec.ca/en/definitions/eligible-work-income/ and the line 201 page. The $1,450 maximum: RQ "Employers: Principal Changes for 2026" and the Finances Québec parameters above |
| Quebec rule 2: no Quebec credit for the base QPP on self-employment income (`refund.ts`, fedShared / provShared) | the base half is a federal credit only; line 248 / Schedule U part B deduct the employer half and the additional contributions | **Secondary sources only; to confirm on revenuquebec.ca in the owner's browser.** CFFP Sherbrooke « Cotisations RRQ, RQAP et AE » (read 2026-12-08). To read: revenuquebec.ca …/aide-par-ligne/201-a-260-revenu-net/ligne-248/ and the LE-35 form page |
| FHSA qualifying withdrawal: the October 1 date | "a written agreement to buy or build a qualifying home with the acquisition or construction completion date of the qualifying home before October 1 of the year following the date of the withdrawal". The site now says the home is owned or finished by then (it said the agreement was made by then) | CRA, "Withdrawals and transfers out of your FHSAs" (page dated 2026-02-10), EN …/first-home-savings-account/withdrawals-transfers-out-your-fhsas.html, FR …/retraits-transferts-vos-celiapp.html |
| Yukon 2026 brackets | 6.4% to $58,523, 9% to $117,045, 10.9% to $181,440, 12.8% to $500,000, 15% above: the first four follow the federal thresholds, the top one does not (federal top: $258,482) | CRA, "Tax rates and income brackets for individuals: 2026" (page dated 2026-06-25), …/tax-rates-brackets/current-year.html |
| CRA rates pages linked from /methodology/ | the all-years pages (the old FAQ address redirects to the general brackets page): EN …/tax/individuals/tax-rates-brackets/all-years.html, FR …/particuliers/taux-imposition-tranches-revenu/toutes-annees.html | curl 2026-12-09 |
| `fhsaYear()` (hand-checked) | $10k in 2025: 2026 room $6,000, reason "excess". $8k in 2023 and 2024 then $20k in 2025: 2026 room $0, reason "excess", $4,000 of the lifetime limit left. $8k a year, carry-forward at most $8,000, $40,000 lifetime, room from opening, 1% a month on an excess | CRA …/first-home-savings-account/contributing-your-fhsa.html (2026-09-17) |
| Growth calculator (hand-checked) | $10,000 at 6% for 10 years: $17,908.48. $1,000 a year at 6% for 3 years: $3,374.62 deposited at the start of each year, $3,183.60 at the end. $1,000 a year at 6% for 14 months, start of period: $2,080.10. Rates in the copy: bonds 3.20%, Canadian shares 6.30% | institutpf.org/en/projection-assumption-guidelines (2026) |
| `RRSP_FIRST_RATE` (25%, now in `params.ts`) | the combined rate first reaches 25% at $58,523 in Ontario, Alberta, BC, Yukon, NWT and Nunavut; lower in Manitoba, Saskatchewan, Quebec and the Atlantic provinces | the 2026 brackets in `brackets.ts` (cross-checked 2026-12-08, above) |
| Deadlines | RRSP for 2026: Monday, March 1, 2027 (day 60 after December 31, 2026). Filing: Friday, April 30, 2027. FHSA: December 31, 2026 | CRA …/important-dates-rrsp-rrif-rdsp.html |
| Wealthsimple self-directed fees | "1.5%" currency conversion on US-listed trades from a Canadian-dollar account (FR « 1,5 % »); `REFERRAL.usTradeFxFee`, `tradeFeesUrl`, `tradeFeesCheckedOn`. Crypto (0.5% plus a spread) is not said on the site | wealthsimple.com/en-ca/legal/fees/trade and /fr-ca/legal/fees/trade (read 2026-12-09) |

**Sources the fix wave read on 2026-12-08** (its reports' section (e); each value is in the code or copy named):
- Wealthsimple managed-investing fees (Core 0.50%, Premium 0.40%, Generation as low as 0.20%, plus the funds' MER): wealthsimple.com/en-ca/legal/fees/invest and /fr-ca/legal/fees/invest.
- Wealthsimple referral terms (edited 2026-12-07; account types; transfer-fee refund at $25,000 or more in a single account transfer): help.wealthsimple.com/hc/en-ca/articles/19646567019035 and /hc/fr-ca/articles/19646567019035.
- CDIC coverage ($100,000 per holder per category, across Registered Savings Accounts, held in trust at CDIC members): help.wealthsimple.com …/360056590614-How-we-keep-your-money-safe. Registered Savings Account: …/28982790577691-Open-a-Registered-Savings-Account.
- A SIN is needed to open each account: CRA TFSA opening page (2025-10-10), FHSA opening page (2026-02-10), IC72-22R10 for the RRSP.
- CRA current-year and all-years rates pages (EN and FR, as above); Revenu Québec "Income tax rates" (EN and FR; 2026 54,345 / 108,680 / 132,245); the Manitoba Income Tax Act, C.C.S.M. c. I10, s. 4.1(2) (47,000 / 100,000 from 2024); MB428 2025 (5007-c-25e.pdf and -25f; the 2026 form returned 404); T4127 (named, not linked); NL428, NS428 and NB428 2025 (EN and FR) for the names of the low-income reductions; PEI low-income reduction 350 / 23,000 / 5% (unchanged `PARAMS[2026].peiLowIncome`); Ontario LIFT (ontario.ca/page/low-income-workers-tax-credit; T4127 July 2026).
- CRA "Sign in to your CRA account" (2026-11-18) and CRA sign-in services (2026-10-18), EN and FR; CRA limits page (2026-12-01: TFSA 2027 $7,500, 2026 $7,000, and the history behind the birth table); "Opening a TFSA" (2025-10-10: open at 19 where a contract needs 19, keeping the room of the year you turned 18); "Before you contribute to a TFSA" and "Calculate your TFSA contribution room" (2026-02-20); "Owing tax on a TFSA" (2026-01-06, the reason for "generally").
- Guides (full EN and FR list in `src/copy/guide-sources.ts`): HBP withdrawals (the 89/90-day rule); FHSA withdrawals and transfers (RC725); "What is a TFSA" (income-tested benefits, 2026-09-17); tuition transfer or carry-forward (up to $5,000); lines 33099/33199 (3% of net income or the fixed amount); line 21900 (40 km); line 21200 (T4 box 44); lines 21400, 34900, 31260 ($1,501 for 2026), 30000; the GST/HST credit overview; line 45300 (CWB, refundable, 2026-01-20); Revenu Québec line 214.

Still open: the two Quebec rules above (Revenu Québec, in the owner's Chrome); the NL, NS and NB cut-offs against the 2026 forms (January 2027).

## Verified 2026-12-09 (search wave 1: the independent tax and French reviews of f3a7e72, 41d4db1 and 4366f7c)
Every figure the wave added was recomputed by hand and matched the built pages in both languages; tests pin the hand values (`tests/static-answers.test.ts`, `tests/quebec-combined-rates.test.ts`, `tests/rrsp-guides.test.ts`).

| Item | Value | Source |
|---|---|---|
| Federal 2026 brackets | 58,523 / 117,045 / 181,440 / 258,482 at 14 / 20.5 / 26 / 29 / 33% | CRA "Tax rates and income brackets for individuals: 2026", …/canadian-income-tax-rates-individuals-current-previous-years/current-year.html (page modified 2026-06-25), read 2026-12-09 |
| Ontario 2026 brackets | 53,891 / 107,785 / 150,000 / 220,000 | same CRA page |
| EI 2026 | maximum insurable earnings $68,900; 1.63% (maximum $1,123.07); Quebec 1.30% (maximum $895.70) | CRA "EI premium rates and maximums" (page modified 2025-09-16), read 2026-12-09 |
| Quebec 2026 indexation | 2.05%: indexing the 2025 values reproduces 54,345 / 108,680 / 132,245 and the $1,450 deduction for workers | quebec.ca news, "Indexing of the parameters of the personal income tax system … for the 2026 taxation year", read 2026-12-09 |
| What the federal basic personal amount's phase-out adds to a Quebec marginal rate (`bpaStep()` in `provinces.ts`, said under the combined table) | (16,452 − 14,829) / (258,482 − 181,440) × 14% × (1 − 16.5%) = 0.2463 points; 49.965% + 0.2463 = 50.2113%, the engine's marginal rate at $250,000 | `PARAMS[2026].federal` (sourced above); hand-checked by the tax reviewer |
| French name of Ontario's LIFT credit | « crédit d'impôt pour les personnes et les familles à faible revenu (CIPFR) » | CRA form 5006-A, « Annexe ON428-A », canada.ca/fr/agence-revenu/services/formulaires-publications/formulaires/5006-a.html, read 2026-12-09. ontario.ca/fr may now title the credit « Crédit d'impôt pour les travailleurs à faible revenu »: re-check both names on the 2026 ON428-A in January |
| Quebec's deduction for workers, French name | « déduction pour travailleur » (singular) | Revenu Québec, TP-1 line 201 |
| Hand-checked examples (2026) | Ontario $60,000: income tax $8,320.51, marginal 29.65%. Quebec $60,000: abatement $874.86, Quebec tax $5,646.62, income tax $10,073.97, marginal 36.1175%. Take-home $80,000: Ontario $60,302.62 (health premium $750), Quebec $57,012.32 (QPP $4,695.30, EI $895.70, QPIP $344). Refund $75,000: Ontario with $14,000 withheld $1,295.34; Quebec with $16,500 withheld $1,178.44. FHSA $8,000: Ontario $60,000 $1,810.59; Quebec $70,000 $2,889.40; Quebec $50,000 $2,055.20. RRSP $5,000 at $80,000: Ontario $1,482.50, Quebec $1,805.88. $10,000 at $60,000 in Ontario: slices 912 × 29.65% + 4,632 × 23.15% + 4,456 × 19.05% plus LIFT $28.25 = $2,219.84 | the engine against hand arithmetic |
| New Brunswick at $60,000 less $10,000 (net about $49,435) | under the $50,000 cut-off of NB's low-income reduction, which the engine leaves out; the guide's note says so (worth about $6 at most there) | NB428 2025 (above, "Verified 2026-12-09", pre-merge section) |

Still to read in the owner's Chrome (403 or encrypted to automated reads): Finances Québec, "Parameters of the Personal Income Tax System for 2026", Table 3 (the PDF is encrypted); Revenu Québec's income tax rates and line 201 pages; QPP 6.30% and QPIP 0.430% / $103,000 on Revenu Québec's rate pages; Ontario's LIFT page (ontario.ca/page/low-income-workers-tax-credit).

## Read 2026-12-09 (search wave 2: province RRSP tables, take-home tables, the filing-deadline guide)
Read by the implementing session; no independent tax review yet (PROGRESS, next actions). Every figure on the pages comes from the engine or `params.ts`; the tests named below pin them.

| Item | Value | Source |
|---|---|---|
| Province pages, RRSP table (`rrspTable()` in `provinces.ts`, `tests/province-rrsp.test.ts`) | the engine's `deductionSavings` for $1,000 / $2,500 / $5,000 / $10,000 on $60,000 and $80,000, tax year `DEADLINES.taxYear`; real cost = deposit − rounded saving. Hand checks: ON $10,000 at $60,000 = 912 × 29.65% + 4,632 × 23.15% + 4,456 × 19.05% + LIFT 28.25 = $2,219.84; QC $10,000 at $60,000 = 912 × 36.1175% + 2,728 × 30.69% + 6,360 × 25.69% = $2,800.50; NU = 912 × 27.5% + 2,722 × 21% + 6,366 × 18% = $1,968.30; ON $5,000 at $75,000 = 5,000 × 29.65% + $150 Health Premium step = $1,632.50 | the engine against hand arithmetic |
| Saskatchewan's basic personal amount, 2025 to 2028 (`SK_BPA_STEP`) | $500 a year more than indexation in each of the 2025, 2026, 2027 and 2028 taxation years; 2026: 19,491 × 1.02 = 19,881 + 500 = 20,381 (`BRACKETS[2026].SK.bpa`) | saskatchewan.ca, "Personal Income Tax" (The Saskatchewan Affordability Act: "$500 annual increases to the Basic Personal Tax Credit Amount … for each of the 2025, 2026, 2027 and 2028 taxation years"), no page date, read 2026-12-09 |
| NT and NU 2026 indexation | every bracket line and the basic personal amount × 1.020 (within $1) | `BRACKETS[2025]` and `BRACKETS[2026]` (CRA T4127, sourced above); pinned in `tests/province-rrsp.test.ts` |
| Take-home tables (`salaryTable()` and `breakdownTable()` in `take-home-view.ts`, `tests/take-home-tables.test.ts`) | `takeHome()` for $40,000 to $150,000 in ON, QC, BC and AB, 2026; every two weeks = the year ÷ 26; Quebec federal tax after the 16.5% abatement; each row's lines add up to take-home pay. Pinned: Ontario $80,000 $60,303 and Quebec $80,000 $57,012 (QPP $4,695, EI $896, QPIP $344), the hand checks recorded above (wave 1). The province pages' new question uses `takeHome()` on $60,000 (Ontario: $8,320 of income tax and $4,340 of CPP and EI, take-home $47,340) | the engine; payroll rates sourced in `params.ts` |
| Northern residents deductions (named on the NT, NU and YT pages, left out of the engine) | "All places in the Yukon, Nunavut, and the Northwest Territories are located in a prescribed northern zone"; you qualify after living there for at least six consecutive months | CRA, "Line 25500 – Northern residents deductions" (…/line-25500-northern-residents-deductions….html, page modified 2026-01-20), read 2026-12-09; French: « Ligne 25500 – Déductions pour les habitants de régions éloignées » |

## Tax year 2027: ready to enter (CRA T4127, 124th edition, effective January 1, 2027; page dated 2026-11-30; read 2026-12-08)
Copied from the guide's Chapter 8 tables (`…/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html`). The CRA says the guide reflects changes "if enacted as proposed".

| Jurisdiction | Thresholds (A) | Rates | Basic amount | Index |
|---|---|---|---|---|
| Federal | 0 / 60,044 / 120,088 / 186,157 / 265,203 | 14 / 20.5 / 26 / 29 / 33% | BPAF: 16,879, falling to 15,214 between net income 186,157 and 265,203 | 2.6% |
| AB | 0 / 62,424 / 157,344 / 188,813 / 251,750 / 377,625 | 8 / 10 / 12 / 13 / 14 / 15% | 23,225 | 2.0% (lower of CPI and 2%) |
| BC | 0 / 50,363 / 100,728 / 115,648 / 140,430 / 190,405 / 265,545 | 5.6 / 7.7 / 10.5 / 12.29 / 14.7 / 16.8 / 20.5% | 13,216 | none (paused 2027–2030) |
| MB | 0 / 47,000 / 100,000 | 10.8 / 12.75 / 17.4% | BPAMB: 15,780, falling to 0 between 200,000 and 400,000 | none. Same as 2026 and 2025: frozen since 2024 (Manitoba Income Tax Act s. 4.1). The CRA 2026 rates page's 47,564 / 101,200 is an error |
| NB | 0 / 53,693 / 107,388 / 198,902 | 9.4 / 14 / 16 / 19.5% | 14,019 | 2.6% |
| NL | 0 / 46,152 / 92,303 / 164,792 / 230,710 / 294,734 / 589,469 / 1,178,938 | 8.7 / 14.5 / 15.8 / 17.8 / 19.8 / 20.8 / 21.3 / 21.8% | 15,495 ($15,000 plus indexation) | 3.3% |
| NS | 0 / 32,080 / 64,160 / 100,827 / 162,624 | 8.79 / 14.95 / 16.67 / 17.5 / 21% | 12,350 | 3.5% |
| NT | 0 / 54,381 / 108,765 / 176,827 | 5.9 / 8.6 / 12.2 / 14.05% | 18,672 | 2.6% |
| NU | 0 / 57,252 / 114,503 / 186,156 | 4 / 7 / 9 / 11.5% | 20,170 | 2.6% |
| ON | 0 / 55,023 / 110,049 / 150,000 / 220,000 | 5.05 / 9.15 / 11.16 / 12.16 / 13.16% | 13,261; surtax 20% over 5,940 and 36% over 7,603; tax reduction basic amount 306 | 2.1% |
| PE | 0 / 33,928 / 65,820 / 106,890 / 142,520 / 200,000 | 9.5 / 13.47 / 16.6 / 17.62 / 19 / 20% | 15,000 | none |
| SK | 0 / 55,950 / 159,856 | 10.5 / 12.5 / 14.5% | 21,411 (includes a $500 increase) | 2.6% |
| YT | 0 / 60,044 / 120,088 / 186,157 / 500,000 | 6.4 / 9 / 10.9 / 12.8 / 15% | BPAYT = BPAF | 2.6% |

Other 2027 values from the same guide:
- **CPP:** YMPE 76,700, exemption 3,500, total employee rate **5.75%** (base 4.75%, down from 4.95%: announced April 28, 2026; first additional 1%), employee maximum 4,209.00 (base 3,477.00 + first additional 732.00). CPP2: YAMPE 87,400, 4%, maximum 428.00. In the engine: `cpp.rate` 0.0575, `enhancedRate` 0.01.
- **QPP:** total 6.30% (base 5.30% + 1%), maximum 4,611.60; QPP2 as CPP2.
- **EI:** maximum insurable 70,800; 1.64% (maximum 1,161.12); Quebec 1.29% (maximum 913.32). **QPIP:** maximum insurable 106,000; 0.430% (maximum 455.80).
- **Federal:** Canada employment amount 1,540; Quebec abatement 16.5%.
- **BC tax reduction:** 690, less 3.56% of income over 25,570 (zero above 44,952): unchanged.
- **Limits:** RRSP 35,390; TFSA 7,500; FHSA unchanged.

**Still missing before 2027 can enter the engine** (every province must be present for a year):
- **Quebec:** 2027 brackets, basic personal amount, and deduction for workers maximum. Revenu Québec's "Income tax rates" page shows 2025 and 2026 only, and its "Employers: Principal Changes for 2027" page says "This content will be available soon" (owner's Chrome, 2026-12-08). Check again from mid-December.
- **PEI low-income tax reduction threshold for 2027** (23,000 in 2026). Not in T4127, which covers withholding only; PEI Income Tax Act s.32 or the 2027 PE428.
- Then follow the `tax-year-update` skill. Take-home pay uses 2027 from January 1; refund estimates and the RRSP calculator stay on 2026 until the filing season (deadline March 1, 2027).
