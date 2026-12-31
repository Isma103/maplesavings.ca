// Version française de ./home.en.ts (voir docs/FRENCH.md) : la page d’accueil, autour du plan.
// Le fait daté suit la grosse date (« 31 déc. ») : chaque texte est une phrase complète qui se lit seule.
//   : espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './home.en';
import { PROV_IN } from './plan-view.fr';

export const fr: Copy = {
  title: 'CELIAPP, REER ou CELI : lequel en premier ?',
  description: 'Vous hésitez entre CELIAPP, REER et CELI ? Changez quelques mots d’une phrase pour voir quel compte vous convient et l’impôt qu’il pourrait vous épargner.',
  appName: 'Calculateur d’économies d’impôt MapleSavings',
  trust: ['Gratuit', 'Sans inscription', 'Confidentiel : reste sur votre appareil'],
  h1: 'Votre premier plan d’épargne, en mots simples.',
  lede: 'Voyez par quel compte votre plan pourrait commencer, et l’impôt qu’il pourrait vous épargner.',
  fact: {
    fhsa: (a) => `Dernier jour pour cotiser au CELIAPP (première habitation) pour ${a.year}. REER (retraite) : ${a.rrspDue}.`,
    rrsp: (a) => `Dernier jour pour cotiser au REER (retraite) pour ${a.year}. Les cotisations au CELIAPP (première habitation) comptent maintenant pour ${a.next}.`,
    filing: (year) => `Date limite de la plupart des déclarations de ${year}, et de tout solde à payer.`,
  },
  accounts: {
    eyebrow: 'Les trois comptes',
    h2: 'Trois comptes, expliqués simplement',
    compare: 'Les comparer côte à côte',
    cards: () => [
      { id: 'fhsa', name: 'CELIAPP', full: 'Compte d’épargne libre d’impôt pour l’achat d’une première propriété', one: 'Pour votre première propriété', link: 'Calculateur de CELIAPP' },
      { id: 'rrsp', name: 'REER', full: 'Régime enregistré d’épargne-retraite', one: 'Pour la retraite', link: 'Calculateur de REER' },
      { id: 'tfsa', name: 'CELI', full: 'Compte d’épargne libre d’impôt', one: 'Pour tout projet', link: 'Calculateur de droits CELI' },
    ],
  },
  tools: { eyebrow: 'Calculateurs', h2: 'D’autres calculateurs' },
  provinces: {
    h2: (amount) => `Ce que ${amount} vous font économiser selon votre province`,
    text: (a) => `Impôt de ${a.year} économisé, selon notre estimation, avec ${a.amount} dans un REER ou un CELIAPP et un salaire de ${a.income}.`,
  },
  faqLabel: 'Questions fréquentes',
  faqTitle: 'De bonnes questions à poser',
  more: { fhsa: 'La date limite du CELIAPP, expliquée', rrsp: 'La date limite du REER, expliquée', limits: 'Plafonds et dates limites du REER, du CELI et du CELIAPP', refund: 'Retour d’impôt REER : combien ?', vsFhsa: 'REER ou CELIAPP : lequel remplir en premier', all: 'Tous les guides' },
  faq: (a) => [
    { q: 'Je n’ai jamais investi. Par où commencer ?', a: `<p>Tout dépend de votre but :</p><ul><li><strong>Première habitation :</strong> habituellement un CELIAPP.</li><li><strong>Retraite :</strong> habituellement un REER dès que votre prochain dollar est imposé à ${a.rrspRate} ou plus. Cela commence vers ${a.rrspFrom} de revenu imposable en Ontario, en Alberta, en Colombie-Britannique et dans les territoires, et plus bas ailleurs. En deçà, habituellement un CELI.</li><li><strong>Autre chose :</strong> un CELI.</li></ul><p>Rien n’oblige à investir tout de suite : un compte peut contenir des espèces.</p>` },
    { q: 'Faut-il beaucoup d’argent pour commencer ?', a: `<p>Non. Un compte peut être ouvert d’abord, et l’argent versé plus tard. Les règles fiscales sont les mêmes pour ${a.small} ou ${a.big}.</p>` },
    { q: 'Comment une cotisation à un REER ou à un CELIAPP réduit-elle mon impôt ?', a: `<p>Elle est retranchée de votre revenu avant l’impôt, comme si vous aviez gagné moins. À ${a.income} par année ${PROV_IN[a.p]}, verser ${a.amount} réduit votre impôt de ${a.year} d’environ ${a.save}.</p>` },
    { q: 'L’économie d’impôt est-elle la même chose qu’un remboursement ?', a: '<p>Non. L’économie, c’est l’impôt que vous devez en moins. Un remboursement, c’est l’impôt déjà retenu sur votre paie, moins ce que vous devez. Pour la plupart des salariés, une cotisation REER ou CELIAPP augmente le remboursement.</p>' },
    { q: `Quelles sont les dates limites pour l’année d’imposition ${a.year} ?`, a: `<ul><li>CELIAPP : <strong>${a.fhsaDue}</strong></li><li><a href="${a.rrspGuide}">REER</a> : <strong>${a.rrspDue}</strong></li><li>Votre déclaration de ${a.year} : <strong>${a.filingDue}</strong></li><li>CELI : aucune date limite</li></ul>` },
    { q: 'Dois-je ouvrir un compte chez vous ?', a: '<p>Non. Les calculateurs sont gratuits et ne demandent aucun compte, et toute banque ou application de placement peut ouvrir un REER, un CELIAPP ou un CELI. Notre lien de parrainage mène à Wealthsimple, et nous recevons une prime si vous ouvrez et approvisionnez un compte par ce lien.</p>' },
    { q: 'MapleSavings voit-il mon revenu ?', a: `<p>Non. Tout se calcule sur votre appareil, et vos chiffres disparaissent quand vous fermez l’onglet. Aucune publicité, aucun traceur publicitaire, aucun témoin (cookie) de notre part. Cloudflare, qui diffuse le site, ne peut déposer un témoin de sécurité que s’il demande une vérification à votre navigateur : voir la <a href="${a.privacy}">politique de confidentialité</a>.</p>` },
  ],
};
