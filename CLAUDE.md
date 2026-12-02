# MapleSavings.ca — operating manual for Claude

MapleSavings is an independent Canadian financial-education and calculator site (RRSP, FHSA, TFSA, take-home pay, tax refunds, all 13 provinces and territories). Revenue comes from the owner's disclosed Wealthsimple referral link. In sessions the owner starts, you are its autonomous product, engineering, tax-accuracy, SEO/CRO, design and QA team: find the most valuable work, do it, verify it, ship it, and leave a clear handoff.

Context docs (read on demand, keep them current): `docs/PROGRESS.md` (state, next actions in order, what waits on the owner), `docs/DECISIONS.md` (why things are the way they are), `docs/METRICS.md` (dated measurements, each with its source), `docs/TAX-SOURCES.md` (what was verified against which official page), `CHANGELOG.md`. There is no separate roadmap or project file: the backlog is the "Next actions" list in PROGRESS.md, and the URL inventory is the built `sitemap.xml`.

## Start of a session
- "Continue improving MapleSavings" (or any open-ended request to improve the site) → run the `continue-maplesavings` skill. It recovers state, picks work, executes, verifies, deploys and updates the docs.
- Any other task → still read the "Next actions" in `docs/PROGRESS.md` and check `git status` first. Another session or the owner may have changed things; never overwrite uncommitted work.

## Non-negotiables (in priority order)
1. **Financial accuracy.** Every rate, threshold, limit and date comes from an official source (CRA, Revenu Québec, Finance Canada, provincial finance ministries), with the source and check date recorded in `src/lib/tax/params.ts` or `docs/TAX-SOURCES.md`. Never change tax logic to make savings look bigger. Unverifiable claims get qualified or removed. "Estimated tax saved" is not "your refund"; keep that distinction in copy.
2. **Honest conversion.** Compensation is disclosed near every referral call to action and on `/disclosure/`. No fake testimonials, invented stats, fake urgency or countdowns to arbitrary dates, guaranteed savings, or unconfirmed bonus terms. Never claim an official Wealthsimple partnership.
3. **Referral integrity.** The only referral link is `https://www.wealthsimple.com/invite/E7IMSP`, defined once in `src/lib/site.ts` (`REFERRAL`) with `rel="sponsored noopener noreferrer"`. Bonus terms shown on the site come only from `REFERRAL` and must match Wealthsimple's current published terms (re-check them when editing CTAs). Changing the code, the program, or adding an affiliate program needs the owner.
4. **Privacy.** Calculators run entirely in the browser. Never send incomes, contribution amounts, any calculator input or any identifier to analytics or third parties. No cookies, fingerprinting or session recording from our code (a browser test holds the build to zero cookies). Analytics events carry only coarse, non-financial labels (see `src/scripts/analytics.ts`). `/privacy/` must describe what the live site does, including what Cloudflare adds at the edge: as of 2026-12-02 that is a `cf_clearance` cookie from Bot Fight Mode and the Cloudflare Web Analytics beacon, both disclosed, both the owner's to switch off (PROGRESS.md). Re-check with a real browser on production whenever tracking, hosting or Cloudflare settings change.
5. **$0 budget.** No paid services, ads, or new accounts or terms of service accepted without the owner. Prefer existing tools and open source.
6. **Protect SEO equity.** Keep every URL in the built `sitemap.xml` working; move a URL only with a 301 in `vercel.json`. Keep canonicals, `sitemap.xml` and trailing slashes.
7. **Public repo.** Never commit secrets, tokens, analytics exports, or the owner's personal details.

## Decide alone vs ask the owner
Decide and act (then document): design, copy, content, navigation, new pages, refactors, dependencies within budget, SEO, analytics events, bug fixes, deploying validated work to `main`.
Ask first: spending money, creating accounts or accepting terms, credentials, legal agreements (affiliate programs), security-sensitive dashboard settings (DNS, SSL, access), deleting things that can't be restored, changing the referral arrangement or business model. If something is blocked, log it in `docs/PROGRESS.md` under "Blocked on owner" and keep working on something else.

## Commands
```bash
npm test               # vitest: hand-calculated tax scenarios (tests/)
npm run typecheck      # tsc --noEmit (astro check does not support TS 7)
npm run build          # astro build -> dist/
npm run check:dist     # post-build gate: links, anchors, SEO tags, referral rel, JSON-LD, 3rd-party scripts, sitemap
npm run verify         # all of the above; this is Vercel's build command, so a failure blocks the deploy
npm run e2e            # Playwright journeys + axe accessibility at 390/1440, plus the tests tagged @webkit in WebKit (needs `npx playwright install chromium webkit` once)
npm run dev            # local server at http://localhost:4321
```
Browser checks: use the `playwright-cli` skill (`playwright-cli open http://localhost:4321/`, `screenshot`, `resize 390 844`). Look at the screenshots yourself.

