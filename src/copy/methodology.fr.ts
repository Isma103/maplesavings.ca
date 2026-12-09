// Version française de ./methodology.en.ts. Les sources portent le nom que leur donnent l’ARC, Revenu Québec
// et le ministère des Finances de l’Ontario dans leurs pages en français; les montants et les lignes portent
// leur nom officiel (montant personnel de base, montant canadien pour emploi, abattement du Québec
// remboursable, déduction pour travailleur, contribution-santé de l’Ontario). Aucun chiffre n’est écrit
// ici : ils viennent tous de la page, déjà en français.
//   : espace insécable avant « : ; ? ! % $ », dans les « » et entre un nombre et son unité.
import type { Copy, MethodologyArgs } from './methodology.en';
type X = MethodologyArgs;

export const fr: Copy = {
  title: (x) => `Calcul de l’impôt ${x.year} : méthode et sources`,
  description: (x) => `Comment MapleSavings calcule l’impôt de ${x.year} au Canada et au Québec : sources officielles, étapes du calcul, ce qui est inclus ou non, et nos tests.`,
  h1: 'Notre méthode de calcul',
  eyebrow: 'Méthodologie',
  intro: (x) => `Tous les calculateurs de MapleSavings utilisent le même moteur de calcul de l’impôt. Cette page présente ses sources, les étapes qu’il suit, ce qu’il modélise, ce qu’il laisse de côté et la façon dont nous le testons. Les chiffres ont été vérifiés auprès des sources officielles pour la dernière fois le ${x.ratesChecked}.`,
  sources: {
    h: 'Sources',
    items: (x: X) => [
      `<strong>Paliers et taux d’imposition, de ${x.firstYear} à ${x.year} :</strong> page de l’ARC « Taux d’imposition et tranches de revenu » et, pour le Québec, Revenu Québec.`,
      `<strong>Montants personnels de base et montants des crédits fédéraux :</strong> formulaires TD1 de l’ARC pour ${x.year} (Déclaration des crédits d’impôt personnels) et tables des retenues sur la paie de l’ARC (T4032).`,
      '<strong>RPC, RPC2 et assurance-emploi :</strong> pages de l’ARC sur les taux de cotisation. <strong>RRQ et RQAP :</strong> tableaux des taux de Revenu Québec.',
      `<strong>Surtaxe, contribution-santé et réduction d’impôt de l’Ontario :</strong> T4032ON de l’ARC, janvier ${x.year}. <strong>Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR) :</strong> Perspectives économiques et revue financière de l’Ontario ${x.year}.`,
      `<strong>Réduction d’impôt de la Colombie-Britannique :</strong> T4032BC de l’ARC, janvier ${x.year}. <strong>Déduction pour travailleur (Québec) :</strong> Revenu Québec.`,
      '<strong>Plafonds du REER et du CELI :</strong> page de l’ARC « Plafonds des CD, des PD, des REER, des RPDB, des RVDAA, des CELI, MGAP et le MSGAP ».',
    ],
  },
  steps: {
    h: 'Les étapes d’un calcul',
    items: (x: X) => [
      `<strong>Retenues à la source.</strong> Cotisations au RPC ou au RRQ sur le revenu d’emploi de ${x.cppFrom} à ${x.cppTo} (${x.cppRate}, ou ${x.qppRate} pour le RRQ au Québec), RPC2 à ${x.cpp2Rate} jusqu’à ${x.cpp2To}, assurance-emploi à ${x.eiRate} jusqu’à ${x.eiMax} (${x.eiQuebecRate} au Québec) et RQAP à ${x.qpipRate} jusqu’à ${x.qpipMax} au Québec.`,
      '<strong>Revenu net.</strong> Le revenu total, moins les déductions pour REER, pour CELIAPP et les autres déductions, moins la partie bonifiée des cotisations au RPC ou au RRQ et le RPC2, qui sont déductibles. La moitié d’un gain en capital est incluse.',
      `<strong>Impôt fédéral.</strong> Les paliers d’imposition appliqués au revenu imposable, moins les crédits d’impôt non remboursables au taux le plus bas : le montant personnel de base (${x.bpaMax}, réduit à ${x.bpaMin} entre ${x.bpaFrom} et ${x.bpaTo}), le montant canadien pour emploi (${x.employmentAmount}) et la partie de base des cotisations au RPC ou au RRQ, à l’assurance-emploi et au RQAP. Les résidents du Québec ont ensuite droit à l’abattement du Québec remboursable de ${x.abatement}.`,
      '<strong>Impôt provincial ou territorial.</strong> Les paliers d’imposition, moins le montant personnel de base et les crédits pour le RPC et l’assurance-emploi au taux le plus bas, plus les règles propres à chaque province, décrites plus bas.',
      `<strong>Économies et taux marginaux.</strong> L’économie d’impôt d’une cotisation est l’impôt avant la cotisation moins l’impôt après : les changements de palier, les surtaxes et les réductions graduelles sont donc pris en compte. Les taux marginaux sont mesurés de la même façon, sur les ${x.step} de revenu suivants.`,
    ],
  },
  provinces: {
    h: 'Règles propres aux provinces qui sont incluses',
    items: (x: X) => [
      `<strong>${x.ON} :</strong> surtaxe (${x.surtaxLow} de l’impôt de base de l’Ontario au-delà de ${x.surtaxLowOver}, et ${x.surtaxHigh} au-delà de ${x.surtaxHighOver}), contribution-santé de l’Ontario, réduction d’impôt de l’Ontario, crédit CIPFR (personne seule).`,
      `<strong>${x.QC} :</strong> abattement du Québec remboursable de ${x.abatement} (impôt fédéral), RRQ et RQAP, déduction pour travailleur (jusqu’à ${x.workerMax}), aucun crédit provincial pour le RRQ, l’assurance-emploi ou le RQAP.`,
      `<strong>${x.BC} :</strong> réduction d’impôt de la Colombie-Britannique (jusqu’à ${x.bcMax}). <strong>${x.MB} :</strong> réduction graduelle du montant personnel de base de ${x.mbFrom} à ${x.mbTo}. <strong>${x.YT} :</strong> réduction graduelle du montant personnel de base calquée sur la réduction fédérale, et montant canadien pour emploi. <strong>${x.PE} :</strong> réduction d’impôt pour les personnes à faible revenu, pour une personne seule de ${x.peiAge} ans ou plus (${x.peiBase}, plus ${x.peiSenior} à ${x.seniorAge} ans ou plus, moins ${x.peiRate} du revenu net au-delà de ${x.peiOver}).`,
      '<strong>Ordre des crédits :</strong> nous suivons l’ordre des formulaires provinciaux 428, soit les crédits non remboursables (y compris les dons), puis la surtaxe de l’Ontario, puis le crédit d’impôt pour dividendes, puis les réductions pour faible revenu, puis la contribution-santé de l’Ontario, qu’aucun crédit ne peut réduire.',
    ],
  },
  omitted: {
    h: 'Ce que les estimations laissent de côté',
    items: (x: X) => [
      'Les crédits pour époux ou conjoint de fait, pour personne à charge, pour aidant naturel et les autres crédits familiaux ; le crédit pour la TPS/TVH, l’allocation canadienne pour enfants, l’allocation canadienne pour les travailleurs et les autres prestations ; le remboursement des prestations de la Sécurité de la vieillesse ou de l’assurance-emploi à revenu élevé.',
      'Les réductions pour faible revenu des provinces autres que l’Ontario, la Colombie-Britannique et l’Île-du-Prince-Édouard, et la plupart des crédits propres aux provinces.',
      'Votre maximum déductible au titre des REER. Les nouveaux droits de cotisation viennent du revenu gagné de l’année précédente : nous ne pouvons donc pas les calculer à partir de votre salaire de cette année. Entrez le maximum indiqué sur votre avis de cotisation pour plafonner la déduction ; sinon, les économies liées au REER supposent que vous avez assez de droits de cotisation.',
      `Dans l’estimateur de remboursement d’impôt : les crédits provinciaux en raison de l’âge, pour revenu de pension, pour personnes handicapées et pour frais médicaux sont estimés avec les montants fédéraux ; les crédits pour frais de scolarité sont le crédit fédéral et le crédit de ${x.qcTuition} du Québec (les crédits pour frais de scolarité des autres provinces et les reports ne sont pas modélisés) ; les crédits pour dons utilisent les taux propres à chaque gouvernement, fédéral, provincial ou territorial, dont le taux de ${x.abDonation} de l’Alberta sur les premiers ${x.donationBand} et les taux plus élevés du fédéral, de la Colombie-Britannique et du Québec sur le revenu imposé au palier le plus élevé (la tranche du Québec utilise le revenu imposable fédéral, une approximation), et les dons sont plafonnés à ${x.giftsCap} du revenu net ; les dividendes autres que des dividendes déterminés, les crédits pour impôt étranger, l’impôt minimum de remplacement et les cotisations au RQAP sur le revenu de travail autonome au Québec ne sont pas modélisés.`,
      `Tout suppose une seule personne, qui produit sa déclaration seule et réside dans une seule province le ${x.yearEnd}.`,
    ],
    after: 'Pour la plupart des salariés, ces omissions changent peu le résultat, mais c’est votre avis de cotisation qui a le dernier mot.',
  },
  tests: {
    h: 'Comment nous le testons',
    p: (x) => `Le moteur est soumis à des tests automatiques fondés sur des scénarios calculés à la main : les maximums des retenues sur la paie comparés aux maximums publiés par l’ARC et Revenu Québec, l’impôt total à ${x.testLow} et à ${x.testHigh} en Ontario et à ${x.testHigh} au Québec, des déductions qui chevauchent deux paliers, les taux marginaux les plus élevés en Ontario (${x.onTop}), au Québec et en Alberta, et chacune des règles provinciales ci-dessus. Une vérification distincte a comparé le moteur aux formules de calcul des retenues sur la paie de l’ARC. Chaque modification doit réussir ces tests avant d’être mise en ligne.`,
    contact: 'Vous avez repéré une erreur ? Écrivez-nous et nous la vérifierons à la source.',
  },
};
