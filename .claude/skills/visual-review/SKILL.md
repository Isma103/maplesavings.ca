---
name: visual-review
description: Before/after screenshot protocol and iterative design refinement for MapleSavings interface changes. Use whenever a change affects layout, components, typography, colours, calculators' presentation or a new page, before and after implementing it.
---

# Visual review protocol

Functional tests are not enough: look at the rendered site.

## 1. Before (production, before you change anything)
```bash
D=.scratch/screens/$(date +%F)-<slug>
playwright-cli open https://maplesavings.ca/<page>/
playwright-cli resize 390 844 && playwright-cli screenshot --filename=$D/before-390.png --full-page
playwright-cli resize 768 1024 && playwright-cli screenshot --filename=$D/before-768.png --full-page
playwright-cli resize 1440 900 && playwright-cli screenshot --filename=$D/before-1440.png --full-page
```
(Check `playwright-cli --help` for exact flags if these differ. Interaction states matter too: take screenshots after entering calculator inputs.)
Read the screenshots and note the problems you are solving.

## 2. Research (substantial UI only)
1. `ui-ux-pro-max` for patterns, typography and colour rationale.
2. 21st.dev MCP: `search` or `get_inspiration` (free) to collect 3–5 reference patterns; open their previews. Call `get_component` only for the one you'll adapt (2 free retrievals/day), check its licence, and rebuild it in vanilla Astro + CSS with our tokens (no React, no Tailwind). No 21st AI generation (not on our plan).
3. Motion, only if movement helps comprehension: `search-motion-docs` (platform `js`) or `/motion` for the right pattern. CSS first, the `motion` package for scroll/inView/spring cases; always a `prefers-reduced-motion` path; no layout shift.
4. `taste-skill` as the final pass against generic AI aesthetics.
- Keep the brand tokens in `src/styles/global.css` unless the change is a deliberate, recorded decision.

## 3. After (local)
`npm run build && npx astro preview --port 4321`, then the same captures from `http://localhost:4321/<page>/` as `after-*.png`.

## 4. Independent critique, at least two passes for substantial changes
- Pass 1: `design-reviewer` subagent with the URL and what changed (it takes its own screenshots). Implement its P1/P2 fixes when you agree; note any you reject and why.
- Pass 2: re-capture and run `design-reviewer` again on the refined version. Stop when the remaining issues are minor, not when you hit a count.
- Run `/web-interface-guidelines` on the changed components for the accessibility and interaction checklist.
- If animations changed, run the `motion-reviewer` agent (or Motion's performance-audit skill inline for one file) and fix anything below a good MotionScore tier. Confirm with Playwright that reduced-motion emulation shows a static, complete page.

## 5. Record
Copy the best before/after pairs into the companion audit folder (`../maplesavings-site-audit/notes/screens/<date>-<slug>/`), or keep them in `.scratch/` and reference them in PROGRESS.md. Don't commit screenshots to the repo. Summarize why the new version is better (beginner clarity, hierarchy, trust, mobile) in the final report.
