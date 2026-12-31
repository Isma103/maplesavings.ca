// Version française de ./limits.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC : « droits de
// cotisation » (REER, CELI), « droits de participation » (CELIAPP), « revenu gagné », « facteur d’équivalence ».
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './limits.en';
import { RRSP_IS, TFSA, FHSA } from './accounts.fr';

export const fr: Copy = {
  title: (x) => `Plafonds REER, CELI et CELIAPP ${x.Y} et ${x.N}`,
  description: (x) => `Maximum REER : ${x.rrsp} pour ${x.Y}, ${x.rrspNext} pour ${x.N}. CELI : ${x.tfsa} pour ${x.Y}, ${x.tfsaNext} pour ${x.N}. Et les plafonds du CELIAPP et les dates limites de ${x.Y}.`,
  h1: (x) => `Plafonds du REER, du CELI et du CELIAPP pour ${x.Y} et ${x.N}`,
  eyebrow: 'Plafonds et dates limites',
  callout: { title: 'Quel compte en premier ?', body: 'Une phrase sur vous, un plan.', label: 'Faire mon plan' },
  rrspNow: {
    before: (x) => `Les cotisations faites du ${x.jan1Y} au ${x.rrspDue} que vous n’avez pas déjà déduites dans votre déclaration de ${x.prev} peuvent être déduites dans votre déclaration de ${x.Y}, jusqu’à votre maximum déductible. Un virement envoyé le dernier jour risque d’arriver trop tard.`,
    after: (x) => `La date limite pour l’année d’imposition ${x.Y} est passée. Les cotisations faites maintenant se déduisent dans une déclaration ultérieure, et les droits que vous n’avez pas utilisés sont reportés sans limite de temps.`,
  },
  fhsaNow: {
    before: (x) => `Une cotisation au CELIAPP compte pour ${x.Y} seulement si elle est dans le compte au plus tard le ${x.fhsaDue}. Il n’y a aucun délai de grâce.`,
    after: (x) => `La date limite du CELIAPP pour ${x.Y} est passée : les cotisations faites maintenant comptent pour l’année où elles sont faites.`,
  },
  faq: (x) => [
    { q: `Quel est le plafond REER pour ${x.Y} ?`, a: `<p>${x.rrsp} : le maximum de nouveaux droits de cotisation REER (le montant à verser et déduire) qu’une personne obtient pour ${x.Y}. Les vôtres : ${x.rate} de votre revenu gagné de ${x.prev} (surtout le salaire), jusqu’à ce montant, moins tout facteur d’équivalence (lié à un régime de retraite d’employeur). Les droits inutilisés s’y ajoutent. Pour ${x.N}, le plafond est de ${x.rrspNext}.</p>` },
    { q: `Quel est le plafond REER pour ${x.N} ?`, a: `<p>${x.rrspNext} : le maximum de nouveaux droits de cotisation REER (le montant à verser et déduire) qu’une personne peut obtenir pour ${x.N}. Les vôtres : ${x.rate} de votre revenu gagné de ${x.Y} (surtout le salaire), jusqu’à ce montant, moins tout facteur d’équivalence (lié à un régime de retraite d’employeur). Les droits inutilisés s’y ajoutent.</p>` },
    { q: `Quel est le plafond du CELI pour ${x.N} ?`, a: `<p>${x.tfsaNext}, contre ${x.tfsa} en ${x.Y}. Ce montant s’ajoute à vos droits de cotisation le ${x.jan1N}, en plus des droits que vous n’avez pas utilisés.</p>` },
    { q: `Quelle est la date limite REER pour l’année d’imposition ${x.Y} ?`, a: `<p>Le ${x.rrspDue}. Les cotisations faites du ${x.jan1Y} à cette date que vous n’avez pas déjà déduites dans votre déclaration de ${x.prev} peuvent être déduites dans votre déclaration de ${x.Y}, jusqu’à votre maximum déductible.</p>` },
    { q: `Combien de droits de cotisation au CELI ai-je en ${x.N} si je n’ai jamais cotisé ?`, a: `<p>Si vous aviez 18 ans ou plus en ${x.firstYear} et que vous résidez au Canada depuis, ${x.tfsaTotalNext}. Si vous avez eu 18 ans plus tard, vos droits commencent cette année-là : le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> les additionne à partir de votre année de naissance.</p>` },
    { q: `Le plafond du CELIAPP change-t-il en ${x.N} ?`, a: `<p>Non. Le plafond du CELIAPP est de ${x.annual} par année et de ${x.lifetime} au total. Contrairement aux plafonds du REER et du CELI, il n’est pas indexé (il n’augmente pas avec les salaires ou les prix).</p>` },
  ],
  body: {
    short: (x) => `<strong>En bref.</strong> REER (retraite) : ${x.rrsp} pour ${x.Y}, ${x.rrspNext} pour ${x.N}. CELI (tout projet) : ${x.tfsa}, puis ${x.tfsaNext}. CELIAPP (première habitation) : ${x.annual} chaque année.`,
    room: 'Vos droits de cotisation vous disent combien vous pouvez verser. Voici le maximum qu’une année y ajoute.',
    table: {
      label: 'Plafonds par année',
      account: 'Compte',
      rrsp: 'REER (maximum de nouveaux droits par personne)',
      tfsa: 'CELI (nouveaux droits chaque année)',
      fhsa: (x) => `CELIAPP (chaque année ; ${x.lifetime} au total)`,
    },
    deadlines: (x) => `Dernier jour pour les cotisations de ${x.Y} : CELIAPP, ${x.fhsaDue} ; REER, ${x.rrspDue}. Le CELI n’a pas de date limite.`,
    nextStep: { title: 'Un compte doit être ouvert avant de recevoir de l’argent', button: 'Ouvrir un compte Wealthsimple', more: 'Voyez ce qu’une cotisation vous ferait économiser', text: 'C’est vrai pour les trois. Le CELIAPP est réservé aux acheteurs d’une première habitation.' },
    rrspH: (x) => `REER : vos nouveaux droits sont probablement inférieurs à ${x.rrspNext}`,
    rrsp: (x) => [
      RRSP_IS,
      `Vos nouveaux droits correspondent à ${x.rate} de votre revenu gagné de l’année précédente (surtout le salaire). Un salaire de ${x.salary} donne ${x.salaryRoom}.`,
      `Pour obtenir la totalité des ${x.rrspNext}, il faut environ ${x.fullRoomIncome} de revenu gagné en ${x.Y}.`,
      'Tout facteur d’équivalence (la valeur accumulée cette année-là dans un régime de retraite d’employeur) en est soustrait. Les droits inutilisés des années précédentes sont reportés sans limite de temps.',
      `Votre propre maximum, que l’ARC (Agence du revenu du Canada) appelle votre maximum déductible au titre des REER, figure sur votre dernier avis de cotisation (le résumé qu’elle envoie après votre déclaration) et dans <a href="${x.cra}">Mon dossier</a>.`,
      `Le plafond annuel augmente avec le salaire moyen. <a href="${x.L('/rrsp-calculator/')}">Calculateur de REER</a>`,
    ],
    rrspDeadlineH: (x) => `Date limite REER pour l’année d’imposition ${x.Y} : le ${x.rrspDue}`,
    sixty: (x) => `Contrairement au CELIAPP, le REER vous donne les 60 premiers jours de la nouvelle année. <a href="${x.L('/blog/rrsp-deadline/')}">La date limite du REER, expliquée</a>`,
    tfsaH: (x) => `CELI : ${x.tfsaNext} de nouveaux droits le ${x.jan1N}`,
    tfsa: (x) => [
      TFSA,
      'Les droits s’accumulent chaque année à partir de l’année de vos 18 ans, que vous ouvriez un compte ou non.',
      `Si vous aviez 18 ans ou plus en ${x.firstYear}, que vous résidez au Canada depuis et que vous n’y avez jamais versé d’argent, vous avez ${x.tfsaTotalNow} de droits en ${x.Y}, et ${x.tfsaTotalNext} en ${x.N}.`,
      `L’argent que vous retirez vous redonne des droits le ${x.jan1} de l’année suivante, pas tout de suite. Le remettre la même année peut dépasser vos droits, ce qui coûte ${x.penalty} par mois.`,
      `Le plafond annuel augmente avec l’inflation, par tranches de ${x.step}. <a href="${x.L('/tfsa-calculator/')}">Calculateur de droits CELI</a>`,
    ],
    fhsaH: (x) => `CELIAPP : ${x.annual} par année, ${x.lifetime} au total`,
    fhsa: (x) => [
      `Les droits commencent l’année où vous ouvrez votre premier compte, pas à 18 ans. Jusqu’à ${x.carry} de droits inutilisés sont reportés.`,
      'Ce plafond n’augmente pas avec l’inflation.',
      `<a href="${x.L('/blog/fhsa-deadline/')}">La date limite du CELIAPP, expliquée</a> · <a href="${x.L('/fhsa-calculator/')}">Calculateur de CELIAPP</a>`,
    ],
    fhsaIs: FHSA,
    whichH: 'Quel plafond compte pour vous ?',
    which: (x) => [
      'La plupart des gens qui commencent sont loin de ces plafonds. La question qui revient le plus souvent : quel compte passe en premier.',
      '<strong>Une première habitation :</strong> habituellement le CELIAPP, pour les personnes qui y sont admissibles.',
      `<strong>La retraite :</strong> habituellement le REER, dès que chaque dollar de plus que vous gagnez est imposé à environ ${x.rrspRate} ou plus. En Ontario, en Alberta, en Colombie-Britannique et dans les territoires, ça commence autour de ${x.rrspFrom} de revenu imposable (le revenu sur lequel votre impôt est calculé). Dans les autres provinces, ça commence plus bas.`,
      '<strong>Tout le reste, ou un revenu plus bas :</strong> habituellement le CELI.',
    ],
  },
};
