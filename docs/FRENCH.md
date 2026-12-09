# The French site: how it is built and how it is written

French pages live under `/fr/` and are the same pages as the English ones, in Quebec French. Read this before adding or changing any page: a page that exists in one language only fails the build.

## How it works

- **The language of a page is its URL.** `langOf(Astro.url.pathname)` (`src/lib/i18n/index.ts`) is `fr` under `/fr/` and `en` everywhere else. Components read it themselves; nothing is passed down, nothing is stored on the device, and nobody is redirected by their browser's language.
- **One list of addresses:** `src/lib/i18n/routes.ts` maps every English path to its French path. Links in shared code are written with the English path and `link(lang, '/fhsa-calculator/')`; a path with no French page stops the build.
- **A French route file is three lines.** `src/pages/fr/calculateur-celiapp.astro` imports the English page (`../fhsa-calculator.astro`) and renders it. The page works out its language from the URL and picks its copy.
- **Copy sits beside the code, one file per language:** `src/copy/<page>.en.ts` exports `en` (and `type Copy = typeof en`), `src/copy/<page>.fr.ts` exports `fr: Copy`. TypeScript refuses a French file that lacks a string the English one has. The page does `const t = pickLang(lang, en, fr)`. Where the text holds figures, the entry is a function of the figures (`(f) => ...`), and the figures come from the engine in the page, once, for both languages.
- **Figures are never typed into copy.** Limits, rates, dates and bonus terms come from `src/lib/tax/params.ts`, the engine and `REFERRAL` in `src/lib/site.ts`, and are formatted with `formatter(lang)` (`src/lib/i18n/format.ts`): `F.money(60000)` is `$60,000` or `60 000 $`, `F.pct(0.055)` is `5.5%` or `5,5 %`, `F.longDate('2027-03-01')` is `March 1, 2027` or `1er mars 2027`.
- **Browser scripts** read the language from `<html lang>` (`pageLang()`), take their English words with a static import, and format with the same formatter. Money fields read French typing ("60 000", "62,5k", "1 234,56", and "1.234,56" or "60.000" with points between thousands).
- **A script never imports a `.fr` file statically**, or every English page downloads the French words (audit SEO-1, 2026-12-09). It starts through `startWithWords(root, en, () => import('../copy/<x>.fr').then((m) => m.fr), start)` (`src/scripts/lazy-words.ts`): English starts at once; a French page fetches its words, keeps whatever the visitor types meanwhile, and, if the fetch fails, shows the page's own French "could not load" note (`<template data-load-failed>` in `Base.astro`) instead of throwing. Small shared copies (`peek`, `you-note`) are fetched with the calculator's words (`peekWordsFr()`, `noteWordsFr()`); the header's menu button reads its two labels from `data-open` / `data-close`. One exception, on purpose: `src/lib/dated.ts` keeps the three French phrases of the deadline countdown (« il reste 29 jours »), about 60 bytes, less than the code that would fetch them. `e2e/premerge.spec.ts` aborts the French chunks and checks that English pages never fetch one.
- **Share images:** `public/og-image.png` and `public/og-image-fr.png` (and the icons) are drawn from the built home page by `scripts/og-image.mjs`; `SHARE_IMAGE` in `src/lib/site.ts` gives each page its language's image. Re-run the script after the home page's example or design changes, and look at both images.
- **Guides written as JSON** have a French file with the same name in `src/content/pages/fr/`.
- **Search engines:** every page carries `hreflang` links to both versions and `x-default` (English), a canonical to itself, `lang="fr-CA"`, and structured data with `inLanguage`. The sitemap lists both.

## Translating a page, one at a time (the rules the build holds you to)

