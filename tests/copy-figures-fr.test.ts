// The French twin of copy-figures.test.ts. The French guides are hand-written text as well, so the
// same worked examples are pinned to the engine here, written the French way (85 000 $, 29,65 %),
// with the same room checks. It also holds the French files to what the English ones cannot get
// wrong: no English-formatted figure, non-breaking spaces where Quebec typography needs them, and
// links that stay on the French side of the site.
import { describe, expect, it } from 'vitest';
import rrspVsFhsa from '../src/content/pages/fr/blog__rrsp-vs-fhsa.json';
import marginalGuide from '../src/content/pages/fr/blog__marginal-tax-rate-explained.json';
import reduceGuide from '../src/content/pages/fr/blog__how-to-reduce-taxes-canada.json';
import rrspVsFhsaEn from '../src/content/pages/blog__rrsp-vs-fhsa.json';
import marginalGuideEn from '../src/content/pages/blog__marginal-tax-rate-explained.json';
import reduceGuideEn from '../src/content/pages/blog__how-to-reduce-taxes-canada.json';
import { calculateTax, deductionSavings, marginalRate, type Province } from '../src/lib/tax/engine';
import { PARAMS } from '../src/lib/tax/params';
import { BRACKETS } from '../src/lib/tax/brackets';
import { formatter } from '../src/lib/i18n/format';
import { ROUTES } from '../src/lib/i18n/routes';
import { fr as ACCOUNTS } from '../src/copy/accounts.fr';
import { fr as guidesCopy } from '../src/copy/guides.fr';

type Guide = { title: string; description: string; crumb: string; h1: string; updated: string; body: string; faq: { q: string; a: string }[] };

const NBSP = ' ';
const F = formatter('fr');
/** A guide's text as a reader sees it: tags removed, ordinary spaces collapsed. Non-breaking spaces stay. */
const guide = (j: Guide) =>
  `${j.body} ${j.faq.map((f) => `${f.q} ${f.a}`).join(' ')}`.replace(/<[^>]+>/g, ' ').replace(/[ \t\r\n]+/g, ' ');
const money = (n: number) => F.money(n);
/** A rate written as the English test writes it ("29.65"), in French ("29,65 %"). */
const rate2 = (r: number) => `${(r * 100).toFixed(2).replace('.', ',')}${NBSP}%`;
const emp = (province: Province, income: number) => ({ year: 2026 as const, province, employmentIncome: income });
const L = PARAMS[2026].limits;
/** What an account is: the first sentence of its definition (src/copy/accounts.*.ts). The others say how it is taxed. */
const saidFirst = (s: string) => s.split(/(?<=\.) /)[0];

const PAIRS: [string, Guide, Guide][] = [
  ['RRSP vs FHSA', rrspVsFhsa as Guide, rrspVsFhsaEn as unknown as Guide],
  ['marginal tax rate', marginalGuide as Guide, marginalGuideEn as unknown as Guide],
  ['how to reduce your income tax', reduceGuide as Guide, reduceGuideEn as unknown as Guide],
];

describe('French guide: REER ou CELIAPP', () => {
  const text = guide(rrspVsFhsa as Guide);
  it('the worked example is the engine’s figure and fits the room a 90 000 $ salary creates', () => {
    const fhsa = 8000, rrsp = 16000;
    expect(rrsp).toBeLessThanOrEqual(0.18 * 90000);
    expect(fhsa).toBeLessThanOrEqual(L.fhsaAnnual);
    expect(text).toContain(`une personne salariée en Ontario qui gagne ${money(90000)} et qui verse ${money(fhsa)} dans un CELIAPP et ${money(rrsp)} dans un REER pour 2026 réduit son revenu imposable de ${money(fhsa + rrsp)}.`);
    expect(text).toContain(`Elle économise ainsi environ ${money(deductionSavings(emp('ON', 90000), fhsa + rrsp))} d’impôt sur le revenu.`);
    expect(text).toContain(`Un salaire de ${money(90000)} l’année précédente en crée ${money(0.18 * 90000)}.`);
  });
  it('quotes the limits the engine uses', () => {
    expect(text).toContain(`jusqu’à ${money(L.rrspDollar)}`);
    expect(text).toContain(`${money(L.fhsaAnnual)} par année`);
    expect(text).toContain(`${money(L.fhsaLifetime)}`);
    expect(text).toContain(`jusqu’à ${money(L.fhsaAnnual + L.fhsaCarryForwardMax)} en une année`);
    expect(text).toContain(`un plafond de ${money(L.tfsa)} pour 2026`);
  });
});

