# The MapleSavings visit log

A first-party record of how visitors use the site, built to answer one question: what happens
between someone arriving and them clicking the Wealthsimple referral link, and where they stop.
It is ours end to end: a small script on the site, a Cloudflare Worker that receives and
stores, a Cloudflare D1 database, and a password-protected dashboard. It costs nothing on
Cloudflare's free plan at the site's traffic.

| Part | Where |
| --- | --- |
| What may be recorded (the event dictionary, the privacy checks) | `src/lib/track.ts`, shared by the browser, the Worker and the tests |
| The browser script (loaded by one line in `src/layouts/Base.astro`) | `src/scripts/track.ts` |
| The Worker: receives at `maplesavings.ca/api/collect`, serves the dashboard on workers.dev, deletes old data daily | `analytics/worker/` |
| The database's tables | `analytics/worker/migrations/0001_init.sql` |
| The reports (plain SQL) | `analytics/worker/src/reports.ts` |
| Tests: rules, Worker, real SQL on SQLite | `tests/track.test.ts` |
| Tests: every calculator in a real browser, the privacy sweep, "the page is unchanged" | `e2e/track.spec.ts` |
| Deployment and rollback | `analytics/DEPLOY.md` |

## How it works

```
page ──(events, batched)──▶ navigator.sendBeacon('/api/collect')
                               │  same origin: no CORS, no cookie, no third-party request
                               ▼
               Cloudflare edge: the route maplesavings.ca/api/collect goes to the Worker,
               every other path still goes to Vercel
                               │  checks origin, drops bots, validates every value,
                               │  adds country and region from Cloudflare, never reads the IP
                               ▼
                    D1: sessions, pageviews, events
                               ▲
   https://maplesavings-analytics.<account>.workers.dev  (dashboard, password)
```

The script is about 13.8 KB raw, 5.2 KB with Brotli as Cloudflare serves it, and 5.7 KB gzipped: over
the 5 KB gzip target by 0.7 KB, most of it the privacy and abuse checks added after the review. It is
a module script, so it never blocks the page. It starts only once the page is visible, adds
nothing to the page, and wraps every handler in a try/catch. If it fails, is blocked, or its
endpoint is down, the page is unaffected: `e2e/track.spec.ts` compares a full-page screenshot of
every URL in the sitemap with the script on, blocked and unreachable, and checks layout shift
and console errors.

**A visit** is one browser tab. A random 22-character id is kept in session storage
(`ms:visit:1`, with the visit's start time and page count) and is gone when the tab closes. After
30 minutes without activity the next page starts a new visit, and so does a tab that comes back after
more than 30 minutes in the background. Each page view also gets its own random number (`pv`), so
two tabs opened from one visit never mix their pages. There are no cookies, nothing in local
storage, and no way to link two visits from the same person.

## What is never recorded

- **Nothing typed into a calculator, and nothing worked out from it.** The script never reads a
  field's value. It records *that* a field was edited (by the field's id, e.g. `c-income`), never
  *what* was typed. It never reads text from the page either, because buttons and results show
  the visitor's own figures ("Save about $2,372").
- **Check boxes, radio buttons and drop-down lists.** Using one at all can say something about
  the visitor: the refund calculator's only boxes are "65 or older" and the disability tax credit,
  and the TFSA calculator's "resident since" list says when someone came to Canada. So they are
  never recorded: no event, no click, never the last field or target.
- **Where a slider was clicked, and how many steps it moved.** A click on any field or its label
  has no position, because on a slider the position is the value. `edits` counts a typed field
  once per change the visitor commits (leaving it, pressing Enter), never per key, and a slider once
  each time it takes focus, never per arrow-key step.
- No IP address (the Worker never reads it, and its request logs are switched off), no full user
  agent (only a browser family like `safari` and an OS family like `ios`), no address query
  string or fragment (the calculators keep inputs in the fragment), no fingerprinting.
