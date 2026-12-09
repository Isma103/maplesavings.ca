// A province's name in a language. Its own small module, re-exported by site.ts, so a browser script can
// name a province without importing site.ts, whose referral copy in both languages would come along.
import { PROVINCE_NAMES, type Province } from './tax/engine';
import type { Lang } from './i18n';

/** Province and territory names in French (the names the Government of Canada and Quebec use). */
export const PROVINCE_NAMES_FR: Record<Province, string> = {
  AB: 'Alberta', BC: 'Colombie-Britannique', MB: 'Manitoba', NB: 'Nouveau-Brunswick', NL: 'Terre-Neuve-et-Labrador',
  NS: 'Nouvelle-Écosse', NT: 'Territoires du Nord-Ouest', NU: 'Nunavut', ON: 'Ontario', PE: 'Île-du-Prince-Édouard',
  QC: 'Québec', SK: 'Saskatchewan', YT: 'Yukon',
};
export const provinceName = (lang: Lang, code: Province) => (lang === 'fr' ? PROVINCE_NAMES_FR : PROVINCE_NAMES)[code];
