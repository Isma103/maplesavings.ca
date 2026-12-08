# The MapleSavings visit log

A first-party record of how visitors use the site, built to answer one question: what happens
between someone arriving and them clicking the Wealthsimple referral link, and where they stop.
It is ours end to end: a small script on the site, a Cloudflare Worker that receives and
stores, a Cloudflare D1 database, and a password-protected dashboard that says what to look at.
It costs nothing on Cloudflare's free plan.

| Part | Where |
| --- | --- |
| What may be recorded (the event dictionary, the privacy checks) | `src/lib/track.ts`, shared by the browser, the Worker and the tests |
| The browser script (loaded by one line in `src/layouts/Base.astro`) | `src/scripts/track.ts` |
| The Worker: receives at `maplesavings.ca/api/collect`, serves the dashboard on workers.dev, counts finished days and deletes old data on a schedule | `analytics/worker/` |
| The database's tables | `analytics/worker/migrations/` (numbered; never edit one that has been applied) |
| Storing a batch | `analytics/worker/src/collect.ts` |
| The reports (plain SQL) and the daily totals | `analytics/worker/src/reports.ts` |
| "What to look at" (the findings, with their ranges) | `analytics/worker/src/insights.ts` |
| Health counters and the free plan's limits | `analytics/worker/src/health.ts` |
| Notes, deploy notes, sign-up totals | `analytics/worker/src/admin.ts` |
| The dashboard page and its script | `analytics/worker/src/dashboard.ts` |
| Tests: rules, Worker, real SQL on SQLite, rows written per page view | `tests/track.test.ts` |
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
        D1: visits (one row a visit), views (one row a page view), health (counters per hour)
                               │  every hour: a finished day is counted once into `agg`
                               ▼
   the dashboard on workers.dev (password): daily totals + today counted live
