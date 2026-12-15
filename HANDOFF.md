# HANDOFF: branch `simplify-dec15`

**Preview only. Nothing here is on `main`, and nothing is in production.** Do not merge or deploy without the owner's word.

Last updated: 2026-12-14, about 9:15 PM ET (update this line with every push).

## The owner's rules for this job (message of December 14, evening)

1. Never merge into `main`, never push to `main`, never deploy to production without the owner's explicit message.
2. No change to calculation logic, tax figures, deadlines, the Wealthsimple terms, the referral link or the disclosure before every referral button.
3. Push this branch after every batch, and keep this file up to date.
4. Stop rewriting at 8:00 AM ET on December 15. Then do the final checks.
5. The final report gives: the preview link, a numbered list of what changed, pass or fail for each check, what is not done, and one clear recommendation: ship all, ship only the audit commit `6691698`, or ship nothing.

## What this branch is for

The owner is on live Radio-Canada radio on December 15, 2026 at 3:50 PM ET. Two jobs, in this order:

1. **Audit fixes** (done, shippable alone): the eight findings of the audit of December 14.
2. **Simplification** (in progress): every page, English and French, readable by someone who has never heard of an RRSP, a TFSA or an FHSA. Short sentences, everyday words, each account explained in one plain sentence the first time it appears on a page, the result in plain words first, neutral wording (estimates, not advice).

The preview is due by 12:00 PM ET on December 15. If time runs short, the audit commit ships alone.

## Done and pushed

| Commit | What | Checked |
|---|---|---|
| `6691698` | **Audit fixes**, both languages. See CHANGELOG, v14.3. | `npm run verify` green. Full browser suite: 774 passed, 12 failed, all 30-second timeouts while the machine was loaded (they pass alone; re-run them on a quiet machine to confirm). Preview: https://project-9r14e-kpqf4e6il-ws-ref.vercel.app (Vercel login). On it, `/ontario/` shows $8,321 four times and $8,320 nowhere. |
| `68af36f` | One plain sentence per account, in `src/copy/accounts.{en,fr}.ts`. | Type check and unit tests green. |
| home commit (see `git log`) | **Home page**, both languages: the plan's first line defines the account; the steps are named for what happens ("The account: an FHSA", "Your deposits for 2026", "The deduction on your tax return"); the long list of withdrawal conditions sits in a fold under one plain sentence; the account cards carry the plain sentences; the closing band and two answers are neutral; the French first screen at 375px no longer leaves a full stop alone on a line. | Unit tests green (697). Build and built-site checks green. Home browser specs: 344 passed; failures were one wording pin (since updated) and timeouts under load. First screen measured at 1440x900, 768x1024 and 390x844 in both languages: fits. |
| calculator commit (see `git log`) | **The shared calculator's wording** (RRSP and FHSA calculators, all 26 province pages), both languages: numbered steps are plain facts ("The account…", "The deposit…", "The tax return…"), titles describe the estimate ("By March 1, 2027, this deposit would save about $1,483 in tax"), no "Contribute by", "Open your FHSA", "Fill the FHSA before the RRSP" or "a TFSA may serve you better". | Unit tests for this file green. **Not yet run:** full `npm run verify`, browser specs, screenshots. The browser tests still pin some old wording (`e2e/journeys.spec.ts`, `e2e/session2-wave.spec.ts`, `e2e/french-journeys.spec.ts`): update them to the new words. |

## Recovered and merged on the evening of December 14

The session that wrote the above died. A second session found its work on disk and put all of it on this branch:

| Commit | What | Checked |
|---|---|---|
| `b0b34a1` | **Batch A**, the RRSP, FHSA and TFSA calculator pages, both languages: the lede starts with the account's plain sentence, hard words are glossed where they first appear, the TFSA band and card say where a TFSA is opened. The browser tests follow the shared calculator's wording. `room-calculator.*` and `tfsa-script.*` were read and left as they are: already plain. | `npm run verify` green. |
| merges `d78c232`, `cd5cf98`, `69f1812` | **Batches D, B and C**, written by three parallel writers in local worktrees and never pushed: the three JSON guides and the guides index; the refund, take-home, capital gains and investment calculators; the 13 province pages (intro above each table, source and conditions under it, the working in a fold). Merged without conflicts. | |
| `6511b4c` | The last four unit-test pins brought to batch B's wording. | `npm run verify` green (705 unit tests, 77 pages, 0 errors). Titles, descriptions, `h1`s, canonicals, FAQ questions and the number of referral links compared with the live site on all 76 pages: identical. Script sizes compared with the live site: planner 46.4 KB to 46.5 KB, calculator 33.7 KB to 33.8 KB. |

