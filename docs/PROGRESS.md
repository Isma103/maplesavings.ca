# PROGRESS: current state and handoff

Older logs: `../maplesavings-site-audit/notes/PROGRESS.md` (v1 → 2.0 → 2.1 history, all live as of 2026-12-01, main 856badc).

## Current state (2026-12-01, session 2)
- Codex financial audit (`../maplesavings-site-audit/CODEX-TAX-REVIEW.md`): all 7 findings independently validated (6 confirmed, PEI partly) and fixed, plus 2 new ones (BC 2025 brackets, federal 33% donation split). See CHANGELOG.md, DECISIONS.md and docs/TAX-SOURCES.md. Tests: 54 passing.
- Also done: referral fine print centralized (`REFERRAL_FINE_PRINT`), CSP and security headers in vercel.json (scripts are never inlined: `assetsInlineLimit: 0`), Vercel build command is now `npm run verify`.
- Deploy status: see the latest CHANGELOG entry and git log. If the last commit is not on origin/main, run the deploy-maplesavings skill.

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
1. If not yet done: push, verify production (headers present, CSP shows no console errors, calculators work). Roll back with git revert if the CSP breaks anything.
2. Human checks in docs/TAX-SOURCES.md (Quebec tuition 8% and donation rates, PEI page, CPP 2027 enactment). Add tax year 2027 to the engine when T4127 January 2027 publishes (tax-year-update skill).
3. Analytics: src/scripts/analytics.ts (event allowlist, hash stripping, no amounts), Vercel Web Analytics now (already enabled on the project; script path /_vercel/insights/script.js is same-origin so the CSP allows it), Ahrefs adapter dormant until the owner shares a data-key. Update the privacy page.
4. Playwright e2e + axe suite (`e2e/`, `npm run e2e`) and a GitHub Actions CI workflow.
5. SEO: shorten the 22 titles over 65 chars (province template first) and the 4 long meta descriptions. The seo-cro-specialist audit was interrupted last session: re-run it.
6. New /tfsa-calculator/ (TFSA room since 18/2009, the $7,500 2027 limit is confirmed); visual-review skill with 2 design passes.
7. Baseline design review (design-reviewer) of production; beginner UX improvements. Use the 21st.dev MCP and Motion where they help.
8. Update the outdated scheduled-task SKILL.md files in the sibling folders.

## Blocked on owner
- **Chrome session:** cross-session messages to the `claude --chrome` session were held and expired, because the two sessions run in different permission modes. Approve them there, or start both sessions in the same mode. Needed for GSC data, Revenu Québec checks and dashboard checks.
- **Ahrefs Web Analytics:** create a Web Analytics project for maplesavings.ca in Ahrefs and share the data-key (public) and project ID.
- **Hosting:** approve the move from Vercel Hobby (non-commercial terms) to Cloudflare Pages ($0, commercial OK), or keep Vercel and accept the risk.
- **Referral programs:** decide whether to apply for Wealthsimple Super Referrer ($75/referral) and/or the Impact affiliate program (changes the referral arrangement).
- **Privacy policy:** confirm who is named as the person in charge of personal information (title + contact) for Quebec Law 25.