describe('French guide: taux marginal d’imposition', () => {
  const text = guide(marginalGuide as Guide);
  it('the 85 000 $ examples are the engine’s figures and fit one year of room', () => {
    expect(15000).toBeLessThanOrEqual(0.18 * 85000);
    expect(text).toContain(`Cotisation REER de ${money(15000)} en Ontario${NBSP}: environ ${money(deductionSavings(emp('ON', 85000), 15000))} d’économie`);
    expect(text).toContain(`Cotisation REER de ${money(15000)} au Québec${NBSP}: environ ${money(deductionSavings(emp('QC', 85000), 15000))} d’économie`);
    expect(text).toContain(`Cotisation CELIAPP de ${money(8000)} en Ontario${NBSP}: environ ${money(deductionSavings(emp('ON', 85000), 8000))} d’économie`);
    expect(text).toContain(`Sans régime de retraite d’employeur, un salaire de ${money(85000)} ajoute ${money(0.18 * 85000)} de droits de cotisation REER`);
    expect(text).toContain(`Une cotisation REER de ${money(10000)} à un taux marginal de ${rate2(marginalRate(emp('ON', 85000)))} fait économiser environ ${money(deductionSavings(emp('ON', 85000), 10000))}`);
    expect(deductionSavings(emp('ON', 85000), 15000)).toBeGreaterThan(0.2965 * 15000);
  });
  it('the table of marginal rates at 85 000 $ matches the engine', () => {
    const rows: [string, Province][] = [['Colombie-Britannique', 'BC'], ['Ontario', 'ON'], ['Alberta', 'AB'], ['Saskatchewan', 'SK'], ['Manitoba', 'MB'], ['Québec', 'QC']];
    for (const [name, code] of rows) expect(text).toContain(`${name} environ ${rate2(marginalRate(emp(code, 85000)))}`);
    const on = calculateTax(emp('ON', 85000));
    expect(text).toContain(`Taux effectif (moyen) d’impôt sur le revenu${NBSP}: environ ${Math.round((on.incomeTax / 85000) * 100)}${NBSP}%`);
    expect(text).toContain(`environ ${rate2(marginalRate(emp('ON', 40000)))}`);
    expect(rate2(marginalRate(emp('ON', 40000)))).toBe(`24,05${NBSP}%`);
  });
  it('the federal brackets and the basic personal amount are the engine’s', () => {
    const b = BRACKETS[2026].federal.brackets;
    const fed = PARAMS[2026].federal;
    const pts = (r: number) => F.pct(r, r * 1000 % 10 ? 1 : 0);
    expect(text).toContain(`Jusqu’à ${money(b[1][0])} ${pts(b[0][1])}`);
    for (let i = 1; i < b.length - 1; i++) expect(text).toContain(`De ${money(b[i][0])} à ${money(b[i + 1][0])} ${pts(b[i][1])}`);
    expect(text).toContain(`Plus de ${money(b[b.length - 1][0])} ${pts(b[b.length - 1][1])}`);
    expect(text).toContain(money(fed.bpaMax));
    expect(text).toContain(`environ ${money(fed.bpaMax * 0.14)}`);
    expect(text).toContain(`Pour un revenu net entre ${money(fed.bpaPhaseOut[0])} et ${money(fed.bpaPhaseOut[1])}, ce montant diminue graduellement jusqu’à ${money(fed.bpaMin)}`);
  });
});

describe('French guide: réduire son impôt', () => {
  const text = guide(reduceGuide as Guide);
  it('both worked examples are the engine’s figures and fit one year of room', () => {
    expect(5000).toBeLessThanOrEqual(0.18 * 75000);
    expect(10000).toBeLessThanOrEqual(0.18 * 85000);
    expect(deductionSavings(emp('ON', 75000), 5000)).toBeCloseTo(1632.5, 2);
    expect(text).toContain(`qui cotise ${money(5000)} à un REER économise environ ${money(1632.5)} d’impôt pour 2026`);
    expect(text).toContain(`économise environ ${money(deductionSavings(emp('ON', 85000), 10000))} d’impôt pour 2026 avec une cotisation REER de ${money(10000)}`);
  });
  it('quotes the limits and the basic personal amount the engine uses', () => {
    const fed = PARAMS[2026].federal;
    expect(text).toContain(`jusqu’à un maximum de ${money(L.rrspDollar)}`);
    expect(text).toContain(`Plafond de cotisation 2026${NBSP}: ${money(L.tfsa)}`);
    expect(text).toContain(money(fed.bpaMax));
    expect(text).toContain(`environ ${money(fed.bpaMax * 0.14)}`);
    expect(text).toContain(`jusqu’à ${money(fed.bpaMin)} pour un revenu net entre ${money(fed.bpaPhaseOut[0])} et ${money(fed.bpaPhaseOut[1])}`);
    expect(text).toContain(`${money(L.fhsaAnnual)} par année, avec un maximum à vie de ${money(L.fhsaLifetime)}`);
  });
});

