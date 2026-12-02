# PROGRESS: current state and handoff

Older logs: `../maplesavings-site-audit/notes/PROGRESS.md` (v1 → 2.0 → 2.1 history, all live as of 2026-12-01, main 856badc).

## v4: merged to `main` on 2026-12-02 (worktree `../maplesavings-v4`, branch `v4-fable`, identical to `main` at the merge)
Started 2026-12-01 from `v3-reinvention` @ a4688f4 plus a snapshot of that checkout's uncommitted fixes (first commit on the branch). It was merged to `main` on 2026-12-02 on the owner's instruction (fast-forward, no force-push). The `v3-reinvention` checkout (`../maplesavings.ca`) was never touched: it still holds another session's four uncommitted files (CLAUDE.md, src/lib/plan.ts, src/lib/site.ts, tests/plan.test.ts), which are byte-identical to the first v4 commit and superseded by `main`, and it is behind `main`. Work in a git worktree off `origin/main`, not in that checkout, and read the repo manual from the worktree (the copy imported by the companion folder is stale). Note the push gate (`.claude/hooks/pre-bash-gate.mjs`) verifies the repo that holds the hooks, which for a session started in the companion folder is that stale checkout, so run `npm run verify` and the browser suite in your own worktree before every push.

**Production deploy, 2026-12-02:** `main` fast-forwarded 4670466 to c547c77; Vercel production deployment `dpl_76oMDzGzkk8an2PkSZ3rE6FSkMYx` was READY about 35 seconds after the build started. Checked live: 19 URLs return 200 (the calculators, two province pages, guides, legal pages, sitemap, robots, social image); the sitemap has 32 URLs (the 31 before plus /tfsa-calculator/, none removed); the referral code appears three times on the home page, each `rel="sponsored noopener noreferrer"`; no `noindex`; the CSP, nosniff, referrer-policy and HSTS headers are present; a real browser at 390 and 1440 saw no console errors and no failed requests, a change in the sentence moved the plan from an FHSA to an RRSP, and the RRSP, FHSA, TFSA, take-home pay and growth calculators showed figures. Rollback target if ever needed: Vercel `dpl_7aD9qR3PHFM8MvenA9jmvx2qLyzE` (commit 4670466), which the owner can promote in the dashboard, or `git revert` and push.

**Known defects, reported by the owner on 2026-12-02 (shipped with this merge; fix first):**
1. **The FHSA growth picture ignores the $40,000 lifetime limit.** Home page plan, FHSA, 10 years: "$8,000 a year for 10 years is $80,000 from you. If it earned 5% a year it would be about $100,623…". The account cannot hold $80,000 of deposits. Code: `projectSavings` in `src/lib/plan.ts` and the growth text in `src/lib/plan-view.ts` (the `overLifetime` caveat exists, but the figures do not stop at the cap). Look for the same class of error elsewhere (RRSP above its limit, TFSA above its room).
2. **The "Calculators" menu in the header is cut off at the bottom of the screen**, so the last item (Investment growth) cannot be reached on laptop-height windows. `.mega` in `src/components/Header.astro` hangs under the sticky header and grows with its eight items; it needs a maximum height with its own scroll, or a denser layout.

**The owner's steer (2026-12-01): keep the v3 "Maple Hills" design.** v4's first build changed the identity ("Waymark"). The owner pointed at the v3 preview and said that is the design to work from. The look was restored, and v4 is now new mechanics inside it. Ask before changing the identity (DECISIONS.md). The retired look exists only as the local tag `v4-waymark-look`.

