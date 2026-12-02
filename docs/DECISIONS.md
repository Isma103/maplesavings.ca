# DECISIONS

Format: context → decision → why → revisit when. Older v1 decisions: `../maplesavings-site-audit/notes/DECISIONS.md` (archived; D5 light theme and D9 `/fr/` subfolder still hold).

## 2026-12-01: The owner keeps the v3 "Maple Hills" look; v4 is new mechanics inside it
Context: v4 first went to a preview with a new identity ("Waymark": one solid colour field per account, Fraunces and Hanken Grotesk, small radii). The owner looked at the v3 preview (Vercel deployment `dpl_oGTQH7UsD9iXAsBVRkDida7ypr8q`, commit a4688f4) and said that is the design to work from, because they really like it.
Decision: the v3 design system is restored as it was (stylesheet, header, footer, hero frame with hills and sun, CTA band, fonts) and every v4 improvement lives inside it: the sentence planner in the hero card, worked sums on the night panel, pre-filled calculators, the TFSA calculator, the accuracy fixes. The account still sets a colour, but only as an accent (`data-world`).
Why: for the identity, the owner's preference is the evidence that matters. The audit findings v4 answered were about mechanics (the answer hidden behind steps, pages opening on $0, sums that didn't add up), not about the look.
Revisit: only if the owner asks. Ask before changing fonts, palette, the hero landscape or the card and pill shapes. The Waymark build is kept only as the local tag `v4-waymark-look` (e8227d7).

## 2026-12-01: The hero card holds the sentence and the answer; the plan is its own section
With the whole plan inside the hero card, the card ran four screens long and pushed the hills off the first screen. The hills are the most recognisable part of the design the owner asked to keep (that reading is ours; the owner spoke about the design as a whole). The card now ends at the answer (account, yearly figure, split bar) and a "See the full plan" button; cost, room check, route, growth and referral follow in a two-column section below (`<Planner part="card">` and `<Planner part="plan">`, one script). Browser tests hold the first screen at 1440x900 and 390x844.

## 2026-12-01: The home page is one sentence, not a wizard
A five-step wizard hid the answer behind four screens and made every "what if" a trip backwards. The sentence shows all four facts at once, opens on a labelled example so the plan is visible before any typing, and recalculates on every change. The first-time-buyer test stays a separate clause that appears only for the home goal. Province starts from the device's time zone and language, on the device, because Ontario was silently wrong for most of the country. Revisit if beginners in testing miss that the underlined words are editable.

## 2026-12-01: The headline counts only the account the plan leads with
An FHSA plan no longer adds a hypothetical RRSP top-up into its headline saving: the RRSP part is shown separately as conditional on room (`leadSave` in `src/lib/plan.ts`). Room can be entered (FHSA room left, RRSP limit) and then caps the plan; a full FHSA or a nil RRSP limit moves the plan to a TFSA. This answers the Codex audit's first priority.

## 2026-12-01: Every sum on screen is built from its rounded lines
Totals are derived from the rounded figures displayed above them (plan, RRSP/FHSA calculator, pay stub, refund, growth), so nothing is ever off by a dollar. `tests/plan-view.test.ts` checks the plan across 4,992 input combinations.

## 2026-12-01: A visitor's numbers follow them for the visit, in session storage
`src/lib/profile.ts` keeps income, province and plan answers in `sessionStorage` so calculators open pre-filled. Session storage is per tab, never sent, and erased when the tab closes, which is why it was chosen over local storage. /privacy/ describes it, and "Start over" / "Forget it" clear it. Province pages keep their own province.

## 2026-12-01: No animation library
Page-to-page navigation uses cross-document view transitions; everything else is CSS (the hills rising in the hero, bars growing, the route line taking the account's colour). Motion's docs were consulted: its `animateView` wraps the same browser API, so the package was removed. Add it back only for something CSS and view transitions can't do.

## 2026-12-01: Astro static + one tax engine (supersedes v1 D1/D2/D11)
All calculators and guides read `src/lib/tax/`. A data fix propagates everywhere and is covered by vitest. Revisit only if the site needs server features.

## 2026-12-01: Brand kept ("Northern ledger")
Warm paper `#f7f5f0`, forest `#134e36`, maple accent, Fraunces + Manrope. Refine, don't replace: a redesign needs evidence (analytics, user testing), not taste.

## 2026-12-01: FHSA room is a year-by-year ledger, not a lifetime total
Codex found that rebuilding room from total deposits restores room that expired under the $8,000 carry-forward cap, which can invite an over-contribution. `src/lib/fhsa.ts` replays each year, and the UI asks for deposits per year and points to CRA My Account for the exact figure.

## 2026-12-01: RRSP savings are conditional unless the deduction limit is entered
Room comes from the prior year's earned income, so current income can't tell us. The calculators take an optional limit; without one, every RRSP saving is labelled "if you have the room", with a first-job warning. Asking everyone for the limit would hurt beginner completion, and an honest conditional label is the compromise.

## 2026-12-01: Credit ordering follows the provincial 428 forms
Non-refundable credits (including donations and Quebec's 8% tuition credit, passed as `*CreditTax`) → Ontario surtax → dividend tax credit → low-income reductions (ON reduction, LIFT, BC, PEI) → Ontario health premium. Credits can't reduce the health premium.

## 2026-12-01: Referral terms live in one place
`REFERRAL` and `REFERRAL_FINE_PRINT` in `src/lib/site.ts` (new clients only, $100 external deposit within 30 days, chequing payout, 180-day hold). Re-check Wealthsimple's terms monthly and whenever CTAs change. Watch for the Nov 2026 kids & teens "friends and family only, no paid ads" wording reaching the adult terms: that would make public-site promotion non-compliant.

## 2026-12-01: Analytics plan (not live yet)
Cookieless only. Vercel Web Analytics for pageviews (already enabled on the project); Ahrefs Web Analytics (free, 1M events/month, cookieless, readable through the Ahrefs MCP) for custom events once the owner creates the project. Events carry no amounts or inputs; data hashes are stripped before any provider loads. No consent banner is needed for cookieless aggregate analytics, but the privacy page must name the tools.

## 2026-12-01: Hosting risk logged, owner to decide
Vercel Hobby terms restrict use to personal or non-commercial, and a referral site is commercial. The $0 compliant option is Cloudflare Pages/Workers static assets; the alternative is Vercel Pro ($20/month). The migration needs the owner to authorize Cloudflare.

## 2026-12-01: Tax years stay separate
Each year has its own `BRACKETS`/`PARAMS` entry. 2027 values go in only as CRA publishes them. Until then, published 2027 limits (TFSA, RRSP dollar limit, YMPE) are exposed separately and never mixed into 2026 calculations.

## 2026-12-01: CSP allows inline scripts because Cloudflare injects them
Production HTML gets Cloudflare's bot-detection snippet (`__CF$cv$params`, different on every request, so it can't be hashed) and the Cloudflare Web Analytics beacon. Blocking them would weaken bot scoring (a past Cloudflare bot rule blocked Googlebot) and disable Cloudflare analytics. So `script-src` has `'unsafe-inline'` plus `static.cloudflareinsights.com`. Our own build still emits no inline scripts (`assetsInlineLimit: 0`), and the CSP still pins third-party origins, denies framing, `object-src` and `base-uri` hijacking. Revisit if Cloudflare offers nonce support or the zone stops injecting scripts.