describe('French guides: rules stated the way the CRA states them', () => {
  it('an FHSA closes on the earliest of three dates, not two', () => {
    expect(guide(rrspVsFhsa as Guide)).toContain(`Combien de temps il reste ouvert${NBSP}: jusqu’à la fin de l’année qui suit votre premier retrait pour une habitation, de la 15e année suivant l’ouverture de votre premier CELIAPP ou de l’année de vos 71 ans, selon la première de ces dates. Ouvrir un deuxième CELIAPP ne remet pas le compteur à zéro`);
  });
  it('RRSP contributions need room, not current earned income, and stop at 71', () => {
    expect(guide(reduceGuide as Guide)).toContain('Vous pouvez continuer à cotiser tant que vous avez des droits, jusqu’à la fin de l’année de vos 71 ans.');
  });
  it('a deduction is called an estimated saving, never a refund promise', () => {
    for (const [, fr] of PAIRS) expect(guide(fr)).not.toMatch(/vous recevrez un remboursement/i);
  });
});

describe('French guides: the smaller worked examples (audit 2026-12-08, F08/F14)', () => {
  const reduce = guide(reduceGuide as Guide);
  const fed = PARAMS[2026].federal;
  it('3 000 $ at 45 000 $ in Ontario saves about 722 $, in all three guides', () => {
    // 3 000 x 24,05 % (14 % fédéral + 5,05 % Ontario + 5 % de récupération du CIPFR) = 721,50
    expect(deductionSavings(emp('ON', 45000), 3000)).toBeCloseTo(721.5, 2);
    expect(reduce).toContain(`Avec un salaire de ${money(45000)}, une cotisation de ${money(3000)} fait économiser environ ${money(721.5)}.`);
    expect(reduce).toContain(`Avec un salaire de ${money(45000)} en Ontario, une cotisation de ${money(3000)} fait économiser environ ${money(721.5)}.`);
    expect(guide(rrspVsFhsa as Guide)).toContain(`à ${money(45000)} en Ontario, ${money(3000)} versés dans un CELIAPP réduisent votre impôt de 2026 d’environ ${money(721.5)}, autant que ${money(3000)} versés dans un REER`);
    expect(marginalRate(emp('ON', 45000))).toBeCloseTo(marginalRate(emp('ON', 40000)), 4);
    expect(guide(marginalGuide as Guide)).toContain(`À ${money(45000)}, le taux est le même${NBSP}: une cotisation REER ou CELIAPP de ${money(3000)} fait donc économiser environ ${money(721.5)}.`);
  });
  it('the deductions and credits section uses the engine and the federal rate', () => {
    // 600 x 24,05 % = 144,30; 6 000 x 14 % = 840; 1 501 x 14 % = 210,14
    expect(deductionSavings(emp('ON', 45000), 600)).toBeCloseTo(144.3, 2);
    expect(reduce).toContain(`Avec un salaire de ${money(45000)} en Ontario, ${money(600)} de cotisations font économiser environ ${money(144.3)}.`);
    const low = BRACKETS[2026].federal.brackets[0][1];
    expect(reduce).toContain(`Des frais de scolarité de ${money(6000)} réduisent votre impôt fédéral de ${money(6000 * low)} (14${NBSP}%)`);
    expect(reduce).toContain(`sur un maximum de ${money(fed.canadaEmploymentAmount)} de paie pour 2026, soit environ ${money(fed.canadaEmploymentAmount * low)} de moins d’impôt fédéral`);
  });
  it('states the rules the CRA states (G2, G3, G5, G10)', () => {
    for (const text of [reduce, guide(rrspVsFhsa as Guide)]) {
      expect(text).toContain(`vous ne pouvez pas déduire ces ${money(2000)} tant que de nouveaux droits ne les couvrent pas`);
      expect(text).toContain('la règle des 89 jours de l’ARC');
      expect(text).toContain('n’est généralement pas imposé au Canada, même quand vous le retirez');
      expect(text).not.toMatch(/la croissance et les retraits sont libres d’impôt/);
    }
    expect(guide(rrspVsFhsa as Guide)).toContain('de la 15e année suivant l’ouverture de votre premier CELIAPP');
  });
});

