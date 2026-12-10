// The official pages the guides link under "Sources" (src/components/GuideSources.astro), in each language
// (audit 2026-12-08, F01/TS-03: sources were named but never linked). Every address below was fetched on
// SOURCES_READ and answered 200 with the title given here; a French guide links the French page, which
// each English page names as its own translation. Labels are the pages' own titles.
// Revenu Québec answered an automated read on 2026-12-08 (its pages sometimes return 403 to scripts).
// Manitoba's Income Tax Act is one bilingual PDF, so both languages link the same file.
import type { Lang } from '../lib/i18n';

/** The day every page below was read, YYYY-MM-DD, unless its entry gives its own `read` day. Change it only after
 *  reading them again. */
export const SOURCES_READ = '2026-12-08';
/** The pages added for the filing-deadline guide (src/pages/blog/tax-filing-deadline.astro) and the 2027 bracket
 *  guide, read later; the CRA's rates page, Revenu Québec's and Manitoba's Act were read again that day for the 2027
 *  guide (docs/TAX-SOURCES.md, wave 3). */
const DEADLINES_READ = '2026-12-09';

export type SourceId =
  | 'rrspDates' | 'rrspLimit' | 'rrspWhere' | 'rrspUnused' | 'rrspOver' | 'rrspClaim' | 'rrsp71' | 't4040' | 'line20800'
  | 'withdrawalRates' | 't1213' | 'hbp' | 'fhsa' | 'fhsaDeduct' | 'fhsaContrib' | 'fhsaOpen' | 'fhsaWithdraw' | 'fhsaClose'
  | 'limits' | 'tfsaWhat' | 'tfsaContrib' | 'tfsaTax' | 'rates' | 'mbAct' | 'rqRates' | 'rq214' | 'login'
  | 'line21200' | 'line21400' | 'line21900' | 'line32300' | 'tuitionCarry' | 'medical' | 'line34900' | 'line31260'
  | 'line30000' | 'gstCredit' | 'cwb'
  | 'dueDates' | 'deadlines2027' | 'infoReturns' | 'ita150' | 'rqDeadline' | 'instalments' | 'instalmentsWho' | 'netfile' | 'lateFiling' | 'ita162' | 'prescribed'
  // The 2027 bracket guide (src/lib/tax/brackets-2027.ts), read 2026-12-09
  | 'indexation2027' | 't4127jan2027' | 'rqChanges2027';

/** `read`: the day this page was read, when it is not SOURCES_READ. */
export interface Source { org: string; label: string; href: string; read?: string }

const CRA_EN = 'https://www.canada.ca/en/revenue-agency/services';
const CRA_FR = 'https://www.canada.ca/fr/agence-revenu/services';
const LINES_EN = `${CRA_EN}/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses`;
const LINES_FR = `${CRA_FR}/impot/particuliers/sujets/tout-votre-declaration-revenus/declaration-revenus/remplir-declaration-revenus/deductions-credits-depenses`;
const RRSP_EN = `${CRA_EN}/tax/individuals/topics/rrsps-related-plans`;
const RRSP_FR = `${CRA_FR}/impot/particuliers/sujets/reer-regimes-connexes`;
const FHSA_EN = `${CRA_EN}/tax/individuals/topics/first-home-savings-account`;
const FHSA_FR = `${CRA_FR}/impot/particuliers/sujets/compte-epargne-libre-impot-achat-premiere-propriete`;
const TFSA_EN = `${CRA_EN}/tax/individuals/topics/tax-free-savings-account`;
const TFSA_FR = `${CRA_FR}/impot/particuliers/sujets/compte-epargne-libre-impot`;
const MB_ACT = 'https://web2.gov.mb.ca/laws/statutes/ccsm/_pdf.php?cap=i10';
const INST_EN = `${CRA_EN}/payments/payments-cra/individual-payments/income-tax-instalments`;
const INST_FR = `${CRA_FR}/paiements/paiements-arc/paiements-particuliers/impots-acomptes-provisionnels`;
const R = DEADLINES_READ;

