// Fixes from the audit of 2026-12-14 (the day before the owner's radio interview), pinned so they can't come back.
// The site gives estimates, not advice: nothing beside a referral button tells the reader which account to open,
// nothing sounds like a claim about returns, and the French says a return « doit être produite », not « est due ».
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { planView, type ViewInput } from '../src/lib/plan-view';
import { enScript } from '../src/copy/tax-refund.en';
import { frScript } from '../src/copy/tax-refund.fr';
import { en as rrspEn } from '../src/copy/rrsp-calculator.en';
import { fr as rrspFr } from '../src/copy/rrsp-calculator.fr';
import { en as fhsaEn } from '../src/copy/fhsa-calculator.en';
import { fr as fhsaFr } from '../src/copy/fhsa-calculator.fr';
import { en as tfsaEn } from '../src/copy/tfsa-script.en';
import { fr as tfsaFr } from '../src/copy/tfsa-script.fr';

/** Non-breaking spaces as plain ones, so a phrase is found however it is spaced. */
const sp = (s: string) => s.replace(/[  ]/g, ' ');
const dir = (rel: string) => new URL(rel, import.meta.url);
const sources = [
  ...readdirSync(dir('../src/copy/')).filter((f) => f.endsWith('.ts')).map((f) => `../src/copy/${f}`),
  ...readdirSync(dir('../src/content/pages/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/${f}`),
  ...readdirSync(dir('../src/content/pages/fr/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/fr/${f}`),
].map((rel) => ({ rel, text: sp(readFileSync(dir(rel), 'utf8')) }));

describe('wording the audit of 2026-12-14 removed', () => {
  it('reads every copy file and every guide', () => {
    expect(sources.length).toBeGreaterThan(70);
  });

  it('no instruction to open or pick an account, in English', () => {
    for (const phrase of [
      'points you to', 'Next: open a', 'Opening one now gives you', 'fill the FHSA first', 'Fill the FHSA first',
      'Which should you max', 'is right for you', 'Use a TFSA for', 'We suggest', 'We point to',
    ]) for (const s of sources) expect(s.text, `${s.rel}: ${phrase}`).not.toContain(phrase);
  });

  it('no instruction to open or pick an account, in French', () => {
    for (const phrase of [
      'vous oriente', 'Prochaine étape : ouvrir', 'emplissez d’abord', 'quelle stratégie vous convient',
      'Utilisez un CELI', 'Nous suggérons', 'Nous vous dirigeons',
    ]) for (const s of sources) expect(s.text, `${s.rel}: ${phrase}`).not.toContain(phrase);
  });

  it('nothing that reads as a claim about returns, and no claim that filing is always free', () => {
    for (const phrase of ['does the most', 'rapporte le plus', 'Filing costs nothing', 'ne coûte rien et peut'])
      for (const s of sources) expect(s.text, `${s.rel}: ${phrase}`).not.toContain(phrase);
  });

  it('the French grammar the audit named', () => {
    for (const s of sources) {
      // « ne … pas … à aucun moment » is a double negation; « ne … à aucun moment » is the sentence
      expect(s.text, s.rel).not.toMatch(/n’(avez|ont|a) pas (habité|vécu)[^.]{0,20}à aucun moment/);
      // The CRA is not the one filing
      expect(s.text, s.rel).not.toContain('en la produisant que l’ARC');
      expect(s.text, s.rel).not.toContain('dont vous préférez ne pas payer');
      // EI and pension amounts are « cotisations »
      expect(s.text, s.rel).not.toContain('crédits et primes');
      // A return is filed by a day (« doit être produite au plus tard le »); only money is « dû »
      expect(s.text, s.rel).not.toMatch(/déclarations?[^.;:]{0,40}\b(est|était|soit|reste|sont) dues? /);
      expect(s.text, s.rel).not.toMatch(/Déclarations de [^`]{0,12} dues le/);
      expect(s.text, s.rel).not.toContain('TP-1 pour Revenu Québec est due');
      expect(s.text, s.rel).not.toContain('La TP-1 de Revenu Québec est due');
    }
  });
});

describe('the home plan describes itself; it does not tell the reader what to do', () => {
  const base: ViewInput = { goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 2400, cadence: 'month', entered: 200, now: new Date('2026-12-14T12:00:00') };
  it('"This plan starts with an FHSA" / « Ce plan commence par un CELIAPP »', () => {
    expect(planView(base).title).toBe('This plan starts with an FHSA');
    expect(planView(base, 'fr').title).toBe('Ce plan commence par un CELIAPP');
    expect(planView({ ...base, goal: 'retire', income: 120000 }).title).toBe('This plan starts with an RRSP');
    expect(planView({ ...base, goal: 'flex' }).title).toMatch(/^This plan starts with a TFSA/);
  });
  it('the line above the referral disclosure says where the button goes and recommends nothing', () => {
    const en = planView(base).cta.lead, fr = planView(base, 'fr').cta.lead;
    expect(en).toBe('Any bank or investing app that offers these accounts follows the same tax rules. This button opens Wealthsimple’s sign-up page, where you choose the account.');
    expect(sp(fr)).toBe('Toute banque ou application de placement qui offre ces comptes suit les mêmes règles fiscales. Ce bouton ouvre la page d’inscription de Wealthsimple, où vous choisissez le compte.');
  });
  it('a screen reader hears the title once, not "Your plan: This plan…"', () => {
    for (const lang of ['en', 'fr'] as const) {
      const v = planView(base, lang);
      expect(v.announce.startsWith(v.title), v.announce).toBe(true);
    }
  });
});

describe('the closing bands of the three account calculators inform', () => {
  const rrsp = { y: 2026, next: 2027, due: 'March 1, 2027' } as Parameters<typeof rrspEn.band.body.before>[0];
  const fhsa = { y: 2026, next: 2027, dueDay: 'December 31', annual: '$8,000', carry: '$8,000' } as Parameters<typeof fhsaEn.band.body.before>[0];
  it('the RRSP band states the deadline and that a TFSA has none', () => {
    expect(rrspEn.band.title.before(rrsp)).toBe('The RRSP deadline for 2026 is March 1, 2027');
    expect(rrspEn.band.body.before(rrsp)).toContain('counts for 2026 when it reaches the account by March 1, 2027');
    expect(rrspEn.band.body.before(rrsp)).toContain('A TFSA has no deadline.');
    expect(sp(rrspFr.band.body.before({ ...rrsp, due: '1er mars 2027' }))).toContain('compte pour 2026 si elle arrive dans le compte au plus tard le 1er mars 2027');
    for (const t of [rrspEn.band.title.after, rrspEn.band.body.before(rrsp), rrspFr.band.title.after, rrspFr.band.body.before(rrsp)]) expect(t).not.toMatch(/^(Open|Ouvrez)\b/);
  });
  it('the FHSA band carries the first-time-buyer condition in every version', () => {
    for (const body of [fhsaEn.band.body.before, fhsaEn.band.body.next, fhsaEn.band.body.later]) expect(body(fhsa)).toMatch(/^An FHSA is for first-time home buyers\. If you qualify, /);
    for (const body of [fhsaFr.band.body.before, fhsaFr.band.body.next, fhsaFr.band.body.later]) expect(sp(body(fhsa))).toMatch(/^Le CELIAPP est réservé aux acheteurs d’une première habitation\. Si vous y êtes admissible, /);
    expect(fhsaEn.band.title.before(fhsa)).toBe('An FHSA opened by December 31 has room for 2026');
  });
  it('the TFSA card is titled by its subject, not by an instruction', () => {
    expect(tfsaEn.nextTitle).toBe('Opening a TFSA');
    expect(tfsaFr.nextTitle).toBe('L’ouverture d’un CELI');
    for (const t of [tfsaEn.nextTitle, tfsaEn.nextTitleYoung, tfsaEn.nextLink, tfsaEn.nextLinkYoung]) expect(t).not.toMatch(/^Next: open/);
  });
});

describe('the refund estimator names both slips in Quebec', () => {
  it('box 22 of the T4 everywhere, plus box E of the RL-1 in Quebec', () => {
    expect(enScript.sub.tax(false)).toContain('(box 22 of your T4)');
    expect(enScript.sub.tax(true)).toContain('(box 22 of your T4 plus box E of your RL-1)');
    expect(sp(frScript.sub.tax(false))).toContain('(case 22 de votre feuillet T4)');
    expect(sp(frScript.sub.tax(true))).toContain('(case 22 de votre feuillet T4 et case E de votre relevé 1)');
  });
});
