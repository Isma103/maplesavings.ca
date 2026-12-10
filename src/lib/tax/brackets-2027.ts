// The 2027 brackets governments have published, for the 2027 guide only (/blog/tax-brackets-canada-2027/ and
// /fr/guides/paliers-imposition-canada-2027/). Read 2026-12-09; every figure is in docs/TAX-SOURCES.md ("Wave 3").
//
// Not in BRACKETS, PARAMS or YEARS: every calculator works out a whole year for all 13 jurisdictions, and Quebec has
// not published 2027 (DECISIONS, 2026-12-09, "A 2027 guide before Quebec publishes", amending v11-10). So no
// calculator can run a part year, and tests/brackets-2027.test.ts fails if 2027 joins YEARS while this file has no
// Quebec. When Revenu Québec and Finances Québec publish, the tax-year-update skill folds these schedules into
// brackets.ts with Quebec's, and this file goes.
//
// Sources: the federal schedule is the CRA's indexation page (final: indexed by law, s. 117.1 of the Income Tax
// Act). The twelve others are the CRA's payroll formulas for January 1, 2027 (T4127, 124th edition, tables 8.1 and
// 8.2), which "reflect some income tax changes recently announced which, if enacted as proposed, would be effective
// January 1, 2027". Manitoba's thresholds are also fixed by its Income Tax Act, s. 4.1(2), and British Columbia's
// pause by its Budget Measures Implementation Act, 2026 (S.B.C. 2026, c. 5), so those are final. The CRA's own 2027
// rates page was not up on 2026-12-09.
import type { Schedule } from './brackets';
import type { Province } from './engine';
import { CURRENT_YEAR } from './params';

/** The year this file's figures are for, which the calculators do not use yet (the 2027 guide, and the links the
 *  province pages give to it until the tax-year switch). */
export const YEAR_2027 = 2027;

/** The 2027 guide's address while the calculators work out an earlier year, for the pages that link to it (the
 *  province pages, at their own section, and the take-home pay calculator; SEO-W3-01); null from the tax-year
 *  switch, when this file goes and the 2027 guide becomes the year's own guide. */
export const GUIDE_2027: string | null = CURRENT_YEAR < YEAR_2027 ? '/blog/tax-brackets-canada-2027/' : null;

/** The day every figure below was read from its source, YYYY-MM-DD. */
export const CHECKED_2027 = '2026-12-09';

/** The provinces and territories with published 2027 figures: all but Quebec. */
export type Jurisdiction2027 = Exclude<Province, 'QC'>;

/** How a 2027 figure moved from 2026: the factor every indexed amount was multiplied by (T4127 table 8.2), or why
 *  nothing moved. */
export type Indexing2027 = number | 'paused' | 'fixed' | 'none';

export interface Published2027 extends Schedule {
  index: Indexing2027;
  /** Which page the figures come from (PAGES_2027). */
  source: keyof typeof PAGES_2027;
}

/** Federal 2027: brackets and the basic personal amount, with its phase-out between the 4th and 5th thresholds. */
export const FEDERAL_2027 = {
  brackets: [[0, 0.14], [60044, 0.205], [120088, 0.26], [186157, 0.29], [265203, 0.33]],
  bpa: 16879,
  bpaMin: 15214,
  index: 0.026,
  source: 'indexation2027',
} as const satisfies Published2027 & { bpaMin: number };

