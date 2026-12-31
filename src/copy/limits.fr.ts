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
  callout: { title: 'Quel compte en premier ?', body: 'Répondez à quelques questions, obtenez un plan.', label: 'Faire mon plan' },
  fhsaNow: {
    before: (x) => `Une cotisation au CELIAPP compte pour ${x.Y} seulement si elle est dans le compte au plus tard le ${x.fhsaDue}. Il n’y a aucun délai de grâce.`,
    after: (x) => `La date limite du CELIAPP pour ${x.Y} est passée : les cotisations faites maintenant comptent pour l’année où elles sont faites.`,
  },
  faq: (x) => [
    { q: `Quel est le plafond REER pour ${x.Y} ?`, a: `<p>${x.rrsp} : le maximum de nouveaux droits de cotisation REER (le montant à verser et déduire) qu’une personne obtient pour ${x.Y}.</p><p>Les vôtres : ${x.rate} de votre revenu gagné de ${x.prev} (surtout le salaire), jusqu’à ce montant, moins tout facteur d’équivalence (lié à un régime de retraite d’employeur).</p>` },
    { q: `Quel est le plafond REER pour ${x.N} ?`, a: `<p>${x.rrspNext} : le maximum de nouveaux droits de cotisation REER (le montant à verser et déduire) qu’une personne peut obtenir pour ${x.N}.</p><p>Les vôtres : ${x.rate} de votre revenu gagné de ${x.Y} (surtout le salaire), jusqu’à ce montant, moins tout facteur d’équivalence (lié à un régime de retraite d’employeur).</p>` },
    { q: `Quel est le plafond du CELI pour ${x.N} ?`, a: `<p>${x.tfsaNext}, contre ${x.tfsa} en ${x.Y}. Ce montant s’ajoute à vos droits de cotisation le ${x.jan1N}, en plus des droits que vous n’avez pas utilisés.</p>` },
    { q: `Quelle est la date limite REER pour l’année d’imposition ${x.Y} ?`, a: `<p>Le ${x.rrspDue}. Contrairement au CELIAPP, le REER vous donne les 60 premiers jours de la nouvelle année. <a href="${x.L('/blog/rrsp-deadline/')}">La date limite du REER, expliquée</a></p>` },
    { q: `Combien de droits de cotisation au CELI ai-je en ${x.N} si je n’ai jamais cotisé ?`, a: `<p>Si vous aviez 18 ans ou plus en ${x.firstYear} et que vous résidez au Canada depuis : ${x.tfsaTotalNext} (${x.tfsaTotalNow} en ${x.Y}).</p><p>Si vous avez eu 18 ans plus tard, vos droits commencent cette année-là : le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> les additionne à partir de votre année de naissance.</p>` },
    { q: `Le plafond du CELIAPP change-t-il en ${x.N} ?`, a: `<p>Non. Le plafond du CELIAPP est de ${x.annual} par année et de ${x.lifetime} au total. Contrairement aux plafonds du REER et du CELI, il n’est pas indexé (il n’augmente pas avec les salaires ou les prix).</p>` },
  ],
  body: {
    short: (x) => `<p><strong>En bref.</strong> REER (retraite) : jusqu’à ${x.rrsp} pour ${x.Y}, ${x.rrspNext} pour ${x.N}.</p><p>CELI (tout projet) : ${x.tfsa}, puis ${x.tfsaNext}. CELIAPP (première habitation) : ${x.annual} chaque année.</p>`,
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
    rrspIs: RRSP_IS,
    rrsp: (x) => [
      ['Vos nouveaux droits', `${x.rate} de votre revenu gagné de l’année précédente (surtout le salaire). Un salaire de ${x.salary} donne ${x.salaryRoom}.`],
      [`La totalité des ${x.rrspNext}`, `Il faut environ ${x.fullRoomIncome} de revenu gagné en ${x.Y}.`],
      ['À soustraire', 'Tout facteur d’équivalence (la valeur accumulée cette année-là dans un régime de retraite d’employeur).'],
      ['Droits inutilisés', 'Ceux des années précédentes sont reportés sans limite de temps.'],
      ['Où voir les vôtres', `Sur votre dernier avis de cotisation (le résumé que l’ARC, l’Agence du revenu du Canada, envoie après votre déclaration) et dans <a href="${x.cra}">Mon dossier</a>, sous « maximum déductible au titre des REER ».`],
      ['Chaque année', 'Le plafond augmente avec le salaire moyen.'],
    ],
    rrspLink: (x) => `<a href="${x.L('/rrsp-calculator/')}">Calculateur de REER</a>`,
    tfsaH: (x) => `CELI : ${x.tfsaNext} de nouveaux droits le ${x.jan1N}`,
    tfsaIs: TFSA,
    tfsa: (x) => [
      ['Quand les droits s’accumulent', 'Chaque année où vous résidez au Canada, à partir de l’année de vos 18 ans, que vous ouvriez un compte ou non.'],
      ['L’argent que vous retirez', `Il vous redonne des droits le ${x.jan1} de l’année suivante, pas tout de suite. Le remettre la même année peut dépasser vos droits, ce qui coûte ${x.penalty} par mois.`],
      ['Chaque année', `Le plafond augmente avec l’inflation, par tranches de ${x.step}.`],
    ],
    tfsaLink: (x) => `<a href="${x.L('/tfsa-calculator/')}">Calculateur de droits CELI</a>`,
    fhsaH: (x) => `CELIAPP : ${x.annual} par année, ${x.lifetime} au total`,
    fhsa: (x) => [
      ['Quand les droits commencent', 'L’année où vous ouvrez votre premier compte, pas à 18 ans.'],
      ['Droits inutilisés', `Jusqu’à ${x.carry} sont reportés.`],
    ],
    fhsaDueH: 'Date limite',
    fhsaLink: (x) => `<a href="${x.L('/fhsa-calculator/')}">Calculateur de CELIAPP</a>`,
    fhsaIs: FHSA,
    whichH: 'Quel plafond compte pour vous ?',
    which: (x) => [
      ['Une première habitation', 'Habituellement le CELIAPP, pour les personnes qui y sont admissibles.'],
      ['La retraite', `Habituellement le REER, dès que chaque dollar de plus que vous gagnez est imposé à environ ${x.rrspRate} ou plus.`],
      ['Où ça commence', `En Ontario, en Alberta, en Colombie-Britannique et dans les territoires, ça commence autour de ${x.rrspFrom} de revenu imposable (le revenu sur lequel votre impôt est calculé). Dans les autres provinces, ça commence plus bas.`],
      ['Tout le reste, ou un revenu plus bas', 'Habituellement le CELI.'],
    ],
    more: (x) => [
      { href: x.L('/blog/rrsp-deadline/'), label: 'La date limite du REER' },
      { href: x.L('/blog/fhsa-deadline/'), label: 'La date limite du CELIAPP' },
      { href: x.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP' },
    ],
  },
};
