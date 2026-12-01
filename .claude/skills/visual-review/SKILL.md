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
- `ui-ux-pro-max` for patterns, typography and colour rationale. `taste-skill` to avoid generic AI aesthetics. 21st.dev for interaction ideas (adapt to vanilla Astro, check the licence, add no React).
- Keep the brand tokens in `src/styles/global.css` unless the change is a deliberate, recorded decision.

## 3. After (local)
`npm run build && npx astro preview --port 4321`, then the same captures from `http://localhost:4321/<page>/` as `after-*.png`.

## 4. Independent critique, at least two passes for substantial changes
- Pass 1: `design-reviewer` subagent with the URL and what changed (it takes its own screenshots). Implement its P1/P2 fixes when you agree; note any you reject and why.
- Pass 2: re-capture and run `design-reviewer` again on the refined version. Stop when the remaining issues are minor, not when you hit a count.
- Run `/web-interface-guidelines` on the changed components for the accessibility and interaction checklist.

## 5. Record
Copy the best before/after pairs into the companion audit folder (`../maplesavings-site-audit/notes/screens/<date>-<slug>/`), or keep them in `.scratch/` and reference them in PROGRESS.md. Don't commit screenshots to the repo. Summarize why the new version is better (beginner clarity, hierarchy, trust, mobile) in the final report.
