# CHANGELOG

## 2026-12-02: v4, merged to `main` and live on https://maplesavings.ca (built 2026-12-01 on branch `v4-fable`)
New mechanics inside the v3 "Maple Hills" design, which the owner asked to keep. Merged to `main` on 2026-12-02 on the owner's instruction (a fast-forward; nothing was force-pushed) and checked live the same day (the checks are in docs/PROGRESS.md). An earlier v4 build with a different look ("Waymark") was retired the same day; see DECISIONS.md.

**What a visitor sees**
- **Home page:** the five-step wizard in the hero card is replaced by one editable sentence ("I earn $60,000 a year in Ontario and can put aside $200 a month for a first home") with the answer under it in the same card: the account, the yearly tax figure, and a bar that splits the deposit into your cost and what comes back at tax time. It opens on a labelled example, so the answer is on screen before any typing. The first screen keeps the hills, on desktop and on a 390px phone (tested).
- **Your plan, as its own section under the hero:** the cost as a worked sum with "How is this worked out?", a room check with a field that removes the assumption, a dated route (open, deposit by the real deadline, claim, destination), a growth picture as a 3% to 7% range, and the referral block with its conditions spelled out. Changing the goal changes the account and the accent colour (FHSA amber, RRSP green, TFSA blue).
- **Results are worked sums** on the dark result panel: label, dotted leader, figure, ruled total. Every total is built from the rounded lines above it.
- **Numbers follow the visitor:** income, province and plan answers are kept in session storage for the visit, so every calculator opens with them, says so and offers "Forget it". 15 pages that used to open on an empty $0 now open on a worked example or on the visitor's own numbers.
- **New /tfsa-calculator/:** room since 18 (from the tested library), withdrawals and contributions as a sum, the limits table, FAQ. The TFSA was the only account without its own page.
- **Calculators:** one shared layout (page top on the sky, form card, result panel). Take-home pay is a line-by-line pay stub; the refund estimator leads with pay and tax withheld and no longer shows a "balance owing" before withheld tax is entered; the growth calculator has plain-language modes and reproduces the plan's number when opened from it; the RRSP room estimate can be sent up to the calculator.
- **Also:** a slim bar on phones keeps the answer in reach; the plan prints in ink on white; "48k" is understood; a first guess at the province from the device's time zone and language (made on the device); a shareable link per plan; cross-page fades; the hero's fact box carries the FHSA and RRSP deadlines; a social image in the Maple Hills look (the old one was still the v2 green card).

**Accuracy (independent tax review, 2026-12-01)**
- The headline counts only the account the plan leads with; an RRSP top-up is shown separately and as conditional. Room entered for an FHSA or RRSP caps the plan.
- An eligible first-home saver starts with the FHSA even with no income tax to lower (the deduction carries forward; room only starts once the account is open).
- The unused-deduction note can no longer contradict the figures above it; after a deadline passes the headline stops saying the deposit lowers 2026 tax; the worked rows say "Your income, less the $5,000" instead of implying a different salary.
- Growth uses end-of-period deposits and is shown as a range with a plain caveat. A TFSA plan above the yearly limit says so. TFSA copy says "Canadian tax" and names the room condition.
- From the v3 working copy (carried over): classification on the bracket rate, average cents per dollar, dollar signs in the referral terms.

**QA review (independent, 2026-12-01): pass with notes, all fixed**
- "Newfoundland and Labrador" was cut off in the sentence on phones. A word longer than the line is now set smaller, never clipped (tested at 390px and 320px).
- Letters typed in a room field were read as "no room" and changed the recommendation. Now only a number counts, and a typed 0 stays on screen so it can be corrected.
- "You put in ($250,000 a month) $8,000": when room caps the deposit, the row is now "Into your FHSA this year".
- Switching between a month and a year no longer drifts the amount ($1,000 a year, $83 a month, $1,000 a year).
- The growth calculator no longer shows a negative "return you'd need" or negative growth, and a count-up can no longer overwrite a newer answer.
- Every calculator that fills itself in from the visit has "Forget it", and forgetting also resets the province. A figure beyond the cap shows the capped value. A malformed shared link opens the example.

**Design review (independent, 2026-12-01)**
- Scores for the build it looked at, out of 10: clarity for beginners 7, visual quality 7, consistency with v3 7.5, mobile 6.5, trust 8. The fixes below were made afterwards and have not been re-scored.
- Its eight findings, all applied: on a desktop the whole hero landscape fits the first screen (the sentence is set a size down and the hint sits beside the card, in the lede); the sentence's words are 43 to 44px tap targets on a phone with no change to their look; placeholders that carry an instruction went from 3.2:1 to 5.0:1 contrast, and the slider track on dark panels is easier to see; the TFSA page's empty state says "the most anyone can have" instead of "your room"; more air between an editable word and its neighbours; the phone answer bar steps aside for the referral card; the calculators' phone results bar waits for the first change; bracket-chart labels sit above the income marker.
- Found from its screenshots while it ran, and fixed: text showing through the header, a legend key that didn't match its chart, side panels sliding under the header, reading pages that had lost the sky, and button shapes and chart colours that had drifted from v3 on the growth and take-home calculators.

**Engineering**
- Design: the v3 stylesheet, header, footer, hero frame, CTA band and fonts are unchanged. `src/styles/global.css` gains one block of v4 components in the same language (`Masthead.astro`, `div.tool`, the night panel's token remap `.slip` / `.night`, `.sum`). `data-world` sets an accent, not a page colour.
- New: `Planner.astro` (two parts, one script), `src/lib/plan-view.ts`, `src/lib/profile.ts`, `src/scripts/planner.ts`, `src/scripts/you-note.ts`. Removed: the wizard, the odometer, the `motion` package.
- Tests: 75 → 102 unit tests (the plan view is checked across 4,992 input combinations); browser tests 39 → 76 passing (6 more are skipped by viewport): planner, session profile, TFSA, the first screen on desktop and phone, long province names, room fields, axe on 15 pages and for all three accounts, 320px.

**Open items**
- Two defects the owner reported after reviewing the preview shipped with the merge and are not fixed yet: the FHSA growth picture shows $80,000 of deposits against a $40,000 lifetime limit, and the Calculators menu is cut off at the bottom of short screens. Details in docs/PROGRESS.md.
- Referral terms could not be re-read by an automated fetch (403). The figures match the owner's Chrome check recorded on 2026-12-01; re-read them.
- Quebec's line number for the FHSA and RRSP deduction on the TP-1 is not cited (the copy only says the provincial return also takes it).
- No analytics events for the planner yet (starts, edits, referral clicks); nothing about conversion is claimed.
- The home page is longer than v3's first view (14,800px on a 390px phone against 10,918px) because the plan is always on the page. The v3 sections under it were kept as they were; some now repeat the plan (the four-step "Never opened one?" timeline and the route).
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
