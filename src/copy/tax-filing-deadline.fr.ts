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
    text: (x, p: Past) => `${p.filing ? `La date limite de votre déclaration de ${x.Y} et de tout solde dû était le` : `Votre déclaration de ${x.Y} et tout solde dû : d’ici le`} ${x.filingWeekday} ${x.filing}. Travailleur autonome : ${p.selfEmployed ? 'c’était' : 'produire d’ici'} le ${x.selfEmployed}.`,
    later: (x) => `Une déclaration de revenus et tout solde dû : d’ici le ${x.filingDay} de l’année suivante. Travailleur autonome : produire d’ici le ${x.selfEmployedDay}.`,
  },
  body: {
    datesH: (x) => `Toutes les dates de votre déclaration de ${x.Y}`,
    caption: (x) => `Dates limites fiscales de l’année d’imposition ${x.Y}`,
    dateCol: 'Date',
    whatCol: 'Échéance',
    what: (x) => ({
      lastInstalment: `Dernier acompte provisionnel de ${x.Y} (de l’impôt que certaines personnes paient d’avance, pendant l’année), si l’ARC (Agence du revenu du Canada) vous a demandé d’en verser.`,
      fhsa: `Dernier jour pour les cotisations de ${x.Y} dans ${FHSA_GLOSS}.`,
      t4: `Feuillets T4 des employeurs et T4A des payeurs : le dernier jour de février${x.t4Moved ? `, reporté au jour ouvrable suivant parce que le ${x.t4Last} est un ${x.t4Weekday}` : ''}.`,
      rrsp: `Dernier jour pour les cotisations de ${x.Y} dans ${RRSP_GLOSS}.`,
      instalment1: `Premier acompte provisionnel de ${x.next}.`,
            filing: `Votre déclaration de ${x.Y} (fédérale, et la TP-1 du Québec) et tout solde dû, travailleur autonome ou non. Les intérêts commencent le lendemain.`,
      selfEmployed: `La déclaration, si vous ou votre conjoint avez exploité une entreprise en ${x.Y}. Aussi le deuxième acompte provisionnel de ${x.next}.`,
      instalment3: `Troisième acompte provisionnel de ${x.next}.`,
      instalment4: `Quatrième acompte provisionnel de ${x.next}.`,
    }),
    links: { fhsa: 'La date limite du CELIAPP', rrsp: 'La date limite du REER', filing: 'Estimez votre retour d’impôt ou votre solde' },

    businessH: (x) => `Travailleurs autonomes : le ${x.selfEmployedDay} pour produire, le ${x.filingDay} pour payer`,
    business: (x) => [
      `Si vous, ou votre époux ou conjoint de fait, avez exploité une entreprise en ${x.Y}, votre déclaration doit être produite au plus tard le ${x.selfEmployed} plutôt que le ${x.filing}.`,
      `Tout solde dû reste exigible le ${x.filing}. L’ARC calcule des intérêts sur le montant impayé à partir du ${x.interestFrom}.`,
      `Il doit s’agir d’une entreprise que vous avez exploitée vous-même, seul ou en société de personnes. L’entreprise d’une société par actions ne compte pas, même si vous en êtes propriétaire : la date limite reste le ${x.filing}, à moins que vous ou votre conjoint ayez aussi exploité une entreprise à titre personnel.`,
      `Une exception (article 150 de la Loi de l’impôt sur le revenu) : une entreprise dont les dépenses sont principalement des investissements dans des abris fiscaux garde le ${x.filingDay}.`,
    ],
    businessTool: (x) => `<a href="${x.L('/tax-refund/')}">Le calculateur de retour d’impôt</a> tient compte des cotisations au RRQ ou au RPC (les régimes de pension publics) dues sur un revenu de travail autonome.`,

    quebecH: 'Au Québec : deux déclarations, les mêmes dates',
    quebec: (x) => [
      'Vous produisez deux déclarations : la fédérale auprès de l’ARC et la TP-1 auprès de Revenu Québec.',
      `La date limite de Revenu Québec est aussi le ${x.filingDay}, ou le ${x.selfEmployedDay} si vous ou votre conjoint avez exploité une entreprise ou gagné des revenus comme responsable d’une ressource de type familial ou d’une ressource intermédiaire.`,
      `Tout solde dû sur la TP-1 doit être payé au plus tard le ${x.filingDay}.`,
      'Une date limite qui tombe un samedi ou un dimanche est reportée au jour ouvrable suivant.',
    ],

    weekendH: 'Quand une date limite tombe une fin de semaine',
    weekend: (x) => [
      'Si une date limite de l’ARC est un samedi, un dimanche ou un jour férié, le jour ouvrable suivant compte encore : la déclaration reçue ou postée (cachet daté) au plus tard ce jour-là, le paiement reçu au plus tard ce jour-là.',
      `Le ${x.filing} est un ${x.filingWeekday} et le ${x.selfEmployed}, un ${x.selfEmployedWeekday} : aucune des deux dates de production n’est reportée${x.moved ? ', et les dates d’acomptes ci-dessus sont déjà reportées' : ''}.`,
      ...(x.t4Moved ? [`Le ${x.t4Last} est un ${x.t4Weekday} : pour les feuillets T4 et T4A, le tableau donne donc le jour ouvrable suivant.`] : []),
    ],

    netfileH: 'Produire en ligne : l’ouverture d’IMPÔTNET',
    netfile: (x) => x.netfile.opens
      ? [`IMPÔTNET est le service de l’ARC qui reçoit une déclaration transmise par un logiciel d’impôt homologué. Il accepte les déclarations de ${x.Y} à partir du ${x.netfile.opens} : <a href="${x.netfile.href}">la page IMPÔTNET de l’ARC</a>.`]
      : [
        'IMPÔTNET est le service de l’ARC qui reçoit une déclaration transmise par un logiciel d’impôt homologué.',
        `Quand nous avons consulté <a href="${x.netfile.href}">sa page</a> le ${x.netfile.checked}, l’ARC n’avait pas annoncé son ouverture pour les déclarations de ${x.Y}. Pour les déclarations de ${x.prev}, le service avait ouvert le ${x.netfile.opened}.`,
      ],

    lateH: 'Et si je produis ma déclaration en retard ?',
    late: (x) => [
      `<strong>Pénalité, si vous avez un solde à payer :</strong> ${x.rate} du solde dû, plus ${x.perMonth} de ce solde par mois complet de retard, jusqu’à ${x.months} mois.`,
      `<strong>Un nouveau retard coûte plus :</strong> ${x.repeatRate}, plus ${x.repeatPerMonth} par mois pendant au plus ${x.repeatMonths} mois, si cette pénalité vous a été imposée pour l’une des trois années précédentes et que l’ARC vous avait mis en demeure de produire.`,
      `<strong>Les intérêts sont à part.</strong> L’ARC en calcule sur tout solde impayé après le ${x.filing}, composés quotidiennement à partir du ${x.interestFrom}. Le taux peut changer tous les trois mois. Quand nous avons vérifié, le ${x.rateChecked}, le dernier taux publié était de ${x.interest}, du ${x.interestStart} au ${x.interestEnd}.`,
      `<strong>Vous avez droit à un remboursement ?</strong> La pénalité, calculée sur le solde dû, est de ${x.zero}, mais vous ne recevez votre remboursement qu’après avoir produit votre déclaration.`,
      '<strong>Vous ne pouvez pas payer ?</strong> L’ARC conseille de produire à temps quand même : la pénalité vise la production tardive, pas le paiement tardif.',
    ],
    exampleH: 'Un exemple',
    example: (x) => `Vous devez ${x.ex.balance} sur votre déclaration de ${x.Y} et la produisez le ${x.ex.filed}, avec ${x.ex.months} mois complets de retard, sans pénalité pour production tardive dans les trois années précédentes.`,
    exampleRows: (x) => [[`${x.rate} de ${x.ex.balance}`, x.ex.base], [`${x.ex.months} × ${x.perMonth} de ${x.ex.balance}`, x.ex.monthly], ['Pénalité', x.ex.penalty]],
    exampleAfter: (x) => `Les intérêts à partir du ${x.interestFrom} s’ajoutent. Nous ne les estimons pas, car le taux après le ${x.interestEnd} n’était pas encore publié quand nous avons vérifié.`,

    howH: 'D’où viennent ces dates',
    how: (x) => [
      `La règle est à l’alinéa 150(1)d) de la Loi de l’impôt sur le revenu : le ${x.filingDay} de l’année suivante, ou le ${x.selfEmployedDay} si vous ou votre époux ou conjoint de fait avez exploité une entreprise.`,
      x.pageShowsYear
        ? `L’ARC publie ces dates sur sa page des dates limites pour les particuliers, consultée le ${x.pageChecked}.`
        : `Quand nous l’avons consultée le ${x.pageChecked}, la page des dates limites de l’ARC pour les particuliers visait encore les déclarations de ${x.prev}, mais sa page des dates limites de ${x.next} pour les entreprises et les travailleurs indépendants indiquait déjà le ${x.filing} et le ${x.selfEmployed}.`,
    ],
    more: (x) => `<a href="${x.L('/blog/rrsp-deadline/')}">La date limite du REER</a> · <a href="${x.L('/blog/fhsa-deadline/')}">La date limite du CELIAPP</a> · <a href="${x.L('/rrsp-calculator/')}">Calculateur de REER</a> · <a href="${x.L('/fhsa-calculator/')}">Calculateur de CELIAPP</a> · <a href="${x.L('/take-home-pay/')}">Calculateur de salaire net</a>`,
  },
  faq: (x) => [
    { q: `Quelle est la date limite pour faire ses impôts en ${x.next} ?`, a: `<p>Le ${x.filingWeekday} ${x.filing}, pour votre déclaration de ${x.Y} et tout solde dû. Si vous ou votre conjoint avez exploité une entreprise en ${x.Y}, la déclaration doit être produite au plus tard le ${x.selfEmployedWeekday} ${x.selfEmployed}, mais le solde dû reste exigible le ${x.filing}. La TP-1 du Québec suit les mêmes dates.</p>` },
    { q: `Les travailleurs autonomes ont-ils jusqu’au ${x.selfEmployedDay} pour payer ?`, a: `<p>Non. Le ${x.selfEmployedDay} est seulement la date limite de production. Tout solde dû sur une déclaration de ${x.Y} doit être payé au plus tard le ${x.filing}, et l’ARC calcule des intérêts sur le montant impayé à partir du ${x.interestFrom}.</p>` },
    { q: 'Que se passe-t-il si je produis ma déclaration en retard ?', a: `<p>Avec un solde à payer, l’ARC ajoute ${x.rate} du solde plus ${x.perMonth} par mois complet de retard, jusqu’à ${x.months} mois, et des intérêts. Avec un solde de ${x.ex.balance} et une déclaration produite avec ${x.ex.months} mois complets de retard, la pénalité est de ${x.ex.penalty}, plus les intérêts. Un remboursement n’entraîne pas de pénalité, mais il attend votre déclaration.</p>` },
    { q: `Quand pourrai-je produire ma déclaration de ${x.Y} en ligne ?`, a: x.netfile.opens
      ? `<p>À partir du ${x.netfile.opens}, quand IMPÔTNET ouvre pour les déclarations de ${x.Y}. <a href="${x.netfile.href}">La page IMPÔTNET de l’ARC</a> donne les détails.</p>`
      : `<p>Quand IMPÔTNET ouvrira pour les déclarations de ${x.Y}. Quand nous avons vérifié le ${x.netfile.checked}, l’ARC n’avait pas annoncé la date ; pour les déclarations de ${x.prev}, le service avait ouvert le ${x.netfile.opened}. <a href="${x.netfile.href}">La page IMPÔTNET de l’ARC</a> donnera la date une fois annoncée.</p>` },
    { q: 'La date limite d’impôt est-elle différente au Québec ?', a: `<p>Non. Votre TP-1 pour Revenu Québec doit aussi être produite au plus tard le ${x.filing}, ou le ${x.selfEmployed} si vous ou votre conjoint avez exploité une entreprise, et tout solde dû doit être payé au plus tard le ${x.filingDay}. Vous la produisez en plus de votre déclaration fédérale.</p>` },
    { q: 'Qui doit payer de l’impôt par acomptes provisionnels ?', a: `<p>Vous devez en verser pour ${x.next} si votre impôt net à payer dépasse ${x.threshold} (${x.quebecThreshold} si vous habitez au Québec) pour ${x.next}, et le dépassait aussi pour ${x.Y} ou ${x.prev}. Les dates limites de ${x.next} sont les ${liste(x.instalments)}.</p>` },
    { q: 'La date limite REER est-elle la même que la date limite d’impôt ?', a: `<p>Non. Les cotisations REER qui comptent pour ${x.Y} doivent être versées au plus tard le ${x.rrsp}, avant la date limite de votre déclaration, le ${x.filing}. <a href="${x.L('/blog/rrsp-deadline/')}">La date limite du REER, expliquée</a>.</p>` },
  ],
};
