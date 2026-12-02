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

## Authority
| Date | Ahrefs DR | Source |
|---|---|---|
| 2026-07-21 | 0.0 | public-domain-rating-free |

## Analytics
Vercel Web Analytics live since 2026-12-01 (project project-9r14e, team ws-ref; query with the Vercel MCP `count_pageviews`/`aggregate_pageviews`, which needs `until`). 2026-11-01 to 2026-12-02: 1 visitor, 2 pageviews (first day after launch; automated Playwright visits are not counted). Cloudflare Web Analytics is also auto-injected on the zone.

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
