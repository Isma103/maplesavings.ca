// The tax filing deadline guide (/blog/tax-filing-deadline/ and /fr/guides/date-limite-impot/): every date and figure
// it prints is pinned here to the official sources read on 2026-12-09 (docs/TAX-SOURCES.md), and its arithmetic
// (moving a date off a weekend, complete months late, the late-filing penalty) is checked by hand.
import { describe, expect, it } from 'vitest';
import { DEADLINES, FILING, INSTALMENTS, LATE_FILING, PRESCRIBED_RATE, NETFILE, DUE_DATES_PAGE } from '../src/lib/tax/params';
import { businessDay, completeMonths, dueDates, filingDeadlineView, lastDayOfFebruary, lateFilingPenalty, nextInstalments, weekdayOf, LATE_EXAMPLE } from '../src/lib/deadlines';
import { pick } from '../src/lib/dated';
import { GUIDE_SLUGS, ROUTES } from '../src/lib/i18n/routes';
import { UPDATED } from '../src/lib/updated';
import { GUIDE_SOURCES, readOn, sourcesFor, SOURCES_READ } from '../src/copy/guide-sources';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';
import { en as guidesEn } from '../src/copy/guides.en';
import { fr as guidesFr } from '../src/copy/guides.fr';

const NBSP = / /g;
const sp = (s: string) => s.replace(NBSP, ' ');
const strip = (html: string) => html.replace(/<[^>]+>/g, '');
/** Words, not the punctuation French sets apart with a space (« : », « ; »). */
const words = (s: string) => s.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const at = (iso: string) => new Date(`${iso}T12:00:00`);