## In progress (evening of December 14)

- **Batch E** (deadline guides, limits guide, RRSP refund guide) and **batch F** (brackets guides, About, How we calculate, the legal pages only where a word is plainly hard): two writers, each in a worktree under `.claude/worktrees/`, committing as they go. Local only until merged here.
- **Reviews of everything up to `6511b4c`:** tax accuracy and French, both read-only. Their findings are applied on this branch.
- **Browser suite** on `6511b4c`: running, to find wording pins the writers left behind.

## Left to do

1. Merge E and F when they report; read their diffs; run the gates.
2. Apply the tax and French reviews; review E and F the same way.
3. Browser tests: update the remaining wording pins; re-run the suite alone (`E2E_PORT=4335 npx playwright test --workers=2`).
4. Page dates: every page whose text changed gets the day it ships in `src/lib/updated.ts`, and guides in their JSON `updated` field. The build refuses a date later than today in UTC.
5. QA review with screenshots at 390, 768 and 1440 in both languages (the province pages and the four calculators of batch B changed their layout a little: folds, a line under the figure, a list in the next-step card).
6. Docs at the end: `docs/PROGRESS.md`, `CHANGELOG.md`, `docs/DECISIONS.md`.

## Checks still to run on the preview (the owner's list)

- [ ] $60,000 income with a $5,000 contribution gives $1,516 in Quebec and $1,217 in Ontario, on the RRSP and FHSA calculators in both languages and on the home page plan.
- [ ] The nine test incomes from $20,000 to $400,000 give the same results as the live site, in both provinces.
- [ ] Deadlines read December 31, 2026 (FHSA) and Monday, March 1, 2027 (RRSP) everywhere.
- [ ] All 76 pages load, with no broken links or anchors; old addresses redirect; a missing page returns 404.
- [ ] Every calculator works with a keyboard and on a phone, including empty, zero and very large inputs.
- [ ] No English on French pages and no French on English pages.
- [ ] The referral disclosure sits right before every referral button, word for word, on all 64 pages that have one; the link is unchanged.
- [ ] Every page defines each account it mentions at its first mention.
- [ ] Script sizes have not grown (see "Traps" below).
- [ ] The owner clicks the nine source links that refuse automated reads (five on revenuquebec.ca, four on laws-lois.justice.gc.ca).

## Rules of the pass (for whoever continues)

- **Never change** a calculation, a tax figure, a rate, a limit, a deadline, the Wealthsimple terms, the referral link, the disclosure sentence (`referral.before` in `src/copy/site.{en,fr}.ts`), URLs, redirects, the 404 page, `vercel.json`, page titles, meta descriptions, `h1`s or FAQ question texts (frozen for search until 2027-02-01). Referral button labels stay.
- **Never drop a condition that makes a sentence true** ("if you have the room", "if the withdrawal qualifies", "generally", "about"). Shorten it or move a long list into a fold.
- **Neutral wording:** say what a thing is or what the estimate shows. No "you should", no instruction to open, choose or fill an account, no claim about returns. Steps are noun phrases ("The deposit: $5,000 by March 1, 2027").
- **Definitions:** the first time a page's own text mentions an account, it says the sentence from `src/copy/accounts.{en,fr}.ts`; in passing, the short gloss. JSON guides type the same sentence.
- **Both languages in the same commit**, natural Quebec French with the CRA's and Revenu Québec's terms (`docs/FRENCH.md`). French files hold real non-breaking spaces (U+00A0) before `: ; ? ! % $`: keep them and add them.
- Tests pin wording on purpose: update a pin to the new words; never weaken a test of a figure, a sum, a date, a link or the disclosure.

## Traps found on the way

- **Script size:** a copy file that a browser script imports must not read an imported constant at the top of the module (`lede: \`${RRSP} …\`` outside a function). The bundler then keeps the whole module, and the French plan words ended up in every English visitor's download (46 KB became 75 KB). Read it inside a function, or through a getter as `src/copy/plan-view.fr.ts` does. Compare `dist/_astro/*.js` sizes with `main` before shipping.
- **Dates:** the sitemap and `check-dist` refuse a page date later than today in UTC.
- **Load:** the WebKit browser tests time out at 30 seconds when the machine is busy. Run the suite alone, with `E2E_PORT=4335 npx playwright test --workers=2`.