```

The script is about 5.6 KB gzipped (5.0 KB with Brotli, as it is served). The aim of 5 KB was not
reached without dropping a measurement; version 2 is smaller than version 1 while measuring more
(DECISIONS.md, 2026-12-07). It is a module script, so it never blocks the page. It adds nothing to
the page, and wraps every handler in a try/catch. If it fails, is blocked, or its endpoint is
down, the page is unaffected: `e2e/track.spec.ts` compares a full-page screenshot of every URL in
the sitemap with the script on, blocked and unreachable, and checks layout shift and console errors.

**A visit** is one browser tab. A random 22-character id is kept in session storage
(`ms:visit:1`, with the visit's start time and page count) and is gone when the tab closes. After
30 minutes without activity the next page starts a new visit, and so does a tab that comes back after
more than 30 minutes in the background. Each page view also gets its own random number (`pv`), so
two tabs opened from one visit never mix their pages. There are no cookies, nothing in local
storage except the opt-out flags, and no way to link two visits from the same person.

**A day** is a day in Toronto (`src/tz.ts`), in every report. The Health section's usage figures
are the exception: Cloudflare counts its free allowances per UTC day, so those are UTC days.

## What is never recorded

- **Nothing typed into a calculator, and nothing worked out from it.** The script never reads a
  field's value. It records *that* a field was edited (by the field's id, e.g. `c-income`), never
  *what* was typed. It never reads text from the page either, because buttons and results show
  the visitor's own figures ("Save about $2,372").
- **Check boxes, radio buttons and drop-down lists.** Using one at all can say something about
  the visitor: the refund calculator's only boxes are "65 or older" and the disability tax credit,
  and the TFSA calculator's "resident since" list says when someone came to Canada. So they are
  never recorded: no event, no click, never the last field or target.
- **Where anything was clicked, and how many steps a slider moved.** No click carries a position
  (version 1 sent a rounded one; the Worker now strips it). `edits` counts a typed field once per
  change the visitor commits (leaving it, pressing Enter), never per key, and a slider once each
  time it takes focus, never per arrow-key step.
- **Notes and warnings under a field.** Each appears past a threshold (the FHSA field's at $8,000 a
  year, for example), so recording that one appeared would record which side of the threshold the
  amount was on. Version 1 sent `validation_shown`; version 2 does not, and the Worker drops it.
- **A class a result sets.** A click on plain text is named by its tag and its first class only:
  later classes can be set by a result (`owing` on the refund page).
- **The words of an error.** A script error is recorded as its type (`TypeError`), the file
  (`planner`, without folder, hash or extension), the line and the column. Never the message or
  the stack, which can quote what someone typed.
- **How fast, exactly.** Loading speed, response to taps and layout shift are kept as one of six
  classes each (`LCP_BUCKETS`, `INP_BUCKETS`, `CLS_BUCKETS`), not as measurements.
- No IP address (the Worker never reads it, and its request logs are switched off), no full user
  agent (only a browser family like `safari` and an OS family like `ios`), no address query
  string or fragment (the calculators keep inputs in the fragment), no fingerprinting.
- **The network.** Cloudflare tells the Worker the number of the network a request comes from. The
  Worker compares it once with a short list of hosting companies (`DC_ASNS` in `collect.ts`), keeps
  a yes or no (`visits.dc`), and discards the number.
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

Each request carries the dictionary's version (`v`: 2 now; the Worker still takes 1, from tabs
opened before a deploy), a visit id, the page view's random id (`pv`) and its place in the visit
(`n`: 1 for the first page), the page path, the calculator on it (`tool`, the same codes as the
funnel: `plan`, `fhsa`, `rrsp`, `province`, `tfsa`, `take_home`, `tax_refund`, `capital_gains`,
`investment`, `guide` for a guide page, or `none`), and a list of events with their time since the
page opened.

| Event | When | Properties |
| --- | --- | --- |
| `session_start` | first page of a visit | `landing`, `ref_host` (the referring site), `utm_source/medium/campaign/content/term`, `device` (phone/tablet/desktop), `vw` (window width, as the largest of 320, 360, 375, 390, 414, 430, 480, 600, 768, 1024, 1280, 1440 and 1920 it reaches, or 0), `vh` (height, rounded down to 100 px), `lang` |
| `page_view` | every page | `ref` (none/internal/external), `from` (previous page on our site), `ref_host` |
| `page_summary` | when the page is left or hidden, and with any later batch if something changed (the latest wins) | `active_ms` (time visible and in use, pauses after 2 min idle), `scroll_max` (in steps of 1%), `section` (where the screen was at the end), `last_action`, `last_target`, `last_field`, counts of `fields`, `edits`, `answers`, `clicks`, `interactions`, `referrals`, `errors`; `started`, `completed`, `result_seen`, `cta_seen`; `input` (a pointer, key or touch was used at all); `lcp`, `inp`, `cls` (speed classes, first page view of a document only) |
| `section_seen` | a region stays in view for 1 s (e.g. `calc_form`, `result`, `faq`, `closing_band`; the list is `SECTION_RULES`) | `section` |
| `click` | any click | `target` (e.g. `cta:result_panel`, `#c-income`, `fold:more`, `a:/rrsp-calculator/`, `p.lead`; never a check box, radio button or list), `section`, `kind`, `rage` (3 clicks within 1 s in one spot, counted once), `dead` (on something that does nothing) |
| `outbound_click` | a link to another site | `host`, `path` (or `/other/`), `section` |
| `referral_click` | a Wealthsimple referral link | `placement` (`plan_steps`, `result_panel`, `closing_band`, ...), `section`, `scroll`, `active_ms`, `since_start_ms` (time since the visit began), `page_n`, and whether the visitor had `started`, `completed` and seen the result on this page, and on any page of the visit (`visit_result_seen`) |
| `calculator_viewed` | the calculator stays in view for 1 s | `form` (`calc`, `room`, `plan`) |
| `field_edit` | first edit of each field (typed fields and sliders) | `field` (its id, e.g. `c-income`, or `c-income:slider`), `order` (1st, 2nd... field touched), `form` |
| `calculator_started` | the first edit of a calculator field (never a check box or list) | (none) |
| `answer_prompt` | the calculator asks for more (no answer yet) | (none) |
| `answer_valid` | the calculator shows an answer to the visitor's own numbers | (none) |
| `calculator_completed` | that answer stood for 1.5 s with no newer answer (the funnel's rule in `src/lib/funnel.ts`, timed by the visit log itself) | (none) |
| `plan_viewed` | the home page's plan half in view, once the visitor has an answer or pressed "See the full plan"; once per page view (so a page shown again counts again) | (none) |
| `result_seen` | the result stays in view for 1 s, after a completion | `form` |
| `cta_seen` | a referral button stays in view for 1 s | `placement` |
| `js_error` | a script fails or does not load (5 a page view at most) | `kind` (`TypeError`... , `promise`, `load`, `other`), `file` (a bare name, `inline`, `ext` or `other`), `line`, `col` |

Version 1 also sent `scroll` (25/50/75/100%): the Worker accepts and ignores it, since
`scroll_max` in the summary says the same.

The calculator's own funnel, in order: **viewed, started, answered, completed, result seen, button
seen, referral click.** Because every calculator shows a worked example before anyone types, "result
shown" means the visitor's own answer, not the example.

### Adding or changing an event

1. Add it to `EVENT_SPECS` in `src/lib/track.ts` (only codes, ids, paths, counts; never text or values).
   A new kind of value gets its own closed type in `checkProp`.
2. Fire it in `src/scripts/track.ts` with `push(name, props)`. Measure the built script afterwards.
3. Decide how it is stored (`collect.ts`: a funnel flag, a summary column, or an entry in
   `views.detail`) and counted (`COUNT_SQL` in `reports.ts`).
4. Extend `tests/track.test.ts` and, if it happens in the browser, `e2e/track.spec.ts`.
5. **Redeploy the Worker** (`analytics/DEPLOY.md`) before the site change. The Worker
   drops anything that is not in the dictionary it was built with.
6. If it records something new about the visitor, update `/privacy/`.

## How it is stored, and what it costs

| Table | Holds | Kept |
| --- | --- | --- |
| `visits` | one row a visit: when, landing page, source, device, country, `dc` | 400 days |
| `views` | one row a page view: funnel steps as bit flags, the latest summary, and the other events as one text column (`detail`, capped at about 300 entries) | 400 days |
| `agg` | the daily totals every report is read from: `(day, report, key)` with up to 18 counts; no visit id | not deleted |
| `health` | counters per hour: messages, stored, refused by reason, versions, rows read and written | 400 days |
| `notes`, `signups` | the owner's notes, deploy notes, and sign-up totals typed in | not deleted |

**Writing.** A page view costs about **4 rows written** however many events it has (measured:
20 visits, 40 page views and 820 events wrote 162 rows; version 7 wrote about 2 rows per event, 30
to 60 a page view). `tests/track.test.ts` holds this to 5 at most. Cloudflare's free plan allows
100,000 rows written a day, so the ceiling moved from about 750 page views a day to about
**24,000**. Before the ceiling the Worker saves writes by itself (`levelFor` in `health.ts`):

- from 60% of the day's writes (about 14,800 page views): visits, the funnel steps and referral
  clicks are still stored; the click-by-click detail is left out, and nothing at all is stored
  from hosting companies' networks;
- from 90%: only batches with a referral click or a finished calculator are stored.

The Health section shows which level is on, and how much was left out. The allowances reset at
midnight UTC.

**Reading.** Cloudflare allows 5 million rows read a day and counts every row a query steps over.
So a finished day (one that ended two hours ago or more, Toronto time) is counted once, by the
hourly job, into `agg`; the dashboard adds those rows up for the period and counts only today (and
any day the job has not reached yet) from the visits themselves, at most once a minute. On 60 days
of test data with 1,218 visits, loading 28 days read about 41,000 rows and 90 days about 31,000;
counting a day reads about 170 rows per visit. If today's reads pass 80% of the allowance the
dashboard stops counting today live and says so.

`agg` keeps the 300 most common keys of each report for each day; a day with more distinct
sources or click targets than that loses its rarest ones from the long-term totals.

**Counting a day again.** If a past day's visits change after it was counted (a test visit
deleted by hand), POST `{"day":"YYYY-MM-DD"}` to `/api/recount` from the dashboard's own page
(DEPLOY.md has the line to paste). Days whose visits have been deleted by retention cannot be
recounted: their totals in `agg` are all that is left.

