// The privacy policy, the terms of use and the methodology in French (src/copy/{privacy,terms,methodology}.*.ts).
// What a compliance reviewer reads: the French must say what the English says. These tests hold it to the same
// structure (as many clauses, items, links, code samples and emphasis as the English), the same figures (each
// figure the English uses, the French uses as often), the legal vocabulary of Quebec law, French typography,
// and no English or "undefined" left.
import { describe, expect, it } from 'vitest';
import { link } from '../src/lib/i18n';
import { formatter } from '../src/lib/i18n/format';
import { en as privacyEn, type PrivacyArgs } from '../src/copy/privacy.en';
import { fr as privacyFr } from '../src/copy/privacy.fr';
import { en as termsEn, termsBody, type TermsArgs } from '../src/copy/terms.en';
import { fr as termsFr } from '../src/copy/terms.fr';
import { en as methodEn, type MethodologyArgs } from '../src/copy/methodology.en';
import { fr as methodFr } from '../src/copy/methodology.fr';

const NBSP = ' ';

/** Every string of a copy object, functions called with `x`. */
function strings(copy: unknown, x: unknown): string[] {
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === 'function') walk((v as (a: unknown) => unknown)(x));
    else if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(copy);
  return out;
}

/** Each figure argument as a token that can be counted in the output. */
function tokens<T extends object>(keys: (keyof T)[]): T {
  return Object.fromEntries(keys.map((k) => [k, `⟦${String(k)}⟧`])) as T;
}
const count = (text: string, s: string) => text.split(s).length - 1;
const tags = (html: string, tag: string) => count(html, `<${tag}`);

const L = (lang: 'en' | 'fr') => (to: string) => link(lang, to);
const EMAIL = 'contact@maplesavings.ca';

const privacyX = (lang: 'en' | 'fr'): PrivacyArgs => ({
  L: L(lang), email: EMAIL, vercelHours: 24, retentionMonths: 13, replyDays: 30,
  caiUrl: 'https://www.cai.gouv.qc.ca/', opcUrl: lang === 'fr' ? 'https://www.priv.gc.ca/fr/' : 'https://www.priv.gc.ca/',
});
const termsX = (lang: 'en' | 'fr'): TermsArgs => ({ L: L(lang), email: EMAIL });

const METHOD_KEYS: (keyof MethodologyArgs)[] = [
  'year', 'firstYear', 'ratesChecked', 'cppFrom', 'cppTo', 'cppRate', 'qppRate', 'cpp2Rate', 'cpp2To', 'eiRate', 'eiMax', 'eiQuebecRate',
  'qpipRate', 'qpipMax', 'bpaMax', 'bpaMin', 'bpaFrom', 'bpaTo', 'employmentAmount', 'abatement', 'step', 'surtaxLow', 'surtaxLowOver',
  'surtaxHigh', 'surtaxHighOver', 'workerMax', 'bcMax', 'mbFrom', 'mbTo', 'peiAge', 'peiBase', 'peiSenior', 'seniorAge', 'peiRate', 'peiOver',
  'qcTuition', 'abDonation', 'donationBand', 'giftsCap', 'yearEnd', 'testLow', 'testHigh', 'onTop', 'ON', 'QC', 'BC', 'MB', 'YT', 'PE',
];

/** The French copy as a reader sees it, with real figures. */
function frenchMethodX(): MethodologyArgs {
  const F = formatter('fr');
  return {
    year: 2026, firstYear: 2024, ratesChecked: F.longDate('2026-12-08'), cppFrom: F.money(3500), cppTo: F.money(74600), cppRate: F.pct(0.0595, 2),
    qppRate: F.pct(0.063, 2), cpp2Rate: F.pct(0.04), cpp2To: F.money(85000), eiRate: F.pct(0.0163, 2), eiMax: F.money(68900), eiQuebecRate: F.pct(0.013, 2),
    qpipRate: F.pct(0.0043, 3), qpipMax: F.money(103000), bpaMax: F.money(16452), bpaMin: F.money(14829), bpaFrom: F.money(181440), bpaTo: F.money(258482),
    employmentAmount: F.money(1501), abatement: F.pct(0.165), step: F.money(100), surtaxLow: F.pct(0.2), surtaxLowOver: F.money(5818), surtaxHigh: F.pct(0.36),
    surtaxHighOver: F.money(7446), workerMax: F.money(1450), bcMax: F.money(690), mbFrom: F.money(200000), mbTo: F.money(400000), peiAge: 19, peiBase: F.money(350),
    peiSenior: F.money(250), seniorAge: 65, peiRate: F.pct(0.05), peiOver: F.money(23000), qcTuition: F.pct(0.08), abDonation: F.pct(0.6), donationBand: F.money(200),
    giftsCap: F.pct(0.75), yearEnd: F.monthDay('2026-12-31'), testLow: F.money(40000), testHigh: F.money(75000), onTop: F.pct(0.5353, 2),
    ON: 'Ontario', QC: 'Québec', BC: 'Colombie-Britannique', MB: 'Manitoba', YT: 'Yukon', PE: 'Île-du-Prince-Édouard',
  };
}

