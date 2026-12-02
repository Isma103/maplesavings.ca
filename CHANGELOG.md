# CHANGELOG

## 2026-12-01: v4 "Waymark" (branch `v4-fable`, Vercel preview only, NOT in production)
A rebuild of the experience on top of the v3 branch. Nothing here is live until the owner approves a merge to `main`.

**What a visitor sees**
- **Home page:** the five-step wizard is replaced by one editable sentence ("I earn $60,000 a year in Ontario and can put aside $200 a month for a first home") with the plan beside it, live. It opens on a labelled example, so the answer is on screen before any typing; on a 390px phone the question, the sentence, the account and the figure all fit the first screen (tested).
- **One colour per account, everywhere:** FHSA sun, RRSP pine, TFSA lake as solid fields (header, page masthead, plan); maple for tax tools; paper for guides. Changing the goal changes the account and the field colour, spreading from the word that was changed.
- **Results are worked sums:** label, dotted leader, figure, ruled total, key figure highlighted. Every total is built from the rounded lines above it. "How is this worked out?" shows the before-and-after tax, the federal and provincial parts and the cents per dollar.
- **The plan:** a split bar (your cost / what comes back at tax time), a room check with a field that removes the assumption, a dated route (open, deposit by the real deadline, claim, destination), a growth picture as a 3% to 7% range, and the referral block with its conditions spelled out.
- **Numbers follow the visitor:** income, province and plan answers are kept in session storage for the visit, so every calculator opens with them. 15 pages that used to open on an empty $0 now open on a worked example or on the visitor's own numbers.
- **New /tfsa-calculator/:** room since 18 (from the tested library), withdrawals and contributions as a sum, the limits table, FAQ. The TFSA was the only account without its own page.
- **Calculators:** one shared layout (masthead, form, slip). Take-home pay is a line-by-line pay stub; the refund estimator leads with pay and tax withheld and no longer shows a scary "balance owing" before withheld tax is entered; the growth calculator has plain-language modes and reproduces the plan's number when opened from it; the RRSP room estimate can be sent up to the calculator.
- **Also:** a slim bar on phones keeps the answer in reach; the plan prints cleanly; "48k" is understood; a first guess at the province from the device's time zone and language (made on the device); a shareable link per plan; cross-page fades; a new social image captured from the real page.

**Accuracy (independent tax review, 2026-12-01)**
- The headline counts only the account the plan leads with; an RRSP top-up is shown separately and as conditional. Room entered for an FHSA or RRSP caps the plan.
- An eligible first-home saver starts with the FHSA even with no income tax to lower (the deduction carries forward; room only starts once the account is open).
- The unused-deduction note can no longer contradict the figures above it; after a deadline passes the headline stops saying the deposit lowers 2026 tax; "Income tax on $55,000" on the home page was relabelled (it is the tax on $60,000 with $5,000 deducted).
- Growth uses end-of-period deposits and is shown as a range with a plain caveat. A TFSA plan above the yearly limit says so. TFSA copy says "Canadian tax" and names the room condition.
- From the v3 working copy (carried over): classification on the bracket rate, average cents per dollar, dollar signs in the referral terms.

**Engineering**
- Design system rewritten in `src/styles/global.css`; `Masthead.astro`, `Planner.astro`, `src/lib/plan-view.ts`, `src/lib/profile.ts`, `src/scripts/planner.ts`. Removed: the wizard, the odometer, the `motion` package, two font families (125 KB of preloaded fonts down to 100 KB).
- Tests: 75 → 97 unit tests (the plan view is checked across 4,992 input combinations), browser journeys rewritten (66 passing: planner, session profile, TFSA, phone layout, axe on 15 pages and in all three colour worlds, 320px).

**Open items**
- Referral terms could not be re-read by an automated fetch (403). The figures match the owner's Chrome check recorded on 2026-12-01; re-read them before merging.
- Quebec's line number for the FHSA and RRSP deduction on the TP-1 is not cited (the copy only says the provincial return also takes it).
- No analytics events for the planner yet (starts, edits, referral clicks); nothing about conversion is claimed.
- The French version, the scheduled-task prompts and the hosting question are unchanged.

## 2026-12-01: Financial accuracy fixes (Codex audit + independent validation), live at 680f9cc
- **FHSA room calculator:** replays each year, with the $8,000 carry-forward cap and RRSP transfers counted. Previously a lifetime total could restore expired room and invite an $8,000 over-contribution. It now flags a past over-contribution.
- **RRSP savings:** an optional deduction-limit field caps the deduction. Without it, savings are labelled "if you have the RRSP room", with a first-job warning. The homepage estimate explains the same thing.
- **Credit ordering:** Ontario's dividend and donation credits can no longer erase the health premium. The order is credits → surtax → dividend credit → reductions → premium.
- **PEI:** low-income tax reduction added (2024–2026).
- **Refund estimator:** donation rates are now per province (Alberta's 60% on the first $200; PEI 20%; 33%/20.5%/25.75% only on top-bracket income). Quebec's 8% tuition credit added.
- **BC 2025:** brackets and basic personal amount corrected to the CRA BC428.
- **FHSA eligibility copy:** now includes a current spouse's or partner's home (calculators, FAQs, guides, account finder).
- **TFSA guidance:** mentions the $7,500 of new room on January 1, 2027.
- **Referral fine print:** unified in one place, and now states new clients only, the chequing payout and the 180-day hold.
- **Security headers:** CSP pinning script origins (inline allowed only because Cloudflare injects bot detection; our build emits none), nosniff, Referrer-Policy, Permissions-Policy, frame denial; immutable caching for hashed assets.
- **Release gate:** Vercel now builds with `npm run verify`.
- **Reviewer follow-ups:** PEI +$250 for seniors; an FHSA over-contribution reduces next year's room; donations capped at 75% of net income.
- **Analytics:** cookieless Vercel Web Analytics (path only); privacy page updated.
- **SEO:** titles shortened (26 → 2 length warnings).
- **Tests:** 35 → 56. Two tests that had endorsed wrong results were replaced.

## 2026-12-01: Claude Code operating setup (2fb67f7)
CLAUDE.md, subagents, skills, hooks and the `check-dist` gate.

## 2026-12-01: MapleSavings 2.1 (856badc) and 2.0 (b0b513d)
Astro rebuild with a shared, tested tax engine, plus a beginner-first homepage. See `../maplesavings-site-audit/notes/PROGRESS.md`.
