// Version française de ./guides.en.ts (voir docs/FRENCH.md) : la liste des guides (/fr/guides/) et la
// carte « prochaine étape » des guides écrits en JSON (src/content/pages/fr/).
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './guides.en';
import { fr as ACCOUNTS, TFSA_IS } from './accounts.fr';

const brackets = (year: number) => `Paliers d’imposition au Canada en ${year}`;

export const fr: Copy = {
  index: {
    title: 'Guides sur l’impôt et l’épargne au Canada',
    description: 'Des guides en langage clair : plafonds et dates limites du REER, du CELI et du CELIAPP, paliers d’imposition, taux marginal et façons de payer moins d’impôt.',
    h1: 'L’impôt au Canada, expliqué simplement',
    lede: (year) => `Des guides pour l’année d’imposition ${year}, avec les chiffres des sources officielles : l’ARC (Agence du revenu du Canada), Revenu Québec et les gouvernements provinciaux.`,
    startH: 'Par où commencer',
    startLede: 'Vous débutez ? Les trois comptes, en bref :',
    accounts: [ACCOUNTS.is.rrsp, TFSA_IS, ACCOUNTS.is.fhsa],
    startOrder: 'À lire dans cet ordre :',
    restH: 'Dates, plafonds et paliers',
    start: () => [
      { href: '/#which-account', title: 'Les trois comptes en langage clair', blurb: 'Côte à côte, et lequel passe généralement en premier.' },
      { href: '/blog/rrsp-vs-fhsa/', title: 'REER ou CELIAPP', blurb: 'Pour une première habitation : lequel d’abord, et utiliser les deux.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Le taux marginal d’imposition, expliqué', blurb: 'Le taux de vos derniers dollars de revenu.' },
      { href: '/blog/rrsp-tax-refund/', title: 'Combien d’impôt un REER vous fait récupérer', blurb: 'L’économie estimée, par revenu et par province.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'Comment réduire votre impôt sur le revenu au Canada', blurb: 'Comptes, déductions et crédits, avec des exemples.' },
    ],
    guides: (x) => [
      { href: '/blog/rrsp-deadline/', title: 'La date limite du REER, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.rrspDue}.` },
      { href: '/blog/tax-filing-deadline/', title: 'La date limite d’impôt', blurb: `Toutes les dates pour votre déclaration de ${x.year}, et le coût d’un retard.` },
      { href: '/blog/fhsa-deadline/', title: 'La date limite du CELIAPP, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.fhsaDue}.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'Plafonds du REER, du CELI et du CELIAPP', blurb: 'Par année, dans un seul tableau.' },
      { href: '/blog/tax-brackets-canada-2027/', title: brackets(2027), blurb: 'Fédéral et provinces, sauf ceux du Québec, pas encore publiés.' },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: 'Fédéral, et le taux le plus bas et le plus élevé de chaque province.' },
      { href: '/blog/tax-brackets-canada-2025/', title: brackets(2025), blurb: `Pour votre déclaration de ${2025}.` },
    ],
  },
  nextStep: {
    title: 'Pas encore de REER ni de CELIAPP ?',
    button: 'Ouvrir un compte Wealthsimple',
    open: 'Vos droits de participation au CELIAPP ne commencent que l’année où vous ouvrez votre premier CELIAPP.',
    first: 'Le CELIAPP est réservé aux acheteurs d’une première habitation.',
    marginal: 'Une cotisation REER ou CELIAPP ne réduit votre impôt que lorsque l’argent est dans le compte.',
    plan: 'Vous hésitez ? Faire mon plan',
    save: 'Voyez ce qu’une cotisation vous ferait économiser',
  },
  sources: {
    h: 'Sources et auteur',
    read: (date) => `Les pages officielles sur lesquelles s’appuie ce guide, consultées le ${date} :`,
    note: (x) => [
      `Rédigé par ${x.name}, étudiant en comptabilité au Québec, ni conseiller financier ni fiscaliste. Information générale, pas un conseil adapté à votre situation.`,
      `Les chiffres viennent du même moteur de calcul que nos calculateurs : <a href="${x.method}">notre méthode de calcul</a>.`,
    ],
    noteAhead: (x) => [
      `Rédigé par ${x.name}, étudiant en comptabilité au Québec, ni conseiller financier ni fiscaliste. Information générale, pas un conseil adapté à votre situation.`,
      `Les chiffres de ${x.year} viennent des pages ci-dessus ; nos calculateurs restent sur ${x.calcYear} tant que le Québec n’a pas publié ses chiffres de ${x.year} : <a href="${x.method}">notre méthode de calcul</a>.`,
    ],
  },
};
