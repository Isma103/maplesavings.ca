// The two-language plumbing (src/lib/i18n): addresses, the switch between languages, and how each
// language writes money, rates, dates and typed amounts. Plus the French copy's typography and the
// referral terms, which must say in French every condition the English says.
import { describe, expect, it } from 'vitest';
import { alternate, englishPath, langOf, link, pickLang } from '../src/lib/i18n';
import { formatter, parseMoney } from '../src/lib/i18n/format';
import { ROUTES } from '../src/lib/i18n/routes';
import { countdown, shortDay } from '../src/lib/dated';
import { REFERRAL, REFERRAL_CODE, CDIC_LIMIT, referralCopy, calculators, provinceLinks, nav, provinceName, siteDescription, SITE } from '../src/lib/site';
import { RATES_CHECKED, RATES_CHECKED_ON, CURRENT_YEAR } from '../src/lib/tax/params';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';
import { fr as aboutFr } from '../src/copy/about.fr';
import type { AboutArgs } from '../src/copy/about.en';
import { fr as disclosureFr } from '../src/copy/disclosure.fr';
import type { DisclosureArgs } from '../src/copy/disclosure.en';

const NBSP = ' ';
const en = formatter('en');
const fr = formatter('fr');
const at = (iso: string) => new Date(`${iso}T12:00:00`);

