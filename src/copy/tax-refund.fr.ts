// Version française de ./tax-refund.en.ts (voir docs/FRENCH.md). Les dates, les plafonds et les montants
// de l’exemple arrivent déjà écrits à la française : aucun chiffre n’est tapé ici. Les feuillets portent
// leur nom officiel : feuillet T4 (case 14 : revenus d’emploi; case 22 : impôt sur le revenu retenu),
// relevé 1 (case E : impôt du Québec retenu), feuillet T5 (case 24), formulaire T2202.
//  : espace insécable avant « : ; ? ! % $ ».
import type { Copy, ScriptCopy, RefundArgs } from './tax-refund.en';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';
type X = RefundArgs;

export const fr: Copy = {
  // « retour d’impôt » : le mot que l’on cherche au Québec (PLAN-CRITIQUE, section 4). Ici, il est juste : la page estime
  // le remboursement lui-même (ou le solde à payer), à partir de l’impôt déjà retenu.
  title: (year) => `Retour d’impôt ${year} : calcul Québec et Canada`,
  description: (year) => `Calculez votre retour d’impôt ${year} au Québec ou ailleurs au Canada : remboursement ou solde à payer selon vos revenus, l’impôt retenu et vos REER.`,
  name: 'Calculateur de retour d’impôt',
  h1: 'Calculateur de retour d’impôt',
  // La première phrase définit « retour d’impôt » (docs/FRENCH.md) ; la deuxième dit ce que le calculateur estime.
  lede: 'Le retour d’impôt, c’est le remboursement de l’impôt payé en trop.',
  answer: (e) => `Exemple ${PROVINCE_IN[e.code]} : salaire de ${e.pay}, ${e.withheld} retenus, environ ${e.amount} ${{ refund: 'de retour', owing: 'à payer', tax: 'd’impôt' }[e.kind]} pour ${e.year}.`,
  form: {
    label: 'Votre situation fiscale',
    province: 'Province ou territoire',
    year: 'Année d’imposition',
    employment: 'Ce que vous avez gagné à votre emploi',
    // Au-dessus du premier champ d’argent : le feuillet qui porte le numéro de la case
    t4: 'T4 : le feuillet d’impôt de votre employeur (au Québec, aussi le relevé 1).',
    employmentHint: 'avant impôt : case 14 du feuillet T4',
    employmentPh: (x: X) => `Par exemple ${x.examplePay}`,
    withheld: 'Impôt déjà retenu pendant l’année',
    withheldHint: 'case 22 du feuillet T4 et autres feuillets ; au Québec, ajoutez la case E du relevé 1',
    withheldPh: (x: X) => `Par exemple ${x.exampleWithheld}`,
    noT4: 'Les feuillets arrivent d’ici la fin de février. Pas encore reçus ? Utilisez votre dernier talon de paie.',
    groups: {
      income: { title: 'Autres revenus', hint: 'travail autonome, pension, prestations, placements' },
      deductions: { title: 'REER, CELIAPP et autres déductions', hint: 'cotisations à ces comptes, cotisations syndicales, frais de garde, déménagement' },
      credits: { title: 'Scolarité, frais médicaux et dons', hint: 'et 65 ans ou plus, handicap' },
    },
    fields: {
      selfEmployment: { label: 'Revenu de travail autonome', hint: 'après les dépenses d’entreprise' },
      pension: { label: 'Revenus de pension', hint: 'régime de retraite de l’employeur, rente, FERR (fonds enregistré de revenu de retraite)' },
      governmentBenefits: { label: 'Prestations du RPC ou du RRQ, de la Sécurité de la vieillesse et de l’assurance-emploi', hint: 'Régime de pensions du Canada ou Régime de rentes du Québec' },
      rrspWithdrawals: { label: 'Argent retiré d’un REER', hint: '' },
      interestOther: { label: 'Intérêts et autres revenus', hint: '' },
      rental: { label: 'Revenu de location', hint: 'après les dépenses' },
      eligibleDividends: { label: 'Dividendes déterminés de sociétés canadiennes', hint: 'montant réel, case 24 du feuillet T5' },
      capitalGains: { label: 'Gains en capital', hint: 'tout le profit d’une vente ; la moitié est imposée' },
      rrsp: { label: 'Cotisations à un REER', hint: 'jusqu’au maximum déductible indiqué sur votre dernier avis de cotisation de l’ARC' },
      fhsa: { label: 'Cotisations à un CELIAPP', hint: 'vos propres versements, pas les transferts d’un REER' },
      otherDeductions: { label: 'Cotisations syndicales, frais de garde d’enfants et frais de déménagement', hint: '' },
      tuition: { label: 'Frais de scolarité', hint: 'formulaire T2202, remis par votre établissement d’ici la fin de février' },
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
    withheld: 'Déjà retenu',
    result: 'Remboursement',
    how: 'Le détail du calcul',
    total: 'Revenu total',
    net: 'Revenu après déductions, y compris une partie de vos cotisations au RPC ou au RRQ',
    fed: 'Impôt fédéral',
    prov: { before: 'Impôt ', name: 'provincial', after: '' },
    se: 'RPC ou RRQ sur le revenu de travail autonome',
    avg: 'Part de votre revenu qui va à l’impôt',
    marg: 'Impôt sur votre prochain dollar (taux marginal)',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Ni conjoint ni personnes à charge. Taux vérifiés le ${x.ratesChecked}.`,
    fineLink: 'Ce qui est inclus',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les deux comptes et l’effet d’une cotisation,
  // dits comme une information, jamais comme une consigne d’ouvrir un compte. Un court paragraphe par entrée ; les
  // phrases des comptes sont celles du site (./accounts.fr.ts).
  next: {
    title: 'Une cotisation à un REER ou à un CELIAPP peut réduire l’impôt que vous devez',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation pourrait vous épargner',
    body: 'Un REER sert à la retraite ; un CELIAPP, à une première habitation. Jusqu’à votre plafond, une cotisation versée avant la date limite peut réduire l’impôt de l’année.',
  },
  faqTitle: 'Questions sur le remboursement',
  faq: (x: X) => [
    { q: 'Comment mon retour d’impôt est-il calculé ?', a: '<p>L’impôt déjà retenu sur votre paie ou votre pension (case 22 du feuillet T4 et cases semblables), moins l’impôt que vous devez pour l’année.</p><ul><li><strong>On a retenu plus :</strong> on vous rembourse la différence.</li><li><strong>On a retenu moins :</strong> vous devez la différence, un solde à payer.</li></ul><p>Les travailleurs autonomes paient aussi des cotisations au RPC ou au RRQ sur ce qu’ils gagnent. Au Québec, l’estimation additionne vos deux déclarations.</p>' },
    { q: `Quand vais-je recevoir mon remboursement d’impôt de ${x.year} ?`, a: `<ul><li><strong>Transmise en ligne :</strong> l’ARC indique qu’elle traite la déclaration en ${x.times.craOnlineWeeks} semaines, si elle la reçoit au plus tard à la date d’échéance (${x.times.craNonResidentWeeks} semaines pour les non-résidents et les déclarants internationaux).</li><li><strong>Sur papier :</strong> plus long ; l’ARC donne le délai actuel sur sa page des délais de traitement.</li><li><strong>Le versement :</strong> par dépôt direct s’il est en place avant votre déclaration, sinon par chèque.</li><li><strong>Les échéances :</strong> le ${x.due}, ou le ${x.dueSelfEmployed} si vous ou votre conjoint êtes travailleur autonome. Tout solde reste dû le ${x.dueDay}.</li></ul><p><a href="${x.L('/blog/tax-filing-deadline/')}">Toutes les dates, et le coût d’un retard</a>.</p>` },
    { q: `Quand vais-je recevoir mon retour d’impôt du Québec ?`, a: `<ul><li><strong>Déclaration en ligne :</strong> Revenu Québec vise à payer dans les ${x.times.rqOnlineDays} jours.</li><li><strong>Par la poste :</strong> dans les ${x.times.rqMailDays} jours.</li><li><strong>Produite tôt :</strong> le traitement commence au début de mars. Revenu Québec vous demande d’attendre le début d’avril avant de communiquer avec lui.</li><li><strong>Produite après le 31 mars :</strong> il vous demande d’attendre ${x.times.rqLateWaitWeeks} semaines.</li></ul><p>Votre remboursement fédéral est versé séparément, par l’ARC.</p>` },
    { q: `Pourquoi mon remboursement d’impôt prend-il plus de temps ?`, a: '<p>Selon l’ARC, c’est plus long si :</p><ul><li>votre déclaration est sélectionnée pour un examen plus détaillé ;</li><li>vous produisez plusieurs déclarations, une déclaration de faillite ou celle d’une personne décédée ;</li><li>l’ARC a demandé plus de renseignements ou de documents.</li></ul><p>Passé le délai de traitement, vérifiez l’état dans Mon dossier, le service en ligne de l’ARC.</p>' },
    { q: 'Pourquoi mon remboursement est-il plus petit que l’économie d’impôt de mon REER ?', a: `<p>Le REER réduit l’impôt que vous devez. Si on a retenu trop peu d’impôt sur votre paie pendant l’année, une partie de l’économie sert d’abord à combler ce manque. <a href="${x.L('/blog/rrsp-tax-refund/')}">Ce qu’une cotisation REER fait économiser, selon le revenu</a>.</p>` },
    { q: 'Qu’est-ce que cet estimateur ne prend pas en compte ?', a: '<ul><li>Les crédits pour conjoint et pour personnes à charge.</li><li>L’Allocation canadienne pour l’épicerie et les besoins essentiels (l’ancien crédit pour la TPS/TVH), l’Allocation canadienne pour les travailleurs et d’autres prestations.</li><li>Le remboursement de la Sécurité de la vieillesse ou de l’assurance-emploi exigé aux revenus plus élevés.</li><li>La plupart des crédits propres à une province et les crédits pour impôt étranger.</li><li>Les dividendes non déterminés et l’impôt minimum de remplacement.</li><li>Au Québec, les cotisations au RQAP sur le revenu de travail autonome et la cotisation au Fonds des services de santé (jusqu’à ' + x.healthFundMax + ') sur les revenus autres que d’emploi.</li><li>Les réductions d’impôt pour les personnes à faible revenu de Terre-Neuve-et-Labrador, de la Nouvelle-Écosse et du Nouveau-Brunswick.</li></ul><p>Les crédits provinciaux pour âge, pension, handicap et frais médicaux utilisent les montants fédéraux : ils sont approximatifs.</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Calculateur de REER' },
    { href: '/blog/rrsp-tax-refund/', label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: '/fhsa-calculator/', label: 'Calculateur de CELIAPP' },
    { href: '/blog/tax-filing-deadline/', label: 'La date limite d’impôt' },
  ],
};

export const frScript: ScriptCopy = {
  filled: 'Revenu et province repris de ce que vous avez entré plus tôt pendant cette visite. Ajoutez l’impôt déjà retenu sur votre paie pour voir votre remboursement.',
  example: (e) => `Un salaire de ${e.pay} ${PROVINCE_IN[e.code]}${e.withheld ? `, ${e.withheld} d’impôt retenu` : ''}, en ${e.year}.`,
  rrsp: (amount, max) => `On suppose que votre maximum déductible couvre ${amount}. Une année en ajoute au plus ${max} ; le reste doit venir de droits inutilisés des années précédentes.`,
  fhsaCut: (firstYear, most, year) => `Nous avons utilisé ${most}, le maximum déductible pour ${year} : le CELIAPP existe depuis ${firstYear}, et personne ne peut y avoir versé plus à la fin de ${year}.`,
  fhsaCarry: (annual, most) => `Plus de ${annual} demande des droits de participation inutilisés d’une année précédente (au plus ${most} en une année), ou des cotisations passées pas encore déduites.`,
  added: (n) => (n === 1 ? '1 ajout' : `${n} ajouts`),
  label: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer estimé', refund: 'Remboursement estimé' },
  peek: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer', refund: 'Remboursement estimé' },
  // La phrase sous le montant dit ce qu’est ce montant.
  sub: {
    tax: (quebec) => `L’impôt pour toute l’année. Entrez l’impôt déjà retenu sur votre paie (${quebec ? 'case 22 du feuillet T4 et case E du relevé 1' : 'case 22 du feuillet T4'}) pour savoir si vous recevrez un remboursement.`,
    owing: (day) => `On a retenu moins d’impôt pendant l’année que ce que vous devez. Voici la différence, à payer au plus tard le ${day}.`,
    refund: 'On a retenu plus d’impôt pendant l’année que ce que vous devez. Voici la différence, qui vous est remboursée.',
  },
  result: { owing: 'Solde à payer', refund: 'Remboursement' },
  // L’impôt de l’année, et les cotisations dues avec lui sur un revenu de travail autonome, nommées quand il y en a
  owed: (contributions, quebec) => (contributions ? `Votre impôt et vos cotisations au ${quebec ? 'RRQ' : 'RPC'} pour l’année` : 'Votre impôt pour l’année'),
  provName: (code) => PROVINCE_OF[code],
  announce: (label, amount) => `${label} : ${amount}.`,
  lowIncome: (code) => `Non comptée : la réduction d’impôt ${PROVINCE_OF[code]} pour les personnes à faible revenu. Si votre revenu est faible, votre impôt provincial peut être plus bas, parfois nul.`,
};