- Every value is one of: a fixed code from a list, an id from our own markup, a page path, a
  referring site's host name, our own campaign tags, a count, a duration, a percentage, or a
  rounded size. In ids, paths and host names any run of three or more digits that isn't a year is
  masked; a campaign tag with a run of four or more (so `v021-link` stays and `salary 8000` goes)
  is dropped. Both checks run in the browser and again in the Worker, which also drops any event or
  property not in the dictionary.
  `e2e/track.spec.ts` types distinctive figures into every calculator and checks that none of
  them, and none of the figures the results show, appears anywhere in what is sent.

## When nothing is sent

- The browser sends **Do Not Track** or **Global Privacy Control**.
- The visitor (or the owner) has opted out: see below.
- The browser blocks local storage, so an opt-out can't be read.
- The page is not on `maplesavings.ca` (local builds, Vercel previews), or the browser reports
  it is automated (`navigator.webdriver`).
- `LIVE` in `src/lib/track.ts` is `false`.

### The owner's opt-out (do this on every browser and phone you use)

Open **https://maplesavings.ca/?ms_optout=1** once in each browser. That stores
`ms_optout` in the browser's local storage, and from then on that browser sends nothing, on every
page, until you undo it with **https://maplesavings.ca/?ms_optout=0**. The older switch
**?analytics=off** works too, and also stops Vercel Web Analytics; `?analytics=on` undoes that switch
only, never `ms_optout`.
From a browser console, `localStorage.setItem('ms_optout', '1')` does the same.
A private window starts without it, so opt out there again if you use one.

## The events

Each request carries a visit id, the page view's random id (`pv`) and its place in the visit (`n`: 1
for the first page), the page path, the
calculator on it (`tool`, the same codes as the funnel: `plan`, `fhsa`, `rrsp`, `province`, `tfsa`,
`take_home`, `tax_refund`, `capital_gains`, `investment`, `guide` for a guide page, or `none`), and a list of events with their
time since the page opened.

