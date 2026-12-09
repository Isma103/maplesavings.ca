// Version française de ./take-home-pay.en.ts (voir docs/FRENCH.md). Les montants et les taux arrivent
// déjà écrits à la française (« 60 000 $ », « 5,95 % ») : aucun chiffre n’est tapé ici.
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy, ScriptCopy, ThpArgs } from './take-home-pay.en';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';
type X = ThpArgs;

export const fr: Copy = {
  title: (year) => `Calcul du salaire net ${year} (Québec et Canada)`,
  description: (year) => `Calculez votre salaire net ${year} au Québec ou ailleurs au Canada : impôt, RRQ ou RPC, assurance-emploi et RQAP retenus, par année, par mois et par paie.`,
  name: 'Calculateur de salaire net',
  h1: 'Calculateur de salaire net',
  lede: 'Ce qui arrive dans votre compte après l’impôt, le RPC ou le RRQ, l’assurance-emploi et, au Québec, le RQAP.',
  form: {
    label: 'Votre salaire',
    salary: 'Votre salaire pour l’année',
    salaryHint: 'avant impôt',
    slider: 'Curseur du salaire',
    province: 'Province ou territoire',
    more: 'Plus d’options',
    moreEmpty: 'Une cotisation REER',
    rrsp: 'Cotisation à un REER cette année',
    rrspHint: 'réduit l’impôt',
  },
  out: {
    label: 'Votre salaire net',
    example: 'Exemple',
    slipLabel: (year) => `Salaire net pour ${year}`,
    monthly: 'Par mois',
    biweekly: 'Aux deux semaines',
    semimonthly: 'Deux fois par mois',
    weekly: 'Par semaine',
    gross: 'Salaire avant impôt',
    fed: 'Impôt fédéral',
    prov: { before: 'Impôt ', name: 'provincial', after: '' },
    pension: { name: 'RPC', after: ', y compris la deuxième cotisation' },
    ei: 'Cotisations à l’assurance-emploi',
    qpip: 'Cotisations au RQAP',
    rrsp: 'Versé dans votre REER',
    net: 'Salaire net',
    how: 'Le détail du calcul',
    avg: 'Part de votre paie qui est retenue',
    marg: 'Impôt sur votre prochain dollar (taux marginal)',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Calcul fait pour un salarié qui n’a pas d’autre revenu, avec les taux ${x.year} de l’ARC et de Revenu Québec, vérifiés le ${x.ratesChecked}. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Notre méthode de calcul',
  },
  next: {
    title: 'Gardez une plus grande part de ce que vous gagnez',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation vous ferait économiser',
    body: 'L’argent que vous versez dans un REER ou un CELIAPP est déduit de votre revenu imposable : vous pouvez donc payer moins d’impôt pour l’année, si vous avez de l’impôt à payer et les droits nécessaires. Le CELIAPP est réservé aux personnes qui achètent une première habitation. L’économie revient généralement sous forme de remboursement quand vous produisez votre déclaration de revenus, pas sur votre paie.',
  },
  faqTitle: 'Questions sur le salaire net',
  faq: (x: X) => [
    { q: 'Comment le salaire net est-il calculé ?', a: '<p>C’est le salaire brut moins l’impôt fédéral et provincial, les cotisations au RPC ou au RRQ (y compris la deuxième cotisation au RPC), les cotisations à l’assurance-emploi et, au Québec, les cotisations au RQAP. L’impôt est réduit par le montant personnel de base, le montant canadien pour emploi et les crédits pour vos cotisations au RPC et à l’assurance-emploi.</p>' },
    { q: `Quel est le salaire net pour ${x.ex.salary} par année ${PROVINCE_IN[x.ex.code]} ?`, a: `<p>Environ <strong>${x.ex.net}</strong> par année en ${x.year}, soit ${x.ex.biweekly} aux deux semaines. L’impôt est d’environ ${x.ex.tax}, et le RPC, la deuxième cotisation au RPC et l’assurance-emploi totalisent ${x.ex.payroll}.</p>` },
    { q: `Quels sont les maximums du RPC et de l’assurance-emploi pour ${x.year} ?`, a: `<p>RPC : ${x.p.cppRate} des gains entre ${x.p.exemption} et ${x.p.ympe}, pour un maximum de ${x.p.cppMax}, plus la deuxième cotisation au RPC de ${x.p.cpp2Rate} entre ${x.p.ympe} et ${x.p.yampe} (jusqu’à ${x.p.cpp2Max}). Assurance-emploi : ${x.p.eiRate} jusqu’à ${x.p.eiInsurable} de gains assurables, pour un maximum de ${x.p.eiMax}. Au Québec, le taux du RRQ est de ${x.p.qppRate} (jusqu’à ${x.p.qppMax}), celui de l’assurance-emploi, de ${x.p.eiQcRate}, et celui du RQAP, de ${x.p.qpipRate} jusqu’à ${x.p.qpipInsurable}.</p>` },
    { q: 'Pourquoi ma paie est-elle différente de cette estimation ?', a: '<p>Les retenues à la source sont calculées pour chaque période de paie et ne tiennent pas compte des déductions ou des crédits que vous demandez dans votre déclaration de revenus. Les avantages sociaux, les cotisations à un régime de retraite, les cotisations syndicales et les primes les font aussi varier. Le montant annuel affiché ici est plus proche de ce que vous devez vraiment pour l’année.</p>' },
    { q: 'Une cotisation REER augmente-t-elle mon salaire net ?', a: '<p>Pas sur votre paie, sauf si votre employeur offre un REER collectif par retenue sur le salaire. Elle réduit votre impôt de l’année, ce qui vous revient généralement sous forme de remboursement quand vous produisez votre déclaration de revenus.</p>' },
  ],
  more: [
    { href: '/blog/marginal-tax-rate-explained/', label: 'Le taux marginal d’imposition, expliqué' },
    { href: '/blog/tax-brackets-canada-2026/', label: 'Les paliers d’imposition de chaque province' },
    { href: '/rrsp-calculator/', label: 'Ce qu’une cotisation REER fait économiser' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'Comment réduire votre impôt' },
    { href: '/investment-calculator/', label: 'Ce que des épargnes régulières pourraient devenir' },
  ],
  cta: {
    title: 'Payez moins d’impôt sur ce que vous gagnez',
    body: 'Verser une partie de votre paie dans un REER ou un CELIAPP réduit l’impôt que vous payez sur cette somme. Ouvrir un compte prend quelques minutes.',
  },
};

export const frScript: ScriptCopy = {
  peek: 'Salaire net par mois',
  filled: 'Nous avons repris ce que vous avez entré plus tôt pendant cette visite. Ces données restent sur cet appareil.',
  provName: (code) => PROVINCE_OF[code],
  pension: (quebec) => (quebec ? 'RRQ' : 'RPC'),
  over: (used) => `C’est plus que le salaire indiqué plus haut : nous avons donc utilisé ${used}. `,
  beyond: (put, max) => `On suppose que vous avez ${put} de droits de cotisation REER. Une seule année en ajoute au plus ${max} : un tel montant n’est possible qu’avec des droits inutilisés des années précédentes.`,
  assumes: (put) => `On suppose que vous avez ${put} de droits de cotisation REER. Votre maximum déductible figure sur votre avis de cotisation.`,
  recap: (put) => `REER ${put}`,
};
