// Version française de ./fhsa-calculator.en.ts (voir docs/FRENCH.md), pour /fr/calculateur-celiapp/.
// Titre et description écrits pour les recherches du Québec (« calculateur CELIAPP », « CELIAPP 2026 »).
// Les conditions d’admissibilité suivent les mots de l’ARC (« acheteur d’une première habitation »,
// « époux ou conjoint de fait », « retrait admissible », « habitation admissible »).
// Espace insécable (U+00A0) avant « : ; ? ! % $ » et entre un nombre et son unité (« 60 jours »).
import type { Copy } from './fhsa-calculator.en';

export const fr: Copy = {
  title: (a) => `Calculateur CELIAPP ${a.y} : droits, impôt économisé`,
  description: (a) => `Calculateur CELIAPP ${a.y} gratuit : vos droits avec le report, ce qu’il vous reste à vie et l’impôt que la déduction fait économiser. Date limite : ${a.dueDay}.`,
  name: 'Calculateur de CELIAPP',
  h1: 'Calculateur de CELIAPP',
  lede: 'Voyez ce qu’un compte d’épargne libre d’impôt pour l’achat d’une première propriété (CELIAPP) retranche de votre impôt cette année.',
  chip: {
    before: (a) => `Les cotisations doivent être versées au plus tard le ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `Ouvrez votre CELIAPP d’ici le ${a.dueDay}`, after: 'Ouvrez votre CELIAPP et faites démarrer vos droits' },
    body: {
      before: (a) => `Vos droits de participation au CELIAPP commencent l’année où vous ouvrez le compte, même si vous n’y cotisez pas encore. En ouvrir un maintenant vous donne ${a.annual} de droits pour ${a.y} et lance le report des droits inutilisés.`,
      next: (a) => `Vos droits de participation au CELIAPP commencent l’année où vous ouvrez le compte, même si vous n’y cotisez pas encore. En ouvrir un en ${a.next} vous donne ${a.annual} de droits pour ${a.next} et lance le report des droits inutilisés.`,
      later: (a) => `Vos droits de participation au CELIAPP commencent l’année où vous ouvrez le compte, même si vous n’y cotisez pas encore. En ouvrir un vous donne ${a.annual} de droits pour cette année-là et lance le report des droits inutilisés.`,
    },
  },
  basicsTitle: 'Le CELIAPP en trois lignes',
  basics: (a) => [
    ['Qui peut en ouvrir un', 'Les résidents du Canada qui ont au moins 18 ans (19 ans dans certaines provinces) et au plus 71 ans à la fin de l’année où ils l’ouvrent, et qui n’ont pas habité, cette année ou au cours des quatre années civiles précédentes, un logement dont eux-mêmes ou leur époux ou conjoint de fait actuel étaient propriétaires.'],
    ['Ce que vous obtenez maintenant', `Ce que vous y versez peut être déduit de votre revenu imposable, comme pour un REER. Jusqu’à ${a.annual} par année, ${a.lifetime} au total.`],
    ['Ce que vous obtenez plus tard', 'Vous retirez l’argent, avec tout ce qu’il a rapporté, libre d’impôt pour l’achat d’une première habitation admissible. Rien à rembourser.'],
  ],
  faqTitle: 'Questions sur le CELIAPP',
  faq: (a) => [
    { q: `Combien puis-je cotiser à un CELIAPP en ${a.y} ?`, a: `<p>${a.annual} pour ${a.y}, plus jusqu’à ${a.carry} de droits inutilisés reportés des années précédentes, donc au plus ${a.max}. Le plafond à vie est de ${a.lifetime}. Les droits ne commencent à s’accumuler que l’année où vous ouvrez votre premier CELIAPP : en ouvrir un maintenant, même avec ${a.zero}, fait donc démarrer vos droits.</p>` },
    { q: `Quelle est la date limite du CELIAPP pour ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Contrairement au REER, il n’y a pas de délai de grâce de 60 jours : une cotisation versée en ${a.january} ${a.next} compte pour ${a.next}, et non pour ${a.y}.</p>` },
    { q: `Combien d’impôt une cotisation de ${a.annual} à un CELIAPP fait-elle économiser ?`, a: `<p>Cela dépend de votre taux marginal. En Ontario, ${a.annual} fait économiser environ ${a.s60} avec un salaire de ${a.inc60}, et ${a.s100} avec un salaire de ${a.inc100}. Le calculateur ci-dessus fait le calcul pour votre province et votre revenu, y compris quand la déduction chevauche deux paliers d’imposition.</p>` },
    { q: 'Qui peut ouvrir un CELIAPP ?', a: '<p>Un résident du Canada qui a au moins 18 ans (19 ans dans certaines provinces et certains territoires) au moment d’ouvrir le compte et 71 ans ou moins au 31 décembre de cette année-là, et qui est un acheteur d’une première habitation : à aucun moment cette année ou au cours des quatre années civiles précédentes, vous n’avez habité un logement dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire. (Le logement d’un partenaire où vous n’avez jamais habité ne compte pas.) Vous pouvez continuer à cotiser pendant au plus 15 ans, jusqu’à la fin de l’année de vos 71 ans, ou jusqu’à votre achat.</p>' },
    { q: 'Nous achetons une propriété ensemble. Pouvons-nous avoir chacun un CELIAPP ?', a: `<p>Oui, si chacun de vous est admissible comme acheteur d’une première habitation. Chacun ouvre son propre CELIAPP, avec ses propres droits (${a.annual} par année, ${a.lifetime} au total), et vous pouvez tous les deux faire des retraits libres d’impôt pour la même habitation, pourvu que chacun remplisse les conditions d’un retrait admissible. Vous êtes la seule personne qui peut cotiser à votre CELIAPP et en demander la déduction, mais vous pouvez donner à votre partenaire l’argent à verser dans le sien. Faites le calcul une fois pour chacun, avec votre propre revenu.</p>` },
    { q: 'Puis-je utiliser à la fois un CELIAPP et le Régime d’accession à la propriété (RAP) du REER ?', a: `<p>Oui, pour la même habitation. Les retraits du CELIAPP pour une habitation admissible sont libres d’impôt et n’ont jamais à être remboursés. Les retraits d’un REER au titre du RAP (jusqu’à ${a.hbp}) doivent être remboursés sur 15 ans.</p>` },
    { q: 'Dois-je demander la déduction l’année où je cotise ?', a: '<p>Non. Vous pouvez reporter une déduction CELIAPP et la demander une année suivante, ce qui est avantageux si votre revenu, et votre palier d’imposition, sont plus élevés à ce moment-là.</p>' },
  ],
  more: (a) => [
    { href: a.L('/blog/fhsa-deadline/'), label: 'La date limite du CELIAPP, expliquée' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP : lequel remplir en premier' },
    { href: a.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
    { href: a.L('/tfsa-calculator/'), label: 'Vérifiez vos droits de cotisation CELI' },
    { href: a.L('/#plan'), label: 'Le CELIAPP d’abord ? Faites un plan pour le savoir' },
  ],
};