| Event | When | Properties |
| --- | --- | --- |
| `session_start` | first page of a visit | `landing`, `ref_host` (the referring site), `utm_source/medium/campaign/content/term`, `device` (phone/tablet/desktop), `vw` (window width, as the largest of 320, 360, 375, 390, 414, 430, 480, 600, 768, 1024, 1280, 1440 and 1920 it reaches, or 0), `vh` (height, rounded down to 100 px), `lang` |
| `page_view` | every page | `ref` (none/internal/external), `from` (previous page on our site), `ref_host` |
| `page_summary` | when the page is left or hidden, and with any later batch if something changed (the latest wins) | `active_ms` (time visible and in use, pauses after 2 min idle), `scroll_max`, `section` (where the screen was at the end), `last_action`, `last_target`, `last_field`, counts of `fields`, `edits` (changes committed, see above), `answers`, `clicks`, `interactions`, `referrals`, and `started`, `completed`, `result_seen`, `cta_seen` |
| `scroll` | 25, 50, 75, 100 % of the page reached | `pct` |
| `section_seen` | a region stays in view for 1 s (e.g. `calc_form`, `result`, `faq`, `closing_band`; the list is `SECTION_RULES`) | `section` |
| `click` | any click | `target` (e.g. `cta:result_panel`, `#c-income`, `fold:more`, `a:/rrsp-calculator/`, `p.lead`; never a check box, radio button or list), `section`, `kind`, `x` (% of the window's width, in steps of 5), `y` (% of the page's height, in steps of 2; neither for a field or its label), `rage` (3 clicks within 1 s in one spot, counted once), `dead` (on something that does nothing) |
| `outbound_click` | a link to another site | `host`, `path` (or `/other/`), `section` |
| `referral_click` | a Wealthsimple referral link | `placement` (`plan_steps`, `result_panel`, `closing_band`), `section`, `scroll`, `active_ms`, `since_start_ms` (time since the visit began), `page_n`, and whether the visitor had `started`, `completed` and seen the result on this page, and on any page of the visit (`visit_result_seen`) |
| `calculator_viewed` | the calculator stays in view for 1 s | `form` (`calc`, `room`, `plan`) |
| `field_edit` | first edit of each field (typed fields and sliders) | `field` (its id, e.g. `c-income`, or `c-income:slider`), `order` (1st, 2nd... field touched), `form` |
| `calculator_started` | the first edit of a calculator field (never a check box or list) | (none) |
| `answer_prompt` | the calculator asks for more (no answer yet) | (none) |
| `answer_valid` | the calculator shows an answer to the visitor's own numbers | (none) |
| `calculator_completed` | that answer stood for 1.5 s with no newer answer (the funnel's rule in `src/lib/funnel.ts`, timed by the visit log itself) | (none) |
| `plan_viewed` | the home page's plan, as the funnel counts it | (none) |
| `result_seen` | the result stays in view for 1 s, after a completion | `form` |
| `cta_seen` | a referral button stays in view for 1 s | `placement` |
| `validation_shown` | a note or warning under a field appears after an edit | `field`, `kind` (note/warn). It can tell that an amount was over a limit (the FHSA's $8,000 a year, for example), never the amount; /privacy/ says so. |

The calculator's own funnel, in order: **viewed, started, answered, completed, result seen, button
seen, referral click.** Because every calculator shows a worked example before anyone types, "result
shown" means the visitor's own answer, not the example.

### Adding or changing an event

1. Add it to `EVENT_SPECS` in `src/lib/track.ts` (only codes, ids, paths, counts; never text or values).
2. Fire it in `src/scripts/track.ts` with `push(name, props)`.
3. Extend `tests/track.test.ts` and, if it happens in the browser, `e2e/track.spec.ts`.
4. **Redeploy the Worker** (`analytics/DEPLOY.md`) before or with the site change. The Worker
   drops anything that is not in the dictionary it was built with.
5. If it records something new about the visitor, update `/privacy/`.

## Reading the dashboard

Open the workers.dev address (DEPLOY.md), enter any user name and the dashboard password,
pick dates (they are in your computer's time zone) and press Load. Every table has a CSV button.
Days are cut at your computer's offset from UTC on the day you press Load, so a range that spans a
change to or from daylight saving time (early March, early November) puts the hour after midnight
on the far side of the change in the day before. Totals are not affected.

Definitions used throughout:

- **Visit**: one tab, as above. **Bounce**: one page, under 10 s of active time, and no interaction.
- **Suspected bot**: one page, under 1 s active, nothing done. Left out of every report unless
  "include suspected bots" is ticked. Known crawlers and headless browsers never reach the
  database at all.
- **Completed**: the visitor's own answer, as the funnel counts it. **Click rate**: visits (or page
  views) with a referral click, divided by all visits (or page views) in that row.

| Report | Answers |
| --- | --- |
| Totals, Daily | How many visits, page views, completions and referral clicks, per day |
| Sources, Landing pages, Devices, Countries | Where visitors come from, where they land, on what; click rate for each. Sources splits by `utm_content` too, with the visits that completed a calculator, so a Reel's own link (`utm_content=v021-link`) gets its own row |
| Pages | Views, active time, scroll and click rate per page |
| Funnel by calculator | Each step of the funnel with its count, the share of the step before, and the click rate |
| Effort | Per calculator: how many fields, answers and seconds the visitors who start it spend |
| Referral buttons: seen and clicked | Each referral button on each page: how often it was on screen for 1 s, how often clicked, and clicks per sighting |
| Referral context | What clicking visitors had done first: time, scroll, pages, whether they saw a result |
| Clicks, Frustration | The most clicked elements; rage and dead clicks, by element |
| Outbound | Links to other sites people follow |
| Exits, Exit actions | The last page of a visit, where the screen was, and the last thing done |
| Abandon, Fields | The last field touched on calculators left without an answer; how often each field is edited |
| Validation | Which field notes and warnings appear, and how often |
| Sections | How many page views reach each region of a page |

## Limits and cost

Cloudflare's free plan allows 100,000 Worker requests and 100,000 database rows written a day.
A page view costs about 2 to 4 requests and roughly 30 to 60 rows written (each event is one row,
plus its index), and the same again 13 months later, when the daily job deletes it (a deleted row
counts as a write). That covers about 750 page views a day; the site had 5 to 18 visitors a day in
early December 2026. If the site grows past that, the database stops accepting writes for the rest
of the day (the site itself is unaffected): trim the noisiest events (`click` on plain text) or
move to the paid plan, which is the owner's decision. The Worker's route "fails open": past the
request limit, requests to `/api/collect` reach Vercel and get a 404, and the site carries on.

**Made-up data.** Like any analytics, `/api/collect` is public: anyone can send it invented
events from a script. The Worker limits what one request (`EVENT_CAPS`) and one page view (300
events) can store, and only the site's own address collects. It cannot stop someone who invents
many visits, or who keeps resending one page's summary. A Cloudflare rate-limiting rule (the free plan allows one) caps that per IP address:
in the Cloudflare dashboard, Security, WAF, Rate limiting rules, create a rule for "URI Path equals
`/api/collect`", counted per IP, 30 requests per 10 seconds, action Block for 10 seconds. A normal
visitor sends a few requests a minute. A sudden spike from one country and browser in the dashboard
is a reason for doubt, not a success.

**Known gaps.** `plan_viewed` comes from `src/lib/funnel.ts`, which counts it once per page load,
so a page shown again from the browser's back/forward cache, or a tab that starts a new visit after
30 minutes, doesn't send it again. Such a new visit also takes its campaign tags from the address
the tab is still on. A visitor who only ticks boxes or changes lists leaves no trace beyond page
time, scroll and clicks elsewhere, and can count as a bounce. A field that appears only after a
choice still shows the choice when it is used: the FHSA room calculator's yearly deposit fields
(`r-dep-2024`, say) appear once the year the account was opened is picked.

**Retention**: a daily job (07:17 UTC) deletes everything older than 400 days (13 months, so a
year can be compared with the one before).

## For /privacy/

> **Our own visit log.** To learn which pages and calculators help people, and where they get
> stuck, the site keeps its own anonymous record of visits. When a page opens, a small script
> notes things like which page you came from, your device type and screen size, how far you
> scroll, which sections, buttons and calculator fields you use (by name, never what you type), and
> whether you click a Wealthsimple link. It also notes whether a note or warning appears under a
> field, such as an amount above the yearly limit, but never the amount. It never reads the
> numbers you enter or the results you see. A random code in your browser's session storage groups the pages of one visit and is
> deleted when you close the tab. No cookie is set, nothing is kept between visits, and your IP
> address is not stored: Cloudflare, which receives the data for us, gives us only your country
> and province or state. The data stays in our own Cloudflare database, is never shared or sold,
> and is deleted after 13 months. Nothing is sent if your browser sends Do Not Track or Global
> Privacy Control, and you can switch it off on any browser by opening maplesavings.ca/?analytics=off.

## The first questions to ask after two weeks

At about 10 visitors a day, two weeks is roughly 150 visits: enough to see where people stop,
not enough to call small differences. Treat any rate built on fewer than about 30 visits as a
hint, not a finding, and wait for a month before judging a change.

1. **Where does the funnel break?** For each calculator: viewed, started, completed, result seen,
   button seen, clicked. The biggest single drop is the first thing to fix.
2. **Do people who complete a calculator click more than those who don't?** (Funnel, Referral
   context.) If not, the CTA isn't connected to the answer.
3. **Which button earns the clicks?** Referral buttons: seen versus clicked for `plan_steps`,
   `result_panel` and `closing_band`. A button that is rarely seen needs moving, one that is seen
   and ignored needs better words.
4. **Which field do people abandon on?** (Abandon, Fields, Validation.) A field that is often last
   touched, or that often shows a warning, is a fix to the form, not the copy.
5. **Which sources bring visitors who click?** (Sources, with UTMs from the Instagram Reels.)
   Instagram visits on phones versus search visits on desktops.
6. **Do phone visitors reach the result?** (Devices, Sections, Exits.) Compare `result_seen` and
   scroll on phones with desktops.
7. **What do people click that does nothing?** (Frustration.) Dead and rage clicks point at text
   that looks like a button.
8. **Where do visits end?** (Exits, Exit actions.) The last section on screen and the last action
   before leaving.
9. **Do guides send readers to calculators?** (Pages, `page_view.from`.) Which guide pages lead to
   a calculator page in the same visit.
10. **How much do the referral clickers do first?** (Referral context, Effort.) Time on site,
    pages and answers before the click: it shows whether the site has to convince or just inform.