**Automated visits** are left out of every report and counted under Health with the reason:

- `network`: the request came from a hosting company's network (`visits.dc`);
- `instant`: one page, under a second of activity, nothing done;
- `no_input`: one page on a desktop, nothing done, and no pointer, key or touch at all (version 2
  of the script only).

Known crawlers and headless browsers (by user agent) never reach the database. If a row under
"Visits left out as automated" ever shows referral clicks, the rule is catching people: fix it.

**Made-up data.** Like any analytics, `/api/collect` is public: anyone can send it invented
events from a script. The Worker limits what one request (`EVENT_CAPS`, 16 KB) and one page view
(300 events) can store, and only the site's own address collects. It cannot stop someone who invents
many visits; enough of them use up the day's writes, and real visits then go unrecorded until
midnight UTC. A Cloudflare rate-limiting rule (the free plan allows one) caps that per IP address:
in the Cloudflare dashboard, Security, WAF, Rate limiting rules, create a rule for "URI Path equals
`/api/collect`", counted per IP, 30 requests per 10 seconds, action Block for 10 seconds. A normal
visitor sends a few requests a minute. A sudden spike from one country and browser in the dashboard
is a reason for doubt, not a success.

**Known gaps.** A visitor who only ticks boxes or changes lists leaves no trace beyond page
time, scroll and clicks elsewhere, and can count as a bounce. A field that appears only after a
choice still shows the choice when it is used: the FHSA room calculator's yearly deposit fields
(`r-dep-2024`, say) appear once the year the account was opened is picked. Sign-ups happen at
Wealthsimple and are never seen: the owner types the running total into the dashboard.

