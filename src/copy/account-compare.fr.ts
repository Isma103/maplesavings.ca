// Version française de ./account-compare.en.ts (voir docs/FRENCH.md).
import type { Copy } from './account-compare.en';

export const fr: Copy = {
  region: 'Tableau à faire défiler',
  caption: (year) => `Le REER, le CELIAPP et le CELI comparés pour ${year}`,
  feature: 'Caractéristique',
  heads: ['REER', 'CELIAPP', 'CELI'],
  rows: (a) => [
    ['La cotisation réduit votre revenu imposable', 'Oui', 'Oui', 'Non'],
    [`Plafond de ${a.year}`, `${a.rate} du revenu gagné de ${a.prevYear}, jusqu’à ${a.rrspMax}`, `${a.fhsaAnnual} par année, ${a.fhsaLifetime} à vie`, `${a.tfsa} plus les droits inutilisés`],
    ['Les droits inutilisés sont reportés', 'Oui, indéfiniment', `Jusqu’à ${a.carry}`, 'Oui, indéfiniment'],
    ['Les retraits sont imposés', 'Oui, comme un revenu', 'Non, pour une première habitation admissible', 'Non'],
    [`Date limite pour ${a.year}`, a.rrspDeadline, a.fhsaDeadline, 'Aucune date limite'],
    ['Idéal pour', 'Les personnes à revenu plus élevé qui épargnent pour la retraite', 'Les acheteurs d’une première habitation qui y sont admissibles', 'L’épargne flexible, les personnes dans un palier d’imposition plus bas'],
  ],
};
