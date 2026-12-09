// Official pages the FHSA and RRSP calculators link to, in each language (audit 2026-12-08, F01 and F02).
// Read 2026-12-08:
//  - "Sign in to your CRA account" (My Account), modified 2026-10-18; French « Se connecter à son compte de l’ARC »
//    (« Mon dossier »), same date.
//  - "Withdrawals and transfers out of your FHSAs" (the six conditions of a qualifying withdrawal, Form RC725),
//    modified 2026-02-10; French « Retraits et transferts de vos CELIAPP », same date.
import type { Lang } from '../lib/i18n';

export const CRA_LINKS: Record<Lang, { login: string; fhsaWithdrawals: string }> = {
  en: {
    login: 'https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html',
    fhsaWithdrawals: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/withdrawals-transfers-out-your-fhsas.html',
  },
  fr: {
    login: 'https://www.canada.ca/fr/agence-revenu/services/services-electroniques/services-ouverture-session-arc.html',
    fhsaWithdrawals: 'https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/sujets/compte-epargne-libre-impot-achat-premiere-propriete/retraits-transferts-vos-celiapp.html',
  },
};
