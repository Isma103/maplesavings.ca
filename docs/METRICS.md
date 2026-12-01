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

## Performance (2026-12-01, local build)
32 pages, 1.6 MB dist. Largest JS chunk is 69.6 KB (Motion). taste-skill perf: CLS 0, 126 KB transfer on the homepage (from the 2.0 launch notes).
