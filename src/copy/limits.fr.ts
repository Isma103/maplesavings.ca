// Version française de ./limits.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC : « droits de
// cotisation » (REER, CELI), « droits de participation » (CELIAPP), « revenu gagné », « facteur d’équivalence ».
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './limits.en';
import { RRSP, TFSA, FHSA } from './accounts.fr';

export const fr: Copy = {
  title: (x) => `Plafonds REER, CELI et CELIAPP ${x.Y} et ${x.N}`,
  description: (x) => `Maximum REER : ${x.rrsp} pour ${x.Y}, ${x.rrspNext} pour ${x.N}. CELI : ${x.tfsa} pour ${x.Y}, ${x.tfsaNext} pour ${x.N}. Et les plafonds du CELIAPP et les dates limites de ${x.Y}.`,
  h1: (x) => `Plafonds du REER, du CELI et du CELIAPP pour ${x.Y} et ${x.N}`,
  eyebrow: 'Plafonds et dates limites',
  callout: { title: 'Quel compte en premier ?', body: 'Les plafonds vous disent le maximum que vous pouvez verser. Le plan de la page d’accueil estime quel compte passe en premier et ce qu’il retranche de votre impôt, à partir d’une phrase sur vous.', label: 'Faire mon plan' },
  rrspNow: {
    before: (x) => `Les cotisations faites du ${x.jan1Y} au ${x.rrspDue} que vous n’avez pas déjà déduites dans votre déclaration de ${x.prev} peuvent être déduites dans votre déclaration de ${x.Y}, jusqu’à votre maximum déductible. Un virement bancaire prend quelques jours ouvrables : un virement envoyé le dernier jour risque d’arriver trop tard.`,
    after: (x) => `La date limite pour l’année d’imposition ${x.Y} est passée. Les cotisations faites maintenant se déduisent dans une déclaration ultérieure, et les droits que vous n’avez pas utilisés sont reportés sans limite de temps.`,
  },
  fhsaNow: {
    before: (x) => `Une cotisation au CELIAPP compte pour ${x.Y} seulement si elle est dans le compte au plus tard le ${x.fhsaDue}. Il n’y a aucun délai de grâce.`,
    after: (x) => `La date limite du CELIAPP pour ${x.Y} est passée : les cotisations faites maintenant comptent pour l’année où elles sont faites.`,
  },
  faq: (x) => [
    { q: `Quel est le plafond REER pour ${x.Y} ?`, a: `<p>${x.rrsp}. C’est le maximum de nouveaux droits de cotisation REER (le montant que vous pouvez verser et déduire) qu’une personne peut obtenir pour ${x.Y}. Vos propres nouveaux droits correspondent à ${x.rate} de votre revenu gagné de ${x.prev} (surtout la paie de votre travail), jusqu’à ce montant, moins tout facteur d’équivalence (la valeur de ce que vous avez accumulé cette année-là dans un régime de retraite de votre employeur). Les droits que vous n’avez pas encore utilisés s’y ajoutent. Pour ${x.N}, le plafond est de ${x.rrspNext}.</p>` },
    { q: `Quel est le plafond REER pour ${x.N} ?`, a: `<p>${x.rrspNext}. C’est le maximum de nouveaux droits de cotisation REER (le montant que vous pouvez verser et déduire) qu’une personne peut obtenir pour ${x.N}. Vos propres nouveaux droits correspondent à ${x.rate} de votre revenu gagné de ${x.Y} (surtout la paie de votre travail), jusqu’à ce montant, moins tout facteur d’équivalence (la valeur de ce que vous avez accumulé cette année-là dans un régime de retraite de votre employeur). Les droits que vous n’avez pas encore utilisés s’y ajoutent.</p>` },
    { q: `Quel est le plafond du CELI pour ${x.N} ?`, a: `<p>${x.tfsaNext}, contre ${x.tfsa} en ${x.Y}. Ce montant s’ajoute à vos droits de cotisation le ${x.jan1N}, en plus des droits que vous n’avez pas utilisés.</p>` },
    { q: `Quelle est la date limite REER pour l’année d’imposition ${x.Y} ?`, a: `<p>Le ${x.rrspDue}. Les cotisations faites du ${x.jan1Y} à cette date que vous n’avez pas déjà déduites dans votre déclaration de ${x.prev} peuvent être déduites dans votre déclaration de ${x.Y}, jusqu’à votre maximum déductible.</p>` },
    { q: `Combien de droits de cotisation au CELI ai-je en ${x.N} si je n’ai jamais cotisé ?`, a: `<p>Si vous aviez 18 ans ou plus en ${x.firstYear} et que vous résidez au Canada depuis, ${x.tfsaTotalNext}. Si vous avez eu 18 ans plus tard, vos droits commencent cette année-là : le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> les additionne à partir de votre année de naissance.</p>` },
    { q: `Le plafond du CELIAPP change-t-il en ${x.N} ?`, a: `<p>Non. Le plafond du CELIAPP est de ${x.annual} par année et de ${x.lifetime} au total. Contrairement aux plafonds du REER et du CELI, il n’est pas indexé (il n’augmente pas avec les salaires ou les prix).</p>` },
  ],
  body: {
    lead: 'Le REER, le CELI et le CELIAPP sont trois comptes d’épargne assortis d’un avantage fiscal :',
    get accounts() { return [RRSP, TFSA, FHSA]; },
    intro: (x) => `Vos droits de cotisation (ou de participation, pour le CELIAPP) sont votre plafond personnel dans chaque compte : ce que vous pouvez verser dans un CELI ou un CELIAPP, et ce que vous pouvez verser dans un REER et déduire. Chacun des trois a aussi un plafond annuel, fixé par le gouvernement fédéral, pour les nouveaux droits qu’une année ajoute. Pour ${x.Y}, le plafond du REER est de ${x.rrsp} et celui du CELI, de ${x.tfsa} ; pour ${x.N}, ils sont de ${x.rrspNext} et de ${x.tfsaNext}. Le plafond du REER augmente avec le salaire moyen et celui du CELI, avec l’inflation (par tranches de ${x.step}) ; celui du CELIAPP reste à ${x.annual} par année et n’augmente pas avec l’inflation. Voici les chiffres publiés par l’ARC (Agence du revenu du Canada), avec ce que chacun signifie pour vous.`,
    table: {
      label: 'Plafonds par année',
      account: 'Compte',
      rrsp: 'REER (maximum de nouveaux droits par personne)',
      tfsa: 'CELI (nouveaux droits chaque année)',
      fhsa: (x) => `CELIAPP (chaque année ; ${x.lifetime} au total)`,
    },
    deadlines: (x) => `Dates limites pour l’année d’imposition ${x.Y} : cotisations au CELIAPP au plus tard le ${x.fhsaDue}, cotisations REER au plus tard le ${x.rrspDue}. Le CELI n’a pas de date limite.`,
    rrspH: (x) => `REER : vos nouveaux droits sont probablement inférieurs à ${x.rrspNext}`,
    rrsp: (x) => `Le chiffre du REER est le maximum de nouveaux droits qu’une personne peut obtenir dans une année. Vos nouveaux droits correspondent à ${x.rate} de votre revenu gagné de l’année précédente (surtout le salaire tiré de votre emploi) : vous n’obtenez donc la totalité des ${x.rrspNext} de nouveaux droits qu’avec environ ${x.fullRoomIncome} de revenu gagné en ${x.Y}. Avec un salaire de ${x.salary}, les nouveaux droits de l’année sont de ${x.salaryRoom}. Tout facteur d’équivalence (la valeur de ce que vous avez accumulé cette année-là dans un régime de retraite de votre employeur) en est soustrait. Les droits inutilisés des années précédentes sont reportés sans limite de temps.`,
    exact: (x) => `Votre propre maximum, que l’ARC appelle votre maximum déductible au titre des REER, figure sur votre dernier avis de cotisation (le sommaire que l’ARC vous envoie après le traitement de votre déclaration) et dans <a href="${x.cra}">Mon dossier</a>, le dossier en ligne de l’ARC. Le <a href="${x.L('/rrsp-calculator/')}">calculateur de REER</a> montre l’impôt qu’une cotisation vous fait économiser.`,
    rrspDeadlineH: (x) => `Date limite REER pour l’année d’imposition ${x.Y} : le ${x.rrspDue}`,
    sixty: (x) => `Contrairement au CELIAPP, le REER vous donne les 60 premiers jours de la nouvelle année. C’est pour ça que la date change : c’est le 60e jour de ${x.N}. Ce qui compte et ce qui arrive si vous la ratez : <a href="${x.L('/blog/rrsp-deadline/')}">la date limite du REER, expliquée</a>.`,
    tfsaH: (x) => `CELI : ${x.tfsaNext} de nouveaux droits le ${x.jan1N}`,
    tfsa: (x) => `Les droits de cotisation au CELI s’accumulent chaque année à partir de l’année de vos 18 ans, que vous ouvriez un compte ou non. Une personne qui avait 18 ans ou plus en ${x.firstYear}, qui réside au Canada depuis et qui n’a jamais mis d’argent dans un CELI a ${x.tfsaTotalNow} de droits en ${x.Y}, et ${x.tfsaTotalNext} en ${x.N}.`,
    withdraw: (x) => `L’argent que vous retirez vous redonne des droits le ${x.jan1} de l’année suivante, pas tout de suite. Le remettre la même année peut constituer une cotisation excédentaire (plus que vos droits ne le permettent), qui coûte ${x.penalty} par mois. Le <a href="${x.L('/tfsa-calculator/')}">calculateur de droits CELI</a> calcule vos droits à partir de votre année de naissance, de vos cotisations et de vos retraits.`,
    fhsaH: (x) => `CELIAPP : ${x.annual} par année, ${x.lifetime} au total`,
    fhsa: (x) => `Les droits de participation au CELIAPP commencent l’année où vous ouvrez votre premier compte, pas à 18 ans, et jusqu’à ${x.carry} de droits inutilisés sont reportés. Voyez <a href="${x.L('/blog/fhsa-deadline/')}">la date limite du CELIAPP, expliquée</a> et le <a href="${x.L('/fhsa-calculator/')}">calculateur de CELIAPP</a>.`,
    whichH: 'Quel plafond compte pour vous ?',
    which: (x) => `La plupart des gens qui commencent sont loin de ces plafonds : la question qui revient le plus souvent, c’est plutôt quel compte passe en premier. Pour une première habitation, c’est habituellement le CELIAPP, pour les personnes admissibles comme acheteurs d’une première habitation. Pour la retraite, c’est habituellement le REER, dès que chaque dollar de plus que vous gagnez est imposé à environ ${x.rrspRate} ou plus. En Ontario, en Alberta, en Colombie-Britannique et dans les territoires, ça commence autour de ${x.rrspFrom} de revenu imposable (le revenu sur lequel votre impôt est calculé) ; dans les autres provinces, ça commence plus bas. Pour tout le reste, ou avec un revenu plus bas, c’est habituellement le CELI.`,
    nextStep: { title: 'Un compte doit être ouvert avant de recevoir de l’argent', button: 'Ouvrir un compte Wealthsimple', more: 'Voyez ce qu’une cotisation vous ferait économiser', text: 'C’est vrai pour les trois comptes. Les droits de participation au CELIAPP ne commencent que l’année où votre premier CELIAPP est ouvert, et le CELIAPP est réservé aux acheteurs d’une première habitation.' },
  },
};