- **Until every page is French, `scripts/fr-pending.json` lists the English pages that have no French page yet.** `scripts/check-dist.mjs` allows links to their French addresses (the language switch, the French chrome) and fails when a listed page has its French page built, so take the path off the list in the same commit. A production build (`main`, or Vercel production) fails while the list is not empty: the French site goes live whole. `hreflang` and the sitemap's alternates appear only for pairs whose French page is built (`src/lib/i18n/built.ts`).
- **The recipe** (done for `/about/` and `/disclosure/`): move the page's text to `src/copy/<page>.en.ts` exactly as it was (HTML strings rendered with `set:html` where the text holds links or emphasis; functions of the figures where it holds figures), write `.fr.ts`, make the page do `const t = pickLang(lang, en, fr)`, `const F = formatter(lang)`, `link(lang, ...)` for every internal link, then add `src/pages/fr/<french-slug>.astro` (`import Page from '../page.astro'; <Page />`). Then `npm run build && node scripts/compare-dist.mjs dist <a build of main>/dist`: the English page must come out **identical**. `tests/i18n-routes.test.ts` checks the wrapper renders the right English page.
- **Do not add a static `import` to an `.astro` file that has a `<style>`, or above the component imports of a page or layout.** Astro orders each page's inlined CSS by the position of imports in their importers, so one more import line reorders the CSS of English pages (same rules, different order; compare-dist reports it). Take what you need from the barrel `src/lib/chrome.ts` (it re-exports `site.ts`, the i18n helpers, `formatter`, `chromeCopy`, `menuCopy`) in place of an import you already have, or use `await import()` in the frontmatter (`Faq.astro` does). Imports added after the existing ones in a page without a `<style>` (as in `about.astro`) are safe; compare-dist tells you either way.
- **CSS that only French needs** starts with `:global(html:lang(fr))`, and CSS for the switch names `.lang-switch`: compare-dist sets both aside, so English stays identical.
- **Wording to keep in step with Wealthsimple:** the French referral terms (`src/copy/site.fr.ts`, `src/copy/disclosure.fr.ts`) follow Wealthsimple's French vocabulary (« approvisionner », « compte chèques », « prime »). Re-check them against the fr-ca terms page whenever the English ones change.

## How it is written

Write for a 22-year-old in Quebec who has never filed a return alone. Short sentences. "Vous". No anglicisms where a common French word exists, no France-only vocabulary (say "courriel", "magasiner", "fin de semaine"; a paycheque is "la paie", not "le salaire" when it means the deposit). Do not translate word for word: say what the English says, the way Revenu Québec or the CRA's French pages would say it to a beginner. No AI tells ("ce n'est pas X, c'est Y"), no filler.

Typography: non-breaking space before `:` `;` `?` `!` `%` `$` and inside « guillemets » (use ` ` in strings, or `&nbsp;` in HTML); apostrophe `’`; no capital letters on months, days or the second word of a title ("Calculateur de CELIAPP", not "Calculateur De CELIAPP"); "1er" for the first of a month; "p. ex." for "e.g."; amounts as `60 000 $`, rates as `5,5 %`.

### Vocabulary (the CRA's and Revenu Québec's own words)

