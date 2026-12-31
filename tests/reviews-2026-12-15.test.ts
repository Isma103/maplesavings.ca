// What the tax review and the French review of the plain-language pass found (night of 2026-12-14 to 15), pinned
// so it can't come back. The pass made every page readable by someone who has never heard of an RRSP, a TFSA or
// an FHSA; these checks hold the simpler words to what is true:
//  - RRSP room is the most you can put in AND deduct, never "the most you are allowed to put in" (the CRA lets a
//    deposit go up to $2,000 over the limit without the penalty tax; what it limits is the deduction);
//  - the one sentence per account says the deduction has a limit, keeps the FHSA's conditions and the TFSA's "generally";
//  - the two figures the owner checks by hand: $60,000 with $5,000 saves $1,217 in Ontario and $1,516 in Quebec;
//  - the French says « taux d’imposition » (the CRA's and Revenu Québec's word) and none of the calques the review named.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { deductionSavings } from '../src/lib/tax/engine';
import { DEADLINES } from '../src/lib/tax/params';
import { en as accountsEn } from '../src/copy/accounts.en';
import { fr as accountsFr } from '../src/copy/accounts.fr';
import { en as refundEn } from '../src/copy/tax-refund.en';
import { fr as refundFr } from '../src/copy/tax-refund.fr';
import { en as thpEn } from '../src/copy/take-home-pay.en';
import { fr as thpFr } from '../src/copy/take-home-pay.fr';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';
import { en as homeEn } from '../src/copy/home.en';
import { fr as homeFr } from '../src/copy/home.fr';

/** Non-breaking spaces as plain ones, so a phrase is found however it is spaced. */
const sp = (s: string) => s.replace(/[  ]/g, ' ');
const dir = (rel: string) => new URL(rel, import.meta.url);
const sources = [
  ...readdirSync(dir('../src/copy/')).filter((f) => f.endsWith('.ts')).map((f) => `../src/copy/${f}`),
  ...readdirSync(dir('../src/content/pages/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/${f}`),
  ...readdirSync(dir('../src/content/pages/fr/')).filter((f) => f.endsWith('.json')).map((f) => `../src/content/pages/fr/${f}`),
].map((rel) => ({ rel, text: sp(readFileSync(dir(rel), 'utf8')) }));

describe('the one sentence per account (tax review B3, French review)', () => {
  it('reads every copy file and every guide', () => {
    expect(sources.length).toBeGreaterThan(70);
  });

  it('says the RRSP and FHSA deduction has a limit, in both languages', () => {
    for (const s of [accountsEn.rrsp, accountsEn.fhsa]) expect(s).toContain('Money you put in, up to your limit, lowers the income you pay tax on');
    for (const s of [accountsFr.rrsp, accountsFr.fhsa]) expect(s).toContain('L’argent que vous y versez, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt');
  });

  it('keeps what makes each sentence true: withdrawals taxed, the CRA’s conditions, "generally … in Canada"', () => {
    expect(accountsEn.rrsp).toContain('The money is taxed when you take it out.');
    expect(accountsFr.rrsp).toContain('Cet argent est imposé quand vous le retirez.');
    expect(accountsEn.fhsa).toContain('when the CRA’s conditions are met');
    expect(accountsFr.fhsa).toContain('si les conditions de l’ARC sont remplies');
    for (const s of [accountsEn.tfsa, accountsEn.gloss.tfsa]) expect(s).toMatch(/generally not taxed in Canada/);
    for (const s of [accountsFr.tfsa, accountsFr.gloss.tfsa]) expect(sp(s)).toMatch(/généralement pas imposés? au Canada/);
  });

  it('the guides that type the sentences type the current ones', () => {
    const guide = (rel: string) => sources.find((s) => s.rel === rel)!.text;
    for (const g of ['blog__rrsp-vs-fhsa', 'blog__how-to-reduce-taxes-canada']) {
      for (const a of ['rrsp', 'fhsa', 'tfsa'] as const) {
        expect(guide(`../src/content/pages/${g}.json`), `${g}: ${a}`).toContain(accountsEn[a]);
        expect(guide(`../src/content/pages/fr/${g}.json`), `fr/${g}: ${a}`).toContain(sp(accountsFr[a]));
      }
    }
    for (const a of ['rrsp', 'fhsa'] as const) {
      expect(guide('../src/content/pages/blog__marginal-tax-rate-explained.json'), a).toContain(accountsEn[a]);
      expect(guide('../src/content/pages/fr/blog__marginal-tax-rate-explained.json'), a).toContain(sp(accountsFr[a]));
    }
  });
});

describe('room, said truly (tax review A1, B1, B2)', () => {
  it('nowhere glosses room as "the most you are allowed to put in": for an RRSP it is the most you can put in and deduct', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toContain('(the most you are allowed to put in)');
      expect(s.text, s.rel).not.toContain('room is the most you are allowed to put in');
      expect(s.text, s.rel).not.toContain('(le maximum que vous avez le droit de verser)');
      expect(s.text, s.rel).not.toContain('sont le maximum que vous avez le droit de verser');
    }
  });

  it('the refund estimator’s field for tax already taken off is not only about pay (a pension or another slip counts)', () => {
    expect(refundEn.form.withheld).toBe('Income tax already taken off during the year');
    expect(sp(refundFr.form.withheld)).toBe('Impôt déjà retenu pendant l’année');
  });

  it('the marginal rate is what each dollar deducted saves, not each dollar deposited', () => {
    expect(thpEn.out.marg).toContain('each $1 deducted for an RRSP saves in tax');
    expect(sp(thpFr.out.marg)).toContain('chaque dollar déduit pour un REER fait économiser');
  });
});

