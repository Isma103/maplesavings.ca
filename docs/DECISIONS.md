# DECISIONS

Format: context → decision → why → revisit when. Older v1 decisions: `../maplesavings-site-audit/notes/DECISIONS.md` (archived; D5 light theme and D9 `/fr/` subfolder still hold).

## 2026-12-09 (search wave 1): one query per page; « retour d’impôt » where it is true; links to the least-linked guides
- **Context.** The search-season plan (the owner's private audit folder, PLAN-CRITIQUE sections 2 to 4) found pages competing for the same words, French titles over 60 characters, and Quebec searches typed as « retour d’impôt » while the site said « remboursement d’impôt ».
- **Decision 1: one primary query per page.** /rrsp-calculator/ is "RRSP Contribution Calculator Canada {year}"; the refund guide alone owns "RRSP tax refund", so no English title says "refund" except /tax-refund/ and that guide. The TFSA calculator keeps "Contribution Room Calculator" in its title and adds "by year of birth" to its headline, description and one question. *Why:* two pages on one query split it, and the calculator works out tax saved, not the refund.
- **Decision 2: « retour d’impôt » only where it names a refund.** The refund estimator is now « Calculateur de retour d’impôt » and its first sentence defines the word as the refund; the RRSP refund guide and the FHSA calculator carry it in their titles; the REER calculator only in its description and one question that links to the guide. Every one of those sits near « une économie d’impôt estimée, pas un montant de remboursement » or the refund-or-balance explanation. *Why:* it is what people in Quebec type, and an estimated saving is still never "your refund" (non-negotiable 1). *Revisit:* with Search Console's French queries after the season (METRICS).
- **Decision 3: French titles at 60 characters at most with " | MapleSavings", descriptions 120 to 158**, so Google shows them whole. check-dist still warns only above 65 and 165.
- **Decision 4: inbound links to the least-linked guides** (tech-seo TS-08): a Guides column in the footer, the RRSP deadline and refund guides in every province page's "Keep going", a row of calculator links under the home page's first-screen answer (the first screen itself unchanged).

## 2026-12-09 (v13.1): wide tables scroll, said out loud; the 404 swaps in its French header and footer
- **Context.** The production design pass after the French launch found tables that hid columns on phones (the home comparison, guide tables) and a French 404 under an English header and footer (Vercel serves one `404.html` for every address).
- **Decision 1: a table wider than a phone keeps scrolling, and says so.** The first column stays put (sticky), the right edge fades while there is more, and a short line above it ("Slide sideways to see every column" / « Glissez de côté pour voir toutes les colonnes ») shows only while the table is wider than its frame (`src/scripts/tables.ts`). Tables that can fit are made to fit (the RRSP-or-FHSA guide's empty corner cell is now a visually hidden "Feature"). *Why not cards:* the tables compare accounts or provinces across columns; stacked cards lose the comparison, and one approach for every table, both languages, needs no per-table markup. *Revisit:* if the visit log shows phone readers leaving at a table.
- **Decision 2: the 404 renders both headers and footers and shows one before the first paint.** The English chrome is in the page; the French one waits in a `<template>`, and a short inline script swaps it in when the address starts with `/fr/` (it also sets `lang="fr-CA"` and the French title). Without JavaScript the page stays English with its French block visible. *Why:* one static file, no flash of English, no redirect.
- **Not done:** the audit's softer rectangle for the status chip (F7) would change the pill shape, which is part of the identity (2026-12-01); the chip's French words were shortened instead.

## 2026-12-09 (v13): the French site; one header for the cookie; the statute and the form; what waits for the search phase
- **Context.** The owner's brief of 2026-12-08 (evening; the session's prompt, not kept in this repo) asked for the whole site in French and a second, independent review of everything else, fixed in both languages. Built on a branch, reviewed by six pre-merge reviewers, shipped as 53c264b (PROGRESS v13). How the French site works: `docs/FRENCH.md`.
- **Decision 1: the "ask first" rules were lifted for this session only.** The brief let this session decide and ship without asking. The standing rules did not move: financial accuracy, honest conversion, referral integrity, privacy and the public repo (CLAUDE.md rules 1 to 4 and 7). *Why it is written down:* so a later session doesn't read v13 as standing permission. From the next session, CLAUDE.md's "Decide alone vs ask the owner" applies again as written, unless the owner says otherwise.
- **Decision 2: French lives under `/fr/`, with French addresses** (`/fr/calculateur-celiapp/`, not `/fr/fhsa-calculator/`). *Why:* one domain keeps the little authority the site has (Ahrefs DR 0); a `/fr/` subfolder was already the v1 decision (D9, archived); and the addresses carry the words Quebec searchers type (CELIAPP, REER, salaire net), in plain ASCII, at no extra cost. Every English URL is unchanged. *Revisit:* only with a 301 for each address moved.
- **Decision 3: the language is the URL, and nothing is stored.** No cookie, no local or session storage and no `Accept-Language` decides it; `langOf(pathname)` does. *Why:* privacy rule 4; every address shows the same page to every reader, crawler and shared link; caching stays simple. /privacy/ says so in its "Language" section.
- **Decision 4: no redirect by browser language.** *Why:* search engines advise against it (their crawlers send no language, so they would see one version only); many Quebec readers use an English browser and read French, or the reverse; the switch is one tap in the header at every width. *Revisit:* if the visit log ever shows French-speaking visitors leaving English pages in numbers (it records no language today, by design).
- **Decision 5: one copy file per language, typed.** `src/copy/<page>.en.ts` exports `en` and its type; `<page>.fr.ts` must satisfy it, so a missing French string fails the type check. Figures enter copy as arguments from the engine and `formatter(lang)`, never typed. *Why:* the engine stays the single source of truth for both languages, a data fix reaches both at once, and tests can check French typography. *Rejected:* a translation library or JSON message catalogues (a dependency, untyped keys, figures inside strings).
- **Decision 6: French launched whole.** `scripts/fr-pending.json` listed the English pages without a French twin, and a production build failed while it was not empty, so pages could be translated over several commits on the branch but production got all 36 at once. *Why:* a half-French site would send French readers into English pages, leave hreflang pairs incomplete, and show a Wealthsimple reviewer an unfinished site during the application. The rule stays after the launch: a page in one language fails the build. A French page's publication and change dates are never earlier than the French launch.
- **Decision 7: English pages may not link into French, except the language switch** (and French pages link only to French pages). check-dist enforces both. *Why:* each language's internal links keep readers and crawlers in their language; hreflang does the pairing.
- **Decision 8: `Cache-Control: no-transform` on `/` and `/fr/`.** *Context:* with Bot Fight Mode off, Cloudflare still injected its JavaScript Detections script into the home page, and it set `cf_clearance` on every first visit; a Free zone can't configure that feature, and Cloudflare documents that `no-transform` turns the injection off. *Decision:* the header on the two home pages, the only pages it was injected into. *Trade-off accepted:* Cloudflare Web Analytics is injected the same way, so it no longer runs on the two home pages (every other page keeps it, and the visit log still records the home pages' speed classes). Cloudflare can still set `cf_clearance` if a real challenge runs (managed rules, DDoS protection, Under Attack mode), and /privacy/ says so. The CSP keeps `'unsafe-inline'` in case Cloudflare injects elsewhere. *Revisit:* if Cloudflare starts injecting on other pages, or if the owner prefers the beacon on the home pages to having no cookie.
- **Decision 9: a referral link is recognised by `rel="sponsored"`.** The visit log and the funnel count a click on `a[rel~="sponsored"]` instead of comparing the address with `REFERRAL.href`, and check-dist allows `rel="sponsored"` on the referral link only. *Why:* importing `site.ts` put both languages' referral terms into the script every page loads; without it the visit log's script is 7.5 KB compressed, against 10.5 KB before the session (a060b2e). The gate keeps the guarantee the address comparison gave. `EVENT_SPECS` did not change, so the Worker needed no redeploy.
- **Decision 10: the growth calculator compounds yearly by default.** It opened on monthly compounding of a "yearly return you assume", which overstated growth (6% became about 6.17% a year) and contradicted its own FAQ; the planners' projection guidelines it cites give yearly rates. A deposit made at the start of a year now earns the whole year. Monthly stays a choice.
- **Decision 11: the statute and the form over summary pages, and nothing modelled on figures not yet published** (extends v12 decision 1). NL, NS and NB have low-income tax reductions the engine leaves out; their 2026 parameters are not all published (NL's 2026 threshold; the 2026 NS428 and NB428), so the calculators show a note below each province's cut-off, taken from the 2025 forms (NL $32,000, NS $22,000, NB $50,000), instead of modelling a guess. Two Quebec rules rest on secondary sources until Revenu Québec is read in the owner's Chrome, and TAX-SOURCES says so. The FHSA's October 1 condition is worded from the CRA's own withdrawals page, which the pre-merge review used to catch an error in three places per language. *Revisit:* in January, with the 2026 forms.
- **Decision 12: deliberately not done; left for the search-season phase.** New guides and calculators (the content review's ranked list), calculator results rendered at build time instead of "$0" in the HTML (TS-01), more links to the least-linked guides (after the 2026-12-15 reading), button and wording changes (frozen until the 2026-12-21 reading: the guides' "Make my plan" callout, CRO-04), the footer's layout, a sticky first table column. *Why:* this session's job was a whole, accurate French site and the review's fixes; each of these adds pages or moves the measured buttons, and the next phase is set up to choose among them with Search Console and Cloudflare data (PROGRESS, Next actions 0).

## 2026-12-08 (v12.1): a name on /about/; the disclosure before the button after all
- **Context.** The owner answered the audit's open questions and delegated the rest ("for the rest decide what is best and push everything ... make sure the site is ready for Wealthsimple to evaluate").
- **Decision 1: /about/ names the person who runs the site by first name and role** (the audit's option B, the one recommended to the owner). *Why:* Wealthsimple's referral terms make the referrer a person, its referral arrangement disclosure assumes that person is not a registered securities professional, and it shows every referred client the referrer's name; an anonymous site leaves reviewers and readers to ask. *Limits:* first name only. The surname, the school and the personal address stay out of the site and the repo (CLAUDE.md rule 7). *Revisit:* if the owner prefers anonymity (remove the section and the sentence on /disclosure/; git history keeps the first name) or wants the full name.
- **Decision 2: the disclosure moves before every referral button now** (reverses v12's decision 3). *Why:* the owner's priority is the review, and "before a URL" is the published best practice a compliance reviewer checks first; the v11 app-code line already made 2026-12-08 the boundary for the click readings, so moving on the same day keeps one clean "after" period instead of two. *Shape:* a one-sentence disclosure before the button and the terms after it, because the full terms above the button pushed it off an iPhone's screen after the "Next step" jump. *Cost accepted:* the button sits two lines lower in each block. *Measure:* referral clicks per placement in the 12-15 and 12-21 readings are "after" for both changes; they cannot be told apart.
- **Decision 3: /privacy/ keeps the cookie paragraph until production sets no cookie.** The owner switched Bot Fight Mode off and the dashboard shows it off, but the cookie and Cloudflare's script were still served afterwards. The page describes what the live site does, not what the setting says.
- **Decision 4: `parseMoney` reads "60k" itself,** so no calculator can take it for $60; `parseAmount` is the same in whole dollars.

## 2026-12-08 (v12): the law over the CRA's summary page; room follows the calendar; what the audit did not ship
- **Context.** An audit before the Wealthsimple partner review (PROGRESS v12). The same morning every 2026 schedule had been compared with CRA's "Tax rates and income brackets: 2026" page and found to match.
- **Decision 1: when official sources disagree, the statute and the return form win over a summary page.** Manitoba's 2026 thresholds are 47,000 / 100,000 (Income Tax Act s. 4.1(2)-(3); Budget 2025's freeze; Budget 2026 unchanged; T4127, T4008-MB, TD1MB 2026 and the 2025 MB428 all agree). CRA's rates page shows 47,564 / 101,200, which is the cancelled 1.2% indexation. *Why:* the MB428 applies the Act, and a taxpayer is assessed on the form. *Rule from now on:* a bracket check compares the CRA rates page **and** T4127's Chapter 8 table; a difference between them is settled from the province's Act or the 428 form, and recorded in TAX-SOURCES. *Revisit:* when the 2026 MB428 is published.
- **Decision 2: the plan's room year is the visitor's calendar year, its tax year stays the engine's.** `roomYear(now)` in `src/lib/plan.ts` (the tax year at least, the last published TFSA limit at most) feeds every TFSA and FHSA room figure and sentence in the plan; `buildPlan` without a date stays on the tax year, so unit tests don't change on January 1. *Why:* room arrives on January 1, weeks before Quebec's 2027 tables allow the tax-year update, and the TFSA calculator and FHSA room card already work this way. *Rejected:* waiting for the tax-year update (the plan would promise room "on January 1, 2027" in January). *Revisit:* at the tax-year update, when `CURRENT_YEAR` moves and the two years are the same again.
- **Decision 3: the disclosure stays under the referral button until after December 21.** Ad Standards' influencer guidelines say a disclosure "should be made before a URL", as best practice; Wealthsimple's guidelines ask for "clear and upfront" on all content, which a sentence in the same card as the button meets. Moving 59 buttons now would also blur the click readings of December 15 and 21. *Revisit:* after December 21, or at once if Wealthsimple's reviewers ask for it.
- **Decision 4: say "not a registered dealer or adviser" now, though no rule in force requires it.** The affiliate program requires an opinions-are-my-own statement only once joined; Wealthsimple's referral arrangement disclosure "assumes your Referrer is not a registered securities professional". *Why:* it is true, a reviewer looks for it, and it costs one sentence. The owner's brief states the fact.
- **Left to the owner (not decided here):** who /about/ says runs the site, the switch to a partner link, Bot Fight Mode. /privacy/ names the person in charge by title only, so the first stays open.

## 2026-12-08 (v11): reach before buttons; the code for app sign-ups; an FHSA question in every plan
- **Context.** The owner asked for more visitors and more accounts opened through the referral. A week of data: about 47 visitors, 4 from Google, 1 from Bing, 18 from Instagram or Facebook; Search Console's 8 clicks are on the home page and look like searches for the name; Ahrefs DR 0. v9 and v10 shipped about 12 changes to the buttons against 2 logged visits.
- **Decision 1: traffic first.** No more changes to the buttons or their wording until the visit log is read on 2026-12-21. Work on being found instead: IndexNow now; the TFSA season before December 31 (Next actions 0); Search Console on 2026-12-15. *Why:* at about 47 visitors a week, doubling the click rate is less than one sign-up a week (growth-strategist); being found is the bottleneck. *Revisit:* when the log has 30 or more views of a placement.
- **Decision 2: show the referral code beside the buttons, with the app steps and the 7-day rule.** *Why:* the code is the same referral as the link (CLAUDE.md rule 3 is kept: `REFERRAL_CODE` is read from `REFERRAL.href`), Wealthsimple's terms allow it in the app within 7 days of the first deposit, and phone visitors from Instagram or Facebook are the likeliest to sign up in the app. The bonus terms shown did not change. Not a change to the referral arrangement; if the owner would rather not show the code, remove `<ReferralCode />` from three components and the FAQ item. *Revisit 2027-01-05:* if the owner's credited sign-ups exceed the logged referral clicks, people are using the code: keep it and consider moving it up; if a later "code copied" event is added (needs a Worker redeploy and is a change to what the log collects, so the owner's) and shows 0 after 30 views, leave it as is.
- **Decision 3: every plan whose goal is not a home asks, closed, whether a first home is possible.** *Why:* FHSA room starts only when the first FHSA is opened, and the plan never asked these savers about a home. A closed side question follows the plan's own rule for side questions (`fold`), so the plan's answer stays first. Dated text: 2026's room until December 31, then 2027's. *Revisit 2027-01-05:* with 30 or more plan views for those goals and no click on its link to /fhsa-calculator/, drop it at the tax-year update.
- **Decision 5 (second batch): between January 1 and the tax-year rebuild, the TFSA calculator follows the visitor's clock.** It answers for the new year when that year's limit is published, never past the last published limit and never before the year it was built for. *Why:* the 2027 limit is known, January is when people look up their new room, and the rebuild can come days or weeks later. Only the TFSA calculator does this: the tax calculators need the new year's brackets and payroll figures, which the rebuild brings. *Revisit:* at the January rebuild (the code then falls back to the built year by itself).
- **Decision 6 (second batch): the refund example's tax taken off goes when a visitor types their own pay,** and stays for every other edit. *Why:* $14,000 was taken off the example's $75,000; a refund worked out from it against someone else's pay is not their refund. Adding an RRSP deposit to the example still shows the refund growing.
- **Decision 9 (fourth batch): on January 1 the FHSA room card moves to the new year, the RRSP card does not.** *Why:* FHSA room starts in the year the account is opened and has no 60-day window, so in January the useful answer is the new year's room; FHSA rules don't change by year, so the card can follow the visitor's clock (capped at one year past the site's tax year, as the TFSA calculator is). RRSP deposits made from January 1 to March 1 are deducted against the previous year's limit, which is what people's notice of assessment shows, so the RRSP card stays on the site's tax year until the January tax-year update. *Revisit:* at that update.
- **Decision 10 (fourth batch): 2027 enters the engine only with all 13 provinces and territories.** The CRA's 2027 figures are published; Quebec's are not. A partial year would need every calculator to hide 2027 for Quebec, so the figures wait, copied exactly, in TAX-SOURCES.
- **Decision 7 (third batch): styles go inside each page** (`inlineStylesheets: 'always'`). *Why:* on a first visit from a phone, 4 to 6 small style files held up the first paint; inline, the main content showed 160 ms sooner on average and each page made 6 fewer requests (Lighthouse, local build, before and after). The cost: a second page in the same visit downloads its styles again (about 20 KB compressed) instead of reusing them; most visits are one page. The CSP already allowed inline styles. *Revisit:* if the visit log shows most visits reading three or more pages.
- **Decision 8 (third batch): a guide's `datePublished` is the day its address first appeared in git,** not the day it moved to this code base: 2026-06-29 (06041e1) for the four guides from the first site, 2026-12-01 for the 2026 brackets guide. `dateModified` stays the day its content last changed.
- **Decision 4: no new "TFSA limit 2027" guide.** The TFSA calculator and the limits guide already carry the 2027 figures, and a third page would compete with them against sites rated 60 to 90. *Revisit:* if Search Console shows 2027 TFSA queries reaching our pages by 2027-01-12.

## 2026-12-08 (v10): four decisions on the paths to the next step

**1. The phone results bar leads to the answer unless the next step is about the bar's own figure.**
- **Context:** the brief asked that the tappable phone bar "jump to the next step". On take-home pay and the refund page the bar shows a result (pay, a refund) and the card below is a general "a deposit can lower your tax".
- **Decision:** it says "Next step" and jumps to the card only on the FHSA and RRSP calculators once a saving is shown; everywhere else it says "See the answer" and lands on the worked sum.
- **Why:** the design review found that skipping the worked answer to land on a sales card read as a funnel, which breaks the honest-conversion rule; the card is one short scroll below the answer anyway.
- **Revisit when:** the visit log shows (around 2026-12-21, not a hint) that phone visitors who tap the bar rarely reach the card.

**2. Province pages work an example saving until a contribution is typed.**
- **Context:** the province pages are the best-ranking pages; their card only said "open the account". The answer panel shows no saving until an amount is typed.
- **Decision:** the card's heading becomes "Example: $5,000 into an RRSP would…" ($5,000 at $50,000 of income or more, $2,000 from $20,000, no example below $20,000; never more than a limit the visitor gave), from the engine at the income on screen, with "It needs $5,000 of RRSP room" and what can leave less, and "Try your own amount" before the button. Titles, headings, intro text and the HTML crawlers get are unchanged.
- **Why:** a figure at the visitor's own income explains what the account does; labelling it an example and conditional on room keeps it honest. Tax review hand-checked three provinces.
- **Revisit when:** the January tax-year update (the example follows the engine's year) or if the visit log shows the card is skipped on province pages.

**3. Short links are permanent, so a film's page is fixed once its link is out.**
- **Context:** MapleGrowth asked for `/ig` and `/r/<film>` as permanent redirects carrying four `utm_` tags (2026-12-02, 2026-12-06).
- **Decision:** `vercel.json` redirects, 308. Only a lowercase `v` and three digits is a film; listed films go to their page, other IDs to `/`; nothing else under `/r/` redirects. Vercel adds the trailing slash first, so each link is two permanent hops; the tags arrive intact and `fbclid` is passed through.
- **Why:** browsers cache permanent redirects, so changing an existing film's page later would not reach everyone. MapleGrowth uses a new ID instead (said in the reply, `MapleGrowth/handoffs/from-maplesavings/2026-12-08-short-links.md`). Only our own film ID travels in the URL.
- **Revisit when:** MapleGrowth needs a film's page changed after sharing (switch that rule to temporary), or the hosting move.

**4. The default closing band says which accounts give the deduction.**
- **Context:** the band on province pages and guides asked "Ready to put the deduction to work?" and offered a TFSA, which gives none.
- **Decision:** the body says RRSP and FHSA deposits can come off taxable income and a TFSA's growth is generally not taxed; the "opening is free" sentence goes because the fine print beside the button says it. The title and the button stay, as the v9 decision on the closing band asks.
- **Revisit when:** the visit log answers the v9 open point (which of the card and the band is clicked).

## 2026-12-07 (late): contact@maplesavings.ca forwards to the existing Gmail inbox through Cloudflare Email Routing

- **Context:** the owner asked for contact@maplesavings.ca, receiving only, at $0. The domain had no MX records and the "sends no mail" set: `v=spf1 -all`, DMARC `p=reject` (strict alignment) and an empty wildcard DKIM key.
- **Decision:** Cloudflare Email Routing forwards contact@ to contact.maplesavings@gmail.com (the inbox the site already showed; the owner chose it over the brief's maplesavings@gmail.com). The one SPF record is now Cloudflare's exact value, `v=spf1 include:_spf.mx.cloudflare.net ~all` (owner's choice, 2026-12-07). DMARC and the wildcard DKIM record stay.
- **Why:** a domain may hold only one SPF record, and Cloudflare's onboarding adds its own only when none exists, so the old one had to change. `~all` is the value Cloudflare checks for; DMARC `p=reject` with strict alignment still makes receivers refuse mail that claims to be from @maplesavings.ca, so spoofing protection does not weaken. The wildcard DKIM record does not interfere: Cloudflare's key sits at the specific name `cf2024-1._domainkey`, which takes precedence.
- **Order:** the site change is pushed only after the routing rule exists (the rule needs a verified destination), so the site never shows an address that bounces.
- **Revisit when:** the site needs to send mail as @maplesavings.ca (the SPF record and DMARC then need that sender), or the owner moves to a mailbox provider (Email Routing must be disabled first; it owns the MX records).

## 2026-12-07 (v9): One next step directly under every calculator's answer; the closing band stays
Context: five calculators had the referral link only in the closing band, after the FAQ; three had it under the bracket chart. The visit log has one day of data, so this is judged by review, not by clicks.
Decision: the next step is the first thing after the calculator on all eight, and three guides carry one in the text where they say the account must be open. Each card says what an account does for the result just shown, offers our own calculator first, and keeps the referral sentence beside the button. It reuses the placements `result_panel` and `guide_body`, so the visit log compares it with the closing band without a dictionary change. The TFSA card follows the result's own rule (an adult with room), and the refund card shows only for the current tax year.
Why: a visitor who has their answer shouldn't have to pass a FAQ to find what to do with it; the seller's own calculator (Wealthsimple) does the same. Rejected: the visitor's figure in the five new buttons (they aren't savings calculators: a take-home figure isn't a reason to open an account); a sticky button on phones (reads as an ad, and the peek pill is already there); repeating the block a third time, as growsimple.ca does.
Open point from the design review, not done: with the card above it, the closing band on those pages repeats the same button one FAQ later. Leave both until the visit log shows which is clicked ("buttons seen but not clicked"), then point the weaker one at the plan.
Revisit: around 2026-12-21 with the visit log's placement report.

## 2026-12-07 (v8): The visit log stores a row a page view, reads from daily totals, and tells the owner what to look at

The owner asked (brief of 2026-12-07) for the best analytics the site can have at $0, working alone. What was decided, and why:

- **Storage: one row a visit, one a page view.** v7 wrote a row per event (about 2 writes each, 30 to 60 a page view), which capped a day at about 750 page views on D1's free 100,000 writes. v8 keeps the funnel as bit flags, the summary as columns and the other events as one text column on the page view's row: about 4 writes a page view, about 24,000 page views a day. Alternatives rejected: Analytics Engine (a new product with its own terms and sampled data), sampling visits (loses referral clicks, the thing measured), Durable Objects (not needed).
- **Degrade, never fall over.** From 60% of the day's writes the detail is left out; from 90% only batches with a referral click or a finished calculator are stored. The funnel and referral clicks are the last to go. While saving, nothing from a hosting company's network is stored.
- **Reading: daily totals in one table (`agg`), today counted live.** D1 bills every row a query steps over (measured locally: sorters, `json_each` rows and CTE reads all count), and a dashboard reading raw rows for 90 days would not fit 5 million reads a day at the traffic the write side now allows. A finished Toronto day is counted once by the hourly job; the dashboard sums those rows and counts today at most once a minute, and stops counting today past 80% of the day's reads. Each report keeps its 300 most common keys a day.
- **Daily totals outlive the 13 months.** `agg` holds no visit id, and a year-on-year comparison needs it. A row with a count of 1 still describes one visit's attributes (a path, a source), so /privacy/ says daily totals are kept longer.
- **A day is a Toronto day** in every report; Health's usage is per UTC day because Cloudflare's allowances are.
- **Automated visits are always left out**; v7's "include suspected bots" box is gone. Three reasons are counted under Health (`network`, `instant`, `no_input`), each with its referral clicks, so a rule that catches people shows. The network number from Cloudflare is compared with a list and dropped; only yes or no is stored. Cloudflare, Akamai and Fastly are not on the list (iCloud Private Relay and WARP are people).
- **No positions at all.** v7 kept a rounded click position; v8 does not send or store one (the brief rules out click heatmaps), and the Worker strips it from v1 batches.
- **Script errors carry a type, a bare file name, a line and a column.** The brief said "line only"; the column is kept because the site's scripts are minified to one line, so a line alone finds nothing. Each has a closed format (`name`, `line`, `col` in `checkProp`), never a message, stack or address.
- **Speed as six classes each**, measured by the browser's own observers in the script (no library), first page view of a document only.
- **Findings are code, not prose.** `insights.ts` picks them with fixed rules; every rate has a Wilson 95% range, and under 30 visits it is a "hint", shown grey and sorted last. A funnel's last step (clicking the button) is not called the biggest drop: most people never click, on any site; buttons are compared with each other instead.
- **Sign-ups are a running total the owner types**, because the Wealthsimple app shows a total; the dashboard takes differences.
- **Deploy notes come from the repository's public commit feed**, read hourly by the Worker; merges and docs-only commits are skipped. No token, no webhook, nothing to set up.
- **The dashboard remembers the period in its own local storage** (`ms-dash-range`). The "nothing in localStorage except opt-out flags" rule is about visitors on the site; this is the owner's private page on another address.
- **Hardening after the security review:** a body is never read past 16 KB; `/api/report` needs a header only the dashboard's own script sends (another site's page can't spend the owner's reads); deleting a note can't delete a deploy note; a day older than the visits kept can't be recounted (its totals would be lost).
- **Field warnings are no longer recorded** (this reverses v7's "decided, tell us if you disagree"). The brief rules out "amount ranges of any kind", and a warning that appears past $8,000 is one. The Worker drops `validation_shown` from tabs still running v1. "The calculator asked for more" (`answer_prompt`) stays: it says only that an answer was not possible yet.
- **A clicked element is named by its first class only.** Later classes can be set by a result (`owing`, `text`), which would say what the visitor saw.
- **A script error outside our own files has no position** (`ext`, line 0): an extension's line numbers describe the visitor's browser, not the site.
- **Not done, on purpose:** the script is about 5.6 KB gzipped (5.0 KB as Brotli), not under 5 KB gzipped. v2 is smaller than v1 while adding speed, errors and the input flag; the remaining 0.6 KB would have to come out of a measurement, and the ranked list puts those above size. A flood of invented visits from many addresses can still use up a day's writes: the rate-limit rule is the defence, and the levels above keep the funnel as long as possible.

## 2026-12-07 (v7): The site keeps its own visit log, and Ahrefs goes when the log is live
Context:
- The owner asked for analytics built into the site, to understand how visitors behave and how to get more of them to click the referral link.
- The brief set the limits: no visible change, cookieless, no fingerprinting, no IP storage, never a typed value, nothing with Do Not Track or Global Privacy Control, an opt-out for the owner, and bot filtering.
- Ahrefs Web Analytics (v6.1) counts pages, link clicks and four funnel events. It can't follow one visit through a calculator, a field or a scroll. Its API answers "Insufficient plan" on the free plan.
- Rule 4 forbade sending any identifier.
- The owner's answers on 2026-12-07:
  - a per-tab random id is allowed, and /privacy/ may change with it;
  - no income ranges, even coarse ones;
  - Ahrefs can go ("I don't care if we stop it");
  - the hosting choice was left to us;
  - push directly to `main`.
Decision:
- **First-party, $0:** `src/scripts/track.ts` sends batches to the same origin, `/api/collect`. A Cloudflare Worker on that one route checks them against the dictionary in `src/lib/track.ts` and stores them in D1. The owner reads a dashboard on the Worker's workers.dev address, behind HTTP Basic auth with a password kept as a Cloudflare secret.
- **One identifier:** a random id per tab in session storage (`ms:visit:1`), gone with the tab. Page views get a random id plus their place in the visit. Rule 4 now names this one exception.
- **Only codes and counts:**
  - Every property is a fixed code, an id from our markup, a path, a host name, our own campaign tags, a count, a duration, a percentage or a size class. The Worker drops anything else.
  - Check boxes, radio buttons and drop-down lists aren't recorded at all, and the log decides "started" and "completed" from the fields it does record. A click on a field has no position. `edits` counts committed changes, not keystrokes or slider steps.
  - Field notes and warnings are recorded (which field, note or warning) because the brief asks where visitors get stuck. They can show that an amount was over a limit, so /privacy/ says so.
  - Campaign tags may hold film numbers (`v021-link`) but not a run of 4 or more digits, years aside.
- **Two steps:**
  - Phase 1 (`main`): the code, with `LIVE = false`. It sends nothing, and Ahrefs keeps counting.
  - Phase 2 (branch `analytics-live`): `LIVE = true`, Ahrefs removed from the script, the CSP and the check-dist allowlist, and /privacy/ updated.
  - It merges only after the Worker answers on `maplesavings.ca/api/collect`, so there is no gap and no 404s.
- **Retention** is 400 days, so a year can be compared with the one before. A daily job deletes older rows.
Why:
- Only data the site collects itself can follow one visit from the landing page to the referral click without a third party.
- A same-origin endpoint needs no CSP change and isn't blocked as a third-party tracker. Cloudflare holds the zone already, and its free plan covers the expected volume (README, "Limits and cost").
- The checks sit in one file that the browser and the Worker share, so the browser can't send what the Worker would refuse, and the Worker refuses anything a modified browser sends.
- The dashboard is the Worker's own address with a password, not a page on the site: nothing about it is public or indexed.
Rejected:
- Google Analytics 4 (cookies, a third party);
- PostHog, Plausible or Umami cloud (paid past a trial, or a new account and terms, plus a third party);
- session recording (rule 4);
- income ranges (the owner said no);
- Vercel custom events (Hobby can't read them, v6.1);
- a dashboard page on maplesavings.ca (it would need auth on a static site);
- keeping Ahrefs next to the log (a second script and a second disclosure for data the log already has).
Revisit:
- Anyone sends made-up events to `/api/collect` (a spike from one country and browser): add the rate-limiting rule (README) if it isn't there.
- Traffic passes about 750 page views a day (the free plan's writes).
- A calculator gains a field whose name or note would say something personal.
- MapleGrowth needs an event the dictionary doesn't have.
Supersedes, since `analytics-live` merged on 2026-12-07 (69d0c55), the v6.1 entry "Ahrefs Web Analytics counts link clicks" and the Ahrefs half of the v6.2 entry: the funnel rules in `src/lib/funnel.ts` stay, and the visit log records their events.

## 2026-12-03 (v6.2): Four funnel events, sent with fixed labels only (to the visit log since 2026-12-07, v7)
Context: MapleGrowth's event dictionary v1 asks for `calculator_started`, `calculator_completed`, `plan_viewed` and `referral_clicked`, with the properties `tool` and `placement` (handoff `2026-12-02-analytics-events.md`). Rule 4 still holds: no calculator input ever leaves the device. Each calculator also shows an example answer at load, before the visitor has done anything.
Decision:
- The rules are a small state machine in `src/lib/funnel.ts`, with unit tests. `src/scripts/funnel.ts` feeds it page signals and announces each event as a DOM event (`ms:analytics`). `analytics.ts` forwards those events to `AhrefsAnalytics.sendEvent` only when analytics is on.
- An edit is a trusted `input` or `change` event in a form, so programmatic fills and the example never count.
- Each calculator calls `resultShown(valid)` after rendering. `valid` is false while the answer is only a prompt.
- A completion needs a valid answer that stands 1.5 s with no newer answer. Each redraw restarts the wait and an invalid answer cancels it. An edit alone doesn't: Enter, Tab and tapping elsewhere fire `change` with no new answer, and in the first version that lost the completion.
- `tool` comes from the page path, and `placement` from a `data-placement` attribute on the link. Each is checked against a fixed list; anything else becomes `none` or `other`.
Why: the events can't carry a number a visitor typed, because nothing in them is read from a field or a result. The once-per-page-load rule and the example rule are tested without a browser, then once more in a real browser. Sending through Ahrefs' API keeps the v6.1 scrub in front of every request. Rejected:
- reading the answer to decide whether it is valid (a number would be one step from leaving);
- Ahrefs' class-based events (they can't carry the page's tool code);
- a separate analytics tool (more scripts, and a new privacy disclosure).
Revisit: when MapleGrowth changes the dictionary, or if a new referral link is added (give it a `data-placement`; without one it reports `other`).

## 2026-12-03 (v6.2): Browsers keep /_astro/ files 10 minutes, not a year
Context: after v6.1, Cloudflare stores nothing under /_astro/. Browsers still kept every /_astro/ answer for a year with `immutable`, 404s included, because vercel.json headers apply whatever the status. A browser that got a 404 at a deploy moment kept it until the file's name changed. MapleGrowth asked that a 404 under /_astro/ not be cacheable: no long max-age and no `immutable`.
Decision: `Cache-Control: public, max-age=600` on /_astro/, with `Cloudflare-CDN-Cache-Control: no-store` kept. A test checks for both headers and that `immutable` appears nowhere in vercel.json.
Why: vercel.json can't give a 404 a different header from a file, so the files' lifetime is the 404's lifetime. Ten minutes covers a visit: pages reuse the files. A deploy-moment 404 clears within 10 minutes. The cost is that a return visit after 10 minutes checks each file again; an unchanged file comes back as a short 304 when the server sends an ETag. This reverses the v6.1 entry below, which rejected dropping `immutable`. Rejected:
- `no-cache` or `no-store` on every file (each page would wait for its stylesheet and scripts again);
- Vercel's legacy `routes` with an error phase (it would replace the whole headers and redirects setup);
- a Cloudflare rule by status code (dashboard state outside the repo).
Revisit: if Vercel lets headers depend on the status code (then files can go back to a year), or if a measurement shows return visits are slower.

## 2026-12-03 (v6.1): Cloudflare doesn't store /_astro/ files
Context: vercel.json sends `public, max-age=31536000, immutable` on every /_astro/ response, 404s included. Right after a deploy, a request for a new file can be answered 404 for a moment. Cloudflare kept such a 404, and browsers lost the analytics script until the cache was purged (PROGRESS, v6.1).
Decision: add `Cloudflare-CDN-Cache-Control: no-store` to /_astro/. Only Cloudflare reads it, so Vercel's CDN still caches and browsers keep the year-long cache for real files. A test holds both headers.
Why: a frozen 404 for a stylesheet or a calculator script would break the site for a year at that edge. Cloudflare's extra cache layer saves little in front of Vercel's own CDN. Rejected: dropping the immutable header (every repeat visit would revalidate each file); a Cloudflare cache rule by status code (dashboard state outside the repo).
Revisit: if Vercel offers skew protection on the plan in use, or if asset latency through Cloudflare becomes a measured problem. **Superseded in part by v6.2:** browsers now keep these files 10 minutes, without `immutable`.

## 2026-12-02 (v6.1): Ahrefs Web Analytics counts link clicks, behind a cleaner that every request passes through (Ahrefs removed on 2026-12-07 by v7; the cleaner stays)
Context: nothing after the landing page could be measured (Vercel Hobby can't read custom events). The owner created an Ahrefs Web Analytics project (free, cookieless) and asked for it to be installed. Ahrefs' script (read on 2026-12-02) records every link click with the link's full address and reports form submissions with the page's full address. It has no hook to change either. The home planner's links carry the visitor's income and amounts after "#".
Decision: load it from `src/scripts/analytics.ts` under the same conditions as Vercel's. Give it `data-page-location` (origin + path + our utm tags). Pass every request to analytics.ahrefs.com (XHR, sendBeacon, fetch) through `scrubPayload`, which cuts every address at any depth to origin + path + utm tags and sends nothing it can't parse. Prevent every form submission on the site. Use no class-based events: the automatic link clicks already count the referral link per page.
Why: rule 4 (no calculator input ever leaves the device) must hold whatever links the site builds later, so the guard sits where the data leaves, not in each link. Alternatives rejected: a clean planner link (still fragile for future links); marking links with Ahrefs' internal "tracked" property (undocumented); a proxy endpoint (a server for a static site). Campaign tags are kept because they describe our own links, and the Reels campaign needs them.
Revisit: if Ahrefs changes its script (the scrub fails closed, so the symptom would be missing data, not a leak), or if a free tool with a documented beforeSend hook replaces it.

## 2026-12-02 (v6): A calculator asks at most three questions before its answer; the rest wait in folds that say what they hold
Context: on a 390px phone the FHSA and RRSP answers started 1,444px and 1,578px down, below 9 to 10 controls and a 4-to-6-line intro. The owner asked for calculators a complete beginner finds simple, with the advanced options kept.
Decision: a one-line intro (85 characters or fewer). Visible fields are the questions only the visitor can answer, plus any assumption the answer rests on (the province on the general calculators, the return on the growth calculator). Everything else goes into a `details.reveal.tool-more` fold whose summary lists what was changed inside, or else what it holds (`src/scripts/folds.ts`). A fold opens by itself when a link or the visit set something inside it. The answer is the lead number, one sentence and the three-line sum. The rest is under "How it’s worked out". An "Example" chip marks the page's own figures until the first edit.
Why: design review v6, measured with DOM mocks before any code. Answers now sit at 787 to 1,097px on the savings calculators and 814 to 1,053px on the others (METRICS). No wizard: rejected for the home page in v4. Nothing that changes the answer is ever hidden while closed.
Revisit: when real visitors can be measured (blocked on a free event counter), or if the recap lines prove too long at 320px.

## 2026-12-02 (v6): Province pages ask for income only, and show no saving until there is a contribution
Context: a province page answers "what is my income tax in {province}?". It opened on a $5,000 RRSP contribution, so the first number a visitor saw was a saving they had not asked about.
Decision: income is the only visible field. Contributions start at 0, in "Lower it with an RRSP or FHSA". The saving block is hidden while nothing is contributed. "Tax on your next dollar" and "Share of your income" sit under the tax. The page's own introduction moved into "What’s specific to {name}", so its unique text stays on the page.
Why: one question per page, and no beginner is greeted by $0 (the v5 rule).
Revisit: if Search Console shows the province pages losing positions after the intro move (they rank best today: /bc/ 18.8, /manitoba/ 3.2).

## 2026-12-02 (v6): The RRSP calculator opens on $80,000
Context: at its old $60,000 example, the page's own button said "At your tax rate, a TFSA may serve you better this year". The design review proposed $75,000. The tax review found that $75,000 in Ontario sits on the Health Premium step: it saves $1,633 (about 33¢ per dollar) while the chart shows 29.65%, with no note to explain the gap.
Decision: $80,000. It saves $1,483, "about 30¢", which is the rate the chart shows, and no line is crossed between $74,073 and $79,073 of taxable income. The button heading says "to save about $1,483 in tax", not "to claim", so it doesn't read as cash.
Revisit: at the 2027 tax-year update (brackets and premium thresholds move).

## 2026-12-02 (v6): A deadline is said once, in the button's block
Context: "FHSA: 29 days left to count for 2026" sat in a card right above "Open your FHSA by December 31 to claim $1,811".
Decision: the countdown moves into the button's text ("29 days left to count for 2026, with no 60-day grace period"). The deadline card shows only when the button names a different deadline or none, as in the TFSA branch.
Why: one idea per block; the browser tests still move the clock through every period.

## 2026-12-02 (v6): Evergreen guide URLs; the refund guide doesn't say "calculator"
Decision: `/blog/rrsp-deadline/` and `/blog/rrsp-tax-refund/`, with the year in the title and H1 from the engine, like `/blog/fhsa-deadline/`. The refund guide keeps "calculator" out of its URL, title and H1, because that query belongs to /rrsp-calculator/. The deadline title uses a short month name, so next year's "Feb 29" still fits in 60 characters.
Why: links build up across years with no yearly redirect, and there is one page per intent (SEO brief v6).

## 2026-12-02 (v6): General calculators guess the province; the guess never leaves the browser
Decision: with no saved numbers and no link, the FHSA, RRSP, take-home, refund and capital-gains calculators open on `guessProvince(time zone, language)` (src/lib/profile.ts). Province pages keep their own province. The picker stays visible because the guess is wrong for PEI (Halifax time zone) and for English-speaking Quebec.
Why: a beginner outside Ontario sees their own figures without a step. Nothing is stored or sent. Browser tests pin `America/Toronto`.

## 2026-12-02: The stale checkout was backed up, then moved to main
Context: `../maplesavings.ca` held four uncommitted files (CLAUDE.md, src/lib/plan.ts, src/lib/site.ts, tests/plan.test.ts) from the v3 era.
Decision: all four were byte-identical to blobs in fda4100 on main, so nothing was lost. They were backed up (patch, copies, base commit and a verify log in `../maplesavings-site-audit/notes/backups/stale-checkout-2026-12-02/`) and also stashed. The checkout was switched to `main` and fast-forwarded. `npm run verify` passes there, which matters because the push hook runs it in that folder.

## 2026-12-02 (v5): The home page answers "which account first"; each calculator answers its own query
Context: the home title led with "FHSA & RRSP calculator" wording, the same words as /fhsa-calculator/ and /rrsp-calculator/, so three pages competed for one query. What the home page actually does is choose between three accounts.
Decision: home title "FHSA, RRSP or TFSA? Which to Open First"; the calculators keep "FHSA Calculator…", "RRSP Calculator…", "TFSA Contribution Room Calculator…". The home H1 stays the brand line ("Your first money plan, in plain English"): the title and description carry the intent, and the hero must still fit the first desktop screen (browser test). The calculators' own FAQs keep their short deadline answers, with "Keep going" links to the guides, because a visitor on a calculator should not have to leave to get one line.
Why: one page per intent; the SEO second opinion found the titles and H1s distinct after the change.
Revisit: when Search Console shows which page Google picks for "fhsa calculator", "rrsp calculator" and "fhsa or rrsp" (still blocked on owner access).

## 2026-12-02 (v5): The plan leads with one next step, and the referral button sits under it
Context: on a 390px phone the referral button was 4,118px down the home page, after the route, the growth chart and an "Open the account" card that repeated step 1. Beginners asked "what do I do now?" and the page answered four screens later.
Decision: the route and the account card are one "Your next steps" card, first in the plan (and first in reading and tab order). Step 1 ("Open an FHSA") holds the button, the referral sentence, "The conditions, in full" and the Wealthsimple questions; steps 2 to 4 follow. Cost, room and growth come after it (on desktop, in the right-hand column). The Ontario walk-through and the "Getting started" section were removed: both repeated the plan. When no account can be opened (under 18), the box and the button are hidden and step 1 says when.
Why: one obvious next step, with the disclosure beside the button, not before or after it. The button moved from 4,118px to 1,874px at 390 (METRICS.md).
Revisit: once referral clicks can be counted. Today the site records page views only (Vercel Web Analytics, no custom events), and Wealthsimple's referral screen is the only record of sign-ups, so the effect of this move on conversions is not measured.

## 2026-12-02 (v5): No beginner is greeted by "$0"
Context: four of eight beginner personas saw a giant "$0" headline (TFSA savers, and FHSA savers who pay no tax), which reads as "nothing for you".
Decision: the headline is something the visitor controls. TFSA: "Into your TFSA each year", the amount, then "No tax break today" in the note. FHSA or RRSP with no income tax: "A deduction you can keep for a later year", the amount, and the note says to file anyway with Schedule 15 (FHSA) or 7 (RRSP) so it can be claimed later (tax review, CRA "Tax deductions for FHSA contributions"). The page counts to the same number the view prints (`bigValue`); under 18, the headline is the year room starts. The TFSA card says "None" instead of rows of $0, and a $0 saving is never shown in green. For a flexible saver the RRSP suggestion is a closed fold ("Could an RRSP lower my tax?").
Why: the biggest number on the card should be true and useful to the person reading it.
Revisit: never for the rule; the wording at each tax review.

## 2026-12-02 (v5): Every page date comes from one place, and the sitemap cannot claim a change that did not happen
Decision: `src/lib/updated.ts` holds the day each page's text last changed (guides keep theirs in their JSON). The sitemap's `lastmod`, the WebPage `dateModified` and the visible "Updated" line all read it; the build fails on a missing, invalid or future date, and `check-dist` fails if `lastmod` and `dateModified` disagree. Breadcrumbs (BreadcrumbList) come from the same `crumbs` prop as the visible trail. Article markup is only on guides (about, method and legal pages are plain WebPages); `datePublished` only where the day is known for certain (the two v5 guides).
Why: a `lastmod` that moves on every build teaches crawlers to ignore it.
Revisit: bump a page's date only when its text changes.

## 2026-12-02: Wording tied to a date is a list of versions, each with a first and a last day
Context: the site is rebuilt only when it changes, so "by December 31" would still be on the FHSA page in January, and the calculators would have shown "0 days left".
Decision: a page lists every version of such a line with the days it holds for (`DatedText` in `src/lib/dated.ts`). The build prints today's version, so the page is right without JavaScript on the day it is built; `src/scripts/dated.ts` swaps in the right one on later days, by the visitor's own calendar, and hides a chip or fact that has no version left. The calculators use the same library (`phase`, `countdown`). Three rules the tax review set: every version has an end, including "deposits made now count for 2027" (it stops being true when 2027's own deadline passes); a date the CRA has not published is never shown, only used to stop saying something (`sixtiethDay`, which can only be early); and after the last version a page says nothing about years. A deadline day counts as still ahead for all of that day. The countdown counts the days after today ("29 days left" on December 2, "1 day left" on the 30th).
Why: a real deadline is the only urgency this site allows itself, so a passed one must never be shown as ahead, and an unattended site must go quiet, not wrong.
Revisit: at each tax-year update the lists move a year (they are built from `DEADLINES` and `CURRENT_YEAR`, but the calculators' sentences name 2026 and 2027).

## 2026-12-02: The growth card is a lead sentence and a rule; the figures appear once
The first version of the capped card ran ten to eleven lines on a phone and repeated the legend's three figures in prose. `growthWords()` now returns a lead (what goes in, ending in the figure the legend starts with) and a rule (why, shown only when a limit shaped the figures). The lead still states the cap plainly, as the owner asked. A rule that follows another sentence names its figure ("$40,000 is the FHSA's lifetime limit") instead of "That". Sentences about deposits the plan cannot see are conditional ("anything you've already put in", "may reach the limit sooner"). Held by `tests/room-limits.test.ts`.

## 2026-12-02: A picture of several years counts only what the account has room for
Context: the owner found the plan's growth picture saying "$8,000 a year for 10 years is $80,000 from you" for an FHSA, which takes $40,000 in a lifetime. The figures ignored every room rule; a footnote mentioned the cap.
Decision: `roomRule()` in `src/lib/plan.ts` gives the deposits an account can take year by year, and the simulation stops a year's deposits at that year's room while the balance keeps growing. The first year is the figure the plan's sum shows. After it, only room the rules guarantee is counted: FHSA $8,000 a year plus up to $8,000 carried forward, $40,000 in all; RRSP 18% of the income typed, capped at the 2027 maximum, plus what is left of a limit the saver entered; TFSA the yearly limit, plus the room since 18 once the birth year is given. A TFSA plan with no birth year therefore counts $7,000 for 2026, not whatever was typed, and names the rest ("The other $11,000"). When a limit changes the figures, the sentence above the chart says so. A capped TFSA picture links to the TFSA room calculator instead of the growth calculator, which knows nothing about room.
Why: showing money going into an account that cannot take it invites an over-contribution (1% a month). The plan can vouch for room the rules create; it cannot see room from the saver's past unless told.
Revisit: if beginners with plenty of unused TFSA room find the $7,000 default discouraging (watch whether the birth-year field gets used); when the 2027 tax year is added (the "2027 maximum" and "2027 limit" wording becomes the current year's).

## 2026-12-02: Limits the tax review set for wording about room
Room worked out from a birth year is always stated with its condition ("if you've lived in Canada since 2016 and never put money in a TFSA"). Someone who already has an FHSA is told in the sentence above the chart that earlier deposits count toward the $40,000. A saver who is not 18 yet is never told to open a TFSA now. Overflow "into a TFSA" above $7,000 mentions TFSA room. Calculators that take an RRSP or FHSA figure say what room it assumes. Guide examples stay within the room their own salary creates (18%). These are held by `tests/room-limits.test.ts` and `tests/copy-figures.test.ts`.

## 2026-12-02: The phone menu hangs from the bar; the header carries no filter
Context: on iPhones the menu button turned into an X and nothing appeared. The build kept only `-webkit-backdrop-filter` on the header; Safari honours it, and a backdrop filter makes an element the containing block of its fixed descendants, so the fixed menu was sized against the 72px bar. Chromium ignored the prefixed property and every test passed.
Decision: no `backdrop-filter`, `filter` or `transform` on `.site-header` (the blur was invisible anyway: the bar turns solid as soon as the page scrolls). The menu is `position: absolute; top: 100%` under the sticky bar with a height of the rest of the screen, so it no longer depends on fixed positioning. The browser suite has an `iphone` project that runs the tests tagged `@webkit` in WebKit; add the tag to any test of something Safari lays out itself (menus, sticky and fixed elements, the first screen).
Revisit: never, unless the header stops being sticky.

## 2026-12-02: /privacy/ describes the live site, including what Cloudflare adds
Context: a real-browser visit to production showed a `cf_clearance` cookie (Cloudflare Bot Fight Mode's JavaScript detections, one year) and Cloudflare Web Analytics' beacon, while the page said "We don't use cookies" and named only Vercel's analytics. Neither was new.
Decision: the page names the cookie and both measurement tools and says what each records; the home FAQ no longer says "no cookies". Our own build still sets none (browser test). Whether to keep Bot Fight Mode and Cloudflare Web Analytics is the owner's call, because both are settings on the Cloudflare zone (see PROGRESS, "Blocked on owner"). Our recommendation is to turn Bot Fight Mode off: the site has no forms or logins to protect, the check sets a cookie and inspects the browser (which the project's own privacy rules exclude), it cost about 0.4 s of main-thread time in a mobile lab run, and it can challenge crawlers that robots.txt deliberately allows.
Revisit: when the owner changes either setting, update /privacy/, the home FAQ and the comment at the top of `src/pages/privacy.astro` the same day.

## 2026-12-02: Reading pages carry the date their text last changed
`Article.astro` takes `updated` as `YYYY-MM-DD` (a guide sets it in its JSON), shows it under the headline and gives it to search engines as `dateModified`. It used to be December 1 for every page. Bump it when a page's text changes. Sitemap `lastmod` is still one fixed date; making it truthful is the first search task.

## 2026-12-01: The owner keeps the v3 "Maple Hills" look; v4 is new mechanics inside it
Context: v4 first went to a preview with a new identity ("Waymark": one solid colour field per account, Fraunces and Hanken Grotesk, small radii). The owner looked at the v3 preview (Vercel deployment `dpl_oGTQH7UsD9iXAsBVRkDida7ypr8q`, commit a4688f4) and said that is the design to work from, because they really like it.
Decision: the v3 design system is restored as it was (stylesheet, header, footer, hero frame with hills and sun, CTA band, fonts) and every v4 improvement lives inside it: the sentence planner in the hero card, worked sums on the night panel, pre-filled calculators, the TFSA calculator, the accuracy fixes. The account still sets a colour, but only as an accent (`data-world`).
Why: for the identity, the owner's preference is the evidence that matters. The audit findings v4 answered were about mechanics (the answer hidden behind steps, pages opening on $0, sums that didn't add up), not about the look.
Revisit: only if the owner asks. Ask before changing fonts, palette, the hero landscape or the card and pill shapes. The Waymark build is kept only as the local tag `v4-waymark-look` (e8227d7).

## 2026-12-01: The hero card holds the sentence and the answer; the plan is its own section
With the whole plan inside the hero card, the card ran four screens long and pushed the hills off the first screen. The hills are the most recognisable part of the design the owner asked to keep (that reading is ours; the owner spoke about the design as a whole). The card now ends at the answer (account, yearly figure, split bar) and a "See the full plan" button; cost, room check, route, growth and referral follow in a two-column section below (`<Planner part="card">` and `<Planner part="plan">`, one script). Browser tests hold the first screen at 1440x900 and 390x844.

## 2026-12-01: The home page is one sentence, not a wizard
A five-step wizard hid the answer behind four screens and made every "what if" a trip backwards. The sentence shows all four facts at once, opens on a labelled example so the plan is visible before any typing, and recalculates on every change. The first-time-buyer test stays a separate clause that appears only for the home goal. Province starts from the device's time zone and language, on the device, because Ontario was silently wrong for most of the country. Revisit if beginners in testing miss that the underlined words are editable.

## 2026-12-01: The headline counts only the account the plan leads with
An FHSA plan no longer adds a hypothetical RRSP top-up into its headline saving: the RRSP part is shown separately as conditional on room (`leadSave` in `src/lib/plan.ts`). Room can be entered (FHSA room left, RRSP limit) and then caps the plan; a full FHSA or a nil RRSP limit moves the plan to a TFSA. This answers the Codex audit's first priority.

## 2026-12-01: Every sum on screen is built from its rounded lines
Totals are derived from the rounded figures displayed above them (plan, RRSP/FHSA calculator, pay stub, refund, growth), so nothing is ever off by a dollar. `tests/plan-view.test.ts` checks the plan across 4,992 input combinations.

## 2026-12-01: A visitor's numbers follow them for the visit, in session storage
`src/lib/profile.ts` keeps income, province and plan answers in `sessionStorage` so calculators open pre-filled. Session storage is per tab, never sent, and erased when the tab closes, which is why it was chosen over local storage. /privacy/ describes it, and "Start over" / "Forget it" clear it. Province pages keep their own province.

## 2026-12-01: No animation library
Page-to-page navigation uses cross-document view transitions; everything else is CSS (the hills rising in the hero, bars growing, the route line taking the account's colour). Motion's docs were consulted: its `animateView` wraps the same browser API, so the package was removed. Add it back only for something CSS and view transitions can't do.

## 2026-12-01: Astro static + one tax engine (supersedes v1 D1/D2/D11)
All calculators and guides read `src/lib/tax/`. A data fix propagates everywhere and is covered by vitest. Revisit only if the site needs server features.

## 2026-12-01: Brand kept ("Northern ledger")
Warm paper `#f7f5f0`, forest `#134e36`, maple accent, Fraunces + Manrope. Refine, don't replace: a redesign needs evidence (analytics, user testing), not taste.

## 2026-12-01: FHSA room is a year-by-year ledger, not a lifetime total
Codex found that rebuilding room from total deposits restores room that expired under the $8,000 carry-forward cap, which can invite an over-contribution. `src/lib/fhsa.ts` replays each year, and the UI asks for deposits per year and points to CRA My Account for the exact figure.

## 2026-12-01: RRSP savings are conditional unless the deduction limit is entered
Room comes from the prior year's earned income, so current income can't tell us. The calculators take an optional limit; without one, every RRSP saving is labelled "if you have the room", with a first-job warning. Asking everyone for the limit would hurt beginner completion, and an honest conditional label is the compromise.

## 2026-12-01: Credit ordering follows the provincial 428 forms
Non-refundable credits (including donations and Quebec's 8% tuition credit, passed as `*CreditTax`) → Ontario surtax → dividend tax credit → low-income reductions (ON reduction, LIFT, BC, PEI) → Ontario health premium. Credits can't reduce the health premium.

## 2026-12-01: Referral terms live in one place
`REFERRAL` and `REFERRAL_FINE_PRINT` in `src/lib/site.ts` (new clients only, $100 external deposit within 30 days, chequing payout, 180-day hold). Re-check Wealthsimple's terms monthly and whenever CTAs change. Watch for the Nov 2026 kids & teens "friends and family only, no paid ads" wording reaching the adult terms: that would make public-site promotion non-compliant.

## 2026-12-01: Analytics plan (not live yet)
Cookieless only. Vercel Web Analytics for pageviews (already enabled on the project); Ahrefs Web Analytics (free, 1M events/month, cookieless, readable through the Ahrefs MCP) for custom events once the owner creates the project. Events carry no amounts or inputs; data hashes are stripped before any provider loads. No consent banner is needed for cookieless aggregate analytics, but the privacy page must name the tools.

## 2026-12-01: Hosting risk logged, owner to decide
Vercel Hobby terms restrict use to personal or non-commercial, and a referral site is commercial. The $0 compliant option is Cloudflare Pages/Workers static assets; the alternative is Vercel Pro ($20/month). The migration needs the owner to authorize Cloudflare.

## 2026-12-01: Tax years stay separate
Each year has its own `BRACKETS`/`PARAMS` entry. 2027 values go in only as CRA publishes them. Until then, published 2027 limits (TFSA, RRSP dollar limit, YMPE) are exposed separately and never mixed into 2026 calculations.

## 2026-12-01: CSP allows inline scripts because Cloudflare injects them
Production HTML gets Cloudflare's bot-detection snippet (`__CF$cv$params`, different on every request, so it can't be hashed) and the Cloudflare Web Analytics beacon. Blocking them would weaken bot scoring (a past Cloudflare bot rule blocked Googlebot) and disable Cloudflare analytics. So `script-src` has `'unsafe-inline'` plus `static.cloudflareinsights.com`. Our own build still emits no inline scripts (`assetsInlineLimit: 0`), and the CSP still pins third-party origins, denies framing, `object-src` and `base-uri` hijacking. Revisit if Cloudflare offers nonce support or the zone stops injecting scripts.
