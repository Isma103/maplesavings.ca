// Version française de ./tax-refund.en.ts (voir docs/FRENCH.md). Les dates, les plafonds et les montants
// de l’exemple arrivent déjà écrits à la française : aucun chiffre n’est tapé ici. Les feuillets portent
// leur nom officiel : feuillet T4 (case 14 : revenus d’emploi; case 22 : impôt sur le revenu retenu),
// relevé 1 (case E : impôt du Québec retenu), feuillet T5 (case 24), formulaire T2202.
//   : espace insécable avant « : ; ? ! % $ ».
import type { Copy, ScriptCopy, RefundArgs } from './tax-refund.en';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';
type X = RefundArgs;

export const fr: Copy = {
  // « retour d’impôt » : le mot que l’on cherche au Québec (PLAN-CRITIQUE, section 4). Ici, il est juste : la page estime
  // le remboursement lui-même (ou le solde à payer), à partir de l’impôt déjà retenu.
  title: (year) => `Retour d’impôt ${year} : calcul Québec et Canada`,
  description: (year) => `Calculez votre retour d’impôt ${year} au Québec ou ailleurs au Canada : remboursement ou solde à payer selon vos revenus, l’impôt retenu et vos REER.`,
  name: 'Calculateur de retour d’impôt',
  h1: 'Calculateur de retour d’impôt',
  lede: 'Le retour d’impôt, c’est le remboursement que vous recevez quand l’impôt payé pendant l’année (surtout celui retenu sur votre paie) dépasse l’impôt que vous devez. Voyez si vous en recevrez un ou si vous aurez plutôt un solde à payer, avant de produire votre déclaration. Au Québec, ce calcul additionne vos deux déclarations, fédérale et du Québec.',
  answer: (e) => `Par exemple, pour un salaire de ${e.pay} ${PROVINCE_IN[e.code]} sur lequel ${e.withheld} d’impôt ont été retenus en ${e.year}, ${e.kind === 'owing' ? `le solde à payer estimé est d’environ ${e.amount}` : e.kind === 'refund' ? `le remboursement estimé est d’environ ${e.amount}` : `l’impôt de l’année est d’environ ${e.amount}`}.`,
  form: {
    label: 'Votre situation fiscale',
    province: 'Province ou territoire',
    year: 'Année d’imposition',
    employment: 'Ce que vous avez gagné à votre emploi',
    employmentHint: 'case 14 du feuillet T4',
    employmentPh: (x: X) => `Par exemple ${x.examplePay}`,
    withheld: 'Impôt déjà retenu',
    withheldHint: 'case 22 du feuillet T4 et autres feuillets ; au Québec, ajoutez la case E du relevé 1',
    withheldPh: (x: X) => `Par exemple ${x.exampleWithheld}`,
    noT4: 'Le feuillet T4 (et, au Québec, le relevé 1) est le document que votre employeur vous remet au plus tard à la fin de février. Pas encore de feuillet T4 ? Votre dernier talon de paie de l’année indique le salaire brut et l’impôt retenu depuis le début de l’année, qui sont habituellement proches des cases 14 et 22 du feuillet T4. Au Québec, additionnez les lignes de l’impôt fédéral et de l’impôt du Québec. Utilisez vos feuillets dès que vous les recevez.',
    groups: {
      income: { title: 'Autres revenus', hint: 'travail autonome, pension, prestations, placements' },
      deductions: { title: 'REER, CELIAPP et autres déductions', hint: '' },
      credits: { title: 'Scolarité, frais médicaux et dons', hint: 'et 65 ans ou plus, handicap' },
    },
    fields: {
      selfEmployment: { label: 'Revenu de travail autonome (net)', hint: 'après les dépenses d’entreprise' },
      pension: { label: 'Revenus de pension', hint: 'régime de retraite de l’employeur, FERR, rente' },
      governmentBenefits: { label: 'Prestations du RPC ou du RRQ, de la Sécurité de la vieillesse et de l’assurance-emploi', hint: '' },
      rrspWithdrawals: { label: 'Retraits d’un REER', hint: '' },
      interestOther: { label: 'Intérêts et autres revenus', hint: '' },
      rental: { label: 'Revenu de location net', hint: '' },
      eligibleDividends: { label: 'Dividendes déterminés de sociétés canadiennes', hint: 'montant réel, case 24 du feuillet T5' },
      capitalGains: { label: 'Gains en capital', hint: 'le gain entier ; la moitié est imposée' },
      rrsp: { label: 'Cotisations à un REER', hint: 'jusqu’à votre maximum déductible' },
      fhsa: { label: 'Cotisations à un CELIAPP', hint: 'les sommes que vous avez versées, pas les transferts d’un REER' },
      otherDeductions: { label: 'Cotisations syndicales, frais de garde d’enfants et frais de déménagement', hint: '' },
      tuition: { label: 'Frais de scolarité', hint: 'formulaire T2202, que votre établissement d’enseignement vous remet au plus tard à la fin de février' },
      medical: { label: 'Frais médicaux', hint: 'pour vous et votre famille' },
      donations: { label: 'Dons de bienfaisance', hint: '' },
    },
    age65: '65 ans ou plus au 31 décembre',
    disability: 'Demande approuvée pour le crédit d’impôt pour personnes handicapées',
  },
  out: {
    label: 'Votre estimation',
    example: 'Exemple',
    yours: 'Vos chiffres',
    slipLabel: 'Remboursement estimé',
    owed: 'Total à payer pour l’année',
    withheld: 'Déjà retenu',
    result: 'Remboursement',
    how: 'Le détail du calcul',
    total: 'Revenu total',
    net: 'Revenu après déductions, y compris une partie de vos cotisations au RPC ou au RRQ',
    fed: 'Impôt fédéral',
    prov: { before: 'Impôt ', name: 'provincial', after: '' },
    se: 'RPC ou RRQ sur le travail autonome',
    avg: 'Part de votre revenu qui va à l’impôt',
    marg: 'Impôt sur votre prochain dollar (taux marginal)',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Calcul fait pour une seule personne, sans tenir compte d’un conjoint ni de personnes à charge, avec les taux de l’ARC et de Revenu Québec vérifiés le ${x.ratesChecked}. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Ce qui est inclus, et ce qui ne l’est pas',
  },
  next: {
    title: 'Une cotisation peut réduire votre impôt',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation vous ferait économiser',
    body: 'Les cotisations à un REER ou à un CELIAPP sont des déductions : elles peuvent réduire l’impôt que vous devez, ce qui augmente un remboursement ou diminue un solde à payer, si vous avez de l’impôt à payer et les droits nécessaires, et que vous cotisez avant la date limite qui s’applique à cette année. Le CELIAPP est réservé aux personnes qui achètent une première habitation. Le compte doit être ouvert avant que vous puissiez y verser de l’argent.',
  },
  faqTitle: 'Questions sur le remboursement',
  faq: (x: X) => [
    { q: 'Comment mon retour d’impôt est-il calculé ?', a: '<p>Votre remboursement est l’impôt déjà retenu sur votre paie ou votre pension (case 22 de votre feuillet T4 et cases semblables) moins l’impôt que vous devez réellement pour l’année. Si on a retenu plus que ce que vous devez, on vous rembourse la différence ; sinon, vous avez un solde à payer. Les travailleurs autonomes doivent aussi payer des cotisations au RPC ou au RRQ sur leurs gains.</p>' },
    { q: `Quand vais-je recevoir mon remboursement d’impôt de ${x.year} ?`, a: `<p>L’ARC indique qu’elle traite une déclaration transmise par voie électronique dans les ${x.times.craOnlineWeeks} semaines, si elle la reçoit au plus tard à la date d’échéance (dans les ${x.times.craNonResidentWeeks} semaines pour les non-résidents et les déclarants internationaux). Une déclaration papier prend plus de temps ; l’ARC donne le délai actuel sur sa page des délais de traitement. Le remboursement est versé dans votre compte bancaire si le dépôt direct est en place avant que vous produisiez votre déclaration, et par chèque sinon. La déclaration de ${x.year} doit être produite au plus tard le ${x.due}, ou le ${x.dueSelfEmployed} si vous ou votre époux ou conjoint de fait êtes travailleur autonome (tout solde à payer doit quand même être réglé au plus tard le ${x.dueDay}). <a href="${x.L('/blog/tax-filing-deadline/')}">Toutes les dates de production, et le coût d’un retard</a>.</p>` },
    { q: `Quand vais-je recevoir mon retour d’impôt du Québec ?`, a: `<p>Revenu Québec vise à verser un remboursement dans les ${x.times.rqOnlineDays} jours si vous transmettez votre déclaration par Internet, et dans les ${x.times.rqMailDays} jours si vous l’envoyez par la poste. Il commence à traiter les déclarations au début du mois de mars : il vous demande donc d’attendre le début d’avril avant de communiquer avec lui, même si vous avez produit votre déclaration en janvier, et ${x.times.rqLateWaitWeeks} semaines pour une déclaration produite après le 31 mars. Votre remboursement fédéral est versé séparément par l’ARC.</p>` },
    { q: `Pourquoi mon remboursement d’impôt prend-il plus de temps ?`, a: '<p>Selon l’ARC, un remboursement peut prendre plus de temps si votre déclaration est sélectionnée pour un examen plus détaillé, si vous produisez plusieurs déclarations, une déclaration de faillite ou la déclaration d’une personne décédée, ou si elle vous a demandé, à vous ou à votre représentant autorisé, plus de renseignements ou de documents. S’il n’est pas arrivé dans le délai de traitement, vous pouvez en vérifier l’état dans Mon dossier de l’ARC.</p>' },
    { q: 'Pourquoi mon remboursement est-il plus petit que l’économie d’impôt de mon REER ?', a: `<p>Le REER réduit l’impôt que vous devez. Votre remboursement dépend aussi de ce que votre employeur a retenu. Si on a retenu trop peu pendant l’année, une partie de l’économie d’impôt du REER sert à combler ce manque. <a href="${x.L('/blog/rrsp-tax-refund/')}">Ce qu’une cotisation REER fait économiser, selon le revenu</a>.</p>` },
    { q: 'Qu’est-ce que cet estimateur ne prend pas en compte ?', a: '<p>Les crédits pour époux ou conjoint de fait et pour personnes à charge, le crédit pour la TPS/TVH, l’Allocation canadienne pour les travailleurs (qui augmente le remboursement des travailleurs à faible revenu) et d’autres prestations, le remboursement des prestations de la Sécurité de la vieillesse ou de l’assurance-emploi exigé aux revenus plus élevés, la plupart des crédits propres à une province, les crédits pour impôt étranger, les dividendes non déterminés, l’impôt minimum de remplacement et, au Québec, les cotisations au RQAP sur le revenu de travail autonome et la cotisation au Fonds des services de santé sur les revenus autres que d’emploi (jusqu’à ' + x.healthFundMax + '). Il ne tient pas compte non plus des réductions d’impôt pour les personnes à faible revenu de Terre-Neuve-et-Labrador, de la Nouvelle-Écosse et du Nouveau-Brunswick. Les crédits provinciaux pour âge, pour revenu de pension, pour personnes handicapées et pour frais médicaux sont estimés avec les montants fédéraux. Servez-vous-en comme d’une estimation proche de la réalité, puis confirmez avec votre déclaration de revenus.</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Calculateur de REER' },
    { href: '/blog/rrsp-tax-refund/', label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: '/fhsa-calculator/', label: 'Calculateur de CELIAPP' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'Comment réduire votre impôt' },
    { href: '/blog/rrsp-tfsa-fhsa-limits/', label: 'Plafonds et dates limites du REER, du CELI et du CELIAPP' },
    { href: '/blog/tax-filing-deadline/', label: 'La date limite d’impôt' },
  ],
  cta: {
    title: 'Réduisez l’impôt de votre prochaine déclaration',
    body: 'Les cotisations à un REER ou à un CELIAPP sont des déductions : si vous avez les droits nécessaires, elles réduisent l’impôt que vous devez pour l’année, ce qui donne un remboursement plus élevé ou un solde à payer moins élevé. La première étape : ouvrir le compte.',
  },
};