// The owner's check "every page defines each account it mentions at its first mention" (2026-12-14): where a page
// first names an account in running text, it says what the account is. These are the shared sentences that do it on
// most pages; scripts/check-first-mention.mjs reads the built pages for the rest.
describe('an account is said in words where a page first names it', () => {
  const src = (name: string) => sources.find((s) => s.rel.endsWith(`/${name}`))!.text;

  it('the sentence for the two accounts that give a deduction keeps the limit, in both languages', () => {
    expect(accountsEn.pair).toBe('An RRSP is a retirement savings account and an FHSA is a savings account for a first home. Money you put into either one, up to your limit, lowers the income you pay tax on.');
    expect(sp(accountsFr.pair)).toBe('Un REER est un compte d’épargne pour la retraite, et un CELIAPP est un compte d’épargne pour une première habitation. L’argent que vous versez dans l’un ou l’autre, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt.');
  });

  it('the three accounts by their full names, and “What is Wealthsimple?” uses them', () => {
    expect(accountsEn.named).toBe('an RRSP (Registered Retirement Savings Plan), an FHSA (First Home Savings Account) or a TFSA (Tax-Free Savings Account)');
    expect(sp(accountsFr.named)).toBe('un REER (régime enregistré d’épargne-retraite), un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) ou un CELI (compte d’épargne libre d’impôt)');
    expect(src('site.en.ts')).toContain(`You can open ${accountsEn.named} there without visiting a branch.`);
    expect(src('site.fr.ts')).toContain(`Vous pouvez y ouvrir ${sp(accountsFr.named)} sans vous rendre en succursale.`);
  });

  it('the band at the foot of a page says what each account is for, and keeps “can” and the TFSA’s “generally”', () => {
    expect(chromeEn.cta.body).toContain('An RRSP is for retirement and an FHSA is for a first home: what you put in either one can come off your taxable income.');
    expect(chromeEn.cta.body).toContain('A TFSA is for anything: it gives no deduction, but what it earns is generally not taxed in Canada');
    expect(sp(chromeFr.cta.body)).toContain('Le REER sert à la retraite et le CELIAPP, à l’achat d’une première habitation : ce que vous versez dans l’un ou l’autre peut être déduit de votre revenu imposable.');
    expect(sp(chromeFr.cta.body)).toContain('Le CELI sert à tout projet : il ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada');
  });

  it('the home page’s dated sentence says what each account is for, whichever deadline is next', () => {
    expect(homeEn.fact.fhsa({ year: 2026, rrspDue: 'March 1, 2027' })).toBe('is the last day an FHSA (first-home savings) deposit counts for 2026. For an RRSP (retirement savings), it’s March 1, 2027.');
    expect(homeEn.fact.rrsp({ year: 2026, next: 2027 })).toBe('is the last day an RRSP (retirement savings) deposit counts for 2026. FHSA (first-home savings) deposits now count for 2027.');
    expect(sp(homeFr.fact.fhsa({ year: 2026, rrspDue: '1er mars 2027' }))).toBe('Dernier jour pour qu’une cotisation au CELIAPP (épargne pour une première habitation) compte pour 2026. Pour un REER (épargne-retraite), c’est le 1er mars 2027.');
    expect(sp(homeFr.fact.rrsp({ year: 2026, next: 2027 }))).toBe('Dernier jour pour qu’une cotisation au REER (épargne-retraite) compte pour 2026. Les cotisations au CELIAPP (épargne pour une première habitation) comptent maintenant pour 2027.');
  });
});

