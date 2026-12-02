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

## Before adding tax year 2027 to the engine
Wait for all provincial 2027 indexation (T4127 January 2027), then follow the `tax-year-update` skill. Note BC has paused indexation for 2027–2030.