export const frScript: ScriptCopy = {
  filled: 'Votre revenu et votre province viennent de ce que vous avez entré plus tôt pendant cette visite. Ajoutez l’impôt déjà retenu sur votre paie pour voir votre remboursement.',
  example: (e) => `Un salaire de ${e.pay} ${PROVINCE_IN[e.code]}${e.withheld ? `, ${e.withheld} d’impôt retenu` : ''}, en ${e.year}.`,
  rrsp: (amount, max) => `On suppose que votre maximum déductible au titre des REER couvre ${amount}. Une seule année en ajoute au plus ${max} : un tel montant n’est possible qu’avec des droits inutilisés des années précédentes.`,
  fhsaCut: (firstYear, most, year) => `Le CELIAPP existe depuis ${firstYear} : personne ne peut y avoir versé plus de ${most} à la fin de ${year}. C’est le maximum déductible pour ${year}, alors nous avons utilisé ${most}.`,
  fhsaCarry: (annual, most) => `Plus de ${annual} suppose des droits de participation inutilisés reportés d’une année précédente (jusqu’à ${most} en une année), ou des cotisations d’années précédentes que vous n’avez pas encore déduites.`,
  added: (n) => (n === 1 ? '1 ajout' : `${n} ajouts`),
  label: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer estimé', refund: 'Remboursement estimé' },
  peek: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer', refund: 'Remboursement estimé' },
  sub: {
    tax: (quebec) => `C’est l’impôt pour toute l’année. Ajoutez l’impôt déjà retenu sur votre paie (${quebec ? 'case 22 de votre feuillet T4 et case E de votre relevé 1' : 'case 22 de votre feuillet T4'}) pour savoir si vous recevrez un remboursement.`,
    owing: (day) => `Vous devez plus d’impôt que ce qui a été retenu pendant l’année. Le solde est à payer au plus tard le ${day}.`,
    refund: 'On a retenu plus d’impôt pendant l’année que ce que vous devez : la différence vous est remboursée.',
  },
  result: { owing: 'Solde à payer', refund: 'Remboursement' },
  provName: (code) => PROVINCE_OF[code],
  announce: (label, amount) => `${label} : ${amount}.`,
  lowIncome: (code) => `Si votre revenu est faible, la réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code]} peut diminuer encore votre impôt provincial, parfois jusqu’à zéro. Cette estimation n’en tient pas compte.`,
};
