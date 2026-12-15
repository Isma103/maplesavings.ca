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
    expect(en.t.body.example(en.x)).toBe('You owe $2,000 on your 2026 return and file it on August 15, 2027, 3 complete months late, with no late-filing penalty in the three years before. The penalty is 5% of $2,000 ($100) plus 3 × 1% of it ($60): $160. Interest on the $2,000 from May 1, 2027 comes on top. We don’t estimate it, because the rate after March 31, 2027 had not been published when we checked.');
    expect(sp(fr.t.body.example(fr.x))).toContain('Vous devez 2 000 $ sur votre déclaration de 2026 et la produisez le 15 août 2027, avec 3 mois complets de retard');
    expect(sp(fr.t.body.example(fr.x))).toContain('La pénalité est de 5 % de 2 000 $ (100 $), plus 3 × 1 % de ce montant (60 $) : 160 $.');
  });

  it('answers in the first 100 words: the dates, Quebec’s TP-1, instalments, the weekend rule and NETFILE', () => {
    for (const [v, label, needs] of [
      [en, 'The short answer.', ['April 30, 2027', 'June 15, 2027', 'March 1, 2027', 'December 31, 2026', 'TP-1', 'March 15, June 15, September 15 and December 15, 2027', 'weekend', 'NETFILE', 'not announced as of December 9, 2026']],
      [fr, 'En bref.', ['30 avril 2027', '15 juin 2027', '1er mars 2027', '31 décembre 2026', 'TP-1', '15 mars, 15 juin, 15 septembre et 15 décembre 2027', 'fin de semaine', 'IMPÔTNET', 'pas encore annoncée']],
    ] as const) {
      const text = sp(`${label} ${pick(v.shortAnswer, at('2026-12-09'))!.text} ${strip(v.t.shortAnswer.netfile(v.x))}`);
      const first100 = words(text).slice(0, 100).join(' ');
      for (const n of needs) expect(first100, n).toContain(n);
      expect(words(text).length).toBeLessThanOrEqual(100);
    }
    expect(pick(en.shortAnswer, at('2026-12-09'))!.text).toBe('Your 2026 return is due Friday, April 30, 2027, as is any balance owing. If you or your spouse ran a business: Tuesday, June 15, 2027, with the balance still due April 30. Quebec’s TP-1 has the same two dates. RRSP deposits for 2026: by March 1, 2027; FHSA: by December 31, 2026. Instalments, if required: March 15, June 15, September 15 and December 15, 2027. A due date on a weekend moves to the next business day.');
    expect(strip(en.t.shortAnswer.netfile(en.x))).toBe('NETFILE’s opening date for 2026 returns: not announced as of December 9, 2026 (CRA page).');
    expect(sp(strip(fr.t.shortAnswer.netfile(fr.x)))).toBe('Ouverture d’IMPÔTNET pour 2026 : pas encore annoncée le 9 décembre 2026 (page de l’ARC).');
    expect(en.t.shortAnswer.netfile(en.x)).toContain(`href="${GUIDE_SOURCES.en.netfile.href}"`);
    expect(fr.t.shortAnswer.netfile(fr.x)).toContain(`href="${GUIDE_SOURCES.fr.netfile.href}"`);
  });

  it('never asks for something by a day that has passed, and says nothing about years after the last version', () => {
    const day = (iso: string) => pick(en.shortAnswer, at(iso))!.text;
    expect(day('2026-12-31')).toContain('FHSA: by December 31, 2026');
    expect(day('2027-01-01')).toContain('the FHSA’s deadline was December 31, 2026');
    expect(day('2027-03-01')).toContain('RRSP deposits for 2026: by March 1, 2027');
    expect(day('2027-03-02')).toContain('The 2026 RRSP and FHSA deadlines have passed');
    expect(day('2027-04-30')).toContain('is due Friday, April 30, 2027');
    expect(day('2027-05-01')).toContain('was due Friday, April 30, 2027');
    expect(day('2027-05-01')).toContain('ran a business: Tuesday, June 15, 2027, but the balance was due April 30');
    expect(day('2027-06-16')).toContain('it was due Tuesday, June 15, 2027');
    // Once a deadline has passed, no version asks for it
    for (const iso of ['2027-01-01', '2027-03-02', '2027-05-01', '2027-06-16']) expect(day(iso)).not.toContain('FHSA: by');
    for (const iso of ['2027-03-02', '2027-05-01', '2027-06-16']) expect(day(iso)).not.toContain('RRSP deposits for 2026: by');
    for (const iso of ['2027-05-01', '2027-06-16']) expect(day(iso)).not.toMatch(/is due Friday, April 30|still due April 30/);
    expect(day('2027-06-16')).not.toContain('Tuesday, June 15, 2027, ');
    expect(day('2028-01-01')).not.toMatch(/20\d\d/);
    expect(pick(en.netfileUntil, at('2027-12-31'))).toBeDefined();
    expect(pick(en.netfileUntil, at('2028-01-01'))).toBeUndefined();
    // The French versions change on the same days
    expect(sp(pick(fr.shortAnswer, at('2027-05-01'))!.text)).toContain('était le vendredi 30 avril 2027');
    expect(sp(pick(fr.shortAnswer, at('2028-01-01'))!.text)).not.toMatch(/20\d\d/);
    // The chip: maple only in April, gone after June 15
    expect(pick(en.chip, at('2027-03-31'))).toMatchObject({ text: '2026 returns due April 30' });
    expect(pick(en.chip, at('2027-04-01'))?.urgent).toBe(true);
    // The chip names the self-employed (not "business owners": an owner whose business is a corporation files by April 30)
    expect(pick(en.chip, at('2027-05-01'))?.text).toBe('Self-employed: due June 15');
    expect(sp(pick(fr.chip, at('2027-05-01'))!.text)).toBe('Travailleurs autonomes : le 15 juin');
    expect(pick(en.chip, at('2027-06-16'))).toBeUndefined();
  });

  it('names only the instalment days still ahead, and none after the last one (wave-2 review N10)', () => {
    const day = (iso: string) => pick(en.shortAnswer, at(iso))!.text;
    expect(day('2027-03-15')).toContain('Instalments, if required: March 15, June 15, September 15 and December 15, 2027.');
    expect(day('2027-03-16')).toContain('Instalments, if required: June 15, September 15 and December 15, 2027.');
    expect(day('2027-06-15')).toContain('Instalments, if required: June 15, September 15 and December 15, 2027.');
    expect(day('2027-06-16')).toContain('Instalments, if required: September 15 and December 15, 2027.');
    expect(day('2027-09-16')).toContain('Instalments, if required: December 15, 2027.');
    expect(day('2027-12-16')).not.toContain('Instalments');
    expect(sp(pick(fr.shortAnswer, at('2027-06-16'))!.text)).toContain('Acomptes provisionnels, s’il y a lieu : 15 septembre et 15 décembre 2027.');
    // Every version: no instalment day it names has gone by on its first day
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    for (const v of en.shortAnswer.filter((e) => e.from && e.until)) {
      const listed = /Instalments, if required: ([^.]*)\./.exec(v.text)?.[1] ?? '';
      for (const d of nextInstalments()) if (listed.includes(`${months[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8))}`)) expect(d >= v.from!, `${v.from}: ${d}`).toBe(true);
    }
  });

  it('the dates table: weekdays, links, and the T4 row on Monday, March 1', () => {
    expect(en.rows.map((r) => r.label)).toEqual(['Tuesday, December 15, 2026', 'Thursday, December 31, 2026', 'Monday, March 1, 2027', 'Monday, March 1, 2027', 'Monday, March 15, 2027', 'Friday, April 30, 2027', 'Tuesday, June 15, 2027', 'Wednesday, September 15, 2027', 'Wednesday, December 15, 2027']);
    expect(fr.rows.map((r) => sp(r.label))).toEqual(['mardi 15 décembre 2026', 'jeudi 31 décembre 2026', 'lundi 1er mars 2027', 'lundi 1er mars 2027', 'lundi 15 mars 2027', 'vendredi 30 avril 2027', 'mardi 15 juin 2027', 'mercredi 15 septembre 2027', 'mercredi 15 décembre 2027']);
    expect(en.rows.filter((r) => r.link).map((r) => r.link!.href)).toEqual(['/blog/fhsa-deadline/', '/blog/rrsp-deadline/', '/tax-refund/']);
    expect(fr.rows.filter((r) => r.link).map((r) => r.link!.href)).toEqual(['/fr/guides/date-limite-celiapp/', '/fr/guides/date-limite-reer/', '/fr/remboursement-impot/']);
  });

  it('the late-filing, interest, Quebec and “where these dates come from” paragraphs', () => {
    const b = en.t.body;
    expect(b.late(en.x)).toBe('If you owe tax and file after the due date, the CRA adds a late-filing penalty: 5% of the balance owing, plus 1% of it for each complete month the return is late, up to 12 months. If you were charged that penalty in any of the three years before and the CRA had sent you a demand to file, it is 10%, plus 2% a month for up to 20 months.');
    // Dated in the past tense, so it stays true once the CRA publishes the April 2027 rate (wave-2 code review F3)
    expect(b.interest(en.x)).toBe('Interest is separate. The CRA charges it on any balance unpaid after April 30, 2027, compounded daily from May 1, 2027 (each day’s interest is added to what you owe). The CRA can change the interest rate every three months. When we checked on December 9, 2026, the latest rate it had published was 7%, for January 1, 2027 to March 31, 2027.');
    expect(sp(fr.t.body.interest(fr.x))).toContain('Quand nous avons vérifié, le 9 décembre 2026, le dernier taux publié était de 7 %, du 1er janvier 2027 au 31 mars 2027.');
    expect(b.example(en.x)).toContain('because the rate after March 31, 2027 had not been published when we checked.');
    expect(b.quebec(en.x)).toContain('Revenu Québec’s deadline is also April 30, or June 15 if you or your spouse operated a business');
    // The weekend paragraph: the two return dates stay, and the T4 slips' last day of February moves (tax review T1)
    expect(en.x.t4Moved).toBe(true);
    expect(b.weekend(en.x)).toContain('April 30, 2027 is a Friday and June 15, 2027 a Tuesday, so neither return date moves.');
    expect(b.weekend(en.x)).toContain('February 28, 2027 is a Sunday, so for T4 and T4A slips the table gives the next business day.');
    expect(b.weekend(en.x)).not.toMatch(/None of the dates|already moved/);
    expect(sp(fr.t.body.weekend(fr.x))).toContain('Le 30 avril 2027 est un vendredi et le 15 juin 2027, un mardi : aucune des deux dates de production n’est reportée.');
    expect(sp(fr.t.body.weekend(fr.x))).toContain('Le 28 février 2027 est un dimanche : pour les feuillets T4 et T4A, le tableau donne donc le jour ouvrable suivant.');
    expect(b.what(en.x).t4).toBe('Employers file T4 slips, and payers T4A slips: the deadline is the last day of February, moved to the next business day because February 28, 2027 is a Sunday.');
    expect(sp(fr.t.body.what(fr.x).t4)).toBe('Les employeurs produisent les feuillets T4, et les payeurs les feuillets T4A : la date limite est le dernier jour de février, reportée au jour ouvrable suivant parce que le 28 février 2027 est un dimanche.');
    // Section 150(1)(d)'s test, in the statute's words, and the CRA's page in the past tense (tax review T2, code review F4)
    expect(b.how(en.x)).toBe('These dates are based on the rule in section 150(1)(d) of the Income Tax Act: April 30 of the next year, or June 15 if you or your spouse or common-law partner carried on a business. When we checked on December 9, 2026, the CRA’s due-dates page for individuals still showed 2025 returns, but its page of 2027 deadlines for businesses and the self-employed already listed April 30, 2027 and June 15, 2027.');
    expect(sp(fr.t.body.how(fr.x))).toContain('ou le 15 juin si vous ou votre époux ou conjoint de fait avez exploité une entreprise.');
    // The self-employed section: its heading names both dates, and a corporation's business doesn't count (code review F2)
    expect(b.businessH(en.x)).toBe('Self-employed: June 15 to file, April 30 to pay');
    expect(sp(fr.t.body.businessH(fr.x))).toBe('Travailleurs autonomes : le 15 juin pour produire, le 30 avril pour payer');
    expect(b.business(en.x)).toContain('A corporation’s business doesn’t count, even if you own the corporation, so your own return stays due April 30, 2027 unless you or your spouse also carried on a business personally.');
    expect(sp(fr.t.body.business(fr.x))).toContain('L’entreprise d’une société par actions ne compte pas');
    expect(b.netfile(en.x)).toContain('the CRA had not announced when it opens for 2026 returns. For 2025 returns it opened on February 23, 2026.');
    expect(b.refund(en.x)).toContain('so it comes to $0');
    // Links out to the calculators, in the page's language
    for (const href of ['/tax-refund/', '/rrsp-calculator/', '/fhsa-calculator/', '/take-home-pay/']) expect(b.more(en.x) + b.businessTool(en.x)).toContain(`href="${href}"`);
    for (const href of ['/fr/remboursement-impot/', '/fr/calculateur-reer/', '/fr/calculateur-celiapp/', '/fr/salaire-net/']) expect(fr.t.body.more(fr.x) + fr.t.body.businessTool(fr.x)).toContain(`href="${href}"`);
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
    expect(faq[0].a).toBe('<p>Friday, April 30, 2027, for your 2026 return and any balance owing. If you or your spouse ran a business in 2026, the return is due Tuesday, June 15, 2027, but a balance owing is still due April 30, 2027. Quebec’s TP-1 has the same dates.</p>');
    expect(faq[2].a).toContain('$2,000 owing, filed 3 complete months late, costs a $160 penalty plus interest.');
    expect(faq[5].a).toBe('<p>You do for 2027 if your net tax owing is more than $3,000 ($1,800 if you live in Quebec) for 2027, and was also more than that for 2026 or 2025. The 2027 due dates are March 15, June 15, September 15 and December 15.</p>');
    expect(fr.t.faq(fr.x)).toHaveLength(faq.length);
    const faqFr = fr.t.faq(fr.x);
    expect(sp(faqFr[0].q)).toBe('Quelle est la date limite pour faire ses impôts en 2027 ?');
    expect(sp(faqFr[2].a)).toContain('Avec un solde de 2 000 $ et une déclaration produite avec 3 mois complets de retard, la pénalité est de 160 $, plus les intérêts.');
    expect(sp(faqFr[5].a)).toContain('Les dates limites de 2027 sont les 15 mars, 15 juin, 15 septembre et 15 décembre.');
  });
});

describe('wiring: routes, dates, links in, sources', () => {
  it('the pair is a guide route, dated, and in the guides index and the footer in both languages', () => {
    expect(GUIDE_SLUGS['tax-filing-deadline']).toBe('date-limite-impot');
    expect(ROUTES['/blog/tax-filing-deadline/']).toBe('/fr/guides/date-limite-impot/');
    expect(UPDATED['/blog/tax-filing-deadline/']).toBe('2026-12-15');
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
