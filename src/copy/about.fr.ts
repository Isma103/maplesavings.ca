// Version française de ./about.en.ts : elle dit exactement ce que dit l’anglais (une seule personne,
// Ismail, étudiant en comptabilité au Québec, ni conseiller financier ni inscrit auprès d’un organisme de
// réglementation; aucun partenariat).   : espace insécable avant « : ; ? ! % $ ».
import type { Copy, AboutArgs } from './about.en';
import { RRSP_GLOSS, FHSA_GLOSS, TFSA_GLOSS } from './accounts.fr';
type X = AboutArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;

export const fr: Copy = {
  title: 'À propos de MapleSavings : calculateurs d’impôt gratuits',
  description: 'Qui est derrière MapleSavings, comment le site est financé et ce qui guide ses calculateurs d’impôt gratuits, qui fonctionnent dans votre navigateur.',
  h1: 'À propos de MapleSavings',
  eyebrow: 'À propos',
  intro: (x) => `MapleSavings est un ensemble de calculateurs d’impôt canadiens gratuits. Tout est parti d’une question à laquelle bien des gens ne savent pas répondre avant de verser de l’argent dans ${RRSP_GLOSS} ou dans ${FHSA_GLOSS}. <strong>Combien d’impôt cela va-t-il vraiment me faire économiser ?</strong> Le site couvre maintenant le salaire net, les remboursements, le gain en capital, la croissance des placements et les ${x.provinces} provinces et territoires.`,
  who: {
    h: 'Qui s’en occupe',
    p: (x) => `MapleSavings est conçu et géré par une seule personne, Ismail, étudiant en comptabilité au Québec, qui publie des guides depuis ${x.since}. Ismail n’est pas conseiller financier et n’est inscrit auprès d’aucun organisme de réglementation des valeurs mobilières. Chaque chiffre est vérifié auprès de sources officielles, comme expliqué plus bas : l’Agence du revenu du Canada (ARC), Revenu Québec et les gouvernements provinciaux. Les corrections sont les bienvenues à ${mail(x)}.`,
  },
  values: {
    h: 'Ce qui compte pour nous',
    items: (x) => [
      `<strong>L’exactitude.</strong> Chaque taux vient d’une source officielle (l’ARC, Revenu Québec, le ministère des Finances du Canada ou un gouvernement provincial). Le moteur de calcul, le code qui fait tous les calculs, est testé avec des exemples calculés à la main chaque fois qu’il change. Voyez <a href="${x.L('/methodology/')}">notre méthode de calcul</a>.`,
      `<strong>La confidentialité.</strong> Les calculateurs fonctionnent dans votre navigateur. Nous ne recevons jamais ce que vous tapez. Consultez notre <a href="${x.L('/privacy/')}">politique de confidentialité</a>.`,
      `<strong>L’honnêteté au sujet de l’argent.</strong> Nous recevons une prime de parrainage quand quelqu’un ouvre et approvisionne un compte Wealthsimple par notre lien. Elle ne change jamais un calcul, et vous n’avez jamais besoin d’un compte pour utiliser le site. Consultez la <a href="${x.L('/disclosure/')}">divulgation</a>.`,
    ],
  },
  checks: {
    h: 'Comment nous vérifions les chiffres',
    items: (x) => [
      `<strong>Des sources officielles seulement.</strong> Les paliers d’imposition, les crédits, les cotisations aux régimes de retraite publics (RPC et RRQ), les cotisations à l’assurance-emploi et les plafonds des comptes viennent de l’ARC, de Revenu Québec, du ministère des Finances du Canada et des gouvernements provinciaux. Les paliers du Manitoba, par exemple, viennent de sa Loi de l’impôt sur le revenu. La <a href="${x.L('/methodology/')}#sources">page Méthodologie</a> donne le lien vers chaque source. Nous notons d’où vient chaque chiffre et quand il a été vérifié pour la dernière fois. Les taux ont été vérifiés pour la dernière fois le ${x.ratesChecked}.`,
      '<strong>Un seul moteur de calcul.</strong> Chaque calculateur, chaque page de province et chaque tableau des guides utilise le même moteur : une correction s’applique donc à toutes les pages à la fois.',
      `<strong>Vérifié avant chaque mise à jour.</strong> Plus de ${x.checks} vérifications automatiques ont lieu avant qu’une modification soit mise en ligne. Elles comprennent des calculs d’impôt faits à la main et chaque exemple chiffré des guides. Elles comprennent aussi les règles sur le maximum qu’on peut verser dans un REER, un CELIAPP ou ${TFSA_GLOSS}. Si une seule vérification échoue, la mise à jour n’est pas mise en ligne.`,
      `<strong>Daté.</strong> Chaque guide indique la date de sa dernière mise à jour. Nous passons à chaque nouvelle année d’imposition dès que ses taux sont publiés, et nous ajoutons les nouveaux plafonds dès que l’ARC les annonce. Les plafonds ${x.nextYear} du CELI et du REER ont été ajoutés le ${x.limitsAdded}.`,
    ],
  },
  not: {
    h: 'Ce que nous ne sommes pas',
    p: 'Nous ne sommes pas une banque, un courtier ou un conseiller inscrit, ni un préparateur de déclarations de revenus, et rien ici n’est un conseil personnalisé : les calculateurs appliquent les règles fiscales publiées aux chiffres que vous entrez. Servez-vous des résultats pour comprendre vos options, puis confirmez-les avec votre avis de cotisation (le résumé que l’ARC envoie après votre déclaration), votre logiciel d’impôt ou un professionnel.',
  },
  contact: {
    h: 'Nous joindre',
    p: (x) => `Un chiffre vous semble faux, ou vous avez une suggestion ? Écrivez à ${mail(x)}. Pour toute question sur un compte Wealthsimple ou une prime, communiquez directement avec Wealthsimple.`,
  },
};
