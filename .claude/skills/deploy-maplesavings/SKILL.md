---
name: deploy-maplesavings
description: Ship validated MapleSavings changes to production and prove they are live. Use when committing and pushing to main, deploying, or verifying production after a push; includes the rollback procedure if production breaks.
---

# Deploy and verify MapleSavings

Production = push to `main` → Vercel builds with `npm run verify` (typecheck, tax tests, build, dist checks) → live at https://maplesavings.ca in about 1–2 minutes (Cloudflare in front, HTML not cached). If the Vercel build fails, production keeps serving the last good deploy.

## Before pushing
1. `git status` / `git diff --stat`: only intended files. Never commit `.env*`, `.scratch/`, `dist/`, analytics exports, screenshots of private dashboards, or personal data.
2. `npm run verify` must pass. For UI or calculator changes also `npm run e2e` (install once: `npx playwright install chromium webkit`). A change to copy changes both languages in the same commit (`docs/FRENCH.md`).
3. Required reviews done (see `CLAUDE.md` → How to work).
4. Commit with an imperative message that says why. End with the co-author trailer used by this repo.

## Push
- `git push origin main`. The PreToolUse hook re-runs `npm run verify` and blocks the push on failure. Never force-push.
- Large redesigns: push a branch first (`git push -u origin <branch>`), have the owner's Chrome session check the Vercel preview (previews sit behind Vercel login), then fast-forward `main`.

## Prove it is live (wait ~90 s, then)
```bash
for p in / /rrsp-calculator/ /fhsa-calculator/ /tfsa-calculator/ /take-home-pay/ /tax-refund/ /ontario/ /blog/ /fr/ /fr/calculateur-reer/ /fr/calculateur-celiapp/ /fr/quebec/ /sitemap.xml /robots.txt; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "https://maplesavings.ca$p"; done
for p in / /fr/; do curl -s "https://maplesavings.ca$p" | grep -o 'wealthsimple.com/invite/[A-Za-z0-9]*' | sort | uniq -c; done
```
- The sitemap lists 72 URLs (36 English, 36 French) as of 2026-12-09; for a full check, curl every `<loc>` in it.
- Confirm the specific change is present, in both languages (`curl -s <url> | grep -c "<new text>"`). If it isn't there yet, wait and retry; Vercel may still be building. After about 5 minutes, check GitHub (`gh run list`, and the commit status: `gh api repos/Isma103/maplesavings.ca/commits/<sha>/status`) for the Vercel status.
- Real browser (`playwright-cli`): open the changed pages and their French twins at 390 and 1440, check there are no console errors, run one calculator journey, and check that the referral link has `rel` containing `sponsored`.
- No cookie (when headers, hosting, tracking or Cloudflare settings changed): in a fresh browser profile open `/` and `/fr/` first, wait about 8 s, then list the cookies: expect none. `curl -s --compressed -H 'Accept: text/html' https://maplesavings.ca/ | grep -c challenge-platform` (and the same for `/fr/`) must print 0. If a cookie appears, /privacy/ and the home FAQ are no longer true: fix or revert the same day.
- Security headers present: `curl -sI https://maplesavings.ca/ | grep -i -E "content-security|x-content-type|referrer-policy"`.
- Tell Bing and the engines that share IndexNow about pages whose text changed, or new pages: `node scripts/indexnow.mjs blog/new-guide/ tfsa-calculator/ fr/calculateur-celi/` (paths without the leading slash, both languages' pages; no arguments sends the whole sitemap, only for site-wide changes). HTTP 200 or 202 is success. Skip it for docs-only or code-only pushes.
- Record the deploy (commit hash, time, what was verified) in `docs/PROGRESS.md` and `CHANGELOG.md`.

## Roll back if production is broken
1. Find the bad commit: `git log --oneline -5`.
2. `git revert --no-edit <sha>` (or a range), then `npm run verify`, then `git push origin main`. Never reset or force-push `main`.
3. Re-run the "prove it is live" checks. Tell the owner what happened, and record it in PROGRESS.md.
4. If Vercel itself is broken (the build passes locally but deploys fail), the owner can promote the previous deployment in the Vercel dashboard. Ask them, and include the commit to promote.
