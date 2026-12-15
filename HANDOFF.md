# HANDOFF: branch `simplify-dec15`

**Preview only. Nothing here is on `main`, and nothing is in production.** Do not merge or deploy without the owner's word.

Last updated: 2026-12-14, about 11:35 PM ET, at the push of batch G (update this line with every push).

## The owner's rules for this job (message of December 14, evening)

1. Never merge into `main`, never push to `main`, never deploy to production without the owner's explicit message.
2. No change to calculation logic, tax figures, deadlines, the Wealthsimple terms, the referral link or the disclosure before every referral button.
3. Push this branch after every batch, and keep this file up to date.
4. Stop rewriting at 8:00 AM ET on December 15. Then do the final checks.
5. The final report gives: the preview link, a numbered list of what changed, pass or fail for each check, what is not done, and one clear recommendation: ship all, ship only the audit commit `6691698`, or ship nothing.

## What this branch is for

The owner is on live Radio-Canada radio on December 15, 2026 at 3:50 PM ET. Two jobs, in this order:

1. **Audit fixes** (done, shippable alone): the eight findings of the audit of December 14.
2. **Simplification** (in progress): every page, English and French, readable by someone who has never heard of an RRSP, a TFSA or an FHSA. Short sentences, everyday words, each account explained in one plain sentence the first time it appears on a page, the result in plain words first, neutral wording (estimates, not advice). *Since batch G, "one plain sentence" is read as two or three short ones (see "Measured, then shortened").*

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
| the commit after `2ee7f16` (see `git log`) | **The second tax review and the second French review**, of everything after `6511b4c`, applied in both languages. Tax (PASS WITH NOTES, no must-fix): the limits guide's sidebar says "Your room tells you how much you can put in" (it said "Limits tell you the most", which the new intro turns into the yearly figure); the RRSP refund guide says a deposit of the first 60 days goes on Schedule 7 of the year before (checked on the CRA's page and on the form itself tonight); four smaller precisions (the basic personal amount is for "every resident of Canada", a marginal rate is a "tax rate", "a person with no spouse or partner" for "single filer", the federal amount "shrinks above … down to"). French (ready once two sentences were fixed): the FHSA guide read as the opposite of the English (« comme c’est le cas dans un CELI » after a negation), and the RRSP refund guide named a « déclaration ontarienne » that does not exist; ten calques or unclear sentences and twenty polish items. **Page dates**: every page shows December 15, 2026. **Scripts**: three calculators' copy files read the account sentences by name, so the French pages' shared chunk went from 1,733 to 1,262 bytes. | `tests/reviews-2026-12-15.test.ts` pins both rounds. Unit tests: 737 of 737. Build: 77 pages, `check:dist` 0 errors and 0 warnings, `check:mentions` 0 of 220. Compared with the live site on this build: frozen search fields 76 of 76 identical; 122 referral links on 64 pages, nothing between the sentence and the button; no figure added (only the page dates); 1,296 calculator figures in 144 cases, 0 differences. Sources read are in `docs/TAX-SOURCES.md` ("Verified 2026-12-14"). |
| `deed97c` | **The first-mention check, kept in the repo**: `npm run check:mentions` (`scripts/check-first-mention.mjs`), with `tests/first-mention.test.ts` proving the rule. The limits guide's opening line no longer names the accounts before the list that explains them. | 0 of 220 pairs fail. 12 pairs sit under three listed exceptions (below). Unit tests: 731 of 731. |

## Measured, then shortened (late evening of December 14)

While the measurements were being written down, two of them went the wrong way, so rewriting reopened for one batch.

