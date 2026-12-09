// Version française de ./methodology.en.ts. Les sources portent le nom que leur donnent l’ARC, Revenu Québec
// et le ministère des Finances de l’Ontario dans leurs pages en français; les montants et les lignes portent
// leur nom officiel (montant personnel de base, montant canadien pour emploi, abattement du Québec
// remboursable, déduction pour travailleur, contribution-santé de l’Ontario). Aucun chiffre n’est écrit
// ici : ils viennent tous de la page, déjà en français.
//   : espace insécable avant « : ; ? ! % $ », dans les « » et entre un nombre et son unité.
import type { Copy, MethodologyArgs } from './methodology.en';
type X = MethodologyArgs;

/** La page officielle de chaque source, en français (vérifiées le 8 décembre 2026; docs/TAX-SOURCES.md). La Loi du
 *  Manitoba est bilingue : le même document sert les deux langues. */
const SRC = {
  rates: 'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/toutes-annees.html',
  rqRates: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/',
  mbAct: 'https://web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10',
  td1: 'https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/td1-declarations-credits-impot-personnels.html',
  t4032: 'https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4032-tables-retenues-paie.html',
  cpp: 'https://www.canada.ca/fr/agence-revenu/services/impot/entreprises/sujets/retenues-paie/retenues-paie-cotisations/regime-pensions-canada-rpc/taux-cotisations-rpc-maximums-exemptions.html',
  ei: 'https://www.canada.ca/fr/agence-revenu/services/impot/entreprises/sujets/retenues-paie/retenues-paie-cotisations/assurance-emploi-ae/taux-cotisation-a-ae-maximums.html',
  qpp: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/payer-ou-etre-rembourse/paiement-des-cotisations/cotisations-du-salarie/cotisation-du-salarie-au-regime-de-rentes-du-quebec/',
  qpip: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/payer-ou-etre-rembourse/paiement-des-cotisations/cotisations-du-salarie/cotisation-du-salarie-au-regime-quebecois-dassurance-parentale/',
  t4032on: 'https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4032-tables-retenues-paie/t4032on-jan.html',
  lift: 'https://www.ontario.ca/fr/page/credit-dimpot-pour-les-travailleurs-faible-revenu',
  t4032bc: 'https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4032-tables-retenues-paie/t4032bc-jan.html',
  td1ns2024: 'https://www.canada.ca/content/dam/cra-arc/formspubs/pbg/td1ns/td1ns-24f.pdf',
  workers: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/comment-remplir-votre-declaration-de-revenus/aide-par-ligne/201-a-260-revenu-net/ligne-201/',
  limits: 'https://www.canada.ca/fr/agence-revenu/services/impot/administrateurs-regimes-enregistres/fesp/plafonds-cd-reer-rpdb-celi-mgap.html',
};
const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;

