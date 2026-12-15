// Version française de ./fhsa-deadline.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC pour le CELIAPP :
// « droits de participation », « participer » ou « cotiser », « report », « annexe 15 ».
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './fhsa-deadline.en';
import { FHSA, RRSP_GLOSS, TFSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  title: (x) => `Date limite CELIAPP ${x.Y} : le ${x.dueDay}`,
  titleAfter: (x) => `Date limite CELIAPP : ${x.dueShort}, sans délai de grâce`,
  descriptionAfter: (x) => `Un dépôt au CELIAPP fait en janvier ou en février compte pour ${x.next}, pas pour ${x.Y}. Le REER a 60 jours de plus : voyez ce qu’il peut vous faire économiser.`,
  description: (x) => `La date limite du CELIAPP pour ${x.Y} est le ${x.dueDay}, sans délai de grâce. Ce qui compte, pourquoi ouvrir le compte tôt et ce qui arrive si vous la ratez.`,
  h1: (x) => `Date limite du CELIAPP : ce qui compte d’ici le ${x.dueDay}`,
  eyebrow: 'Date limite du CELIAPP',
  callout: { title: 'Vérifiez vos droits au CELIAPP', body: 'Entrez l’année où vous avez ouvert votre CELIAPP et ce que vous y avez versé. Vous verrez combien vous pouvez encore cotiser et l’impôt que ça vous fait économiser.', label: 'Ouvrir le calculateur de CELIAPP' },
  chip: {
    due: (x) => `Cotisations ${x.Y} : au plus tard le ${x.dueDay}`,
    after: (x) => `Les cotisations faites maintenant comptent pour ${x.next}`,
  },
  short: {
    label: 'En bref.',
    before: (x) => `Une cotisation au CELIAPP compte pour ${x.Y} seulement si elle est dans le compte au plus tard le ${x.due}. Il n’y a aucun délai de grâce (aucun jour de plus) après cette date. Un premier CELIAPP ouvert d’ici là vous donne aussi les ${x.annual} de droits de participation de ${x.Y}, même s’il reste vide.`,
    after: (x) => `La date limite de ${x.Y} est passée : les cotisations faites maintenant comptent pour ${x.next} et se déduisent dans votre déclaration de ${x.next} ou d’une année suivante. Les droits que vous n’avez pas utilisés sont reportés, jusqu’à ${x.carry}, et votre plafond à vie de ${x.lifetime} ne diminue pas.`,
    later: (x) => `Une cotisation au CELIAPP compte pour l’année civile où elle est faite, sans délai de grâce après le ${x.dueDay}. Les droits que vous n’utilisez pas sont reportés, jusqu’à ${x.carry}.`,
  },
  openNow: {
    before: (x) => `Si vous ouvrez votre premier CELIAPP au plus tard le ${x.due} sans rien y mettre, vous obtenez quand même ${x.annual} de droits de participation pour ${x.Y}. Ces droits sont reportés : en ${x.next}, vous pourriez donc cotiser jusqu’à ${x.twoYears}.`,
    after: (x) => `Si vous ouvrez votre premier CELIAPP en ${x.next} sans rien y mettre, vous obtenez quand même ${x.annual} de droits de participation pour ${x.next}, et ces droits sont reportés à l’année suivante.`,
    later: (x) => `Un premier CELIAPP ouvert au cours d’une année, même s’il reste vide, vous donne ${x.annual} de droits de participation pour cette année-là, reportés à l’année suivante.`,
  },
  faq: (x) => [
    { q: 'Y a-t-il un délai de grâce de 60 jours pour le CELIAPP ?', a: `<p>Non. Une cotisation au CELIAPP compte pour l’année civile où elle est faite : le dernier jour est donc le ${x.dueDay}. La période de 60 jours au début de l’année <a href="${x.L('/blog/rrsp-deadline/')}">s’applique au REER</a>, pas au CELIAPP.</p>` },
    { q: 'Est-ce qu’ouvrir un CELIAPP sans y mettre d’argent me donne des droits de participation ?', a: `<p>Oui. Vos droits de participation commencent l’année où vous ouvrez votre premier CELIAPP, que vous y déposiez de l’argent ou non. Les droits inutilisés sont reportés, jusqu’à ${x.carry} : l’année suivante, vous pourriez donc cotiser jusqu’à ${x.twoYears}.</p>` },
    { q: 'Que se passe-t-il si je rate la date limite du CELIAPP ?', a: `<p>Rien n’est perdu pour de bon. Les droits que vous n’avez pas utilisés sont reportés à l’année suivante, jusqu’à ${x.carry}. Ce qui dépasse ce montant n’est pas reporté, mais le plafond à vie de ${x.lifetime} reste le même : il faut seulement plus de temps pour l’atteindre.</p>` },
    { q: 'Dois-je demander la déduction pour le CELIAPP l’année où je cotise ?', a: '<p>Non. Vous pouvez reporter la déduction et la demander dans n’importe quelle année suivante. C’est utile si votre revenu est faible maintenant et que vous prévoyez qu’il sera plus élevé plus tard, parce que la même déduction fait économiser plus d’impôt à un taux plus élevé.</p>' },
    { q: `Puis-je cotiser plus de ${x.annual} à mon CELIAPP en une année ?`, a: `<p>Seulement avec des droits reportés : au plus ${x.twoYears} en une année (${x.annual} pour l’année, plus jusqu’à ${x.carry} de droits reportés). Ce que vous versez au-delà de vos droits est imposé à ${x.penalty} par mois sur l’excédent le plus élevé du mois, jusqu’à ce que vous le retiriez ou que les nouveaux droits du ${x.jan1} l’absorbent (ce qui vous laisse moins de droits cette année-là).</p>` },
  ],
  body: {
    get what() { return `${FHSA} Ce compte est réservé aux acheteurs d’une première habitation. Le montant que vous pouvez y verser s’appelle vos droits de participation : c’est le terme de l’ARC (Agence du revenu du Canada).`; },
    deadlineH: (x) => `La date limite est le ${x.dueDay}, sans délai de grâce`,
    calendar: (x) => `Un CELIAPP suit l’année civile. Une cotisation faite le ${x.dueDay} compte pour cette année-là, et une cotisation faite le ${x.jan1}, pour l’année suivante. C’est la principale différence avec ${RRSP_GLOSS}, où les cotisations faites dans les 60 premiers jours de la nouvelle année peuvent encore être déduites dans la déclaration de l’année précédente.`,
    lands: 'Ce qui compte, c’est le moment où l’argent arrive dans votre CELIAPP, pas celui où vous produisez votre déclaration de revenus. Un virement bancaire peut prendre quelques jours ouvrables : de l’argent envoyé le dernier jour risque d’arriver trop tard. Un virement envoyé environ une semaine avant la fin de décembre a généralement le temps d’arriver.',
    openH: 'C’est l’ouverture du compte qui fait commencer vos droits',
    open: (x) => `Vos droits de participation au CELIAPP commencent l’année où vous ouvrez votre premier CELIAPP. Ils ne s’accumulent pas à partir de 18 ans, contrairement aux droits de cotisation à ${TFSA_GLOSS}. Un premier CELIAPP ouvert au plus tard le ${x.dueDay} d’une année vous donne donc les droits de cette année-là, même s’il est encore vide.`,
    who: (x) => `Vous pouvez en ouvrir un si vous résidez au Canada, si vous avez au moins 18 ans (19 ans dans les provinces et territoires où c’est l’âge de la majorité) et au plus 71 ans au ${x.dueDay} de l’année où vous l’ouvrez, et si vous n’avez pas habité, cette année ou au cours des quatre années précédentes, dans une habitation dont vous ou votre époux ou conjoint de fait étiez propriétaire. L’ouverture de votre premier CELIAPP fait aussi commencer le délai de 15 ans pendant lequel vos CELIAPP peuvent rester ouverts ; en ouvrir un deuxième ne le fait pas recommencer.`,
    nextStep: { title: 'Pas encore de CELIAPP ?', button: 'Ouvrir un CELIAPP chez Wealthsimple', text: 'Le CELIAPP est réservé aux acheteurs d’une première habitation. Si vous y êtes admissible, vos droits de participation commencent l’année où votre premier CELIAPP est ouvert, même s’il reste vide.' },
    howMuchH: 'Combien vous pouvez cotiser',
    table: {
      label: 'Plafonds du CELIAPP',
      limit: 'Plafond',
      amount: 'Montant',
      year: 'Chaque année',
      carry: 'Droits inutilisés que vous pouvez reporter à l’année suivante',
      upTo: (amount) => `Jusqu’à ${amount}`,
      single: 'Maximum en une seule année',
      lifetime: 'À vie',
    },
    over: (x) => `Cotiser plus que vos droits coûte ${x.penalty} de l’excédent pour chaque mois où il reste dans le compte. Si vous avez déjà transféré de l’argent d’un REER à votre CELIAPP, ce transfert a aussi utilisé des droits.`,
    missH: 'Si vous la ratez',
    miss: (x) => `Les droits que vous n’avez pas utilisés sont reportés à l’année suivante, mais seulement jusqu’à ${x.carry}. Si vous sautez deux années de suite, seulement ${x.carry} des ${x.twoYears} inutilisés sont reportés. Votre plafond à vie de ${x.lifetime} ne diminue pas pour autant : il faut seulement plus de temps pour l’atteindre.`,
    laterH: 'Rien ne vous oblige à utiliser la déduction cette année',
    later: 'Une cotisation réduit votre revenu imposable (le revenu sur lequel votre impôt est calculé) : c’est pour ça qu’elle vous fait économiser de l’impôt. Cette réduction s’appelle une déduction, et vous choisissez l’année où vous la demandez. Si vous êtes aux études ou si votre revenu est faible cette année, vous pouvez cotiser maintenant et garder la déduction pour une année où vous gagnerez plus, parce que la même déduction fait économiser plus à un taux d’imposition plus élevé.',
    savesH: 'Ce que ça vous fait économiser',
    saves: {
      before: (x) => `En Ontario, une cotisation de ${x.annual} réduit l’impôt sur le revenu de ${x.Y} d’environ ${x.save60} pour un salaire de ${x.salary60}, et d’environ ${x.save90} pour un salaire de ${x.salary90}.`,
      after: (x) => `En Ontario, une cotisation de ${x.annual} réduit votre impôt sur le revenu d’environ ${x.save60} pour un salaire de ${x.salary60} et de ${x.save90} pour un salaire de ${x.salary90}, aux taux de ${x.Y}.`,
    },
    savesRest: (x) => `C’est une estimation de l’impôt économisé, pas votre remboursement : le remboursement dépend aussi de l’impôt retenu sur votre paie. Le <a href="${x.L('/fhsa-calculator/')}">calculateur de CELIAPP</a> fait le calcul pour votre province et votre revenu.`,
    afterH: 'Après la date limite',
    after: (x) => `Quand vous produisez votre déclaration de revenus, vous pouvez y demander la déduction ou la garder pour une année suivante. Pour l’année où vous ouvrez votre premier CELIAPP, l’annexe 15 (le formulaire du CELIAPP) doit être jointe à votre déclaration, même si vous n’avez rien versé dans le compte. Pour le REER, dont la date limite pour ${x.Y} est le ${x.rrspDue}, voyez <a href="${x.L('/blog/rrsp-deadline/')}">la date limite du REER</a> et <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">les plafonds par année</a>. Le guide <a href="${x.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP</a> compare les deux comptes, et le <a href="${x.L('/#plan')}">plan de la page d’accueil</a> estime quel compte passe en premier à partir d’une phrase sur vous.`,
  },
};
