# CHANGELOG

## 2026-12-31: v16: the most information in the least text (both languages; live the same day, `f142991`)
The owner's request: "as much information with as little text as possible", simple for someone who has never heard about finances, and good on a phone.
- **Every page is shorter:** guides show 185 to 360 words in English instead of 520 to 2,460, province pages about half, and each legal page opens with a few rows. No paragraph in view is over 25 words (32 in French).
- **Rows instead of paragraphs:** each account is "Money in / Money out / Limit / Deadline"; rules, dates and steps are short rows; the detail is one tap away, in rows too.
- **Calculators:** the refund estimator reads "already taken off, minus your tax, equals your refund"; a province page splits the tax into its federal and provincial parts; the TFSA, capital gains and investment calculators keep their answer in view on a phone.
- **Tables fit a phone:** at 390px no guide table slides sideways any more.
- **Clearer:** "Which account first?" leads to the plan; the bonus line says the deposit goes in an eligible account.
- **Fixed:** at a few low incomes with a large deposit, the tax left could read as minus $1; the balance-owing headline had too little contrast on the dark panel.
- Held by `npm run check:words` (in `npm run verify`, with `check:mentions`), `e2e/less-text.spec.ts`, `tests/shortened-conditions.test.ts` and `tests/tax-parts.test.ts`.

## 2026-12-30: v15.1: faster and smoother on a phone (both languages; live 2026-12-31, `622c9c0`)
The owner's request: the best possible experience on a phone. No text or figure changed.
- **The first words show at once:** on phones and small tablets the entrance fade and the rising hills no longer play; the hills are drawn in place.
- **Smoother sliders and scrolling:** a calculator redraws at most once per screen refresh, numbers are formatted by one kept formatter, and the plan no longer measures itself again each time the phone's address bar slides away.
- **No zoom on an iPhone** when the "have / have not" word is tapped (it was set at 15.5px; Safari zooms under 16px).
- **Every highlighted word keeps its own taps:** a tap near the bottom of a word could open the word on the next line (up to 16% of some words before this change). The targets now grow down, where the next word is drawn over them, and are at least 44px tall.
- **Easier to read and tap:** the smallest chart labels go from 10.6px to 12px, and a long word in the French sentence keeps a full-size target at 320px.
- **Words sized right when a font is slow:** the plan measures its words again if a font arrives late.
- Tests: "a phone: ready at once, no zoom, no stutter" in `e2e/journeys.spec.ts`.

## 2026-12-30: v15: one answer, one next step, the rest folded (both languages; live 2026-12-31, `622c9c0`)
The owner's request: "really simple with no extra text", the theme kept, and an easier way to open a Wealthsimple account.
- **Home page:** the hint to change the sentence stands above it at every width; the card's button says "See how to start" and, on a phone, lands on the first step with the account button; the room question, the growth picture and "How does this lower my tax?" are closed folds under the plan; the calculator row under the hero, the facts on the account cards and four repeated calculator cards are gone; the provinces are in a fold.
- **Every referral button** keeps its disclosure before it and is followed by the same short line, then two folds: "How the bonus works" (the app code and every condition, under three headings) and "Questions about Wealthsimple" (`src/components/ReferralTerms.astro`).
- **RRSP and FHSA calculators, province pages:** who can open an FHSA and the notes about your numbers are in folds; the line under the answer is shorter, and where to find your limit is said beside the deposit field; "What's specific to" a province is a fold; Quebec's table of combined rates stays in view. The FHSA page's three-line summary is gone (its questions say the same).
- **Take-home pay and refund:** the text before the button is two short paragraphs instead of three long ones.

## 2026-12-30: v15.0: Wealthsimple's current referral terms (both languages)
The site still offered $25, a promotion Wealthsimple closed on December 16, 2026. It now states the terms in force since December 17: a random bonus of $10 to $5,000 for each side, usually $10 or $15, with the 90-day claim and 180-day hold; and that Wealthsimple's terms reserve referrals for friends and family, that this link is public, and that a bonus can be withheld or taken back. Source: TAX-SOURCES.

## 2026-12-15: v14.4: every page in plain words, in both languages (branch `simplify-dec15`, 44 commits from `68af36f` to `bc13f4e`; live 2026-12-15, about 8:44 AM Eastern)
Written for a reader who has never heard of an RRSP, a TFSA or an FHSA. No calculation, tax figure, rate, limit, deadline, Wealthsimple term, referral link or disclosure sentence changed, and no title, description, headline or FAQ question (frozen until 2027-02-01): the built pages were compared with the live site for each.
- **A short definition per account** (`src/copy/accounts.{en,fr}.ts`), said the first time a page's own text names the account: "An RRSP (Registered Retirement Savings Plan) is a retirement savings account. Money you put in, up to your limit, lowers the income you pay tax on. The money is taxed when you take it out." An RRSP and an FHSA take three short sentences and a TFSA two, none over 20 words. There is a form of a few words for use in passing ("an RRSP (a retirement savings account)"), two sentences for the two accounts that give a deduction, and the three full names where a list is enough. `npm run check:mentions` reads every built page for it: 220 page-and-account pairs, none named before being said in words, three listed exceptions (Wealthsimple's conditions, the disclosure page's statement of the offer, the filing guide's pinned short answer).
- **Home page:** the plan's first line says what the account is; its steps are named for what happens ("The account: an FHSA", "Your deposits for 2026", "The deduction on your tax return"); the long list of withdrawal conditions sits in a fold under one plain sentence; the dated sentence near the top says what each account is for.
- **Calculators** (RRSP, FHSA, TFSA, refund, take-home pay, capital gains, growth, and the shared calculator on the 26 province pages): each intro starts with what the page works out; numbered steps are facts, not instructions ("The deposit: $5,000 by March 1, 2027"); titles describe the estimate ("By March 1, 2027, this deposit would save about $1,483 in tax"); the RRSP and FHSA fields say under their label what the account is or, on the account's own calculator, what money put in does; hard words are explained where they first appear (deduction, marginal rate, room, pension adjustment).
- **Measured, then shortened** (METRICS v14.4; DECISIONS v14.4, Decision 9): the first version said each account in one sentence of 29 to 53 words. Compared with the live site, that made the average sentence a reader sees longer, not shorter, and it doubled the RRSP and FHSA calculators' intros, so on a phone the first field started 134 to 243 pixels lower. The definitions were cut into short sentences; the three account calculators' intros now carry the first one only, and on the RRSP and FHSA calculators the rest sits under the account's own field. The RRSP calculator's intro says it estimates this year's saving, "not the tax due when you take the money out". After it and the two batches below, in the text seen without opening a fold, 7.3% of English sentences run over 25 words (10.3% on the live site) and 14.4% of French ones (16.9%); over 35 words, 1.3% (1.9%) and 3.9% (6.5%). The pages are still about 16% and 13% longer in words, because they now explain what they used to assume.
- **Long sentences cut:** 39 sentences that the pass had made or lengthened, most of them an older sentence with an explanation added inside it, are now 76 on 21 pages (About, the filing and RRSP deadline guides, the bracket guides, the marginal-rate, refund, "RRSP or FHSA" and "reduce your taxes" guides, Saskatchewan), in both languages. Each is cut at a colon or a conjunction, with the noun put back where a pronoun was left alone. A sentence that states one rule with its conditions stays whole (who counts as a first-time buyer, Schedule 7 and the first 60 days, the Home Buyers' Plan's 90 days). With it: "alone or as a member of a partnership" on the filing guide, "With no workplace pension plan, an $85,000 salary adds $15,300 of RRSP room" on the marginal-rate guide, and "The CRA can change the interest rate every three months".
- **Read as a first-time visitor:** two readers who know neither the project nor the accounts read the 11 most-visited pages in each language and named where a newcomer would stop. Eleven places changed. The line under a calculator's answer said the saving "arrives when you file"; it now says "It is an estimated tax saving, not a refund amount. When you file, it shows up as a bigger refund or a smaller bill", and that the limit is on "your latest Notice of Assessment, which the CRA sends after you file". The sentence the shared calculator shows before its referral button when no deposit is entered says what a deduction is before saying what makes it count (the French « ne compte qu’une fois l’argent dans le compte » read as "counts only one time"; the same turn is gone from the French marginal-rate and 2026 bracket guides). The home plan's tax-return step says what a deduction is before its line number. The home page's table of provinces is headed "Estimated tax saved". A bank transfer sent a week ahead "usually" has time to arrive (RRSP and FHSA deadline guides). The TFSA calculator's chip reads "New room: $7,000 in 2026, $7,500 on January 1", and the RRSP calculator's "Deposits count for 2026 until March 1, 2027". "Balance owing" is said as "tax you still have to pay" on the refund and take-home calculators, and the "RRSP or FHSA" guide's short answer says what the Home Buyers' Plan is. The French refund calculator's intro is one line shorter, which puts its income box back where the live site has it on a phone. What the readers raised and the pass left alone is in HANDOFF, "From the reviews, not done".
- **Read where the scripts draw the text:** those readers and the first-mention check read the built pages. What the calculator and the home plan write once a visitor types was captured from a browser in 25 states per language and read by two more first-time readers. Seven places changed. Where the calculator brings up a TFSA, the block names it in full and says "A TFSA (Tax-Free Savings Account) gives no deduction, so a deposit takes nothing off this year’s tax". Its reason, and the note "You could get more by claiming later", read "With these figures, your next dollar of income would be taxed at less than 25%. A deduction saves more when that rate is higher": the figure the page shows in its row "Tax on your next dollar". They read "Your RRSP deduction saves less than 25¢ per dollar right now", under an answer that says 25¢ or more comes back per dollar in about one such state in five. The line under the answer says how the saving arrives before its caveat: "When you file, the saving usually means a bigger refund or a smaller bill. It is an estimated tax saving, not a refund amount" (French: « Vous récupérez environ 30 ¢ pour chaque dollar versé… En général, l’économie augmente votre remboursement ou réduit votre solde à payer lors de votre déclaration. »). The refund and take-home calculators say "If your income is high enough to pay income tax and you have room" where they said "If you owe tax" (French « Si vous avez de l’impôt à payer », which Quebec reads as owing at filing). The home plan says "tax rate" where a rate is one. The readers also found that the plan and the calculator choose the first account by different rules, and that the plan leads a low-income Quebec visitor to an RRSP that saves about 2¢ per dollar: that is logic, it is on the live site today, and it is left for the owner (HANDOFF, "For the owner").
- **Read a last time on the pushed wording:** a fresh first-time reader read the final English sentences in the same 25 states; two French readers read the final French after rewriting had stopped, and what they name is in HANDOFF.md. Four phrases of the shared calculator changed, all the live site's wording but the first. The fold under the income field of a province page says "An RRSP or FHSA can lower tax" (it said "can lower it", read as the income just typed). The note about the next dollars of deduction no longer says they "still" save a different number of cents, and no longer ends "Anything beyond can wait for a higher-income year" (read as advice): it states the rule, "An RRSP or FHSA contribution you don’t deduct this year can be deducted in a later year". The title "You could get more by claiming later" (read as a promise) is "The deduction can be claimed in a later year". What that reader put first, an answer for an RRSP deposit that leads to a button opening a TFSA, is how the calculator chooses the account: logic, left for the owner.
- **Province pages:** an intro above each table, the source and conditions under it, the working of one row in a fold.
- **Guides:** the RRSP, FHSA and filing deadline guides, the limits guide and the RRSP refund guide open by saying what their account is; the three bracket guides, the marginal-rate guide, "RRSP or FHSA" and "How to reduce your taxes" explain each tax word where it appears (taxable income, bracket, non-refundable credit, indexation, surtax, abatement). The filing guide's 100-word short answer is untouched.
- **About, How we calculate, and the legal pages:** shorter sentences; on Privacy, Terms and Disclosure only five hard words changed ("the site you came from", PIPEDA, CIPF and CDIC spelled out, "copy with automated tools", "important changes").
- **Neutral wording throughout:** what a thing is or what the estimate shows. No "you should", no instruction to open, choose or fill an account, nothing that reads as a claim about returns.
- **From fourteen independent reviews (tax and French, seven rounds each):** RRSP room is "the most you can put in and deduct" (a deposit can be up to $2,000 over; what the CRA limits is the deduction); every account sentence says the deduction has a limit; the limits guide's sidebar points to your room, not to the yearly limit, for how much you can put in; a deposit of the first 60 days is listed on Schedule 7 of the year before (the RRSP refund guide said "the year you made it", as the live site does); the basic personal amount is a credit "every resident of Canada can claim"; "single filer" is said as "a person with no spouse or partner". French: « taux d’imposition » for the marginal rate; the FHSA condition « dans l’année qui suit l’achat ou la construction »; the FHSA guide's sentence on room that read as the opposite of the English; no « déclaration ontarienne »; calques and heavy sentences replaced (47 in the second round alone); in the third round, six sentences where a pronoun had lost its noun when a sentence was cut ("Its room" after a sentence about the CRA's conditions, « Elles visent » heard as « Elle vise »), in both languages; in the fifth round, "your latest Notice of Assessment" (this year's limit is on the notice already received) and a shorter French line under the answer; in the sixth, "usually" in that line (a saving can also come as less tax taken off pay, or in the year the deduction is claimed), the French twin of "If you owe tax", and « Vous récupérez environ » where « Environ 1 ¢ vous reviennent » took a plural it should not have; in the seventh, "a contribution you don’t deduct" where "a deduction you don’t use" could be read as unused room.
- **A width that does not depend on the font:** the intro under a headline was limited in `ch`, a unit 5.6% narrower in the fallback font than in Inter, so a longer intro could take one more line until the web font arrived, then pull the calculator up. Those widths are now in `em`, at the size one `ch` has in Inter.
- **Page dates:** every page shows December 15, 2026.
- Tests: `tests/reviews-2026-12-15.test.ts` (the review rounds, and what the first-time readers stumbled on, in the built pages and in the text the scripts draw), `tests/first-mention.test.ts` and `scripts/check-first-mention.mjs`, `tests/short-sentences.test.ts` (no definition sentence over 20 words; what each calculator intro carries) and `e2e/calculator-first-screen.spec.ts` (on a 390x844 phone the first field of each of the 18 calculator pages is whole on the first screen and no lower than today plus one line); wording pins updated across the unit and browser suites, none on a figure, a sum, a date, a link or the disclosure.
- **Checked:** see PROGRESS v14.4 and METRICS v14.4.
- **Shipped:** on the owner's yes of December 15 to shipping all. `main` was fast-forwarded from `2be3205` to `bc13f4e` and pushed at 8:42 AM ET; production was checked page by page and in a real browser (PROGRESS v14.4).