const frenchAll = () => [
  ...strings(privacyFr, privacyX('fr')),
  ...strings(termsFr, termsX('fr')),
  termsBody(termsFr, termsX('fr')),
  ...strings(methodFr, frenchMethodX()),
];

describe('the French says what the English says', () => {
  it('terms: the same clauses, in the same order, with the same links and emphasis', () => {
    const e = termsEn.clauses(termsX('en'));
    const f = termsFr.clauses(termsX('fr'));
    expect(f.length).toBe(e.length);
    e.forEach((c, i) => {
      for (const tag of ['a', 'strong']) expect(tags(f[i].p, tag), `${f[i].h}: <${tag}>`).toBe(tags(c.p, tag));
    });
    expect(tags(termsFr.short, 'strong')).toBe(tags(termsEn.short, 'strong'));
    // The page's markup is the same in both languages: only the words differ
    const skeleton = (html: string) => html.replace(/>[^<]*</g, '><');
    expect(skeleton(termsBody(termsFr, termsX('fr'))).replace(/href="[^"]*"/g, '')).toBe(skeleton(termsBody(termsEn, termsX('en'))).replace(/href="[^"]*"/g, ''));
  });

  it('terms: the estimate line every calculator shows, and links to French pages', () => {
    const body = termsBody(termsFr, termsX('fr'));
    expect(body).toContain('<strong>Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.</strong>');
    expect(body).toContain('href="/fr/methodologie/"');
    expect(body).toContain('href="/fr/divulgation/"');
    expect(body).toContain(`href="mailto:${EMAIL}"`);
    // Liability and governing law keep every element of the English clause
    const liability = termsFr.clauses(termsX('fr')).find((c) => c.h === 'Limitation de responsabilité')!.p;
    for (const s of ['Dans toute la mesure permise par la loi applicable', 'perte de profits', 'pénalités fiscales', 'frais d’intérêts', 'pertes de placement', 'à vos propres risques', 'seul responsable']) {
      expect(liability, s).toContain(s);
    }
    const law = termsFr.clauses(termsX('fr')).find((c) => c.h === 'Loi applicable')!.p;
    expect(law).toContain('régies par les lois applicables au Canada');
    expect(law).toContain('les autres dispositions demeurent en vigueur');
  });

  it('privacy: the same sections, items, links, code samples and emphasis', () => {
    const e = privacyEn;
    const f = privacyFr;
    expect(Object.keys(f)).toEqual(Object.keys(e));
    const ex = privacyX('en');
    const fx = privacyX('fr');
    const pairs: [string, string][] = [
      [e.short, f.short], [e.inputs.p, f.inputs.p], [e.session.p, f.session.p], [e.share.p, f.share.p], [e.cookies.p, f.cookies.p],
      [e.cookies.cloudflare, f.cookies.cloudflare], [e.hosting.p, f.hosting.p], [e.stats.p, f.stats.p], [e.stats.after, f.stats.after],
      [e.fonts.p, f.fonts.p], [e.wealthsimple.p(ex), f.wealthsimple.p(fx)], [e.email.p(ex), f.email.p(fx)], [e.rights.p(ex), f.rights.p(fx)],
      ...e.stats.items(ex).map((s, i): [string, string] => [s, f.stats.items(fx)[i]]),
    ];
    expect(f.stats.items(fx).length).toBe(e.stats.items(ex).length);
    for (const [en, fr] of pairs) {
      for (const tag of ['a', 'code', 'strong']) expect(tags(fr, tag), `${fr.slice(0, 60)}: <${tag}>`).toBe(tags(en, tag));
      // the same code samples, character for character
      expect(fr.match(/<code>[^<]*<\/code>/g) ?? []).toEqual(en.match(/<code>[^<]*<\/code>/g) ?? []);
    }
  });

  it('privacy: the figures, the cookie and the legal names of Quebec and federal law', () => {
    const all = strings(privacyFr, privacyX('fr')).join(' ');
    for (const s of [`24${NBSP}heures`, `13${NBSP}mois`, `30${NBSP}jours`, '<code>cf_clearance</code>', 'pendant au plus un an']) expect(all, s).toContain(s);
    for (const s of [
      'Loi sur la protection des renseignements personnels dans le secteur privé',
      `RLRQ, c.${NBSP}P-39.1`,
      'Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE)',
      'La personne responsable de la protection des renseignements personnels',
      'Commission d’accès à l’information du Québec',
      'Commissariat à la protection de la vie privée du Canada',
      'journal des visites',
      'stockage de session',
      'stockage local',
      'témoin (cookie)',
      'rectifier',
      'retirer votre consentement',
    ]) expect(all, s).toContain(s);
    expect(all).toContain('href="https://www.priv.gc.ca/fr/"');
    expect(all).toContain('href="/fr/divulgation/"');
  });

  it('methodology: every figure the English uses, the French uses as often', () => {
    const x = tokens<MethodologyArgs>(METHOD_KEYS);
    const e = strings(methodEn, x).join(' ');
    const f = strings(methodFr, x).join(' ');
    for (const k of METHOD_KEYS) {
      // The French title and description name the year; the English description does too, the English title doesn't
      const extra = k === 'year' ? 1 : 0;
      expect(count(f, `⟦${k}⟧`), k).toBe(count(e, `⟦${k}⟧`) + extra);
    }
    for (const part of ['sources', 'steps', 'provinces', 'omitted'] as const) {
      const ei = methodEn[part].items(x);
      const fi = methodFr[part].items(x);
      expect(fi.length, part).toBe(ei.length);
      ei.forEach((s, i) => expect(tags(fi[i], 'strong'), `${part} ${i}`).toBe(tags(s, 'strong')));
    }
  });
});