const en: Record<SourceId, Source> = {
  rrspDates: { org: 'CRA', label: 'Important dates for RRSPs, HBP, LLP, FHSAs and more', href: `${RRSP_EN}/important-dates-rrsp-rrif-rdsp.html`, read: R },
  rrspLimit: { org: 'CRA', label: 'How contributions affect your RRSP deduction limit', href: `${RRSP_EN}/contributing-a-rrsp-prpp/contributions-affect-your-rrsp-prpp-deduction-limit.html` },
  rrspWhere: { org: 'CRA', label: 'Where can you find your RRSP deduction limit', href: `${RRSP_EN}/contributing-a-rrsp-prpp/where-you-find-your-rrsp-prpp-deduction-limit.html` },
  rrspUnused: { org: 'CRA', label: 'What to do with unused RRSP, PRPP or SPP contributions', href: `${RRSP_EN}/contributing-a-rrsp-prpp/what-unused-rrsp-prpp-contributions.html` },
  rrspOver: { org: 'CRA', label: 'Excess contributions (going over your RRSP deduction limit)', href: `${RRSP_EN}/contributing-a-rrsp-prpp/what-happens-you-over-your-rrsp-prpp-deduction-limit.html` },
  rrspClaim: { org: 'CRA', label: 'How to claim your RRSP, PRPP or SPP contributions on your return', href: `${RRSP_EN}/contributing-a-rrsp-prpp/claim-your-rrsp-prpp-contributions-on-your-tax-return.html` },
  rrsp71: { org: 'CRA', label: 'RRSP options when you turn 71', href: `${RRSP_EN}/rrsp-options-when-you-turn-71.html` },
  t4040: { org: 'CRA', label: 'Guide T4040, RRSPs and Other Registered Plans for Retirement', href: `${CRA_EN}/forms-publications/publications/t4040.html` },
  line20800: { org: 'CRA', label: 'Line 20800 – RRSP deduction', href: `${LINES_EN}/line-20800-rrsp-deduction.html` },
  withdrawalRates: { org: 'CRA', label: 'Tax rates on withdrawals (RRSP)', href: `${RRSP_EN}/making-withdrawals/tax-rates-on-withdrawals.html` },
  t1213: { org: 'CRA', label: 'Form T1213, Request to Reduce Tax Deductions at Source', href: `${CRA_EN}/forms-publications/forms/t1213.html` },
  hbp: { org: 'CRA', label: 'The Home Buyers’ Plan: how to withdraw from your RRSP (and the 89-day rule)', href: `${RRSP_EN}/what-home-buyers-plan/withdraw-funds-rrsp-s-under-home-buyers-plan.html` },
  fhsa: { org: 'CRA', label: 'First Home Savings Account (FHSA)', href: `${CRA_EN}/tax/individuals/topics/first-home-savings-account.html` },
  fhsaDeduct: { org: 'CRA', label: 'Tax deductions for FHSA contributions', href: `${FHSA_EN}/tax-deductions-fhsa-contributions.html` },
  fhsaContrib: { org: 'CRA', label: 'Participating in your FHSAs', href: `${FHSA_EN}/contributing-your-fhsa.html` },
  fhsaOpen: { org: 'CRA', label: 'Opening your FHSAs', href: `${FHSA_EN}/opening-your-fhsas.html` },
  fhsaWithdraw: { org: 'CRA', label: 'Withdrawals and transfers out of your FHSAs', href: `${FHSA_EN}/withdrawals-transfers-out-your-fhsas.html` },
  fhsaClose: { org: 'CRA', label: 'Closing your FHSAs', href: `${FHSA_EN}/closing-your-fhsa.html` },
  limits: { org: 'CRA', label: 'MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE', href: `${CRA_EN}/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html` },
  tfsaWhat: { org: 'CRA', label: 'What is a TFSA', href: `${TFSA_EN}/what.html` },
  tfsaContrib: { org: 'CRA', label: 'Contributing to a TFSA', href: `${TFSA_EN}/contributing.html` },
  tfsaTax: { org: 'CRA', label: 'Owing tax on a TFSA', href: `${TFSA_EN}/owing-tax.html` },
  rates: { org: 'CRA', label: 'Current year tax rates and income brackets', href: `${CRA_EN}/tax/individuals/tax-rates-brackets/current-year.html`, read: R },
  mbAct: { org: 'Manitoba', label: 'The Income Tax Act (C.C.S.M. c. I10), s. 4.1: Manitoba’s brackets, which the CRA rates page lists differently', href: MB_ACT, read: R },
  rqRates: { org: 'Revenu Québec', label: 'Income Tax Rates', href: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/', read: R },
  rq214: { org: 'Revenu Québec', label: 'Line 214 – RRSP or PRPP/VRSP deduction', href: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/line-by-line-help/201-to-260-net-income/line-214/' },
  login: { org: 'CRA', label: 'Sign in to your CRA account (My Account)', href: `${CRA_EN}/e-services/cra-login-services.html` },
  line21200: { org: 'CRA', label: 'Line 21200 – Annual union, professional, or like dues', href: `${LINES_EN}/line-21200-annual-union-professional-like-dues.html` },
  line21400: { org: 'CRA', label: 'Line 21400 – Child care expenses', href: `${LINES_EN}/line-21400-child-care-expenses.html` },
  line21900: { org: 'CRA', label: 'Line 21900 – Moving expenses', href: `${LINES_EN}/line-21900-moving-expenses.html` },
  line32300: { org: 'CRA', label: 'Line 32300 – Your federal tuition amount', href: `${LINES_EN}/line-32300-your-tuition-education-textbook-amounts.html` },
  tuitionCarry: { org: 'CRA', label: 'Tuition: transfer or carry forward amount', href: `${LINES_EN}/line-32300-your-tuition-education-textbook-amounts/transferring-carrying-forward-amounts.html` },
  medical: { org: 'CRA', label: 'Lines 33099 and 33199 – Eligible medical expenses', href: `${LINES_EN}/lines-33099-33199-eligible-medical-expenses-you-claim-on-your-tax-return.html` },
  line34900: { org: 'CRA', label: 'Line 34900 – Donations and gifts', href: `${LINES_EN}/line-34900-donations-gifts.html` },
  line31260: { org: 'CRA', label: 'Line 31260 – Canada employment amount', href: `${LINES_EN}/line-31260-canada-employment-amount.html` },
  line30000: { org: 'CRA', label: 'Line 30000 – Basic personal amount', href: `${LINES_EN}/line-30000-basic-personal-amount.html` },
  gstCredit: { org: 'CRA', label: 'GST/HST credit – Overview', href: `${CRA_EN}/child-family-benefits/goods-services-tax-harmonized-sales-tax-gst-hst-credit.html` },
  cwb: { org: 'CRA', label: 'Canada workers benefit (CWB)', href: `${LINES_EN}/line-45300-canada-workers-benefit-cwb.html` },
  dueDates: { org: 'CRA', label: 'Due dates and payment dates – Personal income tax', href: `${CRA_EN}/tax/individuals/topics/important-dates-individuals.html`, read: R },
  deadlines2027: { org: 'CRA', label: '2027 Tax deadlines for Canadian businesses and self-employed individuals', href: 'https://www.canada.ca/en/services/taxes/resources-for-small-and-medium-businesses/2026-tax-deadlines-canadian-businesses-self-employed-individuals.html', read: R },
  infoReturns: { org: 'CRA', label: 'When to file information returns (T4 and T4A slips)', href: `${CRA_EN}/tax/businesses/topics/payroll/file-information-returns-slip-summaries/when-to-file.html`, read: R },
  ita150: { org: 'Justice Canada', label: 'Income Tax Act, section 150 (when a return is due)', href: 'https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-150.html', read: R },
  rqDeadline: { org: 'Revenu Québec', label: 'Deadline for Filing Your Income Tax Return', href: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/filing-your-income-tax-return/deadline-for-filing-your-income-tax-return/', read: R },
  instalments: { org: 'CRA', label: 'Payment due dates – Required tax instalments for individuals', href: `${INST_EN}/due-dates.html`, read: R },
  instalmentsWho: { org: 'CRA', label: 'Who has to pay – Required tax instalments for individuals', href: `${INST_EN}/who-pays-instalments.html`, read: R },
  netfile: { org: 'CRA', label: 'Tax software for filing personal taxes (NETFILE)', href: 'https://www.canada.ca/en/services/taxes/income-tax/personal-income-tax/how-file/tax-software.html', read: R },
  lateFiling: { org: 'CRA', label: 'Interest and penalties on late taxes – Personal income tax', href: `${CRA_EN}/tax/individuals/topics/about-your-tax-return/interest-penalties/late-filing-penalty.html`, read: R },
  ita162: { org: 'Justice Canada', label: 'Income Tax Act, section 162 (penalties for filing late)', href: 'https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-162.html', read: R },
  prescribed: { org: 'CRA', label: 'Interest rates for the first calendar quarter of 2027', href: `${CRA_EN}/tax/prescribed-interest-rates/2027-q1.html`, read: R },
  indexation2027: { org: 'CRA', label: 'Indexation adjustment for personal income tax and benefit amounts', href: `${CRA_EN}/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html`, read: R },
  t4127jan2027: { org: 'CRA', label: 'T4127-JAN Payroll Deductions Formulas - 124th Edition - Effective January 1, 2027', href: `${CRA_EN}/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html`, read: R },
  rqChanges2027: { org: 'Revenu Québec', label: 'Employers: Principal Changes for 2027', href: 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/', read: R },
};

const fr: Record<SourceId, Source> = {
  rrspDates: { org: 'ARC', label: 'Dates importantes pour REER, RAP, REEP, CELIAPP et plus', href: `${RRSP_FR}/dates-importantes-reer-reei-reep.html`, read: R },
  rrspLimit: { org: 'ARC', label: 'Effet de vos cotisations sur le maximum déductible au titre des REER', href: `${RRSP_FR}/cotiser-a-reer-a-rpac-a/effet-vos-cotisations-maximum-deductible-votre-reer-rpac.html` },
  rrspWhere: { org: 'ARC', label: 'Connaître le maximum déductible au titre des REER', href: `${RRSP_FR}/cotiser-a-reer-a-rpac-a/connaitre-maximum-deductible-votre-reer-rpac.html` },
  rrspUnused: { org: 'ARC', label: 'Quoi faire avec les cotisations inutilisées d’un REER, d’un RPAC ou d’un RPD', href: `${RRSP_FR}/cotiser-a-reer-a-rpac-a/quoi-faire-cotisations-inutilisees-reer-rpac.html` },
  rrspOver: { org: 'ARC', label: 'Cotisations excédentaires', href: `${RRSP_FR}/cotiser-a-reer-a-rpac-a/consequences-cotisations-excedentaires-a-votre-reer-rpac.html` },
  rrspClaim: { org: 'ARC', label: 'Comment déduire vos cotisations versées à un REER, à un RPAC ou à un RPD sur votre déclaration', href: `${RRSP_FR}/cotiser-a-reer-a-rpac-a/comment-deduire-vos-cotisations-versees-a-reer-a-rpac-a-votre-declaration-revenus.html` },
  rrsp71: { org: 'ARC', label: 'Options pour vos REER lorsque vous atteignez 71 ans', href: `${RRSP_FR}/options-vos-reer-lorsque-vous-atteignez-71-ans.html` },
  t4040: { org: 'ARC', label: 'Guide T4040, REER et autres régimes enregistrés pour la retraite', href: `${CRA_FR}/formulaires-publications/publications/t4040.html` },
  line20800: { org: 'ARC', label: 'Ligne 20800 – Déduction pour REER', href: `${LINES_FR}/ligne-20800-deduction-reer.html` },
  withdrawalRates: { org: 'ARC', label: 'Taux de retenue (retraits d’un REER)', href: `${RRSP_FR}/faire-retrait/taux-retenue.html` },
  t1213: { org: 'ARC', label: 'Formulaire T1213, Demande de réduction des retenues d’impôt à la source', href: `${CRA_FR}/formulaires-publications/formulaires/t1213.html` },
  hbp: { org: 'ARC', label: 'Le régime d’accession à la propriété : comment retirer des fonds de vos REER (et la règle des 89 jours)', href: `${RRSP_FR}/est-regime-accession-a-propriete/comment-retirer-fonds-reer-cadre-regime-accession-a-propriete.html` },
  fhsa: { org: 'ARC', label: 'Compte d’épargne libre d’impôt pour l’achat d’une première propriété (CELIAPP)', href: `${CRA_FR}/impot/particuliers/sujets/compte-epargne-libre-impot-achat-premiere-propriete.html` },
  fhsaDeduct: { org: 'ARC', label: 'Déductions fiscales pour les cotisations à un CELIAPP', href: `${FHSA_FR}/deductions-fiscales-cotisations-celiapp.html` },
  fhsaContrib: { org: 'ARC', label: 'Participer à vos CELIAPP', href: `${FHSA_FR}/cotiser-un-celiapp.html` },
  fhsaOpen: { org: 'ARC', label: 'Ouvrir vos CELIAPP', href: `${FHSA_FR}/ouvrir-vos-celiapp.html` },
  fhsaWithdraw: { org: 'ARC', label: 'Retraits et transferts de vos CELIAPP', href: `${FHSA_FR}/retraits-transferts-vos-celiapp.html` },
  fhsaClose: { org: 'ARC', label: 'Fermer vos CELIAPP', href: `${FHSA_FR}/fermer-votre-celiapp.html` },
  limits: { org: 'ARC', label: 'Plafonds des CD, des PD, des REER, des RPDB, des RVDAA, des CELI, MGAP et le MSGAP', href: `${CRA_FR}/impot/administrateurs-regimes-enregistres/fesp/plafonds-cd-reer-rpdb-celi-mgap.html` },
  tfsaWhat: { org: 'ARC', label: 'Qu’est-ce qu’un CELI', href: `${TFSA_FR}/quest-ce-celi.html` },
  tfsaContrib: { org: 'ARC', label: 'Cotiser à un CELI', href: `${TFSA_FR}/cotiser.html` },
  tfsaTax: { org: 'ARC', label: 'Devoir payer de l’impôt sur un CELI', href: `${TFSA_FR}/devoir-impot.html` },
  rates: { org: 'ARC', label: 'Taux d’imposition et tranches de revenu pour l’année en cours', href: `${CRA_FR}/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html`, read: R },
  mbAct: { org: 'Manitoba', label: 'Loi de l’impôt sur le revenu (C.P.L.M. c. I10), art. 4.1 : les paliers du Manitoba, que la page des taux de l’ARC présente autrement', href: MB_ACT, read: R },
  rqRates: { org: 'Revenu Québec', label: 'Taux d’imposition', href: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/', read: R },
  rq214: { org: 'Revenu Québec', label: 'Ligne 214 – Déduction pour REER ou RPAC/RVER', href: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/aide-par-ligne/201-a-260-revenu-net/ligne-214/' },
  login: { org: 'ARC', label: 'Se connecter à son compte de l’ARC (Mon dossier)', href: `${CRA_FR}/services-electroniques/services-ouverture-session-arc.html` },
  line21200: { org: 'ARC', label: 'Ligne 21200 – Cotisations annuelles syndicales, professionnelles et semblables', href: `${LINES_FR}/ligne-21200-cotisations-annuelles-syndicales-professionnelles-semblables.html` },
  line21400: { org: 'ARC', label: 'Ligne 21400 – Frais de garde d’enfants', href: `${LINES_FR}/ligne-21400-frais-garde-enfants.html` },
  line21900: { org: 'ARC', label: 'Ligne 21900 – Frais de déménagement', href: `${LINES_FR}/ligne-21900-frais-demenagement.html` },
  line32300: { org: 'ARC', label: 'Ligne 32300 – Vos frais de scolarité fédéraux', href: `${LINES_FR}/ligne-32300-vos-frais-scolarite-montant-relatif-etudes-montant-manuels.html` },
  tuitionCarry: { org: 'ARC', label: 'Frais de scolarité : transfert ou report', href: `${LINES_FR}/ligne-32300-vos-frais-scolarite-montant-relatif-etudes-montant-manuels/transfert-report.html` },
  medical: { org: 'ARC', label: 'Lignes 33099 et 33199 – Frais médicaux admissibles', href: `${LINES_FR}/lignes-33099-33199-frais-medicaux-admissibles-vous-pouvez-demander-votre-declaration-revenus.html` },
  line34900: { org: 'ARC', label: 'Ligne 34900 – Dons', href: `${LINES_FR}/ligne-34900-dons.html` },
  line31260: { org: 'ARC', label: 'Ligne 31260 – Montant canadien pour emploi', href: `${LINES_FR}/ligne-31260-montant-canadien-emploi.html` },
  line30000: { org: 'ARC', label: 'Ligne 30000 – Montant personnel de base', href: `${LINES_FR}/ligne-30000-montant-personnel-base.html` },
  gstCredit: { org: 'ARC', label: 'Crédit pour la taxe sur les produits et services/taxe de vente harmonisée (TPS/TVH)', href: `${CRA_FR}/prestations-enfants-familles/credit-taxe-produits-services-taxe-vente-harmonisee-tps-tvh.html` },
  cwb: { org: 'ARC', label: 'Allocation canadienne pour les travailleurs (ACT)', href: `${LINES_FR}/ligne-45300-allocation-canadienne-travailleurs-act.html` },
  dueDates: { org: 'ARC', label: 'Dates limites et dates de paiement – Impôt sur le revenu des particuliers', href: `${CRA_FR}/impot/particuliers/sujets/dates-importantes-particuliers.html`, read: R },
  deadlines2027: { org: 'ARC', label: 'Dates limites de production des déclarations de revenus de 2027 pour les entreprises canadiennes et les travailleurs indépendants', href: 'https://www.canada.ca/fr/services/impots/ressources-intention-des-petites-et-moyennes-entreprises/dates-limites-production-declarations-revenus-2026-entreprises-canadiennes-travailleurs-independants.html', read: R },
  infoReturns: { org: 'ARC', label: 'Quand produire une déclaration de renseignements (feuillets T4 et T4A)', href: `${CRA_FR}/impot/entreprises/sujets/retenues-paie/produire-declarations-renseignements-feuillets-sommaires/quand-produire.html`, read: R },
  ita150: { org: 'Justice Canada', label: 'Loi de l’impôt sur le revenu, article 150 (date limite de la déclaration)', href: 'https://laws-lois.justice.gc.ca/fra/lois/I-3.3/section-150.html', read: R },
  rqDeadline: { org: 'Revenu Québec', label: 'Date limite pour transmettre votre déclaration de revenus', href: 'https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/transmettre-votre-declaration-de-revenus/date-limite-pour-transmettre-votre-declaration/', read: R },
  instalments: { org: 'ARC', label: 'Dates limites de paiement – Devoir payer ses impôts par acomptes provisionnels', href: `${INST_FR}/dates-limites.html`, read: R },
  instalmentsWho: { org: 'ARC', label: 'Qui doit en payer – Devoir payer ses impôts par acomptes provisionnels', href: `${INST_FR}/qui-paie-acomptes-provisionnels.html`, read: R },
  netfile: { org: 'ARC', label: 'Logiciels d’impôt pour les déclarations de revenus des particuliers (IMPÔTNET)', href: 'https://www.canada.ca/fr/services/impots/impot-sur-le-revenu/impot-sur-le-revenu-des-particuliers/comment-produire/logiciel-impot.html', read: R },
  lateFiling: { org: 'ARC', label: 'Intérêts et pénalités sur les impôts en retard – Impôt sur le revenu des particuliers', href: `${CRA_FR}/impot/particuliers/sujets/tout-votre-declaration-revenus/interets-penalites/penalite-production-tardive.html`, read: R },
  ita162: { org: 'Justice Canada', label: 'Loi de l’impôt sur le revenu, article 162 (pénalités pour production tardive)', href: 'https://laws-lois.justice.gc.ca/fra/lois/I-3.3/section-162.html', read: R },
  prescribed: { org: 'ARC', label: 'Taux d’intérêt pour le premier trimestre civil de 2027', href: `${CRA_FR}/impot/taux-interet-prescrits/2027-q1.html`, read: R },
  indexation2027: { org: 'ARC', label: 'Rajustement de montants en fonction de l’indexation pour l’impôt des particuliers et les prestations', href: `${CRA_FR}/impot/particuliers/foire-questions-particuliers/rajustement-montants-fonction-indexation-impot-particuliers-prestations.html`, read: R },
  t4127jan2027: { org: 'ARC', label: 'T4127-JAN Formules pour le calcul des retenues sur la paie - 124e édition - En vigueur le 1er janvier 2027', href: `${CRA_FR}/formulaires-publications/retenues-paie/t4127-formules-calcul-retenues-paie/t4127-jan.html`, read: R },
  rqChanges2027: { org: 'Revenu Québec', label: 'Employeur – Principaux changements 2027', href: 'https://www.revenuquebec.ca/fr/entreprises/retenues-a-la-source-et-cotisations-de-lemployeur/employeur-principaux-changements-2027/', read: R },
};

export const GUIDE_SOURCES: Record<Lang, Record<SourceId, Source>> = { en, fr };

/** The sources a guide lists, in its language and in the order given. */
export const sourcesFor = (lang: Lang, ids: readonly SourceId[]): Source[] => ids.map((id) => GUIDE_SOURCES[lang][id]);

/** The day a guide's sources were read: the earliest of their days, so the date shown is true of every page listed. */
export const readOn = (sources: readonly Source[]): string => sources.map((s) => s.read ?? SOURCES_READ).sort()[0] ?? SOURCES_READ;
