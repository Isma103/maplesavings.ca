# CHANGELOG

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