describe('addresses', () => {
  it('langOf: French under /fr/, English everywhere else', () => {
    expect(langOf('/fr/')).toBe('fr');
    expect(langOf('/fr')).toBe('fr');
    expect(langOf('/fr/a-propos/')).toBe('fr');
    expect(langOf('/')).toBe('en');
    expect(langOf('/about/')).toBe('en');
    expect(langOf('/fraud/')).toBe('en');
  });

  it('link: English paths unchanged, French paths from the route map, query and hash kept', () => {
    expect(link('en', '/fhsa-calculator/#room')).toBe('/fhsa-calculator/#room');
    expect(link('fr', '/')).toBe('/fr/');
    expect(link('fr', '/#plan')).toBe('/fr/#plan');
    expect(link('fr', '/fhsa-calculator/#room')).toBe('/fr/calculateur-celiapp/#room');
    expect(link('fr', '/take-home-pay/?income=60000')).toBe('/fr/salaire-net/?income=60000');
    expect(link('fr', '/blog/rrsp-deadline/?a=1#when')).toBe('/fr/guides/date-limite-reer/?a=1#when');
    expect(link('fr', '/quebec/')).toBe('/fr/quebec/');
    expect(link('fr', '/bc/')).toBe('/fr/colombie-britannique/');
    expect(link('fr', 'mailto:contact@maplesavings.ca')).toBe('mailto:contact@maplesavings.ca');
    expect(link('fr', 'https://www.wealthsimple.com/invite/E7IMSP')).toBe('https://www.wealthsimple.com/invite/E7IMSP');
  });

  it('link: a page with no French address stops the build', () => {
    expect(() => link('fr', '/no-such-page/')).toThrow(/no French page for \/no-such-page\//);
    expect(() => link('fr', '/about')).toThrow();
  });

  it('alternate: each page and its twin, both ways; none for a path that is not a page', () => {
    expect(alternate('/about/')).toEqual({ lang: 'fr', href: '/fr/a-propos/' });
    expect(alternate('/fr/a-propos/')).toEqual({ lang: 'en', href: '/about/' });
    expect(alternate('/')).toEqual({ lang: 'fr', href: '/fr/' });
    expect(alternate('/fr/')).toEqual({ lang: 'en', href: '/' });
    expect(alternate('/fr/guides/reer-ou-celiapp/')).toEqual({ lang: 'en', href: '/blog/rrsp-vs-fhsa/' });
    expect(alternate('/404/')).toBeUndefined();
    expect(alternate('/fr/nulle-part/')).toBeUndefined();
    for (const [enPath, frPath] of Object.entries(ROUTES)) {
      expect(alternate(enPath)?.href).toBe(frPath);
      expect(alternate(frPath)?.href).toBe(enPath);
      expect(englishPath(frPath)).toBe(enPath);
    }
  });

  it('pickLang picks the copy of the language', () => {
    expect(pickLang('en', 'a', 'b')).toBe('a');
    expect(pickLang('fr', 'a', 'b')).toBe('b');
  });
});

describe('formatter', () => {
  it('money: "$60,000" / "60 000 $" with non-breaking spaces; negatives', () => {
    expect(en.money(60000)).toBe('$60,000');
    expect(fr.money(60000)).toBe(`60${NBSP}000${NBSP}$`);
    expect(en.money(-500)).toBe('-$500');
    expect(fr.money(-500)).toBe(`-500${NBSP}$`);
    expect(en.money(1234567.6)).toBe('$1,234,568');
    expect(fr.money(1234567.6)).toBe(`1${NBSP}234${NBSP}568${NBSP}$`);
    expect(en.money(0)).toBe('$0');
    expect(fr.money(0)).toBe(`0${NBSP}$`);
    expect(fr.money(-0.4)).toBe(`0${NBSP}$`);
  });

  it('cents', () => {
    expect(en.cents(1234.56)).toBe('$1,234.56');
    expect(fr.cents(1234.56)).toBe(`1${NBSP}234,56${NBSP}$`);
    expect(en.cents(-5.5)).toBe('-$5.50');
    expect(fr.cents(0.999)).toBe(`1,00${NBSP}$`);
  });

  it('pct and points: "5.5%" / "5,5 %"; a trailing ".0" dropped, two decimals kept', () => {
    expect(en.pct(0.055)).toBe('5.5%');
    expect(fr.pct(0.055)).toBe(`5,5${NBSP}%`);
    expect(en.pct(0.05)).toBe('5%');
    expect(fr.pct(0.05)).toBe(`5${NBSP}%`);
    expect(en.pct(0.05, 2)).toBe('5.00%');
    expect(fr.pct(0.0525, 2)).toBe(`5,25${NBSP}%`);
    expect(en.points(29.65)).toBe('29.7%');
    expect(fr.points(29.65)).toBe(`29,7${NBSP}%`);
    expect(fr.points(12, 0)).toBe(`12${NBSP}%`);
  });

  it('k: chart axes, "$1.5k" / "1,5 k$"', () => {
    expect(en.k(1500)).toBe('$1.5k');
    expect(fr.k(1500)).toBe(`1,5${NBSP}k$`);
    expect(en.k(60000)).toBe('$60k');
    expect(fr.k(60000)).toBe(`60${NBSP}k$`);
    expect(en.k(800)).toBe('$800');
    expect(fr.k(800)).toBe(`800${NBSP}$`);
  });

  it('digits and num', () => {
    expect(en.digits(60000)).toBe('60,000');
    expect(fr.digits(60000)).toBe(`60${NBSP}000`);
    expect(en.digits(0)).toBe('');
    expect(fr.digits(0)).toBe('');
    expect(en.num(1234)).toBe('1,234');
    expect(fr.num(1234)).toBe(`1${NBSP}234`);
    expect(fr.num(-1234)).toBe(`-1${NBSP}234`);
  });

  it('dates: "March 1, 2027" / "1er mars 2027"', () => {
    expect(en.longDate('2027-03-01')).toBe('March 1, 2027');
    expect(fr.longDate('2027-03-01')).toBe('1er mars 2027');
    expect(en.longDate('2026-12-08')).toBe('December 8, 2026');
    expect(fr.longDate('2026-12-08')).toBe('8 décembre 2026');
    expect(en.monthDay('2026-12-31')).toBe('December 31');
    expect(fr.monthDay('2026-12-31')).toBe('31 décembre');
    expect(fr.monthDay('2027-03-01')).toBe('1er mars');
    expect(en.shortDay('2026-12-31')).toBe('Dec 31');
    expect(fr.shortDay('2026-12-31')).toBe('31 déc.');
    expect(fr.shortDay('2027-02-01')).toBe('1er févr.');
    expect(en.month(3)).toBe('March');
    expect(fr.month(8)).toBe('août');
  });

  it('dated helpers in French', () => {
    expect(shortDay('2026-12-31')).toBe('Dec 31');
    expect(shortDay('2026-12-31', 'fr')).toBe('31 déc.');
    expect(countdown('2026-12-31', at('2026-12-02'))).toBe('29 days left');
    expect(countdown('2026-12-31', at('2026-12-02'), 'fr')).toBe('il reste 29 jours');
    expect(countdown('2026-12-31', at('2026-12-30'), 'fr')).toBe('il reste 1 jour');
    expect(countdown('2026-12-31', at('2026-12-31'), 'fr')).toBe('c’est le dernier jour');
    expect(countdown('2026-12-31', at('2027-01-01'), 'fr')).toBeNull();
  });
});

describe('parseMoney', () => {
  it('reads French typing', () => {
    expect(parseMoney('60 000', 'fr')).toBe(60000);
    expect(parseMoney(`60${NBSP}000`, 'fr')).toBe(60000);
    expect(parseMoney('60 000', 'fr')).toBe(60000);
    expect(parseMoney('60 000 $', 'fr')).toBe(60000);
    expect(parseMoney(`60${NBSP}000${NBSP}$`, 'fr')).toBe(60000);
    expect(parseMoney('62,5k', 'fr')).toBe(62500);
    expect(parseMoney('62,5 k$', 'fr')).toBe(62500);
    expect(parseMoney('1 234,56', 'fr')).toBe(1234.56);
    expect(parseMoney('60,000', 'fr')).toBe(60000);
    expect(parseMoney('1,234,567', 'fr')).toBe(1234567);
    expect(parseMoney('1,234.56', 'fr')).toBe(1234.56);
    expect(parseMoney('5,5', 'fr')).toBe(5.5);
    expect(parseMoney('60k', 'fr')).toBe(60000);
    expect(parseMoney('', 'fr')).toBe(0);
    expect(parseMoney('abc', 'fr')).toBe(0);
    expect(parseMoney('9 999 999 999', 'fr')).toBe(1_000_000_000);
  });

  it('reads points that group digits the European way (CODE-06)', () => {
    expect(parseMoney('1.234,56', 'fr')).toBe(1234.56);
    expect(parseMoney('1.234.567', 'fr')).toBe(1234567);
    expect(parseMoney('60.000', 'fr')).toBe(60000);
    expect(parseMoney('60.000 $', 'fr')).toBe(60000);
    expect(parseMoney('1.234.567,5', 'fr')).toBe(1234567.5);
    // A point that is not followed by exactly three digits stays a decimal mark
    expect(parseMoney('1.5', 'fr')).toBe(1.5);
    expect(parseMoney('12.50', 'fr')).toBe(12.5);
    expect(parseMoney('60.0005', 'fr')).toBe(60.0005);
    expect(parseMoney('0.500', 'fr')).toBe(0.5);
    // English is unchanged: the point is always a decimal mark there
    expect(parseMoney('60.000')).toBe(60);
    expect(parseMoney('1.234')).toBe(1.234);
  });

  it('reads English typing as it always has', () => {
    expect(parseMoney('60,000')).toBe(60000);
    expect(parseMoney('60k')).toBe(60000);
    expect(parseMoney('62.5k')).toBe(62500);
    expect(parseMoney('62,5k')).toBe(62500);
    expect(parseMoney('$1,234.56')).toBe(1234.56);
    expect(parseMoney('60 000')).toBe(60000);
    expect(parseMoney('60k$')).toBe(60);
    expect(parseMoney('')).toBe(0);
    expect(parseMoney('1.2.3')).toBe(0);
  });
});

describe('dates kept in two forms agree', () => {
  it('RATES_CHECKED and RATES_CHECKED_ON are the same day', () => {
    expect(en.longDate(RATES_CHECKED_ON)).toBe(RATES_CHECKED);
  });
  it('REFERRAL.termsChecked is REFERRAL.termsCheckedOn in words', () => {
    expect(REFERRAL.termsChecked).toBe(en.longDate(REFERRAL.termsCheckedOn));
    expect(referralCopy('fr').termsChecked).toBe(fr.longDate(REFERRAL.termsCheckedOn));
  });
});

describe('shared data in two languages', () => {
  it('calculators, provinces and navigation link to pages of their own language', () => {
    for (const lang of ['en', 'fr'] as const) {
      for (const item of [...calculators(lang), ...provinceLinks(lang), ...nav(lang)]) {
        expect(langOf(item.href), item.href).toBe(lang);
      }
    }
    expect(calculators('fr').map((c) => c.href)).toEqual(calculators('en').map((c) => ROUTES[c.href]));
    expect(provinceName('fr', 'BC')).toBe('Colombie-Britannique');
    expect(provinceName('fr', 'PE')).toBe('Île-du-Prince-Édouard');
    expect(provinceName('en', 'NL')).toBe('Newfoundland and Labrador');
    expect(SITE.description).toBe(siteDescription('en'));
    expect(siteDescription('fr')).toContain(String(CURRENT_YEAR));
  });

  it('the referral terms in French state every figure and condition the English states', () => {
    const t = referralCopy('fr');
    const all = [t.before, t.finePrint, t.lead, ...t.conditions, t.disclosureShort, ...t.faq.flatMap((f) => [f.q, f.a])].join(' ');
    expect(t.before).toBe(`Ceci est notre lien de parrainage${NBSP}: MapleSavings reçoit une prime si vous ouvrez et approvisionnez un compte par ce lien.`);
    for (const s of [fr.money(REFERRAL.bonusMin), fr.money(REFERRAL.bonusMax), ...REFERRAL.bonusUsual.map((n) => fr.money(n)), fr.pct(REFERRAL.bonusUsualShare), fr.money(REFERRAL.minDeposit), `${REFERRAL.fundingDays}${NBSP}jours`, `${REFERRAL.claimDays}${NBSP}jours`, `${REFERRAL.holdDays}${NBSP}jours`, `${REFERRAL.codeDays}${NBSP}jours`, `${REFERRAL.supportDays}${NBSP}jours`, REFERRAL_CODE, fr.money(CDIC_LIMIT)]) {
      expect(all, s).toContain(s);
    }
    const conditions = t.conditions.join(' ');
    for (const s of ['nouveau client', 'résider au Canada', 'âge de la majorité', 'compte chèques', 'elle expire', 'incidences fiscales', 'feuillet fiscal', 'non enregistré']) {
      expect(conditions, s).toContain(s);
    }
    for (const s of [t.lead, t.finePrint]) expect(s).toContain('provenant de l’extérieur de Wealthsimple');
    expect(all).toContain('Les conditions de Wealthsimple s’appliquent et peuvent changer.');
    expect(t.termsUrl).toBe(REFERRAL.termsUrlFr);
    expect(t.termsUrl).toContain('/hc/fr-ca/');
    // The same number of conditions and answers as in English
    expect(t.conditions.length).toBe(referralCopy('en').conditions.length);
    expect(t.faq.length).toBe(referralCopy('en').faq.length);
  });
});

/** Every string a French copy file produces, with sample arguments. */
function frenchStrings(): string[] {
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  const L = (to: string) => link('fr', to);
  const about: AboutArgs = { L, email: 'contact@maplesavings.ca', provinces: 13, ratesChecked: fr.longDate('2026-12-08'), checks: 200, nextYear: 2027, limitsAdded: fr.longDate('2026-12-01'), since: `${fr.month(6)} 2026` };
  const disclosure: DisclosureArgs = { ...REFERRAL, L, F: fr, code: REFERRAL_CODE, checked: fr.longDate('2026-12-08'), termsUrl: REFERRAL.termsUrlFr, arrangementUrl: 'https://www.wealthsimple.com/fr-ca/legal/referral-arrangement-disclosure' };
  const call = (v: unknown, arg: unknown): unknown => {
    if (typeof v === 'function') return (v as (...a: unknown[]) => unknown)(arg, arg, arg);
    if (Array.isArray(v)) return v.map((x) => call(x, arg));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, call(x, arg)]));
    return v;
  };
  walk(call(aboutFr, about));
  walk(call(disclosureFr, disclosure));
  walk(call(chromeFr, 2026));
  const ref = referralCopy('fr');
  walk(ref);
  walk(calculators('fr'));
  walk(nav('fr'));
  return out.filter(Boolean);
}

describe('French typography (docs/FRENCH.md)', () => {
  const strings = frenchStrings().map((s) => s.replace(/<[^>]+>/g, ''));
  it('a non-breaking space, never an ordinary one, before : ; ? ! % $ and k$', () => {
    for (const s of strings) expect(s, s).not.toMatch(/ [:;?!%$]/);
    for (const s of strings) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ0-9)][:;?!](?:\s|$)/);
  });
  it('the curly apostrophe, never the straight one, in text', () => {
    for (const s of strings) expect(s, s).not.toMatch(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/);
  });
  it('no English chrome left in the French chrome', () => {
    const text = strings.join(' ');
    for (const word of ['Skip to content', 'Calculators', 'Keep going', 'Questions people ask', 'Open a Wealthsimple account', 'How the referral works', 'Updated', 'Home']) {
      expect(text).not.toContain(word);
    }
  });
  it('the English chrome is still English', () => {
    expect(chromeEn.base.skip).toBe('Skip to content');
    expect(chromeEn.header.switchTo).toEqual({ code: 'FR', name: 'Français' });
    expect(chromeFr.header.switchTo).toEqual({ code: 'EN', name: 'English' });
  });
});
