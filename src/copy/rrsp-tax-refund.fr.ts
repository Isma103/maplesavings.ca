// Version française de ./rrsp-tax-refund.en.ts (voir docs/FRENCH.md). L’« économie d’impôt » n’est jamais
// appelée « remboursement » : la page explique justement la différence entre les deux.
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './rrsp-tax-refund.en';
import type { Province } from '../lib/tax/engine';
import { PROVINCE_OF } from './calc-province.fr';
import { RRSP_IS, TFSA_GLOSS, FHSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  // « Retour d’impôt REER » : la recherche que ce guide porte seul (PLAN-CRITIQUE, section 4) ; il explique pourquoi
  // l’impôt économisé n’est pas le remboursement.
  title: (x) => `Retour d’impôt REER ${x.Y} : combien ?`,
  description: (x) => `Une cotisation REER de ${x.amount} réduit l’impôt de ${x.Y} d’environ ${x.low60} à ${x.high60} pour un salaire de ${x.at}, selon la province. Voyez ensuite votre cas.`,
  h1: (x) => `Combien d’impôt un REER vous fait récupérer en ${x.Y}`,
  eyebrow: 'Remboursement d’impôt REER',
  callout: (x) => ({ title: 'Calculez votre propre montant', body: `Votre revenu, votre province, votre économie pour ${x.Y}.`, label: 'Ouvrir le calculateur de REER' }),
  deadline: {
    before: (x) => `Une cotisation compte pour ${x.Y} seulement si elle est dans votre REER au plus tard le ${x.due}.`,
    after: (x) => `La date limite pour ${x.Y} est passée : une cotisation faite maintenant compte pour ${x.next} ou une année suivante.`,
    link: 'La date limite du REER, expliquée',
  },
  faq: (x) => [
    { q: `Combien d’impôt vais-je récupérer si je verse ${x.k1} dans mon REER ?`, a: `<p>Environ ${x.k1} multiplié par votre taux marginal d’imposition (le taux de vos derniers dollars de revenu) : en Ontario, avec un salaire de ${x.s60}, environ ${x.on60k1} d’impôt économisé pour ${x.Y}.</p><p>Votre remboursement dépend aussi de l’impôt retenu sur votre paie.</p>` },
    { q: 'Est-ce que ça vaut la peine de cotiser à un REER avec un faible revenu ?', a: `<p>Ça peut vous faire économiser peu ou rien pour l’instant. Vous pouvez cotiser maintenant et garder la déduction pour une année où votre revenu sera plus élevé. Avec un faible revenu, ${TFSA_GLOSS} passe souvent en premier.</p>` },
    { q: 'Pourquoi le remboursement lié à mon REER est-il plus petit que prévu ?', a: '<p>Une partie de la cotisation peut être retranchée d’un revenu imposé à un taux plus bas, sous la limite entre deux paliers d’imposition.</p><p>Si trop peu d’impôt a été retenu sur votre paie, une partie de l’économie sert aussi d’abord à combler cet écart.</p>' },
    { q: 'Une cotisation REER me fait-elle passer à un palier d’imposition inférieur ?', a: '<p>C’est possible. Les dollars que la cotisation retranche au-dessus de la limite d’un palier font économiser au taux le plus élevé, et ceux d’en dessous, au taux le plus bas. Le reste de votre revenu est imposé comme avant.</p>' },
    { q: 'Dois-je payer de l’impôt sur le remboursement lié à mon REER ?', a: '<p>Non. Un remboursement d’impôt n’est pas un revenu. L’impôt vient plus tard, sur l’argent que vous retirez du REER.</p>' },
  ],
  cols: {},
  body: {
    what: RRSP_IS,
    short: (x) => `<strong>En bref.</strong> En ${x.Y}, ${x.amount} versés dans un REER font économiser environ ${x.low60} à ${x.high60} d’impôt pour un salaire de ${x.at}, selon votre province.`,
    byIncomeH: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount}, selon le revenu`,
    byIncomeLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount}, selon le salaire`,
    salary: 'Salaire',
    codes: 'ON : Ontario, QC : Québec, BC : Colombie-Britannique, AB : Alberta.',
    byIncomeNote: (x) => `Impôt économisé estimé, pas votre remboursement. Une personne, un salaire seulement, avec assez de droits de cotisation (le maximum à verser et déduire). <a href="${x.L('/methodology/')}">Notre méthode de calcul</a>`,
    everyH: (x) => `Chaque province et territoire, pour un salaire de ${x.at}`,
    everyLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount} pour un salaire de ${x.at}, selon la province`,
    province: 'Province ou territoire',
    marginal: (rate) => `Taux marginal : ${rate}`,
    savedOn: (x) => `Économie sur ${x.amount}`,
    savedOn10: (x) => `Économie sur ${x.k10}`,
    same: 'Mêmes hypothèses que dans le premier tableau.',
    lowLeftOut: (code, _name, below) => `La réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code as Province]}, possible sous environ ${below} de revenu net, n’est pas comptée.`,
    ruleH: 'La règle rapide : votre cotisation multipliée par votre taux marginal',
    rule: (x) => [
      ['Taux marginal d’imposition', `Le taux d’imposition de votre prochain dollar de revenu : <a href="${x.L('/blog/marginal-tax-rate-explained/')}">expliqué</a>.`],
      ['Ce qu’une cotisation fait économiser', 'À peu près ce taux sur chaque dollar, parce qu’elle est retranchée de vos derniers dollars de revenu. Le montant retranché s’appelle une déduction.'],
      [`Ontario, salaire de ${x.s90}`, `${x.amount} × ${x.on90rate} = environ <strong>${x.on90}</strong> d’impôt économisé.`],
    ],
    dropH: (x) => `Combien d’impôt ${x.k10} dans un REER font économiser, et quand on passe à un palier inférieur`,
    drop: (x) => [
      ['Revenu imposable', `Environ ${x.net60} : le revenu sur lequel votre impôt est calculé, une fois déduite une partie de ce que vous versez au RPC.`],
      [`${x.drop.toFed} versés`, `Le ramènent à la limite du palier fédéral, à ${x.fedLine}.`],
      [`${x.drop.toProv} versés`, `Le ramènent à la limite ontarienne de ${x.drop.provLine}.`],
      [`${x.k10} versés`, `Le ramènent à ${x.drop.after}, en franchissant les deux limites.`],
    ],
    dropIntro: (x) => `Ontario, salaire de ${x.s60}. Sous une limite, chaque dollar fait économiser au taux plus bas.`,
    dropLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.k10} pour un salaire de ${x.s60} en Ontario, tranche par tranche`,
    dropSlice: 'Revenu retranché',
    dropDollars: 'Montant',
    dropRate: 'Taux',
    dropSaved: 'Économie',
    dropRange: (from, to) => `De ${from} à ${to}`,
    // Le nom de l’ARC (formulaire 5006-A, annexe ON428-A) : « crédit d’impôt pour les personnes et les familles à faible revenu (CIPFR) »
    dropOther: (x) => `Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR), qui commence sous ${x.drop.liftEnds} de revenu net`,
    dropTotal: 'Économie d’impôt totale',
    dropNote: 'Taux : fédéral plus ontarien. Les lignes sont arrondies au dollar, et la dernière absorbe l’écart d’arrondi.',
    dropAfter: (x) => `Ainsi, ${x.amount} font économiser ${x.on60}, et ${x.k10} font économiser ${x.drop.total} plutôt que ${x.drop.double} : les ${x.amount} de plus se trouvent plus bas dans votre revenu, là où chaque dollar est moins imposé.`,
    nextStep: { title: 'Pas encore de REER ?', button: 'Ouvrir un REER chez Wealthsimple', text: 'Le compte doit être ouvert pour qu’une cotisation puisse compter.' },
    whyH: 'Pourquoi votre montant peut être plus petit ou plus grand',
    why: (x, low30) => [
      ['La limite d’un palier', `Ontario, ${x.s60} : le taux est de ${x.on60rate}, mais ${x.amount} font économiser ${x.on60} (environ ${x.on60pct}). La plus grande partie se trouve sous la limite fédérale, où le taux est de ${x.fedLow} au lieu de ${x.fedHigh}.`],
      ['Un revenu trop bas pour être imposé', `Ontario, ${x.low} : ${x.lowDeposit} font économiser ${x.onLow} cette année. Les crédits d’impôt annulent déjà l’impôt.`],
      ...(low30 ? [[`Ontario, ${x.s30}`, `${x.amount} font économiser ${x.on30}, surtout de l’impôt fédéral : les crédits de l’Ontario pour les personnes à faible revenu annulent déjà son impôt sur le revenu.`] as [string, string]] : []),
      ['Une contribution qui change avec le revenu', `Ontario, ${x.s75} : ${x.amount} font économiser environ ${x.on75}, plus qu’à ${x.s90}. Le revenu passe aussi sous un échelon de la contribution-santé (un montant qui augmente avec le revenu), ce qui retranche ${x.ohpStep}.`],
      ['Les prestations selon le revenu', 'Celles comme l’Allocation canadienne pour enfants ne sont pas comptées ici : le gain réel peut donc être plus grand.'],
      ['Le Québec', `Déduite dans les deux déclarations : ligne 20800 (fédérale) et ligne 214 (Québec). La partie fédérale fait économiser moins, car l’impôt fédéral y est réduit de ${x.abatement} (l’abattement du Québec remboursable).`],
    ],
    refundH: 'L’impôt économisé n’est pas votre remboursement',
    refund: (x) => `Votre remboursement, c’est l’impôt retenu sur votre paie, moins l’impôt que vous devez pour l’année. Exemple : Ontario, salaire de ${x.s75}, ${x.Y}.`,
    refundTable: { label: 'Un remboursement sans et avec une cotisation REER', line: 'Exemple', none: 'Sans cotisation', with: (x) => `${x.amount} dans un REER`, withheld: 'Impôt retenu (T4, case 22)', owed: 'Impôt de l’année', refund: 'Remboursé, environ' },
    gap: (x) => [
      ['La différence', `Environ ${x.diff} : l’impôt que la cotisation a fait économiser.`],
      ['Trop peu d’impôt retenu ?', 'Une partie de l’économie comble cet écart au lieu de vous revenir.'],
      ['Vous épargnez chaque mois ?', 'Le formulaire T1213 demande à l’ARC (Agence du revenu du Canada) d’autoriser votre employeur à retenir moins d’impôt. L’économie arrive alors avec chaque paie.'],
    ],
    gapLink: (x) => `<a href="${x.L('/tax-refund/')}">Estimez votre remboursement complet</a>`,
    laterH: 'Revenu faible cette année ? La déduction peut attendre',
    later: (x) => [
      ['Annexe 7', 'Inscrivez-y la cotisation pour l’année où vous l’avez faite, ou pour l’année précédente si vous l’avez faite dans les 60 premiers jours. Sinon, l’ARC pourrait refuser la déduction plus tard.'],
      ['Votre plafond', `Le maximum à verser et déduire : <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">plafonds REER</a>. Les droits inutilisés restent disponibles pour une année suivante.`],
      ['Un autre choix', `${TFSA_GLOSS[0].toUpperCase()}${TFSA_GLOSS.slice(1)}. Il ne donne pas de déduction. <a href="${x.L('/tfsa-calculator/')}">Calculateur de droits CELI</a>`],
      ['Lequel en premier ?', `Le <a href="${x.L('/#plan')}">plan de la page d’accueil</a> l’estime.`],
    ],
    outH: 'Ce qui se passe quand vous retirez de l’argent',
    out: (x) => [
      ['L’impôt', 'Le retrait s’ajoute à votre revenu de l’année et il est imposé à votre taux de ce moment-là.'],
      ['La retenue', 'Votre institution en garde une partie pour l’impôt. La différence se règle quand vous produisez votre déclaration.'],
      ['Vos droits', 'Retirer de l’argent ne vous les redonne pas.'],
      ['Quand il fait économiser le plus', 'Quand votre taux d’imposition est plus bas au moment du retrait, habituellement à la retraite, qu’au moment de la cotisation.'],
      ['Première habitation', `Les premiers acheteurs ont aussi accès à ${FHSA_GLOSS} : <a href="${x.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP</a>.`],
    ],
  },
};
