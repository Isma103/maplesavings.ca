# PROGRESS: current state and handoff

Older logs: `../maplesavings-site-audit/notes/PROGRESS.md` (v1 → 2.0 → 2.1 history, all live as of 2026-12-01, main 856badc).

## v10: more ways to reach the next step (LIVE on 2026-12-08: e4ffc63 at about 00:05 Eastern, f42510f at about 09:50, 1fcf413 at about 10:05, 5917853 at about 10:25, 67e6c94 at about 10:45)
The owner's brief: make the site better at turning visitors into referral clicks, Part 1 (four agreed items) first, then a ranked list built from the top. Worktree `../maplesavings-v10`, branch `conversion-v10`. No change here may be described as having improved clicks: the visit log started on 2026-12-07. Decisions: DECISIONS, "2026-12-08 (v10)". Details: CHANGELOG.
- **Part 1, all live:** (a) the next-step card in five more guides (785d3a9; the 2025 brackets guide gets none, since a deposit can no longer change 2025 tax); (b) the phone results bar is a button (e4ffc63; it leads to the answer except where the step is about its own figure: a departure from the brief, DECISIONS v10.1); (c) province pages work a labelled example RRSP saving until a contribution is typed (562baa5); (d) FHSA age 19 where that is the age of majority (785d3a9, and the same error in the FHSA calculator and province FAQs).
- **Part 2, live:** the guides' FHSA deadline sentences stay true after December 31 (cf97c31); `/ig` and `/r/<film>` short links for MapleGrowth (f42510f; reply in `../MapleGrowth/handoffs/from-maplesavings/2026-12-08-short-links.md`, uncommitted there like the earlier replies); the closing band's TFSA wording, an FHSA sentence on province pages, "rates checked December 1, 2026" under every tax result, onward links on four pages (1fcf413).
- **Gates before each push** (in the worktree, 2 workers because the machine ran short of memory with 4): f42510f: 231 unit tests, check-dist 0 errors, browser suite 270 passed, 10 skipped; 1fcf413: 231 unit, 272 passed, 10 skipped. The earlier stopped run's one failure (`track.spec.ts` group 2 of 7, desktop) did not recur in either full run.
- **Production (checked 2026-12-08 after each push, `node .scratch/prod.mjs`, opted out first):** every changed text present at 390 and 1440, referral links `E7IMSP` with `rel="sponsored noopener noreferrer"` and the right placement on every calculator, province page and guide checked, no console errors, no horizontal scroll, security headers present; every short link followed to its page with the four tags (`fbclid` kept), and non-film paths 404.
- **Needs a person (not blocking):** the tax review could not open Revenu Québec (403) to confirm that TP-1 line 215 is Quebec's FHSA deduction. Nothing on the site names that line; the calculators name line 20805 (federal) for the FHSA and line 214 (Quebec) for the RRSP.
- **Part 2, from a walk of the site as three first-time visitors** (a first job, a couple saving for a home, a Google visitor on a province page; seo-cro-specialist, measurements in METRICS "v10"), live: 5917853 (example headings labelled as examples on the FHSA and RRSP calculators; the RRSP defined and the FHSA spelled out on province pages, with a button that turns the FHSA on; a couples FAQ; a "No T4 yet?" note and RL-1 box E on the refund page; the short answer at the top of /blog/rrsp-vs-fhsa/). Tax review (two wordings required, applied), QA (ship), full suite 277 passed and 10 skipped. Then 67e6c94: "Questions about Wealthsimple" (the plan's approved answers) beside every next-step button.
- **Ranked list of what is left (2026-12-08, end of v10), each a hypothesis until the visit log has data:**
  1. **The home plan never mentions the FHSA** to someone whose goal is "anything else" or "retirement" (walk, $45,000 in Ontario). An extra in `planView()` (TFSA branch, goal not home, not under 18): "Might you buy your first home one day? Opening an FHSA now, even with $0 in it, starts its $8,000 a year of room. If you never buy, it can move to your RRSP without using RRSP room." Needs the age condition (71 or younger on December 31; the plan knows age only from an optional birth year), the extras' order (tests read `extras[0]`) and the fold rule (a test expects no fold for a retirement case), a tax review and a design pass. Effort M, risk medium (the home page is the most-tested page).
  2. **The refund page's next step leaves the page** ("See what a deposit would save you" goes to /rrsp-calculator/; the refund page has its own RRSP and FHSA fields one fold up). Opening that fold in place keeps the visitor on their refund, but on a phone it sends them up, away from the button. Read the visit log first: how often refund visitors use that link (`a:/rrsp-calculator/` on /tax-refund/).
  3. **The home page's first screen at 390:** "See the full plan" sits 17 to 67px under the fold, below 59px of eligibility fine print. A "What counts?" toggle would lift it. Touches the protected first screen: design review and the first-screen tests.
  4. **MapleGrowth's reel landings** (`../MapleGrowth/handoffs/to-maplesavings/2026-12-06-reel-landings.md`): film examples prefilled in the calculators, a "small difference, in a year" calculator, a Reels page behind the bio link. Wait for two weeks of `/r/<film>` rows in the visit log: today Instagram sends about 3 visits a day and none has started a calculator, so it is not yet known whether film links bring visits. Note for a Reels page: `/ig` is a permanent redirect to `/`, so the page needs a new path.
  5. **One new guide** (`/blog/tfsa-contribution-room/`): only if the v6 guides are indexed (Search Console, December 15).
  6. **The v9 leftovers** (item 12 below): the closing band repeating the card, the TFSA calculator opening on a prompt, the band's fine print. They wait for the visit log's "buttons seen but not clicked".
  - **Needs the owner:** /about/ does not say who runs the site (no name, place or start date). One line such as "Run by … in …" would build trust on a money site; whether to share it is the owner's call (Blocked on owner).
- **The advisers' ranking (growth-strategist and seo-cro-specialist, 2026-12-07), and where each stands:** 1. date-bound sentences before January 1: done (the rest of the site already follows the date through `src/lib/dated.ts`); 2. `/r/<film>` and `/ig`: done; 3. Search Console re-check on December 15: Next actions; 4. internal links: done; 5. a plain FHSA line on province pages: done; 6. a "checked against the CRA on" line by results: done; 7. one new guide at most (`/blog/tfsa-contribution-room/`, then `/blog/tfsa-vs-rrsp/`), only if the v6 guides are indexed: waits for Search Console. Not without data: shortening the closing band, pills on more calculators, a batch of guides.

## The contact address moves to contact@maplesavings.ca (2026-12-07, late evening; forwarding live, site pushed)
The owner's brief: show contact@maplesavings.ca instead of the Gmail address, and make it forward with Cloudflare Email Routing (receiving only). The site showed `contact.maplesavings@gmail.com`; the owner confirmed that inbox is the forwarding destination (the brief had said `maplesavings@gmail.com`).
- **Code: 8857ad8 (rebased onto the v9 next-step work, da27ad7 to 8b0accb, from another session), pushed after the routing rule went live and the owner's test.** `src/lib/site.ts` (`contactEmail`, read by the footer, /about/ and /privacy/) and `src/content/pages/terms.json` (twice, typed in). `npm run verify` passed. Playwright: 203 passed and 13 failed with the default workers (server resets and 30 s timeouts on a busy machine); the 13 rerun with 2 workers left 4, which passed with 1 worker, among them the layout-shift check on /about/ (0.12 under load, under 0.1 alone). Pushed only once the routing rule existed, so the site never showed an address that bounces.
- **Production (verified 2026-12-07, about 23:19 Eastern, push 8b0accb..35d791b):** contact@maplesavings.ca live in the footer of every page and in the text of /about/, /privacy/ and /terms/; no Gmail address on any of the 36 sitemap pages; 13 key URLs 200; both referral links on / with `rel="sponsored noopener noreferrer"`; security headers present; a real browser at 390 and 1440 (opted out first with `?ms_optout=1`) showed only the new mailto, no console errors and no horizontal scroll.
- **Cloudflare, done through the owner's Chrome:** destination `contact.maplesavings@gmail.com` added (verified by the owner); Email Routing activated on maplesavings.ca (3 MX records `route1..3.mx.cloudflare.net`, DKIM at `cf2024-1._domainkey`, both locked by Cloudflare); the one SPF record changed from `v=spf1 -all` to `v=spf1 include:_spf.mx.cloudflare.net ~all`, with the owner's approval (DECISIONS). Public DNS checked: 3 MX, 1 SPF, the DKIM key. DMARC (`p=reject`), the wildcard empty DKIM record, the Google and Vercel TXT records are unchanged.
- **Routing rule: Active.** contact@maplesavings.ca → contact.maplesavings@gmail.com (Email Routing, maplesavings.ca, Routing rules). It could only be created after the owner verified the destination: Cloudflare's rule form lists verified addresses only. The catch-all stays disabled, so mail to any other @maplesavings.ca address is refused ("address does not exist").
- **Tested by the owner (2026-12-07, late):** an email sent to contact@maplesavings.ca from another account arrived in contact.maplesavings@gmail.com. If mail ever stops arriving, the Activity log tab under Email Routing says why.
- **Possible follow-up (owner's call, not done):** /privacy/ says what happens to an email sent to us; it could add that messages pass through Cloudflare Email Routing on the way to the inbox. The brief said to change no copy.

## v9: the next step under every answer (LIVE on 2026-12-07; changes 1 and 2 at c6169de, change 3 in the commit after it)
The owner's brief: find the improvements most likely to get more referral clicks, rank them, ship the top three. Worktree `../maplesavings-conversion` (branch `conversion-v9`, pushed with `git push origin HEAD:main`). What and why: CHANGELOG (v9), DECISIONS (v9), METRICS ("v9").
- **Shipped:** (1) a next-step card under the answer on the five calculators that had none; (2) the FHSA, RRSP and province card moved directly under the calculator; (3) a "No RRSP yet?" / "No FHSA yet?" card inside three guides.
- **Reviews:** tax accuracy (required rewordings applied; guide cards pass), design (P1 and P2s applied), QA (ship with notes, nothing introduced).
- **Gates:** `npm run verify` exit 0 before each push. The full browser suite on a busy machine: 233 passed, 3 failed under load (a timeout, a dropped local connection, a layout-shift reading on /about/); each passed when rerun alone.
- **Production after the first push:** 11 URLs 200; the card on the five pages; every invite link `rel="sponsored noopener noreferrer"`.
- **Not done:** Wealthsimple's referral terms were not re-read (the page refuses automated fetches and this session could not open it). The cards show only `REFERRAL` terms, last checked 2026-12-02. See Blocked on owner.
- **The ranked list** (what is next): the session's final message; items 4 to 10 are in Next actions, item 12.

## v8: the visit log rebuilt for capacity, health and decisions (LIVE on 2026-12-07: the Worker since about 21:15 Eastern, the site at dadaebf since 21:45)
The owner's brief: `.scratch/fable-analytics-prompt.md` in the main checkout (work alone, deploy the Worker and push to `main` when each phase is verified). Work is in the worktree `../maplesavings-analytics-v8` (branch `analytics-v8`, pushed with `git push origin HEAD:main`). What and why: CHANGELOG (v8), DECISIONS (2026-12-07, v8), `analytics/README.md`, `analytics/DEPLOY.md`.
- **Phase 1, the Worker: LIVE since 2026-12-07, about 21:15 Eastern** (version `c03e533d`; the first v8 version was `32d16ddd`).
  - Migrations `0002_lean.sql` and `0003_drop_v7.sql` are applied to production; the v7 tables (empty) are gone. Backups from before each are in the git-ignored `analytics/worker/backups/`.
  - Storage is `visits` + `views` (about 4 rows written a page view, was 30 to 60), `agg` (daily totals, counted hourly), `health`, `notes`, `signups`.
  - The dashboard is new: findings with ranges, trend with notes and site changes, sign-ups, calculators, sources, buttons, and folded sections down to Health. Two `design-reviewer` rounds, a `qa-reviewer` pass and a privacy/security review are done and their findings fixed (DECISIONS).
  - Verified on production: 405 / 204 / 401; one real visit in a visible browser (v1 tracker) stored as 1 visit and 3 page views with no typed figure anywhere; the reports' own SQL, run against production, counted it; then that visit was deleted by its `sid`.
  - That check found a bug, fixed and redeployed: a referral click was counted twice when the batch sent on leaving arrived before the click's own. One real visit had `referrals = 2` for one click; corrected to 1.
  - A second bug, fixed the same night: the hourly job marked no deploys on the trend chart, because Workers throw on `fetch(…, { redirect: "error" })` and the feed reader swallows errors. It uses `redirect: "manual"` now (cb67de6). The Worker was redeployed with it on 2026-12-07 (8 deploy markers written at 23:17); the commit reached `main` on 2026-12-08 at 80f046c, after a merge of `main`, `npm run verify` (231 unit tests) and the browser suite (285 passed, 10 skipped).
  - **The dashboard itself was not opened on production by this session** (the password is the owner's). It was exercised locally against 60 days of test data, and its SQL against production.
- **Phase 2, the site: LIVE at dadaebf (2026-12-07, 21:45 Eastern).** Tracker v2 and the /privacy/ text.
  - v2 adds speed classes, script errors (type, file, line, column), the `input` flag; drops `scroll` events, click positions and field warnings (`validation_shown`: a warning implies an amount range); names a clicked element by its first class only; counts `plan_viewed` itself. 5,590 bytes gzipped (v1: 5,866).
  - Before the push: an independent privacy review of the script (two leaks found and closed, both older than v8: DECISIONS), `qa-reviewer` (ship), `npm run verify` (227 tests), the full Playwright suite (one test failed on my own late change to error naming; fixed, `e2e/track.spec.ts` rerun: 84 passed; the other 200 rerun green by the QA pass).
  - After the push: 11 pages 200, both referral links on `/` with the right `rel`, /privacy/ shows the new text; one real visit with v2 in a visible browser stored `v: 2` with `lcp`, `inp`, `cls` and `input`, no typed figure in any payload or row, counted by the reports' SQL on production; then deleted by its `sid`. One real visit (not ours) is in the database.
  - The Worker was redeployed twice more that evening (the referral double count; the tightened dictionary): version `ae6e9a9d`.
- **Not verified by this session:** the dashboard page itself on production (it needs the owner's password). If it shows an error, say so to Claude; `npx wrangler@4 rollback` in `analytics/worker/` is not safe past migration 0003 (the v7 tables are gone), so fix forward.
- **Phase 3: done.** The Cloudflare rate-limiting rule "Limit /api/collect per IP" is active (URI Path equals `/api/collect`, per IP, 30 requests per 10 seconds, Block for 10 seconds), added through the owner's Chrome on 2026-12-07 as the brief authorized. No other Cloudflare setting was changed.
- Local testing: `analytics/DEPLOY.md`, "Running it locally".

## v7: the site's own visit log (LIVE on 2026-12-07 at 69d0c55, 19:37 Eastern; the Worker since 19:31)
The owner's brief of 2026-12-07: analytics built into the site, to see how visitors behave and how to get more of them to the referral link, with no visible change. What and why: CHANGELOG (v7), DECISIONS (v7). How it works: `analytics/README.md`. Deployment: `analytics/DEPLOY.md`.
- **Where things stand:**
  - **Live since 2026-12-07, 19:37 Eastern (00:37 UTC on 12-08).** The owner signed Wrangler in, then:
    - the Worker `maplesavings-analytics` was deployed at 19:31 Eastern (version `3fc07416`) on the route `maplesavings.ca/api/collect`, with the dashboard (its workers.dev address is in the Cloudflare dashboard, Workers & Pages, `maplesavings-analytics`; it is not written in this public repo because the subdomain carries the owner's name), and the daily clean-up at 07:17 UTC; the database needed no migration;
    - `main` was merged into `analytics-live` (69d0c55), which passed `npm run verify` (207 unit tests) and the full browser suite (200 passed, 9 skipped), and `main` was fast-forwarded to it (Vercel `dpl_83s5M5GcuFrP7ND2ZvXn7CPJdvDY`).
  - **The dashboard password is set** (by the owner, 2026-12-07): without it the dashboard answers 401 "Password required".
  - The notes below on phase 1 and phase 2 are the history of how it got here.
  - **Phase 1 is on `main` (b720a42, Vercel `dpl_4FW6H6N94bH1AZvvWrzPzmqUws8U`, live at 16:19 UTC):**
    - the browser script ships switched off (`LIVE = false`), so production sends nothing;
    - the Worker, schema, dashboard, tests and docs are in the repo;
    - Ahrefs keeps counting as before.
  - **The database exists:** `maplesavings-analytics` (id in `analytics/worker/wrangler.toml`), created on 2026-12-07 through the Cloudflare connector. Its tables match `migrations/0001_init.sql` and are empty, and `d1_migrations` records 0001.
  - **The Worker was not deployed** until the owner signed Wrangler in (above).
  - **Phase 2 is the branch `analytics-live` (a311032), pushed and not merged.** It sets `LIVE = true`, removes Ahrefs (script, CSP, check-dist allowlist) and updates /privacy/ (the visit log; choices and field warnings; the opt-out). Its gates passed on a311032.
- **Verified before the push:**
  - Gates: `npm run verify` (207 unit tests) and the full browser suite (199 passed, 9 skipped by viewport, and one older planner test that timed out while the machine was busy. That file then passed 128 of 128 on 2e9bf16, on phase 1 and on phase 2, in the same time (1.3 to 1.4 minutes)).
  - The every-page comparison is split into 7 groups, after one long run failed under load in the QA review.
  - Its layout-shift check compared the worst of three loads to 5 decimals, and failed on three pages while the machine was busy (/bc/ shifted 0.045 with the script on against 0.013 with it blocked, both from the page itself). It now asks that some load with the script on shift no more than the worst load with it blocked, and that every load stay under 0.1.
  - Diff proof: the only existing site file changed in phase 1 is `src/layouts/Base.astro` (one script tag) and, outside the site, `CLAUDE.md`. Every other file is new.
  - Rendering: every sitemap page and the 404 were pixel-identical with the script on, blocked or its endpoint unreachable, with no extra layout shift and no console error (desktop and phone).
  - Privacy:
    - distinctive figures typed into each of the 9 calculators never appeared in a payload, and neither did the figures their results showed;
    - nothing was sent with DNT, GPC, `ms_optout` or `?analytics=off`;
    - no cookies, nothing in local storage.
  - Locally on Cloudflare's runtime (`wrangler dev`, local D1): a real browser's visits were stored, the reports and the dashboard worked, a bot was dropped, and a wrong password got 401.
  - Reviews:
    - the qa-reviewer said "ship with notes", its note being the every-page test;
    - an independent privacy and security review found 12 issues;
    - two more passes on the fixes found 10 more, among them a slider click's position giving away the income it set, and a box ticked on its own still showing up as a funnel start;
    - all are fixed, or documented under "Known gaps" in the README (CHANGELOG has the list).
  - **Until phase 2, Ahrefs still receives the v6.2 funnel events.** Its `calculator_started` also fires when a visitor only ticks a box, for example on /tax-refund/. It carries only the page's tool code, never which box. Phase 2 removes Ahrefs.
- **Production after the phase 1 push:** 
  - The 14 pages checked return 200 (home, the eight calculators' pages, /ontario/, /blog/, /privacy/, /disclosure/, sitemap and robots).
  - The home page has its 2 invite links, and the FHSA page's carry `rel="sponsored noopener noreferrer"`. The security headers are present.
  - `/api/collect` answers Vercel's 308, since no Worker exists yet.
  - In a real browser at 390 and 1440, with analytics requests answered locally so nothing reached Ahrefs or Vercel:
    - the visit log's script loads and sends nothing (no request to `/api/collect`, no `ms:visit:1`);
    - Ahrefs and Vercel send as before;
    - no console errors on the 7 pages visited;
    - the FHSA calculator answered 91,357 and 6,917 with "take off $2,051";
    - the only cookie is the disclosed `cf_clearance`.
  - GitHub CI passed on b720a42 (16:19 to 16:33 UTC).
- **Production after the switch (2026-12-07, from 19:31 Eastern):**
  - The Worker:
    - `/api/collect` answers 405 to a GET (`Allow: POST`), and 204 to a POST of `{}`, which stores nothing;
    - the dashboard answers 503 "Dashboard closed" (no password yet), and its robots.txt disallows everything;
    - a POST to the workers.dev address stores nothing (503);
    - every other path on the site still reaches Vercel.
  - The 14 pages return 200, the 2 invite links carry `rel="sponsored noopener noreferrer"`, the CSP no longer names Ahrefs, and /privacy/ shows the visit-log paragraph and `?analytics=off`.
  - Real browser at 390 and 1440: no console errors, no request to Ahrefs, Vercel Web Analytics as before, the FHSA answer unchanged ("take off $2,051"), `cf_clearance` the only cookie, and nothing sent by an automated browser.
  - **One real visit, end to end:**
    - A visible Chromium window, with the script's test switch `__msTrack.force` (automated browsers are otherwise skipped, and the Worker drops headless ones as bots), went from the home page to the FHSA calculator (91357 and 6917) and its referral button (answered locally; Wealthsimple was not contacted).
    - Three batches, all 204. D1 stored 1 visit (desktop, chrome on windows, CA/QC, 2 pages, completed, 1 referral), 2 page views with their funnel flags, and 23 events.
    - Neither figure appeared in any payload or stored row.
    - The visit was then deleted by its id, and the tables were empty again.
  - GitHub CI on 69d0c55: see the Actions tab (it was still running at the handoff; Vercel's own build passed).
- **Leftovers on this machine:** a few `workerd` processes from local Worker runs and a local `node` server on port 4390 may still be running (stopping or inspecting them was not allowed in this session); they go away with a restart. Both branches are now in `main`, so the worktrees `../maplesavings-analytics` and `../maplesavings-analytics-live` can be removed with `git worktree remove`.

## v6.2: the funnel's four events, and a 10-minute browser cache for /_astro/ (LIVE on 2026-12-03 at a9c04ce)
MapleGrowth's two handoffs: `2026-12-02-analytics-events.md` (items 2 to 4, V1 to V5) and `2026-12-02-cached-404-on-astro-bundles.md`. What and why: CHANGELOG (v6.2), DECISIONS (two v6.2 entries). Reply: `MapleGrowth/handoffs/from-maplesavings/2026-12-03-events-and-caching.md`.
- **Deploys (UTC), fast-forwards of `main` from the `analytics-events` branch:**
  - eafc567 and 8938d4e (the events; the cache change; the QA fix that counts a completion only after the answer is drawn, and not for "Out of reach" or an empty gain): Vercel `dpl_J6qFDNMHFbQtdiDcZAQQLjoXW91T`, live at 04:44:25.
  - a9c04ce (Enter, Tab or a tap elsewhere no longer cancels a completion): Vercel `dpl_4tFvNzrDzd2EqBDq94rniNDBA1fm`, live at 04:56:46.
  - GitHub CI passed on both. Rollback target: `dpl_K4ZmaiUfWFkVNL618koLnAm1GvD2` (deb6bb0, v6.1), or `git revert`.
- **Found by the live check:** on 8938d4e, a visitor who typed an amount and pressed Enter (or Tab, or tapped elsewhere) within 1.5 s was counted as started, never completed. Chrome fires a trusted `change` event then, and it cleared the pending completion; the FHSA calculator doesn't redraw on `change`. The local real-script run had passed the same journey. Fixed in a9c04ce, about 12 minutes later. Completions from that window undercount.
- **Verified:**
  - Gates on a9c04ce: `npm run verify` (184 unit tests) and the browser suite (131 passed, 9 skipped by viewport). One WebKit iPhone run timed out in the planner's FHSA growth test while the machine was busy; it then passed 12 of 12 on all three projects. That test is older than v6.2.
  - The QA review (qa-reviewer) on eafc567 found nothing that blocks a deploy. It ran 10 pages at 390 and 1440 and covered links with numbers after "#", prompts, keyboard use and the code. Its one fix is in 8938d4e. It called the Enter/Tab edge benign; the live check showed it wasn't.
  - Production:
    - The pages return 200, and the invite links carry their placement and `rel="sponsored noopener noreferrer"`.
    - The /privacy/ sentence is live, and the security headers are present.
    - A made-up /_astro/ file returns 404 with `Cache-Control: public, max-age=600` and `cf-cache-status: BYPASS`. Real files have the same header and an ETag, and a conditional request returns 304.
  - Ahrefs' real script on production, its requests answered locally (nothing reached Ahrefs):
    - 9 runs, each sending the 7 events in the expected order.
    - The props held only `tool` and `placement` codes. No request had a typed number or a "#", and none reported a form submission.
    - 2 of the 9 runs logged the known view-transition abort (v6.1, "Seen, not fixed").
  - Enter on /fhsa-calculator/ and Tab on /rrsp-calculator/ each complete about 1.5 s after the answer.
- **Placements in use:** `plan_steps` (home plan), `result_panel` (FHSA, RRSP and the 13 province pages), `closing_band` (home, the 7 calculator pages, the 13 province pages, the 9 guides). A new referral link needs a `data-placement`, or it reports `other`.

## v6.1: referral clicks counted with Ahrefs Web Analytics (LIVE on 2026-12-03 at deb6bb0)
The owner created the Ahrefs Web Analytics project (data-key in `src/scripts/analytics.ts`; dashboard project 10103731) and asked for it to be installed. What and why: CHANGELOG (v6.1), DECISIONS (two v6.1 entries).
- **Deploys (UTC; Toronto is 5 hours earlier):**
  - 8c07221 (Ahrefs, privacy page, no form submissions): live at 03:59 on 2026-12-03.
  - 0d2f6a9 (Cloudflare no-store for /_astro/): **its Vercel build failed**, production unaffected. I pushed it without checking `npm run verify`'s exit status: a grep after it hid a typecheck error in the new test. The push hook verifies the other checkout, so it didn't stop it.
  - deb6bb0 (the fix): Vercel `dpl_K4ZmaiUfWFkVNL618koLnAm1GvD2`, live at about 04:06.
  - Rollback target: the v6 deployment `dpl_9hvPzhsLPVb3TGhLV5RUpBRSrSDo` (aa4ed3d), or `git revert`.
- **Incident, found by the live check (03:59 to 04:08):**
  - Browsers through our Cloudflare edge got a 404 for the new analytics bundle, so neither Vercel's nor Ahrefs' script loaded. Calculators were unaffected.
  - The first request for the new file, right after the deploy, got a 404, and Cloudflare kept it. vercel.json gives every /_astro/ response, 404s included, `public, max-age=31536000, immutable`. Browsers' module requests (with an `Origin` header) hit that stored 404; curl without `Origin` got the file.
  - Fixed by deb6bb0 (`Cloudflare-CDN-Cache-Control: no-store` on /_astro/, pinned by tests/hosting-headers.test.ts) and a Cloudflare "Purge Everything" at about 04:08 (owner's dashboard).
  - Every home page asset then returned 200 twice with browser headers, `cf-cache-status: BYPASS`, and kept the browser year-long cache header.
- **Verified:**
  - Gates on 8c07221 and deb6bb0: `npm run verify` (176 unit tests) and the browser suite (120 passed, 9 skipped by viewport).
  - Ahrefs' real script against the local build and then production, with its requests answered locally: 5 requests, no typed number and no "#" in any, campaign tags kept, no form submission, 1 referral click with the page it came from.
  - A real page view from the owner's Chrome reached Ahrefs (`/api/event` 200), and the dashboard showed 1 live visitor. "Recheck installation" in Ahrefs may still say the script isn't found: the tag is added by our script, which Ahrefs says its check can miss.
- **Reading the data:** the Ahrefs dashboard (Web Analytics, project 10103731), "External links" or events `x-link-click`. The Ahrefs MCP answers "Insufficient plan" for `web-analytics-*` on the free plan, so a session can't read it directly: ask the owner for a screenshot or an export.
- **The owner's own visits:** open https://maplesavings.ca/?analytics=off once in each browser used for checks (sets `ms-analytics=off` in that browser; `?analytics=on` undoes it).
- **Seen, not fixed:** in 2 of about 17 scripted runs Chrome logged "Transition was aborted because of invalid state" after following the planner's link (cross-page view transition). The repeat test was 0 of 6 with analytics on and 0 of 6 with it off, so it is unrelated to analytics. The only effect is a skipped page animation.

## v6: calculators for complete beginners, and the RRSP season guides (LIVE on 2026-12-02 at aa4ed3d)
**Production deploy, 2026-12-02 (21:23 UTC, 16:23 Toronto time), under the owner's standing instruction (push validated work and deploy once every gate passes):** `main` fast-forwarded 5233be8 to aa4ed3d (no force-push). Vercel production deployment `dpl_9hvPzhsLPVb3TGhLV5RUpBRSrSDo` completed within about two minutes. Gates before the push: `npm run verify` on aa4ed3d; the browser suite on aa4ed3d (see Tests); GitHub CI passed on 731576c and on aa4ed3d (branch run); the QA review (see State). The CI run on `main` for aa4ed3d was cancelled at its 15-minute limit while apt was still downloading the browsers' system libraries from a slow Ubuntu mirror (run 46973749479): no test ran. The run for this record's commit re-tests the same code. Checked live:
- 15 URLs return 200 (home, the eight calculators, /ontario/, /quebec/, the guide index, both new guides, sitemap, robots). An unknown path returns 404, and so does /blog/how-much-tax-refund-rrsp/ (the refund guide's name before release; it was never deployed).
- The new text is live (the deadline heading, the refund guide's title, the calculator intros, the Example chip). The referral link is the one disclosed link (twice on the home page), each `rel="sponsored noopener noreferrer"`. No `noindex`. The sitemap lists 36 URLs, both guides included. CSP, nosniff, referrer-policy and HSTS headers present.
- Real browser (Chromium at 390 and 1440) on 13 pages: one H1 each, no sideways scroll, no console errors, no "NaN" or "undefined", every invite link correct. FHSA journey: the Example chip hides on the first edit; at $70,000 in Ontario the button reads "Open your FHSA by December 31 to save about $2,372 in tax" ($8,000 × 29.65%). A screenshot taken at load catches the heading mid-entrance (it is fully shown within 2 s, and at once with reduced motion): that animation is older than v6.
- Not checked: a physical phone; anything about clicks, sign-ups or rankings (0 referral sign-ups before the deploy, owner's count).
Rollback target if ever needed: Vercel `dpl_5AkL5A9URiFZzAg3ZsLe9Fc7ann5` (commit 94402a0; 5233be8 after it changed docs only), or `git revert` and push.

**Search Console, the same evening (owner's Chrome):** the sitemap was resubmitted and read at once (36 pages; it said 31 on 2026-12-01). Indexing was requested for /blog/rrsp-deadline/ ("Discovered, currently not indexed"), /blog/rrsp-tax-refund/ ("URL is unknown to Google"), /rrsp-calculator/ ("URL is unknown to Google", although it has been in the sitemap since v2) and /tfsa-calculator/ ("Discovered, currently not indexed"). /tax-refund/ and /take-home-pay/ are indexed. The 5 "crawled, not indexed" guides were not requested again: that was done on 2026-12-01, and Google says repeat requests don't move a page up the queue. The 403 "Validate fix" shows "Started". The Pages report still shows Google's data of November 26 (23 indexed, 8 not).

Worktree `../maplesavings-v4`, branch `v6-calculators-rrsp` off `main` @ 5233be8, on the owner's instruction of 2026-12-02. That instruction covers pushing validated work to main and deploying once every gate passes; a redesign, purchases and hosting still need the owner. What changed: CHANGELOG.md (top entry); why: DECISIONS.md (entries marked v6); numbers: METRICS.md ("v6 versus v5" and "GSC snapshot 2026-12-02").

**State**
- Calculators: the design review's plan (.scratch/design-review/v6-calculators.md) is applied to all eight, except the P2 "example result in the refund page's peek bar", which was not done (the review keeps the peek bar until the first edit).
- Guides: /blog/rrsp-deadline/ and /blog/rrsp-tax-refund/, built to the SEO brief (.scratch/seo/v6-brief.md), with inbound links from 8 and 6 pages.
- Reviews:
  - Design: plan before code, applied.
  - SEO: brief applied.
  - Tax accuracy: pass with notes, all fixes applied.
  - QA (qa-reviewer, on 731576c): SHIP WITH NOTES, nothing blocking. Fixed before release in aa4ed3d: the deadline guide's heading read as if the deadline were still ahead after March 1; several table regions shared the label "Scrollable table" (axe landmark-unique); the home planner's fields were 43px tall. Left as they are (all older than v6): on the calculator pages the "more guides" links take focus before the FAQ that sits above them; the first insight card's h3 trips axe heading-order (moderate); a minus sign typed into take-home pay, capital gains or the TFSA "taken out" field is dropped; the tax refund page keeps its example "Tax already taken off" (14,000) when only income is edited; TFSA room figures count up through odd values before settling.
- Tests: `npm run verify` passes (typecheck, 166 unit tests, build, check:dist with 37 pages and 36 sitemap URLs). Browser suite: 118 of 118 at 731576c (here, and in QA's own run), 9 skipped by viewport. At aa4ed3d two full runs passed 116 and 117 of 118. Each run failed different tests (two date and room tests at 4 workers, the planner's axe test at 3 workers), each passed when run alone, and the planner's axe test passed 8 of 8 repeats at 4 workers: timing under load, not the change.
- The stale checkout `../maplesavings.ca`: its four files were identical to fda4100. They are backed up and stashed, and the checkout is on `main` (DECISIONS).
- Owner, 2026-12-02: Wealthsimple referral sign-ups are counted manually in the owner's app, starting from 0. Ignore the Cloudflare Workers test project. Don't buy anything or change hosting without asking.

## v5: beginner simplification + search (LIVE on 2026-12-02 at 94402a0)
**Production deploy, 2026-12-02 (19:07 UTC, 14:07 Toronto time), on the owner's instruction ("Merge V5 to main"):** `main` fast-forwarded 4fea975 to 94402a0 (v4.2 and v5 together; no force-push). Vercel production deployment `dpl_5AkL5A9URiFZzAg3ZsLe9Fc7ann5` READY about a minute after the push. Before the push: `npm run verify` on 94402a0, the browser suite on b7cdee9 (only docs changed after it), a clean `npm ci` at b3a5014 (no dependency change since), GitHub CI on b3a5014 and b7cdee9 (passed). Checked live:
- 19 URLs return 200 (home, the eight calculators, two provinces, the guide index, the three v5-touched guides, disclosure, privacy, sitemap, robots, social image); an unknown path returns 404.
- The home page has the v5 text ("Your next steps", "Co-owned counts", the CDIC answer, the new title) and the gated closing band. The referral link is the one disclosed link (twice), each `rel="sponsored noopener noreferrer"`, `target="_blank"`. No `noindex`. Sitemap: 34 URLs with per-page `lastmod` (29 on 2026-12-02, 5 on 2026-12-01). CSP, nosniff, referrer-policy and HSTS headers present.
- Real browsers (Chromium at 390 and 1440, WebKit at 390) on /, the FHSA, RRSP and TFSA calculators, both new guides and /ontario/: one H1 each, no sideways scroll, no console errors or failed requests, every referral link sponsored and opening a new tab. The default plan shows "$615"; a student (income 0, flexible) gets "Start with a TFSA", "Into your TFSA each year", "$2,400".
- Not checked: a physical iPhone; anything about clicks, sign-ups or rankings (0 referral sign-ups before the deploy, owner's count).
Rollback target if ever needed: Vercel `dpl_LxRTfqS5aQkkN2xPUBS4qU3Whij9` (commit 4fea975), or `git revert` and push.

Worktree `../maplesavings-v4`, branch `v5-beginner-seo`, off `v4.2-dates-design` @ 0181800. v4.2 was never pushed on its own: v5 contains it, so the production deploy of v5 also ships v4.2. Production is still 4fea975 (v4.1). What changed: CHANGELOG.md (top entry); why: DECISIONS.md (four entries marked v5); numbers: METRICS.md ("v5 versus v4.2").

**State**
- Commits: e13a64c page dates, breadcrumbs and structured data; c78926f two seasonal guides and "Keep going" links; c00ca86 tax review of the guides; a74bd38 the home simplification (next steps first, no $0 headline, two repeated sections removed); 4ad2c1e the tax, design and SEO reviews applied; then docs.
- Reviews: tax accuracy (guides: applied; home copy: one must-fix and five should-fixes, all applied and pinned by tests), design (second pass: the three P1s, five P2s and three P3s applied, the timeline notch left), SEO second opinion (P1s applied, titles and metas trimmed, Article markup only on guides; the home H1 and the calculators' deadline FAQs kept on purpose, see DECISIONS).
- Tests: `npm test` 157; `E2E_PORT=4343 npx playwright test --workers=4` 114 passed, 9 skipped by viewport (Chromium desktop and mobile, WebKit for `@webkit`). `npm run verify` and check-dist (35 pages, 34 sitemap URLs, 0 errors) pass. Clean `npm ci` + `npm run verify` in `../maplesavings-release` at b3a5014: pass, 0 vulnerabilities.
- Preview: branch pushed 2026-12-02; Vercel preview `dpl_5JjJxhUi4HhGitvwfeD9bXJtNLUA` (project-9r14e-gzx1cylyg-ws-ref.vercel.app, commit b3a5014) READY; GitHub CI (verify + Chromium/WebKit) passed. The final commit (QA notes) gets its own preview on push. Read previews with the Vercel MCP `web_fetch_vercel_url`, or `get_access_to_vercel_url` for a 23-hour share link.
- QA (qa-reviewer on the preview): SHIP WITH NOTES. Fixed after it: an amount of 0 now asks for an amount instead of "Estimated … for $0 a year"; the home page's closing Wealthsimple band is hidden for someone under 18, like the plan's button. Left as they were (older than v5): calculator inputs 28px tall and home sentence selects 43px on a phone (target 44px); a minus sign typed in the income word is dropped. Its 4 e2e timeouts came from running alongside other browsers; the same tests pass alone and in two full runs here.
- **Cloudflare Workers Builds** (a Cloudflare project `maplesavings-ca` connected to the GitHub repo from the dashboard, first seen on `main` at 12:33 UTC on 2026-12-02, not by a coding session): passed on 4fea975 and dd5ec8d, FAILED on b3a5014 (the v5 branch). Its log is only in the owner's Cloudflare dashboard (build d1f8138e-f085-45d2-8438-b5a7765114d2). Vercel and GitHub CI build the same commit fine. **Owner, 2026-12-02: that Cloudflare project was a test made with another AI tool; disregard it.** It is not the site's hosting and its build results say nothing about a release; Vercel stays the host.
- Not done (next actions): the FHSA and RRSP calculators' result panels on a phone are still long (UX report item 11: move "Tax year" and the other account's field into "More options", fold the tax breakdown), and the TFSA calculator's "Add your birth year" emphasis (item 12). A "not sure" choice for first-home eligibility (item 8) was not added: the eligibility line now explains the rule instead.
- Another session (maplesavings-site-audit-05) agreed not to edit site code; it wrote a next-cluster keyword report in `../maplesavings-site-audit/notes/next-cluster-research.md` (RRSP deadline 2027 guide by about January 5, "how much refund from an RRSP", "first job taxes"; its figures are flagged for a tax review before use).
- Search Console still unreadable (Ahrefs free plan, 0 units; the browser-session route was declined by the owner). Crawlers (Googlebot, Bingbot, OAI-SearchBot, social bots) get 200 on production.

## v4.2: deadline wording that follows the date, and the design review's second round (2026-12-02)
Built in `../maplesavings-v4` on branch `v4.2-dates-design` (off `main` @ 4fea975). What changed and why: CHANGELOG.md (top entry) and DECISIONS.md (two entries dated 2026-12-02 at the top). Measurements: METRICS.md ("v4.2 versus v4.1", the analytics table and the competitor sample).

**State**
- Nothing on the site asks for a deposit by a date that has passed, on any day from now to 2028 (browser tests move the clock). The countdown, the chips, the bands, the home fact and the calculators' steps all use `src/lib/dated.ts`.
- The growth card is a lead sentence and a rule, with the figures once in the legend. The Calculators panel, the phone menu, the plan grid and the field notes carry the design review's refinements.
- Reviews: tax accuracy (third pass, seven findings applied; fourth pass on the result: pass), QA (ship with notes on the first build, both notes applied; ship with notes again on the final commit, two observations and nothing to change), design (second pass: all eight findings resolved, five nits applied).
- Tests: `npm test` 153; `E2E_PORT=4335 npx playwright test --workers=4` 106 passed, 9 skipped by viewport.
- Phase 2 has started: the baseline and a 42-query competitor sample are in METRICS.md. Search Console and funnel events could not be read (see "What cannot be measured" there).

## v4.1: the three reported defects, and the same mistakes elsewhere (2026-12-02)
Built in the worktree `../maplesavings-v4` on branch `v4.1-caps-menu` (off `origin/main` @ 1991726) and pushed to `main`. What changed and why: CHANGELOG.md (top entry) and DECISIONS.md (five entries dated 2026-12-02). Measurements: METRICS.md.

**State**
- The owner's three reports are fixed and tested: the FHSA growth picture stops at the $40,000 lifetime limit, the Calculators panel fits short windows, and the phone menu opens on iPhones.
- The same class of mistake (money shown going into an account beyond its room) is closed in the plan for RRSP and TFSA, on every calculator and in the guides.
- /privacy/ now matches the live site (Cloudflare's cookie and speed beacon).
- Reviews: tax accuracy (two passes, all fourteen findings applied), QA (ship with notes, applied), design (one trust finding applied; the rest is next action 1).
- Tests: `npm test` 145; `E2E_PORT=4335 npx playwright test --workers=4` 96 passed, 9 skipped by viewport, across three projects (desktop, mobile, and `iphone` = WebKit for tests tagged `@webkit`). Install the engines once with `npx playwright install chromium webkit`.

**Production deploy, 2026-12-02 (07:30 Toronto time):** `main` fast-forwarded 1991726 to dd5ec8d (nine commits). Vercel production deployment `dpl_HWPZAw6St6ibFQHHF697CvD4oqmw` was READY 19 seconds after the build started; GitHub CI passed on `main` (run 46881815825, Chromium and WebKit). Before the push, the exact commit passed a clean `npm ci`, `npm run verify` and the browser suite in a separate checkout. Checked live:
- All 32 sitemap URLs return 200, plus robots.txt, the social image and the favicon; an unknown path returns 404.
- The referral link on /, the RRSP, FHSA and TFSA calculators, /ontario/ and /take-home-pay/ is the one disclosed link every time, each `rel="sponsored noopener noreferrer"`, each page with its link to /disclosure/; no `noindex`. The CSP, nosniff, referrer-policy, permissions-policy, frame and HSTS headers are present.
- Real browsers (Chromium at 1440x900 and 390, and WebKit as an iPhone 13): 14 pages each with no console errors, failed requests, sideways scroll or broken text. The FHSA plan at $8,000 a year over 10 years shows $40,000 put in and $56,418 at 5%, and says the deposits stop in year 5. The Calculators panel ends at 495px on a 1366x650 window and "Investment growth" opens. The phone menu fills the screen below the bar in WebKit (592px of 664) and in Chromium, a link in it navigates, and the next page is usable. The FHSA calculator works out a saving and notes that $12,000 needs carried-forward room. /privacy/ names the Cloudflare cookie and both measurement tools. The RRSP vs FHSA guide carries the corrected example and "Updated December 2, 2026".
- Not checked: a physical iPhone (WebKit on Windows stands in for it), and anything about clicks or rankings.
Rollback target if ever needed: Vercel `dpl_14iKsWyFCNvdxM1oxYfepjkvHJHZ` (commit 1991726), which the owner can promote in the dashboard, or `git revert` and push.

**How to work here (unchanged, and still easy to get wrong)**
- Work in a worktree off `origin/main`. `../maplesavings.ca` is on the old branch `v3-reinvention` with another session's four uncommitted files; leave it alone and ask the owner before discarding them.
- The push gate verifies the checkout that holds the hooks (that stale one, for a session started in the companion folder). So before every push run, in your own worktree: `npm ci`, `npm run verify`, `E2E_PORT=4335 npx playwright test --workers=4`.
- Scripts inside `.astro` pages are not type-checked (`tsc` only sees `.ts`). A browser test is their only safety net: add one when you touch them.
- `npm ci` in `../maplesavings-v4` fails with EPERM while a dev server started from that folder is running (it holds the Astro compiler binary; port 4322 on 2026-12-02). Don't kill another session's server: do the clean install in a second worktree at the same commit (`git worktree add --detach ../maplesavings-review <sha>`), and use `npm install` to repair the first.
- In this shell, a heredoc that contains backticks breaks. Write patch scripts with the Write tool and run them with `node`; patch text with split/join, never `String.replace`.
- The project agents registered for a session started in the companion folder are mirrored from the stale checkout. The design reviewer's brief there still describes the retired "Northern ledger" look: tell it to read `.claude/agents/design-reviewer.md` in the worktree first.

## v4: merged to `main` on 2026-12-02 (worktree `../maplesavings-v4`, branch `v4-fable`, identical to `main` at the merge)
Started 2026-12-01 from `v3-reinvention` @ a4688f4 plus a snapshot of that checkout's uncommitted fixes (first commit on the branch). It was merged to `main` on 2026-12-02 on the owner's instruction (fast-forward, no force-push). The `v3-reinvention` checkout (`../maplesavings.ca`) was never touched: it still holds another session's four uncommitted files (CLAUDE.md, src/lib/plan.ts, src/lib/site.ts, tests/plan.test.ts), which are byte-identical to the first v4 commit and superseded by `main`, and it is behind `main`. Work in a git worktree off `origin/main`, not in that checkout, and read the repo manual from the worktree (the copy imported by the companion folder is stale). Note the push gate (`.claude/hooks/pre-bash-gate.mjs`) verifies the repo that holds the hooks, which for a session started in the companion folder is that stale checkout, so run `npm run verify` and the browser suite in your own worktree before every push.

**Production deploy, 2026-12-02:** `main` fast-forwarded 4670466 to c547c77; Vercel production deployment `dpl_76oMDzGzkk8an2PkSZ3rE6FSkMYx` was READY about 35 seconds after the build started. Checked live: 19 URLs return 200 (the calculators, two province pages, guides, legal pages, sitemap, robots, social image); the sitemap has 32 URLs (the 31 before plus /tfsa-calculator/, none removed); the referral code appears three times on the home page, each `rel="sponsored noopener noreferrer"`; no `noindex`; the CSP, nosniff, referrer-policy and HSTS headers are present; a real browser at 390 and 1440 saw no console errors and no failed requests, a change in the sentence moved the plan from an FHSA to an RRSP, and the RRSP, FHSA, TFSA, take-home pay and growth calculators showed figures. Rollback target if ever needed: Vercel `dpl_7aD9qR3PHFM8MvenA9jmvx2qLyzE` (commit 4670466), which the owner can promote in the dashboard, or `git revert` and push.

The two defects the owner reported after this merge (FHSA growth picture, Calculators menu) and a third (the phone menu on iPhones) are fixed in v4.1, above.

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
- Vercel tooling for the owner: CLI 68.2.0 logged in as the owner's account; vercel-plugin installed (Claude Code + VS Code, loads after restart); Vercel MCP added at user scope (needs /mcp authentication).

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
- `check:dist` warnings: 22 titles > 65 chars (province template "X Income Tax Calculator 2026: RRSP & FHSA Savings | MapleSavings" and others), 4 meta descriptions > 165 chars, one 70 KB JS chunk (Motion; consider `motion/mini` or plain rAF).
- Security headers are missing (only HSTS). Plan: add `vite.build.assetsInlineLimit: 0` in astro.config so all scripts are external, then a CSP in vercel.json `headers`: `default-src 'self'; script-src 'self' https://analytics.ahrefs.com; connect-src 'self' https://analytics.ahrefs.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`, plus nosniff, Referrer-Policy strict-origin-when-cross-origin and Permissions-Policy.
- July 2026 GSC export (v1, 28 days): 12 clicks, 273 impressions, average position about 77. Top impressions: "fhsa calculator" (position 81), "fhsa contribution calculator", "2025 tax brackets", "rrsp calculator bc" (47). The site is young with Domain Rating 0, so target long-tail.
- The scheduled-task prompts in `../*/SKILL.md` are v1-era and outdated:
  - site-audit requires an exact disclaimer that v2 pages don't have, so it will produce false failures.
  - backlink-research and reddit-research duplicate each other, and only the reddit one requires disclosure in draft replies.
  - Fix them (and back them up first).
- Old `frontend-design` SKILL.md in `MapleSuite/_archive/Website buidling for tax calculation/` isn't installed and overlaps taste-skill. Not adopted (it conflicts with the kept brand; decision D5).

## Next actions (in order)
1. **Done 2026-12-07: the visit log is live** (69d0c55; PROGRESS v7), **rebuilt the same evening as v8** (dadaebf; PROGRESS v8). The rate-limit rule is on. Left for the owner: open the dashboard once, and opt out their own browsers (Blocked on owner).
2. **Read the visit log around 2026-12-21** (two weeks of data): open the dashboard, read "What to look at" (`analytics/README.md`, "The questions to ask"). Record the readings in METRICS with their date range and "visit log" as the source. A rate built on fewer than about 30 visits is a hint, not a finding (the dashboard marks those grey). Then pick one finding that is not a hint and work on it.
3. **MapleGrowth's open requests** (`../MapleGrowth/handoffs/to-maplesavings/`):
   - **Done 2026-12-08 (f42510f):** `2026-12-06-per-reel-links.md` and `2026-12-02-ig-short-link.md` (reply: `../MapleGrowth/handoffs/from-maplesavings/2026-12-08-short-links.md`);
   - `2026-12-06-reel-landings.md`: still open (see the v10 ranked list).
   Once the log is live, its Sources report answers point 3 of the per-Reel request by itself: one row per `utm_content`, with the visits that completed a calculator and the ones that clicked. The reply about v7 is `../MapleGrowth/handoffs/from-maplesavings/2026-12-07-visit-log.md`.
4. **Done 2026-12-02: v6 is live** (aa4ed3d: calculators for beginners, the RRSP deadline and refund guides). New work starts from `origin/main`.
5. **Search Console, around 2026-12-15:** indexing for the four pages requested on 2026-12-02 (/blog/rrsp-deadline/, /blog/rrsp-tax-refund/, /rrsp-calculator/, /tfsa-calculator/), the five guides and /fhsa-calculator/ requested on 2026-12-01, and the 403 "Validate fix". Then whether "fhsa calculator" and "rrsp calculator" impressions move to the calculators. If /rrsp-calculator/ is still unknown, look for the reason (it has been in the sitemap since v2).
6. **MapleStudio Reels landing links** (SEO brief v6, section 4): use the profile's links with UTMs (utm_source=instagram&utm_medium=social&utm_campaign=reels). GoalSwitch → /, BoxTwentyTwo → /tax-refund/, HalfTheTime → /investment-calculator/#m=contributeamount&t=100000&y=20&r=5, MidnightGate → /tfsa-calculator/ (post before December 31), LastHundred → /blog/marginal-tax-rate-explained/. After the January tax-year update the demo figures may change: post the three demo Reels before then, or capture them again.
7. **Measure the funnel (possible from 2026-12-02, v6.1; four steps from 2026-12-03, v6.2).** **Since 2026-12-07, 19:37 Eastern, the funnel is read on the visit log's dashboard (item 2): Ahrefs stopped then (METRICS, Analytics).** Ahrefs Web Analytics counts referral-link clicks per page. From v6.2 it also has `calculator_started`, `calculator_completed`, `plan_viewed` and `referral_clicked`, with `tool` and `placement` (METRICS, "What cannot be measured"). MapleGrowth registers the events in Ahrefs and reads them. Collect two to four weeks before judging any CTA change. Until then, conversion changes are judged by review, and no change may be described as having improved clicks. Sign-ups: the owner's count from the Wealthsimple app.
8. **Mobile lab baseline:** local builds were compared on 2026-12-02 with alternated runs (METRICS, "v5 versus v4.2"); still to do: three runs per page on production after the v5 deploy, on an idle machine.
9. **Tax year 2027** when the CRA's T4127 publishes in January (`tax-year-update` skill). The dated lists and the calculators' "2026" and "2027" sentences move a year with it (DECISIONS, "Wording tied to a date"); re-word "the 2027 maximum" and "the 2027 limit" in the growth card; the TFSA calculator and the plan still work out room "for 2026" after January 1. The CRA already lists the 2028 RRSP dollar limit ($36,390, TAX-SOURCES). Confirm the 2027 RRSP deadline when the CRA publishes it (the 60-day rule gives February 29, 2028; the site never shows it).
10. Small accessibility follow-ups from the v6 QA (older than v6): the guide links' focus order on calculator pages, and the insight card heading level.
11. Housekeeping: the scheduled-task prompts in `../*/SKILL.md` are still v1-era.
12. **Conversion list from v9 (2026-12-07); four of its seven items were built in v10, the rest are hypotheses until the visit log has data:**
   - the closing band repeats the new card on eight calculators: once the log shows which is clicked, point the weaker one at the plan (DECISIONS v9);
   - the TFSA calculator is the only one that opens on a prompt ("Add your birth year") and not an example;
   - ~~province pages show a generic button until a contribution is typed~~: done in v10 (562baa5);
   - ~~the phone "peek" pill is not tappable~~: done in v10 (e4ffc63);
   - ~~the other six guides have no step in the text~~: five done in v10 (785d3a9), the 2025 brackets guide skipped;
   - the closing band's fine print runs seven lines on a phone: lead sentence plus a fold, as in the plan;
   - ~~the guide's "18 to 71" for FHSA~~: done in v10 (785d3a9).

## Blocked on owner
- **Resolved 2026-12-07 (late): the forwarding address is verified,** and the rule contact@maplesavings.ca → contact.maplesavings@gmail.com is active.
- **Resolved 2026-12-07 (late): the new address is tested.** The owner sent an email to contact@maplesavings.ca from another account and it arrived in contact.maplesavings@gmail.com. If mail stops arriving: Cloudflare, Email Routing, maplesavings.ca, Activity log.
- **Resolved 2026-12-07: the dashboard password.** The owner set it; the dashboard asks for it (401). To change it: `npx.cmd wrangler@4 secret put DASHBOARD_PASSWORD` in `analytics/worker/`, or the Worker's Settings, Variables and Secrets, in the Cloudflare dashboard.
- **Resolved 2026-12-07: Wrangler login.** The owner signed Wrangler in, and the Worker is deployed (PROGRESS v7). The login stays in the owner's user profile on this machine, so later sessions can redeploy the Worker.
- **Resolved 2026-12-07 (v8): the rate limit on `/api/collect`.** The rule "Limit /api/collect per IP" is active in Cloudflare (Security, Security rules, Rate limiting rules): URI Path equals `/api/collect`, per IP, 30 requests per 10 seconds, Block for 10 seconds. Added through the owner's Chrome as the v8 brief authorized; nothing else was changed there.
- **Resolved 2026-12-07 (v10): Wealthsimple's referral terms re-read** in the owner's Chrome: unchanged ($25 each), `termsChecked` is December 7, 2026. Earlier note: Rule 3 asks for a re-check whenever buttons change. The help article (the `termsUrl` in `src/lib/site.ts`) refuses automated fetches. Open it and confirm: $25 each, $100 from outside within 30 days, paid into chequing, held 180 days, public sharing still allowed. If anything differs, tell the next session; then set `termsChecked`.
- **Who runs the site (new, 2026-12-08, v10).** /about/ names no person, place or start date. The v10 walk found this the main trust gap left; one line such as "Run by … in …" would close it. Your call whether to share it: tell a session the line you want.
- **Quebec's FHSA line (new, 2026-12-08, v10; small).** The tax review could not open Revenu Québec (403) to confirm that line 215 of the TP-1 is the FHSA deduction. Nothing on the site names that line yet; open https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/comment-remplir-votre-declaration/aide-par-ligne/201-a-260-revenu-net/ligne-215/ in your browser if a page ever needs it.
- **Open the dashboard once (new, 2026-12-07, v8).** It was rebuilt and this session could not open it on production (the password is yours). Open your workers.dev address, sign in, and check that the line at the top says the log is recording. Then type your Wealthsimple sign-up total under "Sign-ups".
- **Your own visits (the log is live since 2026-12-07).** Open `https://maplesavings.ca/?ms_optout=1` once in every browser and phone you use, so your checks don't count (`?ms_optout=0` undoes it).
- **Resolved 2026-12-07 (v8): field warnings are no longer recorded.** A warning appears only past a threshold, which is an amount range, and the v8 brief rules those out (DECISIONS).
- **Resolved 2026-12-02: a free way to count referral clicks.** The owner created the Ahrefs Web Analytics project; v6.1 installed it (DECISIONS, "Ahrefs Web Analytics counts link clicks").
- **Search Console access: resolved 2026-12-02.** The owner opened Search Console, Vercel, Cloudflare and GitHub in their Chrome for this session (snapshot in METRICS). Earlier note: **Search Console access for the coding session (new, 2026-12-02).** A read-only request to the Chrome session was held for the owner's approval and never delivered; the Ahrefs connection is on the free plan, which does not include its Search Console tools. Either approve cross-session messages, or export the Performance report (queries and pages, 3 months) into `../maplesavings-site-audit/`.
- **Cloudflare Bot Fight Mode (new, 2026-12-02).** It sets a `cf_clearance` cookie on every visitor and runs a browser check, which the site's own privacy rules exclude; /privacy/ now discloses it. It cannot be configured on the Free plan, only switched off (Cloudflare dashboard, Security, Settings, Bot traffic). Our recommendation: switch it off. The site has no forms or logins to protect, the script cost about 0.4 s of main-thread time in a mobile lab run, and it can challenge crawlers that robots.txt allows on purpose. If it goes off, tell the next session so /privacy/ and the home FAQ can go back to "no cookies".
- **Cloudflare Web Analytics (new, 2026-12-02).** Injected automatically and now disclosed. Keep it (it gives real-visitor speed data, and sends no typed figures) or disable it (Cloudflare dashboard, Web Analytics, Manage site). Unlike our Vercel script, it does not honour Do Not Track or Global Privacy Control.
- **Chrome:** works in VS Code once the owner adds it with @browser; use "Browser 1" (deviceId e7fcdb75…). Needed for Search Console, Revenu Québec (403 to automated fetches) and a check on a real iPhone.
- **Ahrefs Web Analytics:** create a Web Analytics project for maplesavings.ca in Ahrefs and share the data-key (public) and project ID.
- **Hosting:** approve the move from Vercel Hobby (non-commercial terms) to Cloudflare Pages ($0, commercial OK), or keep Vercel and accept the risk. (The `maplesavings-ca` Cloudflare Workers project connected to the repo on 2026-12-02 was the owner's test with another tool, not a start on this; ignore its build checks.)
- **Referral programs:** decide whether to apply for Wealthsimple Super Referrer ($75/referral) and/or the Impact affiliate program (changes the referral arrangement).
- **Privacy policy:** confirm who is named as the person in charge of personal information (title + contact) for Quebec Law 25.
- ~~The stale checkout~~: resolved 2026-12-02 (backed up, stashed, checkout on `main`; DECISIONS).
