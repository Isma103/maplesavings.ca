// Version française de ./home.en.ts (voir docs/FRENCH.md) : la page d’accueil, autour du plan.
// Le fait daté suit la grosse date (« 31 déc. ») : chaque texte est une phrase complète qui se lit seule.
//   : espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './home.en';
import { PROV_IN } from './plan-view.fr';

export const fr: Copy = {
  title: 'CELIAPP, REER ou CELI : lequel en premier ?',
  description: 'Vous hésitez entre CELIAPP, REER et CELI ? Changez quelques mots d’une phrase pour voir quel compte vous convient et l’impôt qu’il pourrait vous épargner.',
  appName: 'Calculateur d’économies d’impôt MapleSavings',
  trust: ['Gratuit', 'Sans inscription', 'Confidentiel : calculé sur votre appareil'],
  h1: 'Votre premier plan d’épargne, en mots simples.',
  lede: 'Des calculateurs gratuits pour les Canadiens qui n’ont jamais investi. Changez les mots d’une phrase pour voir quel compte vous convient et combien d’impôt en moins vous pourriez payer.',
  fact: {
    fhsa: (a) => `Dernier jour pour qu’une cotisation au CELIAPP compte pour ${a.year}. Pour un REER, c’est le ${a.rrspDue}.`,
    rrsp: (a) => `Dernier jour pour qu’une cotisation au REER compte pour ${a.year}. Les cotisations au CELIAPP comptent maintenant pour ${a.next}.`,
    filing: (year) => `Date limite de la plupart des déclarations de revenus de ${year}, et du paiement de tout solde dû.`,
  },
  accounts: {
    eyebrow: 'Les trois comptes',
    h2: 'Trois comptes, expliqués simplement',
    lede: 'Chacun est un compte d’épargne qui offre un avantage fiscal. Vous pouvez y détenir des espèces ou des placements, et les ouvrir dans n’importe quelle banque ou application de placement.',
    compare: 'Les comparer côte à côte',
    cards: (a) => [
      { id: 'fhsa', name: 'CELIAPP', full: 'Compte d’épargne libre d’impôt pour l’achat d’une première propriété', one: 'Pour votre première propriété', facts: [['Avantage fiscal aujourd’hui', 'Oui'], ['Au retrait', 'Sans impôt pour une première propriété'], [`Plafond de ${a.year}`, `${a.fhsaAnnual} par année, ${a.fhsaLifetime} au total`]], link: 'Calculateur de CELIAPP' },
      { id: 'rrsp', name: 'REER', full: 'Régime enregistré d’épargne-retraite', one: 'Pour la retraite', facts: [['Avantage fiscal aujourd’hui', 'Oui'], ['Au retrait', 'Imposé comme un revenu, souvent à un taux plus bas à la retraite'], [`Plafond de ${a.year}`, `${a.rate} du revenu gagné de l’année précédente, jusqu’à ${a.rrspMax}`]], link: 'Calculateur de REER' },
      { id: 'tfsa', name: 'CELI', full: 'Compte d’épargne libre d’impôt', one: 'Pour tout projet', facts: [['Avantage fiscal aujourd’hui', 'Non'], ['Au retrait', 'Sans impôt, en tout temps, pour n’importe quoi'], [`Plafond de ${a.year}`, `${a.tfsa}, plus les droits inutilisés`]], link: 'Calculateur de droits CELI' },
    ],
  },
  tools: { eyebrow: 'Calculateurs', h2: 'Un calculateur pour chaque question d’argent' },
  calcRow: 'Tous les calculateurs',
  provinces: {
    h2: (amount) => `Ce que ${amount} vous font économiser selon votre province`,
    text: (a) => `Impôt économisé en ${a.year} en versant ${a.amount} dans un REER ou un CELIAPP, avec un salaire de ${a.income}. Choisissez votre province pour voir son calculateur complet.`,
  },
  faqLabel: 'Questions fréquentes',
  faqTitle: 'De bonnes questions à poser',
  more: { fhsa: 'La date limite du CELIAPP, expliquée', rrsp: 'La date limite du REER, expliquée', limits: 'Plafonds et dates limites du REER, du CELI et du CELIAPP', refund: 'Retour d’impôt REER : combien ?', vsFhsa: 'REER ou CELIAPP : lequel remplir en premier', all: 'Tous les guides' },
  faq: (a) => [
    { q: 'Je n’ai jamais investi. Par où commencer ?', a: `<p>Commencez par décider à quoi servira l’argent. Vous épargnez pour une première propriété ? Le CELIAPP passe habituellement en premier. Vous épargnez pour la retraite ? Le REER passe habituellement en premier dès que chaque dollar de plus que vous gagnez est imposé à ${a.rrspRate} ou plus, au fédéral et au provincial ensemble. Cela commence vers ${a.rrspFrom} de revenu imposable en Ontario, en Alberta, en Colombie-Britannique et dans les territoires, et plus bas au Québec, dans les provinces de l’Atlantique, au Manitoba et en Saskatchewan. En deçà, le CELI passe habituellement en premier, et les droits REER que vous n’utilisez pas restent disponibles pour une année future. Le plan en haut de cette page vérifie votre province. Vous voulez de la flexibilité, ou votre revenu est bas ? Le CELI. Vous n’êtes pas obligé d’investir tout de suite : vous pouvez ouvrir le compte, y garder des espèces et apprendre au fur et à mesure.</p>` },
    { q: 'Faut-il beaucoup d’argent pour commencer ?', a: `<p>Non. Vous pouvez ouvrir le compte d’abord et y verser de l’argent quand vous le pouvez, même un petit montant. Chez Wealthsimple, qui nous verse une prime de parrainage si vous vous inscrivez avec notre lien, l’ouverture est gratuite, et dans un compte Courtage (placement autogéré) vous pouvez garder l’argent en espèces pendant que vous apprenez. Pour la prime de parrainage, les ${a.deposit} doivent aller dans un compte Courtage, Placements gérés, Crypto ou chèques ; les conditions de Wealthsimple ne nomment pas son compte d’épargne enregistré. Les règles fiscales sont les mêmes, que vous versiez ${a.small} ou ${a.big}.</p>` },
    { q: 'Comment une cotisation à un REER ou à un CELIAPP réduit-elle mon impôt ?', a: `<p>Le montant que vous versez est soustrait de votre revenu avant le calcul de l’impôt : vous êtes donc imposé comme si vous aviez gagné moins. L’économie dépend du taux d’imposition qui s’applique à vos derniers dollars de revenu. Par exemple, à ${a.income} par année ${PROV_IN[a.p]}, verser ${a.amount} réduit votre impôt de ${a.year} d’environ ${a.save}.</p>` },
    { q: 'L’économie d’impôt est-elle la même chose qu’un remboursement ?', a: '<p>Pas tout à fait. L’économie, c’est la baisse de votre facture d’impôt. Votre remboursement est la différence entre l’impôt déjà retenu sur votre paie et ce que vous devez. Pour la plupart des salariés, une cotisation à un REER ou à un CELIAPP se traduit par un remboursement plus gros au moment de produire leur déclaration.</p>' },
    { q: `Quelles sont les dates limites pour l’année d’imposition ${a.year} ?`, a: `<p>CELIAPP : <strong>${a.fhsaDue}</strong>. <a href="${a.rrspGuide}">REER</a> : <strong>${a.rrspDue}</strong>. Votre déclaration de ${a.year} doit être produite au plus tard le ${a.filingDue}. Le CELI n’a pas de date limite.</p>` },
    { q: 'Dois-je ouvrir un compte chez vous ?', a: '<p>Non. MapleSavings est un ensemble de calculateurs gratuits ; vous n’avez jamais besoin d’un compte pour les utiliser. Vous pouvez ouvrir un REER, un CELIAPP ou un CELI dans n’importe quelle banque ou application de placement. Nous suggérons Wealthsimple parce qu’il est facile d’y commencer en ligne, et nous touchons une prime de parrainage si vous utilisez notre lien.</p>' },
    { q: 'MapleSavings voit-il mon revenu ?', a: `<p>Non. Chaque calcul se fait sur votre appareil, et rien de ce que vous tapez n’est envoyé où que ce soit. Pour vous éviter de tout retaper, vos chiffres sont gardés dans cet onglet du navigateur pendant votre visite et disparaissent quand vous le fermez. Nous n’affichons aucune publicité, n’utilisons aucun traceur publicitaire et ne déposons aucun témoin (cookie) qui nous appartienne. En temps normal, Cloudflare, le réseau qui diffuse le site, n’en dépose aucun non plus ; il ne peut déposer un témoin de sécurité que si ses systèmes de sécurité demandent à votre navigateur de passer une vérification, comme l’explique la <a href="${a.privacy}">politique de confidentialité</a>.</p>` },
  ],
  cta: { title: 'À votre rythme', body: 'Ouvrez un CELIAPP, un REER ou un CELI en ligne. Ce que vous versez dans un CELIAPP ou un REER peut être déduit de votre revenu imposable quand vous produisez votre déclaration ; le CELI ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada.' },
};
