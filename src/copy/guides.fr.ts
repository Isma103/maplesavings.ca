// Version française de ./guides.en.ts (voir docs/FRENCH.md) : la liste des guides (/fr/guides/) et la
// carte « prochaine étape » des guides écrits en JSON (src/content/pages/fr/).
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './guides.en';

const brackets = (year: number) => `Paliers d’imposition au Canada en ${year}`;

export const fr: Copy = {
  index: {
    title: 'Guides sur l’impôt et l’épargne au Canada',
    description: 'Des guides en langage clair : plafonds et dates limites du REER, du CELI et du CELIAPP, paliers d’imposition, taux marginal et façons de payer moins d’impôt.',
    h1: 'L’impôt au Canada, expliqué simplement',
    lede: (year) => `De courts guides précis pour l’année d’imposition ${year}. Chaque chiffre vient de l’ARC ou de Revenu Québec, et chaque exemple, du même moteur de calcul que nos calculateurs.`,
    updated: (date) => `Mis à jour le ${date}`,
    guides: (x) => [
      { href: '/blog/rrsp-deadline/', title: 'La date limite du REER, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.rrspDue}, pour quelle année d’imposition une cotisation compte, et ce qui arrive si vous ratez la date limite.` },
      { href: '/blog/rrsp-tax-refund/', title: 'Combien d’impôt un REER vous fait récupérer', blurb: 'Ce qu’une cotisation vous fait économiser selon votre revenu, dans chaque province, et pourquoi votre remboursement peut être différent.' },
      { href: '/blog/fhsa-deadline/', title: 'La date limite du CELIAPP, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.fhsaDue}, pourquoi ouvrir le compte tôt vous donne des droits de participation, et ce qui arrive si vous ratez la date limite.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'Plafonds du REER, du CELI et du CELIAPP', blurb: 'Les plafonds de cette année et de l’an prochain pour les trois comptes, et les dates limites de cette année d’imposition, dans un seul tableau.' },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: `Tous les taux fédéraux, provinciaux et territoriaux de ${2026}, avec le taux combiné le plus élevé de chaque province.` },
      { href: '/blog/rrsp-vs-fhsa/', title: 'REER ou CELIAPP', blurb: 'Quel compte remplir en premier quand vous épargnez pour une habitation, et comment utiliser les deux.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Le taux marginal d’imposition, expliqué', blurb: 'Pourquoi votre prochain dollar n’est pas imposé comme votre dollar moyen, et pourquoi ça compte pour chaque déduction.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'Comment réduire votre impôt sur le revenu au Canada', blurb: 'Les déductions et les crédits qui font vraiment baisser votre impôt, du plus efficace au moins efficace.' },
      { href: '/blog/tax-brackets-canada-2025/', title: brackets(2025), blurb: `Les taux de l’an dernier, pour produire ou comparer votre déclaration de ${2025}.` },
    ],
  },
  nextStep: {
    title: 'Pas encore de REER ni de CELIAPP ?',
    button: 'Ouvrir un compte Wealthsimple',
    open: 'Le compte doit être ouvert pour qu’une cotisation puisse compter, et vos droits de participation au CELIAPP ne commencent que l’année où vous ouvrez votre premier CELIAPP.',
    first: 'Le CELIAPP est réservé aux personnes qui achètent leur première habitation.',
    marginal: 'Une cotisation REER ou CELIAPP ne réduit votre impôt qu’une fois l’argent dans le compte, et seulement si votre revenu est assez élevé pour que vous payiez de l’impôt sur le revenu, et si vous avez les droits nécessaires.',
    plan: 'Vous hésitez ? Faites d’abord un plan',
    save: 'Voyez ce qu’une cotisation vous ferait économiser',
  },
};
