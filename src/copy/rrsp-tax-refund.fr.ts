// Version française de ./rrsp-tax-refund.en.ts (voir docs/FRENCH.md). L’« économie d’impôt » n’est jamais
// appelée « remboursement » : la page explique justement la différence entre les deux.
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './rrsp-tax-refund.en';
import type { Province } from '../lib/tax/engine';
import { PROVINCE_OF } from './calc-province.fr';
import { RRSP, TFSA_GLOSS, FHSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  // « Retour d’impôt REER » : la recherche que ce guide porte seul (PLAN-CRITIQUE, section 4) ; il explique pourquoi
  // l’impôt économisé n’est pas le remboursement.
  title: (x) => `Retour d’impôt REER ${x.Y} : combien ?`,
  description: (x) => `Une cotisation REER de ${x.amount} réduit l’impôt de ${x.Y} d’environ ${x.low60} à ${x.high60} pour un salaire de ${x.at}, selon la province. Voyez ensuite votre cas.`,
  h1: (x) => `Combien d’impôt un REER vous fait récupérer en ${x.Y}`,
  eyebrow: 'Remboursement d’impôt REER',
  callout: (x) => ({ title: 'Calculez votre propre montant', body: `Entrez votre revenu et votre province. Le calculateur de REER montre ce qu’une cotisation retranche de votre impôt de ${x.Y} et ce qu’elle vous coûte vraiment.`, label: 'Ouvrir le calculateur de REER' }),
  deadline: {
    before: (x) => `Une cotisation compte pour ${x.Y} seulement si elle est dans votre REER au plus tard le ${x.due}.`,
    after: (x) => `La date limite pour ${x.Y} est passée : une cotisation faite maintenant compte pour ${x.next} ou une année suivante.`,
    link: 'La date limite du REER, expliquée',
  },
  faq: (x) => [
    { q: `Combien d’impôt vais-je récupérer si je verse ${x.k1} dans mon REER ?`, a: `<p>Environ ${x.k1} multiplié par votre taux marginal d’imposition (le taux d’imposition de vos derniers dollars de revenu). En Ontario, avec un salaire de ${x.s60}, environ ${x.on60k1} d’impôt économisé pour ${x.Y}. Votre remboursement dépend aussi de l’impôt retenu sur votre paie.</p>` },
    { q: 'Est-ce que ça vaut la peine de cotiser à un REER avec un faible revenu ?', a: `<p>Ça peut vous faire économiser peu ou rien pour l’instant : avec un salaire de ${x.low} en Ontario, une cotisation de ${x.lowDeposit} fait économiser ${x.onLow} d’impôt pour ${x.Y}. Vous pouvez cotiser maintenant et garder la déduction pour une année où votre revenu sera plus élevé. Avec un faible revenu, ${TFSA_GLOSS} passe souvent en premier.</p>` },
    { q: 'Pourquoi le remboursement lié à mon REER est-il plus petit que prévu ?', a: '<p>Une partie de la cotisation peut être retranchée d’un revenu imposé à un taux plus bas, sous la limite entre deux paliers d’imposition. Votre remboursement dépend aussi de l’impôt retenu sur votre paie : s’il y en a eu trop peu, une partie de l’économie sert d’abord à combler cet écart.</p>' },
    { q: 'Une cotisation REER me fait-elle passer à un palier d’imposition inférieur ?', a: '<p>Elle réduit votre revenu imposable, ce qui peut vous faire passer sous la limite d’un palier. Ça ne réduit pas le taux sur le reste de votre revenu. Les dollars que la cotisation retranche au-dessus de la limite font économiser le taux le plus élevé, ceux qu’elle retranche en dessous, le taux le plus bas, et tout le reste est imposé comme avant.</p>' },
    { q: 'Dois-je payer de l’impôt sur le remboursement lié à mon REER ?', a: '<p>Non. Un remboursement d’impôt n’est pas un revenu. L’impôt vient plus tard, sur l’argent que vous retirez du REER.</p>' },
  ],
  cols: {},
  body: {
    get what() { return `${RRSP} Le montant retranché de votre revenu s’appelle une déduction. Elle ne peut pas dépasser votre maximum déductible au titre des REER, souvent appelé vos droits de cotisation.`; },
    short: (x) => `<strong>En bref.</strong> Une cotisation REER vous fait économiser à peu près le montant de la cotisation multiplié par votre taux marginal d’imposition (le taux d’imposition de vos derniers dollars de revenu). En ${x.Y}, une cotisation de ${x.amount} fait économiser environ ${x.low60} à ${x.high60} d’impôt pour un salaire de ${x.at}, selon votre province. Votre remboursement dépend aussi de l’impôt retenu sur votre paie.`,
    ruleH: 'La règle rapide : votre cotisation multipliée par votre taux marginal',
    rule: (x) => `Votre <a href="${x.L('/blog/marginal-tax-rate-explained/')}">taux marginal d’imposition</a> est le taux d’imposition de votre prochain dollar de revenu. Une cotisation REER est retranchée de vos derniers dollars de revenu : chaque dollar que vous versez vous fait donc économiser de l’impôt à peu près à ce taux. En Ontario, le taux marginal pour un salaire de ${x.s90} est de ${x.on90rate} : une cotisation de ${x.amount} fait donc économiser environ <strong>${x.on90}</strong>. Cette économie vous revient habituellement dans votre remboursement d’impôt quand vous produisez votre déclaration.`,
    byIncomeH: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount}, selon le revenu`,
    byIncome: (x) => `Impôt sur le revenu économisé pour ${x.Y}, estimé en Ontario (ON), au Québec (QC), en Colombie-Britannique (BC) et en Alberta (AB), pour une personne qui a un salaire et aucun autre revenu, calculé de la même façon que dans nos calculateurs. On suppose que vous avez les droits de cotisation REER nécessaires.`,
    byIncomeLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount}, selon le salaire`,
    salary: 'Salaire',
    byIncomeNote: (x) => `Impôt économisé, pas votre remboursement. Revenu d’emploi seulement, personne seule, règles fédérales et provinciales de ${x.Y} (<a href="${x.L('/methodology/')}">notre méthode de calcul</a>).`,
    everyH: (x) => `Chaque province et territoire, pour un salaire de ${x.at}`,
    every: 'Pour un même salaire, ce que vous économisez dépend de l’endroit où vous habitez :',
    everyLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.amount} pour un salaire de ${x.at}, selon la province`,
    province: 'Province ou territoire',
    marginal: 'Taux marginal',
    savedOn: (x) => `Économie sur ${x.amount}`,
    savedOn10: (x) => `Économie sur ${x.k10}`,
    same: 'Mêmes hypothèses que dans le tableau ci-dessus.',
    lowLeftOut: (code, _name, below) => `La réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code as Province]}, possible sous environ ${below} de revenu net, n’est pas comptée.`,
    dropH: (x) => `Combien d’impôt ${x.k10} dans un REER font économiser, et quand on passe à un palier inférieur`,
    drop: (x) => `Une cotisation retranche le haut de votre revenu imposable, soit les dollars imposés à votre taux le plus élevé. Dès qu’elle franchit la limite d’un palier, chaque dollar sous cette limite fait économiser au taux plus bas. Pour un salaire de ${x.s60} en Ontario, le revenu imposable est d’environ ${x.net60} (une partie de ce que vous versez au RPC est déduite d’abord). Les premiers ${x.drop.toFed} d’une cotisation le ramènent à la limite du palier fédéral, à ${x.fedLine}, et ${x.drop.toProv} au total, à la limite ontarienne de ${x.drop.provLine}. Une cotisation de ${x.k10} le ramène à ${x.drop.after}, en franchissant les deux limites :`,
    dropLabel: (x) => `Impôt économisé grâce à une cotisation REER de ${x.k10} pour un salaire de ${x.s60} en Ontario, tranche par tranche`,
    dropSlice: 'Revenu imposable retranché',
    dropDollars: 'Montant',
    dropRate: 'Taux combiné',
    dropSaved: 'Impôt économisé',
    dropRange: (from, to) => `De ${from} à ${to}`,
    // Le nom de l’ARC (formulaire 5006-A, annexe ON428-A) : « crédit d’impôt pour les personnes et les familles à faible revenu (CIPFR) »
    dropOther: (x) => `Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR), qui commence sous ${x.drop.liftEnds} de revenu net`,
    dropTotal: 'Économie d’impôt totale',
    dropAfter: (x) => `Ainsi, ${x.amount} font économiser ${x.on60}, et ${x.k10} font économiser ${x.drop.total} plutôt que ${x.drop.double} : les ${x.amount} de plus se trouvent plus bas dans votre revenu, là où chaque dollar est moins imposé. Le <a href="${x.L('/rrsp-calculator/')}">calculateur de REER</a> fait ce calcul tranche par tranche pour votre propre salaire.`,
    dropNote: 'Taux combiné : taux des paliers fédéral et ontarien additionnés. Chaque ligne est arrondie au dollar, et la dernière absorbe l’écart d’arrondi pour que les lignes donnent le total.',
    nextStep: { title: 'Pas encore de REER ?', button: 'Ouvrir un REER chez Wealthsimple', text: 'Le compte doit être ouvert pour qu’une cotisation puisse compter. Dans un REER autogéré (où vous choisissez vous-même les placements), l’argent peut rester en espèces jusqu’à ce que vous l’investissiez : la déduction est la même dans les deux cas.' },
    whyH: 'Pourquoi votre montant peut être plus petit ou plus grand',
    bracket: (x) => `<strong>La limite d’un palier.</strong> Le revenu est imposé par tranches, appelées paliers d’imposition, chacune à son propre taux, et une cotisation peut chevaucher deux paliers. En Ontario, le taux marginal à ${x.s60} est de ${x.on60rate}, mais une cotisation de ${x.amount} fait économiser ${x.on60}, soit environ ${x.on60pct}. Une partie de ce que vous versez au Régime de pensions du Canada (RPC) est déduite de votre revenu. Votre revenu imposable (le revenu sur lequel votre impôt est calculé) est donc d’environ ${x.net60} au départ. La cotisation le ramène à ${x.net60after}, et la plupart de ces dollars se trouvent sous la limite fédérale de ${x.fedLine}, où le taux fédéral est de ${x.fedLow} au lieu de ${x.fedHigh}.`,
    low: (x) => `<strong>Un revenu trop bas pour être imposé.</strong> Avec un salaire de ${x.low} en Ontario, une cotisation de ${x.lowDeposit} fait économiser ${x.onLow} cette année, parce que les crédits d’impôt annulent déjà l’impôt sur ce revenu. Vous pouvez quand même cotiser et garder la déduction pour plus tard (voir plus bas).`,
    low30: (x) => ` Il se passe quelque chose de semblable à ${x.s30} en Ontario : les crédits de la province pour les personnes à faible revenu annulent déjà son impôt sur le revenu, donc une cotisation de ${x.amount} fait économiser ${x.on30}, surtout de l’impôt fédéral.`,
    premium: (x) => `<strong>Des crédits et des contributions qui changent avec le revenu.</strong> En Ontario, une cotisation de ${x.amount} fait économiser environ ${x.on75} pour un salaire de ${x.s75}, plus que les ${x.on90} qu’elle fait économiser pour ${x.s90}. À ${x.s75}, la cotisation fait aussi passer votre revenu sous un seuil de la contribution-santé de l’Ontario, ce qui retranche encore ${x.ohpStep}. La contribution-santé est un montant que les résidents de l’Ontario paient en même temps que leur impôt, et qui augmente par échelons avec le revenu. Les prestations calculées selon votre revenu, comme l’allocation canadienne pour enfants, ne sont pas comptées ici : le gain réel peut donc être encore plus grand.`,
    quebec: (x) => `<strong>Le Québec a sa propre déclaration.</strong> Si vous habitez au Québec, la cotisation est déduite dans les deux déclarations : à la ligne 20800 de votre déclaration fédérale et à la ligne 214 de votre déclaration du Québec. L’impôt fédéral au Québec est réduit de ${x.abatement} (l’abattement du Québec remboursable) : la partie fédérale de l’économie est donc plus petite, et la partie québécoise, plus grande.`,
    refundH: 'L’impôt économisé n’est pas votre remboursement',
    refund: (x) => `Votre remboursement, c’est l’impôt déjà retenu sur votre paie, moins l’impôt que vous devez pour l’année. Prenons un salaire de ${x.s75} en Ontario, avec ${x.withheld} d’impôt retenu (case 22 du feuillet T4, que votre employeur vous remet). L’impôt à payer pour ${x.Y} est d’environ ${x.owed0} : le remboursement est donc d’environ <strong>${x.refund0}</strong>. Avec ${x.amount} versés dans un REER et déduits, l’impôt à payer baisse à environ ${x.owed1} : le remboursement passe donc à environ <strong>${x.refund1}</strong>. La différence, environ ${x.diff}, est l’impôt que la cotisation a fait économiser.`,
    gap: (x) => `Si trop peu d’impôt a été retenu sur votre paie pendant l’année, une partie de l’économie comble cet écart au lieu de vous revenir. Vous épargnez chaque mois ? Le formulaire T1213 sert à demander à l’ARC (Agence du revenu du Canada) d’autoriser votre employeur à retenir moins d’impôt sur chaque paie : l’économie arrive alors avec chaque paie plutôt que sous forme de remboursement. <a href="${x.L('/tax-refund/')}">Estimez votre remboursement complet</a> avec vos propres feuillets.`,
    laterH: 'Revenu faible cette année ? La déduction peut attendre',
    later: (x) => `Rien ne vous oblige à déduire une cotisation l’année où vous la faites. Si votre revenu est faible maintenant et que vous prévoyez qu’il sera plus élevé plus tard, vous pouvez cotiser maintenant et demander la déduction dans une année suivante, quand chaque dollar fera économiser plus. La cotisation doit quand même être inscrite à l’annexe 7 (le formulaire des REER dans la déclaration de revenus) pour l’année où vous l’avez faite, ou pour l’année précédente si vous l’avez faite dans les 60 premiers jours de l’année. Sinon, l’ARC pourrait refuser la déduction plus tard. Le montant que vous pouvez verser et déduire, c’est <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">votre plafond REER</a>.`,
    tfsa: (x) => `Une autre possibilité est ${TFSA_GLOSS}. Ce compte ne donne pas de déduction, et les droits de cotisation REER que vous n’utilisez pas restent disponibles pour une année suivante. Le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> additionne ce que vous pouvez y verser, et le <a href="${x.L('/#plan')}">plan de la page d’accueil</a> estime quel compte passe en premier.`,
    outH: 'Ce qui se passe quand vous retirez de l’argent',
    out: (x) => `Le REER reporte l’impôt jusqu’au moment où vous retirez l’argent. Un retrait s’ajoute à votre revenu de l’année et il est imposé à votre taux de ce moment-là. Votre institution en retient une partie pour l’impôt au moment du retrait, et la différence se règle quand vous produisez votre déclaration : vous pourriez devoir plus ou récupérer une partie. Retirer de l’argent ne vous redonne pas les droits de cotisation. Le REER fait économiser le plus d’impôt quand votre taux d’imposition est plus bas au moment du retrait, habituellement à la retraite, qu’au moment de la cotisation. Les premiers acheteurs ont aussi accès à ${FHSA_GLOSS} : le guide <a href="${x.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP</a> compare les deux comptes.`,
    ownH: 'Votre propre montant, palier par palier',
    own: (x) => `Le <a href="${x.L('/rrsp-calculator/')}">calculateur de REER</a> calcule l’économie pour votre revenu et votre province, palier par palier, et ce que la cotisation vous coûte vraiment.`,
    examples: (x) => `Chiffres : moteur de calcul de MapleSavings, avec les taux ${x.Y} de l’ARC et de Revenu Québec (paliers fédéraux et provinciaux, crédits et cotisations), revenu d’emploi seulement, personne seule.`,
  },
};