What v4 is (details in DECISIONS.md and CHANGELOG.md):
- **Design system** (`src/styles/global.css`): the v3 stylesheet, plus one block of v4 components in the same language: `Masthead.astro` page tops on the sky, `div.tool` (form card beside the result), the night panel (`.slip` / `.night`) with its token remap, worked sums (`.sum`). `data-world` sets an accent colour only.
- **Home** (`Planner.astro` in two parts, `src/scripts/planner.ts`, `src/lib/plan-view.ts`): `part="card"` is the sentence and the answer in the hero card; `part="plan"` is the section under the hero (cost, room, route, growth, referral). The example is rendered at build time by the same `planView()` the browser uses. The first screen must keep the hills and the answer (browser tests at 1440x900 and 390x844).
- **Plan logic** (`src/lib/plan.ts`): room-aware (`fhsaRoom`, `rrspRoom`); the headline counts only the lead account (`leadSave`). `projectSavings()` for the growth range.
- **Session profile** (`src/lib/profile.ts`): income, province and plan answers in `sessionStorage` (key `ms:you:1`), read by every calculator, each with "Forget it" (`src/scripts/you-note.ts`). Disclosed on /privacy/.
- **Tests**: `npm test` (102), `E2E_PORT=4335 npx playwright test` (76 pass, 6 skipped by viewport; the port variable avoids another checkout's server). CI on GitHub runs both on every push to the branch.
- **Preview**: Vercel builds every push to a branch; the alias `project-9r14e-git-<branch>-ws-ref.vercel.app` points at the latest (behind Vercel login, `noindex`). Production is `main`.
- **Reviews (2026-12-01)**: tax accuracy (findings applied), QA (pass with notes, all applied), design (6.5 to 8 out of 10 before its eight findings were applied; details in the v4 CHANGELOG entry). None of the three has re-reviewed the final build.
- **Before/after screenshots**: `../maplesavings-site-audit/notes/v4-transformation/before` and `after`.
- Dev server for this worktree runs on 4322 when 4321 is taken by another session.

Open items for v4 are listed at the end of CHANGELOG.md's v4 entry.

## Current state (2026-12-01, session 2, all live at 680f9cc)
- Codex audit: all 7 findings validated against official sources and fixed, plus 2 the reviewer found (BC 2025 brackets, federal 33% donation split) and its follow-up notes (PEI senior add-on, FHSA room after an over-contribution, 75% donation cap). The tax reviewer gave PASS WITH NOTES; those notes are now fixed. 56 tests.
- Live and verified on production (2026-12-01): all pages 200, 0 console errors on 8 pages, FHSA ledger $8,000 (Codex case), ON dividends $0/$300, referral rel=sponsored, security headers present.
- Analytics: Vercel Web Analytics script loads (same-origin; URL reduced to path). Cloudflare Web Analytics is also on (zone auto-injection); its beacon already strips the query and hash. Vercel sends no pageview under Playwright (automation detected); confirm in the Vercel dashboard after real visits.
- CSP: Cloudflare injects a per-request bot snippet, so script-src needs 'unsafe-inline' (DECISIONS.md).
- Vercel build command = npm run verify (typecheck now runs astro sync first; the first deploy failed on a clean checkout and production correctly kept the old build).
- Vercel tooling for the owner: CLI 68.2.0 logged in as contactismailchahdi-1888; vercel-plugin installed (Claude Code + VS Code, loads after restart); Vercel MCP added at user scope (needs /mcp authentication).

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
1. Vercel MCP is connected (team slug ws-ref, project project-9r14e) and analytics is recording. Check pageviews weekly in METRICS.md. Read Vercel build logs with `vercel inspect <deployment> --logs` (CLI is logged in).
2. Human checks done 2026-12-01 (see TAX-SOURCES). Around 2026-12-15, re-check GSC indexing for /fhsa-calculator/ and the guides (requested 2026-12-01). Add tax year 2027 to the engine when T4127 January 2027 publishes (tax-year-update skill).
3. Analytics: src/scripts/analytics.ts (event allowlist, hash stripping, no amounts), Vercel Web Analytics now (already enabled on the project; script path /_vercel/insights/script.js is same-origin so the CSP allows it), Ahrefs adapter dormant until the owner shares a data-key. Update the privacy page.
4. Playwright e2e + axe suite (`e2e/`, `npm run e2e`) and a GitHub Actions CI workflow.
5. SEO: shorten the 22 titles over 65 chars (province template first) and the 4 long meta descriptions. The seo-cro-specialist audit was interrupted last session: re-run it.
6. New /tfsa-calculator/ (TFSA room since 18/2009, the $7,500 2027 limit is confirmed); visual-review skill with 2 design passes.
7. Baseline design review (design-reviewer) of production; beginner UX improvements. Use the 21st.dev MCP and Motion where they help.
8. Update the outdated scheduled-task SKILL.md files in the sibling folders.

## Blocked on owner
- **Chrome:** works in VS Code once the owner adds it with @browser; use "Browser 1" (deviceId e7fcdb75…).
- **Ahrefs Web Analytics:** create a Web Analytics project for maplesavings.ca in Ahrefs and share the data-key (public) and project ID.
- **Hosting:** approve the move from Vercel Hobby (non-commercial terms) to Cloudflare Pages ($0, commercial OK), or keep Vercel and accept the risk.
- **Referral programs:** decide whether to apply for Wealthsimple Super Referrer ($75/referral) and/or the Impact affiliate program (changes the referral arrangement).
- **Privacy policy:** confirm who is named as the person in charge of personal information (title + contact) for Quebec Law 25.
