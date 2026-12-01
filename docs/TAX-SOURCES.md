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
