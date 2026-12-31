// The home page in French (/fr/): the plan's sums add up the same way they do in English
// (tests/plan-view.test.ts), every figure is written the French way, no English is left in what the
// plan shows, and the sentence's money words read what a Quebec visitor types.
import { describe, it, expect } from 'vitest';
import { planView, planCopy, type PlanView, type ViewInput } from '../src/lib/plan-view';
import { PROVINCES, type Province } from '../src/lib/tax/engine';
import { parseMoney } from '../src/lib/i18n/format';
import type { Cadence, Goal } from '../src/lib/plan';
import { en as plannerEn } from '../src/copy/planner.en';
import { fr as plannerFr } from '../src/copy/planner.fr';
import { en as homeEn } from '../src/copy/home.en';
import { fr as homeFr } from '../src/copy/home.fr';
import { PROV_IN, PROV_OF } from '../src/copy/plan-view.fr';
import plannerSrc from '../src/components/Planner.astro?raw';
import compareSrc from '../src/components/AccountCompare.astro?raw';

const NB = ' ';
/** "1 234 $" or "−1 234 $" (French) to a number. */
const frDollars = (s: string) => {
  const m = s.trim().match(/^(−)?(\d[\d ]*) \$$/);
  if (!m) throw new Error(`not a French amount: ${JSON.stringify(s)}`);
  return Number(m[2].replace(/ /g, '')) * (m[1] ? -1 : 1);
};
const AMOUNTS_IN = /(\d[\d ]*) \$/g;

/** Every sentence and figure the plan puts on the page (not its ids, links or numbers for the chart). */
function shown(v: PlanView): string[] {
  return [
    v.name, v.full, v.title, v.planTitle, v.why, v.bigLabel, v.big, v.bigNote, v.split?.youLabel ?? '', v.split?.backLabel ?? '',
    v.sumTitle, ...v.sum.flatMap((r) => [r.label, r.value]), v.timing, ...v.work.flatMap((r) => [r.label, r.value]), v.workNote,
    ...v.extras.flatMap((e) => [e.title, e.text]), v.room.text, ...v.route.flatMap((s) => [s.when, s.title, s.text]), v.routeNote,
    v.growth.title, v.growth.lead, v.growth.why, v.growth.caveat, v.cta.title, v.cta.button, v.cta.lead, v.detail.label, v.announce,
  ].map((s) => s.replace(/<[^>]+>/g, ''));
}

// English that must never be left on the French page. Acronyms are case-sensitive (CELIAPP, REER, CELI in French).
const ENGLISH = /\b(the|your|you|tax|and|with|for|this|year|years|room|first|home|deadline|limit|income|Schedule|Notice|Assessment|My Account|FHSA|RRSP|TFSA|GIC)\b/i;
const ACRONYMS = /\b(FHSA|RRSP|TFSA|CRA|HBP)\b/;