describe('French as a reader sees it', () => {
  const visible = frenchAll().map((s) => s.replace(/<code>[^<]*<\/code>/g, 'CODE').replace(/<[^>]+>/g, ''));
  const text = visible.join('\n');

  it('no undefined, NaN, token or English-formatted figure', () => {
    for (const s of ['undefined', 'NaN', '⟦', '[object']) expect(text).not.toContain(s);
    expect(text).not.toMatch(/\$\d/); // "$60,000"
    expect(text).not.toMatch(/\d,\d{3}(?!\d| %)/); // "60,000" ("0,430 %" is a French rate)
    expect(text).not.toMatch(/\d\.\d+\s?%/); // "5.5%"
    expect(text).not.toMatch(/\b(January|February|March|April|June|July|August|September|October|November|December)\b/);
  });

  it('no English left (product and signal names aside)', () => {
    const names = /Global Privacy Control|Do Not Track|Vercel Web Analytics|Cloudflare Web Analytics|Google Analytics|Bricolage Grotesque/g;
    const t = text.replace(names, '');
    for (const word of [' the ', ' and ', ' of ', ' you ', ' your ', 'Estimates', 'Privacy', 'Terms', 'Methodology', 'CRA', 'RRSP', 'FHSA', 'TFSA', 'CPP', 'QPP', 'QPIP', 'PIPEDA', 'Notice of Assessment', 'Short version', 'Fall Statement']) {
      expect(t, word).not.toContain(word);
    }
  });

  it('typography: a non-breaking space before : ; ? ! %, inside « », and the curly apostrophe', () => {
    for (const s of visible) {
      expect(s, s).not.toMatch(/ [:;?!%»]/);
      expect(s, s).not.toMatch(/« /);
      expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ0-9)][:;?!](?:\s|$)/);
      expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/);
    }
  });

  it('titles and descriptions sized for search results', () => {
    const x = frenchMethodX();
    const pages = [
      { title: privacyFr.title, description: privacyFr.description },
      { title: termsFr.title, description: termsFr.description },
      { title: methodFr.title(x), description: methodFr.description(x) },
    ];
    for (const p of pages) {
      expect(`${p.title} | MapleSavings`.length, p.title).toBeLessThanOrEqual(60);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(120);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
    }
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
  });
});