| Commit | What | Checked |
|---|---|---|
| batch G (the commit after `86e277c`, see `git log`) | **Shorter definitions and shorter calculator intros.** *Measured* in the text a reader sees without opening a fold, against the live site: with each account said in one sentence of 29 to 53 words on almost every page, the average English sentence had gone from 13.7 to 14.6 words and the share over 35 words from 1.9% to 2.9%. The RRSP and FHSA calculators' intros had doubled: on a 390x844 phone their first field started 134 to 243 pixels lower (at y=795 of 844 on the French FHSA calculator). *Changed:* a definition is short sentences, none over 20 words: three for an RRSP and an FHSA (what it is; what money put in does to your tax; what happens when it comes out), two for a TFSA. In passing: "an RRSP (a retirement savings account)", "an FHSA (a savings account for a first home)". The three account calculators' intros carry the first sentence only; on the RRSP and FHSA calculators the rest sits under the account's own field (`own` in `src/components/SavingsField.astro`). The RRSP intro says it estimates this year's saving, "not the tax due when you take the money out". Six sentences where a pronoun had lost its noun are fixed in both languages, and the guides index says "in brief", not "each in one sentence". | Third tax review: pass with notes, its one "should fix" applied. Third French review: ready after two fixes; those and four more applied. Unit tests: 749 of 749 (new: `tests/short-sentences.test.ts`). New browser test `e2e/calculator-first-screen.spec.ts`: 34 of 34. *After:* English mean 13.9 words (live 13.7), 7.6% of sentences over 25 words (live 10.3%), 1.8% over 35 (live 1.9%); French mean 15.9 (live 16.1), 14.9% over 25 (live 16.9%), 4.6% over 35 (live 6.5%). First field on a phone: y=579 on the RRSP and FHSA calculators (live 499), 606 and 660 in French (live 552). All 18 calculator pages are in `docs/METRICS.md`, v14.4. The six account calculators' intros take the same number of lines in the fallback font and in Inter at 390, 768, 1024, 1280 and 1440 wide (two English intros were three words from a line boundary and were reworded for it); pages whose first screen moves with a late font: 10 at 1440 (live 13), 10 at 390 (live 10). On this build again: figures against the live site (1,296, 0 differences), edge inputs (2,082 checks), frozen search fields, referral links, language scan, and 248 browser tests of the calculators and journeys. |

**How "one plain sentence" is read.** The brief asks for "short sentences" and for each account "explained in one plain sentence". One sentence that says what an RRSP is, that the deduction has a limit and that withdrawals are taxed is 35 words in English and 38 in French, and the tax review requires all three parts. The branch now says it in three short sentences. If the owner wants exactly one, the first sentence of each definition stands alone (`RRSP_IS`, `FHSA_IS`, `TFSA_IS` in `src/copy/accounts.{en,fr}.ts`); "up to your limit" and "taxed when you take it out" then have to be said close by, as the RRSP and FHSA calculators do under the field.

**What the pass did not do:** make pages shorter. They are about 16% longer in words in English and 13% in French than the live site, because they now explain what they used to assume. Calculator intros are two to four lines longer on a phone than on the live site.

## The first-mention check and its three exceptions

A page passes when each account is said in words at or before the first block of running text that names it (headings, fold titles, labels, buttons, table headers and bare links cannot hold a definition, so they do not count). "Said in words" is one of the forms in `src/copy/accounts.{en,fr}.ts`: the definition (or its first sentence), the gloss in passing, the pair sentence (RRSP and FHSA together), the full name beside the letters, the band's "An RRSP is for retirement…", or, in the home page's dated sentence only, two words ("RRSP (retirement savings)").

Exceptions, listed by the script every time it runs:

1. **Wealthsimple's conditions** beside a referral button ("If you move an existing RRSP, TFSA or FHSA…"): Wealthsimple's terms, not reworded (rule 2). On the two home pages this is where the TFSA is first named, inside the fold "The conditions, in full".
2. **The disclosure page's statement of the offer**, same reason, both languages.
3. **The filing deadline guide's short answer**: a dated summary held to 100 words and pinned word for word by `tests/filing-deadline.test.ts`. It names the RRSP and the FHSA as the labels of two dates; the paragraph two blocks under it says what each is, and the check holds it to that. Closing it would cost four words in English and three in French inside the 100-word limit, and six pins to update: the owner's call.

The script is not part of `npm run verify` yet, so the deploy gate is unchanged. Wiring it in is a next action for after the broadcast.

## In progress (night of December 14)

- **Rewriting stops at 8:00 AM ET on December 15** (rule 4). Three review rounds are applied. Batch G is the last batch that changes what a definition says.
- **Browser suite**: the run on `2ee7f16` gave 784 passed, 26 skipped, 2 failed (one wording pin in two projects, since updated). The run on `86e277c`, alone with 3 workers: **786 passed, 26 skipped, 0 failed** (15.6 minutes). To run again alone on the final build, which has 52 more tests (the first-screen file).
- **QA review of `86e277c`** (an independent reviewer, 39 pages at 390, 768 and 1440 wide, four at 320): no must-fix. It passed sideways scroll, one `h1` per page, no console errors, no cookies, the folds with keyboard and touch, the two hand-checked figures, edge inputs, the referral links and disclosure on 16 pages, the phone menu and seven language-switch pairs. Its note that the phone calculators' intros had grown is what batch G answers. Its "five inputs without a label on /rrsp-calculator/" was checked in the built and the live HTML and is not so: each has a `<label for>`, and the switch is wrapped in its label, as on the live site.
- **Vercel made no preview for `86e277c`** (pushed at 10:27 PM ET; the newest preview then was `2ee7f16`). Check after each push that a deployment exists for the pushed commit.