export const fr: Copy = {
  title: (x) => `Calcul de l’impôt ${x.year} : méthode et sources`,
  description: (x) => `Comment MapleSavings calcule l’impôt de ${x.year} au Canada et au Québec : sources officielles, étapes du calcul, ce qui est inclus ou non, et nos tests.`,
  h1: 'Notre méthode de calcul',
  eyebrow: 'Méthodologie',
  intro: (x) => `Tous les calculateurs de MapleSavings utilisent le même moteur de calcul de l’impôt. Cette page présente ses sources, les étapes qu’il suit, ce qu’il modélise, ce qu’il laisse de côté et la façon dont nous le testons. Les chiffres ont été vérifiés auprès des sources officielles pour la dernière fois le ${x.ratesChecked}.`,
  sources: {
    h: 'Sources',
    items: (x: X) => [
      `<strong>Paliers et taux d’imposition, de ${x.firstYear} à ${x.year} :</strong> page de l’ARC ${a(SRC.rates, '« Taux d’imposition et tranches de revenu »')} et, pour le Québec, les ${a(SRC.rqRates, 'taux d’imposition')} de Revenu Québec. Le <strong>${x.MB}</strong> fait exception : sa ${a(SRC.mbAct, 'Loi de l’impôt sur le revenu')}, au paragraphe 4.1(2), fixe ses seuils à ${x.mbLow} et à ${x.mbHigh} à compter de l’année d’imposition ${x.mbSince}, sans indexation, et ce sont eux que nous utilisons. La page de l’ARC pour 2026 montre plutôt des montants indexés.`,
      `<strong>Montants personnels de base et montants des crédits fédéraux :</strong> ${a(SRC.td1, `formulaires TD1 de l’ARC pour ${x.year}`)} (Déclaration des crédits d’impôt personnels) et ${a(SRC.t4032, 'tables des retenues sur la paie de l’ARC (T4032)')}.`,
      `<strong>RPC, RPC2 et assurance-emploi :</strong> pages de l’ARC sur les ${a(SRC.cpp, 'taux de cotisation au RPC')} et les ${a(SRC.ei, 'taux de cotisation à l’assurance-emploi')}. <strong>RRQ et RQAP :</strong> pages de Revenu Québec sur la ${a(SRC.qpp, 'cotisation du salarié au RRQ')} et la ${a(SRC.qpip, 'cotisation du salarié au RQAP')}.`,
      `<strong>Surtaxe, contribution-santé et réduction d’impôt de l’Ontario :</strong> ${a(SRC.t4032on, `T4032ON de l’ARC, janvier ${x.year}`)}. <strong>Crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu (CIPFR) :</strong> page du gouvernement de l’Ontario sur le ${a(SRC.lift, 'crédit d’impôt pour les travailleurs à faible revenu')}.`,
      `<strong>Réduction d’impôt de la Colombie-Britannique :</strong> ${a(SRC.t4032bc, `T4032BC de l’ARC, janvier ${x.year}`)}. <strong>Déduction pour travailleur (Québec) :</strong> Revenu Québec, ${a(SRC.workers, 'ligne 201 de la déclaration du Québec')}. <strong>Montant personnel de base de la ${x.NS} pour ${x.nsYear} :</strong> ${a(SRC.td1ns2024, `formulaire TD1NS de l’ARC pour ${x.nsYear}`)}.`,
      `<strong>Plafonds du REER et du CELI :</strong> page de l’ARC ${a(SRC.limits, '« Plafonds des CD, des PD, des REER, des RPDB, des RVDAA, des CELI, MGAP et le MSGAP »')}.`,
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
      `<strong>${x.QC} :</strong> abattement du Québec remboursable de ${x.abatement} (impôt fédéral), RRQ et RQAP, déduction pour travailleur (${x.workerRate} des revenus d’emploi et des revenus nets de travail autonome, jusqu’à ${x.workerMax}), aucun crédit provincial pour le RRQ, l’assurance-emploi ou le RQAP.`,
      `<strong>${x.BC} :</strong> réduction d’impôt de la Colombie-Britannique (jusqu’à ${x.bcMax}).`,
      `<strong>${x.MB} :</strong> réduction graduelle du montant personnel de base de ${x.mbFrom} à ${x.mbTo}.`,
      `<strong>${x.NS} :</strong> pour ${x.nsYear}, un montant personnel de base de ${x.nsBase}, plus un supplément d’au plus ${x.nsSupplement} qui diminue de ${x.nsRate} du revenu imposable au-delà de ${x.nsFrom} et disparaît à ${x.nsTo}.`,
      `<strong>${x.YT} :</strong> réduction graduelle du montant personnel de base calquée sur la réduction fédérale, et montant canadien pour emploi.`,
      `<strong>${x.PE} :</strong> réduction d’impôt pour les personnes à faible revenu, pour une personne seule de ${x.peiAge} ans ou plus (${x.peiBase}, plus ${x.peiSenior} à ${x.seniorAge} ans ou plus, moins ${x.peiRate} du revenu net au-delà de ${x.peiOver}).`,
      '<strong>Ordre des crédits :</strong> nous suivons l’ordre des formulaires provinciaux 428, soit les crédits non remboursables (y compris les dons), puis la surtaxe de l’Ontario, puis le crédit d’impôt pour dividendes, puis les réductions pour faible revenu, puis la contribution-santé de l’Ontario, qu’aucun crédit ne peut réduire.',
    ],
  },
  omitted: {
    h: 'Ce que les estimations laissent de côté',
    items: (x: X) => [
      'Les crédits pour époux ou conjoint de fait, pour personne à charge, pour aidant naturel et les autres crédits familiaux ; le crédit pour la TPS/TVH, l’allocation canadienne pour enfants, l’allocation canadienne pour les travailleurs et les autres prestations ; le remboursement des prestations de la Sécurité de la vieillesse ou de l’assurance-emploi à revenu élevé.',
      `Les réductions pour faible revenu des provinces autres que l’Ontario, la Colombie-Britannique et l’Île-du-Prince-Édouard (à ${x.NL}, en ${x.NS} et au ${x.NB}, les calculateurs le signalent quand votre revenu est assez bas pour qu’elles s’appliquent), et la plupart des crédits propres aux provinces.`,
      'Votre maximum déductible au titre des REER. Les nouveaux droits de cotisation viennent du revenu gagné de l’année précédente : nous ne pouvons donc pas les calculer à partir de votre salaire de cette année. Entrez le maximum indiqué sur votre avis de cotisation pour plafonner la déduction ; sinon, les économies liées au REER supposent que vous avez assez de droits de cotisation.',
      `Dans l’estimateur de remboursement d’impôt : les crédits provinciaux en raison de l’âge, pour revenu de pension, pour personnes handicapées et pour frais médicaux sont estimés avec les montants fédéraux ; les crédits pour frais de scolarité sont le crédit fédéral et le crédit de ${x.qcTuition} du Québec (les crédits pour frais de scolarité des autres provinces et les reports ne sont pas modélisés) ; les crédits pour dons utilisent les taux propres à chaque gouvernement, fédéral, provincial ou territorial, dont le taux de ${x.abDonation} de l’Alberta sur les premiers ${x.donationBand} et les taux plus élevés du fédéral, de la Colombie-Britannique et du Québec sur le revenu imposé au palier le plus élevé (la tranche du Québec utilise le revenu imposable fédéral, une approximation), et les dons sont plafonnés à ${x.giftsCap} du revenu net ; les dividendes autres que des dividendes déterminés, les crédits pour impôt étranger, l’impôt minimum de remplacement et, au Québec, les cotisations au RQAP sur le revenu de travail autonome et la cotisation au Fonds des services de santé sur les revenus autres que d’emploi (jusqu’à ${x.qcHealthFundMax}) ne sont pas modélisés.`,
      `Tout suppose une seule personne, qui produit sa déclaration seule et réside dans une seule province le ${x.yearEnd}.`,
    ],
    after: 'Pour la plupart des salariés, ces omissions changent peu le résultat, mais c’est votre avis de cotisation qui a le dernier mot.',
  },
  tests: {
    h: 'Comment nous le testons',
    p: (x) => `Le moteur est soumis à des tests automatiques fondés sur des scénarios calculés à la main : les maximums des retenues sur la paie comparés aux maximums publiés par l’ARC et Revenu Québec, l’impôt total à ${x.testLow} et à ${x.testHigh} en Ontario et à ${x.testHigh} au Québec, des déductions qui chevauchent deux paliers, les taux marginaux les plus élevés en Ontario (${x.onTop}), au Québec et en Alberta, et chacune des règles provinciales ci-dessus. Une vérification distincte a comparé le moteur aux formules de calcul des retenues sur la paie de l’ARC. Chaque modification doit réussir ces tests avant d’être mise en ligne.`,
    contact: (x) => `Vous avez repéré une erreur ? Écrivez-nous à <a href="mailto:${x.email}">${x.email}</a> et nous la vérifierons à la source.`,
  },
};
