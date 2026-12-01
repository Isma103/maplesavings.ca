# DECISIONS

Format: context → decision → why → revisit when. Older v1 decisions: `../maplesavings-site-audit/notes/DECISIONS.md` (archived; D5 light theme and D9 `/fr/` subfolder still hold).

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
