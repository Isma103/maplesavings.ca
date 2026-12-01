# PROGRESS: current state and handoff

Older logs: `../maplesavings-site-audit/notes/PROGRESS.md` (v1 → 2.0 → 2.1 history, all live as of 2026-12-01, main 856badc).

## Current state (2026-12-01, session paused at usage limit)
Site 2.1 is live and healthy (all pages 200). This session set up the autonomous dev environment. Nothing user-visible has changed yet.

Done this session (committed):
- `CLAUDE.md` (operating manual) + `.claude/`: 5 subagents (tax-accuracy-reviewer, qa-reviewer, design-reviewer, seo-cro-specialist, growth-strategist), 4 skills (continue-maplesavings, deploy-maplesavings, tax-year-update, visual-review), hooks (SessionStart context + mirroring; pre-push `npm run verify` gate and force-push block; edit guard for the referral code, .env, dist and secrets; tax tests after edits to src/lib or tests). The hooks were unit-tested and verified live (a write containing a wrong referral code was blocked).
- Companion workspace `../maplesavings-site-audit`: bridge `CLAUDE.md` (imports this one) + `.claude/settings.json` (same hooks). Agents and skills are mirrored there at session start.
- `scripts/check-dist.mjs` (post-build gate, negative-tested), plus npm scripts `typecheck` (tsc; `astro check` refuses TS 7), `check:dist` and `verify`.

## Key findings (verified 2026-12-01, don't redo)
- **Hosting risk:** Vercel Terms §4 restrict Hobby to "personal or non-commercial use" and allow projects to be shut down without notice. A referral-income site is commercial. The $0 fix is to move to Cloudflare Pages/Workers (commercial use allowed). The owner must authorize this (Cloudflare Git connection plus DNS).
- **Analytics:** Vercel Web Analytics and Speed Insights are already enabled on the project (`/_vercel/insights/script.js` returns 200), but no page loads them. The plan:
  - (1) Add the Vercel WA script now (pageviews, cookieless, first-party).
  - (2) Use Ahrefs Web Analytics for custom events: free 1M/month, cookieless, `window.AhrefsAnalytics.sendEvent(name, {props:{...}})` with no dashes in prop names. Its data is readable via the Ahrefs MCP. The owner must create the WA project and share its data-key.
  - Fallback: Umami Cloud Hobby (needs a signup).
  - No consent banner is needed for cookieless aggregate analytics. The privacy page must name the tools, what is measured, retention and a privacy contact (Quebec P-39.1 s.3.1/8.2).
- **Privacy bug to prevent:** scenario links carry inputs in the URL hash (`#p=ON&i=65000&r=..&f=..`; read by `savings-calculator.ts:33` and `RoomCalculator.astro:88`). The analytics loader must run after `load`, strip data hashes (containing `=` or digits) and non-UTM query strings with `history.replaceState`, and only then inject providers. Also set Vercel `va('beforeSend')` as a backstop. Every event prop value must match `/^[a-z][a-z_-]{0,39}$/` (no digits, so no amounts).
- **Wealthsimple referral terms** (help article 19646567019035, updated Sep 11, 2026):
  - $25 each.
  - The friend must be a NEW client, a Canadian resident and of the age of majority, and must deposit $100+ from outside Wealthsimple within 30 days.
  - The bonus is paid into a Wealthsimple chequing account (it expires after 90 days without one) and must be held for 180 days.
  - The referrer needs $100 in net deposits.
  - Public sharing is not banned for adult referrals. But the Nov 11, 2026 kids & teens promo says "friends and family only, no strangers, no paid ads". Watch for this reaching the adult terms.
  - Super Referrer (application form) pays $75/referral. The Impact affiliate program gives the referee $25 for a $1 deposit, with stricter per-page disclosure.
  - Don't use Wealthsimple logos, and never call it a bank.