/** The twelve provinces and territories that have published 2027 (T4127 124th edition, tables 8.1 and 8.2). */
export const PROVINCES_2027: Record<Jurisdiction2027, Published2027> = {
  // "The index rate reflects the lower of the CPI and 2.0%, as per the Alberta escalator introduced in 2024."
  AB: { bpa: 23225, brackets: [[0, 0.08], [62424, 0.10], [157344, 0.12], [188813, 0.13], [251750, 0.14], [377625, 0.15]], index: 0.02, source: 't4127jan2027' },
  // Indexation "temporarily paused at their 2026 levels" for 2027 to 2030 (announced 2026-02-17; T4127 What's new),
  // enacted: Budget Measures Implementation Act, 2026, S.B.C. 2026, c. 5, s. 41 (NOTES_2027.bcPause)
  BC: { bpa: 13216, brackets: [[0, 0.056], [50363, 0.077], [100728, 0.105], [115648, 0.1229], [140430, 0.147], [190405, 0.168], [265545, 0.205]], index: 'paused', source: 't4127jan2027' },
  // Fixed "for the 2024 taxation year and each subsequent taxation year" (Manitoba Income Tax Act, s. 4.1(2)); the
  // CRA's 2025 and 2026 rates pages show indexed figures (47,564 / 101,200) that the Act and T4127 do not use
  MB: { bpa: 15780, brackets: [[0, 0.108], [47000, 0.1275], [100000, 0.174]], index: 'fixed', source: 't4127jan2027' },
  NB: { bpa: 14019, brackets: [[0, 0.094], [53693, 0.14], [107388, 0.16], [198902, 0.195]], index: 0.026, source: 't4127jan2027' },
  // "For 2027, the BPA is increased to $15,000 plus indexation, resulting in a BPA of $15,495" (T4127 What's new)
  NL: { bpa: 15495, brackets: [[0, 0.087], [46152, 0.145], [92303, 0.158], [164792, 0.178], [230710, 0.198], [294734, 0.208], [589469, 0.213], [1178938, 0.218]], index: 0.033, source: 't4127jan2027' },
  NS: { bpa: 12350, brackets: [[0, 0.0879], [32080, 0.1495], [64160, 0.1667], [100827, 0.175], [162624, 0.21]], index: 0.035, source: 't4127jan2027' },
  NT: { bpa: 18672, brackets: [[0, 0.059], [54381, 0.086], [108765, 0.122], [176827, 0.1405]], index: 0.026, source: 't4127jan2027' },
  NU: { bpa: 20170, brackets: [[0, 0.04], [57252, 0.07], [114503, 0.09], [186156, 0.115]], index: 0.026, source: 't4127jan2027' },
  ON: { bpa: 13261, brackets: [[0, 0.0505], [55023, 0.0915], [110049, 0.1116], [150000, 0.1216], [220000, 0.1316]], index: 0.021, source: 't4127jan2027' },
  // "No indexing applies to British Columbia, Manitoba and Prince Edward Island" (T4127, Option 1)
  PE: { bpa: 15000, brackets: [[0, 0.095], [33928, 0.1347], [65820, 0.166], [106890, 0.1762], [142520, 0.19], [200000, 0.20]], index: 'none', source: 't4127jan2027' },
  // Indexed 2.6%, then $500 more "as per the Saskatchewan Affordability Act introduced in 2025" (T4127 table 8.2)
  SK: { bpa: 21411, brackets: [[0, 0.105], [55950, 0.125], [159856, 0.145]], index: 0.026, source: 't4127jan2027' },
  // Yukon's basic personal amount is the federal one (BPAYT in T4127), so it falls the same way above $186,157
  YT: { bpa: 16879, brackets: [[0, 0.064], [60044, 0.09], [120088, 0.109], [186157, 0.128], [500000, 0.15]], index: 0.026, source: 't4127jan2027' },
};

/** The other 2027 figures the guide states, each from T4127's "What's new" or table 8.2. */
export const NOTES_2027 = {
  /** "for 2027 to 2030 taxation years, indexation for personal income tax brackets, and NRTCs is temporarily paused
   *  at their 2026 levels" (announced by British Columbia on February 17, 2026). Enacted: Bill 2 (2026), s. 41, adds
   *  s. 4.52(4.25) to B.C.'s Income Tax Act ("for the 2027 to 2030 taxation years, no amount expressed in dollars …
   *  is to be adjusted", the renter's credit aside), in force on Royal Assent; it is the Budget Measures
   *  Implementation Act, 2026, S.B.C. 2026, c. 5 (third-reading text and the Courthouse Libraries BC listing, read
   *  2026-12-09 by the tax review of wave 3; the date of Royal Assent was not read). `actYear` is the Act's own
   *  year, part of its name. */
  bcPause: { from: 2027, to: 2030, announced: '2026-02-17', act: 'Budget Measures Implementation Act, 2026', actYear: 2026 },
  /** Manitoba's thresholds are fixed "for the 2024 taxation year and each subsequent taxation year" (Income Tax Act, s. 4.1(2)) */
  mbSince: 2024,
  /** Manitoba's basic personal amount shrinks between these two net incomes, to $0 from the second (T4127 "Manitoba
   *  Basic Personal Amount (BPAMB) Formula": "Where $200,000 < NI < $400,000, BPAMB = $15,780 − (NI − $200,000) ×
   *  ($15,780 / $200,000); Where NI ≥ $400,000, BPAMB = $0"; the engine applies the same rule to 2026) */
  mbBpaPhaseOut: [200000, 400000],
  /** "For 2027, the BPA is increased to $15,000 plus indexation, resulting in a BPA of $15,495" */
  nlBpaBase: 15000,
  /** Ontario surtax (table 8.2, V1): 20% of Ontario basic tax above the first amount, a further 36% above the second */
  onSurtax: [[5940, 0.20], [7603, 0.36]],
  /** The federal tax reduction for Quebec residents (table 8.2, QC row: 0.165) */
  quebecAbatement: 0.165,
} as const;

/** The pages these figures come from, by SourceId of src/copy/guide-sources.ts, with each page's own "Date
 *  modified" when it was read on CHECKED_2027. */
export const PAGES_2027 = { indexation2027: '2026-11-26', t4127jan2027: '2026-11-30' } as const;