**Retention**: a daily job (07:17 UTC) deletes visits, page views and health counters older than
400 days (13 months, so a year can be compared with the one before). The daily totals in `agg`
stay: they hold no visit id. /privacy/ says so.

## Reading the dashboard

Open the workers.dev address (the owner has it; it is never written in this repository), enter any
user name and the dashboard password. It opens on the last 28 days; 7, 28, 90 or your own dates,
and the choice is remembered on that device (in the dashboard's own local storage, not the site's).

1. **What to look at**: four numbers, then findings worked out by `insights.ts`, most pressing
   first. Every rate shows its 95% range (Wilson) and what it was in the period before. A rate that
   rests on fewer than 30 visits is grey and marked "hint".
2. **Trend**: a bar a day, the period before as a dashed line, a marker for each change to the
   site (read from GitHub every hour) and each note you add.
3. **Sign-ups**: type the running total from the Wealthsimple app; the dashboard works out
   referral clicks per sign-up.
4. **Calculators, Sources, Buttons**: the funnel per calculator, where visits come from, each
   referral button seen against clicked.
5. Folded until opened: **Paths, Fields, Pages, Devices, Speed and errors, Health**.

Every table has a CSV button (the CSV keeps the raw codes). "Help" explains each word.

Definitions used throughout:

- **Visit**: one tab, as above. **Left within seconds** (bounce): one page, under 10 s of active
  time, and no interaction.
- **Completed / got an answer**: the visitor's own answer, as the funnel counts it. **Click rate**:
  visits (or page views) with a referral click, divided by all visits (or page views) in that row.
- **Health status**: "recording", "quiet for a day" (no message stored for 24 hours), "silent" (48).

## For /privacy/

The live text is `src/pages/privacy.astro`, "Our own visit log". It must say: what is noted (pages,
source, device, time, scroll, parts seen, buttons and fields by name, whether the page was touched at all, speed classes,
script errors by type and place), what never is (anything typed or shown, check boxes and lists,
the IP address, an error's message), the session-storage code, no cookies, the hosting-network yes
or no, 13 months for visit records and longer for daily totals, Do Not Track and Global Privacy
Control, and the opt-out.

## The questions to ask

"What to look at" answers most of these by itself; the sections hold the numbers behind it. Treat
any rate built on fewer than about 30 visits as a hint, and wait a month before judging a change.

1. **Where does the funnel break?** (Calculators.) The biggest loss after someone starts typing.
2. **Do people who complete a calculator click more than those who don't?** (Buttons, "What had
   happened before the click".)
3. **Which button earns the clicks?** (Buttons.) One that is rarely seen needs moving; one that is
   seen and ignored needs better words.
4. **Which field do people abandon on?** (Fields.) A fix to the form, not the copy.
5. **Which sources bring visitors who click?** (Sources, with a `utm_content` per Reel.)
6. **Do phone visitors reach the result?** (Calculators: phone against desktop; Devices.)
7. **What do people click that does nothing?** (Fields: clicks that did nothing.)
8. **Where do visits end, and do guides send readers to calculators?** (Pages, Paths.)
9. **Is anything slow or broken on real devices?** (Speed and errors.)
10. **How many referral clicks make one sign-up?** (Sign-ups.)
