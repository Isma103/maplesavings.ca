// Version française de ./take-home-pay.en.ts (voir docs/FRENCH.md). Les montants et les taux arrivent
// déjà écrits à la française (« 60 000 $ », « 5,95 % ») : aucun chiffre n’est tapé ici.
//  : espace insécable avant « : ; ? ! % $ ».
import type { Copy, ScriptCopy, ThpArgs } from './take-home-pay.en';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';
type X = ThpArgs;
const NBSP = ' ';

/** « Québec : 45 123 $ (1 736 $ aux deux semaines) », une ligne par province d’un salaire courant. */
const parProvince = (a: X['at'][number]) => `<ul>${a.cells.map((c) => `<li>${c.name} : <strong>${c.net}</strong> (${c.biweekly} aux deux semaines)</li>`).join('')}</ul>`;

export const fr: Copy = {
  title: (year) => `Calcul du salaire net ${year} (Québec et Canada)`,
  description: (year) => `Du salaire brut au salaire net ${year}, au Québec ou ailleurs au Canada : impôt, RRQ ou RPC, assurance-emploi et RQAP retenus, par année, par mois et par paie.`,
  name: 'Calculateur de salaire net',
  h1: 'Calculateur de salaire net',
  // Ce que le calculateur montre, en une phrase ; les lignes du résultat nomment chaque retenue.
  lede: 'Voyez ce qu’il reste de votre salaire après l’impôt et les autres retenues sur votre paie.',
  form: {
    label: 'Votre salaire',
    salary: 'Votre salaire pour l’année',
    salaryHint: 'avant impôt',
    slider: 'Curseur du salaire',
    province: 'Province ou territoire',
    more: 'Plus d’options',
    moreEmpty: 'L’argent versé dans un REER (un compte pour la retraite)',
    rrsp: 'Ce que vous versez dans un REER cette année',
    rrspHint: 'réduit l’impôt',
  },
  out: {
    label: 'Votre salaire net',
    example: 'Exemple',
    yours: 'Vos chiffres',
    slipLabel: (year) => `Salaire net pour ${year}`,
    // Sous le montant : ce qu’est ce montant, en une phrase qui reste vraie quoi qu’on entre (une cotisation REER fait partie des montants ci-dessous).
    sub: 'Ce que vous gardez pour l’année, après les montants ci-dessous.',
    monthly: 'Par mois',
    biweekly: 'Aux deux semaines',
    semimonthly: 'Deux fois par mois',
    weekly: 'Par semaine',
    gross: 'Salaire avant impôt',
    fed: 'Impôt fédéral',
    prov: { before: 'Impôt ', name: 'provincial', after: '' },
    pension: 'RPC et 2e cotisation (Régime de pensions du Canada)',
    ei: 'Assurance-emploi',
    qpip: 'RQAP (assurance parentale)',
    rrsp: 'Versé dans votre REER',
    net: 'Salaire net',
    how: 'Le détail du calcul',
    avg: 'Part de votre paie qui est retenue',
    marg: 'Taux marginal d’imposition (environ ce que chaque dollar déduit pour un REER fait économiser d’impôt)',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Un salarié, sans autre revenu. Taux vérifiés le ${x.ratesChecked}.`,
    fineLink: 'Notre méthode',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les deux comptes et l’effet d’une cotisation,
  // dits comme une information, jamais comme une consigne d’ouvrir un compte. Un court paragraphe par entrée.
  next: {
    title: 'Une cotisation à un REER ou à un CELIAPP peut réduire votre impôt',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation pourrait vous épargner',
    body: 'Un REER sert à la retraite ; un CELIAPP, à une première habitation. Jusqu’à votre plafond, l’argent versé réduit le revenu sur lequel vous payez de l’impôt.',
  },
  common: {
    h: (year) => `Salaire net en ${year} selon le salaire brut`,
    intro: 'Ce qu’il reste après l’impôt, le RRQ ou le RPC, l’assurance-emploi et, au Québec, le RQAP. Un salarié, sans autre revenu ni déduction.',
    caption: (year, places) => `Salaire net en ${year} selon le salaire, par année et aux deux semaines : ${places.map((p) => p.name).join(', ')}`,
    salary: 'Salaire',
    short: { BC: 'C.-B.' },
    perYear: 'par année',
    perTwoWeeks: 'aux deux semaines',
  },
  breakdown: {
    h: (code) => `Où va l’argent ${PROVINCE_IN[code]}`,
    intro: (code, _name, abatement, ympe) => {
      const premier = code === 'QC'
        ? `Impôt fédéral après l’abattement, qui réduit de ${abatement} l’impôt fédéral des résidents du Québec.`
        : code === 'ON' ? 'L’impôt de l’Ontario comprend la contribution-santé de l’Ontario.' : '';
      return `${premier} ${code === 'QC' ? 'RRQ' : 'RPC'} : deuxième cotisation comprise, sur la paie au-delà de ${ympe}.`.trim();
    },
    caption: (year, code) => `Impôt, cotisations et salaire net ${PROVINCE_IN[code]} en ${year}, selon le salaire`,
    th: (code) => ({
      salary: 'Salaire',
      fed: code === 'QC' ? 'Impôt fédéral après abattement' : 'Impôt fédéral',
      prov: `Impôt ${PROVINCE_OF[code]}`,
      cpp: code === 'QC' ? 'RRQ' : 'RPC',
      ei: 'Assurance-emploi',
      qpip: 'RQAP',
      net: 'Salaire net',
    }),
  },
  faqTitle: 'Questions sur le salaire net',
  faq: (x: X) => [
    { q: 'Comment le salaire net est-il calculé ?', a: `<p>Votre salaire avant impôt, moins :</p><ul><li>l’impôt fédéral et provincial ;</li><li>le RRQ (Régime de rentes du Québec) ou, ailleurs, le RPC (Régime de pensions du Canada), avec une deuxième cotisation (RRQ2 ou RPC2, sur la paie au-delà de ${x.p.ympe}) ;</li><li>l’assurance-emploi et, au Québec, le RQAP.</li></ul><p>Des crédits réduisent l’impôt : le montant personnel de base, le montant canadien pour emploi (un crédit fédéral pour les salariés, qui vaut au plus environ ${x.p.ceaCredit} pour ${x.year}) et ces cotisations (au Québec, dans la déclaration fédérale seulement).</p>` },
    { q: `Quel est le salaire net pour ${x.ex.salary} par année ${PROVINCE_IN[x.ex.code]} ?`, a: `<p>Environ <strong>${x.ex.net}</strong> par année en ${x.year}, soit ${x.ex.biweekly} aux deux semaines. L’impôt est d’environ ${x.ex.tax}, et ${x.ex.code === 'QC' ? 'le RRQ, la deuxième cotisation au RRQ, l’assurance-emploi et le RQAP' : 'le RPC, la deuxième cotisation au RPC et l’assurance-emploi'} totalisent ${x.ex.payroll}.</p>` },
    { q: `Quels sont les maximums du RRQ, du RQAP et de l’assurance-emploi pour ${x.year} ?`, a: `<ul><li><strong>RRQ :</strong> ${x.p.qppRate} des gains entre ${x.p.exemption} et ${x.p.ympe}, au plus ${x.p.qppMax}.</li><li><strong>Deuxième cotisation :</strong> ${x.p.cpp2Rate} entre ${x.p.ympe} et ${x.p.yampe}, au plus ${x.p.cpp2Max}.</li><li><strong>RQAP :</strong> ${x.p.qpipRate} jusqu’à ${x.p.qpipInsurable}, au plus ${x.p.qpipMax}.</li><li><strong>Assurance-emploi au Québec :</strong> ${x.p.eiQcRate} jusqu’à ${x.p.eiInsurable}, au plus ${x.p.eiQcMax}.</li><li><strong>Ailleurs au Canada :</strong> RPC ${x.p.cppRate}, au plus ${x.p.cppMax}, et la même deuxième cotisation ; assurance-emploi ${x.p.eiRate}, au plus ${x.p.eiMax}.</li></ul>` },
    { q: 'Pourquoi ma paie est-elle différente de cette estimation ?', a: '<p>Votre employeur calcule l’impôt une période de paie à la fois, sans les déductions ni les crédits que vous demandez dans votre déclaration.</p><p>Les avantages sociaux, les cotisations de retraite ou syndicales et les primes la font aussi varier. Le montant annuel affiché ici est plus proche de ce que vous devez pour l’année.</p>' },
    { q: 'Une cotisation REER augmente-t-elle mon salaire net ?', a: '<p>Pas sur votre paie, sauf si votre employeur offre un REER collectif par retenue sur le salaire. Si vous avez les droits nécessaires, elle réduit votre impôt de l’année : à la déclaration, un remboursement plus élevé ou un solde à payer moins élevé. L’argent retiré d’un REER est imposé.</p>' },
    ...x.at.map((a) => ({ q: `Combien reste-t-il d’un salaire de ${a.salary} par année après impôt${NBSP}?`, a: `<p>En ${x.year}, environ :</p>${parProvince(a)}<p>Pour un salarié sans autre revenu.</p>` })),
  ],
  more: (year, ahead) => [
    { href: `/blog/tax-brackets-canada-${year}/`, label: 'Les paliers d’imposition de chaque province' },
    ...(ahead ? [{ href: ahead, label: `Les paliers de ${year + 1}, pour la paie dès janvier` }] : []),
    { href: '/rrsp-calculator/', label: 'Ce qu’une cotisation REER fait économiser' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'Comment réduire votre impôt' },
  ],
};

export const frScript: ScriptCopy = {
  peek: 'Salaire net par mois',
  example: (_amount, salary, code, _name, year) => `Un salaire de ${salary} ${PROVINCE_IN[code]}, en ${year}.`,
  filled: 'Vos chiffres viennent de ce que vous avez entré plus tôt pendant cette visite. Ils restent sur cet appareil.',
  provName: (code) => PROVINCE_OF[code],
  pension: (quebec, second) => {
    const plan = quebec ? 'RRQ' : 'RPC';
    return `${second ? `${plan} et 2e cotisation` : plan} (${quebec ? 'Régime de rentes du Québec' : 'Régime de pensions du Canada'})`;
  },
  announce: (year, net, month) => `Salaire net pour ${year} : ${net} par année, ${month} par mois.`,
  lowIncome: (code) => `Non comptée : la réduction d’impôt ${PROVINCE_OF[code]} pour les personnes à faible revenu. Si votre revenu est faible, votre impôt provincial peut être plus bas, parfois nul.`,
  over: (used) => `Plus que le salaire indiqué plus haut : nous avons utilisé ${used}. `,
  beyond: (put, max) => `On suppose ${put} de droits de cotisation REER. Une année en ajoute au plus ${max} ; le reste doit venir de droits inutilisés des années précédentes.`,
  // La cotisation tient dans les droits d’une année : ce que sont ces droits, et où le maximum est écrit.
  assumes: (put) => `On suppose ${put} de droits de cotisation REER (le maximum que vous pouvez verser et déduire). Votre maximum figure sur votre dernier avis de cotisation de l’ARC.`,
  recap: (put) => `REER ${put}`,
};