- The site's CTA fine print is correct but omits: new clients, age of majority, chequing payout, 180-day hold. Add them (from `REFERRAL` in `src/lib/site.ts`) and set termsChecked to Dec 1, 2026.
- `check:dist` warnings: 22 titles > 65 chars (province template "X Income Tax Calculator 2026: RRSP & FHSA Savings | MapleSavings" and others), 4 meta descriptions > 165 chars, one 70 KB JS chunk (Motion; consider `motion/mini` or plain rAF).
- Security headers are missing (only HSTS). Plan: add `vite.build.assetsInlineLimit: 0` in astro.config so all scripts are external, then a CSP in vercel.json `headers`: `default-src 'self'; script-src 'self' https://analytics.ahrefs.com; connect-src 'self' https://analytics.ahrefs.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`, plus nosniff, Referrer-Policy strict-origin-when-cross-origin and Permissions-Policy.
- July 2026 GSC export (v1, 28 days): 12 clicks, 273 impressions, average position about 77. Top impressions: "fhsa calculator" (position 81), "fhsa contribution calculator", "2025 tax brackets", "rrsp calculator bc" (47). The site is young with Domain Rating 0, so target long-tail.
- The scheduled-task prompts in `../*/SKILL.md` are v1-era and outdated:
  - site-audit requires an exact disclaimer that v2 pages don't have, so it will produce false failures.
  - backlink-research and reddit-research duplicate each other, and only the reddit one requires disclosure in draft replies.
  - Fix them (and back them up first).
- Old `frontend-design` SKILL.md in `Downloads/Website buidling for tax calculation/` isn't installed and overlaps taste-skill. Not adopted (it conflicts with the kept brand; decision D5).

## Next actions (in order)
1. Restart the session so the project agents register (they don't hot-load when `.claude/agents` didn't exist at start). Then re-run the three audits that were in flight: `tax-accuracy-reviewer` (2026 values incl. PEI 6th bracket [200000, 20%] to confirm, 2027 published values, formulas, copy claims), `design-reviewer` (baseline of production), `seo-cro-specialist` (titles/meta copy, TFSA page brief, referral fine print).
2. Create the remaining docs: `docs/PROJECT.md` (business, audience, architecture, URL inventory = the 31 sitemap URLs + 404, Analytics section), `docs/ROADMAP.md`, `docs/DECISIONS.md` (carry over the still-valid D5/D6-style decisions from `../maplesavings-site-audit/notes/DECISIONS.md`, plus the analytics and hosting decisions above), `docs/METRICS.md` (the July GSC baseline), `docs/TAX-SOURCES.md`, `CHANGELOG.md`.
3. Set Vercel `buildCommand` to `npm run verify`. Add `.github/workflows/ci.yml` (npm ci, verify, e2e). Add Playwright e2e + axe tests (`@playwright/test`, `@axe-core/playwright`, `playwright.config.ts`, `e2e/`).
4. Security headers + `assetsInlineLimit: 0` (see above). Verify there are no CSP console errors on every page.
5. Analytics: `src/scripts/analytics.ts` (event allowlist, hash stripping, DNT/GPC, `?analytics=off` owner opt-out, debug mode). Add `data-track-calc` on calculator roots, debounced `resultShown()` in each render, and referral placement attributes. Add Vercel WA now and the Ahrefs adapter (dormant until the key is set). Update the privacy page. Verify the network payloads in a browser.
6. Referral fine print + disclosure page update (verified conditions above).
7. Tax fixes from the reviewer. SEO title/meta fixes.
8. New `/tfsa-calculator/` page (TFSA room arrives Jan 1; beginner product). Room = annual limits since age 18/2009 (2009–12 $5k, 2013–14 $5.5k, 2015 $10k, 2016–18 $5.5k, 2019–22 $6k, 2023 $6.5k, 2024–26 $7k; cumulative 2026 = $109,000) + prior-year withdrawals − contributions. Verify the 2027 limit first. Use the visual-review skill (2 design passes), tax review and QA.
9. Update the scheduled-task SKILL.md files, then fill in PROGRESS, CHANGELOG and METRICS.

## Blocked on owner
- **Chrome session:** cross-session messages to the `claude --chrome` session were held and expired, because the two sessions run in different permission modes. Approve them there, or start both sessions in the same mode. Needed for GSC data, Revenu Québec checks and dashboard checks.
- **Ahrefs Web Analytics:** create a Web Analytics project for maplesavings.ca in Ahrefs and share the data-key (public) and project ID.
- **Hosting:** approve the move from Vercel Hobby (non-commercial terms) to Cloudflare Pages ($0, commercial OK), or keep Vercel and accept the risk.
- **Referral programs:** decide whether to apply for Wealthsimple Super Referrer ($75/referral) and/or the Impact affiliate program (changes the referral arrangement).
- **Privacy policy:** confirm who is named as the person in charge of personal information (title + contact) for Quebec Law 25.
