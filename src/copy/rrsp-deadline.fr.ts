// Version française de ./rrsp-deadline.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC : « maximum
// déductible au titre des REER », « revenu gagné », « facteur d’équivalence », « annexe 7 », « droits
// de cotisation ». Les dates arrivent déjà écrites (« 1er mars 2027 ») ; le jour de la semaine précède la date.
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './rrsp-deadline.en';
import { RRSP, FHSA_GLOSS, TFSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  title: (x) => `Date limite REER ${x.next} : ${x.short} (impôt ${x.Y})`,
  description: (x) => `Date limite REER pour l’impôt de ${x.Y} : le ${x.weekday} ${x.due}${x.moved ? `, et non le ${x.prevDueDay}` : ''}. Ce qui compte, quoi faire si vous la ratez et ce que vous économisez.`,
  h1: (x) => `Date limite REER ${x.next} : ce qui compte d’ici le ${x.short}`,
  eyebrow: 'Date limite du REER',
  callout: (x) => ({ title: 'Combien votre cotisation vous fera-t-elle économiser ?', body: `Entrez votre revenu et votre province pour voir ce qu’une cotisation REER retranche de votre impôt de ${x.Y}, et combien vous pouvez verser et déduire.`, label: 'Ouvrir le calculateur de REER' }),
  chip: {
    due: (x) => `Cotisations ${x.Y} : au plus tard le ${x.short}`,
    after: (x) => `Les cotisations faites maintenant comptent pour ${x.next}`,
  },
  shortAnswer: {
    label: 'En bref.',
    before: (x) => `La date limite REER pour l’année d’imposition ${x.Y} est le ${x.weekday} ${x.due}. Pour être déduite dans votre déclaration de revenus de ${x.Y}, une cotisation doit être dans votre REER au plus tard ce jour-là. Les cotisations faites depuis le ${x.windowStart} comptent, jusqu’à votre maximum déductible. Vous n’avez pas à produire votre déclaration d’ici là : elle doit être produite au plus tard le ${x.filing}.`,
    after: (x) => `La date limite REER pour l’année d’imposition ${x.Y} était le ${x.due}. Les cotisations faites maintenant comptent pour ${x.next}, ou pour une année suivante si vous le choisissez, et les droits que vous n’avez pas utilisés sont reportés sans limite de temps.`,
    later: 'Une cotisation REER compte pour l’année où elle est faite, ou pour l’année précédente si elle est faite dans les 60 premiers jours de la nouvelle année. Les droits que vous n’utilisez pas sont reportés sans limite de temps.',
  },
  onTime: (x) => `L’argent doit être dans votre REER au plus tard le ${x.due}, pas seulement en route. Un virement de votre banque peut prendre quelques jours ouvrables, et chaque institution fixe sa propre heure limite le dernier jour. Un virement envoyé une semaine d’avance a généralement le temps d’arriver.`,
  missed: {
    before: (x) => `Rien n’est perdu. Une cotisation faite après le ${x.due} compte pour ${x.next} ou une année suivante, et les droits de cotisation REER que vous n’utilisez pas sont reportés sans limite de temps. La seule différence : l’économie d’impôt arrive un an plus tard.`,
    after: (x) => `Rien n’est perdu. Une cotisation faite maintenant compte pour ${x.next} ou une année suivante, et les droits de cotisation REER que vous n’avez pas utilisés sont reportés sans limite de temps. La seule différence : l’économie d’impôt arrive un an plus tard.`,
    later: 'Rien n’est perdu. Une cotisation faite après la date limite compte pour l’année d’imposition suivante ou une année ultérieure, et les droits de cotisation REER que vous n’utilisez pas sont reportés sans limite de temps.',
  },
  age71: {
    before: (x) => `Si vous atteignez 71 ans en ${x.Y}, le dernier jour pour cotiser à votre propre REER est le ${x.dec31Y}. Les 60 jours de plus ne s’appliquent pas.`,
    after: (x) => `Si vous avez atteint 71 ans en ${x.Y}, le dernier jour pour cotiser à votre propre REER était le ${x.dec31Y}. Les 60 jours de plus ne s’appliquent pas.`,
    later: (x) => `Si vous atteignez 71 ans, le dernier jour pour cotiser à votre propre REER est le ${x.dec31} de cette année-là. Les 60 jours de plus ne s’appliquent pas.`,
  },
  dates: {
    fhsa: (x) => `Dernier jour pour les cotisations qui comptent pour ${x.Y} dans ${FHSA_GLOSS}.`,
    fhsaLink: 'La date limite du CELIAPP',
    tfsa: (x) => `Nouveaux droits de cotisation pour ${x.next} dans ${TFSA_GLOSS} : ${x.tfsaNext}.`,
    tfsaLink: 'Tous les plafonds',
    rrsp: (x) => `Dernier jour pour les cotisations REER qui comptent pour ${x.Y}.`,
    filing: (x) => `Date limite pour produire votre déclaration de revenus de ${x.Y} et pour payer tout solde dû (l’impôt qu’il vous reste à payer).`,
    filingLink: 'Estimez votre remboursement complet',
    selfEmployed: (x) => `Date limite de production si vous ou votre époux ou conjoint de fait êtes travailleur autonome. Tout solde dû doit quand même être payé au plus tard le ${x.filing}.`,
    allDatesLink: 'Toutes les dates de production',
  },
  faq: (x) => [
    x.moved
      ? { q: `La date limite REER est-elle le ${x.dueDay} ou le ${x.prevDueDay} ${x.next} ?`, a: `<p>C’est le ${x.weekday} ${x.due}. Le ${x.prevDueDay} était la date de l’an dernier : la date limite de ${x.prev} avait été reportée au ${x.prevDueWeekday} ${x.prevDue}, parce que le ${x.prevDay60} tombait un ${x.prevDay60Weekday}.</p>` }
      : { q: `Quelle est la date limite REER pour l’année d’imposition ${x.Y} ?`, a: `<p>C’est le ${x.weekday} ${x.due}, le 60e jour de ${x.next}.</p>` },
    { q: `Puis-je cotiser après le ${x.dueDay} et quand même déduire la cotisation dans ma déclaration de ${x.Y} ?`, a: `<p>Non. Les cotisations faites à partir du ${x.dayAfterDue} se déduisent dans votre déclaration de ${x.next} ou d’une année suivante.</p>` },
    { q: 'Dois-je produire ma déclaration de revenus avant la date limite REER ?', a: `<p>Non. Votre déclaration de ${x.Y} doit être produite au plus tard le ${x.filing} (le ${x.selfEmployed} si vous ou votre époux ou conjoint de fait êtes travailleur autonome, mais tout solde à payer reste dû le ${x.filing}). <a href="${x.L('/blog/tax-filing-deadline/')}">Toutes les dates de production</a>.</p>` },
    { q: 'Que se passe-t-il si je rate la date limite REER ?', a: `<p>Rien n’est perdu. Les droits de cotisation que vous n’avez pas utilisés (ce que vous pouviez encore déduire) sont reportés sans limite de temps, et la cotisation compte pour ${x.next} ou une année suivante.</p>` },
    { q: 'Quand vais-je recevoir le remboursement lié à une cotisation REER ?', a: '<p>Après avoir produit votre déclaration, une fois que l’ARC l’a traitée et vous a envoyé votre avis de cotisation : en général dans un délai d’environ deux semaines après une déclaration produite en ligne d’ici la date limite, avec le dépôt direct. Le REER réduit l’impôt que vous devez. Que cela se traduise ou non par un remboursement dépend de l’impôt déjà retenu sur votre paie.</p>' },
    { q: `Quelle est la date limite REER pour l’année d’imposition ${x.next} ?`, a: `<p>C’est 60 jours après le ${x.dec31Next}, donc au début de ${x.afterNext}. Nous ajouterons la date exacte dès que l’ARC l’aura publiée.</p>` },
  ],
  body: {
    get what() { return `${RRSP} Le montant retranché de votre revenu s’appelle une déduction. Le maximum que vous pouvez déduire pour une année est votre maximum déductible au titre des REER, souvent appelé vos droits de cotisation, ou simplement vos droits.`; },
    deadlineH: (x) => `Date limite pour l’année d’imposition ${x.Y} : le ${x.weekday} ${x.due}`,
    sixtieth: (x) => `La date limite REER est le 60e jour de la nouvelle année. En ${x.next}, le 60e jour tombe le ${x.weekday} ${x.dueDay}. Tout ce que vous versez dans votre REER du ${x.windowStart} au ${x.due} peut être déduit dans votre déclaration de revenus de ${x.Y}, jusqu’à votre maximum déductible. L’argent versé avant le ${x.windowStart} comptait pour ${x.prev} ou une année antérieure ; si vous ne l’avez jamais déduit, vous pouvez encore le déduire pour ${x.Y} ou une année suivante.`,
    moved: (x) => `Pourquoi certains sites indiquent-ils le ${x.prevDueDay} ? L’an dernier, le 60e jour, le ${x.prevDay60}, tombait un ${x.prevDay60Weekday} : la date limite avait donc été reportée au ${x.prevDueWeekday} ${x.prevDue}. Certains sites ont repris cette date telle quelle.`,
    whichH: 'Pour quelle année d’imposition votre cotisation compte-t-elle ?',
    which: (x) => `Une cotisation faite dans les 60 premiers jours de ${x.next} (du ${x.jan1} au ${x.dueDay}) peut être déduite dans votre déclaration de ${x.Y} ou d’une année suivante : c’est vous qui choisissez. Une cotisation faite après cette date compte pour ${x.next} ou plus tard.`,
    schedule7: (x) => `Rien ne vous oblige à tout déduire maintenant. Si vous prévoyez gagner plus l’an prochain, vous pouvez garder une partie de la déduction pour ce moment-là, où elle vous fera économiser plus d’impôt. Dans tous les cas, chaque cotisation faite du ${x.windowStart} au ${x.due} doit être inscrite dans votre déclaration de ${x.Y}, à l’<strong>annexe 7</strong> (son formulaire pour les REER), y compris la partie que vous ne déduisez pas encore. Sinon, l’ARC (Agence du revenu du Canada) pourrait la refuser plus tard. L’institution qui détient votre REER vous envoie un reçu pour chaque cotisation ; conservez-les avec vos documents fiscaux.`,
    quebec: 'Au Québec, les mêmes cotisations comptent dans votre déclaration de revenus provinciale : la déduction de la ligne 214 est celle de la ligne 20800 de votre déclaration fédérale.',
    howMuchH: 'Combien vous pouvez verser et déduire',
    limit: (x) => `L’ARC l’appelle votre maximum déductible au titre des REER. Il figure sur votre dernier avis de cotisation (le résumé que l’ARC envoie après votre déclaration), dans <a href="${x.cra}">Mon dossier</a>, le dossier en ligne de l’ARC, ou sur le formulaire T1028, si l’ARC vous en a envoyé un. Pour ${x.Y}, il correspond à ${x.rate} de votre revenu gagné de ${x.prev} (surtout le salaire et le revenu de travail autonome ; les revenus de placement ne comptent pas), jusqu’à ${x.rrspDollar}. Tout facteur d’équivalence (la valeur de ce que vous avez accumulé cette année-là dans un régime de retraite de votre employeur) en est soustrait, et les droits que vous n’avez pas utilisés depuis que vous produisez des déclarations s’y ajoutent. Voyez <a href="${x.L('/blog/rrsp-tfsa-fhsa-limits/')}">le plafond REER de cette année</a>, ou <a href="${x.L('/rrsp-calculator/#room')}">estimez votre propre maximum</a> à partir du revenu de l’an dernier.`,
    neverFiled: (x) => `Si vous n’avez jamais produit de déclaration de revenus, l’ARC n’a aucune trace de vos revenus et votre maximum s’affiche à ${x.zero}. Produire une déclaration, même en retard et même pour une année où vous avez peu gagné, c’est ce qui permet à l’ARC d’inscrire les revenus qui vous donnent des droits de cotisation.`,
    over: (x) => `Un dépassement de ${x.buffer} ou moins n’entraîne aucune pénalité, mais seulement si vous avez eu 18 ans au cours d’une année antérieure. Vous ne pouvez pas déduire ces ${x.buffer} tant que de nouveaux droits ne les couvrent pas. Au-delà, l’excédent est imposé à ${x.penalty} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits le couvrent. Si vous devez cet impôt, remplissez le formulaire T1-OVP et payez au plus tard le ${x.overDue}.`,
    savesH: (x) => `Ce qu’une cotisation faite avant le ${x.short} vous fait économiser`,
    saves: (x) => `Une cotisation réduit votre revenu imposable (le revenu sur lequel votre impôt est calculé) : elle vous fait donc économiser l’impôt que vous auriez payé sur ces dollars. En Ontario, une cotisation de ${x.deposit} pour ${x.Y} fait économiser environ <strong>${x.save60}</strong> d’impôt sur un salaire de ${x.salary60}, et environ <strong>${x.save90}</strong> sur un salaire de ${x.salary90}. C’est une estimation de l’impôt économisé, pas votre remboursement : le remboursement dépend aussi de l’impôt retenu sur votre paie.`,
    work: (x) => `<a href="${x.L('/rrsp-calculator/')}">Calculez ce que votre cotisation vous fait économiser</a> selon votre province et votre revenu, ou voyez <a href="${x.L('/blog/rrsp-tax-refund/')}">combien d’impôt vous récupérez, selon le revenu et la province</a>.`,
    onTimeH: 'Faire arriver votre argent à temps',
    open: 'Un REER doit être ouvert avant qu’on puisse y verser de l’argent, et l’ouverture peut prendre un jour ou deux. Il n’est pas nécessaire de choisir des placements avant la date limite : l’argent gardé en espèces dans un REER compte comme une cotisation et peut être investi plus tard. La déduction est la même dans les deux cas.',
    nextStep: { title: 'Pas encore de REER ?', button: 'Ouvrir un REER chez Wealthsimple', text: 'Le compte doit être ouvert pour qu’une cotisation puisse compter. Dans un REER autogéré (où vous choisissez vous-même les placements), l’argent peut rester en espèces jusqu’à ce que vous l’investissiez : la déduction est la même dans les deux cas.' },
    missH: 'Si vous ratez la date limite',
    datesH: (x) => `Autres dates pour l’année d’imposition ${x.Y}`,
    datesLabel: (x) => `Dates pour l’année d’imposition ${x.Y}`,
    dateCol: 'Date',
    whatCol: 'Ce qui se passe',
    rightH: 'Le REER comparé au CELI et au CELIAPP',
    right: (x) => `Si votre revenu est faible cette année, une cotisation REER risque de vous faire économiser peu d’impôt pour l’instant. Le CELI ne donne pas de déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada. Les droits de cotisation REER que vous n’utilisez pas restent disponibles pour une année suivante. <a href="${x.L('/tfsa-calculator/')}">Le calculateur de droits CELI</a> additionne ce que vous pouvez verser dans un CELI. Pour l’acheteur d’une première habitation, le CELIAPP donne le même genre de déduction que le REER, et l’argent peut en être retiré sans impôt pour cette habitation si le retrait est admissible. <a href="${x.L('/#plan')}">Le plan de la page d’accueil</a> estime quel compte passe en premier à partir d’une phrase sur vous, et le guide <a href="${x.L('/blog/rrsp-vs-fhsa/')}">REER ou CELIAPP</a> compare ces deux comptes.`,
    examples: (x) => `Exemples : une personne qui n’a qu’un revenu d’emploi, règles de ${x.Y}, calculés avec le même moteur que nos calculateurs.`,
  },
};
