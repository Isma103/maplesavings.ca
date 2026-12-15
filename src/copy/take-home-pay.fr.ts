// Version française de ./take-home-pay.en.ts (voir docs/FRENCH.md). Les montants et les taux arrivent
// déjà écrits à la française (« 60 000 $ », « 5,95 % ») : aucun chiffre n’est tapé ici.
//  : espace insécable avant « : ; ? ! % $ ».
import type { Copy, ScriptCopy, ThpArgs } from './take-home-pay.en';
import { RRSP, FHSA, RRSP_GLOSS } from './accounts.fr';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';
type X = ThpArgs;
const NBSP = ' ';

/** « a, b, c et d ». */
const liste = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);
/** « 45 123 $ au Québec (1 736 $ aux deux semaines) », pour chaque province d’un salaire courant. */
const parProvince = (a: X['at'][number]) => liste(a.cells.map((c) => `<strong>${c.net}</strong> ${PROVINCE_IN[c.code]} (${c.biweekly} aux deux semaines)`));

export const fr: Copy = {
  title: (year) => `Calcul du salaire net ${year} (Québec et Canada)`,
  description: (year) => `Du salaire brut au salaire net ${year}, au Québec ou ailleurs au Canada : impôt, RRQ ou RPC, assurance-emploi et RQAP retenus, par année, par mois et par paie.`,
  name: 'Calculateur de salaire net',
  h1: 'Calculateur de salaire net',
  // Ce que le calculateur montre, puis le nom des retenues (passe de simplification, 2026-12-14).
  lede: 'Ce calculateur montre ce qu’il reste de votre salaire après l’impôt et les autres retenues sur votre paie. Ces retenues sont le RRQ ou le RPC (Régime de rentes du Québec ou Régime de pensions du Canada), l’assurance-emploi et, au Québec, le RQAP (Régime québécois d’assurance parentale).',
  answer: (x) => `Par exemple, en ${x.year}, un salaire de ${x.ex.salary} ${PROVINCE_IN[x.ex.code]} donne un salaire net d’environ ${x.ex.net} par année (${x.ex.biweekly} aux deux semaines), après l’impôt, ${x.ex.code === 'QC' ? 'le RRQ, l’assurance-emploi et le RQAP' : 'le RPC et l’assurance-emploi'}.`,
  form: {
    label: 'Votre salaire',
    salary: 'Votre salaire pour l’année',
    salaryHint: 'avant impôt',
    slider: 'Curseur du salaire',
    province: 'Province ou territoire',
    more: 'Plus d’options',
    // Sur le volet fermé : la première mention d’un REER dans la page, avec la glose courte du site (./accounts.fr.ts).
    moreEmpty: () => `L’argent versé dans ${RRSP_GLOSS}`,
    rrsp: 'Ce que vous versez dans un REER cette année',
    rrspHint: 'réduit l’impôt',
  },
  out: {
    label: 'Votre salaire net',
    example: 'Exemple',
    yours: 'Vos chiffres',
    slipLabel: (year) => `Salaire net pour ${year}`,
    // Sous le montant : ce qu’est ce montant, en une phrase qui reste vraie quoi qu’on entre (une cotisation REER fait partie des montants ci-dessous).
    sub: 'Ce qu’il reste de votre salaire pour l’année, une fois soustraits les montants ci-dessous.',
    monthly: 'Par mois',
    biweekly: 'Aux deux semaines',
    semimonthly: 'Deux fois par mois',
    weekly: 'Par semaine',
    gross: 'Salaire avant impôt',
    fed: 'Impôt fédéral',
    prov: { before: 'Impôt ', name: 'provincial', after: '' },
    pension: 'RPC, y compris la deuxième cotisation',
    ei: 'Cotisations à l’assurance-emploi',
    qpip: 'Cotisations au RQAP',
    rrsp: 'Versé dans votre REER',
    net: 'Salaire net',
    how: 'Le détail du calcul',
    avg: 'Part de votre paie qui est retenue',
    marg: 'Taux marginal d’imposition (environ ce que chaque dollar déduit pour un REER fait économiser d’impôt)',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Le calcul vaut pour un salarié qui n’a pas d’autre revenu. Il utilise les taux ${x.year} de l’ARC (Agence du revenu du Canada) et de Revenu Québec, vérifiés le ${x.ratesChecked}. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Notre méthode de calcul',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les deux comptes et l’effet d’une cotisation,
  // dits comme une information, jamais comme une consigne d’ouvrir un compte. Un court paragraphe par entrée.
  next: {
    title: 'Une cotisation à un REER ou à un CELIAPP peut réduire votre impôt',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation vous ferait économiser',
    // Une fonction, comme en anglais (./take-home-pay.en.ts, next.body).
    body: () => [
      RRSP,
      `${FHSA} Ce compte est réservé aux acheteurs d’une première habitation.`,
      'Si vous avez les droits nécessaires (le maximum que vous pouvez verser et déduire) et un revenu assez élevé pour payer de l’impôt, une cotisation réduit votre impôt de l’année. L’économie se voit généralement quand vous produisez votre déclaration de revenus, sous forme d’un remboursement plus élevé ou d’un solde à payer moins élevé, pas sur votre paie.',
    ],
  },
  common: {
    h: (year) => `Salaire net en ${year} selon le salaire brut`,
    intro: 'Chaque montant est ce qu’il reste du salaire après l’impôt fédéral et provincial, les cotisations au RRQ ou au RPC et à l’assurance-emploi et, au Québec, les cotisations au RQAP. Il vaut pour un salarié qui n’a pas d’autre revenu ni de déduction. En dessous figure la paie aux deux semaines, soit le salaire net de l’année divisé par 26. Ce sont des estimations : vos paies dépendent aussi de la façon dont votre employeur retient l’impôt, ainsi que des avantages sociaux, des régimes de retraite et des cotisations syndicales.',
    caption: (year, places) => `Salaire net en ${year} selon le salaire, par année et aux deux semaines, ${liste(places.map((p) => PROVINCE_IN[p.code]))}`,
    salary: 'Salaire',
    short: { BC: 'C.-B.' },
    perYear: 'par année',
    perTwoWeeks: 'aux deux semaines',
  },
  breakdown: {
    h: (code) => `Où va l’argent ${PROVINCE_IN[code]}`,
    intro: (code, _name, abatement, ympe) => {
      const premier = code === 'QC'
        ? `Les mêmes salaires au Québec, ligne par ligne. L’impôt fédéral est indiqué après l’abattement du Québec, qui réduit de ${abatement} l’impôt fédéral des résidents du Québec.`
        : `Les mêmes salaires ${PROVINCE_IN[code]}, ligne par ligne.${code === 'ON' ? ' L’impôt de l’Ontario comprend la contribution-santé de l’Ontario.' : ''}`;
      return `${premier} La colonne ${code === 'QC' ? 'RRQ' : 'RPC'} comprend la deuxième cotisation, sur la paie au-delà de ${ympe}. Chaque ligne est arrondie au dollar${NBSP}: le salaire net est donc le salaire moins les lignes.`;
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
    { q: 'Comment le salaire net est-il calculé ?', a: `<p>C’est votre salaire avant impôt, moins l’impôt fédéral et provincial, les cotisations au RPC ou au RRQ (y compris la deuxième cotisation, appelée RPC2 ou RRQ2, sur la paie au-delà de ${x.p.ympe}), les cotisations à l’assurance-emploi et, au Québec, les cotisations au RQAP. L’impôt est réduit par le montant personnel de base (un crédit d’impôt que tout résident du Canada peut demander), le montant canadien pour emploi (un crédit fédéral pour les salariés, qui vaut au plus environ ${x.p.ceaCredit} pour ${x.year}) et les crédits pour vos cotisations au RPC et à l’assurance-emploi. Au Québec, les crédits pour les cotisations au RRQ, à l’assurance-emploi et au RQAP ne s’appliquent que dans la déclaration fédérale.</p>` },
    { q: `Quel est le salaire net pour ${x.ex.salary} par année ${PROVINCE_IN[x.ex.code]} ?`, a: `<p>Environ <strong>${x.ex.net}</strong> par année en ${x.year}, soit ${x.ex.biweekly} aux deux semaines. L’impôt est d’environ ${x.ex.tax}, et ${x.ex.code === 'QC' ? 'le RRQ, la deuxième cotisation au RRQ, l’assurance-emploi et le RQAP' : 'le RPC, la deuxième cotisation au RPC et l’assurance-emploi'} totalisent ${x.ex.payroll}.</p>` },
    { q: `Quels sont les maximums du RRQ, du RQAP et de l’assurance-emploi pour ${x.year} ?`, a: `<p>Au Québec : RRQ, ${x.p.qppRate} des gains entre ${x.p.exemption} et ${x.p.ympe}, pour un maximum de ${x.p.qppMax}, plus la deuxième cotisation de ${x.p.cpp2Rate} entre ${x.p.ympe} et ${x.p.yampe} (jusqu’à ${x.p.cpp2Max}) ; RQAP, ${x.p.qpipRate} jusqu’à ${x.p.qpipInsurable} de revenus assurables, pour un maximum de ${x.p.qpipMax} ; assurance-emploi, ${x.p.eiQcRate} jusqu’à ${x.p.eiInsurable}, pour un maximum de ${x.p.eiQcMax}. Ailleurs au Canada : RPC, ${x.p.cppRate} des gains entre ${x.p.exemption} et ${x.p.ympe}, pour un maximum de ${x.p.cppMax}, plus la même deuxième cotisation ; assurance-emploi, ${x.p.eiRate} jusqu’à ${x.p.eiInsurable} de gains assurables, pour un maximum de ${x.p.eiMax}.</p>` },
    { q: 'Pourquoi ma paie est-elle différente de cette estimation ?', a: '<p>Votre employeur calcule l’impôt à retenir une période de paie à la fois, sans tenir compte des déductions ou des crédits que vous demandez dans votre déclaration de revenus. Les avantages sociaux, les cotisations à un régime de retraite, les cotisations syndicales et les primes font aussi varier votre paie. Le montant annuel affiché ici est plus proche de ce que vous devez pour toute l’année.</p>' },
    { q: 'Une cotisation REER augmente-t-elle mon salaire net ?', a: '<p>Pas sur votre paie, sauf si votre employeur offre un REER collectif par retenue sur le salaire. Si vous avez les droits nécessaires, elle réduit votre impôt de l’année, ce qui se voit généralement quand vous produisez votre déclaration de revenus, sous forme d’un remboursement plus élevé ou d’un solde à payer moins élevé.</p>' },
    ...x.at.map((a) => ({ q: `Combien reste-t-il d’un salaire de ${a.salary} par année après impôt${NBSP}?`, a: `<p>En ${x.year}, sur un salaire de ${a.salary}, il reste après impôt et cotisations environ ${parProvince(a)}, pour un salarié qui n’a pas d’autre revenu. Utilisez le calculateur ci-dessus pour une autre province ou un autre salaire.</p>` })),
  ],
  more: (year, ahead) => [
    { href: '/blog/marginal-tax-rate-explained/', label: 'Le taux marginal d’imposition, expliqué' },
    { href: `/blog/tax-brackets-canada-${year}/`, label: 'Les paliers d’imposition de chaque province' },
    ...(ahead ? [{ href: ahead, label: `Les paliers de ${year + 1}, pour la paie dès janvier` }] : []),
    { href: '/rrsp-calculator/', label: 'Ce qu’une cotisation REER fait économiser' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'Comment réduire votre impôt' },
    { href: '/investment-calculator/', label: 'Ce que des épargnes régulières pourraient devenir' },
  ],
  // La bande de fin, à côté du bouton de parrainage : un fait et sa condition, pas une consigne.
  cta: {
    title: 'Un REER ou un CELIAPP peut réduire l’impôt sur ce que vous gagnez',
    body: 'La partie de votre paie que vous versez dans un REER ou un CELIAPP peut être soustraite du revenu sur lequel vous payez de l’impôt, si vous avez les droits nécessaires. Vous payez alors moins d’impôt sur cette somme.',
  },
};

export const frScript: ScriptCopy = {
  peek: 'Salaire net par mois',
  example: (_amount, salary, code, _name, year) => `Un salaire de ${salary} ${PROVINCE_IN[code]}, en ${year}.`,
  filled: 'Nous avons repris ce que vous avez entré plus tôt pendant cette visite. Ces données restent sur cet appareil.',
  provName: (code) => PROVINCE_OF[code],
  pension: (quebec, second) => {
    const plan = quebec ? 'RRQ' : 'RPC';
    return second ? `${plan}, y compris la deuxième cotisation` : plan;
  },
  announce: (year, net, month) => `Salaire net pour ${year} : ${net} par année, ${month} par mois.`,
  lowIncome: (code) => `Si votre revenu est faible, la réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code]} peut diminuer encore votre impôt provincial, parfois jusqu’à zéro. Cette estimation n’en tient pas compte.`,
  over: (used) => `C’est plus que le salaire indiqué plus haut : nous avons donc utilisé ${used}. `,
  beyond: (put, max) => `On suppose que vous avez ${put} de droits de cotisation REER. Une seule année en ajoute au plus ${max} : un tel montant n’est possible qu’avec des droits inutilisés des années précédentes.`,
  // La cotisation tient dans les droits d’une année : ce que sont ces droits, et où le maximum est écrit.
  assumes: (put) => `On suppose que vous avez ${put} de droits de cotisation REER (le maximum que vous pouvez verser et déduire). Votre maximum déductible figure sur votre avis de cotisation, le résumé que l’ARC envoie après votre déclaration.`,
  recap: (put) => `REER ${put}`,
};
