// Version française de ./accounts.en.ts (voir docs/FRENCH.md) : les trois comptes, chacun en une phrase simple, dite
// la première fois que le compte apparaît dans le texte d’une page. Les termes sont ceux de l’ARC : « régime
// enregistré d’épargne-retraite », « compte d’épargne libre d’impôt pour l’achat d’une première propriété »,
// « compte d’épargne libre d’impôt ». Espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './accounts.en';

// Each sentence is its own constant: a copy file that only needs one imports that one, and a browser script that
// imports a copy file for other words does not carry these along (a read such as ACCOUNTS.rrsp at the top of a
// module is something the bundler cannot prove harmless, so it keeps the whole module: the planner's script grew
// by the French plan that way, 2026-12-14).
export const RRSP = 'Un REER (régime enregistré d’épargne-retraite) est un compte d’épargne pour la retraite : l’argent que vous y versez, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt, et cet argent est imposé quand vous le retirez.';
export const FHSA = 'Un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) est un compte d’épargne pour une première habitation : l’argent que vous y versez, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt, et vous pouvez le retirer sans impôt pour cette habitation, si les conditions de l’ARC sont remplies.';
export const TFSA = 'Un CELI (compte d’épargne libre d’impôt) est un compte d’épargne : ce que votre argent y rapporte n’est généralement pas imposé au Canada, et vous pouvez retirer votre argent en tout temps.';
/** For a first mention in passing, inside another sentence. */
export const RRSP_GLOSS = 'un REER (un compte d’épargne-retraite qui réduit le revenu sur lequel vous payez de l’impôt)';
export const FHSA_GLOSS = 'un CELIAPP (un compte d’épargne pour une première habitation, qui réduit le revenu sur lequel vous payez de l’impôt)';
export const TFSA_GLOSS = 'un CELI (un compte d’épargne dont les gains ne sont généralement pas imposés au Canada)';
/** Les deux comptes qui donnent une déduction, en deux phrases courtes. */
export const PAIR = 'Un REER est un compte d’épargne pour la retraite, et un CELIAPP est un compte d’épargne pour une première habitation. L’argent que vous versez dans l’un ou l’autre, jusqu’à votre plafond, réduit le revenu sur lequel vous payez de l’impôt.';
/** Les trois comptes par leur nom complet, pour une phrase qui ne fait que les nommer. */
export const NAMED = 'un REER (régime enregistré d’épargne-retraite), un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) ou un CELI (compte d’épargne libre d’impôt)';

export const fr: Copy = { rrsp: RRSP, fhsa: FHSA, tfsa: TFSA, gloss: { rrsp: RRSP_GLOSS, fhsa: FHSA_GLOSS, tfsa: TFSA_GLOSS }, pair: PAIR, named: NAMED };
