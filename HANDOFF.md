# HANDOFF: branch `simplify-dec15`

**Preview only. Nothing here is on `main`, and nothing is in production.** Do not merge or deploy without the owner's word.

Last updated: 2026-12-14, about 7:50 PM ET (update this line with every push).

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

## In progress on the owner's computer, not on this branch yet

Three parallel writers, each in its own git worktree under `.claude/worktrees/` (local only until they commit and are merged here):

- **B, pay and tax calculators:** `/tax-refund/`, `/take-home-pay/`, `/capital-gains/`, `/investment-calculator/` and their French twins (`src/copy/tax-refund.*`, `take-home-pay.*`, `capital-gains.*`, `invest*.*`).
- **C, province pages:** the 13 provinces and territories in both languages (`src/copy/province.{en,fr}.ts`).
- **D, guides written as JSON:** RRSP vs FHSA, how to reduce taxes, marginal tax rate (`src/content/pages/**`), and the guides index (`src/copy/guides.*`).

If that computer is gone, redo these from the rules below; nothing else depends on them.

## Left to do

1. Finish batch A: the page copy of the three account calculators (`src/copy/rrsp-calculator.*`, `fhsa-calculator.*`, `tfsa.*`, `tfsa-script.*`, `room-calculator.*`): define the account in the lede, result in plain words, neutral band and next-step card, shorter answers.
2. Merge B, C and D when they report; read their diffs; run the gates.
3. Batch E: the deadline guides, the limits guide and the RRSP refund guide (`src/copy/rrsp-deadline.*`, `fhsa-deadline.*`, `tax-filing-deadline.*`, `limits.*`, `rrsp-tax-refund.*`).
4. Batch F: the brackets guides, About, How we calculate; the legal pages only where a word is plainly hard (`src/copy/brackets*.*`, `about.*`, `methodology.*`, `privacy.*`, `terms.*`, `disclosure.*`).
5. Page dates: every page whose text changed gets the day it ships in `src/lib/updated.ts`, and guides in their JSON `updated` field. The build refuses a date later than today in UTC.
6. Independent reviews before the owner ships: tax accuracy (every reworded tax sentence), French, QA.
7. Docs at the end: `docs/PROGRESS.md`, `CHANGELOG.md`, `docs/DECISIONS.md`.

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
