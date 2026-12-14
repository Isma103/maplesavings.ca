// Version française de ./fhsa-calculator.en.ts (voir docs/FRENCH.md), pour /fr/calculateur-celiapp/.
// Titre et description écrits pour les recherches du Québec (« calculateur CELIAPP », « CELIAPP 2026 »).
// Les conditions d’admissibilité suivent les mots de l’ARC (« acheteur d’une première habitation »,
// « époux ou conjoint de fait », « retrait admissible », « habitation admissible »).
// Espace insécable (U+00A0) avant « : ; ? ! % $ » et entre un nombre et son unité (« 60 jours »).
import type { Copy } from './fhsa-calculator.en';
import { CRA_LINKS } from './cra-links';
import { PROVINCE_IN } from './calc-province.fr';

export const fr: Copy = {
  // « retour d’impôt » : ce que l’on cherche au Québec (PLAN-CRITIQUE, section 4). Permis ici parce que la phrase sous
  // la réponse du calculateur dit « une économie d’impôt estimée, pas un montant de remboursement »
  // (savings-calculator.fr.ts, savingsLine.back), comme la question de la FAQ qui reprend le mot (DECISIONS, 2026-12-09).
  title: (a) => `Calculateur CELIAPP ${a.y} : retour d’impôt`,
  description: (a) => `Calculateur CELIAPP ${a.y} : vos droits avec le report, ce qu’il vous reste à vie et l’impôt que la déduction fait économiser. Date limite : ${a.dueDay}.`,
  name: 'Calculateur de CELIAPP',
  h1: 'Calculateur de CELIAPP',
  lede: 'Voyez ce qu’un compte d’épargne libre d’impôt pour l’achat d’une première propriété (CELIAPP) retranche de votre impôt cette année.',
  answer: (e) => `Par exemple, pour un salaire de ${e.income} ${PROVINCE_IN[e.code]}, ${e.deposit} versés dans un CELIAPP pour ${e.year} font économiser environ ${e.saved} d’impôt.`,
  chip: {
    before: (a) => `Date limite des cotisations : ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `Un CELIAPP ouvert au plus tard le ${a.dueDay} a des droits pour ${a.y}`, after: 'Les droits du CELIAPP commencent l’année où le compte est ouvert' },
    body: {
      before: (a) => `Le CELIAPP est réservé aux acheteurs d’une première habitation. Si vous y êtes admissible, vos droits de participation commencent l’année où le compte est ouvert, même s’il est vide : ${a.annual} de droits pour ${a.y}. Les droits inutilisés sont reportés à l’année suivante, jusqu’à ${a.carry}.`,
      next: (a) => `Le CELIAPP est réservé aux acheteurs d’une première habitation. Si vous y êtes admissible, vos droits de participation commencent l’année où le compte est ouvert, même s’il est vide. Un compte ouvert en ${a.next} a ${a.annual} de droits pour ${a.next}. Les droits inutilisés sont reportés à l’année suivante, jusqu’à ${a.carry}.`,
      later: (a) => `Le CELIAPP est réservé aux acheteurs d’une première habitation. Si vous y êtes admissible, vos droits de participation commencent l’année où le compte est ouvert, même s’il est vide : ${a.annual} de droits pour cette année-là. Les droits inutilisés sont reportés à l’année suivante, jusqu’à ${a.carry}.`,
    },
  },
  basicsTitle: 'Le CELIAPP en trois lignes',
  basics: (a) => [
    ['Qui peut en ouvrir un', 'Les résidents du Canada qui ont au moins 18 ans (19 ans dans certaines provinces) et au plus 71 ans à la fin de l’année où ils l’ouvrent, et qui n’ont pas habité, cette année ou au cours des quatre années civiles précédentes, un logement dont eux-mêmes ou leur époux ou conjoint de fait actuel étaient propriétaires.'],
    ['Ce que vous obtenez maintenant', `Ce que vous y versez peut être déduit de votre revenu imposable, comme pour un REER. Jusqu’à ${a.annual} par année, ${a.lifetime} au total.`],
    ['Ce que vous obtenez plus tard', 'Vous retirez l’argent, avec tout ce qu’il a rapporté, libre d’impôt pour votre première habitation, si le retrait est admissible : vous êtes encore un acheteur d’une première habitation et un résident du Canada, vous avez une entente écrite pour acheter ou construire au Canada une habitation dont vous serez propriétaire, ou dont la construction sera terminée, avant le 1er octobre de l’année qui suit le retrait, vous n’en êtes pas propriétaire depuis plus de 30 jours, et vous comptez y habiter dans l’année qui suit. Rien à rembourser.'],
  ],
  faqTitle: 'Questions sur le CELIAPP',
  faq: (a) => [
    { q: `Combien puis-je cotiser à un CELIAPP en ${a.y} ?`, a: `<p>${a.annual} pour ${a.y}, plus jusqu’à ${a.carry} de droits inutilisés reportés des années précédentes, donc au plus ${a.max}. Le plafond à vie est de ${a.lifetime}. Les droits ne commencent à s’accumuler que l’année où vous ouvrez votre premier CELIAPP : en ouvrir un maintenant, même avec ${a.zero}, fait donc démarrer vos droits.</p>` },
    { q: `Quelle est la date limite du CELIAPP pour ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Contrairement au REER, il n’y a pas de délai de grâce de 60 jours : une cotisation versée en ${a.january} ${a.next} compte pour ${a.next}, et non pour ${a.y}.</p>` },
    { q: `Quel retour d’impôt pour une cotisation de ${a.annual} au CELIAPP ?`, a: `<p>Cela dépend de votre taux marginal. Au Québec, ${a.annual} font économiser environ ${a.sLow} avec un salaire de ${a.incLow}, et ${a.sHigh} avec un salaire de ${a.incHigh}. Le calculateur ci-dessus fait le calcul pour votre province et votre revenu, y compris quand la déduction chevauche deux paliers d’imposition. C’est une économie d’impôt estimée, pas un montant de remboursement : elle réduit l’impôt que vous devez pour l’année. Selon l’impôt déjà retenu sur votre paie, elle se traduit par un remboursement plus élevé ou par un solde à payer plus petit.</p>` },
    { q: 'Qui peut ouvrir un CELIAPP ?', a: '<p>Un résident du Canada qui a au moins 18 ans (19 ans dans certaines provinces et certains territoires) au moment d’ouvrir le compte et 71 ans ou moins au 31 décembre de cette année-là, et qui est un acheteur d’une première habitation : à aucun moment cette année ou au cours des quatre années civiles précédentes, vous n’avez habité un logement dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire. (Le logement d’un partenaire où vous n’avez jamais habité ne compte pas.) Vous pouvez continuer à cotiser pendant au plus 15 ans, jusqu’à la fin de l’année de vos 71 ans, ou jusqu’à votre achat.</p>' },
    { q: 'Qu’est-ce qui rend un retrait du CELIAPP libre d’impôt ?', a: `<p>L’ARC parle d’un retrait admissible, et il doit remplir toutes ces conditions : vous êtes un acheteur d’une première habitation au moment du retrait ; vous avez conclu une entente écrite pour acheter ou construire au Canada une habitation dont la date d’acquisition ou de fin de construction est avant le 1er octobre de l’année qui suit le retrait ; vous n’avez pas acquis cette habitation plus de 30 jours avant le retrait ; vous demeurez résident du Canada de votre premier retrait admissible jusqu’à l’achat ; vous habitez l’habitation, ou avez l’intention de l’habiter, comme lieu principal de résidence dans l’année qui suit son achat ou sa construction ; et vous remplissez le formulaire RC725 et le remettez à l’institution qui détient votre CELIAPP. Si une condition n’est pas remplie, le montant retiré peut être imposé comme un revenu. <a href="${CRA_LINKS.fr.fhsaWithdrawals}">Les conditions de l’ARC</a>.</p>` },
    { q: 'Nous achetons une propriété ensemble. Pouvons-nous avoir chacun un CELIAPP ?', a: `<p>Oui, si chacun de vous est admissible comme acheteur d’une première habitation. Chacun ouvre son propre CELIAPP, avec ses propres droits (${a.annual} par année, ${a.lifetime} au total), et vous pouvez tous les deux faire des retraits libres d’impôt pour la même habitation, pourvu que chacun remplisse les conditions d’un retrait admissible. Vous êtes la seule personne qui peut cotiser à votre CELIAPP et en demander la déduction, mais vous pouvez donner à votre partenaire l’argent à verser dans le sien. Faites le calcul une fois pour chacun, avec votre propre revenu.</p>` },
    { q: 'Puis-je utiliser à la fois un CELIAPP et le Régime d’accession à la propriété (RAP) du REER ?', a: `<p>Oui, pour la même habitation. Les retraits du CELIAPP pour une habitation admissible sont libres d’impôt et n’ont jamais à être remboursés. Les retraits d’un REER au titre du RAP (jusqu’à ${a.hbp}) doivent être remboursés sur 15 ans. L’argent versé dans votre REER doit y rester au moins 90 jours avant un retrait au titre du RAP, sinon vous pourriez perdre la déduction de cette cotisation.</p>` },
    { q: 'CELIAPP ou CELI en premier ?', a: `<p>Si vous pensez acheter une première habitation, le CELIAPP passe généralement en premier. Dans les deux comptes, vos placements fructifient à l’abri de l’impôt, mais seul le CELIAPP vous donne une déduction maintenant, et un retrait admissible pour l’habitation n’est pas imposé non plus. Si vous n’achetez pas, vous pouvez transférer l’argent dans votre REER sans utiliser vos droits REER, ou le retirer comme un revenu imposable. Le CELI ne donne aucune déduction, mais vous pouvez en retirer de l’argent pour n’importe quel projet, sans impôt, et récupérer ces droits l’année suivante. <a href="${a.L('/tfsa-calculator/')}">Vérifiez vos droits CELI</a>.</p>` },
    { q: 'CELIAPP ou REER en premier ?', a: `<p>Pour une première habitation, le CELIAPP passe généralement en premier. Les deux se déduisent de votre revenu imposable de la même façon, mais l’argent retiré d’un CELIAPP pour une habitation admissible n’est jamais imposé ni remboursé, alors qu’un retrait d’un REER au titre du Régime d’accession à la propriété (RAP) doit être remboursé sur 15 ans. Si l’achat d’une habitation ne fait pas partie de vos projets, le REER est le compte de la retraite. <a href="${a.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP : lequel remplir en premier</a>.</p>` },
    { q: 'Dois-je demander la déduction l’année où je cotise ?', a: '<p>Non. Vous pouvez reporter une déduction CELIAPP et la demander une année suivante, ce qui est avantageux si votre revenu, et votre palier d’imposition, sont plus élevés à ce moment-là.</p>' },
  ],
  more: (a) => [
    { href: a.L('/blog/fhsa-deadline/'), label: 'La date limite du CELIAPP, expliquée' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP : lequel remplir en premier' },
    { href: a.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
    { href: a.L('/tfsa-calculator/'), label: 'Vérifiez vos droits de cotisation CELI' },
    { href: a.L('/#plan'), label: 'Pas certain que le CELIAPP passe en premier ? Faire mon plan' },
  ],
};
