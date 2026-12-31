// Version française de ./rrsp-deadline.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC : « maximum
// déductible au titre des REER », « revenu gagné », « facteur d’équivalence », « annexe 7 », « droits
// de cotisation ». Les dates arrivent déjà écrites (« 1er mars 2027 ») ; le jour de la semaine précède la date.
//   : espace insécable avant « : ; ? ! % $ » et à l’intérieur des guillemets.
import type { Copy } from './rrsp-deadline.en';
import { RRSP_IS, FHSA_GLOSS, TFSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  title: (x) => `Date limite REER ${x.next} : ${x.short} (impôt ${x.Y})`,
  description: (x) => `Date limite REER pour l’impôt de ${x.Y} : le ${x.weekday} ${x.due}${x.moved ? `, et non le ${x.prevDueDay}` : ''}. Ce qui compte, quoi faire si vous la ratez et ce que vous économisez.`,
  h1: (x) => `Date limite REER ${x.next} : ce qui compte d’ici le ${x.short}`,
  eyebrow: 'Date limite du REER',
  callout: (x) => ({ title: 'Combien votre cotisation vous fera-t-elle économiser ?', body: `Votre revenu, votre province, votre économie pour ${x.Y}.`, label: 'Ouvrir le calculateur de REER' }),
  chip: {
    due: (x) => `Cotisations ${x.Y} : au plus tard le ${x.short}`,
    after: (x) => `Les cotisations faites maintenant comptent pour ${x.next}`,
  },
  shortAnswer: {
    label: 'En bref.',
    before: (x) => `Pour compter pour l’année d’imposition ${x.Y}, l’argent doit être dans votre REER au plus tard le ${x.weekday} ${x.due}. La déclaration se produit plus tard.`,
    after: (x) => `La date limite pour l’année d’imposition ${x.Y} était le ${x.due}. Les cotisations faites maintenant comptent pour ${x.next} ou une année suivante.`,
    later: 'Une cotisation REER compte pour l’année où elle est faite, ou pour l’année précédente si elle est faite dans les 60 premiers jours.',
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
    selfEmployed: (x) => `Déclaration à produire si vous ou votre conjoint êtes travailleur autonome. Le solde dû reste payable le ${x.filing}.`,
    allDatesLink: 'Toutes les dates de production',
  },
  faq: (x) => [
    x.moved
      ? { q: `La date limite REER est-elle le ${x.dueDay} ou le ${x.prevDueDay} ${x.next} ?`, a: `<p>C’est le ${x.weekday} ${x.due}. Le ${x.prevDueDay} était la date de l’an dernier : la date limite de ${x.prev} avait été reportée au ${x.prevDueWeekday} ${x.prevDue}, parce que le ${x.prevDay60} tombait un ${x.prevDay60Weekday}.</p>` }
      : { q: `Quelle est la date limite REER pour l’année d’imposition ${x.Y} ?`, a: `<p>C’est le ${x.weekday} ${x.due}, le 60e jour de ${x.next}.</p>` },
    { q: `Puis-je cotiser après le ${x.dueDay} et quand même déduire la cotisation dans ma déclaration de ${x.Y} ?`, a: `<p>Non. Les cotisations faites à partir du ${x.dayAfterDue} se déduisent dans votre déclaration de ${x.next} ou d’une année suivante.</p>` },
    { q: 'Dois-je produire ma déclaration de revenus avant la date limite REER ?', a: `<p>Non. Votre déclaration de ${x.Y} doit être produite au plus tard le ${x.filing}. Si vous ou votre époux ou conjoint de fait êtes travailleur autonome, c’est le ${x.selfEmployed}, mais tout solde à payer reste dû le ${x.filing}. <a href="${x.L('/blog/tax-filing-deadline/')}">Toutes les dates de production</a>.</p>` },
    { q: 'Que se passe-t-il si je rate la date limite REER ?', a: `<p>Rien n’est perdu. Les droits de cotisation que vous n’avez pas utilisés (ce que vous pouviez encore déduire) sont reportés sans limite de temps. Une cotisation faite après le ${x.due} compte pour ${x.next} ou une année suivante : l’économie d’impôt arrive donc plus tard.</p>` },
    { q: 'Quand vais-je recevoir le remboursement lié à une cotisation REER ?', a: '<p>En général dans un délai d’environ deux semaines après une déclaration produite en ligne d’ici la date limite, avec le dépôt direct, une fois que l’ARC l’a traitée.</p><p>Le REER réduit l’impôt que vous devez. Que cela se traduise ou non par un remboursement dépend de l’impôt déjà retenu sur votre paie.</p>' },
    { q: `Quelle est la date limite REER pour l’année d’imposition ${x.next} ?`, a: `<p>C’est 60 jours après le ${x.dec31Next}, donc au début de ${x.afterNext}. Nous ajouterons la date exacte dès que l’ARC l’aura publiée.</p>` },
  ],
  body: {
    what: RRSP_IS,
    deadlineH: (x) => `Date limite pour l’année d’imposition ${x.Y} : le ${x.weekday} ${x.due}`,
    sixtieth: (x) => [
      ['Ce que c’est', `Le 60e jour de ${x.next}.`],
      [`Versé du ${x.windowStart} au ${x.due}`, `Peut être déduit dans votre déclaration de revenus de ${x.Y}, jusqu’à votre maximum déductible.`],
      ['Versé avant', `Comptait pour ${x.prev} ou une année antérieure. Jamais déduit ? Vous pouvez encore le déduire pour ${x.Y} ou une année suivante.`],
    ],
    age71H: 'Vous atteignez 71 ans ?',
    whichH: 'Pour quelle année d’imposition votre cotisation compte-t-elle ?',
    which: (x) => [
      [`Du ${x.jan1} au ${x.dueDay} ${x.next}`, `Votre déclaration de ${x.Y} ou d’une année suivante, à votre choix.`],
      ['Après', `${x.next} ou plus tard.`],
      ['Vous pouvez attendre pour déduire', 'Si vous prévoyez gagner plus l’an prochain, la partie gardée pour ce moment-là fera économiser plus d’impôt.'],
      ['Annexe 7', `Inscrivez chaque cotisation faite du ${x.windowStart} au ${x.due} sur ce formulaire des REER de votre déclaration de ${x.Y}, y compris la partie que vous ne déduisez pas encore. Sinon, l’ARC (Agence du revenu du Canada) pourrait la refuser plus tard.`],
      ['Les reçus', 'L’institution qui détient votre REER en envoie un pour chaque cotisation. Conservez-les avec vos documents fiscaux.'],
      ['Au Québec', 'Les mêmes cotisations comptent dans la déclaration provinciale : la ligne 214 correspond à la ligne 20800 de la fédérale.'],
    ],
    howMuchH: 'Combien vous pouvez verser et déduire',
    limit: (x) => [
      ['Où voir le vôtre', `Sur votre dernier avis de cotisation (le résumé que l’ARC envoie après votre déclaration), dans <a href="${x.cra}">Mon dossier</a>, le dossier en ligne de l’ARC, ou sur le formulaire T1028, si l’ARC vous en a envoyé un.`],
      ['Ses noms', '« Maximum déductible au titre des REER » à l’ARC. On dit souvent « droits de cotisation ».'],
      [`Pour ${x.Y}`, `${x.rate} de votre revenu gagné de ${x.prev} (surtout le salaire et le revenu de travail autonome, pas les revenus de placement), jusqu’à ${x.rrspDollar}.`],
      ['À ajouter', 'Les droits inutilisés des années précédentes.'],
      ['À soustraire', 'Tout facteur d’équivalence (la valeur accumulée cette année-là dans un régime de retraite d’employeur).'],
      ['Jamais produit de déclaration ?', `Votre maximum s’affiche à ${x.zero}. Produire une déclaration, même en retard et avec peu de revenu, permet à l’ARC d’inscrire les revenus qui vous donnent des droits.`],
      [`Jusqu’à ${x.buffer} de trop`, `Aucune pénalité, mais seulement si vous avez eu 18 ans au cours d’une année antérieure. Vous ne pouvez pas déduire ces ${x.buffer} tant que de nouveaux droits ne les couvrent pas.`],
      ['Au-delà', `L’excédent est imposé à ${x.penalty} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits le couvrent. Si vous devez cet impôt, remplissez le formulaire T1-OVP et payez au plus tard le ${x.overDue}.`],
    ],
    limitLink: (x) => `<a href="${x.L('/rrsp-calculator/#room')}">Estimez votre propre maximum</a>`,
    savesH: (x) => `Ce qu’une cotisation faite avant le ${x.short} vous fait économiser`,
    savesIntro: (x) => `Ontario, une cotisation de ${x.deposit} pour ${x.Y}, un salaire seulement :`,
    savesRow: (salary) => `Salaire de ${salary}`,
    savesAbout: (saved) => `environ ${saved} d’impôt économisé`,
    saves: 'C’est une estimation de l’impôt économisé, pas votre remboursement : le remboursement dépend aussi de l’impôt retenu sur votre paie.',
    work: (x) => `<a href="${x.L('/blog/rrsp-tax-refund/')}">Combien d’impôt vous récupérez, selon le revenu et la province</a>`,
    onTimeH: 'Faire arriver votre argent à temps',
    open: [
      ['Ce qui compte', 'L’argent dans votre REER au plus tard à la date limite, pas seulement en route.'],
      ['Un virement bancaire', 'Peut prendre quelques jours ouvrables. Envoyé une semaine d’avance, il a généralement le temps d’arriver.'],
      ['Le dernier jour', 'Chaque institution fixe sa propre heure limite.'],
      ['Pas encore de REER ?', 'Il doit être ouvert avant qu’on puisse y verser de l’argent. L’ouverture peut prendre un jour ou deux.'],
      ['Pas encore investi ?', 'L’argent gardé en espèces dans un REER compte comme une cotisation, et la déduction est la même.'],
    ],
    nextStep: { title: 'Pas encore de REER ?', button: 'Ouvrir un REER chez Wealthsimple', text: 'Le compte doit être ouvert pour qu’une cotisation puisse compter.' },
    datesH: (x) => `Autres dates pour l’année d’imposition ${x.Y}`,
    datesLabel: (x) => `Dates pour l’année d’imposition ${x.Y}`,
    dateCol: 'Date',
    whatCol: 'Ce qui se passe',
    rightH: 'Le REER comparé au CELI et au CELIAPP',
    right: (x) => [
      ['REER, revenu faible cette année', 'Une cotisation risque de vous faire économiser peu d’impôt pour l’instant. Les droits inutilisés restent disponibles pour une année suivante.'],
      ['CELI', `Pas de déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada. <a href="${x.L('/tfsa-calculator/')}">Calculateur de droits CELI</a>`],
      ['CELIAPP, pour l’acheteur d’une première habitation', 'Le même genre de déduction que le REER. L’argent peut en être retiré sans impôt pour cette habitation si le retrait est admissible.'],
    ],
    more: (x) => [
      { href: x.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP' },
      { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds du REER, du CELI et du CELIAPP' },
      { href: x.L('/#plan'), label: 'Quel compte passe en premier' },
    ],
  },
};
