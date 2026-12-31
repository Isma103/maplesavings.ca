// Version française de ./account-facts.en.ts (voir docs/FRENCH.md).
import type { FactsCopy } from './account-facts.en';

export const FACTS: FactsCopy = {
  labels: { in: 'Versement', out: 'Retrait', room: 'Plafond' },
  of: (a) => ({
    fhsa: { in: 'Peut réduire votre impôt', out: 'Libre d’impôt pour une première habitation admissible', room: `${a.fhsaAnnual} par année, ${a.fhsaLifetime} au total` },
    rrsp: { in: 'Peut réduire votre impôt', out: 'Imposé comme un revenu', room: `${a.rate} du revenu gagné l’an dernier, jusqu’à ${a.rrspMax} pour ${a.year}` },
    tfsa: { in: 'Ne réduit pas votre impôt', out: 'En tout temps, généralement libre d’impôt', room: `${a.tfsa} pour ${a.tfsaYear}, plus les droits inutilisés` },
  }),
};
