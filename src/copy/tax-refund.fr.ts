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
  lede: 'Le retour d’impôt, c’est le remboursement que vous recevez quand l’impôt payé pendant l’année (surtout celui retenu sur votre paie) dépasse l’impôt que vous devez. Ce calculateur estime si vous en recevrez un ou si vous aurez un solde à payer en produisant votre déclaration. Au Québec, ce calcul additionne vos deux déclarations, fédérale et du Québec.',
  answer: (e) => `Par exemple, pour un salaire de ${e.pay} ${PROVINCE_IN[e.code]} sur lequel ${e.withheld} d’impôt ont été retenus en ${e.year}, ${e.kind === 'owing' ? `le solde à payer estimé est d’environ ${e.amount}` : e.kind === 'refund' ? `le remboursement estimé est d’environ ${e.amount}` : `l’impôt de l’année est d’environ ${e.amount}`}.`,
  form: {
    label: 'Votre situation fiscale',
    province: 'Province ou territoire',
    year: 'Année d’imposition',
    employment: 'Ce que vous avez gagné à votre emploi',
    employmentHint: 'avant impôt : case 14 du feuillet T4',
    employmentPh: (x: X) => `Par exemple ${x.examplePay}`,
    withheld: 'Impôt déjà retenu pendant l’année',
    withheldHint: 'case 22 du feuillet T4 et autres feuillets ; au Québec, ajoutez la case E du relevé 1',
    withheldPh: (x: X) => `Par exemple ${x.exampleWithheld}`,
    noT4: 'Le feuillet T4 est le document que votre employeur vous remet au plus tard à la fin de février. Au Québec, vous recevez aussi le relevé 1. Pas encore de feuillet T4 ? Votre dernier talon de paie de l’année indique votre salaire avant impôt et l’impôt retenu depuis janvier. Ces montants sont habituellement proches des cases 14 et 22 du feuillet T4. Au Québec, additionnez les lignes de l’impôt fédéral et de l’impôt du Québec.',
    groups: {
      income: { title: 'Autres revenus', hint: 'travail autonome, pension, prestations, placements' },
      deductions: { title: 'REER, CELIAPP et autres déductions', hint: 'argent versé dans ces deux comptes, cotisations syndicales, frais de garde, déménagement' },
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
      rrsp: { label: 'Cotisations à un REER', hint: 'l’argent que vous y avez versé, jusqu’au maximum déductible indiqué sur votre avis de cotisation (le résumé que l’ARC envoie après votre déclaration)' },
      fhsa: { label: 'Cotisations à un CELIAPP', hint: 'l’argent que vous y avez versé vous-même, pas les transferts d’un REER' },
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
    // L’impôt, plus le RPC ou le RRQ sur le revenu de travail autonome : « ce que vous devez », pas seulement « l’impôt ».
    owed: 'Ce que vous devez pour l’année',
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
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Le calcul vaut pour une seule personne : il ne tient pas compte d’un conjoint ni de personnes à charge. Il utilise les taux de l’ARC (Agence du revenu du Canada) et de Revenu Québec, vérifiés le ${x.ratesChecked}. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Ce qui est inclus, et ce qui ne l’est pas',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les deux comptes et l’effet d’une cotisation,
  // dits comme une information, jamais comme une consigne d’ouvrir un compte. Un court paragraphe par entrée ; les
  // phrases des comptes sont celles du site (./accounts.fr.ts).
  next: {
    title: 'Une cotisation à un REER ou à un CELIAPP peut réduire l’impôt que vous devez',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voir ce qu’une cotisation vous ferait économiser',
    // Une fonction, comme en anglais (./tax-refund.en.ts, next.body).
    body: () => [
      'Un REER est un compte d’épargne pour la retraite : l’argent est imposé quand vous le retirez. Un CELIAPP est un compte d’épargne pour une première habitation, et seuls les acheteurs d’une première habitation peuvent en ouvrir un.',
      'Si vous avez les droits nécessaires (le maximum que vous pouvez verser et déduire) et un revenu assez élevé pour payer de l’impôt, une cotisation versée au plus tard à la date limite qui s’applique à cette année réduit votre impôt de cette année-là. Vous obtenez alors un remboursement plus élevé ou un solde à payer moins élevé.',
    ],
  },
  faqTitle: 'Questions sur le remboursement',
  faq: (x: X) => [
    { q: 'Comment mon retour d’impôt est-il calculé ?', a: '<p>Votre remboursement est l’impôt déjà retenu sur votre paie ou votre pension (case 22 de votre feuillet T4 et cases semblables), moins l’impôt que vous devez pour l’année. Si on a retenu plus que ce que vous devez, on vous rembourse la différence. Si on a retenu moins, vous devez la différence : c’est un solde à payer. Les travailleurs autonomes paient aussi des cotisations au RPC ou au RRQ sur ce qu’ils gagnent.</p>' },
    { q: `Quand vais-je recevoir mon remboursement d’impôt de ${x.year} ?`, a: `<p>L’ARC indique qu’elle traite une déclaration transmise par voie électronique dans les ${x.times.craOnlineWeeks} semaines, si elle la reçoit au plus tard à la date d’échéance (dans les ${x.times.craNonResidentWeeks} semaines pour les non-résidents et les déclarants internationaux). Une déclaration papier prend plus de temps : l’ARC donne le délai actuel sur sa page des délais de traitement. Le remboursement est versé dans votre compte bancaire si le dépôt direct est en place avant que vous produisiez votre déclaration, et par chèque sinon. La déclaration de ${x.year} doit être produite au plus tard le ${x.due}, ou le ${x.dueSelfEmployed} si vous ou votre époux ou conjoint de fait êtes travailleur autonome. Tout solde à payer doit quand même être réglé au plus tard le ${x.dueDay}. <a href="${x.L('/blog/tax-filing-deadline/')}">Toutes les dates de production, et le coût d’un retard</a>.</p>` },
    { q: `Quand vais-je recevoir mon retour d’impôt du Québec ?`, a: `<p>Revenu Québec vise à verser un remboursement dans les ${x.times.rqOnlineDays} jours si vous transmettez votre déclaration par Internet, et dans les ${x.times.rqMailDays} jours si vous l’envoyez par la poste. Il commence à traiter les déclarations au début du mois de mars. Il vous demande donc d’attendre le début d’avril avant de communiquer avec lui, même si vous avez produit votre déclaration en janvier, et ${x.times.rqLateWaitWeeks} semaines pour une déclaration produite après le 31 mars. Votre remboursement fédéral est versé séparément par l’ARC.</p>` },
    { q: `Pourquoi mon remboursement d’impôt prend-il plus de temps ?`, a: '<p>Selon l’ARC, un remboursement peut prendre plus de temps si :</p><ul><li>votre déclaration est sélectionnée pour un examen plus détaillé ;</li><li>vous produisez plusieurs déclarations, une déclaration de faillite ou la déclaration d’une personne décédée ;</li><li>l’ARC vous a demandé, à vous ou à votre représentant autorisé, plus de renseignements ou de documents.</li></ul><p>S’il n’est pas arrivé dans le délai de traitement, vous pouvez en vérifier l’état dans Mon dossier, le service en ligne de l’ARC.</p>' },
    { q: 'Pourquoi mon remboursement est-il plus petit que l’économie d’impôt de mon REER ?', a: `<p>Le REER réduit l’impôt que vous devez. Votre remboursement dépend aussi de l’impôt que votre employeur a retenu sur votre paie. Si on a retenu trop peu pendant l’année, une partie de l’économie d’impôt du REER sert d’abord à combler ce manque. <a href="${x.L('/blog/rrsp-tax-refund/')}">Ce qu’une cotisation REER fait économiser, selon le revenu</a>.</p>` },
    { q: 'Qu’est-ce que cet estimateur ne prend pas en compte ?', a: '<p>Il ne tient pas compte :</p><ul><li>des crédits pour époux ou conjoint de fait et pour personnes à charge ;</li><li>du crédit pour la TPS/TVH, de l’Allocation canadienne pour les travailleurs (qui augmente le remboursement des travailleurs à faible revenu) et d’autres prestations ;</li><li>du remboursement des prestations de la Sécurité de la vieillesse ou de l’assurance-emploi exigé aux revenus plus élevés ;</li><li>de la plupart des crédits propres à une province et des crédits pour impôt étranger ;</li><li>des dividendes non déterminés et de l’impôt minimum de remplacement ;</li><li>au Québec, des cotisations au RQAP sur le revenu de travail autonome et de la cotisation au Fonds des services de santé sur les revenus autres que d’emploi (jusqu’à ' + x.healthFundMax + ') ;</li><li>des réductions d’impôt pour les personnes à faible revenu de Terre-Neuve-et-Labrador, de la Nouvelle-Écosse et du Nouveau-Brunswick.</li></ul><p>Les crédits provinciaux pour âge, pour revenu de pension, pour personnes handicapées et pour frais médicaux sont estimés avec les montants fédéraux. Le résultat est donc une estimation proche de la réalité : votre déclaration de revenus donne les montants exacts.</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Calculateur de REER' },
    { href: '/blog/rrsp-tax-refund/', label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: '/fhsa-calculator/', label: 'Calculateur de CELIAPP' },
    { href: '/blog/how-to-reduce-taxes-canada/', label: 'Comment réduire votre impôt' },
    { href: '/blog/rrsp-tfsa-fhsa-limits/', label: 'Plafonds et dates limites du REER, du CELI et du CELIAPP' },
    { href: '/blog/tax-filing-deadline/', label: 'La date limite d’impôt' },
  ],
  // La bande de fin, à côté du bouton de parrainage : l’effet d’une cotisation sur une déclaration, avec sa condition.
  cta: {
    title: 'L’effet d’une cotisation à un REER ou à un CELIAPP sur votre déclaration',
    body: 'Si vous avez les droits nécessaires, la cotisation est soustraite de votre revenu avant le calcul de l’impôt. Vous devez alors moins d’impôt pour l’année, ce qui donne un remboursement plus élevé ou un solde à payer moins élevé.',
  },
};

export const frScript: ScriptCopy = {
  filled: 'Votre revenu et votre province viennent de ce que vous avez entré plus tôt pendant cette visite. Ajoutez l’impôt déjà retenu sur votre paie pour voir votre remboursement.',
  example: (e) => `Un salaire de ${e.pay} ${PROVINCE_IN[e.code]}${e.withheld ? `, ${e.withheld} d’impôt retenu` : ''}, en ${e.year}.`,
  rrsp: (amount, max) => `On suppose que votre maximum déductible au titre des REER couvre ${amount}. Une seule année en ajoute au plus ${max} : un tel montant n’est possible qu’avec des droits inutilisés des années précédentes.`,
  fhsaCut: (firstYear, most, year) => `Le CELIAPP existe depuis ${firstYear} : personne ne peut y avoir versé plus de ${most} à la fin de ${year}. C’est le maximum déductible pour ${year}, alors nous avons utilisé ${most}.`,
  fhsaCarry: (annual, most) => `Plus de ${annual} n’est possible qu’avec des droits de participation que vous n’avez pas utilisés une année précédente (au plus ${most} en une année), ou avec des cotisations d’années précédentes que vous n’avez pas encore déduites.`,
  added: (n) => (n === 1 ? '1 ajout' : `${n} ajouts`),
  label: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer estimé', refund: 'Remboursement estimé' },
  peek: { tax: (year) => `Impôt pour ${year}`, owing: 'Solde à payer', refund: 'Remboursement estimé' },
  // La phrase sous le montant dit ce qu’est ce montant.
  sub: {
    tax: (quebec) => `C’est l’impôt pour toute l’année. Entrez l’impôt déjà retenu sur votre paie (${quebec ? 'case 22 de votre feuillet T4 et case E de votre relevé 1' : 'case 22 de votre feuillet T4'}) pour savoir si vous recevrez un remboursement.`,
    owing: (day) => `On a retenu moins d’impôt pendant l’année que ce que vous devez. Ce montant est la différence, à payer au plus tard le ${day}.`,
    refund: 'On a retenu plus d’impôt pendant l’année que ce que vous devez. Ce montant est la différence, qui vous est remboursée.',
  },
  result: { owing: 'Solde à payer', refund: 'Remboursement' },
  provName: (code) => PROVINCE_OF[code],
  announce: (label, amount) => `${label} : ${amount}.`,
  lowIncome: (code) => `Si votre revenu est faible, la réduction d’impôt pour les personnes à faible revenu ${PROVINCE_OF[code]} peut diminuer encore votre impôt provincial, parfois jusqu’à zéro. Cette estimation n’en tient pas compte.`,
};
