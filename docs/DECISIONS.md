# DECISIONS

Format: context → decision → why → revisit when. Older v1 decisions: `../maplesavings-site-audit/notes/DECISIONS.md` (archived; D5 light theme and D9 `/fr/` subfolder still hold).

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
