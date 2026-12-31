// Version française de ./fhsa-calculator.en.ts (voir docs/FRENCH.md), pour /fr/calculateur-celiapp/.
// Titre et description écrits pour les recherches du Québec (« calculateur CELIAPP », « CELIAPP 2026 »).
// Les conditions d’admissibilité suivent les mots de l’ARC (« acheteur d’une première habitation »,
// « époux ou conjoint de fait », « retrait admissible », « habitation admissible »).
// Espace insécable (U+00A0) avant « : ; ? ! % $ » et entre un nombre et son unité (« 60 jours »).
import type { Copy } from './fhsa-calculator.en';
import { CRA_LINKS } from './cra-links';
import { PROVINCE_IN } from './calc-province.fr';
import { FHSA_IS } from './accounts.fr';

export const fr: Copy = {
  // « retour d’impôt » : ce que l’on cherche au Québec (PLAN-CRITIQUE, section 4). Permis ici parce que la phrase sous
  // la réponse du calculateur dit « une économie d’impôt estimée, pas un montant de remboursement »
  // (savings-calculator.fr.ts, savingsLine.back), comme la question de la FAQ qui reprend le mot (DECISIONS, 2026-12-09).
  title: (a) => `Calculateur CELIAPP ${a.y} : retour d’impôt`,
  description: (a) => `Calculateur CELIAPP ${a.y} : vos droits avec le report, ce qu’il vous reste à vie et l’impôt que la déduction fait économiser. Date limite : ${a.dueDay}.`,
  name: 'Calculateur de CELIAPP',
  h1: 'Calculateur de CELIAPP',
  get lede() { return `${FHSA_IS} Voyez vos droits et l’impôt que vous pourriez épargner.`; },
  chip: {
    before: (a) => `Date limite des cotisations : ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `Un CELIAPP ouvert au plus tard le ${a.dueDay} donne des droits pour ${a.y}`, after: 'Les droits du CELIAPP commencent l’année où le compte est ouvert' },
    body: {
      before: (a) => `Même vide. Réservé aux acheteurs d’une première habitation : ${a.annual} de droits pour ${a.y}.`,
      next: (a) => `Même vide. Réservé aux acheteurs d’une première habitation : ${a.annual} de droits pour ${a.next}.`,
      later: (a) => `Même vide. Réservé aux acheteurs d’une première habitation : ${a.annual} de droits cette année-là.`,
    },
  },
  faqTitle: 'Questions sur le CELIAPP',
  faq: (a) => [
    { q: `Combien puis-je cotiser à un CELIAPP en ${a.y} ?`, a: `<ul><li>Nouveaux droits pour ${a.y} : <strong>${a.annual}</strong></li><li>Droits inutilisés des années précédentes : jusqu’à ${a.carry} de plus, donc au plus ${a.max}</li><li>Plafond à vie : ${a.lifetime}</li></ul><p>Les droits commencent l’année où votre premier CELIAPP est ouvert, même avec ${a.zero} dedans.</p>` },
    { q: `Quelle est la date limite du CELIAPP pour ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Contrairement au REER, il n’y a pas de délai de grâce de 60 jours : une cotisation versée en ${a.january} ${a.next} compte pour ${a.next}.</p>` },
    { q: `Quel retour d’impôt pour une cotisation de ${a.annual} au CELIAPP ?`, a: `<p>Au Québec, une économie d’impôt estimée (pas un montant de remboursement) d’environ ${a.sLow} avec un salaire de ${a.incLow}, et de ${a.sHigh} avec ${a.incHigh}.</p><p>Elle dépend de votre taux marginal (le taux d’imposition de vos derniers dollars de revenu) et arrive avec votre déclaration : un remboursement plus élevé ou un solde à payer plus petit.</p>` },
    { q: 'Qui peut ouvrir un CELIAPP ?', a: '<ul><li><strong>Résident</strong> du Canada.</li><li><strong>Âge :</strong> au moins 18 ans (19 ans dans certaines provinces et certains territoires) à l’ouverture, et 71 ans ou moins au 31 décembre de cette année-là.</li><li><strong>Acheteur d’une première habitation :</strong> cette année et au cours des quatre années civiles précédentes, vous n’avez pas habité un logement dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire.</li></ul><p>Fermez-le au plus tard le 31 décembre de la première de ces années : 15e anniversaire, vos 71 ans, ou l’année suivant votre premier retrait admissible.</p>' },
    { q: 'Qu’est-ce qui rend un retrait du CELIAPP libre d’impôt ?', a: `<ul><li>Vous êtes un acheteur d’une première habitation au moment du retrait.</li><li>Vous avez une entente écrite pour acheter ou construire au Canada une habitation, acquise ou terminée avant le 1er octobre de l’année qui suit le retrait.</li><li>Vous ne l’avez pas acquise plus de 30 jours avant le retrait.</li><li>Vous demeurez résident du Canada de votre premier retrait admissible jusqu’à l’achat.</li><li>Vous l’habitez, ou avez l’intention de l’habiter, comme lieu principal de résidence dans l’année qui suit l’achat ou la construction.</li><li>Vous remettez le formulaire RC725 à l’institution qui détient votre CELIAPP.</li></ul><p>Sinon, le montant retiré peut être imposé comme un revenu. <a href="${CRA_LINKS.fr.fhsaWithdrawals}">Les conditions de l’ARC</a>.</p>` },
    { q: 'Nous achetons une propriété ensemble. Pouvons-nous avoir chacun un CELIAPP ?', a: `<p>Oui, si chacun est un acheteur d’une première habitation. Chaque CELIAPP a ses propres droits (${a.annual} par année, ${a.lifetime} au total), et les deux peuvent servir à la même habitation, sans impôt, si chaque retrait est admissible.</p><p>Vous seul pouvez cotiser au vôtre et en demander la déduction, mais vous pouvez donner à votre partenaire l’argent à verser dans le sien.</p>` },
    { q: 'Puis-je utiliser à la fois un CELIAPP et le Régime d’accession à la propriété (RAP) du REER ?', a: `<p>Oui, pour la même habitation.</p><ul><li><strong>CELIAPP :</strong> un retrait admissible est libre d’impôt, rien à rembourser.</li><li><strong>RAP :</strong> jusqu’à ${a.hbp} d’un REER, à rembourser sur 15 ans. L’argent doit être dans le REER depuis au moins 90 jours, sinon vous pourriez perdre sa déduction.</li></ul>` },
    { q: 'CELIAPP ou CELI en premier ?', a: `<p>Si vous pensez acheter une première habitation, généralement le CELIAPP : il donne une déduction maintenant, et un retrait admissible n’est pas imposé.</p><p>Si vous n’achetez pas, l’argent peut être transféré dans votre REER sans utiliser vos droits REER.</p><p>Le CELI ne donne aucune déduction, mais l’argent peut sortir pour n’importe quel projet. <a href="${a.L('/tfsa-calculator/')}">Vérifiez vos droits CELI</a>.</p>` },
    { q: 'CELIAPP ou REER en premier ?', a: `<p>Pour une première habitation, généralement le CELIAPP.</p><p>Les deux se déduisent de votre revenu imposable, mais un retrait admissible du CELIAPP n’est jamais imposé ni remboursé, alors qu’un retrait d’un REER au titre du Régime d’accession à la propriété (RAP) est remboursé sur 15 ans. <a href="${a.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP : lequel remplir en premier</a>.</p>` },
    { q: 'Dois-je demander la déduction l’année où je cotise ?', a: '<p>Non. Elle peut attendre une année suivante, et fait économiser davantage si votre taux d’imposition est plus élevé à ce moment-là.</p>' },
  ],
  more: (a) => [
    { href: a.L('/blog/fhsa-deadline/'), label: 'La date limite du CELIAPP, expliquée' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP : lequel remplir en premier' },
    { href: a.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
    { href: a.L('/#plan'), label: 'Pas certain du compte ? Faire mon plan' },
  ],
};
