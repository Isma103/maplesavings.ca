// The referral terms the site states beside every button, in both languages, after the compliance review of
// 2026-12-08 (findings C1, C4, C6, C7, C9, C14): which accounts count, the fees, transfer-out fees, the CDIC
// limit and who earns the bonus. Every figure comes from REFERRAL (src/lib/site.ts) through the formatter.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { REFERRAL, CDIC_LIMIT, AUTHOR, ORG_ID, referralCopy } from '../src/lib/site';
import { formatter } from '../src/lib/i18n/format';
import { faqLd, authorLd, plainAnswer } from '../src/lib/schema';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';

const NBSP = ' ';
const all = (lang: 'en' | 'fr') => {
  const t = referralCopy(lang);
  return [t.before, t.finePrint, t.lead, ...t.conditions, t.disclosureShort, ...t.faq.flatMap((f) => [f.q, f.a])].join(' ');
};

describe('which accounts the $100 has to go into (C1)', () => {
  it('English: the four account types of the terms, and the Registered Savings Account is only "not on the list"', () => {
    const t = referralCopy('en');
    for (const s of [t.lead, t.finePrint]) expect(s).toContain('into a self-directed, managed, crypto or chequing account');
    expect(t.finePrint).toContain('within 30 days (what you withdraw in those 30 days is subtracted)');
    expect(referralCopy('fr').finePrint).toContain(`(ce que vous retirez pendant ces 30${NBSP}jours est soustrait)`);
    expect(t.faq.map((f) => f.a).join(' ')).toContain('what you take back out in those 30 days is subtracted');
    expect(t.conditions.join(' ')).toContain('self-directed investing (Wealthsimple Trade), managed investing, crypto or chequing');
    expect(t.conditions.join(' ')).toContain('Registered Savings Account, the cash-only option for an RRSP, TFSA or FHSA, isn’t on that list');
    expect(all('en')).not.toMatch(/exclud/i);
    expect(all('en')).not.toContain('keep it as cash');
    expect(t.faq.find((f) => f.q.startsWith('Do I need'))!.a).toContain('In a self-directed account you can leave the money as cash while you learn');
  });

  it('French: Wealthsimple’s own names for the accounts (Courtage, Placements gérés, Crypto, chèques)', () => {
    const t = referralCopy('fr');
    for (const s of [t.lead, t.finePrint]) expect(s).toContain('vers un compte Courtage, Placements gérés, Crypto ou chèques');
    expect(t.conditions.join(' ')).toContain('Wealthsimple Courtage (placement autogéré), Placements gérés, Crypto ou compte chèques');
    expect(t.conditions.join(' ')).toContain('ne figure pas sur cette liste');
    expect(all('fr')).not.toMatch(/exclu/i);
    expect(t.faq.find((f) => f.q.startsWith('Faut-il'))!.a).toContain('Dans un compte autogéré, vous pouvez garder l’argent en espèces');
  });
});