## Left to do

1. Browser tests: run the suite alone on the final build (`E2E_PORT=4335 npx playwright test --workers=3`; about 17 minutes).
2. On the Vercel preview: every page loads, old addresses redirect, a missing page returns 404.
3. Not covered by the QA review's screenshots: the FHSA calculator, the province pages, the refund, take-home, capital gains and growth calculators, and the guides (the automated suite covers them; nobody has looked at each of them at three widths).
4. Docs: `docs/PROGRESS.md`, `CHANGELOG.md`, `docs/DECISIONS.md` and `docs/METRICS.md` have their v14.4 sections; bring them up to date with anything done after batch G.

## From the second reviews, not done (the owner's or a later session's call)

- **The T1-OVP due date in 2028.** `src/pages/blog/rrsp-deadline.astro` writes it as March 31 of the next year. The CRA's rule is 90 days after the end of the year: March 31, 2027, which the page shows today, but March 30, 2028. It only matters when the page moves to the 2027 tax year (March 2027). Not touched: rule 2 (no change to a deadline). It is in PROGRESS for the March rollover.
- **Form T1213 covers federal tax only.** The RRSP refund guide explains it in both languages, as the live site does. A Quebec employee also needs Revenu Québec's own request for the Quebec tax taken off pay (the French reviewer names form TP-1016; not checked, Revenu Québec refuses automated reads). A sentence to add after the owner or a tax review has read Revenu Québec's page.
- **Older French wording the reviewer would leave for now:** « première propriété » on seven older lines (the account's official name says it; the newer lines say « première habitation »), four different glosses of « revenu gagné » across the site, « Le CELI sert à tout projet » in the band (a little stiff, acceptable).

## Seen on the way, not changed

- **Layout shift when the web fonts arrive late** is on the live site too, and is older than this branch. Measured without timing (each page laid out once with the web fonts and once with them blocked, then compared): on the live site the first screen moves 4px or more on 13 of 76 pages at 1440 wide and 10 at 390; on this branch, 11 and 10. The pages differ: here /manitoba/, /quebec/, /yukon/, /fr/ile-du-prince-edouard/ and /blog/ move at 1440 and seven calculator pages that move on the live site do not. The cause is a line of the intro that is nearly full in one font and wraps in the other, and on guides the headline font. `58643ab` removed the part that came from the width of the box; what is left depends on each sentence. The fonts are preloaded, so a visitor sees it only on a slow first load. (An earlier measurement in this file delayed the fonts by 350 ms and counted shifts; the browser reuses a font between pages, so its before-and-after counts were not like for like. These replace it.) A next action, with these measurements in METRICS.
- **The wrong-year rule does not read one French sentence**: `scripts/dated-rules.mjs` looks for « maintenant … comptent pour », and the home page says « comptent maintenant pour ». The English twin is read, and both take the year from the same value, so nothing is wrong on the page; the rule just does not cover that French wording.

## Checks still to run on the preview (the owner's list)

Those marked "passed on `6511b4c`" were run against a local build of that commit and the live site; all of them are to be run again on the final build.

- [x] $60,000 income with a $5,000 contribution gives $1,516 in Quebec and $1,217 in Ontario, on the RRSP and FHSA calculators in both languages and on the home page plan. *Passed on the build of batch G: 16 places.*
- [x] The nine test incomes from $20,000 to $400,000 give the same results as the live site, in both provinces. *Passed on the build of batch G: 1,296 figures in 144 cases, 0 differences. The owner's list did not name the nine incomes; the session chose 20,000, 40,000, 60,000, 80,000, 100,000, 150,000, 200,000, 300,000 and 400,000.*
- [x] Deadlines read December 31, 2026 (FHSA) and Monday, March 1, 2027 (RRSP) everywhere. *On the build of batch G, no figure, date or form number was added to any page compared with the live site apart from the page dates (December 15, 2026); what was removed is the old page dates and the audit's change on the province pages.*
- [ ] All 76 pages load, with no broken links or anchors; old addresses redirect; a missing page returns 404.
- [x] Every calculator works with a keyboard and on a phone, including empty, zero and very large inputs. *Passed on the build of batch G: 18 calculator pages in both languages, at 390 wide with touch and 1440 wide with a keyboard, every field empty, zero, 999,999,999,999, negative and letters: 2,082 checks, no script error, no "NaN" or "undefined" on a page, no sideways scroll. Tab reaches every control of the home pages and of four calculators.*
- [x] No English on French pages and no French on English pages. *Passed on the build of batch G, by a scan written apart from the gate: every sentence of the 76 pages (text, labels read aloud, descriptions, FAQ markup) read for the other language's everyday words, none found. The one page with both languages is the 404 page, which is bilingual on purpose.*
- [x] The referral disclosure sits right before every referral button, word for word, on all 64 pages that have one; the link is unchanged. *Passed on the build of batch G: 122 referral links on 64 pages, as on the live site, nothing between the sentence and the button.*
- [x] Every page defines each account it mentions at its first mention. *Passed on the build of batch G: `npm run check:mentions`, 0 of 220 pairs, with the three exceptions above.*
- [ ] Script sizes have not grown (see "Traps" below). *Not met as written, by under 1%: measured page by page against the live site (the script a page loads before anything is typed), 34 pages are unchanged and 42 grew, by 723 bytes at most (80,601 to 81,324 on a province page, +0.9%). The growth is the account definitions, which the plan and the calculator now show and so carry in their scripts (a new 604-byte file), and nothing else: no copy file was pulled into a script. French visitors also load a 1,183-byte file with the French definitions. Measured on the build of batch G.*
- [x] Titles, descriptions, `h1`s, canonicals and FAQ questions are identical to the live site on all 76 pages. *Passed on the build of batch G.*
- [x] Added by the session: on a 390x844 phone, the first field of each of the 18 calculator pages is whole on the first screen, in both languages. *Passed on the build of batch G (`e2e/calculator-first-screen.spec.ts`).*
- [ ] The owner clicks the nine source links that refuse automated reads (five on revenuquebec.ca, four on laws-lois.justice.gc.ca).

## Rules of the pass (for whoever continues)

- **Never change** a calculation, a tax figure, a rate, a limit, a deadline, the Wealthsimple terms, the referral link, the disclosure sentence (`referral.before` in `src/copy/site.{en,fr}.ts`), URLs, redirects, the 404 page, `vercel.json`, page titles, meta descriptions, `h1`s or FAQ question texts (frozen for search until 2027-02-01). Referral button labels stay.
- **Never drop a condition that makes a sentence true** ("if you have the room", "if the withdrawal qualifies", "generally", "about"). Shorten it or move a long list into a fold.
- **Neutral wording:** say what a thing is or what the estimate shows. No "you should", no instruction to open, choose or fill an account, no claim about returns. Steps are noun phrases ("The deposit: $5,000 by March 1, 2027").
- **Room, said truly:** RRSP room is "the most you can put in and deduct" (« le maximum que vous pouvez verser et déduire »). Where all three accounts are named, "each account’s limit". A unit test refuses the old gloss.
- **Definitions:** the first time a page's own text mentions an account, it says the definition from `src/copy/accounts.{en,fr}.ts` (short sentences, none over 20 words: a unit test holds that); in passing, the gloss of a few words. JSON guides type the same sentences. `npm run check:mentions` reads the built pages for it; run it after any change of wording.
- **A cut sentence needs its noun back.** When one sentence becomes two, a pronoun at the start of the second ("It", "Its", "They", « Il », « Elles », « Ses ») may now point at the wrong noun, and so may the sentence that follows the definition on each page that uses it. The third French review found six.
- **Calculator intros stay short:** what the account is in one sentence, what the calculator estimates, the example. Anything more goes under the field it is about. `e2e/calculator-first-screen.spec.ts` fails when a first field starts more than one line lower than it does today.
- **Both languages in the same commit**, natural Quebec French with the CRA's and Revenu Québec's terms (`docs/FRENCH.md`). French files hold real non-breaking spaces (U+00A0) before `: ; ? ! % $`: keep them and add them.
- Tests pin wording on purpose: update a pin to the new words; never weaken a test of a figure, a sum, a date, a link or the disclosure.

## Traps found on the way

- **Script size:** a copy file that a browser script imports must not read an imported constant at the top of the module (`lede: \`${RRSP} …\`` outside a function). The bundler then keeps the whole module, and the French plan words ended up in every English visitor's download (46 KB became 75 KB). Read it inside a function, or through a getter as `src/copy/plan-view.fr.ts` does. Compare `dist/_astro/*.js` sizes with `main` before shipping.
- **Dates:** the sitemap and `check-dist` refuse a page date later than today in UTC.
- **Scratch scripts that import `playwright`** must sit in the repository folder (Node looks for the package from the script's own folder), and must not be committed.
- **The Cloudflare check "Workers Builds: maplesavings-ca"** fails on every commit of this branch and passes on `main`. It is a test project the owner said to disregard (PROGRESS, v5 notes); Vercel is the host.
- **Load:** the WebKit browser tests time out at 30 seconds when the machine is busy. Run the suite alone, with `E2E_PORT=4335 npx playwright test --workers=2`.