describe('the dates, as the CRA and Revenu Québec give them (read 2026-12-09)', () => {
  it('2026 returns: April 30, 2027; June 15, 2027 with business income; RRSP March 1; FHSA December 31', () => {
    expect(DEADLINES.taxYear).toBe(2026);
    expect(DEADLINES.filing.date).toBe('2027-04-30');
    expect(DEADLINES.selfEmployed.date).toBe('2027-06-15');
    expect(DEADLINES.selfEmployed.label).toBe('June 15, 2027');
    expect(DEADLINES.rrsp.date).toBe('2027-03-01');
    expect(DEADLINES.fhsa.date).toBe('2026-12-31');
    // The rule behind them (Income Tax Act s. 150(1)(d)): April 30 and June 15 of the year after the tax year
    expect(DEADLINES.filing.date).toBe(`${DEADLINES.taxYear + 1}-04-30`);
    expect(DEADLINES.selfEmployed.date).toBe(`${DEADLINES.taxYear + 1}-06-15`);
  });
  it('the guide and the refund estimator read FILING, the return being filed: today the same dates as DEADLINES', () => {
    // FILING moves only after its June 15 has passed; DEADLINES (the deposit season) moves about March 2. Until
    // then they are one object, and FILING never runs ahead of DEADLINES.
    expect(FILING).toBe(DEADLINES);
    expect(FILING.taxYear).toBeLessThanOrEqual(DEADLINES.taxYear);
    expect(FILING.filing.date).toBe(`${FILING.taxYear + 1}-04-30`);
    expect(FILING.selfEmployed.date).toBe(`${FILING.taxYear + 1}-06-15`);
    expect(FILING.rrsp.date.slice(0, 4)).toBe(`${FILING.taxYear + 1}`);
    expect(FILING.fhsa.date).toBe(`${FILING.taxYear}-12-31`);
  });
  it('instalments, the late-filing penalty, the latest interest rate and NETFILE', () => {
    expect(INSTALMENTS.days).toEqual(['03-15', '06-15', '09-15', '12-15']);
    expect([INSTALMENTS.threshold, INSTALMENTS.quebecThreshold]).toEqual([3000, 1800]);
    expect(LATE_FILING).toEqual({ rate: 0.05, perMonth: 0.01, months: 12, repeat: { rate: 0.1, perMonth: 0.02, months: 20 } });
    expect(PRESCRIBED_RATE).toEqual({ overdue: 0.07, from: '2027-01-01', to: '2027-03-31', checked: '2026-12-09' });
    // Not announced for 2026 returns when checked; it opened on Monday, February 23, 2026 for 2025 returns
    expect(NETFILE).toEqual({ opens: null, checked: '2026-12-09', opened: '2026-02-23' });
    expect(DUE_DATES_PAGE).toEqual({ showsYear: 2025, checked: '2026-12-09' });
  });
  it('every date the table shows is its rule’s day moved off a weekend, and none falls on a weekend or a public holiday', () => {
    expect(weekdayOf('2027-04-30')).toBe(5); // Friday
    expect(weekdayOf('2027-06-15')).toBe(2); // Tuesday
    expect(weekdayOf('2027-03-01')).toBe(1); // Monday
    expect(nextInstalments()).toEqual(['2027-03-15', '2027-06-15', '2027-09-15', '2027-12-15']);
    // The T4 slips' rule is the last day of February: February 28, 2027 is a Sunday, so they are on time on Monday,
    // March 1 (CRA, "When to file information returns", read 2026-12-09; wave-2 tax review T1)
    expect(lastDayOfFebruary(2027)).toBe('2027-02-28');
    expect(lastDayOfFebruary(2028)).toBe('2028-02-29');
    expect(weekdayOf('2027-02-28')).toBe(0);
    const rule: Record<string, string> = { lastInstalment: '2026-12-15', fhsa: '2026-12-31', t4: '2027-02-28', rrsp: '2027-03-01', instalment1: '2027-03-15', filing: '2027-04-30', selfEmployed: '2027-06-15', instalment3: '2027-09-15', instalment4: '2027-12-15' };
    // Federal holidays in 2027 (and Quebec's June 24), plus the end of 2026
    const holidays = ['2026-12-25', '2026-12-26', '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-24', '2027-06-24', '2027-07-01', '2027-09-06', '2027-10-11', '2027-11-11', '2027-12-25', '2027-12-26'];
    for (const d of dueDates()) {
      expect(d.date, d.kind).toBe(businessDay(rule[d.kind]));
      expect([0, 6], d.date).not.toContain(weekdayOf(d.date));
      expect(holidays, d.date).not.toContain(d.date);
    }
  });
  it('lists every date in order, the T4 slips on the first business day from the last day of February', () => {
    const rows = dueDates();
    expect(rows.map((r) => r.date)).toEqual(['2026-12-15', '2026-12-31', '2027-03-01', '2027-03-01', '2027-03-15', '2027-04-30', '2027-06-15', '2027-09-15', '2027-12-15']);
    expect(rows.map((r) => r.kind)).toEqual(['lastInstalment', 'fhsa', 't4', 'rrsp', 'instalment1', 'filing', 'selfEmployed', 'instalment3', 'instalment4']);
  });
});

