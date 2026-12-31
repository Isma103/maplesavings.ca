// Version française de ./about.en.ts : elle dit exactement ce que dit l’anglais (une seule personne,
// Ismail, étudiant en comptabilité au Québec, ni conseiller financier ni inscrit auprès d’un organisme de
// réglementation; aucun partenariat).   : espace insécable avant « : ; ? ! % $ ».
import type { Copy, AboutArgs } from './about.en';

type X = AboutArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;

export const fr: Copy = {
  title: 'À propos de MapleSavings : calculateurs d’impôt gratuits',
  description: 'Qui est derrière MapleSavings, comment le site est financé et ce qui guide ses calculateurs d’impôt gratuits, qui fonctionnent dans votre navigateur.',
  h1: 'À propos de MapleSavings',
  eyebrow: 'À propos',
  intro: (x) => `Des calculateurs d’impôt canadiens gratuits qui répondent à une question : <strong>combien d’impôt cela va-t-il vraiment me faire économiser ?</strong> Ils couvrent les ${x.provinces} provinces et territoires.`,
  who: {
    h: 'Qui s’en occupe',
    p: (x) => `Une seule personne : Ismail, étudiant en comptabilité au Québec, depuis ${x.since}. Ismail n’est pas conseiller financier et n’est inscrit auprès d’aucun organisme de réglementation des valeurs mobilières.`,
  },
  values: {
    h: 'Ce qui compte pour nous',
    items: (x) => [
      `<strong>L’exactitude.</strong> Chaque taux vient d’une source officielle. Voyez <a href="${x.L('/methodology/')}">notre méthode de calcul</a>.`,
      `<strong>La confidentialité.</strong> Nous ne recevons jamais ce que vous tapez. Consultez notre <a href="${x.L('/privacy/')}">politique de confidentialité</a>.`,
      `<strong>L’honnêteté au sujet de l’argent.</strong> Notre lien de parrainage Wealthsimple peut nous rapporter une prime. Elle ne change jamais un calcul. Consultez la <a href="${x.L('/disclosure/')}">divulgation</a>.`,
    ],
  },
  checks: {
    h: 'Comment nous vérifions les chiffres',
    items: (x) => [
      `<strong>Des sources officielles seulement.</strong> L’Agence du revenu du Canada (ARC), Revenu Québec, Finances Canada et les provinces, <a href="${x.L('/methodology/')}#sources">avec un lien vers chacune</a>. Taux vérifiés le ${x.ratesChecked}.`,
      '<strong>Un seul moteur de calcul.</strong> Toutes les pages utilisent le même code : une correction s’applique partout.',
      `<strong>Vérifié avant chaque mise à jour.</strong> Plus de ${x.checks} vérifications automatiques passent d’abord, dont des calculs d’impôt faits à la main.`,
      `<strong>Daté.</strong> Chaque guide indique sa dernière mise à jour. Les plafonds ${x.nextYear} des comptes ont été ajoutés le ${x.limitsAdded}.`,
    ],
  },
  not: {
    h: 'Ce que nous ne sommes pas',
    p: 'Ni une banque, ni un courtier ou un conseiller inscrit, ni un préparateur de déclarations de revenus. Rien ici n’est un conseil personnalisé.',
  },
  contact: {
    h: 'Nous joindre',
    p: (x) => `Un chiffre vous semble faux ? Écrivez à ${mail(x)}. Pour un compte ou une prime Wealthsimple, communiquez avec Wealthsimple.`,
  },
};
