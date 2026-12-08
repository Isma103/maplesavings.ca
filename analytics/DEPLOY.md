# Deploying the visit log

Everything runs on Cloudflare's free plan, in the account that already holds the `maplesavings.ca`
zone. The site (Vercel) deploys by itself on every push to `main`; the Worker does not: it is
deployed from this folder with Wrangler, Cloudflare's CLI, which runs through `npx`, so it is not a
dependency of the site. The Wrangler login is stored in the owner's user profile on this machine,
never in the repo.

Commands run from `analytics/worker/`.

**Never commit:** the dashboard's workers.dev address (its subdomain carries the owner's name),
the password, a backup, an export, or rows from the database. `backups/`, `.dev.vars` and
`.wrangler/` are git-ignored.

## The order, for any change

1. **Back up** before a migration that changes or moves tables, and check the file opens:

   ```bash
   npx wrangler@4 d1 export maplesavings-analytics --remote --output backups/before-<what>-<date>.sql
   ```

2. **Apply new migrations** (a new numbered file in `migrations/`; never edit one already applied):

   ```bash
   npx wrangler@4 d1 migrations apply maplesavings-analytics --remote
   ```

3. **Deploy the Worker.** It must keep accepting what the live site's script sends
   (`ACCEPTED_VERSIONS` in `src/lib/track.ts`): tabs opened before a site deploy keep sending the
   older version.

   ```bash
   npx wrangler@4 deploy
   ```

4. **Push the site** (`git push origin HEAD:main`, after the gates in CLAUDE.md), if it changed.

5. **Check** (below), then make one real visit and delete it.

## Checks after a deploy

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://maplesavings.ca/api/collect                     # 405
curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "Origin: https://maplesavings.ca" \
     -H "Content-Type: text/plain" --data "{}" https://maplesavings.ca/api/collect                # 204
curl -s -o /dev/null -w "%{http_code}\n" https://maplesavings-analytics.<subdomain>.workers.dev/  # 401 (503: no password set)
```

Then open the dashboard in a browser: it should load without an error, the line at the top should
say the log is recording, and Health should show no refused versions and no failed writes.

**One real visit, end to end.** With a visible (not headless) browser, `window.__msTrack = { force: true }`
set by an init script, and wealthsimple.com and Vercel's insights answered locally: open the site
with a test tag (`?utm_source=check`), type a distinctive figure into a calculator, click a referral
button. Then:

```bash
# the visit and its page views (use the sid the browser's session storage shows under ms:visit:1)
npx wrangler@4 d1 execute maplesavings-analytics --remote --command \
  "SELECT sid, landing, utm_source, device, dc FROM visits WHERE utm_source = 'check'"
npx wrangler@4 d1 execute maplesavings-analytics --remote --command \
  "SELECT path, funnel, referrals, detail FROM views WHERE sid = '<sid>'"
```

The typed figure must appear nowhere. The dashboard should count the visit within a minute. Then
delete exactly that visit:

```bash
npx wrangler@4 d1 execute maplesavings-analytics --remote --command \
  "DELETE FROM views WHERE sid = '<sid>'; DELETE FROM visits WHERE sid = '<sid>';"
```

If the visit was on an earlier day than today (Toronto time), that day was already counted into the
daily totals. Count it again: on the dashboard's page, open the browser's console and run

```js
fetch('/api/recount', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ms-dash': '1' }, body: JSON.stringify({ day: 'YYYY-MM-DD' }) }).then((r) => r.status)
```

If nothing arrives, check that Cloudflare's Bot Fight Mode is not challenging `/api/collect`
(Security, Events, in the Cloudflare dashboard).

## Running it locally

```bash
# .dev.vars (git-ignored) holds a local-only DASHBOARD_PASSWORD of 12 characters or more
npx wrangler@4 d1 migrations apply maplesavings-analytics --local --persist-to .wrangler/dev
npx wrangler@4 dev --port 8850 --host localhost:8850 --var ALLOWED_ORIGIN:http://localhost:8850 \
  --test-scheduled --persist-to .wrangler/dev
```

`--host` and `ALLOWED_ORIGIN` make the local Worker treat `localhost:8850` as the site, so it
accepts batches posted there; `--test-scheduled` lets `curl "http://localhost:8850/__scheduled?cron=17+*+*+*+*"`
run the hourly job. Ports 8787 to 8831 are often taken on this machine.

## Later changes

- **The event dictionary changed** (`EVENT_SPECS` in `src/lib/track.ts`): deploy the Worker before
  pushing the site. The Worker drops anything it does not know. If the wire format changed, raise
  `SCHEMA_VERSION` and keep the old one in `ACCEPTED_VERSIONS`.
- **A new table or column:** add a numbered file to `migrations/`, extend `tests/track.test.ts` (it
  runs every migration on SQLite), back up, apply, then deploy the Worker that needs it.
- **A new report:** add it to `COUNT_SQL`, `SHAPES` and `tables()` in `src/reports.ts` and a table
  in `src/dashboard.ts`, then deploy. Finished days were counted without it: recount the days you
  need (`/api/recount`, one day a call). `tests/track.test.ts` checks that a day reads the same
  live and from the daily totals.
- **The dashboard changed:** look at it in a real browser at phone and laptop widths before
  deploying. Its script is a string, so the typecheck does not see it; `tests/track.test.ts` only
  checks that it parses.
- **Change the password** (the owner's; a session never sets, reads or resets it):
  `npx wrangler@4 secret put DASHBOARD_PASSWORD`.

## Rolling back

- **The Worker:** `npx wrangler@4 rollback` (the previous version; `npx wrangler@4 deployments list`
  shows them). A Worker from before a migration needs that migration's tables to still exist, which
  is why a migration that drops tables goes in only after the new Worker has proved itself.
- **The site:** `git revert <sha>` and push.
- **The database:** `npx wrangler@4 d1 execute maplesavings-analytics --remote --file backups/<file>.sql`
  into emptied tables, or D1's Time Travel (`npx wrangler@4 d1 time-travel restore`).

## Usage

The dashboard's Health section shows today's requests, rows written, rows read and database size
against the free plan's limits (100,000 requests, 100,000 rows written, 5 million rows read a day;
5 GB), and what the Worker left out to stay inside them. The Cloudflare dashboard has the same
under Workers & Pages, `maplesavings-analytics`, and Storage & Databases, D1.

## Switching it off

- **Stop collecting** (one push, takes effect in about a minute): `LIVE = false` in `src/lib/track.ts`.
  Nothing is sent from then on. Also say so on `/privacy/`.
- **Remove the Worker and its route:** `npx wrangler@4 delete`. Requests to `/api/collect` then reach
  Vercel and get a 404, which the script ignores.
- **Delete all the data:** `npx wrangler@4 d1 delete maplesavings-analytics`. This cannot be undone.

## History

- 2026-12-07, first deployment: database created, `0001_init.sql`, Worker deployed, route added,
  `LIVE = true` (69d0c55). The owner set the dashboard password.
- 2026-12-07, later: deploy notes were never written, because Workers throw on `redirect: "error"`;
  the feed is now read with `manual`. Found by checking the hourly job on production.
- 2026-12-07, version 8: `0002_lean.sql` (visits, views, agg, health, notes, signups), then the
  Worker, then `0003_drop_v7.sql` once it had proved itself. See `docs/PROGRESS.md`.