## 2026-12-14: v14.3: the audit before the radio interview, in both languages (`6691698`; live 2026-12-15 with v14.4)
The owner is on live radio on December 15. An audit of the live site that day found nothing serious and eight minor points; seven hold and are fixed here, one (nine source links that refuse automated reads) is the owner's to click.
- **Information beside a referral button, not an instruction:** the RRSP calculator's closing band states the deadline and that a TFSA has none ("Open the account the calculator points you to" is gone); the FHSA band says the account is for first-time home buyers before it says what opening one gives; the TFSA card is "Opening a TFSA", not "Next: open a TFSA".
- **The home plan describes itself:** "This plan starts with an FHSA" (« Ce plan commence par un CELIAPP ») in place of "Start with an FHSA"; the line above the referral disclosure says where the button goes ("The button below goes to Wealthsimple. Any bank or investing app that offers these accounts follows the same tax rules.") in place of "We suggest Wealthsimple"; the same in the two answers that said it. The title is sized to its card, so the first screen still holds the hills, the sentence and the answer.
- **Nothing that reads as a claim about returns:** the limits guide's "where your money does the most" (« rapporte le plus ») now says what the plan estimates: which account comes first and what it takes off your tax.
- **Guides:** "the FHSA usually comes first" for "fill the FHSA first"; "the strategies side by side" for "which strategy is right for you?"; a TFSA "can hold extra savings"; filing a return "can be free" (it said "costs nothing").
- **French:** « à aucun moment … vous n’avez habité » (a double negation before); « C’est quand vous la produisez que l’ARC vérifie »; « crédits et cotisations »; a return « doit être produite au plus tard le », never « est due le » (ten places in the filing-deadline guide).
- **One income tax figure on a province page:** the take-home answer no longer repeats the tax ($8,320 on /ontario/, each tax rounded on its own, beside the calculator's $8,321). It gives the take-home pay and sends the reader to the take-home calculator for each line. No calculation changed.
- **Quebec on the refund estimator:** with Quebec picked, the answer names box E of the RL-1 beside box 22 of the T4.
- Tests: `tests/audit-2026-12-14.test.ts`, `e2e/audit-2026-12-14.spec.ts`.

## 2026-12-09: v14.2: search season, wave 3, in both languages (f61f326, 7cef4b8, 982f480, 3f21b15, bb647b6, 14ddc27, the review-fix commit b8a89b4 and the closing commit 057c2b3; live 2026-12-09)
- **The 2027 tax brackets:** /blog/tax-brackets-canada-2027/ and /fr/guides/paliers-imposition-canada-2027/ give the federal and twelve provincial and territorial 2027 brackets and basic personal amounts the CRA has published, each beside 2026 with the change, each with its source and check date; Quebec says it has not published yet and links Revenu Québec. The 2026 guide links to it.
- **"When will I get my refund?":** the refund estimator now answers in the CRA's and Revenu Québec's own terms: 2 weeks for a return filed online by the due date (16 for non-residents), 14 days online and 28 by mail in Quebec, and why a refund can take longer. The old answer tied the 2 weeks to direct deposit; the CRA does not.
- **Steadier answers:** typing the first figure no longer makes the answer jump; province names with a hyphen never break at it; the French footer reads in one column on the smallest phones; the deadline table's day names sit above their dates; total rows keep their background; the take-home table explains its abbreviations on phones.
- **Ready for the new year:** every wording that changes with the date is checked on seven days around the deadlines (no past day named as still to come, no deposit said to count for the wrong year), every calculator's year and every guide's deadline come from one place, and the January, March and June steps are written down, with what happens if Quebec has not published 2027 on January 1.
- **From the four independent reviews (tax, French, SEO, code):** the one must-fix applied before any push: the 2027 guide no longer says British Columbia "paused" its indexation or Newfoundland and Labrador "raised" its basic personal amount as if both were law; each is now "announced", with the CRA's "if enacted as proposed". The guide also gains Manitoba's basic personal amount phase-out ($200,000 to $400,000 of net income), the federal basic personal amount in its short answer, one sentence on how a bracket applies (with a link to the marginal-rate guide), a heading people search ("Basic personal amounts for 2027, by province and territory"), province anchors by name (#ontario), province links named after the calculator ("Ontario income tax calculator"), a sources note that says the 2027 figures come from the official pages (not from the calculators' engine) and the date they were read, and, in French, the official names and wording (« abattement du Québec remboursable », « paliers d’imposition » in every province heading, the Quebec question in searchers' words). The 2026 guide's line to 2027 moves to its top; every province page and the take-home calculator link the 2027 brackets until the calculators move to 2027, and the marginal-rate guide links them too. Revenu Québec's refund timing now says "even about a return filed in January", as Revenu Québec does; the French uses « Mon dossier de l’ARC » and « retour d’impôt du Québec ».
- **Rollover guards from the reviews:** the JSON guides' tax years beside each deadline now come from `DEADLINES` (`{depositYear}`), so the March move can't put "2026" beside a 2028 date; the RRSP calculator's and the plan's "next year's limit" reads the CRA figure for that year (`rrspDollarLimit`, 2028 = $36,390) and the build fails if it isn't published; the dated-wording rule also reads dates written without a year ("due by December 31", « 1er mars », "Dec 31"), the French « Date limite : » form, and its clock days must include the live deadlines; the guard against typed rates years catches comparisons and declarations (the refund page's next step now follows `FILING`); the hidden "Your figures" label is kept out of search snippets.
- **Steadier tables:** the "Slide sideways to see every column" line above a wide table is first measured once the page's fonts are in, and again whenever the table itself changes width, so it no longer appears for a moment above a table that fits (a small layout shift that depended on when the scripts ran). The browser tests' local server keeps idle connections open longer, which ends their occasional ECONNRESET.
- **The late tax review, applied in both languages (the closing commit):** British Columbia's indexation pause is law (*Budget Measures Implementation Act, 2026*, S.B.C. 2026, c. 5), so the 2027 guide now says B.C. "paused" its indexation for 2027 to 2030 and names the Act; Newfoundland and Labrador's amount stays "announced". The guide's general sentences use the CRA's own, narrower qualifier ("include some recently announced changes the CRA applies if enacted as proposed"). The 2026 guide and the marginal-rate guide no longer suggest pay uses only the brackets published so far: pay uses all of 2027's, and the ones published so far are in the 2027 guide. New regression checks: Manitoba's basic personal amount at $200,000, $300,000, $400,000 and $450,000, N.L.'s and Saskatchewan's amounts, B.C.'s pause, Ontario's surtax thresholds.
- **Shorter search descriptions:** the 2025 and 2026 tax brackets guides' descriptions went from 163 to 154 characters (Ahrefs site audit), and the build now fails on any description over 158 characters, in either language, including the ones a page shows only after a date.
- **robots.txt:** eleven more crawlers that collect pages for AI training are asked to stay out (DeepseekBot, anthropic-ai, xAI-Bot, cohere-ai, Diffbot, Omgilibot, ImagesiftBot, PanguBot, Timpibot, Kangaroo Bot, AI2Bot); every search engine and AI search or answer crawler stays allowed, and a test now reads the file as a crawler does.
- **The tracker's "same picture" test, steadied without loosening it:** it compares what a visitor could see (every rendered element's box, colours and other paint, its ::before and ::after, and the text) exactly, plus the pixels with a stated tolerance of 0.01% for the one-colour-unit noise seen along a text field's border; three deliberate changes to the tracker (a 20px banner, a one-unit colour change, a 40px square) each failed it on every page tried.
- **Checked:** see PROGRESS v14.2 and METRICS v14.2.