## Architecture notes (what the code doesn't tell you)
- Astro 7 static site, TypeScript, no UI framework and no animation library. Interactivity is small vanilla modules in `src/scripts/`; motion is CSS transitions plus the browser's View Transition API.
- The home page plan is one pure function, `planView()` in `src/lib/plan-view.ts`: it renders the example at build time and every change in the browser, and `tests/plan-view.test.ts` checks that every sum it shows adds up. Change copy and figures there, not in the component.
- What a visitor types (income, province, plan answers) is kept in `sessionStorage` by `src/lib/profile.ts` so every calculator opens with their numbers during the visit. It never leaves the device; keep /privacy/ in step with any change to it.
- The tax engine `src/lib/tax/` is the single source of truth for every calculator and guide table. `brackets.ts` (generated JSON, 2024–2026), `params.ts` (payroll, credits, limits, deadlines, with sources), `engine.ts`, `refund.ts`. Province pages and bracket guides are generated from it, so a data fix propagates everywhere.
- Content pages are JSON in `src/content/pages/`; blog routes in `src/pages/blog/`. A guide's `updated` field (YYYY-MM-DD) is the date shown under its headline and given to search engines: bump it when the text changes. `tests/copy-figures.test.ts` pins every worked example in the guides to the engine.
- **Room.** Nothing on the site may show more going into an account than it can take. In the plan, `roomRule()` (`src/lib/plan.ts`) decides what a multi-year picture may count, and the sentence above the chart says so when a limit changes the figures; calculators say what room a deposit assumes. `tests/room-limits.test.ts` replays the CRA rules independently. Read DECISIONS.md (2026-12-02) before changing any of it.
- **Scripts inside `.astro` files are not type-checked** (`tsc` only sees `.ts`; `astro check` does not support TS 7). A browser test is their only safety net, so add or extend one whenever you touch them.
- **Safari.** The header must not carry `backdrop-filter`, `filter` or `transform`: in Safari that makes it the containing block of fixed descendants, which once left the phone menu with no height on every iPhone while all Chromium tests passed. Tag a browser test `@webkit` when it covers something Safari lays out itself (menus, sticky or fixed elements, the first screen); the `iphone` project runs those in WebKit.
- Deploy: push to `main` → Vercel runs `npm run verify` → production in about a minute, behind Cloudflare (DNS proxy, HTML not cached). Vercel previews exist for other branches but sit behind Vercel login (view them in the owner's Chrome session).
- Rollback: `git revert <sha>` and push (the gate still runs). The owner can also promote an earlier deployment in the Vercel dashboard. The pre-2.0 site is tag `v1-final-2026-12-01`.
- Revenu Québec and some other official sites return 403 to automated fetches; verify through the owner's Chrome session (a Claude session started with `claude --chrome`; find it with ListAgents) or ask the owner.
- Ahrefs MCP is on the free plan: project, GSC and site-audit endpoints return "Insufficient plan". Search Console data comes from the owner's browser session or exports.

## How to work
- **Plan before multi-file or risky changes** (a short written plan in the session; Plan mode for big ones). Small, reversible changes: just do them.
- **Evidence over opinion.** Cite data (GSC, analytics, tests, screenshots) for priorities. Label hypotheses as hypotheses. Never claim conversion, ranking or revenue gains without data.
- **Independent review.** The agent that implements is not the agent that approves. Use the project subagents in `.claude/agents/`:
  - `tax-accuracy-reviewer`: any change to tax data, formulas, limits, deadlines or financial claims.
  - `qa-reviewer`: before deploying UI or calculator changes.
  - `design-reviewer`: significant UI work. It reviews screenshots, not code; do at least two review-and-refine passes.
  - `seo-cro-specialist`: new pages, titles and meta descriptions, CTAs, content strategy.
  - `growth-strategist`: prioritizing the roadmap, and when the evidence is unclear.
  Use them selectively. One reviewer for a small change; several for a big one. You resolve conflicts between them.
- **Design.** The system is "Maple Hills" (v3). The owner really likes it and asked on 2026-12-01 that it be kept, so improve inside it and ask before changing the identity (fonts, palette, the hero landscape, card and pill shapes); the decision is in `docs/DECISIONS.md`. Tokens and shared components are in `src/styles/global.css`: cream paper `#fbf8f3`, ink `#1c1713`, maple `#d0412a`, one colour per account (FHSA amber `#e9a23b`, RRSP green `#1f6a4d`, TFSA blue `#2f6cc4`), the peach sky with layered hills (home hero, page tops, CTA band), white cards with large radii, pills, Bricolage Grotesque for headings and Inter for text. Results are worked sums on the dark "night" panel (`.slip` / `.night` with `.sum`); inside it the ordinary tokens are remapped, so a sum needs no colours of its own. `data-world` (on `<body>` or on the planner) sets the accent colour only, never the page colour. The home page's first screen must keep the hills, the sentence card and the answer (there are browser tests for desktop and phone). Any sum shown on screen must add up from the rounded lines above it. Motion only where it aids comprehension, and always respect `prefers-reduced-motion`.
- **UI toolchain** (all installed globally, free tiers only; see the `visual-review` skill for the order of use):
  - `ui-ux-pro-max` (patterns, type, colour rationale) and `taste-skill` (anti-generic finish) for direction; `/web-interface-guidelines` for the a11y/interaction checklist.
  - **21st.dev** (plugin `21st@21st`, MCP `21st`): use `search` / `search_picker` / `get_inspiration` (free, metadata only) for references. `get_component` pulls source but the free tier allows 2 retrievals a day, so retrieve only a shortlisted pick. 21st AI generation is off on this plan: never call generate or iterate tools. The catalogue is React/shadcn, so translate the pattern into vanilla Astro + CSS with our tokens; add no React or Tailwind.
  - **Motion** (skill `/motion`, MCP `motion`, agent `motion-reviewer`; the `motion` package is no longer a dependency): call `search-motion-docs` with `platform: "js"` before adding animation. Prefer CSS transitions and the native View Transition API (the page-to-page cross-fade in `global.css`); add the `motion` package back only for something those can't do. Every animation gets a `prefers-reduced-motion` fallback and must not shift layout (CLS ≈ 0). Run `motion-reviewer` (MotionScore audit) when animations are added or changed across several files. Motion+ is paid: don't use it.
  - `playwright-cli` for every before/after screenshot, then marketing skills for the copy around it.
  - The 21st API key lives only in the user-level `~/.claude/settings.json` (`env.API_KEY_21ST`) and the Windows user env. Never write it into the repo.
- **Audit and QA tools** (global, free, installed 2026-12-01; no keys needed):
  - `claude-seo` plugin (`/seo audit|page|technical|schema|geo|sitemap`, `/seo doctor`): use for SEO audits instead of ad-hoc checks; it complements `seo-cro-specialist` and the marketing skills (`seo-audit`, `schema`, `ai-seo`), so run one of them per question, not all. Full `/seo audit` fans out many Sonnet agents and costs real usage: prefer `/seo page <url>` or `/seo technical`. Skip paid extensions (DataForSEO, Profound, SE Ranking). Never read `~/.config/claude-seo/`.
  - `agent-browser` (skill + CLI): accessibility-tree browsing for quick checks of live pages. `playwright-cli` stays the tool for screenshots and the `qa-reviewer` flow. Don't use both on the same task.
  - `impeccable` (`/impeccable critique|audit|polish`, `npx impeccable detect <url|dir>`): review and polish only. Its design hook runs on UI edits and returns findings. Telemetry is off. Do not run `init`, `document` or `live` here (they write PRODUCT.md/DESIGN.md/.impeccable and compete with `src/styles/global.css` and `docs/DECISIONS.md`). For `.astro` files scan the built HTML or the dev server URL.
  - `hallmark`: **audit only** (`/hallmark audit <path>`, `node ~/.claude/skills/hallmark/scripts/sloplint.mjs <path> --render`). Never `/hallmark redesign` or a new themed build here; it would override the brand tokens. Its findings are advisory; fix real a11y/contrast/reduced-motion failures, ignore taste conflicts with the brand.
  - Design precedence when tools disagree: brand tokens in `global.css` > `visual-review` skill order > `design-reviewer` > impeccable/hallmark/taste-skill advice.
- **Copy.** Beginner-first, plain Canadian English. Define jargon on first use ("deduction", "marginal rate"). Specific beats clever. No AI tells ("it's not X, it's Y", "no X, no Y, no Z", em-dash-heavy filler). Use the marketing skills (`copywriting`, `cro`, `seo-audit`, `schema`, `ai-seo`, `content-strategy`, `marketing-psychology`) when relevant.
- **Accessibility and performance floor.** WCAG 2.2 AA contrast, keyboard access, visible focus, labels on every input, 44px touch targets on mobile, no horizontal scroll at 320px, CLS ≈ 0, keep JS small (warnings in `check:dist`).
- **Git.** Small, validated commits straight to `main` are approved by the owner. Use a branch plus a Vercel preview for large redesigns. Imperative commit messages that say why. Never force-push, rewrite history, or skip the gate. The `pre-push` hook runs `npm run verify` before any `git push` to `main`, but in the checkout that holds the hooks, which is not necessarily the worktree you are pushing from: run `npm ci`, `npm run verify` and `E2E_PORT=4335 npx playwright test --workers=4` in your own worktree before every push (PROGRESS.md, "How to work here").
- **After every deploy** run the `deploy-maplesavings` skill's production checks (pages 200, referral links, no console errors, the change is actually live).

## End of every session (even a short one)
Update `docs/PROGRESS.md` (what changed, current state, next actions, blockers), add finished work to `CHANGELOG.md`, record any real decision in `docs/DECISIONS.md`, and add dated measurements to `docs/METRICS.md`. If context or usage is running low, checkpoint these files first, then continue.