describe('French guides: each account in its one plain sentence, where the guide first names it (plain-language pass, 2026-12-14)', () => {
  /** The paragraphs, list items, quotes and table cells of a guide's body, in order, as plain text. Headings aside. */
  const blocks = (body: string) => body.replace(/<h[23]\b[^>]*>[\s\S]*?<\/h[23]>/g, '\n').split(/<\/?(?:p|li|ul|ol|blockquote|td|th|tr|table|thead|tbody|div)\b[^>]*>/)
    .map((b) => b.replace(/<[^>]+>/g, ' ').replace(/[ \t\r\n]+/g, ' ').trim()).filter(Boolean);
  const first = (body: string, name: RegExp) => blocks(body).find((b) => name.test(b)) ?? '';
  const cases: [string, Guide, ('rrsp' | 'fhsa' | 'tfsa')[]][] = [
    ['REER ou CELIAPP', rrspVsFhsa as Guide, ['rrsp', 'fhsa', 'tfsa']],
    ['réduire son impôt', reduceGuide as Guide, ['rrsp', 'fhsa', 'tfsa']],
    ['taux marginal d’imposition', marginalGuide as Guide, ['rrsp', 'fhsa']],
  ];
  // « CELI » is the start of « CELIAPP »: the word boundary keeps them apart
  const NAME = { rrsp: /\bREER\b/, fhsa: /\bCELIAPP\b/, tfsa: /\bCELI\b/ };
  for (const [name, g, accounts] of cases) {
    it(`${name}: the first paragraph that names an account says what it is`, () => {
      for (const a of accounts) {
        expect(first(g.body, NAME[a]), `${name}: ${a}`).toContain(saidFirst(ACCOUNTS[a]));
        // and the guide says the rest of the definition, how the account is taxed, further down
        for (const s of ACCOUNTS[a].split(/(?<=\.) /)) expect(g.body, `${name}: ${a}`).toContain(s);
      }
    });
  }
  it('the guides index gives the three sentences before its own words name an account', () => {
    const t = guidesCopy.index;
    expect(t.accounts).toEqual([ACCOUNTS.rrsp, ACCOUNTS.tfsa, ACCOUNTS.fhsa].map(saidFirst));
    for (const s of [t.lede(2026), t.startH, t.startLede]) expect(s).not.toMatch(/\b(REER|CELI|CELIAPP)\b/);
  });
});

describe('French guides: written the French way', () => {
  const FRENCH_PATHS = new Set(Object.values(ROUTES));
  for (const [name, fr, en] of PAIRS) {
    const all = [fr.title, fr.description, fr.crumb, fr.h1, guide(fr)].join(' ');
    it(`${name}: same date, same questions and the same next-step place as the English guide`, () => {
      expect(fr.updated).toBe(en.updated);
      expect(fr.faq.length).toBe(en.faq.length);
      expect(fr.body.split('<!--next-step-->').length).toBe(en.body.split('<!--next-step-->').length);
      expect(fr.title.endsWith(' | MapleSavings')).toBe(true);
      expect(fr.title.length).toBeLessThanOrEqual(60);
      expect(fr.description.length).toBeGreaterThanOrEqual(120);
      expect(fr.description.length).toBeLessThanOrEqual(158);
    });
    it(`${name}: no English-formatted figure, nothing undefined`, () => {
      expect(all).not.toMatch(/\$\d/); // "$85,000"
      expect(all).not.toMatch(/\d,\d{3}(?!\d)/); // "85,000"
      expect(all).not.toMatch(/\d\.\d/); // "29.65"
      expect(all).not.toMatch(/\d \d{3}(?!\d)/); // a group split by an ordinary space, which can wrap
      expect(all).not.toMatch(/undefined|NaN|\[object/);
    });
    it(`${name}: a non-breaking space before : ; ? ! % $ and inside « »`, () => {
      expect(all).not.toMatch(/\S [:;?!%$»]/);
      expect(all).not.toMatch(/« /);
      expect(all).not.toMatch(/[^\s >(]([;?!%»])/); // nothing glued to them either
    });
    it(`${name}: links stay on the French side`, () => {
      const hrefs = [...`${fr.body} ${fr.faq.map((f) => f.a).join(' ')}`.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) {
        if (href.startsWith('https://')) {
          expect(href).not.toMatch(/\/en\//);
          continue;
        }
        expect(FRENCH_PATHS.has(href.replace(/#.*$/, ''))).toBe(true);
      }
    });
  }
});
