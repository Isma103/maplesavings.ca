// Version française de ./chrome.en.ts (voir docs/FRENCH.md).
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './chrome.en';

export const fr: Copy = {
  base: { skip: 'Aller au contenu' },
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
    about: (year) => `Calculateurs d’impôt indépendants pour les Canadiens. Fondés sur les données de l’ARC et de Revenu Québec pour l’année d’imposition ${year}, ils fonctionnent entièrement dans votre navigateur.`,
    contact: 'Une question, ou un chiffre qui vous semble faux ?',
    calculators: 'Calculateurs',
    provinces: 'Provinces et territoires',
    provincesTitle: 'Provinces et territoires',
    company: 'Entreprise',
    links: { guides: 'Guides', method: 'Notre méthode', about: 'À propos', disclosure: 'Divulgation du parrainage', privacy: 'Confidentialité', terms: 'Conditions d’utilisation' },
    howReferral: 'Comment fonctionne le parrainage',
    legal: (from, to) => `Estimations et renseignements généraux seulement, et non des conseils fiscaux, juridiques ou de placement. MapleSavings n’est pas un courtier ni un conseiller inscrit, et ses opinions sont les siennes, pas celles de Wealthsimple. Données fiscales : ARC et Revenu Québec, années d’imposition ${from} à ${to}. © 2026 MapleSavings.`,
  },
  masthead: { crumbs: 'Fil d’Ariane' },
  faq: { title: 'Questions fréquentes', more: 'Pour aller plus loin' },
  article: {
    home: 'Accueil',
    guides: 'Guides',
    guide: 'Guide',
    callout: { title: 'Voyez ce que ça change pour vous', body: 'Une phrase sur vous, et le plan qui en découle : quel compte utiliser en premier et ce qu’il change à votre impôt.', label: 'Faire mon plan' },
    updated: (date, guide) => `Mis à jour le ${date}${guide ? '. Chiffres de l’ARC et de Revenu Québec.' : '.'}`,
  },
  cta: {
    title: 'Envie de profiter de la déduction ?',
    body: 'Ouvrez un REER ou un CELIAPP en ligne en quelques minutes : ce que vous y cotisez peut être déduit de votre revenu imposable. Le CELI ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada, même quand vous le retirez.',
    button: 'Ouvrir un compte Wealthsimple',
    checked: (date) => `Conditions vérifiées le ${date}.`,
    disclosure: 'Divulgation complète',
  },
  nextStep: { sameRules: 'Toute banque ou application de placement qui offre ces comptes suit les mêmes règles fiscales.', howReferral: 'Comment fonctionne le parrainage' },
  referralCode: {
    before: 'Vous vous inscrivez plutôt dans l’application Wealthsimple ? Utilisez notre code de parrainage, ',
    after: (days) => ` (icône du cadeau, onglet Inviter des amis, puis Entrer le code d’invitation), avant votre premier dépôt ou dans les ${days} jours qui suivent.`,
  },
  wsQuestions: { summary: 'Questions sur Wealthsimple', which: { q: 'Quel compte vais-je ouvrir ?', a: 'Le lien ouvre la page d’inscription de Wealthsimple, et c’est là que vous choisissez le compte.' } },
  notFound: {
    title: 'Page introuvable',
    description: 'Cette page n’existe pas. Essayez plutôt l’un de nos calculateurs d’impôt.',
    h1: 'Cette page est introuvable.',
    lede: 'Elle a peut-être changé d’adresse. Voici nos calculateurs :',
  },
};