// The second tax review (evening of 2026-12-14): PASS WITH NOTES, no figure wrong. Two sentences told a beginner the
// wrong thing about how much they can put in or where a deposit is reported; four more were true but loose.
describe('the second tax review: what the simpler words must still say', () => {
  const src = (name: string) => sources.find((s) => s.rel.endsWith(`/${name}`))!.text;

  it('the limits guide points to your room, not to the yearly limit, for how much you can put in', () => {
    // the guide's intro defines "limit" as the yearly cap on new room; with unused room a person can put in more
    expect(src('limits.en.ts')).toContain('Your room tells you how much you can put in.');
    expect(src('limits.fr.ts')).toContain('Vos droits de cotisation vous disent combien vous pouvez verser.');
    for (const s of sources) {
      expect(s.text, s.rel).not.toContain('Limits tell you the most');
      expect(s.text, s.rel).not.toContain('Les plafonds vous disent le maximum');
    }
  });

  it('a deposit of the first 60 days is listed on Schedule 7 of the year before, in the refund guide as in the deadline guide', () => {
    // CRA, "What to do with unused RRSP, PRPP or SPP contributions" (read 2026-12-14): Schedule 7 of the 2026 return
    // takes the deposits made from March 3, 2026 to March 1, 2027
    expect(src('rrsp-tax-refund.en.ts')).toContain('for the year you made it, or for the year before if you made it in the first 60 days of the year. Otherwise, the CRA may refuse the deduction later.');
    expect(src('rrsp-tax-refund.fr.ts')).toContain('pour l’année où vous l’avez faite, ou pour l’année précédente si vous l’avez faite dans les 60 premiers jours de l’année. Sinon, l’ARC pourrait refuser la déduction plus tard.');
    expect(src('rrsp-deadline.en.ts')).toContain('has to be listed on your ${x.Y} return, on <strong>Schedule 7</strong>');
    expect(src('rrsp-deadline.fr.ts')).toContain('doit être inscrite dans votre déclaration de ${x.Y}, à l’<strong>annexe 7</strong>');
  });

  it('the basic personal amount is a credit for residents of Canada, a marginal rate is a rate, and “single” is said as what it means', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toContain('a tax credit everyone can claim');
      expect(s.text, s.rel).not.toContain('un crédit d’impôt que tout le monde peut demander');
      expect(s.text, s.rel).not.toContain('the tax on your next dollar of income');
      expect(s.text, s.rel).not.toContain('l’impôt sur votre prochain dollar de revenu');
    }
    expect(src('brackets-2027.en.ts')).toContain('(a tax credit every resident of Canada can claim)');
    expect(src('brackets-2027.fr.ts')).toContain('(un crédit d’impôt que tout résident du Canada peut demander)');
    expect(src('rrsp-tax-refund.en.ts')).toContain('is the tax rate on your next dollar of income.');
    expect(src('rrsp-tax-refund.fr.ts')).toContain('est le taux d’imposition de votre prochain dollar de revenu.');
    expect(src('methodology.en.ts')).toContain('the Low-income Individuals and Families Tax credit (for a person with no spouse or partner).');
    expect(src('methodology.fr.ts')).toContain('ou CIPFR (pour une personne sans conjoint).');
  });

  it('the federal basic personal amount shrinks across a range of income, down to its floor', () => {
    expect(src('brackets.en.ts')).toContain('It shrinks above ${n.money(x.from)} of net income, down to ${n.money(x.min)} from ${n.money(x.to)}.');
    expect(src('brackets.fr.ts')).toContain('Il diminue au-delà d’un revenu net de ${n.money(x.from)}, jusqu’à ${n.money(x.min)} à partir de ${n.money(x.to)}.');
  });
});