describe('the arithmetic', () => {
  it('moves a Saturday or Sunday to the Monday after', () => {
    expect(businessDay('2027-02-27')).toBe('2027-03-01'); // Saturday
    expect(businessDay('2027-02-28')).toBe('2027-03-01'); // Sunday
    expect(businessDay('2026-02-28')).toBe('2026-03-02'); // Saturday
    expect(businessDay('2027-04-30')).toBe('2027-04-30');
  });
  it('counts complete months the way s. 162(1) does', () => {
    expect(completeMonths('2027-04-30', '2027-04-30')).toBe(0);
    expect(completeMonths('2027-04-30', '2027-05-29')).toBe(0);
    expect(completeMonths('2027-04-30', '2027-05-30')).toBe(1);
    expect(completeMonths('2027-04-30', '2027-08-15')).toBe(3);
    expect(completeMonths('2027-04-30', '2028-02-28')).toBe(9);
    expect(completeMonths('2027-04-30', '2028-02-29')).toBe(10); // a short month is complete on its last day
    expect(completeMonths('2027-04-30', '2028-04-30')).toBe(12);
    expect(completeMonths('2027-04-30', '2028-06-15')).toBe(13);
  });
  it('charges 5% plus 1% a complete month up to 12 months, 10% plus 2% up to 20 on a repeat, and nothing when nothing is owed', () => {
    expect(lateFilingPenalty(2000, 3)).toBe(160);
    expect(lateFilingPenalty(2000, 0)).toBe(100);
    expect(lateFilingPenalty(2000, 15)).toBe(340); // capped at 12 months: 5% + 12%
    expect(lateFilingPenalty(2000, 25, true)).toBe(1000); // capped at 20 months: 10% + 40%
    expect(lateFilingPenalty(1234.56, 2)).toBe(86.42);
    expect(lateFilingPenalty(0, 6)).toBe(0);
    expect(lateFilingPenalty(-500, 6)).toBe(0);
  });
});

