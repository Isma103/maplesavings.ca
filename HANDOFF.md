# HANDOFF: branch `simplify-dec15`

**Preview only. Nothing here is on `main`, and nothing is in production.** Do not merge or deploy without the owner's word.

Last updated: 2026-12-14, about 9:50 PM ET, at the push of `deed97c` and the handoff commit after it (update this line with every push).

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

## Reviewed and merged on the night of December 14

| Commit | What | Checked |
|---|---|---|
| `e645a3c` | **The tax review and the French review** of everything up to `6511b4c`, applied in both languages. Tax: RRSP room is "the most you can put in and deduct" (never "the most you are allowed to put in"; a deposit can be up to $2,000 over, what the CRA limits is the deduction); the one sentence per account says the deduction has a limit ("up to your limit"); five smaller precisions. French: « taux d’imposition » for the marginal rate; the FHSA condition « dans l’année qui suit l’achat ou la construction »; calques replaced. The plan's title beside the referral button is "Opening the account". | `tests/reviews-2026-12-15.test.ts` pins every finding, and the two figures the owner checks by hand. Unit tests: 715 of 715. |
| merge `57c7e40`, then `53af6b9` | **Batch F**: the three bracket guides, About, How we calculate, both languages; on the legal pages only five hard words (Privacy: "the site you came from", PIPEDA spelled out; Terms: "copy with automated tools", "important changes"; Disclosure: CIPF and CDIC spelled out). Then the two reviews' wording applied to its files. | Diff read sentence by sentence. Unit tests: 715 of 715. |
| `1a35f81` | **First mentions.** The owner's check "every page defines each account it mentions at its first mention", read over the built pages: 170 of 220 page-and-account pairs named an account in running text before saying what it is, from eight shared places. Each now says it, in both languages: the shared calculator's RRSP and FHSA fields carry the account's sentence under the label; "What is Wealthsimple?" gives the three full names; the band at the foot of pages says what each account is for; the home page's dated sentence glosses the two accounts it names; fine print points to "the three main ones, described below"; the take-home marginal-rate label names only the RRSP. | Unit pins in `tests/reviews-2026-12-15.test.ts`. Screenshots read at 390, 768, 1024, 1280 and 1440. |
| `58643ab` | **A width that does not depend on the font.** The intro under a headline was limited in `ch`, which is 5.6% narrower in the fallback font than in Inter; the longer RRSP calculator intro took one more line until the web font arrived, then the calculator jumped up (layout shift 0.0103 with a late font, limit 0.01; the browser test caught it under load). Those widths are now in `em`, at the size one `ch` has in Inter. | With Inter loaded the boxes measure exactly what they did; with the fallback they now match. The layout-shift test passes under the same load. |
| merge `4f230a9` | **Batch E**: the RRSP, FHSA and filing deadline guides, the limits guide, the RRSP refund guide, both languages. Each opens by saying what its account is, explains its tax words where they appear, and states rules as facts. The filing guide's short answer is untouched (pinned word for word). | Diff read sentence by sentence. Titles, descriptions, `h1`s, FAQ questions and every figure compared before and after by the writer: identical. |
| `deed97c` | **The first-mention check, kept in the repo**: `npm run check:mentions` (`scripts/check-first-mention.mjs`), with `tests/first-mention.test.ts` proving the rule. The limits guide's opening line no longer names the accounts before the list that explains them. | 0 of 220 pairs fail. 12 pairs sit under three listed exceptions (below). Unit tests: 731 of 731. |

## The first-mention check and its three exceptions

A page passes when each account is said in words at or before the first block of running text that names it (headings, fold titles, labels, buttons, table headers and bare links cannot hold a definition, so they do not count). "Said in words" is one of the forms in `src/copy/accounts.{en,fr}.ts`: the one sentence, the gloss in passing, the pair sentence (RRSP and FHSA together), the full name beside the letters, the band's "An RRSP is for retirement…", or, in the home page's dated sentence only, two words ("RRSP (retirement savings)").

Exceptions, listed by the script every time it runs:

1. **Wealthsimple's conditions** beside a referral button ("If you move an existing RRSP, TFSA or FHSA…"): Wealthsimple's terms, not reworded (rule 2). On the two home pages this is where the TFSA is first named, inside the fold "The conditions, in full".
2. **The disclosure page's statement of the offer**, same reason, both languages.
3. **The filing deadline guide's short answer**: a dated summary held to 100 words and pinned word for word by `tests/filing-deadline.test.ts`. It names the RRSP and the FHSA as the labels of two dates; the paragraph two blocks under it says what each is, and the check holds it to that. Closing it would cost four words in English and three in French inside the 100-word limit, and six pins to update: the owner's call.

The script is not part of `npm run verify` yet, so the deploy gate is unchanged. Wiring it in is a next action for after the broadcast.

## In progress (night of December 14)