describe('the two figures the owner checks by hand', () => {
  it('$60,000 with a $5,000 deduction: $1,217 in Ontario, $1,516 in Quebec', () => {
    const saved = (province: 'ON' | 'QC') => Math.round(deductionSavings({ year: DEADLINES.taxYear, province, employmentIncome: 60000 }, 5000));
    expect(DEADLINES.taxYear).toBe(2026);
    expect(saved('ON')).toBe(1217);
    expect(saved('QC')).toBe(1516);
  });
});

describe('the French the review named', () => {
  it('the marginal rate is a « taux d’imposition »', () => {
    for (const s of sources) expect(s.text, s.rel).not.toMatch(/taux d’impôt sur (vos|les) derniers dollars/);
  });

  it('none of the calques: money does not come off « le haut » of an income, an account does not « avoir des droits »', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toMatch(/du haut de (ce|votre|son) revenu/);
      expect(s.text, s.rel).not.toMatch(/(CELIAPP|compte) ouvert [^.]{0,40} a (des|les) droits/);
      expect(s.text, s.rel).not.toContain('Ce qui fait compter la déduction');
      expect(s.text, s.rel).not.toContain('plus cher que ce que vous l’avez payé');
      expect(s.text, s.rel).not.toContain('le compte en lequel');
      expect(s.text, s.rel).not.toContain('en franchise d’impôt');
    }
  });

  // Second round (evening of 2026-12-14): ready for a Quebec audience once two sentences were fixed.
  it('FHSA room starts when the first FHSA opens, unlike TFSA room (the sentence read as the opposite of the English)', () => {
    const fhsa = sources.find((s) => s.rel.endsWith('/fhsa-deadline.fr.ts'))!.text;
    expect(fhsa).toContain('Vos droits de participation au CELIAPP commencent l’année où vous ouvrez votre premier CELIAPP. Ils ne s’accumulent pas à partir de 18 ans, contrairement aux droits de cotisation à ${TFSA_GLOSS}.');
    expect(fhsa).not.toContain('comme c’est le cas dans');
  });

  it('there is no « déclaration ontarienne », and the second round’s calques stay out', () => {
    const refund = sources.find((s) => s.rel.endsWith('/rrsp-tax-refund.fr.ts'))!.text;
    expect(refund).toContain('La contribution-santé est un montant que les résidents de l’Ontario paient en même temps que leur impôt, et qui augmente par échelons avec le revenu.');
    expect(refund).toContain('Le REER fait économiser le plus d’impôt quand votre taux d’imposition est plus bas au moment du retrait');
    for (const s of sources) {
      for (const calque of ['déclaration ontarienne', 'respecte vos droits', 'descendre d’un palier au suivant', 'application de placement ouvre ces comptes', 'la paie de l’ARC', 'produit sa déclaration seule']) {
        expect(s.text, `${s.rel}: ${calque}`).not.toContain(calque);
      }
    }
  });
});

