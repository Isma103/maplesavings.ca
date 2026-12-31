// Version française de ./chrome.en.ts (voir docs/FRENCH.md).
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './chrome.en';

export const fr: Copy = {
  base: {
    skip: 'Aller au contenu',
    org: 'Calculateurs d’impôt canadiens gratuits et guides en langage clair, vérifiés auprès de sources officielles.',
    ogAlt: 'MapleSavings : un plan d’épargne en une phrase et l’impôt qu’il peut faire économiser',
    loadFailed: 'Le calculateur n’a pas pu se charger. Rechargez la page pour l’utiliser.',
    tableHint: 'Glissez de côté pour voir toutes les colonnes',
  },
  header: {
    home: 'Accueil de MapleSavings',
    nav: 'Menu principal',
    calculators: 'Calculateurs',
    groups: ['Plan et comptes', 'Paie, impôt et croissance'],
    provinces: 'Par province et territoire',
    cta: 'Faire mon plan',
    learn: 'S’informer',
    about: 'À propos',
    switchTo: { code: 'EN', name: 'English' },
  },
  footer: {
    about: (year) => `Calculateurs d’impôt gratuits et indépendants pour les Canadiens. Données fiscales officielles de ${year}. Rien de ce que vous tapez ne quitte votre appareil.`,
    contact: 'Des questions ?',
    calculators: 'Calculateurs',
    provinces: 'Provinces et territoires',
    provincesTitle: 'Provinces et territoires',
    company: 'Entreprise',
    guidesTitle: 'Guides',
    guides: (year) => [
      { to: '/blog/rrsp-deadline/', label: 'Date limite du REER' },
      { to: '/blog/tax-filing-deadline/', label: 'Date limite d’impôt' },
      { to: '/blog/rrsp-tax-refund/', label: 'Retour d’impôt REER' },
      { to: '/blog/fhsa-deadline/', label: 'Date limite du CELIAPP' },
      { to: '/blog/rrsp-vs-fhsa/', label: 'REER ou CELIAPP en premier' },
      { to: '/blog/rrsp-tfsa-fhsa-limits/', label: 'Plafonds REER, CELI et CELIAPP' },
      { to: `/blog/tax-brackets-canada-${year}/`, label: `Paliers d’imposition ${year}` },
      { to: '/blog/how-to-reduce-taxes-canada/', label: 'Payer moins d’impôt' },
    ],
    links: { guides: 'Tous les guides', method: 'Notre méthode', about: 'À propos', disclosure: 'Divulgation du parrainage', privacy: 'Confidentialité', terms: 'Conditions d’utilisation' },
    howReferral: 'Comment fonctionne le parrainage',
    legal: (from, to) => `Estimations seulement, et non des conseils fiscaux, juridiques ou de placement. Ni courtier ni conseiller inscrit. Nos opinions sont les nôtres, pas celles de Wealthsimple. Données fiscales : ARC, Revenu Québec et lois provinciales, ${from}–${to}. © 2026 MapleSavings.`,
  },
  masthead: { crumbs: 'Fil d’Ariane' },
  faq: { title: 'Questions fréquentes', more: 'Pour aller plus loin' },
  article: {
    home: 'Accueil',
    guides: 'Guides',
    guide: 'Guide',
    callout: { title: 'Ce que ça change pour vous', body: 'Une phrase sur vous, un plan.', label: 'Faire mon plan' },
    updated: (date) => `Mis à jour le ${date}.`,
    checked: { before: 'Chiffres vérifiés auprès de ', link: 'sources officielles', after: '.' },
  },
  cta: {
    title: 'La prochaine étape : un compte',
    button: 'Ouvrir un compte Wealthsimple',
    newTab: ' (s’ouvre dans un nouvel onglet)',
  },
  referralTerms: {
    disclosure: 'Détails',
    how: 'Comment fonctionne la prime',
    groups: [['Pour la recevoir et la garder', [0, 1, 2, 4, 5]], ['Ce que vous recevez', [3, 8]], ['Frais et impôt', [6, 7, 9]]],
    checked: (date) => `Conditions vérifiées le ${date} par rapport à celles que publie Wealthsimple. Elles peuvent changer :`,
    readTerms: 'lisez les conditions de Wealthsimple',
  },
  referralCode: {
    before: 'Vous vous inscrivez dans l’application ? Entrez notre code, ',
    after: (days) => ` (icône du cadeau, Inviter des amis, puis Entrer le code d’invitation), avant votre premier dépôt ou dans les ${days} jours qui suivent.`,
  },
  wsQuestions: { summary: 'Questions sur Wealthsimple', which: { q: 'Quel compte vais-je ouvrir ?', a: 'Celui que vous choisissez sur la page d’inscription de Wealthsimple, qui s’ouvre dans un nouvel onglet. Un REER, un CELIAPP ou un CELI exige votre numéro d’assurance sociale.' } },
  notFound: {
    title: 'Page introuvable',
    description: 'Cette page n’existe pas. Essayez plutôt l’un de nos calculateurs d’impôt.',
    h1: 'Cette page est introuvable.',
    lede: 'Elle a peut-être changé d’adresse. Essayez plutôt l’une de ces pages :',
  },
};