- **Second review round** (tax and French, read-only) of everything after `6511b4c`: batch E, batch F, the first-mention wording (the pair sentence, the band, the home page's dated sentence), and the FHSA condition "You plan to live in it within a year of buying or building it".
- **Browser suite**: the run on `4be896b` gave 783 passed, 26 skipped, 3 failed (one wording pin in two projects, since updated, and the layout shift fixed in `58643ab`). To re-run alone on the final build.

## Left to do

1. Apply the second review round's findings, in both languages.
2. Page dates: every page whose text changed gets the day it ships in `src/lib/updated.ts`, and guides in their JSON `updated` field. The build refuses a date later than today in UTC.
3. Browser tests: re-run the suite alone on the final build (`E2E_PORT=4335 npx playwright test --workers=2`).
4. QA review with screenshots at 390, 768 and 1440 in both languages (the province pages and the four calculators of batch B changed their layout a little: folds, a line under the figure, a list in the next-step card; the guides of batch E open with one more paragraph).
5. Docs at the end: `docs/PROGRESS.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/METRICS.md` (the late-font layout-shift measurements of December 14).

## Seen on the way, not changed

- **Layout shift when the web fonts arrive late** is on the live site too, and is older than this branch. With the fonts delayed 350 ms, 26 of the 76 live pages shift more than 0.005 at 1440 wide (worst 0.15, the filing deadline guide) and 16 at 390 wide; this branch before `58643ab` measured 23 and 12. The cause on guides is the headline font: its fallback is wider or narrower, and headline and column widths are in `ch`. Only the intro paragraphs were fixed here. The rest is a next action with its own measurements.
- **The wrong-year rule does not read one French sentence**: `scripts/dated-rules.mjs` looks for « maintenant … comptent pour », and the home page says « comptent maintenant pour ». The English twin is read, and both take the year from the same value, so nothing is wrong on the page; the rule just does not cover that French wording.

## Checks still to run on the preview (the owner's list)

Those marked "passed on `6511b4c`" were run against a local build of that commit and the live site; all of them are to be run again on the final build.

- [ ] $60,000 income with a $5,000 contribution gives $1,516 in Quebec and $1,217 in Ontario, on the RRSP and FHSA calculators in both languages and on the home page plan. *Passed on `6511b4c`.*
- [ ] The nine test incomes from $20,000 to $400,000 give the same results as the live site, in both provinces. *Passed on `6511b4c`: 1,296 figures in 144 cases, 0 differences. The owner's list did not name the nine incomes; the session chose 20,000, 40,000, 60,000, 80,000, 100,000, 150,000, 200,000, 300,000 and 400,000.*
- [ ] Deadlines read December 31, 2026 (FHSA) and Monday, March 1, 2027 (RRSP) everywhere. *On `6511b4c`, no figure, date or form number was added to or removed from any page compared with the live site, apart from the page dates and the audit's change on the province pages.*
- [ ] All 76 pages load, with no broken links or anchors; old addresses redirect; a missing page returns 404.
- [ ] Every calculator works with a keyboard and on a phone, including empty, zero and very large inputs.
- [ ] No English on French pages and no French on English pages.
- [ ] The referral disclosure sits right before every referral button, word for word, on all 64 pages that have one; the link is unchanged. *Passed on `6511b4c`: 122 referral links on 64 pages, as on the live site, nothing between the sentence and the button.*
- [ ] Every page defines each account it mentions at its first mention. *Passed on `deed97c`: `npm run check:mentions`, 0 of 220 pairs, with the three exceptions above.*
- [ ] Script sizes have not grown (see "Traps" below). *Passed on `6511b4c`.*
- [ ] Titles, descriptions, `h1`s, canonicals and FAQ questions are identical to the live site on all 76 pages. *Passed on `6511b4c`.*
- [ ] The owner clicks the nine source links that refuse automated reads (five on revenuquebec.ca, four on laws-lois.justice.gc.ca).

## Rules of the pass (for whoever continues)

- **Never change** a calculation, a tax figure, a rate, a limit, a deadline, the Wealthsimple terms, the referral link, the disclosure sentence (`referral.before` in `src/copy/site.{en,fr}.ts`), URLs, redirects, the 404 page, `vercel.json`, page titles, meta descriptions, `h1`s or FAQ question texts (frozen for search until 2027-02-01). Referral button labels stay.
- **Never drop a condition that makes a sentence true** ("if you have the room", "if the withdrawal qualifies", "generally", "about"). Shorten it or move a long list into a fold.
- **Neutral wording:** say what a thing is or what the estimate shows. No "you should", no instruction to open, choose or fill an account, no claim about returns. Steps are noun phrases ("The deposit: $5,000 by March 1, 2027").
- **Room, said truly:** RRSP room is "the most you can put in and deduct" (« le maximum que vous pouvez verser et déduire »). Where all three accounts are named, "each account’s limit". A unit test refuses the old gloss.
- **Definitions:** the first time a page's own text mentions an account, it says the sentence from `src/copy/accounts.{en,fr}.ts`; in passing, the short gloss. JSON guides type the same sentence. `npm run check:mentions` reads the built pages for it; run it after any change of wording.
- **Both languages in the same commit**, natural Quebec French with the CRA's and Revenu Québec's terms (`docs/FRENCH.md`). French files hold real non-breaking spaces (U+00A0) before `: ; ? ! % $`: keep them and add them.
- Tests pin wording on purpose: update a pin to the new words; never weaken a test of a figure, a sum, a date, a link or the disclosure.

## Traps found on the way

- **Script size:** a copy file that a browser script imports must not read an imported constant at the top of the module (`lede: \`${RRSP} …\`` outside a function). The bundler then keeps the whole module, and the French plan words ended up in every English visitor's download (46 KB became 75 KB). Read it inside a function, or through a getter as `src/copy/plan-view.fr.ts` does. Compare `dist/_astro/*.js` sizes with `main` before shipping.
- **Dates:** the sitemap and `check-dist` refuse a page date later than today in UTC.
- **Load:** the WebKit browser tests time out at 30 seconds when the machine is busy. Run the suite alone, with `E2E_PORT=4335 npx playwright test --workers=2`.
