# METRICS (dated baselines; every number has a source)

## Search (Google Search Console)
| Period | Clicks | Impressions | Avg position | Source |
|---|---|---|---|---|
| 28 days to 2026-07-15 (v1 site) | 12 | 273 | ~77 | GSC export in `../maplesavings-site-audit/` |

The July 2026 detail: mobile CTR 14% (10/70), desktop 0.9% (2/212). Top impressions came from "fhsa calculator" (57, position 81), "fhsa contribution calculator" (47, position 79) and "2025 tax brackets" variants (~30, position ~90). Province pages ranked at positions 19–37 and the tax refund page at 12. There is no newer GSC data yet: the owner's Chrome session couldn't be reached (permission-mode mismatch).

## Authority
| Date | Ahrefs DR | Source |
|---|---|---|
| 2026-07-21 | 0.0 | public-domain-rating-free |

## Analytics
Vercel Web Analytics live since 2026-12-01 (project project-9r14e, team ws-ref; query with the Vercel MCP `count_pageviews`/`aggregate_pageviews`, which needs `until`). 2026-11-01 to 2026-12-02: 1 visitor, 2 pageviews (first day after launch; automated Playwright visits are not counted). Cloudflare Web Analytics is also auto-injected on the zone.

## Performance (2026-12-01, local build)
32 pages, 1.6 MB dist. Largest JS chunk is 69.6 KB (Motion). taste-skill perf: CLS 0, 126 KB transfer on the homepage (from the 2.0 launch notes).
