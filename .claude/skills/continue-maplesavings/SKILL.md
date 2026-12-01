---
name: continue-maplesavings
description: Run one autonomous MapleSavings development cycle. Use when the owner says "Continue improving MapleSavings", asks to keep improving or growing the site, or starts an open-ended session on maplesavings.ca. Recovers state, reviews data, picks the highest-value work, executes, verifies, deploys and updates the handoff docs.
---

# One MapleSavings development cycle

You own the outcome. Work through these steps without asking for approval except where `CLAUDE.md` says the owner must decide. Keep the owner informed with short progress notes.

## 1. Recover state (≈5 minutes, don't skip)
- Paths: repo `maplesavings.ca` (if the session started in the companion audit folder, the repo is `../maplesavings.ca`).
- `git fetch && git status && git log --oneline -10`. Never discard or overwrite uncommitted work you didn't create; if you find some, find out what it is first and mention it.
- Read `docs/PROGRESS.md` (Next actions, Blocked on owner), skim `docs/ROADMAP.md` and the latest `docs/METRICS.md` entry.
- Quick production health: `curl -s -o /dev/null -w "%{http_code}" https://maplesavings.ca/` plus 2–3 key pages.

## 2. Refresh evidence (only what is cheap and available)
- Analytics (see `docs/PROJECT.md` → Analytics) and any Search Console data or exports. Note the date range and numbers in `docs/METRICS.md`.
- Calendar: what is seasonal in the next 4–8 weeks (FHSA Dec 31; TFSA room Jan 1; new-year payroll and brackets Jan 1; RRSP deadline ~Mar 1; filing Apr 30; budgets in spring; indexation figures in Nov).
- Anything time-sensitive in the tax data (new-year parameters published, budget changes) → `tax-year-update` skill.
- Wealthsimple referral terms changed? (Re-check when touching CTAs or monthly.)

## 3. Choose the work
- Candidates: ROADMAP items, new evidence, unresolved bugs, blocked items that became unblocked.
- If priorities aren't obvious, ask the `growth-strategist` subagent to rank them. You decide.
- Pick a realistic set for this session: usually 1 substantial item plus 1–3 quick wins. Accuracy problems jump the queue.
- If nothing is worth doing given the evidence, say so, record it in PROGRESS.md, and stop. Don't manufacture work.

## 4. Plan, then build
- Write a short plan (goal, files, risks, how you'll verify). Use Plan mode for big or risky changes.
- Before changing UI: capture "before" screenshots (`visual-review` skill).
- Build in small commits. Hooks run tests after tax edits and the full gate before pushes; never bypass them.

## 5. Independent review (scale to the change)
- Tax data, formulas or financial claims → `tax-accuracy-reviewer` (must PASS).
- UI → `design-reviewer` on screenshots, then refine, then a second review pass (`visual-review` skill).
- New pages, titles, CTAs → `seo-cro-specialist`.
- Before deploying UI or calculator changes → `qa-reviewer` (must not BLOCK).
- Resolve disagreements yourself and record notable ones in `docs/DECISIONS.md`.

## 6. Ship
- `deploy-maplesavings` skill: verify, push to `main`, confirm production, roll back if needed.

## 7. Hand off (always)
- `docs/PROGRESS.md`: replace the "Current state" and "Next actions" sections (keep them short and current), and update "Blocked on owner".
- `CHANGELOG.md`: user-visible changes with dates and commit hashes.
- `docs/DECISIONS.md`: new decisions (context, decision, why, revisit-when).
- `docs/METRICS.md`: dated measurements, with the source for each.
- `docs/ROADMAP.md`: re-rank, mark done items, add new evidence-backed ideas.
- Final report to the owner: what you found, changed and shipped (verified vs expected), evidence, test results, commits and deploy status, blockers, and the top next actions.
