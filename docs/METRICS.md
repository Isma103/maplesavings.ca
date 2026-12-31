# METRICS (dated baselines; every number has a source)

## Search (Google Search Console)
| Period | Clicks | Impressions | Avg position | Source |
|---|---|---|---|---|
| 28 days to 2026-07-15 (v1 site) | 12 | 273 | ~77 | GSC export in `../maplesavings-site-audit/` |

The July 2026 detail: mobile CTR 14% (10/70), desktop 0.9% (2/212). Top impressions came from "fhsa calculator" (57, position 81), "fhsa contribution calculator" (47, position 79) and "2025 tax brackets" variants (~30, position ~90). Province pages ranked at positions 19–37 and the tax refund page at 12. There is no newer GSC data yet: the owner's Chrome session couldn't be reached (permission-mode mismatch).

### GSC snapshot 2026-12-01 (owner's Chrome; last 3 months)
- 0 clicks, 319 impressions, average position 75.9. The homepage has 273 of the impressions (position 76.6). Others: /methodology/ 20, /bc/ 16 (position 21.8), /quebec/ 7, and province pages at positions 2–35 with tiny volume.
- Top queries: "fhsa calculator" 96 impressions (position 85.9); "tax savings" 47 (82); "rrsp contribution calculator" 21 (77.5); "rrsp calculator canada" 15 (65.9); "rrsp calculator ontario" 7 (52); "canadian rrsp calculator" 7 (46); "bc income tax calculator" 4 (18).
- Indexing (Google's update of Nov 26): 23 indexed, 8 not.
  - 403 (from the July Cloudflare block): /fhsa-calculator/, www and http variants. The variants are redirects, so they are fine.
  - Crawled but not indexed: 5 v1 blog pages (crawled Aug–Sep, before the 2.0 rewrite).
- Action taken: the live test passed on /fhsa-calculator/. Indexing was requested for it and for /blog/, /blog/rrsp-vs-fhsa/, /blog/marginal-tax-rate-explained/, /blog/how-to-reduce-taxes-canada/ and /blog/tax-brackets-canada-2025/.
- Re-check by about 2026-12-15: indexing status and whether "fhsa calculator" impressions move to /fhsa-calculator/.

### GSC snapshot 2026-12-02 (owner's Chrome; 2026-08-31 to 2026-11-30)
- 0 clicks, 316 impressions, average position 75.9. The home page has 273 impressions (position 76.6); the calculators barely appear. Province pages rank best: /bc/ 18.8, /yukon/ 7.4, /manitoba/ 3.2, /pei/ 2.0, /newfoundland/ 3.0 (all under 16 impressions).
- Top queries: "fhsa calculator" 96 (85.9), "tax savings" 46 (82.2), "rrsp contribution calculator" 21 (77.5), "how to find tax rate on income statement" 16 (95.2), "rrsp calculator canada" 15 (65.9). Ten refund-intent queries ("rrsp return calculator", "how much does rrsp contribution reduce tax", …) made 18 impressions: the evidence for /blog/rrsp-tax-refund/.
- Indexing (Google's update of Nov 26): 23 indexed, 8 not. 3 "403" entries are stale July crawls (/fhsa-calculator/, the www and http variants; today they return 200, 301 and 308). "Validate fix" was started on 2026-12-02. 5 guides are "crawled, not indexed", all last crawled Aug–Sep, before the v4/v5 rewrites.
- Sitemap last read 2026-12-01 (31 URLs). Production listed 34 before v6; v6 lists 36.
- After the v6 deploy (same day): sitemap resubmitted and read (36 pages). URL inspection: /blog/rrsp-deadline/ discovered, not indexed; /blog/rrsp-tax-refund/ and /rrsp-calculator/ unknown to Google; /tfsa-calculator/ discovered, not indexed; /tax-refund/ and /take-home-pay/ indexed. Indexing requested for the first four. 403 validation: started.

### GSC snapshot 2026-12-08 (owner's Chrome, read-only; data to 2026-12-06)
- **28 days (Nov 9 to Dec 6): 8 clicks, 128 impressions, CTR 6.2%, average position 58.1.** By page: / 8 clicks and 117 impressions; /methodology/, /about/, /blog/ and /disclosure/ 1 click each (11 to 14 impressions); /take-home-pay/ 6 impressions, /terms/ 4, /quebec/, /bc/, /capital-gains/ 3 each. Clicks only on the home page and the pages under it suggest searches for the site's name (Google hides those queries), not calculator searches.
- **90 days: 8 clicks, 317 impressions, position 71.1.** Queries (impressions): fhsa calculator 86, tax savings 44, rrsp contribution calculator 21, rrsp calculator canada 15, how to find tax rate on income statement 9, canadian rrsp calculator 7, rrsp calculator ontario 7, fhsa tax deduction calculator 7, fhsa deduction calculator 7, rsp contribution calculator 6, rrsp calculator bc 5, tax free calculator 5, bc income tax calculator 4, rrsp return calculator 4, fhsa tax return calculator 4; 57 queries in all, no TFSA query above 1.
- **Google shows the home page for the calculator searches;** /rrsp-calculator/ and /fhsa-calculator/ have no impressions yet. Their titles, H1s and internal links already target those words (35 pages link to /fhsa-calculator/, the home page with the anchor "FHSA calculator"), so this is read as a new page with no outside links, not a page problem: re-read on 2026-12-15.
- **Indexing: 33 indexed (was 23 on 12-02), 2 not indexed (the July 403s, validation started), 0 "crawled, not indexed" (was 5).**

### GSC baseline for the search season, read 2026-12-09 (owner's Search Console; exports stay in the private audit folder)
- **28 days, 2026-11-10 to 2026-12-07: 8 clicks, 130 impressions, average position 57.3.** 33 pages indexed. Sitemap last read by Google on 2026-12-07, with 36 pages (the 72-URL sitemap with the French pages had not been read yet).
- **21 of those 28 days (Nov 10 to Nov 30) were the old site,** whose home page *was* the RRSP and FHSA calculator ("Canada Income Tax Calculator 2025"); /rrsp-calculator/ only exists since 2026-12-01. So the home page drawing "rrsp calculator" impressions is a leftover of the old site, not a verdict on the new pages. The 2026-12-15 reading splits Nov 10 to 30 from Dec 2 to 14 (PROGRESS, Next actions 1).
- **Later on 2026-12-09 (owner's Search Console, after the v14.1 push):** the sitemap was read by Google with **74 pages** (the v14.1 sitemap); indexing was requested for ten URLs; `/fr/salaire-net/` was already indexed. **Bing Webmaster Tools:** the site is verified and the sitemap submitted (the same day).
- **Cloudflare, Security Events, 2026-12-09 (owner's Chrome):** PerplexityBot is still blocked at the edge, now by the managed rule "Block AI training crawlers for Bot Preference Sync disallow", although robots.txt allows it (Bot Fight Mode is off since 2026-12-08). Whether to allow it in AI Crawl Control is the owner's decision (PROGRESS, Blocked on owner).

### Crawler access (2026-12-08, curl to production with each crawler's user agent from this machine)
- robots.txt allows search and answer crawlers (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot) and blocks training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot, Amazonbot, FacebookBot, Bytespider).
- HTTP 200: Googlebot, bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, Perplexity-User, DuckAssistBot. **HTTP 403: PerplexityBot** (which robots.txt invites), GPTBot and ClaudeBot (meant to be blocked). The 403 comes from Cloudflare, not the site: Blocked on owner. A curl from this machine is not from the crawler's own network, so a crawler verified by Cloudflare could be treated differently; the PerplexityBot result is a strong hint, not proof.
- **Settled the same day in the owner's Chrome (Cloudflare, read only, last 7 days):** AI Crawl Control counted about 1,060 AI-crawler requests, 976 allowed: Applebot 312, BingBot 257, Googlebot 181, OAI-SearchBot 122, Claude-SearchBot 65, Claude-User 18, ChatGPT-User 16 (9 unsuccessful, none of them a security event from OpenAI: the only ChatGPT-named events were 2 blocks of a spoofed agent), Perplexity-User 3. **PerplexityBot: 0 allowed, 18 unsuccessful.** Its security events say why: every real PerplexityBot request (from Perplexity's published addresses) got a Managed Challenge from **Bot Fight Mode**, which it cannot pass. The crawler policies are not the cause (Search: allow; Training: disallow; Agents: block on pages with ads; PerplexityBot's own switch is off). The 403s of this machine's curl test came from Cloudflare's managed rules, which block a crawler's name from an address that isn't the crawler's: working as intended. On the Free plan, Bot Fight Mode can't be skipped for one bot, so letting PerplexityBot in means turning Bot Fight Mode off (owner's call; PROGRESS, Blocked on owner).
- IndexNow (Bing, Copilot, DuckDuckGo, Yandex): key file live with v11; first submission of the whole sitemap on 2026-12-08 (see CHANGELOG).

## v11, third batch: measured before and after (2026-12-08; scripts in the v10 worktree's `.scratch/`: axeall.mjs, seoaudit.mjs, inbound.mjs, lh.mjs, cookies.mjs)
| Measure | Before | After | Source |
|---|---|---|---|
| Accessibility: elements failing any axe rule (best practices included), 36 pages × 390 and 1440 | 5 (2 rules: a blank table header ×4, minor; a scrollable table the keyboard couldn't reach ×1, serious) | **0** | axe-core via Playwright, local build |
| Pages linking to /tfsa-calculator/ in their main content | 5 | **21** | built HTML |
| Pages linking to /capital-gains/ | 3 | **16** | built HTML |
| On-page SEO issues (title 25–60 characters, description 70–160, one h1, canonical, og:image, image alt, 300+ words) | 3 on 2 pages | **1** (/blog/, a list page) | built HTML |
| /about/: title length, words | 18, 238 | 49, 394 | built HTML |
| Guides with `datePublished` | 4 of 9 | **9 of 9** (dates from git: 06041e1, b0b513d) | JSON-LD |
| Lighthouse, 8 pages, median of 3 each: main content shown (LCP), mean | 2,937 ms | **2,777 ms** (−160, −5%) | Lighthouse 12.8.2, mobile defaults, local build (uncompressed) |
| Requests per page, mean | 25.4 | **19.4** (−24%) | same |
| Lighthouse performance score, mean | 93.4 | 94.4 | same |

- The cause of the LCP change: every page's styles are now inline (`inlineStylesheets: 'always'`), so 4 to 6 small files no longer hold up the first paint. A test with the page-head fade-in switched off changed nothing (2,851 vs 2,852 ms, 3,002 vs 3,002), so it stays.
- **Production baseline, the same day before the batch** (Lighthouse, same settings, through Cloudflare): performance 89 to 94, LCP 2.8 to 3.4 s, accessibility and SEO 100 on all 8 pages, best practices 100 except the home page, 82: Cloudflare's challenge script (Bot Fight Mode) calls a deprecated browser API. The same script sets `cf_clearance` on every first visit (3 of 3 fresh visits) and costs 3 requests, about 19 KB, a page. Both go when Bot Fight Mode is off (owner's switch: PROGRESS).

- **Production after the deploy (c5bf8f5): inconclusive.** The rerun was stopped by Claude Code because the machine ran low on memory; the 2 runs that finished (home page) had Lighthouse's CPU benchmark at 1,544 and 1,783 against 2,670 to 2,798 before, so blocking time (495 and 1,288 ms against 37 to 78) and the scores are not comparable. Their LCP, which depends mostly on the network, was 3,074 and 3,122 ms against 3,289 to 3,778 before: in the expected direction, not a finding. Rerun `node .scratch/lh.mjs after https://maplesavings.ca` in the v10 worktree on an idle machine.
- **Search Console, URL inspection, 2026-12-08:** /rrsp-calculator/ is now indexed (it was unknown to Google on 2026-12-02); /tfsa-calculator/ is indexed, and a recrawl was requested after its 2026 & 2027 title went live.

## v12: the accuracy and compliance audit (2026-12-08; sources: the private audit suite and reports, this repo's tests, curl and Chromium on production)
| Measure | Before (3ea3837) | After (be30b4b) | Source |
|---|---|---|---|
| Independent 2026 tax cases the engine fails (156 cases: every federal bracket edge, 13 jurisdictions at 13 incomes, room and date cases) | 5 (Manitoba ×2, plan in January, refund marginal rate, FHSA excess) | 0 of those 5 findings open | private audit suite, hand-calculated; verifier recomputed 9 cases |
| Manitoba tax on $120,000 of other income | $32,197.71 | $32,264.51 (the Act) | tests/audit-2026-12-08.test.ts |
| Tax shown for a capital loss typed "-5,000" (ON, $80,000 salary) | $741 | $0, with the loss rule | e2e/audit-fixes.spec.ts; production, 390 px |
| Refund estimator's marginal rate, ON $54,500 | 19.1% | 23.2% (23.15%) | same |
| Referral links on production, with `rel="sponsored noopener noreferrer"` and a disclosure in the same card | 59 on 30 pages, all | 59 on 30 pages, all | curl, 36 sitemap URLs, all 200 |
| Pages saying "not a registered dealer or adviser" | 0 | 36 (footer) | curl |
| Unit tests / browser tests | 236 / 329 passed in the first full run | 252 / 331 passed, 10 skipped | `npm test`; Playwright, 2 workers |
| Cookies on a first production visit | `cf_clearance` (Bot Fight Mode) | `cf_clearance` (unchanged: the owner's switch) | Chromium, 2026-12-08 |

## v12.1: the disclosure before the button (2026-12-08, about 20:48 Eastern; read this before any referral-click reading)
- From 5179ab6 every referral block reads: one disclosure sentence, the button, the terms. Before (since v9) the button came first. The app-code line of v11 went live the same day at about 11:35. **Referral clicks per placement from 2026-12-09 on are "after" for both changes; they cannot be told apart, and the earlier days are "before".**
- On an iPhone 13 profile (WebKit, 390x664), after the phone bar's "Next step" jump on /rrsp-calculator/: the button sits at 571 to 627px of 664 (production, 5179ab6). With the full terms above the button it sat at 749 to 805, off the screen (local build, the first version of the change).
- Cookies on production after the owner switched Bot Fight Mode off (dashboard read at about 20:15): `cf_clearance` in Chromium and WebKit at about 20:00; at about 20:50, none in a nine-page Chromium visit, `cf_clearance` in a WebKit iPhone-profile visit; Cloudflare's script found by curl in the home page's HTML only.

## v15, 2026-12-30: a simpler site (before: production at `085663a`; after: branch `simple-v15-ui`)
**What it started from** (the site's visit log, Cloudflare D1, Canadian visits without hosting networks, about December 8 to 30; small numbers, a direction and not a proof): `/` 64 views, 47 with input, 15 saw a referral button, 1 click, typical scroll 39%, 28 s; `/fr/` 22 views, 19 with input, 7 saw the button, 0 clicks, 23%, 27 s; `/fr/calculateur-celiapp/` 11 views, 2 saw it, 0 clicks; other pages 1 to 5 views, 0 clicks. Visits: 61 desktop, 48 phone, 6 tablet. **So the first thing to read after this ship is the share of home views that see the referral button (23% on `/`, 32% on `/fr/` before).**
Page height in pixels and words a visitor sees with the folds closed (Chromium):
| Page | 390 wide: before | after | 1440 wide: before | after |
|---|---|---|---|---|
| / | 13,088 px, 1,461 words | 9,886, 1,051 | 7,528, 1,609 | 6,580, 1,138 |
| /fr/ | 14,808, 1,849 | 10,891, 1,212 | 8,619, 2,021 | 7,109, 1,307 |
| /rrsp-calculator/ | 9,216, 1,011 | 8,705, 835 | 5,669, 1,068 | 5,059, 835 |
| /fhsa-calculator/ | 9,598, 1,091 | 8,574, 795 | 6,039, 1,148 | 5,173, 795 |
| /take-home-pay/ | 9,760, 1,349 | 9,116, 1,140 | 6,284, 1,343 | 6,009, 1,134 |
| /tax-refund/ | 7,762, 900 | 7,172, 707 | 4,193, 900 | 3,945, 707 |
| /ontario/ | 13,505, 1,723 | 10,813, 1,162 | 8,902, 1,780 | 6,791, 1,162 |

After "See how to start" on a 390x664 screen (an iPhone with Safari's bars), the account button ends at 540 px in English and 620 px in French.

### v15.1: speed on a phone
Source: Chromium at 390x844, processor slowed 4 times, 1.6 Mbps with 150 ms delay, both builds served from this computer with the same compression, runs alternated, medians. The computer was busy, so read the differences and not the absolute times; these are lab figures, not visitors' phones. Two rounds, not to be chained: the runs were made at different moments.

| Round | Page | Largest text on screen | Slider, ms per frame |
|---|---|---|---|
| 1: live (`6778785`) to no entrance animation, one redraw per frame (5 runs) | / | 5,140 ms to 2,324 | 193 to 122 |
| | /fr/ | 3,552 to 1,640 | 166 to 85 |
| | /rrsp-calculator/ | 2,120 to 2,260 (no gain) | 162 to 108 |
| | /take-home-pay/ | 2,236 to 2,024 | 66 to 59 |
| 2: a trial, not shipped (DECISIONS v15.1): sections drawn when near (7 runs) | / | 2,168 to 1,364 | 111 to 75 |
| | /rrsp-calculator/ | 2,208 to 1,696 | 90 to 94 (no gain) |

Layout shift: 0.003 at most. At 320, 360, 390, 430 and 844x390, on nine pages with every fold open: no sideways scroll, no field under 16px, no text under 12px.

## v14.4, 2026-12-15: every page in plain words (before: production on 2026-12-14, 76 pages saved that evening; after: branch `simplify-dec15` at the batch K commit, local build; live on 2026-12-15 at `bc13f4e`, whose build is byte for byte the batch K build)
"86e277c" is the branch before batch G, with each account said in one sentence; "G" is the build of the batch G commit (`881882d`); "H" is the build of the batch H commit (`b30714f`), which only cuts long sentences; "I" is the build of the batch I commit, which changes eleven places that two first-time readers and the second QA review pointed at; "J" is the build of the batch J commit, which changes seven places in the text the scripts draw once a visitor types; "K" is the build of the batch K commit, which changes four phrases of the shared calculator. Sentence and first-screen figures come from session scripts that are not in the repo (HANDOFF "Traps"); what they measured is held from now on by `tests/short-sentences.test.ts` and `e2e/calculator-first-screen.spec.ts`.
| Measure | Before | After | Source |
|---|---|---|---|
| Pages built / sitemap URLs | 77 / 76 | 77 / 76 (38 French, plus the bilingual 404) | check-dist |
| Unit tests | 685 (47 files) | 763 (51 files; typecheck clean) | `npm test` |
| check-dist | 0 errors, 0 warnings | 0 errors, 0 warnings | `npm run check:dist` |
| Titles, descriptions, `h1`s, canonicals, FAQ questions, on 76 pages | | identical on 76 of 76 | a script comparing the build with the saved live pages |
| Referral links / pages with one / text between the disclosure sentence and the button | 122 / 64 / none | 122 / 64 / none | the same |
| Figures, dates, years and form numbers on a page that the live page does not have | | none but the page dates ("December 15, 2026", « 15 décembre 2026 », 16 pages each); on I the comparison also lists the two home pages, which write "line 20805" inside a sentence where the live pages begin one with "Line 20805" | the same |
| Calculator figures against the live site: nine incomes ($20,000 to $400,000) x Ontario and Quebec x a $5,000 contribution, on the RRSP and FHSA calculators and the home plan, both languages | | 1,296 figures in 144 cases, 0 differences; $1,217 (Ontario) and $1,516 (Quebec) at $60,000 in 16 places (G; on H, I, J and K again: 1,296 figures in 144 cases, 0 differences each time) | Chromium on the local build and on production, the visit log's endpoint blocked |
| Page-and-account pairs where a page names an account in running text before saying what it is | 170 of 220 (measured on the branch at `6511b4c`, where the eight shared places were still as on the live site) | 0 of 220; 12 pairs under three listed exceptions | `npm run check:mentions` |
| **Sentences a reader sees without opening a fold, English** (38 pages, Wealthsimple's sentences left out) | 2,453 sentences, 33,724 words; mean 13.7, median 11; over 25 words 10.3% (253); over 35 words 1.9% (47) | 86e277c: 39,159 words; mean 14.6; over 25 words 10.9%; over 35 words 2.9% (79). **G: 2,798 sentences, 38,981 words (+15.6%); mean 13.9, median 12; over 25 words 7.6% (214); over 35 words 1.8% (51)**. **H: 2,815 sentences, 39,001 words (+15.6%); mean 13.9, median 12; over 25 words 7.2% (204); over 35 words 1.3% (36)**. **I: 2,832 sentences, 39,254 words (+16.4%); mean 13.9, median 13; over 25 words 7.3% (206); over 35 words 1.3% (36)**. J and K: 2,832 sentences, 39,269 words (+16.4%); mean 13.9, median 13; over 25 words 7.3% (207); over 35 words 1.3% (36) | a script over the built `<main>` of each page: text of `p`, `li`, `summary`, `dd`, `figcaption`, closed folds left out, tables and forms left out |
| **The same, French** (38 pages) | 2,526 sentences, 40,616 words; mean 16.1, median 13; over 25 words 16.9% (428); over 35 words 6.5% (163) | 86e277c: 46,060 words; mean 16.7; over 25 words 18.3%; over 35 words 6.9% (190). **G: 2,875 sentences, 45,802 words (+12.8%); mean 15.9, median 14; over 25 words 14.9% (427); over 35 words 4.6% (133)**. **H: 2,898 sentences, 45,828 words (+12.8%); mean 15.8, median 14; over 25 words 14.5% (420); over 35 words 3.9% (114)**. **I: 2,917 sentences, 46,079 words (+13.5%); mean 15.8, median 14; over 25 words 14.4% (420); over 35 words 3.9% (113)**. J and K: 2,917 sentences, 46,090 words (+13.5%); mean 15.8, median 14; over 25 words 14.4% (420); over 35 words 3.9% (113) | the same |
| Sentences over 35 words that the live page does not have (different sentences) / pages with more of them than on the live site | | English: 86e277c 26 / 23 pages; G 23 / 7 pages; **H 10 / 2 pages** (6 of the 10 on the methodology page). French: 86e277c 53 / 18 pages; G 48 / 8 pages; **H 31 / 4 pages** (12 of the 31 on the methodology page). I: 10 / 2 pages and 31 / 4 pages, as on H. **J and K: 10 / 2 pages and 31 / 3 pages**: the same sentences as on H but one, the French refund calculator’s condition sentence (44 words where it had 39), and the French marginal-rate guide no longer has more of them than the live page | the same script, sentences matched with figures left out |
| **Phone first screen, 390x844: where the first field starts (lines of the intro)**, /rrsp-calculator/ | y=499 (5 lines) | 86e277c: 633 (10). G: 579 (8) | Chromium, fonts loaded, `getBoundingClientRect` of the first visible input or select in `main` |
| /fhsa-calculator/ | 499 (5) | 86e277c: 660 (11). G: 579 (8) | the same |
| /tfsa-calculator/ | 567 (6) | 86e277c: 648 (9). G: 621 (8) | the same |
| /tax-refund/ / /take-home-pay/ | 452 (5) / 533 (8) | 479 (6) / 587 (10), unchanged by G | the same |
| /capital-gains/ / /investment-calculator/ / /ontario/ and /quebec/ | 452 (5) each | 582 (9) / 506 (7) / 506 (7), unchanged by G | the same |
| /fr/calculateur-reer/ | 552 (7) | 86e277c: 687 (12). G: 606 (9) | the same |
| /fr/calculateur-celiapp/ | 552 (7) | 86e277c: 795 (16). G: 660 (11) | the same |
| /fr/calculateur-celi/ | 663 (8) | 86e277c: 770 (12). G: 743 (11) | the same |
| /fr/remboursement-impot/ / /fr/salaire-net/ | 691 (13) / 614 (11) | 718 (14) / 667 (13), unchanged by G | the same |
| /fr/gain-en-capital/ / /fr/calculateur-placement/ / /fr/ontario/ and /fr/quebec/ | 570 (7) / 521 (6) / 506 (7) | 698 (11) / 601 (9) / 533 (8), unchanged by G | the same |
| The first field is whole on the first screen (ends at or above y=844), 18 calculator pages | 18 of 18 | 18 of 18 (the test also refuses a start more than one line lower than G's). H changed no calculator page, so the positions above hold for it. **I: 18 of 18.** /fr/remboursement-impot/ starts at 691 with a 13-line intro, where the live site has it; the 17 others start where they did on G, to the pixel. **J: 18 of 18**, each first field where it was on I, to the pixel (measured against the batch H build, with /fr/remboursement-impot/ at 691 as on I). K changes no intro: 18 of 18 in the suite | `e2e/calculator-first-screen.spec.ts`, mobile project |
| The line under the answer, a $5,000 RRSP deposit on $60,000, phone 390 wide (lines at 390 / 375 / 360) | English RRSP calculator 7 / 7 / 8; French 10 / 10 / 11; French FHSA calculator 7 / 7 / 8 (measured on H, whose sentence is the live site's) | I: English 9 / 9 / 10; French 12 / 12 / 13; French FHSA 8 / 8 / 9. The sentence now says where the limit is found and how the saving shows up when you file. **J: English 9 / 10 / 10; French 12 / 13 / 13; English FHSA 6 / 6 / 7; French FHSA 8 / 9 / 9**: as on I at 390 wide, one line more at 375 ("usually", « En général ») | Chromium on the two local builds, height of `[data-out="savingsLine"]` over its line height |
| Script a page loads before anything is typed, 76 pages | 3,826,750 bytes in all | 3,850,410 (+0.6%); 34 pages unchanged, 42 grew, by 723 bytes at most (80,601 to 81,324 on a province page, +0.9%); new files: the English definitions 604 bytes, the French 1,183. **I: 3,855,192 (+0.7%)**; the same 42 pages grew, by 894 bytes at most (90,602 to 91,496 on the two home pages, +1.0%; a province page 80,601 to 81,471, +1.1%): the calculator's script is 147 bytes larger than on H and the plan's 186. **J: 3,866,064 (+1.0%)**; the same 42 pages grew, by 1,233 bytes at most (86,251 to 87,484 on the RRSP and FHSA calculators, +1.4%; a province page 80,601 to 81,834, +1.5%; the home pages 90,602 to 91,487): the calculator’s script is 363 bytes larger than on I (the block where it brings up a TFSA, the note above it and the line under the answer) and the plan’s 9 bytes smaller. **K: 3,865,134 (+1.0%)**; by 1,202 bytes at most (86,251 to 87,453, and a province page 80,601 to 81,803): the calculator’s script is 31 bytes smaller than on J | a script adding up the `<script src>` and `modulepreload` files of each page, build against the saved live pages |
| Pages whose first screen moves 4px or more when the web fonts arrive late, 1440 wide / 390 wide | 13 (worst 86px) / 10 (worst 42px) | 86e277c: 11 (worst 87px) / 10 (worst 42px). **G: 10 (worst 87px) / 10 (worst 42px)**; at 1440 the home page (87px, as on the live site), four guides and five province pages; none of the six account calculators at 390, 768, 1024, 1280 or 1440. H, I, J and K: the same 10 pages at 1440 and 10 at 390, to the pixel | each page laid out once with the web fonts and once with them blocked, block positions compared (no timing) |
| Edge inputs: every field of the 18 calculator pages empty, zero, 999,999,999,999, negative and letters, at 390 with touch and 1440 with a keyboard | | G, and again on H, on I, on J and on K (2,082 checks each, the same two Tab-count false alarms on the home pages): 2,082 checks: no script error, no "NaN" or "undefined" on a page, no sideways scroll (the sweep's own Tab count flags the two home pages, 25 of 26 controls; a second check that follows the Tab key itself reached 69 of 69 there) | Chromium on the local build |
| Sentences read as the other language, 77 built files | | 12, all on the 404 page, which is bilingual on purpose | a scan written apart from check-dist's |
| Browser tests, the full suite alone, 3 workers | (v14.2: 802) | `2ee7f16`: 812: 784 passed, 26 skipped, 2 failed (one wording pin in two projects, since updated). `86e277c`: 812: **786 passed, 26 skipped, 0 failed** (15.6 min). `881882d` (G), 864 tests with the first-screen file: **820 passed, 44 skipped, 0 failed** (15.2 min). `b30714f` (H): 864: **820 passed, 44 skipped, 0 failed** (18.3 min). The build of the batch I commit, before its push: 864 tests, 820 passed, 44 skipped, 0 failed (18.5 minutes). The build of the batch J commit, before its push: 864 tests, 820 passed, 44 skipped, 0 failed (19.0 minutes). The build of the batch K commit, before its push: 864 tests, 820 passed, 44 skipped, 0 failed (20.5 minutes) | `E2E_PORT=4335 npx playwright test --workers=3 --reporter=line` on the built `dist` |
| Where the calculator brings up a TFSA (marginal rate after the deposit under 25%, no FHSA deposit): how often its old first sentence, "Your RRSP deduction saves less than 25¢ per dollar right now", stood under an answer saying 25¢ or more comes back per dollar | | 17,297 of the 77,754 sampled states with a deposit and tax to save (22.2%); 26¢ or more in 7,152 (9.2%), from 1% in Quebec (15 of 1,250) to 16% in Ontario (1,134 of 6,968) and 28% in Prince Edward Island (641 of 2,318). Manitoba and Saskatchewan print "About 25¢" in most such states (4,514 of 5,923 and 5,246 of 6,844), because their lowest combined rates are 24.8% and 24.5%. A sentence about "one more dollar in an RRSP" would be false in 15 of 100,716 states (Ontario and Prince Edward Island; up to 49¢ per dollar). The tax reviewer's own probe, every income from $10,000 to $130,000: the block shows in 1,065,039 states, and in 34 the page's row prints "25%" beside "less than 25%" | the engine in a scratch test (`marginalRate`, `calculateTax`), 13 provinces and territories, 2026, incomes from $12,000 to $130,000 in steps of $37, deposits of $0, $500, $1,000, $2,500, $5,000, $10,000 and $20,000; not kept in the repo |
| Vercel previews of `881882d`, of `6ab8006` (batch J) and of `511283a` (batch K): pages, old addresses, a missing page | | `881882d`: 76 of 76 sitemap pages answer 200; the 13 one-to-one redirect rules and three film links answer as production does (308, same address); a missing page answers 404 in each language; every response carries `X-Robots-Tag: noindex`. **`6ab8006`: the same, 76 of 76, 13 of 13, five film links, 404 in each language, `noindex` on all 76; the batch J sentences are served (six in pages, five in scripts); the deployment was ready about 41 seconds after the push**. **`511283a`: the same again (76 of 76, 13 of 13, five film links, 404 twice, `noindex` on all 76); batch K's phrases are served (4 in pages, 6 in scripts) and the phrases it replaced are gone (1 page, 6 script checks); ready about 45 seconds after the push** | `curl` through a share link for each of the three deployments, each answer compared with production's |
| Independent reviews | | tax: seven rounds (no must-fix from the second on); French: seven rounds (no must-fix in the fourth, fifth and seventh; one in the sixth, the French twin of "If you owe tax"); QA on `86e277c`: 39 pages at 390, 768 and 1440 wide and four at 320, no must-fix; QA on `b30714f`: 34 pages at the same widths and the calculators at 320, no must-fix; two first-time readers, one per language, on the 11 most-visited pages: 18 places named, 11 changed in batch I; two more on the text the scripts draw (25 states per language): 7 places changed in batch J; a fifth stalled on API errors and was stopped without a report; on the pushed wording of batch J, one in English: 4 phrases changed in batch K; two in French were stopped without a report (one stalled on API errors, one ran over an hour); on the final wording (batch K), two in French with the capture cut in two (21 states): both answer that a newcomer cannot follow every page, for how the first account is chosen, Wealthsimple's conditions and « de votre poche »; they reported after rewriting had stopped, so nothing changed | the reviewers' reports, applied in `e645a3c`, `86e277c` and the batch G, H, I, J and K commits; sources read in TAX-SOURCES "Verified 2026-12-14" |
| The audit commit alone, `6691698`, run again on 2026-12-15 | | `npm run verify`: 697 unit tests in 48 files, 77 pages, `check:dist` 0 errors and 0 warnings. Full browser suite: 812 tests, **786 passed, 26 skipped, 0 failed** (26.3 min) | `npm ci && npm run verify && E2E_PORT=4336 npx playwright test --workers=2` in a scratch worktree at that commit |
| Final QA review, of `511283a` | | ready to offer, with notes; no defect: the RRSP and FHSA calculators, two province pages, the home plan, the refund and take-home calculators, the Tab key and the language switch, at 390 and 1440 wide in both languages; its three notes (an FHSA deposit of $9,000, the example line at an empty income, the sliders' focus ring) are the live site's behaviour | an independent reviewer with a real browser on a frozen copy of the pushed build; the three notes compared with the live site and with `main` |
| Production after the deploy (2026-12-15, `bc13f4e`, checked from 8:44 to 8:48 AM ET) | `2be3205`: 76 of 76 pages 200 | deployment ready about 43 s after the push; 76 of 76 sitemap URLs 200; redirects and 404 as before; 0 cookies after `/` and `/fr/` in a fresh profile; 0 Cloudflare challenge scripts on the home pages; 16 pages x 2 widths clean in a real browser; 2 calculator journeys with the expected figures; 18 sentence checks (new ones served, replaced ones gone); IndexNow HTTP 200 for 76 URLs | `curl` against https://maplesavings.ca, Chromium at 390 and 1440 wide with the visit log and the Cloudflare beacon blocked (the cookie check unblocked), `node scripts/indexnow.mjs` |

## v14.2, 2026-12-09: search season, wave 3 (before: 237c441, production; after: bb647b6, then the review-fix commit, local builds; pushed and live at 057c2b3 the same day)
| Measure | Before | After | Source |
|---|---|---|---|
| Pages built / sitemap URLs | 75 / 74 | 77 / 76 (38 French pages, plus the bilingual 404) | check-dist |
| Unit tests | 650 (44 files) | 677 (46 files; typecheck clean) | `npm run verify` |
| check-dist | 0 errors, 0 warnings | 0 errors, 0 warnings; new: every `[data-dated]` element (74) read on 7 days | `npm run verify` |
| Browser tests, the full suite alone | 728: 702 passed, 26 skipped | 802: 771 passed, 26 skipped, 5 failed (40.6 min, about 2.5 times v14.1's 16.4 min on the same machine) | `npm run build && E2E_PORT=4335 npx playwright test --workers=2` |
| The 5 failures, run again alone | | 3 passed (2 local-server `ECONNRESET`, 1 page that ended with the server); the tracker test's "same picture" (`e2e/track.spec.ts:563`, desktop) failed again on other pages | the same command, those two tests |
| `track.spec.ts:563`, desktop only, 7 groups | 237c441: passed twice | bb647b6: failed 2 of 2 (`/fr/`, `/fr/manitoba/`); f61f326 and 982f480 passed once each; 3f21b15 failed once (`/fr/nouvelle-ecosse/`), on a page byte-identical in 982f480 and 3f21b15 (and every script it loads) | `E2E_PORT=4336 npx playwright test e2e/track.spec.ts:563 --project=desktop --workers=2` against each commit's build |
| What differs when it fails | | with the tracker's script blocked, one page renders 1 RGB unit differently along a 2-pixel column of a calculator input's right border (`/fr/manitoba/`: x 645 to 646, y 599 to 638 of 1440 x 8896); the three blocked loads match each other, the six with the tracker on or its endpoint blocked match each other; the tracker writes nothing to the page | screenshots saved by a temporary copy of the test (not committed) |
| HTML of the new guides (with the inlined CSS) | | /blog/tax-brackets-canada-2027/ 118.2 KB, /fr/guides/paliers-imposition-canada-2027/ 124.2 KB | `wc -c` on dist |
| **After the four reviews (the review-fix commit):** unit tests | 677 (46 files) | 681 (46 files; typecheck clean) | `npm run verify` |
| Pages built / sitemap URLs / check-dist | 77 / 76 / 0 errors, 0 warnings | 77 / 76 (38 French) / 0 errors, 0 warnings | `npm run verify` (Vite's existing INEFFECTIVE_DYNAMIC_IMPORT note on `plan-view.ts` is a build log line, not a check-dist warning, and predates the wave) |
| Pages linking to the 2027 guide, per language | 2 | 17 (13 province pages, take-home pay, the marginal-rate guide, the 2026 guide, the guides index) | `grep` on dist |
| 2027 guide title with the site name / descriptions | 62 characters | 60 ("Tax Brackets 2027 Canada: Federal & Provinces \| MapleSavings"); EN description 146, FR 156 characters | built HTML |
| Full browser suite, first run on the review fixes (before the table and server fixes) | | 802: 773 passed, 26 skipped, 3 failed (42.3 min): `track.spec.ts:563` desktop "same picture" (`/fr/salaire-net/`), and 2 mobile groups of the same test lost to `route.fetch: read ECONNRESET` | `E2E_PORT=4335 npx playwright test --workers=2` on the verify build |
| `track.spec.ts:563` desktop, alone, by build (code W3-08's bisect) | | 237c441 (production): 1 of 2 runs rendered `/fr/nouveau-brunswick/` differently, the other lost a group to ECONNRESET; f61f326: a layout shift of 0.0445 with the tracker on (0 blocked) on `/blog/marginal-tax-rate-explained/`, plus ECONNRESET; the review-fix build: 1 pass, then (diagnostic copy) `/saskatchewan/`, then `/fhsa-calculator/` and `/fr/calculateur-reer/` | each build in a temporary worktree, the test alone, `--workers=2` |
| What differed | | `/saskatchewan/`: 4 extra hidden "Slide sideways" `<p>` with the tracker on (the hint measured before the fonts, then hidden): fixed in `src/scripts/tables.ts`. `/fhsa-calculator/`, `/fr/calculateur-reer/`: the tracker-on and script-blocked pictures and element boxes identical; the difference was with the endpoint-blocked loads (not captured). After the fix: 1 pass, then `/fr/nouveau-brunswick/` again | a temporary copy of the test that saved each mode's screenshot and element boxes (not committed) |
| Full browser suite, final run (table and server fixes) | | 802: **775 passed, 26 skipped, 1 failed** (41.6 min): the paint-only "same picture" on mobile (`/take-home-pay/`); no ECONNRESET, no other failure. Not a clean run: the remaining failure is the one that also appears at 237c441 | `E2E_PORT=4335 npx playwright test --workers=2` on the final verify build |
| **Closing commit (2026-12-09, after b8a89b4):** meta descriptions over 158 characters, built pages, both languages | 2: the 2025 and 2026 brackets guides, 163 each (Ahrefs site audit) | 0: those two at 154; the longest 157 (`/fr/calculateur-celi/`, `/fr/guides/`); check-dist now fails over 158 (it warned over 165) | check-dist; a script over `dist` |
| robots.txt: crawlers named and asked to stay out / named and allowed | 9 / 5 | 20 / 5 (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot unchanged; everyone else allowed by `*`) | `public/robots.txt`, `tests/robots.test.ts` |
| Unit tests | 681 (46 files) | 685 (47 files; typecheck clean); 77 pages (38 French), check-dist 0 errors and 0 warnings, 76 sitemap URLs | `npm run verify` |
| Screenshot differences between loads, every page in both projects (each page loaded with the tracker on, its script blocked, its endpoint blocked, then on again: 462 comparisons) | | pixels: 2 comparisons, 28 and 14 pixels one colour unit apart at x 645 to 646 (a text field's right border; `/capital-gains/` on vs script blocked, `/fr/nunavut/` on vs on again), boxes and text identical; a hidden "Slide sideways" `<p>` in one load and not the other: 2 comparisons (`/fr/nunavut/` desktop, on vs on again; `/fr/manitoba/` mobile, on vs endpoint blocked), pictures identical. Nothing else differed | a temporary spec (not committed): CSS-scale screenshots after network idle, `e2e/pixels.ts` |
| The hardened "same picture" against deliberate tracker changes (group 1 of 7, desktop, 11 pages) | | a fixed 20px banner when the endpoint answers: fails on 11 of 11 pages, against both other modes; the h1 one colour unit darker: 11 of 11; a 40px `footer::after` square: 11 of 11; an in-flow 20px banner: fails on the layout-shift check | temporary mutations of `src/scripts/track.ts`, built and run one at a time, reverted (`git diff` empty) |
| Full browser suite, the closing commit | 802: 775 passed, 26 skipped, 1 failed (41.6 min) | 802: **776 passed, 26 skipped, 0 failed** (25.7 min, the first full run), the 14 "same picture" groups included | `npm run build && E2E_PORT=4335 npx playwright test --workers=2` |

## v14.1, 2026-12-09: search season, wave 2 (before: 203a889, production; after: the review-fix commit on top of ca37330, local build; live the same day)
| Measure | Before | After | Source |
|---|---|---|---|
| Pages built / sitemap URLs | 73 / 72 | 75 / 74 (37 French pages, plus the bilingual 404) | check-dist |
| Unit tests | 611 (41 files) | 650 (44 files; typecheck clean) | `npm run verify` |
| check-dist | 0 errors, 0 warnings, 73 pages | 0 errors, 0 warnings, 75 pages | `npm run verify` |
| Browser tests | 690 (664 passed, 26 skipped) | 728 tests: 702 passed, 26 skipped, 0 failed (16.4 min). Three full runs: the first, on the build before the information-returns source was added, 702 passed; the second, on the final build, 701 passed and 1 failed on a local-server ECONNRESET in the tracker screenshot test (`route.fetch`), which passed in the other two; the third, the final state, clean | `npm run build && E2E_PORT=4335 npx playwright test --workers=2` |
| Review findings (tax, French, SEO, code) | | 2 block-level (SEO, code; both on statements, one also the tax review's only error), every should-fix and the cheap notes applied; 5 not applied with reasons (tax T3, T4, T5; code F9; the SEO review's step to make the RRSP guide read `FILING`) | the four reviews; DECISIONS "search wave 2, the review fixes" |
| Words on an English province page (main text) | about 1,930 | about 2,300 | wave-2 SEO review, 2026-12-09 |
| Page weight, HTML | | province pages +1.4 KB (+6%), /take-home-pay/ +2.3 KB (+11%); the new guides 21.0 KB (English) and 22.4 KB (French) | wave-2 SEO review, 2026-12-09 |

**How much of a province page is its own** (wave-2 SEO review, 2026-12-09: the share of the first page's five-word sequences, in its main text, that the other page or pages do not have; "masked" replaces every number and province name first, so it counts wording only). Before is the production HTML (203a889), after the reviewer's build of wave 2 before the review fixes, which changed a few headings and one sentence per page and were not re-measured.
| Pair or page | Unmasked, before → after | Masked, before → after |
|---|---|---|
| Ontario vs B.C. | 20.9% → 22.9% | 7.1% → 7.3% |
| Ontario vs Alberta | 20.9% → 22.8% | 7.4% → 7.8% |
| French Quebec vs French Ontario | 33.1% → 34.6% | 21.9% → 21.4% |

| Page vs all 12 others, masked | Before → after |
|---|---|
| Ontario | 6.5% → 6.8% |
| B.C. | 3.0% → 2.5% |
| Alberta | 3.3% → 2.8% |
| Quebec | 17.6% → 16.8% |
| New Brunswick | 0.6% → 0.5% |
| Saskatchewan | 1.5% → 3.4% |
| Northwest Territories | 1.6% → 2.7% |
| Nunavut | 2.7% → 3.5% |
Reading: the shared RRSP table adds the same wording to every page, so pages without new hand-written notes (B.C., Alberta, New Brunswick) became slightly less their own; Saskatchewan and the territories, which gained sourced notes, became more. Next actions lists one or two sourced facts each for NB, NL, PEI, Alberta and B.C.

## v14, 2026-12-09: search season, wave 1 (before: ae99837, production; after: the review-fix commit on top of 4366f7c, local build; live the same day)
| Measure | Before | After | Source |
|---|---|---|---|
| Zero amounts ("$0", « 0 $ », "0%", "0¢") in the visible answer panels of the HTML, before any script runs | 376, on 38 of 38 calculator and province pages | 0 on 38 of 38; the build now fails on any (check-dist R1 to R4) | the same counting script on production pages fetched by HTTP and on `dist/` (private scratch `measure.mjs`), 2026-12-09 |
| JavaScript per page, raw / gzip (the page's scripts and every chunk they import; French words load later and are not counted) | /rrsp-calculator/ 80.1 / 33.7 KB; /ontario/ 74.6 / 31.2; /take-home-pay/ 45.7 / 21.1; /tax-refund/ 51.2 / 23.4; /capital-gains/ 42.9 / 19.8 | 82.2 / 34.6; 76.7 / 32.2; 46.5 / 21.6; 52.6 / 24.1; 44.3 / 20.6 (the shared view functions now ship with each calculator) | same script |
| JavaScript, unchanged pages | /, /tfsa-calculator/, /investment-calculator/, /blog/rrsp-tax-refund/: 88.0, 45.1, 36.4, 20.9 KB raw | the same | same script |
| Unit tests | 584 | 611 (41 files) | `npm run verify` |
| check-dist | 0 errors, 0 warnings, 73 pages | 0 errors, 0 warnings, 73 pages; mutation checks: a missing answer sentence, a "0¢", a page without its panel and a panel with its figures hidden each fail the build | `npm run verify`; mutated copies of `dist/` in scratch |
| Browser tests | 569 passed, 26 skipped (45216bf) | 690 tests: 664 passed, 26 skipped, 0 failed (first run 659 passed and 5 failed: four tests pinning the old $10,000 question, updated and rerun 18 of 18; one local-server ECONNRESET, rerun 2 of 2) | `E2E_PORT=4335 npx playwright test --workers=2` |
| /rrsp-calculator/'s first link in the home page's `<main>` | at 54% of its characters | at 15% | SEO review of 4366f7c, 2026-12-09 |

## v13, 2026-12-09: the French site and the review's fixes (before: db4551a, production on 2026-12-08; after: 53c264b, live 2026-12-09)
| Measure | Before | After | Source |
|---|---|---|---|
| Pages built / sitemap URLs | 37 / 36 | 73 / 72 (36 French pages, plus the bilingual 404) | check-dist |
| Unit tests | 255 | 584 (39 files) | `npm run verify` on 53c264b, 2026-12-09 |
| Browser tests | 337 passed, 10 skipped | 552 passed, 18 skipped (570 in the suite) | the session's final Playwright run on 53c264b; `npx playwright test --list` counts 570. The run on a060b2e, before the pre-merge tests, was 528 passed and 18 skipped (private `e2e-final.log`) |
| check-dist | 0 errors, 0 warnings | 0 errors, 0 warnings | `npm run verify` |
| Referral links on production, each exactly `https://www.wealthsimple.com/invite/E7IMSP` with `rel="sponsored noopener noreferrer"` | 59 on 30 pages | 118 on 60 pages, all | curl of the 72 sitemap URLs (72 × HTTP 200), 2026-12-09 about 02:33 Eastern |
| Cookies on a first production visit | `cf_clearance`, set on the first load of `/` in Chromium desktop, Chromium iPhone 13 and WebKit iPhone 13; never on other pages (2026-12-08, 22:35 Eastern) | **none** in three fresh profiles (the same three engines; `/`, `/fhsa-calculator/`, `/about/`, `/privacy/`), and no `Set-Cookie` in any response (2026-12-08, 23:33 to 23:35 Eastern, after aa59f04) | the owner's private session notes: `cf-cookie.md` (before) and the recheck runs (after) |
| Cloudflare scripts in the home pages' HTML | the JavaScript Detections loader and the Web Analytics beacon on `/` | neither on `/` or `/fr/`; the beacon still on other pages (/about/, /fr/a-propos/) | curl with a browser user agent, 2026-12-09 about 02:35 Eastern |
| Review findings (11 reviews, each finding checked by a second agent) | | live site: 0 blocker, 31 important, 4 refuted; the French build plan: 4 "blocker" and 19 "important" items, which were build steps | private `VERIFIED-FINDINGS.md` |
| Pre-merge reviews | | 6; one blocking error (the FHSA October 1 wording, three places per language), fixed in 53c264b | private `PREMERGE.json` |
| French corrections from ten independent readers | | 147 (108 in 5bba7dc, 39 in the fix wave) | private `fr-review/` |
| French titles over 60 characters | | 3 (both French bracket guides 63, /fr/ 61); 0 in English | the 53c264b build, 2026-12-09 |

**JavaScript per page** (KB, raw / gzip: every module script the page loads and its static imports; French pages also fetch their words after the page loads, not counted here). Measured on 2026-12-09 with one script on the db4551a build kept in the owner's private folder and a fresh build of 53c264b; the "before" column matches the pre-merge code review's measurement of production.
| Page | db4551a | 53c264b |
|---|---|---|
| / and /fr/ | 73.6 / 29.3 | 89.4 / 35.4 |
| /fhsa-calculator/, /rrsp-calculator/ and their French twins | 57.9 / 25.0 | 81.4 / 34.0 (101.3 / 39.0 on a060b2e, before the pre-merge fix) |
| Province pages, 13 in each language | 55.3 / 23.7 | 75.8 / 31.5 (92.6 / 35.5 on a060b2e) |
| /tax-refund/ | 43.1 / 19.6 | 51.7 / 23.5 |
| /take-home-pay/ | 37.9 / 17.5 | 46.0 / 21.2 |
| /tfsa-calculator/ | 37.8 / 17.2 | 45.4 / 20.6 |
| /capital-gains/ | 36.1 / 16.5 | 43.2 / 19.8 |
| /investment-calculator/ | 39.1 / 17.2 | 36.5 / 16.8 |
| Guides, /about/ | 29.6 / 13.1 | 20.6 / 10.1 |

The calculators grew with the review's new messages and states, the formatter and the route map; guides and /about/ shrank because the visit log no longer imports `site.ts` (its script: 10.5 KB compressed before the session, 7.5 KB after; a060b2e). No single file is over check-dist's 60 KB budget.

**Referral blocks changed on 2026-12-09 (read this before any click reading).** From 53c264b (live about 02:30 Eastern), the terms beside every referral button name the accounts that count (a self-directed, managed, crypto or chequing account), the fees (managed portfolios 0.2% to 0.5% a year plus fund costs; 1.5% to convert currency on US-listed trades) and transfer-out fees; the closing band's title is "Open the account that fits" (the RRSP calculator's band starts "Open the account the calculator points you to"); buttons tell screen readers they open a new tab. The one-sentence English disclosure before each button is unchanged, and French pages carry its French twin. At zero income or with no RRSP room, the FHSA and RRSP calculators no longer promise "$0" or ask for an amount: at zero income the FHSA button stays, with steps that name no amount; with no RRSP room the button becomes a TFSA one. Clicks from 2026-12-09 on are "after" for v12.1 (the disclosure before the button) and v13 together; they cannot be told apart.

**French pages went live on 2026-12-09** (53c264b, about 02:30 Eastern): the marker for Search Console (36 new URLs, hreflang) and the visit log (French calculator pages are logged under their English twin's tool code; the path gives the language).

**v13.1 live 2026-12-09 at 45216bf** (the production design pass's layout fixes; CHANGELOG v13.1).
| Measure | Value | Source |
|---|---|---|
| Browser tests | 569 passed, 26 skipped, 0 failed | the full Playwright run on the 45216bf build, before the push |
| Unit tests / check-dist | 584 / 0 errors on 73 pages | `npm run verify` on 45216bf, before the push |
| Sitemap URLs answering 200 | 72 of 72 | production after the push |
| Referral links on production | 118, each with `rel="sponsored noopener noreferrer"` | production after the push |
| Cookies and script errors, fresh WebKit iPhone profile (`/fr/`, `/fr/calculateur-celiapp/`, `/fr/calculateur-reer/`, `/`, `/fr/zzz/`) | 0 cookies, 0 script errors | production after the push |
| Cookies, localStorage and hosts contacted, fresh WebKit iPhone and Chromium desktop profiles (including `/fr/` and `/fr/confidentialite/`) | 0 cookies, localStorage empty, only maplesavings.ca and static.cloudflareinsights.com | the production QA pass on 53c264b, earlier on 2026-12-09 |

## Tax data cross-check (2026-12-08)
- **2026 brackets:** 13 of 13 non-Quebec schedules in `brackets.ts` match the CRA page "Tax rates and income brackets for individuals: 2026" exactly (thresholds and rates, compared by script). Quebec matches Revenu Québec's page (read in the owner's Chrome). **Corrected the same evening (v12):** matching that CRA page was not enough for Manitoba, whose figures on it (47,564 / 101,200) contradict the Manitoba Income Tax Act (47,000 / 100,000); the engine now follows the Act.
- **Seasonal claims** (tax-accuracy-reviewer, against canada.ca): FHSA, TFSA 2027, RRSP 2026/2027 limits and deadline, filing dates and the referral terms: correct, apart from the two fixes in the v11 fourth batch.

## v6 versus v5 (2026-12-02; production 5233be8 versus a local build of the v6 branch, same script, 390x844, Chromium)
Where the answer's first pixel sits on the page (lower is better: 844 is one phone screen), from `.scratch/measure-calc.mjs`:

| Page | v5 (production) | v6 | Controls above the answer, v5 → v6 |
|---|---|---|---|
| FHSA | 1,444 | 1,032 | 10 → 7 |
| RRSP | 1,578 | 1,097 | 9 → 7 |
| Ontario (13 province pages) | 1,504 | 787 | 9 → 6 |
| TFSA | 1,265 (shows $109,000) | about 770 ("Add your birth year") | 5 → 3 |
| Take-home pay | 989 | 814 | 4 → 4 |
| Tax refund | 1,278 | 1,046 | 9 → 11 (the fold summaries count as controls) |
| Capital gains | 948 | 899 | 4 → 4 |
| Investment growth | 1,234 | 1,053 | 6 → 7 |

Page height at 390: FHSA 8,684 → 7,163; RRSP 8,679 → 7,194; Ontario 9,776 → about 7,830. Desktop (1440x900): the answer was already above the fold on all eight and still is. These are layout measurements, not visitor behaviour: nothing here says whether more people finish a calculation or click through (that needs the event counter that is blocked on the owner).

## v10: a first-time visitor's walk (2026-12-08; local build of 1fcf413, Chromium, reduced motion, 390x844 and 1440x900; seo-cro-specialist's scripts in the v10 worktree's `.scratch/walk-v10/`)
Layout and wording only: nothing here measures clicks (the visit log started 2026-12-07; read it around 2026-12-21).
- **/bc/ at 390 (all 13 province pages share the template):** "RRSP" first at 540px, never spelled out; the first referral button at 1,832px; "FHSA (First Home Savings Account)" first spelled out at 3,817px; the "Buying a first home?" card had no link. Fixed in 5917853 (definition in the example card, FHSA spelled out on the card, a button that turns the FHSA on).
- **/blog/rrsp-vs-fhsa/ at 390 (page 10,998 tall):** the intro ended on "depends on…"; the answer's heading at 4,966px; the first calculator link at 6,990px, anchored "MapleSavings calculator". Fixed in 5917853 (short answer after the intro, link to the plan).
- **FHSA and RRSP calculators before any typing:** the answer said "Example", the next-step heading stated the example's saving as the visitor's ("Open your FHSA by December 31 to save about $1,811"). Fixed in 5917853.
- **Home page at 390:** "See the full plan" at 861 to 911px, just under the 844px fold, with 59px of eligibility fine print above the answer. Not changed (the first screen is protected: DECISIONS, design).
- **Home plan, $45,000 in Ontario, goal "anything else" or "retirement":** the plan says TFSA and never mentions the FHSA; the home-ownership question is not asked. Not changed (PROGRESS, v10 ranked list).
- No console errors and no horizontal scroll on the 11 pages walked at either width; one H1 each (QA, 320/390/1440, same day).

## v9: where the referral button sits (2026-12-07; local builds of c308bf4 and v9, `.scratch/walk.mjs`, Chromium, reduced motion)
Distance down the page of the first referral button after the answer ("result ends" is the bottom of the result panel). Layout only: nothing here measures clicks.

| Page | Result ends, 390 | Button before, 390 | Button after, 390 | Before → after, 1440 |
|---|---|---|---|---|
| Take-home pay | 1,545 | 2,699 (closing band) | 1,919 | 2,007 → 1,306 |
| Tax refund | 1,513 | 2,622 (closing band) | 1,888 | 1,923 → 1,155 |
| Capital gains | 1,421 | 2,399 (closing band) | 1,739 | 1,822 → 1,128 |
| Investment growth | 1,706 | 2,799 (closing band) | 2,158 | 2,052 → 1,359 |
| TFSA room | 1,038 | 3,555 (closing band) | under the result once a birth year gives an adult with room | 2,952 → same rule |
| FHSA | 1,621 | 2,311 | 2,046 | 1,839 → 1,205 |
| RRSP | 1,687 | 2,595 | 2,091 | 1,914 → 1,232 |
| Ontario (13 province pages) | 1,225 | 2,118 | 1,415 | 1,875 → 1,099 |
| /blog/rrsp-deadline/ (page 9,212 tall at 390) | n/a | closing band only | 3,783 | closing band → 2,860 |
| /blog/fhsa-deadline/ (7,684) | n/a | closing band only | 1,836 | closing band → 1,469 |
| /blog/rrsp-tax-refund/ (10,219; band was at 7,630 of 9,694) | n/a | 7,630 | 2,915 | 5,752 → 2,626 |

Competitors read the same day (static HTML through a fetch tool, not rendered): Wealthsimple's Ontario tax calculator has one product button, directly under "Your Results"; growsimple.ca puts its referral block right after the result, repeats it about six times and has no compensation disclosure on the page; fhsacalculator.ca and wealthnorth.ca have no account button near the result. None puts the visitor's own figure in the button; ours does on FHSA and RRSP.

## Authority
| Date | Ahrefs DR | Source |
|---|---|---|
| 2026-07-21 | 0.0 | public-domain-rating-free |
| 2026-12-02 | 0.0 | public-domain-rating-free |

## Analytics
Vercel Web Analytics live since 2026-12-01 (project project-9r14e, team ws-ref; query with the Vercel MCP `count_pageviews`/`aggregate_pageviews`, which needs `until`). Cloudflare Web Analytics is also auto-injected on the zone.

| Period | Visitors | Pageviews | From google.com | Devices | Source |
|---|---|---|---|---|---|
| 2026-12-01 | 4 | 31 | | | Vercel MCP, `aggregate_pageviews` by day |
| 2026-12-02 (to about 08:00 Toronto) | 3 | 35 | | | same |
| Both days | 7 | 66 | 2 visitors, 6 pageviews | phone 4 visitors / 15 views, desktop 3 / 51; Canada 5 visitors, US 2 | same, by referrer, device and country |
| 2026-12-02, re-read in the afternoon (v5 session) | 4 | 52 | google.com still 2 visitors / 6 views over both days; vercel.com 1 / 1 | | same |
| 2026-12-01 to 2026-12-08 (read 12-08, about 11:00 Toronto) | 47 | 255 | 4 visitors, 14 views | | Vercel MCP, `aggregate_pageviews` by referrer, day and path |

The week to 2026-12-08, by referrer (visitors): none or direct 29, l.instagram.com 10, m.facebook.com 5, facebook.com 3, google.com 4, bing.com 1, linkedin.com 1, vercel.com 1. By day: 4, 6, 18, 4, 7, 2, 4, 2 (Dec 1 to 8). By page: / 40, /blog 7, /tfsa-calculator 7, /rrsp-calculator 6, /fhsa-calculator 5, /disclosure 4, everything else 1 to 3. About 18 of 47 came through Instagram or Facebook, mostly in their in-app browsers: the reason for the referral code beside the buttons (v11). The visit log, same day: 2 visits since 2026-12-07 19:37 Eastern, 1 referral click on / (read-only query of D1 counts; it leaves out Do Not Track, opted-out and automated browsers).

**Referral sign-ups:** 0 as of 2026-12-02 (the owner, from the Wealthsimple app, before the v5 deploy). This is the only count of sign-ups; the owner checks it by hand.

Read this as "almost no traffic yet", not as a trend: two days, and most of the 66 views are one or two desktop visitors (45 views from 2 Canadian desktop visitors, very likely the owner and people checking the launch). Automated Playwright visits are not counted by Vercel. Pages seen: / 41 views, /blog 6, the four guides 2 to 3 each, /fhsa-calculator 2, /tfsa-calculator 2.

**What could not be measured at $0 on 2026-12-02** (the funnel and referral clicks are in the visit log since 2026-12-07)
- **The funnel's steps: measurable from v6.2 (2026-12-03).** Ahrefs custom events `calculator_started`, `calculator_completed`, `plan_viewed` (home only) and `referral_clicked`. Each carries a `tool` code, and referral clicks also carry a `placement` code (definitions: DECISIONS v6.2; MapleGrowth's event dictionary v1). Read them in the Ahrefs dashboard under Events. No figures yet.
- **Clicks on the referral link: measurable from 2026-12-02 (v6.1).** Ahrefs Web Analytics records link clicks (event `x-link-click`, the link's address with numbers removed, and the page it was on). Read it in the Ahrefs dashboard (Web Analytics, project 10103731). The Ahrefs MCP's `web-analytics-*` tools answer "Insufficient plan" on the free plan (checked 2026-12-03). First data: 1 page view on 2026-12-03, the owner's browser during the install check. Before that date nothing after the landing page was counted: Vercel's custom events can't be read on Hobby (API 402, "requires an Enterprise or Pro plan"), and Cloudflare Web Analytics has none. Sign-ups are still counted only by the owner, from the Wealthsimple app.
- **Search Console.** The Ahrefs connection is on the free plan ("Insufficient plan" for projects and the `gsc-*` tools), and a read-only request to the owner's Chrome session was held for the owner's approval and never delivered. The latest figures are the 2026-12-01 snapshot above.
- **Real-visitor speed.** Too few visits for field data.

**The site's own visit log (v7): collecting since 2026-12-07, 19:37 Eastern (00:37 UTC on 12-08).** No figures yet; the one test visit was deleted. It is the place to read:
- the funnel per calculator (viewed, started, answered, completed, result seen, button seen, clicked);
- referral clicks by placement, and what clickers did first;
- the field where an unanswered calculator was left;
- sources by campaign tag, including `utm_content`;
- exits, rage and dead clicks.
It answers the questions Ahrefs couldn't (above, "What cannot be measured"). Read it on its dashboard (its workers.dev address is in the Cloudflare dashboard, Workers & Pages, `maplesavings-analytics`; the password is the owner's), pick dates, press Load; every table exports to CSV.
- Record readings here with their date range and "visit log" as the source.
- It will not match Vercel's or Cloudflare's counts:
  - it sends nothing with Do Not Track or Global Privacy Control, after an opt-out, or from automated browsers;
  - it leaves out suspected bots (one page, under a second, nothing done) unless asked;
  - it counts a visit per browser tab.
- Ahrefs stopped at the same moment (its script left the site with 69d0c55). Its history, 2026-12-02 to 2026-12-07, stays in the Ahrefs dashboard (project 10103731). Don't add its counts to the visit log's.
- First questions to ask after two weeks: `analytics/README.md`, "The first questions to ask after two weeks". At 5 to 18 visitors a day, any rate built on fewer than about 30 visits is a hint, not a finding.

## Visit log v8: what it costs and how much it can take (2026-12-07)
Source: a local Worker (`wrangler dev`, local D1) reading its own counters, and `tests/track.test.ts`; the limits are Cloudflare's free plan (100,000 Worker requests, 100,000 D1 rows written and 5 million rows read a day).

| Measure | v7 (before) | v8 (after) | How measured |
|---|---|---|---|
| Rows written per page view | about 30 to 60 (2 per event) | **4.05** | 20 visits, 40 page views, 820 events sent to the local Worker: 162 rows written. A test holds it to 5 at most |
| Page views a day before writes run out | about 750 | **about 24,000** (full detail up to about 14,800, then the funnel and referral clicks only) | 100,000 divided by rows per page view; 60% and 90% are the Worker's own thresholds |
| Rows read to load the dashboard | every row of the period, on each load | about 41,000 for 28 days, 31,000 for 90 days | 60 days of test data, 1,218 visits, daily totals in `agg` plus today counted live |
| Rows read to count a day live | (not separate) | about 170 per visit | same data; v8's first draft read about 1,090 per visit before the five combined statements |
| Rows written to count 62 finished days | (none) | about 10,500 (about 170 a day) | hourly job on the same data |
| Tracker size, gzipped | 5,866 bytes | 5,592 bytes (Brotli 5,047) | `gzip -9` of the built chunk that contains `ms:visit:1`; v2 adds speed classes, script errors and the input flag |
| Tests | 223 unit | 227 unit (43 for the visit log) | `npm test` |

Production on 2026-12-07 (about 21:20 Eastern), from D1: 1 real visit stored since the log went live (a tablet, Canada, one referral click from the home page's plan). Too little to read anything from; first reading still planned for about 2026-12-21.

## Competitors: who answers our queries (sampled 2026-12-02)
Method: 42 queries through the session's web search tool (US-based index, one run each), so this shows which sites and page types get retrieved for a query, not Google.ca positions. Domain Rating from Ahrefs' free endpoint the same day. Not measured: our own position for any query (Search Console only), search volumes, or click share.

| Cluster (queries sampled) | Who holds the head terms | Small sites that also surface (Domain Rating) |
|---|---|---|
| FHSA calculator, room, limit, deadline, carry-forward, FHSA vs RRSP (9 + 4 long-tail) | canada.ca (the CRA has its own FHSA estimators), BMO, iA, Questrade, Scotiabank, Wealthsimple, H&R Block, the OSC's getsmarteraboutmoney.ca | fhsacalculator.ca (29; five tools, one URL each), wealthnorth.ca (47), lifemoney.ca (13), growsimple.ca (0.3), paychecktaxcalculator.net (11), yourincomecalculator.com (22), sum.money (8) |
| RRSP calculator, tax saving, refund, limit, deadline, room (8) | TurboTax, Ratehub, Globe and Mail tools, Questrade, TD, Fidelity, iA, CIBC, Wealthsimple, taxtips.ca (71), EY | fedratecalc.com (31), wealthnorth.ca, catax.tools (17), growsimple.ca, taxbracketcalc.com (0.3), waypointbudget.com (12), wealthsimplebonus.ca (0.1) |
| TFSA room, limit 2026 and 2027, TFSA vs RRSP (5) | canada.ca, NerdWallet, Questrade, Ratehub, MoneySense, taxtips.ca, Wealthsimple | drained.ca (2.1), catax.tools, waypointbudget.com, money.ca |
| Take-home pay and income tax by province (7) | careerbeacon.com (60), talent.com (79; a page per salary), Wealthsimple's tax calculator per province, TurboTax, worldsalaries.com (59), salaryaftertax.com (38) | wealthnorth.ca, paychecktaxcalculator.net, canadianmoneyhelp.ca (8), wealthawesome.com (42) |
| Tax refund, capital gains, growth, brackets, marginal rate (7) | Wealthsimple, TurboTax, H&R Block, taxtips.ca, Questrade, nesto.ca, wowa.ca (71), KPMG, PwC, MoneySense, news sites | wealthawesome.com, wealthnorth.ca, drained.ca |
| Which account first, first-home saving, first job (6) | Wealthsimple, the banks, Questrade, Co-operators, CPABC, NerdWallet, MoneySense, fool.ca | lifemoney.ca, usegreenline.com |

What the sample shows:
- **Head terms are held by the CRA, banks, brokerages and publishers with ratings of 60 to 80.** We are at 0.0, and Search Console had our home page at position 86 for "fhsa calculator". Nothing we change on a page moves that soon.
- **Small sites do get retrieved, for narrower questions, and they do it with one page per question.** The year and the answer are in the title: "RRSP & TFSA Limits 2027: $35,390 and $7,500" (drained.ca, rating 2.1, 3,200 words, seven questions, a sources list, a modified date), "RRSP Deadline 2027: March 1 for the 2026 Tax Year" (fedratecalc.com), "FHSA Limit 2026: $8,000 or $16,000? Your Exact Room" (lifemoney.ca, 5,100 words). We have no page for a limit, a deadline or a 2027 figure: those facts sit inside calculator pages and FAQs.
- **Several competitors print wrong or stale figures**: the 2025 RRSP limit ($32,490) labelled 2026, a $35,000 Home Buyers' Plan limit, a $69,500 TFSA total, a March 2 RRSP deadline for the 2026 tax year, and pages that still call the 2027 TFSA limit "expected". Being right, dated and sourced is a real difference we already have; it is not yet visible in titles or on the page.
- **Two sites run our model** (calculators that lead to a Wealthsimple referral): growsimple.ca repeats "Open your Wealthsimple account today and get your free bonus" three times on its FHSA page, and wealthsimplebonus.ca has an "RRSP Tax Refund Calculator 2026" (the URL returned 404 when fetched). Neither discloses the way we do.
- **Our pages, measured the same way** (local build, words inside `<main>`): home 2,362; FHSA calculator 1,040; RRSP 879; TFSA 719; a province page 984; take-home pay 502; refund 584; capital gains 437; growth 499; the RRSP vs FHSA guide 1,449. FAQ markup is on every calculator; breadcrumb markup only on province pages; a modified date only on guides.

## v5 versus v4.2 (2026-12-02; local builds of 0181800 and the v5 branch, same scripts on both)
| Measure | v4.2 | v5 | Source |
|---|---|---|---|
| Home page height, 390px phone | 14,699px (17.4 screens) | 10,783px (12.8 screens) | `.scratch/measure.mjs` (Chromium, reduced motion) |
| First referral button, 390px | 4,118px down | 1,874px down | same |
| First referral button, 1440px | 2,212px down | 1,476px down | same |
| Home page height, 1440px | 8,471px | 7,000px | same |
| Referral links on the home page | 3 | 2 (plan and closing band), each with its disclosure | same |
| Dollar figures in the home page text, 390px (distinct) | 50 (30) | 35 (26) | same |
| Words in the home page `main`, 390px | 1,494 | 1,086 | same |
| FHSA / RRSP calculator height, 390px | 8,441 / 8,436px | 8,684 / 8,679px (breadcrumb and "Keep going" links) | same |
| Beginner personas greeted by a "$0" headline | 4 of 8 | 0 of 8 | UX walk (v4.2), e2e "no beginner is greeted by a $0 headline" (v5) |
| Pages / sitemap URLs | 33 / 32 | 35 / 34 | check-dist |
| Sitemap `lastmod` | one fixed date for every URL | the day each page last changed; equals its `dateModified` (build-checked) | check-dist |
| Titles over 60 characters / descriptions over 156 | 7 / 4 | 0 / 0 | built HTML |
| All JS, gzip (largest chunk raw) | 35.6 KB (32.4 KB) | 35.9 KB (33.8 KB) | `.scratch/p1/measure.mjs` |
| All CSS, gzip | 20.4 KB | 20.3 KB | same |
| Home page HTML, gzip | 13.3 KB | 12.9 KB | same |
| dist total | 1,811 KB | 1,904 KB (two guides) | same |
| Home page, mobile Lighthouse 12.8, 4 runs each, before and after alternated: performance (median) | 76/80/81/67 (78) | 92/93/92/80 (92) | `.scratch/lh-interleave.mjs`, local static server, CPU 4x throttle |
| Same runs: total blocking time (median) / largest paint / planner script | 582 ms / 3.0 s / about 155 ms | 90 ms / 3.0 s / about 112 ms | same |
| First batch, not alternated (3 runs each, home then FHSA calculator) | home 73, FHSA calculator 67 | home 63, FHSA calculator 78 | `.scratch/lh.mjs`. The swings come from one long task Lighthouse cannot attribute (0.6 s to 3.3 s on identical code) while the machine was busy; that is why the alternated runs above are the ones to read |
| Unit tests / browser tests passing | 153 / 106 | 156 / 114 | `npm test`, `npx playwright test` |
| Design review scores (clarity, visual, trust, mobile, conversion path) | 8, 9, 9, 8, 8 (v4.2's own second pass) | 8, 7.5, 9, 7, 7 on the first v5 build, before its P1s were applied | design reviewer; not re-scored after the fixes |

Not measured, and not claimed: any change in clicks, sign-ups or rankings. The site counts page views only, and Search Console is not readable from here.

## v4.2 versus v4.1 (2026-12-02; local builds, same scripts)
| Measure | v4.1 (live until the v4.2 deploy) | v4.2 | Source |
|---|---|---|---|
| FHSA page on January 5, 2027 (browser clock moved) | "Contributions must be in by December 31, 2026", "Open your FHSA before December 31" | "Deposits made now count for 2027", "Open your FHSA and start your room" | e2e "wording that depends on the date" |
| Capped FHSA growth card, 390px wide | 758px tall, 10 to 11 lines of prose | 717px, a 2 to 3 line lead and a 4 to 5 line rule | design review, second pass |
| Calculators panel height | 427px | 391px, every row 78px | `.scratch/p1/shot-design2.mjs` |
| Phone menu, 700 to 767px wide | two columns, two territory names wrap | one column to 767px, two from 768px, no wrapped names | `.scratch/p1/check-nits.mjs`, Chromium and WebKit |
| Unit tests / browser tests passing | 145 / 96 | 153 / 106 | `npm test`, `npx playwright test` |
| All JS, gzip (largest chunk raw) | 34.1 KB (32.1 KB) | 35.6 KB (32.4 KB) | `.scratch/p1/measure.mjs` |
| All CSS, gzip | 20.1 KB | 20.4 KB | same |
| Home page HTML, gzip / words | 13.2 KB / 2,767 | 13.3 KB / 2,734 | same |
| dist total | 1,791 KB, 33 pages | 1,812 KB, 33 pages | same |
| Design review scores (clarity, visual, trust, mobile, conversion path) | 7, 8, 7, 7, 7 | 8, 9, 9, 8, 8 | the same independent reviewer, before the last five nits were fixed |

Not measured: whether any of this changes clicks or rankings.

## v4.1 versus v4 (2026-12-02; local builds of 1991726 and 3ce6485, same scripts on both)
| Measure | v4 (1991726, live until the v4.1 deploy) | v4.1 (3ce6485) | Source |
|---|---|---|---|
| FHSA plan, $8,000 a year, 10 years: "from you" / at 5% | $80,000 / $100,623 (the account takes $40,000) | $40,000 / $56,418, deposits stop in year 5 | browser, live vs local |
| Calculators panel height / fits a 1366x650 window | 689px / no, the last two items are cut off | 427px / yes; scrolls inside itself below about 510px tall | `.scratch/p1/repro.mjs`, `check-header.mjs` |
| Phone menu height in WebKit (iPhone 13, 664px viewport) | 1px, nothing visible, page scroll-locked | 592px, down to the bottom of the screen | `.scratch/p1/repro-engines.mjs` |
| Unit tests / browser tests passing | 102 / 76 (Chromium only) | 145 / 96 (3 in WebKit) | `npm test`, `npx playwright test` |
| All JS, gzip (largest chunk raw) | 31.3 KB (25.6 KB) | 34.1 KB (32.1 KB) | `.scratch/p1/measure.mjs` |
| All CSS, gzip | 20.0 KB | 20.1 KB | same |
| Home page HTML, gzip / words | 13.0 KB / 2,712 | 13.2 KB / 2,767 | same |
| dist total | 1,775 KB, 33 pages | 1,791 KB, 33 pages | same |

v4.1 is about 3 KB of JavaScript heavier (the room rules and the sentences that explain them). Not measured: whether any of this changes clicks or rankings.

### Mobile lab baseline, live site, before the v4.1 deploy (Lighthouse 12.8, 2026-12-02, one run each, on a machine that was busy with other work)
| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Bytes |
|---|---|---|---|---|---|---|---|---|---|
| / | 65 | 100 | 82 | 100 | 2.0 s | 2.9 s | 1,860 ms | 0 | 215 KiB |
| /fhsa-calculator/ | 92 | 100 | 100 | 100 | 1.7 s | 2.6 s | 220 ms | 0 | 187 KiB |
| /rrsp-calculator/ | 95 | 100 | 100 | 100 | 1.8 s | 2.7 s | 20 ms | 0 | 187 KiB |
| /ontario/ | 96 | 100 | 100 | 100 | 1.8 s | 2.6 s | 0 ms | 0 | 184 KiB |

Treat these as a first reading, not a baseline to tune against: one run each, and the home page's blocking time includes a 2.2 s task Lighthouse could not attribute (a busy machine is the likely cause; repeat three runs on an idle one before drawing anything from it). What the run does show reliably:
- Fonts are 124 of the 215 KiB on the home page (Bricolage Grotesque 76, Inter 48).
- Cloudflare's bot-check script (`/cdn-cgi/challenge-platform/…`, from Bot Fight Mode) took 376 ms of main-thread time and one 185 ms long task on the throttled phone, and its use of a deprecated storage API is the only best-practices warning (82 instead of 100 on the run where it was injected).
- The home page's largest paint is reported as the logo word with a 2.5 s render delay, so the headline is not what Lighthouse times. Worth understanding before any speed work.

### What the live site does in a visitor's browser (real-browser visit, 2026-12-02, Chromium)
- Cookies: one, `cf_clearance` (Cloudflare, HttpOnly, 365 days), set by `/cdn-cgi/challenge-platform/…/jsd/…` a few seconds after the first page. None from our build.
- Storage: `sessionStorage["ms:you:1"]` only. `localStorage` empty.
- Requests beyond our own files: `static.cloudflareinsights.com/beacon.min.js` and a POST to `/cdn-cgi/rum` per page (location and referrer without query string or fragment; timings; browser engine and version; no typed figure), Cloudflare's bot-check script and its POST, and `/_vercel/insights/script.js` (no event under automation).

## v4 versus v3 (2026-12-01, local builds of a4688f4 and `v4-fable`; same scripts on both)
v4 keeps the v3 design, so the fonts and most of the stylesheet are identical. The differences are the planner, the plan section and one new page.

| Measure | v3 (a4688f4) | v4 | Source |
|---|---|---|---|
| Phone (390x844), first screen | question 1 of 4, first input at y = 679, result after 5 steps | headline, the whole sentence, the account and the yearly figure | Codex audit; e2e "the first phone screen…" |
| Desktop (1440x900), first screen | the whole hero: hills, card with question 1 | the whole hero: hills, card with the sentence, the answer and the button (frame ends at y = 883) | e2e "the first desktop screen keeps the landscape…" |
| Pages opening on an empty $0 result | 15 (RRSP, FHSA, 13 provinces) | 0 | e2e "calculators open on a worked example" |
| Unit tests / browser tests passing | 75 / 39 | 102 / 76 | `npm test`, `npx playwright test` |
| Impeccable detector findings, 10 pages | 28 | 18 | `npx impeccable detect <url> --no-advisory` |
| …the kept identity (cream ground, labels above headings, the big headline, dated chips) | 18 | 16 | same |
| …everything else (skipped headings, long lines, nested cards) | 10 | 2 | same |
| Preloaded fonts | 122 KB | 122 KB | dist |
| All JS, gzip (largest chunk raw) | 25.1 KB (20.0 KB) | 31.3 KB (25.6 KB) | dist |
| All CSS, gzip | 19.3 KB | 19.9 KB | dist |
| Home page HTML, gzip / words | 10.5 KB / 1,978 | 12.9 KB / 2,712 | dist |
| dist total | 1,693 KB, 32 pages | 1,775 KB, 33 pages | dist |

v4 is a little heavier, not lighter: about 6 KB more JavaScript (the planner and the plan view) and a longer home page, because the whole plan is in the HTML from the start. Not measured: real-user Core Web Vitals, completion or click-through.

Independent design review of v4 (2026-12-01, before its eight findings were fixed; not re-scored since): clarity for beginners 7, visual quality 7, consistency with v3 7.5, mobile 6.5, trust 8, out of 10. The browser suite passes at 4 workers; with 10 workers on a busy machine two runs each had one test time out (a different test each time, no assertion failed).

## Performance (2026-12-01, local build)
32 pages, 1.6 MB dist. Largest JS chunk is 69.6 KB (Motion). taste-skill perf: CLS 0, 126 KB transfer on the homepage (from the 2.0 launch notes).

## v16: words in view, before and after (2026-12-31)
Source: words in the built page's visible text (closed folds, menus and footer not counted), the live site at `c167c04` against the v16 build; phone screens are page height over 844px at 390px wide.

| Page | Before (English) | After (English) | Before (French) | After (French) |
|---|---|---|---|---|
| Home | 1,036 | 690 | 1,191 | 750 |
| RRSP calculator | 835 | 435 | | |
| FHSA calculator | 797 | 460 | | |
| Take-home pay | 1,140 | 392 | | |
| Tax refund | 707 | 381 | | |
| Capital gains | 665 | 309 | | |
| Investment | 606 | 320 | | |
| TFSA | 650 | 311 | | |
| Provinces and territories | 1,160 to 1,290 | about 480 to 520 | 1,460 to 1,650 | about 570 to 600 |
| Deadline, refund, account guides | 1,048 to 2,461 | 231 to 359 | 1,214 to 2,877 | 272 to 408 |
| Bracket guides | 521 to 1,401 | 185 to 280 | | 207 to 314 |
| Privacy | 1,603 | 95 | | |
| Methodology | 1,168 | 79 | | |

On a phone the guides went from 7.4 to 19.5 screens down to 4 to 6, and province pages from about 10.3 to 8.3. These are sizes, not results: nothing here says yet whether more people finish or open an account. The visit log and Search Console will (compare from 2027-02-01).