// Read as a first-time visitor (small hours of 2026-12-15): two fresh readers, one per language, went through the
// 11 most-visited pages top to bottom and named where someone who has never heard of these accounts would stop.
// What both of them raised is pinned here; the fifth tax review and the fifth French review read the result.
describe('what a first-time reader stumbled on', () => {
  const file = (name: string) => sources.find((s) => s.rel.endsWith(`/${name}`))!.text;

  it('French never says « ne … qu’une fois l’argent dans le compte » (read as "only one time"), nor English "only counts once"', () => {
    for (const s of sources) {
      expect(s.text, s.rel).not.toMatch(/qu’une fois l’argent/);
      expect(s.text, s.rel).not.toContain('only counts once');
    }
    expect(file('brackets.fr.ts')).toContain('Une cotisation REER ou CELIAPP ne réduit votre impôt que lorsque l’argent est dans le compte.');
    expect(file('guides.fr.ts')).toContain('Une cotisation REER ou CELIAPP ne réduit votre impôt que lorsque l’argent est dans le compte. Il faut aussi que votre revenu soit assez élevé pour que vous payiez de l’impôt sur le revenu, et que vous ayez les droits nécessaires.');
  });

  it('the block before the referral button says what a deduction is, then what makes it count', () => {
    expect(file('savings-calculator.en.ts')).toContain("body: 'The deduction is the amount subtracted from your income before tax is worked out. It counts only if the money is in the account itself (an FHSA or RRSP), not in a regular savings account.'");
    expect(file('savings-calculator.fr.ts')).toContain("body: 'La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle ne compte que si l’argent est dans le compte lui-même (un CELIAPP ou un REER), pas dans un compte d’épargne ordinaire.'");
  });

  it('the limit is on the latest notice of assessment (said beside the deposit since v15), and under the answer how the saving reaches the reader comes before the caveat', () => {
    const en = file('savings-calculator.en.ts');
    const fr = file('savings-calculator.fr.ts');
    expect(en).toContain('Your limit is on your latest Notice of Assessment, which the CRA sends after you file.');
    expect(en).toContain('When you file, that usually means a bigger refund or a smaller bill. It is an estimated tax saving, not a refund amount.`');
    expect(en).not.toContain('it arrives when you file');
    expect(fr).toContain('Votre maximum figure sur le dernier avis de cotisation de l’ARC, reçu après votre déclaration.');
    expect(fr).toContain('En général, cela augmente votre remboursement ou réduit votre solde à payer lors de votre déclaration. C’est une économie d’impôt estimée, pas un montant de remboursement.`');
    // « 1 ¢ vous reviennent » would take the singular; « Vous récupérez environ » fits any number (sixth French review)
    expect(fr).toContain('`Vous récupérez environ <b>${cents} ¢</b> pour chaque dollar versé${ifRoom');
    expect(fr).not.toContain('vous reviennent pour chaque dollar');
    expect(fr).not.toContain('elle arrive quand');
  });

  it('the home plan’s step "The deduction on your tax return" says what a deduction is, with the line it goes on', () => {
    const en = file('plan-view.en.ts');
    const fr = file('plan-view.fr.ts');
    expect(en).toContain('The deduction is the amount subtracted from your income before tax is worked out. It goes on line 20805 of your return; tax software asks for it.');
    expect(en).toContain('The deduction is the amount subtracted from your income before tax is worked out. It goes on line 20800 of your return.');
    expect(fr).toContain('La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle s’inscrit à la ligne 20805 de votre déclaration ; les logiciels d’impôt vous la demandent.');
    expect(fr).toContain('La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle s’inscrit à la ligne 20800 de votre déclaration.');
  });

  it('an estimate is called one above the home page’s table of provinces, and a transfer "usually" has time to arrive', () => {
    expect(file('home.en.ts')).toContain('`Estimated tax saved in ${a.year} by putting');
    expect(file('home.fr.ts')).toContain('`Estimation de l’impôt économisé en ${a.year} en versant');
    expect(file('rrsp-deadline.en.ts')).toContain('A transfer sent a week ahead usually has time to arrive.');
    expect(file('rrsp-deadline.fr.ts')).toContain('Un virement envoyé une semaine d’avance a généralement le temps d’arriver.');
    expect(file('fhsa-deadline.en.ts')).toContain('A transfer sent a week or so before the end of December usually has time to arrive.');
    expect(file('fhsa-deadline.fr.ts')).toContain('Un virement envoyé environ une semaine avant la fin de décembre a généralement le temps d’arriver.');
  });

  it('the chips name what they count: the year’s NEW room on the TFSA calculator, "Deposits" on the RRSP calculator', () => {
    expect(file('tfsa.en.ts')).toContain('now: (x: X) => `New room: ${x.limit} in ${x.year}, ${x.nextLimit} on January 1`');
    expect(file('tfsa.fr.ts')).toContain('now: (x) => `Droits ${x.year} : +${x.limit}. 1er janvier : +${x.nextLimit}`');
    expect(file('rrsp-calculator.en.ts')).toContain('before: (a: A) => `Deposits count for ${a.y} until ${a.due}`');
  });

  it('"balance owing" and the Home Buyers’ Plan are said in plain words where a page first uses them', () => {
    expect(file('tax-refund.en.ts')).toContain('That means a bigger refund or a smaller balance owing (tax you still have to pay).');
    expect(file('take-home-pay.en.ts')).toContain('as a bigger refund or a smaller balance owing (tax you still have to pay), not on your pay cheque.');
    expect(file('blog__rrsp-vs-fhsa.json')).toContain("must be repaid under the Home Buyers' Plan (a federal program for taking money out of an RRSP to buy a home).");
    expect(sources.find((s) => s.rel.endsWith('/fr/blog__rrsp-vs-fhsa.json'))!.text).toContain('doit être remboursé dans le cadre du Régime d’accession à la propriété (un programme fédéral qui permet de retirer de l’argent d’un REER pour acheter une habitation).');
  });

  it('the French refund calculator’s intro keeps the live site’s nine lines on a phone (its income box had slipped under the first screen)', () => {
    expect(file('tax-refund.fr.ts')).toContain('Ce calculateur estime si vous en recevrez un ou si vous aurez un solde à payer en produisant votre déclaration.');
  });
});

