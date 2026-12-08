# Deploying the visit log

Everything runs on Cloudflare's free plan, in the account that already holds the `maplesavings.ca`
zone. The site (Vercel) needs nothing new: the browser script ships with every push to `main`,
and does nothing until `LIVE` is `true` in `src/lib/track.ts`.

Commands run from `analytics/worker/`. Wrangler, Cloudflare's CLI, runs through `npx`, so it is not
a dependency of the site.

## First deployment

1. **Sign in** *(done on 2026-12-07)* (opens the browser; the login is stored in your user profile, never in the repo):

   ```bash
   npx wrangler@4 login
   npx wrangler@4 whoami      # shows the account and its id
   ```

2. **Create the database** and put its id in `wrangler.toml` (`database_id`). The id is not a
   secret: it is useless without a login to the account. *Done on 2026-12-07:*
   `maplesavings-analytics` exists (eastern North America) and its id is in `wrangler.toml`.

   ```bash
   npx wrangler@4 d1 create maplesavings-analytics
   ```

3. **Create the tables.** *Done on 2026-12-07* with `migrations/0001_init.sql` as it is now, and
   recorded in the database's `d1_migrations` table, so this reports nothing to apply:

   ```bash
   npx wrangler@4 d1 migrations apply maplesavings-analytics --remote
   ```

4. **Set the dashboard password** (12 characters or more; keep it in your password manager). It is
   stored by Cloudflare, encrypted, and never in the repo. Until it is set the dashboard answers 503.

   ```bash
   npx wrangler@4 secret put DASHBOARD_PASSWORD
   ```

5. **Deploy.** *Done on 2026-12-07 (version `3fc07416`).* This publishes the Worker on its workers.dev address and adds the route
   `maplesavings.ca/api/collect` to the zone. Only that one path changes hands; every other request
   still goes to Vercel.

   ```bash
   npx wrangler@4 deploy
   ```

6. **Check it** *(done on 2026-12-07, except the dashboard, which waits on step 4)* (each should give the status shown):

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" https://maplesavings.ca/api/collect                     # 405
   curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "Origin: https://maplesavings.ca" \
        -H "Content-Type: text/plain" --data "{}" https://maplesavings.ca/api/collect                # 204
   curl -s -o /dev/null -w "%{http_code}\n" https://maplesavings-analytics.<subdomain>.workers.dev/  # 401
   ```

   Then open the workers.dev address in a browser, give any user name and the password, and press
   Load: every table should say "No data in this range."

7. **Switch it on:** *done on 2026-12-07 (69d0c55), and the test visit deleted.* set `LIVE = true` in `src/lib/track.ts`, update `/privacy/` (the paragraph is in
   `analytics/README.md`), and push to `main`. A minute after Vercel's deploy, open the site in a
   normal browser window (without the opt-out), use a calculator, close the tab, and check:

   ```bash
   npx wrangler@4 d1 execute maplesavings-analytics --remote \
     --command "SELECT name, COUNT(*) FROM events GROUP BY name"
   ```

   Then opt your own browsers out (`analytics/README.md`) and delete that test visit:

   ```bash
   npx wrangler@4 d1 execute maplesavings-analytics --remote --command \
     "DELETE FROM events; DELETE FROM pageviews; DELETE FROM sessions;"
   ```

   If nothing arrives, check that Cloudflare's Bot Fight Mode is not challenging `/api/collect`
   (Security, Events, in the dashboard).

8. **Limit what one address can send** (recommended, free, in the Cloudflare dashboard): the
   rate-limiting rule in `analytics/README.md`, "Limits and cost".

## Later changes

- **The event dictionary changed** (`EVENT_SPECS` in `src/lib/track.ts`): run `npx wrangler@4 deploy`
  before, or right after, pushing the site. The Worker drops anything it does not know.
- **A new table or column:** add a numbered file to `migrations/`, extend `tests/track.test.ts` (it
  runs every migration on SQLite), then `npx wrangler@4 d1 migrations apply maplesavings-analytics --remote`
  before deploying the Worker that needs it.
- **A new report:** add its SQL to `src/reports.ts` and a table in `src/dashboard.ts`, then deploy.
  `tests/track.test.ts` runs every report against seeded data.
- **Change the password:** `npx wrangler@4 secret put DASHBOARD_PASSWORD` again.

## Usage

Cloudflare dashboard: Workers & Pages, `maplesavings-analytics` (requests, CPU, errors), and Storage
& Databases, D1 (rows read and written, size). Free plan: 100,000 requests and 100,000 rows written
a day, 5 GB stored. `analytics/README.md`, "Limits and cost", has what a page view costs.

## Switching it off

- **Stop collecting** (one push, takes effect in about a minute): `LIVE = false` in `src/lib/track.ts`.
  Nothing is sent from then on. Also say so on `/privacy/`.
- **Remove the Worker and its route:** `npx wrangler@4 delete`. Requests to `/api/collect` then reach
  Vercel and get a 404, which the script ignores.
- **Delete all the data:** `npx wrangler@4 d1 delete maplesavings-analytics`. This cannot be undone.