function frenchProblems(text: string): string[] {
  const out: string[] = [];
  if (/NaN|undefined|Infinity|\[object|null/.test(text)) out.push('NaN/undefined');
  const eng = text.match(ENGLISH) ?? text.match(ACRONYMS);
  if (eng) out.push(`English: ${eng[0]}`);
  if (/\$\d/.test(text)) out.push('English money');
  if (/\d,\d{3}\b/.test(text)) out.push('English thousands');
  if (/\d\.\d/.test(text)) out.push('English decimal point');
  if (/ [:;?!%$»¢]/.test(text) || /« /.test(text)) out.push('ordinary space where French takes a non-breaking one');
  if (/\S[;?!]/.test(text.replace(/&[a-z]+;/g, ''))) out.push('no space before ; ? !');
  if (/'/.test(text)) out.push('straight apostrophe');
  return out;
}

const base: ViewInput = { goal: 'home', ownedRecently: false, income: 60000, province: 'ON', amount: 2400, cadence: 'month', entered: 200, now: new Date('2026-12-01T12:00:00') };

describe('home page in French: every sum on screen adds up to the dollar', () => {
  const goals: Goal[] = ['home', 'retire', 'flex'];
  const incomes = [0, 14000, 23500, 41000, 60000, 95000, 180000, 420000];
  const amounts = [0, 600, 2400, 5000, 8000, 12500, 16000, 30000];
  it('for every goal, province, income, amount and cadence', () => {
    let checked = 0;
    for (const goal of goals) for (const province of PROVINCES) for (const income of incomes) for (const amount of amounts) {
      for (const cadence of ['month', 'year'] as Cadence[]) {
        const entered = cadence === 'month' ? Math.round(amount / 12) : amount;
        const perYear = cadence === 'month' ? entered * 12 : entered;
        const input: ViewInput = { goal, ownedRecently: goal === 'home' ? false : undefined, income, province, amount: perYear, cadence, entered, now: new Date('2026-12-01T12:00:00') };
        const v = planView(input, 'fr');
        const e = planView(input, 'en');
        // Same plan, same figures, whatever the language
        expect(v.plan).toEqual(e.plan);
        expect(v.bigValue).toBe(e.bigValue);
        expect(v.growth.projection).toEqual(e.growth.projection);
        for (const s of shown(v)) expect(frenchProblems(s), s).toEqual([]);
        if (v.plan.lead !== 'tfsa') {
          const [put, saved, cost] = v.sum.map((r) => frDollars(r.value));
          expect(put + saved).toBe(cost);
          expect(Math.abs(saved)).toBe(v.plan.leadSave);
          expect(frDollars(v.big)).toBe(v.plan.noTax && v.plan.leadAmt > 0 ? v.plan.leadAmt : v.plan.leadSave);
          expect(v.bigValue).toBe(frDollars(v.big));
          if (v.plan.leadSave > 0) {
            const figures = v.work.filter((r) => r.tone !== 'head').map((r) => frDollars(r.value));
            const [inc, taxBefore, lessDeduction, taxAfter, diff] = figures;
            expect(inc).toBe(income);
            expect(lessDeduction).toBe(Math.max(0, income - put));
            expect(taxBefore - taxAfter).toBe(diff);
            expect(diff).toBe(v.plan.leadSave);
            // The federal and provincial parts quoted in the note add up to the saving
            const parts = [...v.workNote.matchAll(AMOUNTS_IN)].map((m) => Number(m[1].replace(/ /g, '')));
            expect(parts[1] + parts[2]).toBe(parts[0]);
          } else {
            expect(v.work).toEqual([]);
            expect(v.split).toBeNull();
          }
          const zeroNote = v.extras.some((x) => x.title === planCopy('fr').unused.title);
          if (zeroNote) expect(Math.round(v.plan.taxBefore) - v.plan.leadSave).toBeLessThanOrEqual(1);
        } else {
          if (v.plan.tfsaSince !== null && v.plan.tfsaSince > 2026) { expect(v.big).toBe(String(v.plan.tfsaSince)); expect(v.bigValue).toBeNull(); }
          else { expect(frDollars(v.big)).toBe(v.plan.leadAmt); expect(v.bigValue).toBe(v.plan.leadAmt); }
          expect(v.work).toEqual([]);
        }
        checked++;
      }
    }
    expect(checked).toBe(goals.length * PROVINCES.length * incomes.length * amounts.length * 2);
  // 4,992 plans in two languages, every sentence read: seconds on a quiet machine, more than the suite's 20 on a busy one
  }, 120_000);

  it('the room questions, a birth year, the years ahead and every date of the year read in French', () => {
    const days = ['2026-01-15', '2026-03-01', '2026-03-02', '2026-06-30', '2026-12-31', '2027-01-02', '2027-02-27', '2027-03-02', '2027-05-01'];
    let n = 0;
    for (const day of days) for (const goal of ['home', 'retire', 'flex'] as Goal[]) for (const owned of [false, true]) {
      for (const extra of [{}, { fhsaRoom: 0 }, { fhsaRoom: 3000 }, { fhsaRoom: 16000 }, { rrspRoom: 0 }, { rrspRoom: 2000 }, { rrspRoom: 90000 }, { birthYear: 1990 }, { birthYear: 2008 }, { birthYear: 2009 }, { birthYear: 2012 }, { horizon: 3 }, { horizon: 30 }]) {
        for (const province of ['ON', 'QC', 'BC', 'NL', 'PE', 'NT'] as Province[]) {
          const v = planView({ ...base, goal, ownedRecently: goal === 'home' ? owned : undefined, province, amount: 12000, cadence: 'year', entered: 12000, ...extra, now: new Date(`${day}T12:00:00`) }, 'fr');
          for (const s of shown(v)) expect(frenchProblems(s), `${day} ${goal} ${province} ${JSON.stringify(extra)}: ${s}`).toEqual([]);
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(1000);
  });
});

describe('home page in French: the example', () => {
  it('200 $ par mois à 60 000 $ en Ontario: the same plan as in English, in French', () => {
    const v = planView(base, 'fr');
    const e = planView(base, 'en');
    expect(v.code).toBe('FHSA');
    expect(v.name).toBe('CELIAPP');
    expect(v.title).toBe('Ce plan commence par un CELIAPP');
    expect(v.big).toBe(`${e.bigValue}${NB}$`);
    expect(v.bigNote).toBe(`Estimation aux taux d’imposition de 2026 pour 2${NB}400${NB}$ par année.`);
    expect(v.sum[0].value).toBe(`2${NB}400${NB}$`);
    expect(v.workNote).toContain(`d’impôt${NB}de l’Ontario`);
    expect(v.route.map((s) => s.text).join(' ')).toContain('Elle s’inscrit à la ligne 20805 de votre déclaration');
    expect(v.route[1].when).toBe(`D’ici le 31 déc. 2026`);
    expect(v.detail.href.startsWith('/fr/')).toBe(true);
  });
  it('the checks above would catch the English plan (they are not vacuous)', () => {
    const problems = shown(planView(base, 'en')).flatMap(frenchProblems);
    expect(problems.some((p) => p.startsWith('English:'))).toBe(true);
    expect(problems).toContain('English money');
  });
  it('the headline is an estimate of tax no longer paid, never called a refund', () => {
    const v = planView(base, 'fr');
    expect(v.bigLabel).toBe('Impôt que vous ne paieriez plus chaque année');
    for (const s of [v.bigLabel, v.title, v.announce, v.sum.map((r) => r.label).join(' ')]) expect(s).not.toMatch(/rembours/i);
    expect(v.announce).toContain('selon notre estimation');
    expect(v.bigNote.startsWith('Estimation')).toBe(true);
  });
  it('no tax to lower: the deduction is reported on annexe 15 and kept for later', () => {
    const v = planView({ ...base, income: 0, amount: 20000, cadence: 'year', entered: 20000 }, 'fr');
    expect(v.big).toBe(`8${NB}000${NB}$`);
    expect(v.bigNote).toContain('annexe 15');
    expect(v.route.map((s) => s.text).join(' ')).toContain('ligne 20805');
  });
  it('Quebec: the deduction is also claimed on the provincial return', () => {
    const v = planView({ ...base, province: 'QC' }, 'fr');
    expect(v.route.map((s) => s.text).join(' ')).toContain('déclaration de revenus du Québec');
    expect(v.workNote).toContain(`d’impôt${NB}du Québec`);
  });
  it('every province has its preposition', () => {
    for (const p of PROVINCES) { expect(PROV_IN[p]).toMatch(/^(en|au|à|dans) /); expect(PROV_OF[p]).toMatch(/^(de|du|des) /); }
  });
});

describe('home page in French: the words around the plan', () => {
  it('the sentence, the plan section and the home page have every English key, and no English left', () => {
    const walk = (a: unknown, b: unknown, path: string) => {
      if (typeof a === 'function') { expect(typeof b, path).toBe('function'); return; }
      if (typeof a === 'string') { expect(typeof b, path).toBe('string'); for (const p of frenchProblems(b as string).filter((x) => !x.startsWith('English decimal'))) expect(p, `${path}: ${b}`).toBe(''); return; }
      if (a && typeof a === 'object') for (const k of Object.keys(a)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    };
    walk(plannerEn, plannerFr, 'planner');
    walk({ ...homeEn, faq: undefined, accounts: undefined }, { ...homeFr, faq: undefined, accounts: undefined }, 'home');
    const faq = homeFr.faq({ year: 2026, small: `50${NB}$`, big: `5${NB}000${NB}$`, income: `60${NB}000${NB}$`, amount: `5${NB}000${NB}$`, p: 'ON', save: `1${NB}000${NB}$`, fhsaDue: '31 décembre 2026', rrspDue: '1er mars 2027', filingDue: '30 avril 2027', rrspGuide: '/fr/guides/x/', privacy: '/fr/confidentialite/', deposit: `100${NB}$`, rrspRate: `25${NB}%`, rrspFrom: `58${NB}500${NB}$` });
    expect(faq).toHaveLength(homeEn.faq({} as never).length);
    for (const f of faq) for (const s of [f.q, f.a.replace(/<[^>]+>/g, '')]) expect(frenchProblems(s), s).toEqual([]);
    const cards = homeFr.accounts.cards({ year: 2026, fhsaAnnual: `8${NB}000${NB}$`, fhsaLifetime: `40${NB}000${NB}$`, rate: `18${NB}%`, rrspMax: `33${NB}810${NB}$`, tfsa: `7${NB}000${NB}$` });
    for (const c of cards) for (const s of [c.name, c.full, c.one, c.link]) expect(frenchProblems(s), s).toEqual([]);
  });
  it('the first-home line comes from the copy files in both languages, not from words written in Planner.astro', () => {
    expect(plannerSrc).toContain('<details class="say-fine"><summary>{t.card.fineH}</summary><p>{t.card.fine}</p></details>');
    expect(plannerSrc).not.toContain(plannerEn.card.fine);
  });
  it('the comparison table takes its year and deadlines from params.ts (no year written in the component)', () => {
    expect(compareSrc).toContain('CURRENT_YEAR');
    expect(compareSrc).toContain('DEADLINES.rrsp.date');
    expect(compareSrc).toContain('DEADLINES.fhsa.date');
    expect(compareSrc).not.toMatch(/\b20\d\d\b/);
  });
  it('the title and description fit what search results show', () => {
    expect(`${homeFr.title} | MapleSavings`.length).toBeLessThanOrEqual(65);
    expect(homeFr.description.length).toBeGreaterThanOrEqual(120);
    expect(homeFr.description.length).toBeLessThanOrEqual(158);
  });
  it('the plan keeps the estimate note a calculator page must show', () => {
    expect(plannerFr.plan.estimate.startsWith('Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.')).toBe(true);
  });
});

describe('home page in French: the sentence reads what a Quebec visitor types', () => {
  it.each([
    ['60k', 60000], ['60 k', 60000], ['60 000', 60000], [`60${NB}000`, 60000], ['60 000 $', 60000], ['62,5k', 62500],
    ['5 000 $ par an', 5000], ['5 000 $ par année', 5000], ['400 $ par mois', 400], ['200', 200],
  ])('%s', (typed, value) => {
    expect(Math.round(parseMoney(typed, 'fr'))).toBe(value);
  });
});

describe('home page in French: the card fits a phone’s first screen (e2e/french-plan.spec.ts checks it in a browser)', () => {
  it('the pill above the answer gives the short name and what the account is for in French, the full name in English', () => {
    expect(planView(base, 'fr').tag).toBe('CELIAPP · première habitation');
    expect(planView(base, 'en').tag).toBe('FHSA · First Home Savings Account');
    expect(planView({ ...base, goal: 'retire', ownedRecently: undefined, income: 120000 }, 'fr').tag).toBe('REER · épargne-retraite');
  });
  it('the shortened card keeps every qualifier of the first-home rule', () => {
    const fine = plannerFr.card.fine;
    expect(fine).toContain('copropriétaire compte'); // a co-owned home counts
    expect(fine).toContain('louer ou vivre chez un parent, non'); // renting or a parent's home doesn't
    expect(fine).toContain('résidence principale, même à l’étranger'); // any main home, even abroad
    expect(fine).toContain('époux ou conjoint de fait actuel'); // partner: current spouse or common-law
    expect(fine).not.toMatch(/copropriété/); // "copropriété" means a condo in Quebec
    expect(plannerFr.card.ownedAfter).toContain('mon conjoint');
  });
  it('the card’s words stay about as short as the English ones they replace', () => {
    // Measured lines at 390 px (Inter 13 px): the hint fits one line under about 40 characters, the fine print four lines under about 160.
    // The sentence was 107 characters before (« par année », « et je peux mettre de côté »), five lines on a phone; at 91 it takes four.
    expect(plannerFr.card.hint.length).toBeLessThanOrEqual(40);
    expect(plannerFr.card.fine.length).toBeLessThanOrEqual(160);
    expect(`${plannerFr.card.earn} 60 000 $ ${plannerFr.card.yearIn} en Ontario ${plannerFr.card.putAside} 200 $ ${plannerFr.card.cadence.month} ${plannerFr.card.for} ${plannerFr.card.goals.home}.`.length).toBeLessThanOrEqual(92);
  });
});