// Read again where the scripts draw the text (small hours of 2026-12-15): the first two readers and `check:mentions`
// see the built HTML only, so two more readers went through what the calculators and the home plan write once a
// visitor types. What they stumbled on that wording could fix is pinned here. What they found in the choice
// between accounts itself (the plan reads the bracket rate before the deposit, the calculator the rate after it)
// is logic, and was left for the owner (HANDOFF.md).
describe('what a first-time reader stumbled on in the text the scripts draw', () => {
  const file = (name: string) => sources.find((s) => s.rel.endsWith(`/${name}`))!.text;
  const count = (text: string, part: string) => text.split(part).length - 1;

  it('where the calculator brings up a TFSA, it names the account in full and says it takes nothing off this year’s tax', () => {
    const en = file('savings-calculator.en.ts');
    const fr = file('savings-calculator.fr.ts');
    expect(en).toContain('A TFSA (Tax-Free Savings Account) gives no deduction, so a deposit takes nothing off this year’s tax. What it earns generally isn’t taxed in Canada');
    expect(en).toContain('A TFSA (Tax-Free Savings Account) gives no deduction, but what it earns generally isn’t taxed in Canada');
    expect(fr).toContain('Un CELI (compte d’épargne libre d’impôt) ne donne aucune déduction : une cotisation ne réduit donc pas votre impôt de cette année. Ce qu’il rapporte n’est généralement pas imposé au Canada');
    expect(fr).toContain('Un CELI (compte d’épargne libre d’impôt) ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada');
  });

  it('the reason given is the figure the page shows ("Tax on your next dollar"), never a saving per dollar that the answer above can contradict', () => {
    // The block and the card appear when the rate after the deposit is under RRSP_FIRST_RATE. "Your RRSP deduction
    // saves less than 25¢ per dollar right now" sat under "About 27¢ comes back for each dollar you put in" in about
    // one state in five; "one more dollar would save less than 25¢" is false where a credit or a premium phases in
    // just below (Ontario, Prince Edward Island). The rate on the next dollar of income is what the branch reads.
    const en = file('savings-calculator.en.ts');
    const fr = file('savings-calculator.fr.ts');
    // …followed each time by why that rate matters, as a general truth and not as a figure for the next dollar deposited
    expect(count(en, 'With these figures, your next dollar of income would be taxed at less than ${pct}%. A deduction saves more when that rate is higher.')).toBe(3);
    expect(count(fr, 'Avec ces chiffres, votre prochain dollar de revenu serait imposé à moins de ${pct} %. Une déduction fait économiser plus quand ce taux est plus élevé.')).toBe(3);
    for (const gone of ['saves less than', 'save less than', 'At your rate each dollar']) expect(en, gone).not.toContain(gone);
    for (const gone of ['économiser moins de', 'À votre taux, chaque dollar']) expect(fr, gone).not.toContain(gone);
  });

  it('who a deposit helps is said without "owe" or « de l’impôt à payer », which a reader shown a refund takes for a balance owing', () => {
    for (const name of ['tax-refund.en.ts', 'take-home-pay.en.ts']) {
      expect(file(name), name).toContain('If your income is high enough to pay income tax and you have room (the most you can put in and deduct), a deposit');
      expect(file(name), name).not.toContain('If you owe tax');
    }
    expect(file('tax-refund.en.ts')).toContain('a deposit made by that year’s deadline lowers your tax for that year. That means a bigger refund');
    for (const name of ['tax-refund.fr.ts', 'take-home-pay.fr.ts']) {
      expect(file(name), name).toContain('Si vous avez les droits nécessaires (le maximum que vous pouvez verser et déduire) et un revenu assez élevé pour payer de l’impôt, une cotisation');
      expect(file(name), name).not.toContain('Si vous avez de l’impôt à payer');
    }
    expect(file('tax-refund.fr.ts')).toContain('réduit votre impôt de cette année-là. Vous obtenez alors un remboursement plus élevé');
  });

  it('a rate that is a tax rate says so on the home plan, where the other rates are returns', () => {
    expect(file('plan-view.en.ts')).toContain('and the tax rate in retirement is often lower.');
    expect(file('plan-view.en.ts')).toContain('often at a lower rate than your tax rate today.');
    expect(file('plan-view.fr.ts')).toContain('et le taux d’imposition à la retraite est souvent plus bas.');
    expect(file('plan-view.fr.ts')).toContain('souvent à un taux plus bas que votre taux d’imposition d’aujourd’hui.');
  });
  it('the notes under the answer state a rule, with no "still", no "can wait" and no "you could get more" (read as an error, as advice and as a promise)', () => {
    const en = file('savings-calculator.en.ts'), fr = file('savings-calculator.fr.ts');
    expect(en).toContain('`Your next ${room} of deductions saves about ${cents}¢ per dollar`');
    expect(en).toContain('An RRSP or FHSA contribution you don’t deduct this year can be deducted in a later year.`');
    expect(en).toContain("title: 'The deduction can be claimed in a later year',");
    expect(fr).toContain('`Vos prochains ${room} de déductions font économiser environ ${cents} ¢ par dollar`');
    expect(fr).toContain('Une cotisation REER ou CELIAPP que vous ne déduisez pas cette année peut être déduite une année suivante.`');
    expect(fr).toContain("title: 'La déduction peut être demandée une année suivante',");
    for (const gone of ['still saves', 'Anything beyond can wait', 'You could get more', 'font encore économiser', 'Le reste peut attendre', 'Vous pourriez obtenir plus']) {
      expect(en).not.toContain(gone);
      expect(fr).not.toContain(gone);
    }
  });

  it('the fold under the income field of a province page says what an RRSP or FHSA can lower: the tax, not "it"', () => {
    expect(file('savings-calculator.en.ts')).toContain("lowerFold: 'An RRSP or FHSA can lower tax',");
    expect(file('savings-calculator.fr.ts')).toContain("lowerFold: 'Un REER ou un CELIAPP peut réduire cet impôt',");
  });
});
