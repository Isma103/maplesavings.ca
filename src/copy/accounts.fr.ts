// Version française de ./accounts.en.ts (voir docs/FRENCH.md) : les trois comptes, chacun en deux ou trois phrases courtes, dites
// la première fois que le compte apparaît dans le texte d’une page. Les termes sont ceux de l’ARC : « régime
// enregistré d’épargne-retraite », « compte d’épargne libre d’impôt pour l’achat d’une première propriété »,
// « compte d’épargne libre d’impôt ». Espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './accounts.en';

// Each sentence is its own constant: a copy file that only needs one imports that one, and a browser script that
// imports a copy file for other words does not carry these along (a read such as ACCOUNTS.rrsp at the top of a
// module is something the bundler cannot prove harmless, so it keeps the whole module: the planner's script grew
// by the French plan that way, 2026-12-14).
export const RRSP_IS = 'Un REER (régime enregistré d’épargne-retraite) est un compte pour la retraite.';
export const RRSP_TAX = 'L’argent versé peut réduire votre impôt, jusqu’à votre plafond. L’argent retiré est imposé.';
export const RRSP = 'Un REER (régime enregistré d’épargne-retraite) est un compte pour la retraite. L’argent versé peut réduire votre impôt, jusqu’à votre plafond. L’argent retiré est imposé.';
export const FHSA_IS = 'Un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) est un compte pour une première habitation.';
export const FHSA_TAX = 'L’argent versé peut réduire votre impôt, jusqu’à votre plafond. Le retrait est libre d’impôt pour une première habitation, s’il est admissible.';
export const FHSA = 'Un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) est un compte pour une première habitation. L’argent versé peut réduire votre impôt, jusqu’à votre plafond. Le retrait est libre d’impôt pour une première habitation, s’il est admissible.';
export const TFSA_IS = 'Un CELI (compte d’épargne libre d’impôt) sert à tout projet : ce qu’il rapporte n’est généralement pas imposé au Canada.';
export const TFSA_OUT = 'L’argent peut sortir en tout temps.';
export const TFSA = 'Un CELI (compte d’épargne libre d’impôt) sert à tout projet : ce qu’il rapporte n’est généralement pas imposé au Canada. L’argent peut sortir en tout temps.';
/** For a first mention in passing, inside another sentence. */
export const RRSP_GLOSS = 'un REER (un compte pour la retraite)';
export const FHSA_GLOSS = 'un CELIAPP (un compte pour une première habitation)';
export const TFSA_GLOSS = 'un CELI (un compte dont les gains ne sont généralement pas imposés)';
/** Les deux comptes qui donnent une déduction, en deux phrases courtes. */
export const PAIR = 'Un REER est un compte pour la retraite, et un CELIAPP est un compte pour une première habitation. L’argent versé dans l’un ou l’autre, jusqu’à votre plafond, peut réduire votre impôt.';
/** Les trois comptes par leur nom complet, pour une phrase qui ne fait que les nommer. */
export const NAMED = 'un REER (régime enregistré d’épargne-retraite), un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) ou un CELI (compte d’épargne libre d’impôt)';

export const fr: Copy = { rrsp: RRSP, fhsa: FHSA, tfsa: TFSA, is: { rrsp: RRSP_IS, fhsa: FHSA_IS }, tax: { rrsp: RRSP_TAX, fhsa: FHSA_TAX }, gloss: { rrsp: RRSP_GLOSS, fhsa: FHSA_GLOSS, tfsa: TFSA_GLOSS }, pair: PAIR, named: NAMED };