describe('fees and transfer-out fees (C4, C6)', () => {
  it('states the managed fee range and the US-trade conversion fee from REFERRAL, in each language’s format', () => {
    for (const lang of ['en', 'fr'] as const) {
      const F = formatter(lang);
      const t = referralCopy(lang);
      const fee = `${F.pct(REFERRAL.managedFeeMin)}`;
      expect(t.finePrint, lang).toContain(fee);
      expect(t.finePrint, lang).toContain(F.pct(REFERRAL.managedFeeMax));
      const c = t.conditions.join(' ');
      for (const s of [F.pct(REFERRAL.managedFeeMin), F.pct(REFERRAL.managedFeeMax), F.pct(REFERRAL.usTradeFxFee), F.money(REFERRAL.transferFeeRefundMin)]) expect(c, `${lang} ${s}`).toContain(s);
    }
    // The figures as people read them, so a wrong share in REFERRAL can't pass unnoticed
    expect(referralCopy('en').conditions.join(' ')).toContain('0.2% to 0.5% of the balance');
    expect(referralCopy('en').conditions.join(' ')).toContain('a 1.5% currency conversion fee');
    expect(referralCopy('en').conditions.join(' ')).toContain('a single account transfer is $25,000 or more');
    expect(referralCopy('fr').conditions.join(' ')).toContain(`de 0,2${NBSP}% à 0,5${NBSP}% du solde`);
    expect(referralCopy('fr').conditions.join(' ')).toContain(`frais de conversion de 1,5${NBSP}%`);
    expect(referralCopy('fr').conditions.join(' ')).toContain(`25${NBSP}000${NBSP}$ ou plus et qu’il est effectué en un seul transfert`);
    expect(REFERRAL.feesCheckedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(REFERRAL.tradeFeesCheckedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('says the US-trade currency fee in the fine print and in the fees answer, from REFERRAL (audit S1)', () => {
    for (const lang of ['en', 'fr'] as const) {
      const F = formatter(lang);
      const t = referralCopy(lang);
      expect(t.finePrint, lang).toContain(F.pct(REFERRAL.usTradeFxFee));
      const fees = t.faq.find((f) => /a lot of money|beaucoup d’argent/.test(f.q));
      expect(fees?.a, lang).toContain(F.pct(REFERRAL.usTradeFxFee));
    }
    expect(referralCopy('en').finePrint).toContain('buying US-listed shares from a Canadian-dollar account costs a 1.5% currency conversion fee.');
    expect(referralCopy('fr').finePrint).toContain(`entraîne des frais de conversion de 1,5${NBSP}%.`);
    expect(REFERRAL.tradeFeesUrl).toBe('https://www.wealthsimple.com/en-ca/legal/fees/trade');
    expect(REFERRAL.tradeFeesUrlFr).toBe('https://www.wealthsimple.com/fr-ca/legal/fees/trade');
  });
});

describe('protection and who earns the bonus (C7, C9)', () => {
  it('the CDIC limit is a total across all Registered Savings Accounts, and Wealthsimple is not a bank or a CDIC member', () => {
    const en = referralCopy('en').faq.find((f) => f.q === 'Is my money protected?')!.a;
    expect(en).toContain(`up to ${formatter('en').money(CDIC_LIMIT)} in total across all your Registered Savings Accounts`);
    expect(en).toContain('held in trust with CDIC member institutions');
    expect(en).toContain('Wealthsimple itself isn’t a bank or a CDIC member');
    expect(en).not.toContain('partner banks');
    const fr = referralCopy('fr').faq.find((f) => f.q.startsWith('Mon argent'))!.a;
    expect(fr).toContain(`jusqu’à ${formatter('fr').money(CDIC_LIMIT)} au total pour l’ensemble de vos comptes d’épargne enregistrés`);
    expect(fr).toContain('Wealthsimple n’est ni une banque ni membre de la SADC');
    expect(fr).toContain('Fonds canadien de protection des investisseurs (FCPI)');
  });

  it('the footer line says "open and fund", as the sentence before every button does', () => {
    expect(referralCopy('en').disclosureShort).toContain('if you open and fund a Wealthsimple account through our link');
    expect(referralCopy('fr').disclosureShort).toContain('si vous ouvrez et approvisionnez un compte Wealthsimple par notre lien');
    // The first name stays on /about/ and /disclosure/ only (DECISIONS v12.1)
    for (const lang of ['en', 'fr'] as const) expect(all(lang)).not.toContain(AUTHOR.name);
  });

  it('French app steps use Wealthsimple’s labels', () => {
    const a = referralCopy('fr').faq.find((f) => f.q.startsWith('Puis-je'))!.a;
    // Audit FR-9: no « onglet » the English steps don't have (the owner is to copy the labels from the app set to French)
    expect(a).toContain('l’icône du cadeau, puis Inviter des amis, puis Entrer le code d’invitation');
    expect(a).not.toContain('onglet');
    expect(a).toContain(`si plus de${NBSP}${REFERRAL.supportDays}${NBSP}jours se sont écoulés`);
  });
});

describe('the referral button and its questions', () => {
  it('says the button opens a new tab, and what a registered account asks for', () => {
    expect(chromeEn.cta.newTab).toBe(' (opens in a new tab)');
    expect(chromeFr.cta.newTab).toBe(' (s’ouvre dans un nouvel onglet)');
    expect(chromeEn.wsQuestions.which.a).toContain('you choose the account there');
    expect(chromeEn.wsQuestions.which.a).toContain('Social Insurance Number');
    expect(chromeFr.wsQuestions.which.a).toContain('numéro d’assurance sociale');
  });
});

describe('structured data helpers', () => {
  it('faqLd keeps a space between paragraphs and says the language', () => {
    const ld = faqLd([{ q: 'What if I put in too much?', a: '<p>New room on January 1 to absorb it.</p><p>You also have to file.</p>' }], 'fr');
    expect(ld.inLanguage).toBe('fr-CA');
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe('New room on January 1 to absorb it. You also have to file.');
    expect(plainAnswer('One<br>two <a href="/x/">three</a>')).toBe('One two three');
  });

  it('authorLd names the person who runs the site, by first name, and points at /about/ in the page’s language', () => {
    expect(authorLd('en')).toEqual({ '@type': 'Person', name: 'Ismail', jobTitle: 'Accounting student', url: 'https://maplesavings.ca/about/', worksFor: { '@id': ORG_ID } });
    expect(authorLd('fr').jobTitle).toBe('Étudiant en comptabilité');
    expect(authorLd('fr').url).toMatch(/^https:\/\/maplesavings\.ca\/fr\//);
  });
});

// The release gate checks, before every referral button, the sentence the copy says (scripts/check-dist.mjs,
// DISCLOSURE_BEFORE): the two must not drift apart, or the gate would fail every page, or pass a changed sentence.
describe('the gate knows the disclosure sentence word for word (audit CODE-01)', () => {
  it('in English and French', () => {
    const gate = readFileSync(new URL('../scripts/check-dist.mjs', import.meta.url), 'utf8').replace(/\\u00a0/g, NBSP);
    expect(gate).toContain(`'en-CA': '${referralCopy('en').before}'`);
    expect(gate).toContain(`'fr-CA': '${referralCopy('fr').before}'`);
  });
});

describe('the bonus itself (terms of December 17, 2026: the flat $25 closed on December 16)', () => {
  it('is said as a random amount that can be withheld, never as a promise, and the old figure is gone', () => {
    expect([REFERRAL.bonusMin, REFERRAL.bonusMax, ...REFERRAL.bonusUsual, REFERRAL.bonusUsualShare, REFERRAL.claimDays]).toEqual([10, 5000, 10, 15, 0.89, 90]);
    for (const lang of ['en', 'fr'] as const) {
      const t = referralCopy(lang);
      expect(t.termsUrl).toContain('59924120241307');
      expect(all(lang), lang).not.toMatch(lang === 'en' ? /\$25(?![,\d])/ : /(?<!\d)25[  ]\$/);
      // The largest bonus is one in 100,000: it is never in the line beside a button
      expect(t.lead, lang).not.toMatch(/5[,  ]?000/);
      expect(t.lead, lang).toMatch(/can each get|pouvez chacun recevoir/);
      expect(t.conditions.join(' '), lang).toMatch(/friends and family|aux amis et à la famille/);
      expect(t.lead, lang).toMatch(/Don’t count on it|N’y comptez pas/);
      expect(t.conditions.join(' '), lang).toMatch(/withhold or take back|refuser ou reprendre/);
    }
  });
});
