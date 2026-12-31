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
    { q: `Combien d’impôt vais-je récupérer si je verse ${x.k1} dans mon REER ?`, a: `<p>Environ ${x.k1} multiplié par votre taux marginal d’imposition (le taux d’imposition de vos derniers dollars de revenu). En Ontario, avec un salaire de ${x.s60}, environ ${x.on60k1} d’impôt économisé pour ${x.Y}. Votre remboursement dépend aussi de l’impôt retenu sur votre paie.</p>` },
    { q: 'Est-ce que ça vaut la peine de cotiser à un REER avec un faible revenu ?', a: `<p>Ça peut vous faire économiser peu ou rien pour l’instant : avec un salaire de ${x.low} en Ontario, une cotisation de ${x.lowDeposit} fait économiser ${x.onLow} d’impôt pour ${x.Y}. Vous pouvez cotiser maintenant et garder la déduction pour une année où votre revenu sera plus élevé. Avec un faible revenu, ${TFSA_GLOSS} passe souvent en premier.</p>` },
    { q: 'Pourquoi le remboursement lié à mon REER est-il plus petit que prévu ?', a: '<p>Une partie de la cotisation peut être retranchée d’un revenu imposé à un taux plus bas, sous la limite entre deux paliers d’imposition. Votre remboursement dépend aussi de l’impôt retenu sur votre paie : s’il y en a eu trop peu, une partie de l’économie sert d’abord à combler cet écart.</p>' },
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
    marginal: 'Taux marginal',
    savedOn: (x) => `Économie sur ${x.amount}`,
    savedOn10: (x) => `Économie sur ${x.k10}`,
    same: 'Mêmes hypothèses que dans le premier tableau.',
    lowLeftOut: (code, _name, below) => `La réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code as Province]}, possible sous environ ${below} de revenu net, n’est pas comptée.`,
    ruleH: 'La règle rapide : votre cotisation multipliée par votre taux marginal',
    rule: (x) => [
      `Votre <a href="${x.L('/blog/marginal-tax-rate-explained/')}">taux marginal d’imposition</a> est le taux d’imposition de votre prochain dollar de revenu.`,
      'Une cotisation est retranchée de vos derniers dollars de revenu : chaque dollar versé fait donc économiser de l’impôt à peu près à ce taux. Le montant retranché s’appelle une déduction.',
      `Ontario, salaire de ${x.s90} : ${x.amount} × ${x.on90rate} = environ <strong>${x.on90}</strong> d’impôt économisé.`,
    ],
    dropH: (x) => `Combien d’impôt ${x.k10} dans un REER font économiser, et quand on passe à un palier inférieur`,
    drop: (x) => [
      `Ontario, salaire de ${x.s60} : le revenu imposable (le revenu sur lequel votre impôt est calculé) est d’environ ${x.net60}, car une partie de ce que vous versez au RPC est déduite d’abord.`,
      `Les premiers ${x.drop.toFed} d’une cotisation le ramènent à la limite du palier fédéral, à ${x.fedLine}, et ${x.drop.toProv} au total, à la limite ontarienne de ${x.drop.provLine}.`,
      `Une cotisation de ${x.k10} le ramène à ${x.drop.after}, en franchissant les deux limites. Sous une limite, chaque dollar fait économiser au taux plus bas :`,
    ],
    dropLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.k10} pour un salaire de ${x.s60} en Ontario, tranche par tranche`,
    dropSlice: 'Revenu imposable retranché',
    dropDollars: 'Montant',
    dropRate: 'Taux combiné',
    dropSaved: 'Impôt économisé',
    dropRange: (from, to) => `De ${from} à ${to}`,
    // Le nom de l’ARC (formulaire 5006-A, annexe ON428-A) : « crédit d’impôt pour les personnes et les familles à faible revenu (CIPFR) »
    dropOther: (x) => `Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR), qui commence sous ${x.drop.liftEnds} de revenu net`,
    dropTotal: 'Économie d’impôt totale',
    dropNote: 'Taux combiné : fédéral plus ontarien. Les lignes sont arrondies au dollar, et la dernière absorbe l’écart d’arrondi.',
    dropAfter: (x) => `Ainsi, ${x.amount} font économiser ${x.on60}, et ${x.k10} font économiser ${x.drop.total} plutôt que ${x.drop.double} : les ${x.amount} de plus se trouvent plus bas dans votre revenu, là où chaque dollar est moins imposé.`,
    nextStep: { title: 'Pas encore de REER ?', button: 'Ouvrir un REER chez Wealthsimple', text: 'Le compte doit être ouvert pour qu’une cotisation puisse compter.' },
    whyH: 'Pourquoi votre montant peut être plus petit ou plus grand',
    bracket: (x) => `<strong>La limite d’un palier.</strong> Le revenu est imposé par tranches, appelées paliers, chacune à son propre taux. En Ontario à ${x.s60}, le taux est de ${x.on60rate}, mais ${x.amount} font économiser ${x.on60} (environ ${x.on60pct}) : la plus grande partie se trouve sous la limite fédérale de ${x.fedLine}, où le taux fédéral est de ${x.fedLow} au lieu de ${x.fedHigh}.`,
    low: (x) => `<strong>Un revenu trop bas pour être imposé.</strong> Avec un salaire de ${x.low} en Ontario, ${x.lowDeposit} font économiser ${x.onLow} cette année : les crédits d’impôt annulent déjà l’impôt.`,
    low30: (x) => ` À ${x.s30}, ${x.amount} font économiser ${x.on30}, surtout de l’impôt fédéral, parce que les crédits de l’Ontario pour les personnes à faible revenu annulent déjà son impôt sur le revenu.`,
    premium: (x) => `<strong>Une contribution qui change avec le revenu.</strong> En Ontario, ${x.amount} font économiser environ ${x.on75} à ${x.s75}, plus que les ${x.on90} à ${x.s90} : votre revenu passe aussi sous un seuil de la contribution-santé, ce qui retranche ${x.ohpStep}. La contribution-santé est un montant que les résidents de l’Ontario paient en même temps que leur impôt, et qui augmente par échelons avec le revenu.`,
    benefits: '<strong>Les prestations calculées selon le revenu.</strong> Celles comme l’allocation canadienne pour enfants ne sont pas comptées ici : le gain réel peut donc être plus grand.',
    quebec: (x) => `<strong>Le Québec.</strong> La cotisation est déduite dans les deux déclarations : à la ligne 20800 de la fédérale et à la ligne 214 de celle du Québec. L’impôt fédéral y est réduit de ${x.abatement} (l’abattement du Québec remboursable) : la partie fédérale de l’économie est donc plus petite.`,
    refundH: 'L’impôt économisé n’est pas votre remboursement',
    refund: (x) => `Votre remboursement, c’est l’impôt retenu sur votre paie, moins l’impôt que vous devez pour l’année. Exemple : Ontario, salaire de ${x.s75}, ${x.Y}.`,
    refundTable: { label: 'Un remboursement sans et avec une cotisation REER', line: 'Exemple', none: 'Sans cotisation', with: (x) => `${x.amount} dans un REER`, withheld: 'Impôt retenu sur la paie (feuillet T4, case 22)', owed: 'Impôt de l’année', refund: 'Remboursement, environ' },
    gap: (x) => [
      `La différence, environ ${x.diff}, est l’impôt que la cotisation a fait économiser.`,
      'Si trop peu d’impôt a été retenu sur votre paie, une partie de l’économie comble cet écart au lieu de vous revenir.',
      'Vous épargnez chaque mois ? Le formulaire T1213 sert à demander à l’ARC (Agence du revenu du Canada) d’autoriser votre employeur à retenir moins d’impôt sur chaque paie : l’économie arrive alors avec chaque paie.',
      `<a href="${x.L('/tax-refund/')}">Estimez votre remboursement complet</a>`,
    ],
    laterH: 'Revenu faible cette année ? La déduction peut attendre',
    later: (x) => [
      'Vous pouvez cotiser maintenant et demander la déduction une année suivante, quand un revenu plus élevé fera économiser plus par dollar.',
      'La cotisation doit quand même être inscrite à l’annexe 7 (le formulaire des REER dans la déclaration de revenus) pour l’année où vous l’avez faite, ou pour l’année précédente si vous l’avez faite dans les 60 premiers jours de l’année. Sinon, l’ARC pourrait refuser la déduction plus tard.',
      `Le maximum que vous pouvez verser et déduire, c’est <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">votre plafond REER</a>. Les droits inutilisés restent disponibles pour une année suivante.`,
      `Une autre possibilité est ${TFSA_GLOSS}. Il ne donne pas de déduction. Le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> additionne ce que vous pouvez y verser.`,
      `Le <a href="${x.L('/#plan')}">plan de la page d’accueil</a> estime quel compte passe en premier.`,
    ],
    outH: 'Ce qui se passe quand vous retirez de l’argent',
    out: (x) => [
      'Le retrait s’ajoute à votre revenu de l’année et il est imposé à votre taux de ce moment-là.',
      'Votre institution en retient une partie pour l’impôt. La différence se règle quand vous produisez votre déclaration.',
      'Retirer de l’argent ne vous redonne pas les droits de cotisation.',
      'Le REER fait économiser le plus d’impôt quand votre taux d’imposition est plus bas au moment du retrait, habituellement à la retraite, qu’au moment de la cotisation.',
      `Les premiers acheteurs ont aussi accès à ${FHSA_GLOSS} : <a href="${x.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP</a>.`,
    ],
  },
};
