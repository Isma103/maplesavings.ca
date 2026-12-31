// Version française de ./account-facts.en.ts (voir docs/FRENCH.md).
import type { FactsCopy } from './account-facts.en';

export const FACTS: FactsCopy = {
  labels: { in: 'Versement', out: 'Retrait', room: 'Plafond', due: 'Échéance' },
  of: (a) => ({
    fhsa: { in: 'Peut réduire votre impôt', out: 'Libre d’impôt pour une première habitation, si le retrait est admissible', room: `${a.fhsaAnnual} par année, ${a.fhsaLifetime} au total`, due: 'Le 31 décembre, pour compter cette année-là' },
    rrsp: { in: 'Peut réduire votre impôt', out: 'Imposé comme un revenu', room: `${a.rate} de ce que vous avez gagné l’an dernier, jusqu’à ${a.rrspMax}, plus les droits inutilisés`, due: '60 jours après la fin de l’année' },
    tfsa: { in: 'Ne réduit pas votre impôt', out: 'En tout temps, généralement libre d’impôt', room: `${a.tfsa} pour ${a.tfsaYear}, plus les droits inutilisés`, due: 'Aucune' },
  }),
};
