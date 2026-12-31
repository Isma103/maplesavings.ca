// Version française de ./tax-filing-deadline.en.ts (voir docs/FRENCH.md). Vocabulaire de l’ARC et de Revenu Québec :
// « date limite de production », « solde dû », « acomptes provisionnels », « pénalité pour production tardive »,
// « IMPÔTNET », « époux ou conjoint de fait ». Les dates arrivent déjà écrites (« 30 avril 2027 ») ; le jour de la
// semaine précède la date. Espace insécable avant « : ; ? ! % $ ».
import type { Copy, Past } from './tax-filing-deadline.en';
import { RRSP_GLOSS, FHSA_GLOSS } from './accounts.fr';

/** « a, b, c et d » */
const liste = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);

export const fr: Copy = {
  days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  title: (x) => `Date limite impôt ${x.next} : ${x.filingDay} ou ${x.selfEmployedDay}`,
  description: (x) => `Déclaration de ${x.Y} : le ${x.filing}, ou le ${x.selfEmployed} si vous ou votre conjoint avez exploité une entreprise. Toutes les dates et le coût d’un retard.`,
  h1: (x) => `Date limite d’impôt ${x.next} : toutes les dates de votre déclaration de ${x.Y}`,
  eyebrow: 'Date limite d’impôt',
  callout: (x) => ({ title: 'Remboursement ou solde à payer ?', body: `Votre revenu, l’impôt retenu sur votre paie, votre résultat pour ${x.Y}.`, label: 'Ouvrir le calculateur de retour d’impôt' }),
  chip: {
    due: (x) => `Déclarations de ${x.Y} : date limite le ${x.filingDay}`,
    selfEmployed: (x) => `Travailleurs autonomes : le ${x.selfEmployedDay}`,
  },
  shortAnswer: {
    label: 'En bref.',
    text: (x, p: Past) => `Votre déclaration de ${x.Y} et tout solde dû : ${p.filing ? 'c’était' : 'd’ici'} le ${x.filing}. Travailleur autonome : ${p.selfEmployed ? `c’était le ${x.selfEmployed} ; l’impôt était dû` : `produire d’ici le ${x.selfEmployed}${p.filing ? ' ; l’impôt était dû' : ', mais payer d’ici'}`} le ${x.filingDay}.`,
    later: (x) => `Une déclaration de revenus et tout solde dû : d’ici le ${x.filingDay} de l’année suivante. Travailleur autonome : produire d’ici le ${x.selfEmployedDay}, mais payer d’ici le ${x.filingDay}.`,
  },
  body: {
    datesH: (x) => `Toutes les dates de votre déclaration de ${x.Y}`,
    caption: (x) => `Dates limites fiscales de l’année d’imposition ${x.Y}`,
    dateCol: 'Date',
    whatCol: 'Échéance',
    what: (x) => ({
      lastInstalment: `Dernier acompte provisionnel de ${x.Y} (de l’impôt que certaines personnes paient d’avance, pendant l’année), si l’ARC (Agence du revenu du Canada) vous a demandé d’en verser.`,
      fhsa: `Dernier jour pour les cotisations qui comptent pour ${x.Y} dans ${FHSA_GLOSS}.`,
      t4: `Feuillets T4 des employeurs et T4A des payeurs : le dernier jour de février${x.t4Moved ? `, reporté au jour ouvrable suivant parce que le ${x.t4Last} est un ${x.t4Weekday}` : ''}.`,
      rrsp: `Dernier jour pour les cotisations qui comptent pour ${x.Y} dans ${RRSP_GLOSS}.`,
      instalment1: `Premier acompte provisionnel de ${x.next}.`,
      filing: `Votre déclaration de ${x.Y} (fédérale, et la TP-1 du Québec) et tout solde dû, travailleur autonome ou non. Les intérêts commencent le lendemain.`,
      selfEmployed: `La déclaration, si vous ou votre conjoint avez exploité une entreprise en ${x.Y}. L’impôt, lui, est dû le ${x.filingDay}. Aussi le deuxième acompte provisionnel de ${x.next}.`,
      instalment3: `Troisième acompte provisionnel de ${x.next}.`,
      instalment4: `Quatrième acompte provisionnel de ${x.next}.`,
    }),
    links: { fhsa: 'La date limite du CELIAPP', rrsp: 'La date limite du REER', filing: 'Estimez votre retour d’impôt ou votre solde' },

    businessH: (x) => `Travailleurs autonomes : le ${x.selfEmployedDay} pour produire, le ${x.filingDay} pour payer`,
    business: (x) => [
      ['Qui', `Vous, ou votre époux ou conjoint de fait, avez exploité une entreprise en ${x.Y}. La déclaration doit alors être produite au plus tard le ${x.selfEmployed} plutôt que le ${x.filing}.`],
      ['L’impôt', `Reste dû le ${x.filing}. L’ARC calcule des intérêts sur le montant impayé à partir du ${x.interestFrom}.`],
      ['Ce qui compte', 'Une entreprise que vous avez exploitée vous-même, seul ou en société de personnes. L’entreprise d’une société par actions ne compte pas, même si vous en êtes propriétaire.'],
      ['Une exception', `Une entreprise dont les dépenses sont principalement des investissements dans des abris fiscaux garde le ${x.filingDay} (article 150 de la Loi de l’impôt sur le revenu).`],
    ],
    businessTool: (x) => `<a href="${x.L('/tax-refund/')}">Le calculateur de retour d’impôt</a> tient compte des cotisations au RRQ ou au RPC (les régimes de pension publics) dues sur un revenu de travail autonome.`,

    quebecH: 'Au Québec : deux déclarations, les mêmes dates',
    quebec: (x) => [
      ['Deux déclarations', 'La fédérale auprès de l’ARC, et la TP-1 auprès de Revenu Québec.'],
      ['Produire la TP-1', `Aussi le ${x.filingDay}, ou le ${x.selfEmployedDay} si vous ou votre conjoint avez exploité une entreprise ou gagné des revenus comme responsable d’une ressource de type familial ou d’une ressource intermédiaire.`],
      ['Payer', `Au plus tard le ${x.filingDay}, pour tout le monde.`],
      ['Une fin de semaine', 'Une date limite qui tombe un samedi ou un dimanche est reportée au jour ouvrable suivant.'],
    ],

    weekendH: 'Quand une date limite tombe une fin de semaine',
    weekend: (x) => [
      ['La règle', 'Un samedi, un dimanche ou un jour férié, une date limite de l’ARC est reportée : le jour ouvrable suivant compte encore.'],
      ['Ce qui compte', 'La déclaration reçue ou postée (cachet daté) au plus tard ce jour-là, le paiement reçu au plus tard ce jour-là.'],
      [`En ${x.next}`, `Le ${x.filing} est un ${x.filingWeekday} et le ${x.selfEmployed}, un ${x.selfEmployedWeekday} : aucune des deux dates de production n’est reportée${x.moved ? ', et les dates d’acomptes ci-dessus sont déjà reportées' : ''}.`],
    ],
    otherH: 'Autres dates : feuillets et acomptes',


    lateH: 'Et si je produis ma déclaration en retard ?',
    late: (x) => [
      ['Pénalité, si vous avez un solde à payer', `${x.rate} du solde dû, plus ${x.perMonth} de ce solde par mois complet de retard, jusqu’à ${x.months} mois.`],
      ['Un nouveau retard coûte plus', `${x.repeatRate}, plus ${x.repeatPerMonth} par mois pendant au plus ${x.repeatMonths} mois, si cette pénalité vous a été imposée pour l’une des trois années précédentes et que l’ARC vous avait mis en demeure de produire.`],
      ['Les intérêts sont à part', `Calculés sur tout solde impayé après le ${x.filing}, composés quotidiennement à partir du ${x.interestFrom}.`],
      ['Le taux d’intérêt', `Il peut changer tous les trois mois. Quand nous avons vérifié, le ${x.rateChecked}, le dernier taux publié était de ${x.interest}, du ${x.interestStart} au ${x.interestEnd}.`],
      ['Vous avez droit à un remboursement ?', `La pénalité, calculée sur le solde dû, est de ${x.zero}, mais vous ne recevez votre remboursement qu’après avoir produit votre déclaration.`],
      ['Vous ne pouvez pas payer ?', 'L’ARC conseille de produire à temps quand même : la pénalité vise la production tardive, pas le paiement tardif.'],
    ],
    exampleH: 'Un exemple',
    example: (x) => `Vous devez ${x.ex.balance} sur votre déclaration de ${x.Y} et la produisez le ${x.ex.filed}, avec ${x.ex.months} mois complets de retard, sans pénalité pour production tardive dans les trois années précédentes.`,
    exampleRows: (x) => [[`${x.rate} de ${x.ex.balance}`, x.ex.base], [`${x.ex.months} × ${x.perMonth} de ${x.ex.balance}`, x.ex.monthly], ['Pénalité', x.ex.penalty]],
    exampleAfter: (x) => `Les intérêts à partir du ${x.interestFrom} s’ajoutent. Nous ne les estimons pas, car le taux après le ${x.interestEnd} n’était pas encore publié quand nous avons vérifié.`,

    howH: 'D’où viennent ces dates',
    how: (x) => [
      ['La loi', `Alinéa 150(1)d) de la Loi de l’impôt sur le revenu : le ${x.filingDay} de l’année suivante, ou le ${x.selfEmployedDay} si vous ou votre époux ou conjoint de fait avez exploité une entreprise.`],
      ['Les pages de l’ARC', x.pageShowsYear
        ? `Sa page des dates limites pour les particuliers donne ces dates (consultée le ${x.pageChecked}).`
        : `Consultées le ${x.pageChecked} : la page des particuliers visait encore les déclarations de ${x.prev}, mais celle des dates limites de ${x.next} pour les entreprises et les travailleurs indépendants indiquait déjà le ${x.filing} et le ${x.selfEmployed}.`],
    ],
    more: (x) => [
      { href: x.L('/blog/rrsp-deadline/'), label: 'La date limite du REER' },
      { href: x.L('/blog/fhsa-deadline/'), label: 'La date limite du CELIAPP' },
      { href: x.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
      { href: x.L('/fhsa-calculator/'), label: 'Calculateur de CELIAPP' },
      { href: x.L('/take-home-pay/'), label: 'Calculateur de salaire net' },
    ],
  },
  faq: (x) => [
    { q: `Quelle est la date limite pour faire ses impôts en ${x.next} ?`, a: `<p>Le ${x.filingWeekday} ${x.filing}, pour votre déclaration de ${x.Y} et tout solde dû. La TP-1 du Québec suit les mêmes dates.</p><p>Si vous ou votre conjoint avez exploité une entreprise en ${x.Y}, la déclaration doit être produite au plus tard le ${x.selfEmployedWeekday} ${x.selfEmployed}, mais le solde dû reste exigible le ${x.filing}.</p>` },
    { q: `Les travailleurs autonomes ont-ils jusqu’au ${x.selfEmployedDay} pour payer ?`, a: `<p>Non. Le ${x.selfEmployedDay} est seulement la date limite de production. Tout solde dû sur une déclaration de ${x.Y} doit être payé au plus tard le ${x.filing}.</p>` },
    { q: 'Que se passe-t-il si je produis ma déclaration en retard ?', a: `<p>Avec un solde à payer, l’ARC ajoute ${x.rate} du solde plus ${x.perMonth} par mois complet de retard, jusqu’à ${x.months} mois, et des intérêts.</p><p>Un remboursement n’entraîne pas de pénalité, mais il attend votre déclaration.</p>` },
    { q: `Quand pourrai-je produire ma déclaration de ${x.Y} en ligne ?`, a: x.netfile.opens
      ? `<p>À partir du ${x.netfile.opens}, quand IMPÔTNET (le service de l’ARC qui reçoit une déclaration transmise par un logiciel d’impôt homologué) ouvre pour les déclarations de ${x.Y}. <a href="${x.netfile.href}">La page IMPÔTNET de l’ARC</a> donne les détails.</p>`
      : `<p>Quand IMPÔTNET ouvrira pour les déclarations de ${x.Y} : c’est le service de l’ARC qui reçoit une déclaration transmise par un logiciel d’impôt homologué.</p><p>Quand nous avons vérifié le ${x.netfile.checked}, l’ARC n’avait pas annoncé la date. Pour les déclarations de ${x.prev}, le service avait ouvert le ${x.netfile.opened}. <a href="${x.netfile.href}">La page IMPÔTNET de l’ARC</a></p>` },
    { q: 'La date limite d’impôt est-elle différente au Québec ?', a: `<p>Non, les dates sont les mêmes. Vous produisez une TP-1 auprès de Revenu Québec en plus de votre déclaration fédérale, au plus tard le ${x.filing} (ou le ${x.selfEmployed} si vous ou votre conjoint avez exploité une entreprise), et vous payez au plus tard le ${x.filingDay}.</p>` },
    { q: 'Qui doit payer de l’impôt par acomptes provisionnels ?', a: `<p>Vous devez en verser pour ${x.next} si votre impôt net à payer dépasse ${x.threshold} (${x.quebecThreshold} si vous habitez au Québec) pour ${x.next}, et le dépassait aussi pour ${x.Y} ou ${x.prev}.</p><p>Les dates limites de ${x.next} sont les ${liste(x.instalments)}.</p>` },
    { q: 'La date limite REER est-elle la même que la date limite d’impôt ?', a: `<p>Non. Les cotisations REER qui comptent pour ${x.Y} doivent être versées au plus tard le ${x.rrsp}, avant la date limite de votre déclaration, le ${x.filing}. <a href="${x.L('/blog/rrsp-deadline/')}">La date limite du REER, expliquée</a>.</p>` },
  ],
};
