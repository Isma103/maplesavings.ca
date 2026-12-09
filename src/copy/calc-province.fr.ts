// Province and territory names in the two forms a French sentence needs, which English does not:
// « l’impôt de l’Ontario » (de + article) and « en Ontario » (the preposition of place). French uses a
// different article and preposition for each name (du Québec, de la Saskatchewan, des Territoires du
// Nord-Ouest; au Québec, en Alberta, à l’Île-du-Prince-Édouard), so a name can never just be pasted
// after « de » or « en ». Used by the take-home pay, refund and capital gains calculators.
import type { Province } from '../lib/tax/engine';

/** « de » with the article: « Impôt de l’Ontario », « Impôt du Québec ». */
export const PROVINCE_OF: Record<Province, string> = {
  AB: 'de l’Alberta', BC: 'de la Colombie-Britannique', MB: 'du Manitoba', NB: 'du Nouveau-Brunswick',
  NL: 'de Terre-Neuve-et-Labrador', NS: 'de la Nouvelle-Écosse', NT: 'des Territoires du Nord-Ouest',
  NU: 'du Nunavut', ON: 'de l’Ontario', PE: 'de l’Île-du-Prince-Édouard', QC: 'du Québec',
  SK: 'de la Saskatchewan', YT: 'du Yukon',
};

/** Where: « en Ontario », « au Québec ». */
export const PROVINCE_IN: Record<Province, string> = {
  AB: 'en Alberta', BC: 'en Colombie-Britannique', MB: 'au Manitoba', NB: 'au Nouveau-Brunswick',
  NL: 'à Terre-Neuve-et-Labrador', NS: 'en Nouvelle-Écosse', NT: 'dans les Territoires du Nord-Ouest',
  NU: 'au Nunavut', ON: 'en Ontario', PE: 'à l’Île-du-Prince-Édouard', QC: 'au Québec',
  SK: 'en Saskatchewan', YT: 'au Yukon',
};