## 2026-12-09: v14.1: search season, wave 2, in both languages (0f93c9c, 53295f5, f0b3e62, ca37330 and the review-fix commit 6c920e7; live on 2026-12-09)
- **What an RRSP deposit saves, on every province page:** "RRSP tax savings in {province}: what a deposit saves", a table of the estimated tax saved by $1,000, $2,500, $5,000 and $10,000 deposits on $60,000 and $80,000 salaries, from the engine, and a sentence that works out the $10,000 row slice by slice (Quebec's names the deduction for workers). The line "For your 2026 return, deposits made by March 1, 2027 count." disappears on March 2. Saskatchewan's basic personal amount, the Northwest Territories' and Nunavut's indexation and the northern residents deductions are now named in those pages' notes; each page describes itself as a web application in its structured data.
- **Take-home pay at common salaries:** /take-home-pay/ shows 2026 take-home pay a year and every two weeks for $40,000 to $150,000 in Ontario, Quebec, B.C. and Alberta, then Ontario's line by line; /fr/salaire-net/ shows Quebec's line by line (federal tax after the abatement, Quebec tax, QPP, EI, QPIP). Both answer "How much is $60,000 a year after tax?" and $100,000, and every province page answers "How much is $60,000 a year after tax in {province}?" with a link to the calculator.
- **A new guide pair, the tax filing deadline:** /blog/tax-filing-deadline/ ("Tax Filing Deadline 2027: April 30 or June 15") and /fr/guides/date-limite-impot/ (« Date limite impôt 2027 : 30 avril ou 15 juin »). Every date for 2026 returns in one captioned table of `<time>` dates: April 30, 2027 for the return and every balance owing; June 15, 2027 if you or your spouse carried on a business (a corporation's business doesn't count); RRSP March 1; FHSA December 31; the instalments; T4 and T4A slips on Monday, March 1, 2027, because February 28 is a Sunday. Also Quebec's TP-1, the weekend rule, NETFILE (not announced as of December 9, 2026, with the CRA's page), and the late-filing penalty with a worked example ($2,000 owing, three complete months late: $100 + $60 = $160, interest extra and not estimated; the latest published rate given "when we checked"). The short answer changes with the calendar and names only the instalment days still ahead. Linked from the guides index, every footer, the RRSP deadline guide (its other dates and its filing question) and the refund estimator.
- **Dates that follow the right year:** the filing guide and the refund estimator read a new `FILING` (the return being filed), so when the RRSP deposit season moves to 2027 in March they stay on 2026 returns until June 15.
- **Smaller:** a guide's "official pages … read on" date is now the earliest day its own sources were read; French wording from the review (« Quel est le salaire net pour 60 000 $ par année au Québec ? », « déduite », agreement and typography).
- **From the four independent reviews (tax, French, SEO, code):** two statements that were not true for every reader fixed before the push (the weekend sentence and the T4 date; "Business owners" in the guide's chip, now "Self-employed"), and every should-fix applied in both languages; what was not applied and why is in DECISIONS.
- **Checked:** see PROGRESS v14.1 and METRICS v14.1.

## 2026-12-09: v14: search season, wave 1, in both languages (f3a7e72, 41d4db1, 4366f7c and the review fixes 203a889; live on 2026-12-09)
- **Every calculator answers its example in the page itself.** The 38 calculator and province pages showed "$0" / « 0 $ » to anyone reading the page before its script ran (search engines, AI tools, slow phones). Each now opens on a worked example, named as one ("Example: on an $80,000 salary in Ontario, a $5,000 RRSP contribution deducted for 2026 saves about $1,483 in income tax."), worked out by the same function the calculator uses, so the figures don't jump when the script takes over. French pages open on Quebec (the FHSA at 70 000 $). The build fails if a panel shows a zero amount (dollars, percent or cents), shows no amount, loses its example, or the page loses its answer sentence.
- **One search query per page.** /rrsp-calculator/ is the "RRSP Contribution Calculator Canada 2026"; the TFSA calculator answers "by year of birth" (and, in its search snippet, only for someone in Canada since 2009); in French, « retour d'impôt » names the refund estimator, the RRSP refund guide and the FHSA calculator, and the result under every FHSA and RRSP answer now says "an estimated tax saving, not a refund amount"; /fr/quebec/ is « Impôt Québec 2026 : calcul et taux combinés ». Titles stay as they are until February 1, 2027.
- **Quebec's combined rates:** a table on /quebec/ and /fr/quebec/ of federal (after the 16.5% abatement) and Quebec bracket rates, 25.69% to 53.305%, with what it leaves out: the 0.25 points the federal basic personal amount adds between $181,440 and $258,482, and income-tested benefits.
- **What a $10,000 RRSP deposit saves:** the RRSP refund guide works it slice by slice for $60,000 in Ontario ($912 to the federal line, $5,544 to Ontario's, $2,220 in all, not twice $1,217), adds a $10,000 column for every province (New Brunswick's low-income reduction named as left out), and the RRSP calculator answers "How much tax does a $10,000 RRSP contribution save?" and "Does this RRSP calculator work in Quebec?".
- **Links to the least-linked guides:** a Guides column in every footer, the RRSP deadline and refund guides on every province page, a row of calculator links under the home page's first screen (the hills, the sentence card and the answer unchanged); eleven permanent redirects for guessed addresses (/fr/tax-refund/, /prince-edward-island/ …), nothing moved.
- **Smaller:** a rate is rounded the same way everywhere (Ontario's 29.65% was "29.7%" in one place and "29.6%" in another); the bracket guides open with the year's federal rates; the French guides use the CRA's names (CIPFR, « déduction pour travailleur »); the French FHSA calculator's refund question answers with Quebec figures, like the example above it.
- **Checked:** see PROGRESS v14 (unit tests, the build gate, the full browser suite, the four reviews and what was done with each finding).

## 2026-12-09: v13.1: layout fixes from the production design pass, in both languages (45216bf)
- **Referral buttons** wrap as one centred label at every width: "Ouvrir un CELIAPP chez Wealthsimple" no longer splits into two side-by-side columns on a phone.
- **Home page:** the province grid fits a 320px screen; the French first screen shows the hills, the sentence card and the answer at 768 and 1440px; the comparison table highlights the account the plan recommends instead of always the FHSA.
- **Wide tables on phones:** the first column stays put, the right edge fades while there is more, and a short line says to slide sideways; the RRSP-or-FHSA guide's table now fits a phone.
- **The French 404** has the French header and footer, title and language.
- **Smaller fixes:** the French TFSA form no longer cuts its choices; the TFSA status chip is one line from 360px; label rows line up on the refund and take-home pages; the French header and phone menu at 390px; "Build my plan" everywhere in English; French result headings a size smaller on phones; the closing band's referral terms and the privacy page's visit-log paragraph set one sentence a line (not a word changed), with a contents list on both privacy pages.
- **Checked:** 584 unit tests, the build gate on 73 pages (0 errors, 0 warnings), the new layout tests (17 passed, 8 skipped by device), and before the push the full browser suite (569 passed, 26 skipped, 0 failed). Live on 2026-12-09 at 45216bf: the 72 sitemap URLs answer 200, all 118 referral links carry `rel="sponsored noopener noreferrer"`, the French 404 shows the French header and the "EN" switch, and a fresh WebKit iPhone profile on French and English pages got no cookie and no script error.

## 2026-12-09: v13: the French site, and the review of everything else (53c264b; the cookie fix aa59f04 on 2026-12-08)
- **The site in French:** every page has a French twin under /fr/ (36 pages) at a French address (calculateur-celiapp, calculateur-reer, salaire-net, remboursement-impot…), in Quebec French, with French figures and dates ("60 000 $", "5,5 %", "1er mars 2027") and money fields that read French typing. The referral terms use Wealthsimple's own French words. A language switch sits in the header at every width and at the top of the phone menu; search engines get hreflang links and a sitemap with both languages; shared links show a French image; the 404 answers in both languages. Nothing remembers the language: it is the address.
- **No cookie in normal use:** Cloudflare's browser check, which set `cf_clearance` on the home page even with Bot Fight Mode off, no longer runs there (a `no-transform` header on / and /fr/). /privacy/ says so, and also names Cloudflare's Network Error Logging, explains how the language is chosen, and says that Wealthsimple shows the referrer each referee's first name. Chrome's Permissions-Policy warning on every page is gone.
- **Tax accuracy:** Quebec self-employment (no Quebec credit for the base QPP; the deduction for workers counts business income); Nova Scotia's 2024 basic personal amount phase-out; the FHSA room card counts deposits already made this year; the growth calculator compounds yearly by default and a deposit at the start of a year earns the whole year; the FHSA's October 1 rule is about the home being bought or built, not the agreement; a note where the NL, NS and NB low-income reductions are left out; the Quebec rate shown follows the deduction for workers; Yukon's brackets and the Quebec Health Services Fund are explained.
- **Referral terms:** which accounts count for the bonus (self-directed, managed, crypto or chequing), the fees (managed portfolios 0.2% to 0.5% a year plus fund costs; 1.5% to convert currency on US-listed trades), transfer-out fees, "open and fund", and the CDIC limit across all Registered Savings Accounts. Referral buttons tell screen readers they open a new tab.
- **Content:** each province page has a worked $50,000 example, a comparison with the other provinces and territories and its own notes; official sources are linked on province pages, in guides and on /methodology/; jargon is defined where it first appears; the "how to reduce taxes" guide is rewritten around deductions and credits people already have; the HBP 90-day rule, the home-sale 365-day rule and the RRSP $2,000 buffer's conditions are stated; the TFSA calculator has a table of room by year of birth.
- **Calculators:** at zero income or with no RRSP room they no longer promise a $0 saving or ask for a deposit that can't help; the RRSP calculator's closing band no longer contradicts a TFSA recommendation; results are announced in one short sentence per change; sliders say their value; "Start over" has a 44px tap area.
- **Search:** guides name a person as author; the site's Organization and WebSite are described in structured data; icons for browsers and phones; share images with their size and alt text.
- **Lighter pages:** English calculator pages no longer download French words (FHSA and RRSP calculators 101 to 81 KB of JavaScript, province pages 93 to 76 KB); guides and /about/ carry 10.1 KB compressed, down from 13.1 KB.
- **Checked:** 584 unit tests, 552 browser tests (18 skipped), the build gate on 73 pages; on production 72 pages answer 200 and all 118 referral links are the one disclosed link with `rel="sponsored noopener noreferrer"`; the 72 URLs sent to IndexNow.

## 2026-12-08: v12.1: ready for the Wealthsimple review
- **About:** who runs MapleSavings (one person, an accounting student in Quebec, not a financial adviser and not registered with any securities regulator). The disclosure says who receives the referral bonus.
- **Referral buttons:** a one-sentence disclosure now comes before every referral button, and the terms follow it.
- **Typing "60k":** every calculator reads it as $60,000.
- **Investment growth:** the answer on what return to assume cites the 2026 projection guidelines that Canadian financial planners use.

## 2026-12-08: v12: fixes from the accuracy and compliance audit
- **Manitoba:** 2026 tax uses the brackets in Manitoba's Income Tax Act, $47,000 and $100,000 (frozen since 2024). The site had $47,564 and $101,200 from a CRA summary page and showed up to $66.80 too little Manitoba tax.
- **Capital gains calculator:** a loss typed as "-5,000" or "(5,000)" is no longer taxed as a gain; it explains how a net capital loss is used.
- **Refund estimator:** the marginal rate is right just above each bracket threshold; the list of what it leaves out names the Canada workers benefit, repayments of OAS or EI benefits and QPIP on Quebec self-employment.
- **FHSA room:** an over-contribution larger than one year of room keeps lowering the room of later years.
- **Home plan:** from January 1 it counts TFSA and FHSA room for the new year, and says when a TFSA can be opened by someone turning 18.
- **Every calculator** says its result is an estimate; rates checked December 8, 2026.
- **Referral conditions:** the 90 days to open a chequing account for the bonus, Wealthsimple's note on tax, and the limit on adding a code late.
- **Disclosure, About, Terms, footer:** MapleSavings is not a registered dealer or adviser and its opinions are its own; why a referral bonus is a conflict of interest, and Wealthsimple's own disclosure.
- **Privacy:** who is in charge of personal information, and your rights under Quebec's and Canada's privacy laws.

## 2026-12-08: v11, fourth batch: the new year, checked early
- **FHSA room:** from January 1 the room card on the FHSA calculator answers for the new year (someone who hasn't opened an FHSA gets $8,000 for 2027, not for 2026), and 2026 becomes a year with its own deposits.
- **RRSP deadline answer:** contributions from January 1, 2026 that weren't deducted on the 2025 return also count for 2026.

## 2026-12-08: v11, third batch: measured fixes
- **Accessibility:** the four tables in three guides can be reached and scrolled with the keyboard and are named for screen readers; the bracket guides' blank header cell has a name. axe (every rule, 36 pages, two widths): 5 failures → 0.
- **Links:** every province page links to the TFSA room calculator and, in one new sentence, to the capital gains calculator; three guides link their existing words about the TFSA to the calculator.
- **About:** a descriptive title and a section on how we check the numbers (sources, one engine, checks before every update, dates).
- **Search data:** every guide gives its first publication date; the dates of the four pages whose content changed today are current.
- **Speed:** each page's styles are inline, so phones show the main content sooner (local Lighthouse: −160 ms, −6 requests a page).

## 2026-12-08: v11, second batch (7c1739e, live about 12:50 Eastern): the TFSA calculator for January, and two fixes from the v6 QA
- **The TFSA calculator answers for 2027 from January 1** by the visitor's date (until the January rebuild); its title and description name 2026 and 2027; one sentence on My Account early in the year.
- **The refund calculator:** typing your own pay empties the example's "Tax already taken off", so no one sees a refund worked out from the example's tax.
- **FAQs:** the "Keep going" links come after the questions for keyboard and screen-reader users, everywhere; no visual change.
- **"Forget it"** on the calculators' filled-in note has a 44px tap area on phones.

## 2026-12-08: v11, being found and credited
- **IndexNow (ddd8796, live about 11:35 Eastern):** Bing, Copilot, DuckDuckGo and the other IndexNow engines are told about new and changed pages. Whole sitemap submitted once (36 URLs, HTTP 202).
- **The referral code for app sign-ups (123380e, 5662c89, live about 11:35):** beside every referral button with a disclosure, the code E7IMSP and where to enter it in the Wealthsimple app, before the first deposit or within 7 days after it; the rule in "Questions about Wealthsimple" and on /disclosure/. The code is set in a monospace face so its I can't be read as an l. Referral terms re-read; `termsChecked` is December 8, 2026.
- **The plan’s FHSA question (428c901, live about 11:55 Eastern):** savers whose goal is retirement or anything else get a closed "Might you buy your first home one day?": FHSA room starts only when the account is opened, so opening by December 31 gives 2026's $8,000. Tax-reviewed against CRA's FHSA pages.

## 2026-12-08: the visit log's deploy markers, pushed
- The hourly job now marks site deploys on the trend chart (`redirect: "manual"` in the commit-feed reader; Workers throw on `"error"`). Live on the Worker since 2026-12-07, about 23:15 Eastern; in `main` at 80f046c.

## 2026-12-08: v10, more paths to the next step: guides, the phone bar, province examples, short links
- **Why:** the owner asked for more honest paths to the referral button. Nothing here is known to have changed clicks: the visit log is one day old.
- **Live (562baa5, cf97c31, f42510f; push e4ffc63..f42510f, checked on production 2026-12-08 about 09:50 Eastern):**
  - Province pages show an example RRSP saving at the visitor's income until a contribution is typed ($5,000 from $50,000 of income, $2,000 from $20,000), labelled as an example, with the RRSP room it needs and "Try your own amount". Quebec's steps name line 214. Titles, headings and intro text unchanged.
  - Two guides (/blog/rrsp-vs-fhsa/, /blog/how-to-reduce-taxes-canada/) state the FHSA rule instead of "must be made by December 31, 2026", so they stay true after the day passes; "the TFSA is open to everyone" and "adult Canadian residents" become the real conditions (tax review wording).
  - `/ig` and `/r/<film>` short links for Instagram (MapleGrowth's requests), permanent, with four `utm_` tags and the film as `utm_content`. Each is two hops (Vercel adds the trailing slash first); anything else under `/r/` is a 404.
- **Live (1fcf413; push f42510f..1fcf413):**
  - The default closing band (province pages, guides) no longer offers a TFSA as a deduction: RRSP and FHSA deposits can come off taxable income, a TFSA's growth is generally not taxed. Its "opening is free" sentence goes (the fine print says it).
  - Province pages: under "$1,000 RRSP saves", a sentence that an FHSA deposit saves the same, who the FHSA is for, its $8,000 a year and $40,000 limits, and a link to the FHSA calculator (tax review: same saving in all 13, Quebec included).
  - Take-home pay, the refund estimator and capital gains say their CRA and Revenu Québec rates were checked December 1, 2026 (`RATES_CHECKED` in `params.ts`, moved by the January tax-year update).
  - Onward links in four "more" lists: province pages, the FHSA calculator, take-home pay, the investment calculator (labels from the SEO review).
- **From a walk of the site as three first-time visitors (5917853):**
  - The FHSA and RRSP calculators' next-step heading says "Example: $8,000 in an FHSA by December 31, 2026 cuts 2026 tax by about $1,811" until the visitor changes a figure; it used to state the example's saving as theirs.
  - Province pages: the example card opens with what an RRSP is; the "Buying a first home?" card spells out FHSA and has "See what an FHSA would save you", which turns the FHSA on in place.
  - The FHSA calculator's FAQ answers couples (each can have an FHSA; both can withdraw for the same home).
  - The refund estimator: a "No T4 yet?" note on where a pay stub shows the figures, and "in Quebec, add RL-1 box E" on the tax-taken-off field (the estimate counts Quebec tax, so box 22 alone understated a Quebec refund).
  - /blog/rrsp-vs-fhsa/ gives its short answer after the intro, with a link to the plan.
- **"Questions about Wealthsimple" beside every next-step button (67e6c94):** the plan's approved answers (what it is, CIPF and CDIC protection, no minimum, the bonus, other providers), plus "the link opens Wealthsimple's sign-up page, and you choose the account there", in a fold that is one line when closed.
- **Live earlier the same night (785d3a9, e4ffc63):**
  - The next-step card sits inside five more guides, where each one tells the reader to use an RRSP or FHSA. The 2025 brackets guide has none.
  - The phone results bar is a button (tap or Enter). It leads to the next step on the FHSA and RRSP calculators once a saving is shown, and to the answer elsewhere. It leaves before it can cover the answer or the card.
  - FHSA eligibility: "at least 18 (19 where that is the age of majority) and 71 or younger on December 31 of the year you open it", in the deadline guide, the FHSA calculator and the province pages (each province page names its own age).
  - Wealthsimple's referral terms re-read on 2026-12-07: unchanged.
- **Reviews:** tax accuracy on every figure and claim (province example hand-checked in ON, QC and BC; guide deadlines; the band and the FHSA sentence, two wordings required and applied), design and QA on the guide cards, the phone bar and the province example, SEO on the links.
- **Tests:** new browser tests in `e2e/next-step.spec.ts` (guide cards, the 2025 guide, FHSA age, the phone bar on each calculator, the province example, the guides' deadlines, the band, the FHSA sentence, the rates date and the links), 4 unit tests for the short links in `tests/hosting-headers.test.ts`. Before each push: 785d3a9/e4ffc63: 227 unit tests, browser suite 263 passed and 10 skipped; f42510f: 231 unit, 270 passed and 10 skipped (2 workers); 1fcf413: 231 unit, 272 passed and 10 skipped (2 workers).

## 2026-12-07 (late): the contact address is contact@maplesavings.ca, and it forwards to the Gmail inbox
- **Why:** the owner asked for an address on the site's own domain instead of a Gmail address.
- **Site:** the footer, /about/, /privacy/ and /terms/ show contact@maplesavings.ca (`SITE.contactEmail` in `src/lib/site.ts`, and the two typed-in copies in `src/content/pages/terms.json`). No other text changed.
- **Cloudflare (through the owner's Chrome):** Email Routing is on for maplesavings.ca, with contact.maplesavings@gmail.com as the destination (verified by the owner). The SPF record went from `v=spf1 -all` to Cloudflare's `v=spf1 include:_spf.mx.cloudflare.net ~all`; DMARC is unchanged. The rule contact@maplesavings.ca → contact.maplesavings@gmail.com is active; every other address on the domain is refused. The site change was pushed after the rule went live.
- **Live and checked** (push 8b0accb..35d791b): the new address on every page, no Gmail address left on the 36 sitemap pages, no console errors; the owner's test email to contact@maplesavings.ca arrived in the Gmail inbox.

## 2026-12-07 (late): v9, the next step sits under the answer, on every calculator and in three guides
- **Why:** the owner asked for the changes most likely to get more referral clicks, found by looking first. A walk of the home page and every calculator at 390 and 1440 (METRICS, "v9") found that five of the eight calculators offered the Wealthsimple link only in the closing band, 1,000 to 1,950px below the end of the result on a phone, and that the FHSA, RRSP and province pages kept theirs 690 to 900px below it. Wealthsimple's own tax calculator puts its one button directly under the result (competitor read, same day).
- **1. A next step under the answer on five calculators** (`src/components/NextStep.astro`): TFSA room, take-home pay, tax refund, capital gains, investment growth. One heading, one sentence about what an account does for that result, a link to the calculator that works it out, the button, and the referral sentence with "How the referral works" beside it. Placement `result_panel` (already in the visit log's dictionary: no analytics code changed).
  - TFSA: shown only to an adult with room and no excess; up to 19 it says "once you can sign a contract" with the 18-or-19 note. The line inside the result now jumps to the card.
  - Tax refund: hidden for 2024 and 2025 (a deposit made now can't change those years).
- **2. FHSA, RRSP and the 13 province pages:** the existing next-step card moved from under the bracket chart and the insight cards to directly under the calculator. Position only. The button's double gap ("Open an FHSA  at Wealthsimple") is closed.
- **3. Three guides** (/blog/rrsp-deadline/, /blog/fhsa-deadline/, /blog/rrsp-tax-refund/): a "No RRSP yet?" or "No FHSA yet?" card in the text, where the guide has just said the account must be open first. Placement `guide_body`. Guides had one button, about 78% of the way down.
- **Reviews:** tax accuracy (first pass FAIL on five sentences: all reworded as it required; guide cards PASS), design (one P1: the take-home band said "each pay cheque" under a card saying the saving comes at tax time; fixed, with four P2/P3s), QA (ship with notes: nothing introduced).
- **Wording the tax review set:** a deduction lowers tax "if you owe tax and have the room"; "An FHSA is only for first-time home buyers"; TFSA gains and growth "generally" aren't taxed; an RRSP or FHSA gives a deduction "instead" (RRSP withdrawals are taxed, FHSA withdrawals are tax-free only toward a first home). Two older closing bands got the same "generally".
- **Tests:** `e2e/next-step.spec.ts` (the card's place, link, rel, placement and disclosure on each page; the TFSA states; the refund year; the guides).
- **Not claimed:** any change in clicks. The visit log started on 2026-12-07; read it around 2026-12-21.

## 2026-12-07 (night): v8, the visit log rebuilt: 30 times the room, a health panel, and a dashboard that says what to look at
- **Why:** the owner asked for the best analytics the site can have at $0: never lose data on a good day, show at a glance whether it is recording, and say what to change to get more referral clicks, without weakening privacy.
- **Room:** a page view now costs about 4 database writes, not 30 to 60, so a day can hold about 24,000 page views, not 750 (METRICS). Near the limit the Worker keeps visits, calculator steps and referral clicks and leaves the click-by-click detail out; it never stops by surprise.
- **Fast to read:** each finished day is counted once into daily totals; the dashboard adds those up and counts only today live.
- **The dashboard** (the owner's private page; nothing on the public site changed):
  - "What to look at": four numbers, then findings in plain words (biggest drop in each calculator, best and worst source, buttons seen but not clicked, the field people stop at, phone against desktop, slow pages, script errors), each with its likely range and the period before; anything resting on fewer than 30 visits is grey and marked a hint;
  - a trend chart with a marker for every change to the site (added by itself) and every note the owner adds;
  - sign-ups: the owner types the running total from the Wealthsimple app and gets referral clicks per sign-up;
  - paths through the site, guides that lead to calculators, time to the first referral click;
  - speed on visitors' own devices (fast, medium or slow) and script errors (type, file, line, column; never the message);
  - Health: when the last message arrived, messages per hour, what was refused and why (as counts), script versions, automated visits left out, and today's use of each free limit;
  - 7, 28 or 90 days or any dates, remembered; a CSV button on every table; a Help section with a weekly routine; usable on a phone.
- **Automated visits** are left out of every figure: hosting companies' networks (only a yes or no is kept, never the network), instant one-page visits, and desktop visits with no pointer or key at all. A visit with a referral click is never left out by the last two.
- **The site's script (v2)** is smaller (5.6 KB gzipped, was 5.9) and now sends speed classes, script errors and whether any pointer or key was used; it no longer sends scroll events, click positions or field warnings. /privacy/ says what changed.
- **Two privacy leaks closed after an independent review of the script** (both were in v7): a warning under a field is no longer recorded, because it only appears past a threshold (over $8,000 in the FHSA field), which is an amount range; and a click on plain text is named by its first class only, because a result can set a later one ("owing" on the refund page). /privacy/ no longer mentions field warnings.
- **Hardening after an independent security review:** bodies over 16 KB are never read; the report endpoint only answers the dashboard's own script; closed formats for the error fields.
- **Fixed on the way:** a referral click could be counted twice when two messages arrived out of order (found by the production check; one real visit's count was corrected from 2 to 1).
- **Cloudflare:** the one free rate-limiting rule is on (`/api/collect`, per IP, 30 requests per 10 seconds, block 10 seconds), added through the owner's Chrome as authorized. Nothing else there was changed.
- **Not done:** the script is not under 5 KB (it would cost a measurement); no A/B framework, session recording, heatmaps or SQL box, as the brief ruled out.
- Deploy order used: backup, migration `0002`, Worker, production check with one real visit (deleted afterwards), migration `0003` (drops the empty v7 tables), then the site.

## 2026-12-07 (evening): v7 is live: the visit log collects, and Ahrefs Web Analytics is gone
- The owner signed Wrangler in. The Worker `maplesavings-analytics` went up at 19:31 Eastern (version `3fc07416`) on `maplesavings.ca/api/collect`, with its password-protected dashboard on its workers.dev address and the daily clean-up. The database needed no migration.
- `analytics-live` merged at 19:37 Eastern (69d0c55, Vercel `dpl_83s5M5GcuFrP7ND2ZvXn7CPJdvDY`): `LIVE = true`, Ahrefs removed (script, CSP, check-dist allowlist), and /privacy/ describes the visit log. Gates: `npm run verify` (207 unit tests) and the full browser suite (200 passed, 9 skipped).
- Checked on production:
  - the Worker's answers (405, a 204 that stores nothing, the dashboard closed until its password is set, nothing collected on workers.dev);
  - the 14 pages, the referral links and their `rel`, the CSP;
  - a real browser at 390 and 1440 with no console errors and no Ahrefs request;
  - one real visit end to end into D1, with neither typed figure in any payload or stored row, deleted afterwards.
- Still the owner's: the dashboard password, the rate-limit rule, and opting out their own browsers (PROGRESS, Blocked on owner).
- An older PROGRESS line named the owner's Vercel user name; it now says "the owner's account" (the repo is public).

## 2026-12-07: v7, the site's own visit log (built and tested; it starts sending once its Worker is deployed)
**Not collecting yet.** Phase 1 has been on https://maplesavings.ca since 2026-12-07, 16:19 UTC (b720a42), and sends nothing. The browser script ships switched off (`LIVE = false` in `src/lib/track.ts`), with the Worker, the database schema, the dashboard, the tests and the docs. Phase 2 is the branch `analytics-live`: it switches the log on, removes Ahrefs Web Analytics and updates /privacy/. It merges once the Worker is deployed (PROGRESS, "Next actions"). Why: DECISIONS (v7). How it works and every event: `analytics/README.md`. Deployment: `analytics/DEPLOY.md`.
- **Why:** the owner asked for analytics built into the site, to see how visitors use the pages and what leads to a click on the referral link. Ahrefs counts pages and clicks, but can't follow a visit through a calculator, and the owner preferred to stop it.
- **What it records:**
  - visits (one browser tab; a new one after 30 idle minutes), where they came from (the referring site's name, our campaign tags), the landing page, the device type, a window size class, browser and system family, language, and country and province (from Cloudflare);
  - on each page: active time, scroll depth, the regions seen, the region on screen when the page was left, and the last thing done;
  - clicks, by the element's id from our own markup (never its text), with rage and dead clicks flagged;
  - each calculator's funnel (viewed, started, answered, completed, result seen, referral button seen, referral click), the order fields were used, the last field of a calculator left without an answer, and which field notes or warnings appeared;
  - referral clicks with the button's placement and what the visitor had done first; links to other sites; the page and region where visits end.
- **What it never records:** anything typed into a calculator or shown in a result; check boxes, radio buttons and drop-down lists (not recorded at all); where a slider was clicked or how many steps it moved; keystrokes (`edits` counts changes a visitor commits); IP addresses; full user agents; query strings or fragments. A random id in session storage (`ms:visit:1`) groups one tab's pages and is erased when the tab closes. No cookies, nothing in local storage. Nothing is sent with Do Not Track or Global Privacy Control, after the owner's `ms_optout`, or when the browser blocks local storage.
- **Where it lives:**
  - `src/scripts/track.ts` (the browser side);
  - `src/lib/track.ts` (the event dictionary and every check, shared with the Worker);
  - `analytics/worker/`: a Cloudflare Worker on the route `maplesavings.ca/api/collect` writing to D1, a dashboard on its workers.dev address behind a password (date filter, CSV export, 20 reports), and a daily job that deletes data older than 400 days.
  - The only change to an existing site file is one script tag in `src/layouts/Base.astro`.
- **Size and safety:**
  - The script is 13.8 KB raw, 5.2 KB with Brotli and 5.7 KB gzipped (the brief's target was 5 KB gzipped).
  - It is a module script that waits until the page is visible and wraps every handler in try/catch.
  - Requests go to the same origin, so the page's content security policy needs no change.
- **Database:** `maplesavings-analytics` was created on 2026-12-07 in the owner's Cloudflare account (eastern North America; id in `wrangler.toml`). Its tables are created and empty. The Worker isn't deployed: that needs the owner's Wrangler login.
- **Independent privacy and security review, three passes:** 12 findings, then 10 more across two passes on the fixes, all fixed or documented before this commit.
  - Check boxes, radio buttons and drop-down lists aren't recorded at all. The tax refund calculator's only boxes are "65 or older" and the disability tax credit, and the TFSA calculator's "resident since" list says when someone came to Canada.
  - The log decides itself when a calculator is started (the first edit of a field that isn't a box or list) and completed (the funnel's 1.5 s rule), so ticking a box alone leaves no funnel step. The funnel script that feeds Ahrefs until phase 2 still counts a ticked box as a start.
  - A click on a field or its label has no position (on a slider, the position is the value).
  - `edits` counts committed changes to typed fields, and a slider once per focus, never keystrokes or arrow-key steps.
  - Field notes and warnings stay, and /privacy/ says so in phase 2.
  - Only the site's own address collects (not workers.dev). One request carries at most what one page could send (`EVENT_CAPS`), and one page view stores at most about 300 events.
  - Page views have a random id plus their place in the visit, so two tabs of one visit never mix.
  - A page may stay open up to 7 days. A tab back after 30 minutes, or from the back/forward cache, starts a new visit.
  - The opt-out fails closed, and `?analytics=on` no longer clears `ms_optout`.
  - Campaign tags with a run of 4 or more digits (years aside) are dropped.
  - Window sizes are coarse classes. Outbound paths are lowercased.
  - The dashboard password is read as UTF-8.
  - The daylight-saving shift in daily totals is documented.
- **Found by the tests, fixed before commit:**
  - A tab coming back after 30 minutes kept its old visit: sending the old page's summary marked the visit active first.
  - A page left in under 2 seconds sent no summary.
  - A stray apostrophe in the dashboard's script string, which the typecheck can't see; a unit test now parses that script.
- **Tests:**
  - `tests/track.test.ts` (23): the dictionary, the envelope and its caps, the Worker's routes and password, and storage and every report on a real SQLite database.
  - `e2e/track.spec.ts`:
    - each of the 9 calculators end to end, with distinctive figures that must not appear in any payload;
    - visits across pages, leaving by a link, a tab back after 30 minutes, campaign tags, rage and dead clicks, outbound links, field warnings, scroll;
    - check boxes and lists leave nothing, a box ticked on its own leaves no funnel step, and a slider's clicks carry no position, its arrow-key steps count once, and its value is never sent;
    - the four cases that send nothing, and storage;
    - every sitemap page and the 404, in 7 groups:
      - pixel-identical with the script on, blocked or unreachable, with no console error;
      - some load with the script on shifts no more than the worst load with it blocked, and every load stays under 0.1.
      - A few pages shift a little by themselves, by an amount that varies with the machine's load.
  - Gates: `npm run verify` (207 unit tests) and the full browser suite (199 passed, 9 skipped by viewport, and one older planner test that timed out while the machine was busy. That file then passed 128 of 128 on 2e9bf16, on phase 1 and on phase 2, in the same time (1.3 to 1.4 minutes)).
  - Locally on Cloudflare's runtime (`wrangler dev` with a local D1):
    - a real browser's visits were stored with no typed figure, and a bot's request was dropped;
    - the caps and the other-address rule held;
    - a wrong password got 401, and all 20 reports ran.

## 2026-12-03: v6.2, the funnel's steps can be counted (four events, fixed labels only)
**Live on https://maplesavings.ca since 2026-12-03, 04:44 UTC; the current code since 04:56 at a9c04ce.** The live checks are in docs/PROGRESS.md. MapleGrowth's reply is `handoffs/from-maplesavings/2026-12-03-events-and-caching.md`.
- Built from MapleGrowth's event dictionary v1 (handoff `2026-12-02-analytics-events.md`). The four events:
  - `calculator_started`: a visitor's first edit in a calculator.
  - `calculator_completed`: a real answer still stands 1.5 s after it was drawn, with no newer answer. Enter, Tab or tapping elsewhere doesn't reset the wait: the first live check showed that those `change` events cancelled the completion of a visitor who typed an amount and pressed Enter (fixed the same night).
  - `plan_viewed`: on the home page, at least half of the plan is on screen (or it fills half the screen), after a completed plan or "See the full plan".
  - `referral_clicked`: every click or middle-click on the Wealthsimple link.
- The first three are sent at most once per page load. The example shown at load never counts. Three states are prompts, not answers, so they never complete:
  - the TFSA calculator without a birth year;
  - the planner with no amount;
  - the RRSP room card with no income or unused room;
  - capital gains with no gain;
  - the investment calculator's "Out of reach" (found by the QA review).
- Two properties only, both checked against fixed lists:
  - `tool`, from the page's path: `plan`, `fhsa`, `rrsp`, `tfsa`, `take_home`, `tax_refund`, `capital_gains`, `investment`, `province`, `guide` or `none`;
  - `placement`, from the link's `data-placement`.
  
  The three referral links are `plan_steps` (the home plan), `result_panel` (the FHSA, RRSP and province calculators' answer) and `closing_band` (the dark band on the home page, the calculators, the province pages and the guides). `closing_band` is a code we added to MapleGrowth's list.
- The rules live in `src/lib/funnel.ts` (pure, unit-tested), and `src/scripts/funnel.ts` wires them to the page. A calculator tells it only "answer shown" or "still a prompt" (`resultShown`), never a number. Events go through Ahrefs' own `sendEvent`, so the v6.1 conditions (production only, no DNT or GPC, not after `?analytics=off`) and the address scrub apply to them too.
- Browsers keep /_astro/ files 10 minutes instead of a year (`Cache-Control: public, max-age=600`, no `immutable`), and Cloudflare still stores none. A 404 served at a deploy moment can no longer stick in a browser; MapleGrowth's handoff `2026-12-02-cached-404-on-astro-bundles.md` asked for this. A return visit after 10 minutes checks each file again.
- /privacy/ now says Ahrefs also records these fixed labels, and that they never include a number typed or an answer.
- Tests:
  - `tests/funnel.test.ts`: 8 unit tests.
  - 6 browser tests, at both widths: the example gives nothing; 20 keystrokes give one start and one completion; TFSA without a birth year, and capital gains without a gain, don't complete; Enter or Tab right after typing still completes; the plan counts once; each placement is named.
  - `tests/hosting-headers.test.ts`: updated for the new cache header.
  - Ahrefs' real script against the build, its requests answered locally: 7 events in the expected order, each carrying only `tool` and `placement` with fixed codes, and no typed number or "#" in any request.

## 2026-12-02: v6.1, referral clicks can be counted (Ahrefs Web Analytics)
- The owner created an Ahrefs Web Analytics project. `src/scripts/analytics.ts` now loads its script next to Vercel's, under the same rules: production only, never with Do Not Track or Global Privacy Control, never for the owner after `?analytics=off`.
- Ahrefs counts page views and records the address of every clicked link, so clicks on the Wealthsimple referral link are counted per page. That is the first step after the landing page that the site can measure.
- Privacy: the home planner's "See the full breakdown" and "Try other amounts" links carry the visitor's income and amounts after "#", and Ahrefs' script sends a clicked link's address as it is. Every request to analytics.ahrefs.com therefore passes through `scrubPayload` (`src/lib/analytics-privacy.ts`), which cuts every address in it to origin + path. Only our own campaign tags (`utm_*`) are kept. A body it can't read is not sent. The page address given to Ahrefs (`data-page-location`) and to Vercel is cleaned the same way, so Vercel now keeps campaign tags too, for the Reels campaign.
- No form on the site can be submitted any more. Pressing Enter in a one-field form used to reload the page with the typed number in its address, and Ahrefs would have reported that address.
- Cloudflare no longer stores files under /_astro/ (`Cloudflare-CDN-Cache-Control: no-store`; Vercel's CDN and browsers still cache them). Right after this deploy, a 404 served for a moment for the new analytics bundle was kept by Cloudflare under our year-long `immutable` header, so the analytics script stopped loading. Fixed in deb6bb0, and Cloudflare's cache was purged.
- /privacy/ names Ahrefs and what it records. Tests: `tests/analytics-privacy.test.ts` (8) and an e2e test for Enter in eight calculator fields. A run of Ahrefs' real script against the build captured every request locally: no typed number and no "#" in any of them, no form submission, and one referral click.


## 2026-12-02: v6, calculators a complete beginner can use, and the RRSP season guides
**Live on https://maplesavings.ca since 2026-12-02, 21:23 UTC** (`main` fast-forwarded 5233be8 → aa4ed3d; Vercel `dpl_9hvPzhsLPVb3TGhLV5RUpBRSrSDo`; the live checks are in docs/PROGRESS.md). Branch `v6-calculators-rrsp` (0191f83 onward), off `main` at 5233be8. The reasons are in docs/DECISIONS.md (entries marked v6); the measurements are in docs/METRICS.md ("v6 versus v5").

**Calculators: the question first, the answer next, the rest folded**
- Each calculator opens with a one-line intro, then only the questions a visitor can answer and the answer depends on. Everything else sits in folds whose summary line lists what was changed inside, or else what the fold holds ("Tax year 2025 · RRSP $3,000"). A fold opens by itself when a shared link, the room estimate or the visit has set something inside it.
- The answer carries an "Example" chip until the first edit. The boxed "these are example numbers" note is gone, and every result's small print now says "Your numbers stay on this device." The note that offers to forget numbers from earlier in the visit stays.
- Under each answer: the lead number, one sentence and the three-line sum. The tax breakdown, the rates and the share button are in one "How it’s worked out" fold. The bracket chart is folded under "Why each dollar saves about 30¢" (open on wide screens).
- The deadline card no longer repeats the button's heading. The countdown ("29 days left to count for 2026") is in the button's text block, and the heading says "to save about $1,811 in tax" rather than "to claim".
- On a 320px phone the button reads "Open an FHSA"; the disclosure beside it names Wealthsimple.
- With no saved numbers, the general calculators open on the visitor's likely province (from the time zone and language; nothing is sent anywhere). The province picker stays visible.
- FHSA and RRSP: income, the amount and the province are visible; the tax year, the other account, other income and tax taken off are under "More options". The RRSP page opens on $80,000 + $5,000 (the $60,000 example's own button suggested a TFSA). The room note is two lines. The room card asks for last year's income instead of showing $0.
- Province pages: income only. "Lower it with an RRSP or FHSA" holds the contributions (starting at 0) and the deduction limit. No saving block is shown until there is a contribution. "Tax on your next dollar" and "Share of your income" sit under the tax. The page's own introduction moved into "What’s specific to …".
- TFSA: "Add your birth year" until one is given, instead of greeting a 21-year-old with $109,000. The money fields are under "Used a TFSA before?". With nothing entered the sum shows only what January 1 adds. A "Next: open a TFSA" link appears from age 19, with a different sentence at 18 and none under 18. The CRA My Account shortcut moved into the small print.
- Take-home pay: the RRSP field is under "More options"; the two rate lines are folded.
- Tax refund: the province and tax year share one row at every width. The folds are named after what people recognise ("Other income", "RRSP, FHSA and other deductions", "Tuition, medical and donations") and count what was added. The visible sum is "Owed / Already taken off / Refund".
- Capital gains: the RRSP or FHSA field is under "More options"; "Tax as a share of the whole gain" is gone (it repeated the sentence).
- Investment growth: the five mode pills moved into "Work backwards from a goal"; how often, compounding and timing are under "More options". A link can ask its own question (`#m=contributeamount&t=100000&y=20&r=5` opens on $246 a month, the HalfTheTime Reel's figure).

**Two guides for the RRSP season**
- `/blog/rrsp-deadline/`: the 2026 deadline is Monday, March 1, 2027 (not March 2). It covers what counts and from when, Schedule 7, the deduction limit, what a deposit saves (engine figures), getting the money in on time, what happens if you miss it, and the other dates of the tax year. Every sentence tied to the date has a version for each period, and the 2027-year deadline is never printed.
- `/blog/rrsp-tax-refund/`: tax saved by a $5,000 deposit at six incomes in four provinces, and at $60,000 in all 13. It explains why the figure can be below or above deposit × rate (a bracket line, the Ontario Health Premium, income below the basic personal amount) and why tax saved is not the refund. Every figure is computed at build time.
- Inbound links with fixed anchors from the RRSP calculator, the tax refund estimator, the home FAQ, the limits guide, the FHSA deadline guide and three older guides. The guide index lists the RRSP deadline first.
- Smaller changes: the TFSA calculator's "What if I put in too much?" answer was expanded. The marginal-rate guide opens with the answer to "does my whole income get taxed more?".

**Accuracy (independent tax review: pass with notes, all applied)**
- The examples at $75,000 in Ontario include the Health Premium step, so the RRSP calculator moved to $80,000. The refund guide's Quebec rate rounds to 36.12%. "Earned income" now replaces "what you earned". Filing records room; it doesn't create it. T1-OVP is due by March 31, 2027. Some provinces require 19 to open a TFSA. The take-home intro names QPIP.
- New unit tests pin the hand-checked figures (tests/rrsp-guides.test.ts).

**QA review (ship with notes), fixed before release**
- The RRSP deadline guide's heading and first sentence no longer read as if the deadline were ahead once it has passed ("Deadline for the 2026 tax year: Monday, March 1, 2027"; "In 2027 the 60th day falls on …").
- Each scrollable table region names its table (province pages, the brackets guides) instead of several regions all called "Scrollable table".
- The home planner's fields are 44.8px tall on a phone (were 43px); the line itself doesn't move.

## 2026-12-02: v5, a shorter home page with one next step, two seasonal guides, and search basics
Branch `v5-beginner-seo` (e13a64c to 94402a0), built on v4.2; live on `main` at 94402a0 on 2026-12-02 (checks in docs/PROGRESS.md). Measurements in docs/METRICS.md ("v5 versus v4.2"); the reasons in docs/DECISIONS.md (four entries marked v5).

**Home: one next step, said once**
- "Your next steps" is the first card of the plan. Step 1 ("Open an FHSA") holds the Wealthsimple button, the referral sentence, the full conditions and the questions beginners ask about Wealthsimple; steps 2 to 4 follow with their dates. On a phone the button is right under the plan's heading.
- The Ontario walk-through and the "Getting started" section are gone (both repeated the plan). New FAQ: "Do I need a lot of money to start?"
- No "$0" headline: a TFSA saver sees what goes in; someone who pays no income tax sees the deduction they keep for later, and is told to file with Schedule 15 to keep it. A flexible saver's RRSP idea is folded away.
- When a room figure changes the account, a note under it says so. On phones the calculator list is one line per tool, the account cards are shorter and the provinces sit in two columns.

**Search**
- Every page has a true "last changed" date (sitemap, structured data and the visible "Updated" line agree; the build refuses a missing or future date), a breadcrumb trail, and WebPage markup; calculators carry WebApplication markup.
- The home page now targets "FHSA, RRSP or TFSA: which first?", leaving "FHSA calculator" and "RRSP calculator" to those pages. Titles are 60 characters or fewer and descriptions 156 or fewer.
- New guides: `/blog/fhsa-deadline/` (what counts by December 31, and after it) and `/blog/rrsp-tfsa-fhsa-limits/` (2026 and 2027 limits). Both follow the calendar like the calculators. Every calculator FAQ ends with "Keep going" links; the home FAQ, RRSP vs FHSA and the tax refund page link to the guides.

**Accuracy (independent tax review)**
- The first-home line: a co-owned home counts; a rental or a parent's home doesn't; the partner is a current spouse or common-law partner.
- Wealthsimple answers: cash in a Registered Savings Account is covered by CDIC, not CIPF; "most banks", not "every bank". The referral terms count deposits net of withdrawals, and the bonus stays at Wealthsimple for 180 days (terms re-read December 2, 2026).

## 2026-12-02: v4.2, wording that follows the calendar, a shorter growth card, and the design review's second round
Commits f81561c to the release commit on `main`. The live checks are recorded in docs/PROGRESS.md.

**Deadline wording follows the date**
- The FHSA page said "Open your FHSA by December 31" and would have gone on saying it in January. Every line tied to a deadline is now a short list of versions with the days each holds for (`src/lib/dated.ts`): the build shows today's, and a small script keeps it right on later days, in the visitor's own time zone.
- FHSA page: the chip, the band and the calculator's deadline card count down to December 31 ("29 days left", "1 day left", "today is the last day"), then say "Deposits made now count for 2027". RRSP page: the same around March 1, 2027. TFSA page: "$7,500 more on January 1, 2027" becomes "arrived on January 1, 2027". Home page: the fact box moves from the FHSA date to the RRSP date to the filing date, then leaves.
- "After the deadline" wording ends too, when it stops being true (December 31, 2027 for an FHSA; day 60 of 2028 for an RRSP, a date the CRA has not published, so it is never shown). After that a page nobody has rebuilt says nothing about years.
- Calculator steps for more than $8,000 in an FHSA no longer read as if a new account could take it ("if your FHSA has that much room (a new one has $8,000)").

**The growth card says it once**
- Above the chart: one bold sentence about what goes in ("$8,000 a year is $40,000 from you by year 5."), then the rule when a limit shaped the figures ("That is the FHSA's lifetime limit, so the deposits stop there and the money keeps growing…"). What it could grow to is in the legend only ("If it earned 5% a year", "At 3% to 7%"). On a phone the capped card is about 40px shorter and no longer repeats three figures.
- A saver who is not 18 yet sees "Nothing to open yet", no referral button, and "This picture puts in nothing until 2028, then what fits each year".

**Menus, plan layout and notes (design review)**
- Calculators panel: plan, FHSA, RRSP, TFSA, then the rest, in two labelled columns beside the provinces (391px tall, was 427); the current page is marked; a short window gets a scroll shadow.
- Phone menu: the bar's "Build my plan" steps aside while the menu is open; Learn sits above the provinces; two columns from 768px.
- Plan section: no hole above "Open the account" in an RRSP plan; the growth card is pinned only in windows taller than 920px.
- Calculator notes: one box per field; red only when we changed the number that was typed.

**Housekeeping**
- Five unused v1 content files removed; /terms/ shows one date.

**Reviews (independent, 2026-12-02)**
- Tax accuracy: third pass, pass with notes (seven findings, all applied: the open-ended dates, a "That" that pointed at the wrong figure, the over-$8,000 steps, the filing-date sentence, "by" for a day that still counts); fourth pass on the result, pass.
- QA: ship with notes on the first build (two notes, both applied: a fact stated twice for a saver under 18, and a countdown that counted today); ship with notes on the final commit (two observations, nothing to change). Clock-shifted visits on eleven dates from today to June 2028, 600 plan combinations at 320 and 390px, a 20-page regression sweep.
- Design, second pass: all eight findings from the first pass resolved, five small nits (all applied). Scores for the build it saw: clarity for beginners 8, visual quality 9, trust 9, mobile 8, conversion path 8 out of 10 (first pass: 7, 8, 7, 7, 7).

**Tests:** 145 → 153 unit tests; 96 → 106 browser tests.

## 2026-12-02: v4.1, three defects the owner reported, and the same mistakes hunted down elsewhere
Commits 9f1ef3a to dd5ec8d on `main`, live since 2026-12-02 07:30 Toronto time (Vercel `dpl_HWPZAw6St6ibFQHHF697CvD4oqmw`). The live checks are recorded in docs/PROGRESS.md.

**The three reported defects**
- **FHSA growth picture.** The plan said "$8,000 a year for 10 years is $80,000 from you" for an account that takes $40,000 in a lifetime. The picture now counts only deposits the account has room for. The owner's case reads "$8,000 a year reaches the FHSA's $40,000 lifetime limit in year 5, so the deposits stop there and the money keeps growing", shows $40,000 put in and about $56,418 at 5%, and the line of deposits goes flat. Checked at every horizon and amount, monthly and yearly.
- **Calculators menu.** The panel was 689px tall and ran off the bottom of laptop windows. The calculators now sit in two columns (427px), centred under the bar, and the panel scrolls inside itself on anything shorter. A click on its own padding or scrollbar no longer closes it.
- **Phone menu on iPhones.** The two-bar button turned into an X and nothing else happened, with the page scroll-locked. Safari sized the menu against the 72px bar because of a prefixed backdrop filter that only it honoured. Fixed, and the browser tests now also run in WebKit, the engine where it was broken.

**The same class of mistake, elsewhere**
- RRSP plans: after the first year the picture adds only the room a salary creates (18%, up to the yearly maximum). TFSA plans: this year's $7,000 for certain, earlier room once the birth year is given; the rest is named ("The other $11,000"), not shown as going in.
- The route no longer says "Put in $1,000 a month" when room holds part of it back.
- Calculators: an FHSA deposit above $8,000 says it needs carried-forward room; take-home pay and capital gains say an RRSP or FHSA saving assumes the room; the refund estimator caps an FHSA deduction at what can have been put in by that year ($32,000 for 2026); the growth calculator says it does not check room.
- Guides: two worked examples put $18,000 into an RRSP on salaries that create $15,300 and $16,200 of room. Corrected, with the engine's figures. An FHSA closes on the earliest of three dates, not two. RRSP contributions need room, not current earned income.

**Found while walking the site**
- **Privacy page.** The live site sets one cookie (Cloudflare's `cf_clearance`, from Bot Fight Mode) and runs Cloudflare Web Analytics; the page said "no cookies" and named only Vercel's analytics. It now says what happens. Our own build still sets no cookie (tested). The owner decides whether to keep those two Cloudflare settings (PROGRESS).
- A saver who is not 18 yet is no longer told to open a TFSA, and is not shown the referral button.
- Phone: breadcrumb links, sliders and the tax-year buttons have 44px touch areas. The bar's words no longer wrap between 961 and 980px wide.
- A 14-digit number no longer breaks a province page or the growth calculator; money fields have ceilings.
- Reading pages show the day their text last changed (it was December 1 for every page).

**Reviews (independent, 2026-12-02)**
- Tax accuracy: pass with notes, twice. No deposit schedule breaks a CRA rule (3,952 combinations, mapped onto calendar months two ways); the growth figures and the guides' new examples were recomputed by hand. Its fourteen wording findings are all applied.
- QA: ship with notes, nothing blocking (48 phone-menu combinations in WebKit, the panel at eight sizes in two engines, 600 plan combinations at 320px). Its notes are applied.
- Design: clarity 7, visual quality 8, trust 7, mobile 7, conversion path 7 out of 10 for the build it saw. Its trust finding (the referral button for a saver under 18) is fixed. Its other findings are the next increment (PROGRESS).

**Tests:** 102 → 145 unit tests; 76 → 96 browser tests, 3 of them in WebKit.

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
