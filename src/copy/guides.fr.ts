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
    lede: (year) => `De courts guides pour l’année d’imposition ${year}. Chaque taux et chaque plafond vient d’une source officielle (l’ARC, Revenu Québec ou un gouvernement provincial), et chaque exemple, du même moteur de calcul que nos calculateurs.`,
    startH: 'Par où commencer',
    startLede: 'Vous découvrez le REER, le CELI et le CELIAPP ? Ces guides expliquent l’essentiel, dans cet ordre.',
    restH: 'Dates, plafonds et paliers',
    updated: (date) => `Mis à jour le ${date}`,
    start: () => [
      { href: '/#which-account', title: 'Les trois comptes en langage clair', blurb: 'Ce que font le REER, le CELI et le CELIAPP, côte à côte, et lequel passe habituellement en premier.' },
      { href: '/blog/rrsp-vs-fhsa/', title: 'REER ou CELIAPP', blurb: 'Quel compte remplir en premier quand vous épargnez pour une habitation, et comment utiliser les deux.' },
      { href: '/blog/marginal-tax-rate-explained/', title: 'Le taux marginal d’imposition, expliqué', blurb: 'Pourquoi votre prochain dollar n’est pas imposé comme votre dollar moyen, et pourquoi ça compte pour chaque déduction.' },
      { href: '/blog/rrsp-tax-refund/', title: 'Combien d’impôt un REER vous fait récupérer', blurb: 'Ce qu’une cotisation vous fait économiser selon votre revenu, dans chaque province, et pourquoi votre remboursement peut être différent.' },
      { href: '/blog/how-to-reduce-taxes-canada/', title: 'Comment réduire votre impôt sur le revenu au Canada', blurb: 'Les comptes, les déductions et les crédits qui font baisser votre impôt, avec de vrais chiffres.' },
    ],
    guides: (x) => [
      { href: '/blog/rrsp-deadline/', title: 'La date limite du REER, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.rrspDue}, pour quelle année d’imposition une cotisation compte, et ce qui arrive si vous ratez la date limite.` },
      { href: '/blog/tax-filing-deadline/', title: 'La date limite d’impôt', blurb: `Quand produire votre déclaration de ${x.year} et payer tout solde dû, les dates des travailleurs autonomes et du Québec, les acomptes provisionnels et le coût d’un retard.` },
      { href: '/blog/fhsa-deadline/', title: 'La date limite du CELIAPP, expliquée', blurb: `Ce qui doit se faire d’ici le ${x.fhsaDue}, pourquoi ouvrir le compte tôt vous donne des droits de participation, et ce qui arrive si vous ratez la date limite.` },
      { href: '/blog/rrsp-tfsa-fhsa-limits/', title: 'Plafonds du REER, du CELI et du CELIAPP', blurb: 'Les plafonds du REER, du CELI et du CELIAPP par année, avec les dates limites qui s’y rattachent, dans un seul tableau.' },
      { href: '/blog/tax-brackets-canada-2027/', title: brackets(2027), blurb: `Les paliers fédéraux de ${2027} et ceux des provinces et territoires qui les ont publiés, comparés à ${2026}. Ceux du Québec ne sont pas encore publiés.` },
      { href: '/blog/tax-brackets-canada-2026/', title: brackets(2026), blurb: `Tous les paliers fédéraux de ${2026}, le taux le plus bas et le plus élevé de chaque province, et un lien vers tous ses paliers.` },
      { href: '/blog/tax-brackets-canada-2025/', title: brackets(2025), blurb: `Les taux de l’an dernier, pour produire ou comparer votre déclaration de ${2025}.` },
    ],
  },
  nextStep: {
    title: 'Pas encore de REER ni de CELIAPP ?',
    button: 'Ouvrir un compte Wealthsimple',
    open: 'Le compte doit être ouvert pour qu’une cotisation puisse compter, et vos droits de participation au CELIAPP ne commencent que l’année où vous ouvrez votre premier CELIAPP.',
    first: 'Le CELIAPP est réservé aux acheteurs d’une première habitation.',
    marginal: 'Une cotisation REER ou CELIAPP ne réduit votre impôt qu’une fois l’argent dans le compte, et seulement si votre revenu est assez élevé pour que vous payiez de l’impôt sur le revenu, et si vous avez les droits nécessaires.',
    plan: 'Vous hésitez ? Faire mon plan',
    save: 'Voyez ce qu’une cotisation vous ferait économiser',
  },
  sources: {
    h: 'Sources et auteur',
    read: (date) => `Les pages officielles sur lesquelles s’appuie ce guide, consultées le ${date} :`,
    note: (x) => `Rédigé par ${x.name}, étudiant en comptabilité au Québec, qui tient MapleSavings. Il n’est ni conseiller financier ni fiscaliste. Les chiffres viennent du même moteur de calcul que nos calculateurs, et les règles sont vérifiées auprès des pages ci-dessus : <a href="${x.method}">notre méthode de calcul</a> en explique le fonctionnement et les limites. Ce guide donne de l’information générale, pas un conseil adapté à votre situation.`,
    noteAhead: (x) => `Rédigé par ${x.name}, étudiant en comptabilité au Québec, qui tient MapleSavings. Il n’est ni conseiller financier ni fiscaliste. Les chiffres de ${x.year} sont repris des pages officielles ci-dessus ; nos calculateurs restent sur ${x.calcYear} tant que le Québec n’a pas publié ses chiffres de ${x.year}. <a href="${x.method}">Notre méthode de calcul</a> en explique le fonctionnement et les limites. Ce guide donne de l’information générale, pas un conseil adapté à votre situation.`,
  },
};
