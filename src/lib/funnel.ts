// Funnel events, as defined in MapleGrowth's event dictionary v1. The visit log (src/scripts/track.ts) records
// plan_viewed from here, and counts its own starts and completions by the same rules, from the fields it records
// (MapleGrowth/analytics/event-dictionary.md, 2026-12-02). Every value is a fixed code from the lists
// below: never an amount, a year, an age, a province choice, an answer or an account recommendation.
// Pure and unit-tested (tests/funnel.test.ts); src/scripts/funnel.ts wires it to the page.
import { englishPath } from './i18n';
import { PROVINCE_SLUGS_EN as PROVINCE_SLUGS } from './i18n/routes';

export type FunnelEvent = 'calculator_started' | 'calculator_completed' | 'plan_viewed' | 'referral_clicked';

export const TOOLS = ['plan', 'fhsa', 'rrsp', 'tfsa', 'take_home', 'tax_refund', 'capital_gains', 'investment', 'province', 'guide', 'none'] as const;
export type Tool = (typeof TOOLS)[number];

/** Where a referral link sits. `closing_band` (the dark band near the foot of most pages) is ours,
 *  added to MapleGrowth's list in the v6.2 handoff reply. */
export const PLACEMENTS = ['plan_steps', 'result_panel', 'closing_band', 'guide_body', 'disclosure_page', 'footer', 'other'] as const;
export type Placement = (typeof PLACEMENTS)[number];

/** A referral link, as the scripts every page loads find it. The site's only links marked rel="sponsored"
 *  are the referral link (REFERRAL.rel in src/lib/site.ts; scripts/check-dist.mjs fails a build where any
 *  other link carries it). Matching the rel rather than importing REFERRAL.href keeps site.ts, and the
 *  referral copy of both languages with it, out of the funnel and the visit log's bundle (2026-12-09). */
export const REFERRAL_LINK = 'a[rel~="sponsored"]';

const PAGE_TOOLS: Record<string, Tool> = {
  '/': 'plan',
  '/fhsa-calculator/': 'fhsa',
  '/rrsp-calculator/': 'rrsp',
  '/tfsa-calculator/': 'tfsa',
  '/take-home-pay/': 'take_home',
  '/tax-refund/': 'tax_refund',
  '/capital-gains/': 'capital_gains',
  '/investment-calculator/': 'investment',
};
const PROVINCE_PATHS = new Set(Object.values(PROVINCE_SLUGS).map((slug) => `/${slug}/`));

/** The tool code for a page, from its path alone. A French page gets its English twin's code
 *  (/fr/calculateur-celiapp/ is 'fhsa'), so the visit log counts both languages the same way;
 *  the language itself is recorded separately. */
export function toolFor(path: string): Tool {
  const q = path.endsWith('/') ? path : `${path}/`;
  const p = englishPath(q) ?? q;
  if (PAGE_TOOLS[p]) return PAGE_TOOLS[p];
  if (PROVINCE_PATHS.has(p)) return 'province';
  if (p.startsWith('/blog/') && p !== '/blog/') return 'guide';
  return 'none';
}

/** A link's `data-placement`, kept only if it is one of the fixed codes. */
export function placementOf(value: string | undefined): Placement {
  return (PLACEMENTS as readonly string[]).includes(value ?? '') ? (value as Placement) : 'other';
}

/** How long a valid result must stand, with no newer result, to count as seen. Calculators redraw on
 *  every edit that changes the answer, so this is 1.5 s after the visitor's last such edit. */
export const SETTLE_MS = 1500;

/**
 * The once-per-page-load rules, as a small state machine so they can be tested without a browser.
 * `change` is a visitor's own edit; `result` is a calculator showing an answer (valid or not);
 * `settled` is SETTLE_MS after the last result, if it was valid; `planInView` is the plan section
 * half in view; `fullPlan` is "See the full plan" pressed. An edit alone doesn't cancel a pending
 * completion: Enter and leaving a field fire `change` without a new answer, and the answer on
 * screen is still the visitor's. A new result restarts the wait; an invalid one cancels it.
 */
export class FunnelLatch {
  private started = false;
  private completed = false;
  private planSeen = false;
  private fullPlanAsked = false;
  /** A valid result is waiting to settle. */
  pending = false;

  constructor(private readonly tool: Tool) {}

  change(): FunnelEvent[] {
    if (this.started) return [];
    this.started = true;
    return ['calculator_started'];
  }

  result(valid: boolean): void {
    this.pending = this.started && !this.completed && valid;
  }

  settled(): FunnelEvent[] {
    if (!this.pending) return [];
    this.pending = false;
    this.completed = true;
    return ['calculator_completed'];
  }

  fullPlan(): void {
    this.fullPlanAsked = true;
  }

  planInView(): FunnelEvent[] {
    if (this.tool !== 'plan' || this.planSeen || !(this.completed || this.fullPlanAsked)) return [];
    this.planSeen = true;
    return ['plan_viewed'];
  }
}