| English | French |
|---|---|
| RRSP | REER (régime enregistré d'épargne-retraite) |
| TFSA | CELI (compte d'épargne libre d'impôt) |
| FHSA | CELIAPP (compte d'épargne libre d'impôt pour l'achat d'une première propriété) |
| CRA | ARC (Agence du revenu du Canada) |
| Revenu Québec | Revenu Québec |
| contribution (RRSP, FHSA, TFSA) | cotisation; to contribute: cotiser |
| contribution room | droits de cotisation (REER, CELI); droits de participation (CELIAPP: the CRA's term), "l'espace qu'il vous reste" in plain speech once defined |
| RRSP deduction limit | maximum déductible au titre des REER |
| unused room / carry-forward | droits inutilisés; report des droits inutilisés |
| over-contribution / excess | cotisation excédentaire; excédent |
| deduction | déduction |
| tax credit | crédit d'impôt (non remboursable / remboursable) |
| taxable income | revenu imposable |
| net income | revenu net |
| marginal tax rate | taux marginal d'imposition (taux marginal) |
| average / effective tax rate | taux moyen d'imposition (taux effectif) |
| tax bracket | palier d'imposition (tranche de revenu imposable is also official; use "palier") |
| income tax | impôt sur le revenu; "l'impôt" |
| tax return | déclaration de revenus (never "rapport d'impôt" in running text; it may appear once as what people call it) |
| notice of assessment | avis de cotisation |
| tax refund | remboursement d'impôt in running text, FAQ answers included; "retour d'impôt" (what Quebec types) only in: the titles, headlines, descriptions and FAQ questions of the refund estimator, the RRSP refund guide and the FHSA calculator; one REER-calculator question and its description; the estimator's name (menus, lists, its headline) and its first sentence, which defines the word; and link text that points to the estimator or the RRSP refund guide. Never for an estimated tax saving: a page that carries it in a title or a question says beside its answer that the figure is an estimated saving, not a refund amount (DECISIONS 2026-12-09, search wave 1) |
| balance owing | solde à payer |
| estimated tax saved | économie d'impôt estimée (never "votre remboursement") |
| take-home pay / net pay | salaire net; paie nette |
| gross pay / salary | salaire brut |
| paycheque / pay stub | paie; talon de paie |
| payroll deductions / source deductions | retenues à la source |
| CPP / QPP | RPC (Régime de pensions du Canada) / RRQ (Régime de rentes du Québec) |
| EI | assurance-emploi (AE) |
| QPIP | RQAP (Régime québécois d'assurance parentale) |
| basic personal amount | montant personnel de base |
| Quebec abatement | abattement du Québec remboursable |
| employment income | revenu d'emploi |
| self-employed / self-employment income | travailleur autonome; revenu de travail autonome |
| capital gain / loss | gain en capital / perte en capital |
| inclusion rate | taux d'inclusion |
| dividends | dividendes |
| T4 / RL-1 slip | feuillet T4 / relevé 1 (RL-1) |
| first-time home buyer | acheteur d'une première habitation |
| qualifying home / qualifying withdrawal | habitation admissible / retrait admissible |
| Home Buyers' Plan (HBP) | Régime d'accession à la propriété (RAP) |
| spouse or common-law partner | époux ou conjoint de fait |
| age of majority | âge de la majorité |
| deadline | date limite |
| withdrawal | retrait |
| deposit | dépôt (the money moved); cotisation (the contribution to a registered plan) |
| chequing account | compte chèques |
| managed portfolio / management fee | portefeuille géré / frais de gestion |
| referral link / referral bonus / referral code | lien de parrainage / prime de parrainage / code de parrainage |
| referral disclosure | divulgation (du parrainage) |
| investment / to invest | placement / investir |
| growth / return | croissance / rendement |
| CIRO / CIPF / CDIC | OCRI (Organisme canadien de réglementation des investissements) / FCPI (Fonds canadien de protection des investisseurs) / SADC (Société d'assurance-dépôts du Canada) |
| registered dealer or adviser | courtier ou conseiller inscrit |
| estimate | estimation |
| calculator | calculateur |
| province or territory | province ou territoire |
| privacy policy / personal information | politique de confidentialité / renseignements personnels |
| terms of use | conditions d'utilisation |
| cookie | témoin (cookie) on first use, then "témoin" |
| browser | navigateur |

The line required on every calculator that works out tax: "Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation." The TFSA room and investment growth calculators work out no tax, so their note starts "Estimation(s) seulement" and names no avis de cotisation (tests/tfsa-invest-fr.test.ts).

Wealthsimple's product names and its bonus conditions are quoted from Wealthsimple's own French pages, never translated freely: the French terms (« Promotion « Invitez des ami·es à Wealthsimple » 2026 », Modalités et conditions: `REFERRAL.termsUrlFr`), wealthsimple.com/fr-ca/referrals, and « Comment nous protégeons votre argent » for OCRI, FCPI and SADC. Don't take bonus wording from the French help article « Confirmez votre invitation »: its text is older than the English and still describes a « prime supplémentaire » that the 2026 promotion doesn't have. CIPF is « FCPI », never the old « FCPE ».