describe('the guide, in both languages', () => {
  const en = filingDeadlineView('en');
  const fr = filingDeadlineView('fr');

  it('works the example: $2,000 owing, filed August 15, 2027, three complete months late: $100 + $60 = $160', () => {
    expect(LATE_EXAMPLE).toEqual({ balance: 2000, filed: '2027-08-15' });
    expect(en.example).toEqual({ months: 3, base: 100, monthly: 60, penalty: 160 });
    expect(en.t.body.example(en.x)).toBe('You owe $2,000 on your 2026 return and file it on August 15, 2027, 3 complete months late, with no late-filing penalty in the three years before.');
    expect(en.t.body.exampleRows(en.x)).toEqual([['5% of $2,000', '$100'], ['3 × 1% of $2,000', '$60'], ['Penalty', '$160']]);
    expect(en.t.body.exampleAfter(en.x)).toBe('Interest from May 1, 2027 comes on top. We don’t estimate it, because the rate after March 31, 2027 had not been published when we checked.');
    expect(sp(fr.t.body.example(fr.x))).toContain('Vous devez 2 000 $ sur votre déclaration de 2026 et la produisez le 15 août 2027, avec 3 mois complets de retard');
    expect(fr.t.body.exampleRows(fr.x).map((r) => r.map(sp))).toEqual([['5 % de 2 000 $', '100 $'], ['3 × 1 % de 2 000 $', '60 $'], ['Pénalité', '160 $']]);
  });

  // At most 30 words since 2026-12-31 (owner: the most information in the least text): when to file and pay. The table
  // under it has every other date, and each rule has its own section.
  it('answers in 30 words, and the table and sections give the other dates, Quebec’s TP-1, instalments, the weekend rule and NETFILE', () => {
    for (const [v, label, needs, rest] of [
      [en, 'The short answer.', ['April 30, 2027', 'June 15, 2027', 'tax owing', 'pay by April 30'], ['Quebec’s TP-1', 'instalment', 'Saturday, a Sunday or a public holiday', 'NETFILE', 'on December 9, 2026, the CRA had not announced the date. For 2025 returns it opened on February 23, 2026.']],
      [fr, 'En bref.', ['30 avril 2027', '15 juin 2027', 'solde dû', 'payer d’ici le 30 avril'], ['la TP-1 du Québec', 'acompte', 'Un samedi, un dimanche ou un jour férié', 'IMPÔTNET', 'le 9 décembre 2026, l’ARC n’avait pas annoncé la date. Pour les déclarations de 2025, le service avait ouvert le 23 février 2026.']],
    ] as const) {
      const text = sp(`${label} ${pick(v.shortAnswer, at('2026-12-09'))!.text}`);
      for (const n of needs) expect(text).toContain(n);
      expect(words(text).length).toBeLessThanOrEqual(30);
      const b = v.t.body;
      const page = sp(strip([...v.rows.map((r) => `${r.label} ${r.what}`), ...b.weekend(v.x).flat(), ...v.t.faq(v.x).map((f) => f.a)].join(' ')));
      for (const n of rest) expect(page).toContain(n);
      expect(v.t.faq(v.x)[3].a).toContain(`href="${GUIDE_SOURCES[v === en ? 'en' : 'fr'].netfile.href}"`);
    }
    expect(pick(en.shortAnswer, at('2026-12-09'))!.text).toBe('Your 2026 return and any tax owing: due April 30, 2027. Self-employed: file by June 15, 2027, but pay by April 30.');
    expect(sp(pick(fr.shortAnswer, at('2026-12-09'))!.text)).toBe('Votre déclaration de 2026 et tout solde dû : d’ici le 30 avril 2027. Travailleur autonome : produire d’ici le 15 juin 2027, mais payer d’ici le 30 avril.');
  });

  // Tax review of 2026-12-31, blocker 1: "file by June 15" alone reads as if the tax were also due June 15
  it('every version that gives the self-employed June 15 says the tax is due April 30', () => {
    for (const [v, june, april] of [[en, 'June 15', /(pay by|the tax was due) April 30\.$/], [fr, '15 juin', /(payer d’ici le|l’impôt était dû le) 30 avril\.$/]] as const) {
      const naming = v.shortAnswer.filter((d) => sp(d.text).includes(june));
      expect(naming.length).toBe(v.shortAnswer.length);
      for (const d of naming) expect(sp(d.text), d.text).toMatch(april);
    }
    expect(en.rows.find((r) => r.datetime === '2027-06-15')!.what).toContain('The tax itself is due April 30.');
    expect(sp(fr.rows.find((r) => r.datetime === '2027-06-15')!.what)).toContain('L’impôt, lui, est dû le 30 avril.');
  });

  it('never asks for something by a day that has passed, and says nothing about years after the last version', () => {
    const day = (iso: string) => pick(en.shortAnswer, at(iso))!.text;
    expect(day('2027-04-30')).toContain('any tax owing: due April 30, 2027');
    expect(day('2027-05-01')).toContain('any tax owing were due April 30, 2027');
    expect(day('2027-05-01')).toContain('Self-employed: file by June 15, 2027; the tax was due April 30.');
    expect(day('2027-06-16')).toContain('it was due June 15, 2027; the tax was due April 30.');
    // Once a deadline has passed, no version asks for it
    for (const iso of ['2027-05-01', '2027-06-16']) expect(day(iso)).not.toMatch(/owing: due|pay by/);
    expect(day('2027-06-16')).not.toContain('file by');
    // An account's or an instalment's day is the table's to give, never the answer's: nothing there can go stale
    for (const v of [...en.shortAnswer, ...fr.shortAnswer]) expect(v.text).not.toMatch(/RRSP|FHSA|REER|CELIAPP|nstalment|compte/);
    expect(day('2028-01-01')).not.toMatch(/20\d\d/);
    expect(pick(en.netfileUntil, at('2027-12-31'))).toBeDefined();
    expect(pick(en.netfileUntil, at('2028-01-01'))).toBeUndefined();
    // The French versions change on the same days
    expect(sp(pick(fr.shortAnswer, at('2027-05-01'))!.text)).toContain('c’était le 30 avril 2027');
    expect(sp(pick(fr.shortAnswer, at('2028-01-01'))!.text)).not.toMatch(/20\d\d/);
    // The chip: maple only in April, gone after June 15
    expect(pick(en.chip, at('2027-03-31'))).toMatchObject({ text: '2026 returns due April 30' });
    expect(pick(en.chip, at('2027-04-01'))?.urgent).toBe(true);
    // The chip names the self-employed (not "business owners": an owner whose business is a corporation files by April 30)
    expect(pick(en.chip, at('2027-05-01'))?.text).toBe('Self-employed: due June 15');
    expect(sp(pick(fr.chip, at('2027-05-01'))!.text)).toBe('Travailleurs autonomes : le 15 juin');
    expect(pick(en.chip, at('2027-06-16'))).toBeUndefined();
  });

  it('gives every instalment day in the table, and to the people the CRA asks (wave-2 review N10)', () => {
    expect(nextInstalments()).toEqual(['2027-03-15', '2027-06-15', '2027-09-15', '2027-12-15']);
    for (const d of nextInstalments()) expect(en.rows.find((r) => r.datetime === d)?.what, d).toMatch(/instalment/);
    expect(en.rows[0].what).toBe('The last 2026 instalment (tax some people pay ahead, during the year), if the CRA (Canada Revenue Agency) asked you to pay them.');
  });

  it('the dates table: weekdays, links, and the T4 row on Monday, March 1', () => {
    expect(en.rows.map((r) => r.label)).toEqual(['Tuesday, December 15, 2026', 'Thursday, December 31, 2026', 'Monday, March 1, 2027', 'Monday, March 1, 2027', 'Monday, March 15, 2027', 'Friday, April 30, 2027', 'Tuesday, June 15, 2027', 'Wednesday, September 15, 2027', 'Wednesday, December 15, 2027']);
    expect(fr.rows.map((r) => sp(r.label))).toEqual(['mardi 15 décembre 2026', 'jeudi 31 décembre 2026', 'lundi 1er mars 2027', 'lundi 1er mars 2027', 'lundi 15 mars 2027', 'vendredi 30 avril 2027', 'mardi 15 juin 2027', 'mercredi 15 septembre 2027', 'mercredi 15 décembre 2027']);
    expect(en.rows.filter((r) => r.link).map((r) => r.link!.href)).toEqual(['/blog/fhsa-deadline/', '/blog/rrsp-deadline/', '/tax-refund/']);
    expect(fr.rows.filter((r) => r.link).map((r) => r.link!.href)).toEqual(['/fr/guides/date-limite-celiapp/', '/fr/guides/date-limite-reer/', '/fr/remboursement-impot/']);
  });

  it('the late-filing, interest, Quebec and “where these dates come from” paragraphs', () => {
    const b = en.t.body;
    const all = (s: string[][]) => strip(s.flat().join(' '));
    expect(all(b.late(en.x))).toContain('Penalty, if you owe tax 5% of the balance owing, plus 1% of it for each complete month the return is late, up to 12 months. A repeat costs more 10%, plus 2% a month for up to 20 months, if you were charged that penalty in any of the three years before and the CRA had sent you a demand to file.');
    // Dated in the past tense, so it stays true once the CRA publishes the April 2027 rate (wave-2 code review F3)
    expect(all(b.late(en.x))).toContain('Interest is separate Charged on any balance unpaid after April 30, 2027, compounded daily from May 1, 2027. The interest rate Can change every three months. When we checked on December 9, 2026, the latest rate published was 7%, for January 1, 2027 to March 31, 2027.');
    expect(sp(all(fr.t.body.late(fr.x)))).toContain('Quand nous avons vérifié, le 9 décembre 2026, le dernier taux publié était de 7 %, du 1er janvier 2027 au 31 mars 2027.');
    expect(all(b.quebec(en.x))).toContain('Filing the TP-1 Also April 30, or June 15 if you or your spouse operated a business');
    // The weekend paragraph: the two return dates stay, and the T4 slips' last day of February moves (tax review T1)
    expect(en.x.t4Moved).toBe(true);
    expect(all(b.weekend(en.x))).toContain('April 30, 2027 is a Friday and June 15, 2027 a Tuesday, so neither return date moves.');
    expect(all(b.weekend(en.x))).not.toMatch(/None of the dates|already moved/);
    expect(sp(all(fr.t.body.weekend(fr.x)))).toContain('Le 30 avril 2027 est un vendredi et le 15 juin 2027, un mardi : aucune des deux dates de production n’est reportée.');
    expect(b.what(en.x).t4).toBe("T4 slips from employers, T4A slips from other payers (February 28, 2027 is a Sunday, so the next business day).");
    expect(sp(fr.t.body.what(fr.x).t4)).toBe('Feuillets T4 des employeurs et T4A des payeurs : le dernier jour de février, reporté au jour ouvrable suivant parce que le 28 février 2027 est un dimanche.');
    // Section 150(1)(d)'s test, in the statute's words, and the CRA's page in the past tense (tax review T2, code review F4)
    expect(all(b.how(en.x))).toBe('The law Section 150(1)(d) of the Income Tax Act: April 30 of the next year, or June 15 if you or your spouse or common-law partner carried on a business. The CRA’s pages Checked December 9, 2026: the page for individuals still showed 2025 returns, but the page of 2027 deadlines for businesses and the self-employed already listed April 30, 2027 and June 15, 2027.');
    expect(sp(all(fr.t.body.how(fr.x)))).toContain('ou le 15 juin si vous ou votre époux ou conjoint de fait avez exploité une entreprise.');
    // The self-employed section: its heading names both dates, and a corporation's business doesn't count (code review F2)
    expect(b.businessH(en.x)).toBe('Self-employed: June 15 to file, April 30 to pay');
    expect(sp(fr.t.body.businessH(fr.x))).toBe('Travailleurs autonomes : le 15 juin pour produire, le 30 avril pour payer');
    expect(all(b.business(en.x))).toContain('A business you carried on yourself, alone or in a partnership. A corporation’s business doesn’t count, even if you own the corporation.');
    expect(sp(all(fr.t.body.business(fr.x)))).toContain('L’entreprise d’une société par actions ne compte pas');
    expect(all(b.late(en.x))).toContain('so it comes to $0');
    // Links out to the calculators, in the page's language
    for (const href of ['/tax-refund/', '/rrsp-calculator/', '/fhsa-calculator/', '/take-home-pay/']) expect([...b.more(en.x).map((m) => m.href), b.businessTool(en.x)].join(' ')).toContain(href);
    for (const href of ['/fr/remboursement-impot/', '/fr/calculateur-reer/', '/fr/calculateur-celiapp/', '/fr/salaire-net/']) expect([...fr.t.body.more(fr.x).map((m) => m.href), fr.t.body.businessTool(fr.x)].join(' ')).toContain(href);
  });

  it('title, description and FAQ', () => {
    // Both dates in the title, at 60 characters at most with the suffix (wave-2 SEO review SEO-W2-02, French F1)
    expect(en.t.title(en.x)).toBe('Tax Filing Deadline 2027: April 30 or June 15');
    expect(sp(fr.t.title(fr.x))).toBe('Date limite impôt 2027 : 30 avril ou 15 juin');
    for (const v of [en, fr]) {
      expect(`${v.t.title(v.x)} | MapleSavings`.length).toBeLessThanOrEqual(60);
      const d = v.t.description(v.x);
      expect(d.length).toBeGreaterThanOrEqual(70);
      expect(d.length).toBeLessThanOrEqual(158);
    }
    const faq = en.t.faq(en.x);
    expect(faq.map((f) => f.q)).toEqual(['When is the tax deadline in 2027?', 'Do the self-employed have until June 15 to pay?', 'What happens if I file my taxes late?', 'When can I file my 2026 taxes online?', 'Is the Quebec tax deadline different?', 'Who has to pay tax by instalments?', 'Is the RRSP deadline the same as the tax deadline?']);
    expect(faq[0].a).toBe('<p>Friday, April 30, 2027, for your 2026 return and any balance owing. Quebec’s TP-1 has the same dates.</p><p>If you or your spouse ran a business in 2026, the return is due Tuesday, June 15, 2027, but a balance owing is still due April 30, 2027.</p>');
    expect(faq[2].a).toContain('the CRA adds 5% of the balance owing plus 1% for each complete month late, up to 12 months, and interest.');
    expect(faq[5].a).toBe('<p>You do for 2027 if your net tax owing is more than $3,000 ($1,800 if you live in Quebec) for 2027, and was also more than that for 2026 or 2025.</p><p>The 2027 due dates are March 15, June 15, September 15 and December 15.</p>');
    expect(fr.t.faq(fr.x)).toHaveLength(faq.length);
    const faqFr = fr.t.faq(fr.x);
    expect(sp(faqFr[0].q)).toBe('Quelle est la date limite pour faire ses impôts en 2027 ?');
    expect(sp(faqFr[2].a)).toContain('l’ARC ajoute 5 % du solde plus 1 % par mois complet de retard, jusqu’à 12 mois, et des intérêts.');
    expect(sp(faqFr[5].a)).toContain('Les dates limites de 2027 sont les 15 mars, 15 juin, 15 septembre et 15 décembre.');
  });
});

describe('wiring: routes, dates, links in, sources', () => {
  it('the pair is a guide route, dated, and in the guides index and the footer in both languages', () => {
    expect(GUIDE_SLUGS['tax-filing-deadline']).toBe('date-limite-impot');
    expect(ROUTES['/blog/tax-filing-deadline/']).toBe('/fr/guides/date-limite-impot/');
    expect(UPDATED['/blog/tax-filing-deadline/']).toBe('2026-12-31');
    const args = { year: 2026, rrspDue: 'March 1', fhsaDue: 'December 31' };
    expect(guidesEn.index.guides(args).map((g) => g.href)).toContain('/blog/tax-filing-deadline/');
    expect(guidesFr.index.guides(args).map((g) => g.href)).toContain('/blog/tax-filing-deadline/');
    expect(chromeEn.footer.guides(2026).map((g) => g.to)).toContain('/blog/tax-filing-deadline/');
    expect(chromeFr.footer.guides(2026).map((g) => g.to)).toContain('/blog/tax-filing-deadline/');
  });
  it('the sources were read on 2026-12-09, and the guide shows that day', () => {
    const ids = ['dueDates', 'deadlines2027', 'infoReturns', 'ita150', 'rrspDates', 'rqDeadline', 'instalments', 'instalmentsWho', 'netfile', 'lateFiling', 'ita162', 'prescribed'] as const;
    for (const lang of ['en', 'fr'] as const) {
      const s = sourcesFor(lang, ids);
      expect(s.every((x) => x.read === '2026-12-09')).toBe(true);
      expect(readOn(s)).toBe('2026-12-09');
    }
    // A guide that lists a page read on SOURCES_READ shows that earlier day
    expect(readOn(sourcesFor('en', ['rrspDates', 'hbp']))).toBe(SOURCES_READ);
    expect(GUIDE_SOURCES.en.rqDeadline.href).toContain('revenuquebec.ca/en/');
    expect(GUIDE_SOURCES.fr.rqDeadline.href).toContain('revenuquebec.ca/fr/');
    expect(GUIDE_SOURCES.fr.ita150.href).toBe('https://laws-lois.justice.gc.ca/fra/lois/I-3.3/section-150.html');
    // The T4 row's business-day rule (wave-2 tax review T1), read 2026-12-09, page dated 2025-07-03
    expect(GUIDE_SOURCES.en.infoReturns.href).toBe('https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/file-information-returns-slip-summaries/when-to-file.html');
    expect(GUIDE_SOURCES.fr.infoReturns.href).toBe('https://www.canada.ca/fr/agence-revenu/services/impot/entreprises/sujets/retenues-paie/produire-declarations-renseignements-feuillets-sommaires/quand-produire.html');
  });
});
