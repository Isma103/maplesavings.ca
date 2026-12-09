// Version française de ./room-calculator.en.ts (voir docs/FRENCH.md). « Droits de participation » au
// CELIAPP et « maximum déductible au titre des REER » sont les termes de l’ARC ; « facteur d’équivalence »
// est la case 52 du feuillet T4.
// Espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './room-calculator.en';
import { CRA_LINKS } from './cra-links';

export const fr: Copy = {
  fhsa: {
    h: 'Combien de droits de participation votre CELIAPP a-t-il ?',
    lede: (annual, carry) => `Vos droits de participation (le montant que vous pouvez y verser) commencent l’année où vous ouvrez votre premier CELIAPP : ${annual} par année, et les droits inutilisés se reportent, mais seulement jusqu’à ${carry}.`,
    form: 'Votre CELIAPP jusqu’ici',
    opened: 'Année d’ouverture de votre premier CELIAPP',
    notYet: (y) => `${y} (ou pas encore ouvert)`,
    yearsHint: 'Pour chaque année, additionnez ce que vous avez cotisé et ce que vous avez transféré d’un REER.',
    putIn: (y) => `Versé en ${y}`,
    putInSoFar: (y) => `Versé jusqu’ici en ${y}`,
    shortcut: `Raccourci : <a href="${CRA_LINKS.fr.login}">Mon dossier de l’ARC</a>, votre compte en ligne à l’ARC, indique vos droits de participation exacts au CELIAPP.`,
    out: (y) => `Vos droits CELIAPP pour ${y}`,
    outLeft: (y) => `Droits qui vous restent pour ${y}`,
    reached: (lifetime) => `Vous avez atteint le plafond à vie de ${lifetime}.`,
    detail: (w) => `${w.annual} pour ${w.year}${w.carry ? ` + ${w.carry} reportés` : ''}${w.cause === 'lifetime' ? ' (total limité par votre plafond à vie)' : w.cause === 'excess' ? ' (réduits par une cotisation excédentaire antérieure)' : ''}${w.put ? `, moins les ${w.put} déjà versés` : ''}. Il vous reste ${w.left} sur votre plafond à vie de ${w.lifetime}.`,
    over: (year, amount, penalty) => ` C’est ${amount} de plus que vos droits de ${year}. Une cotisation excédentaire est imposée à ${penalty} par mois jusqu’à ce qu’elle soit corrigée : vérifiez Mon dossier de l’ARC.`,
    excess: (year, amount, penalty) => ` Vos dépôts de ${year} dépassaient de ${amount} les droits de cette année-là. Nous supposons que cet excédent est encore dans le compte, ce qui réduit vos droits de cette année ; si vous l’avez retiré, vos droits sont plus élevés. Une cotisation excédentaire est imposée à ${penalty} par mois jusqu’à ce qu’elle soit corrigée : vérifiez Mon dossier de l’ARC.`,
  },
  rrsp: {
    h: 'Quel est votre maximum déductible au titre des REER ?',
    lede: 'C’est le montant le plus élevé que vous pouvez déduire de votre revenu pour vos cotisations REER cette année. Il dépend de ce que vous avez gagné l’an dernier : votre salaire de cette année ne peut donc pas vous le dire. Votre avis de cotisation (que l’ARC vous envoie après avoir traité votre déclaration) indique le montant exact ; ceci en est une estimation.',
    form: 'Revenu de l’an dernier',
    earned: (y) => `Ce que vous avez gagné en ${y}`,
    earnedHint: 'salaire, travail autonome, loyers',
    earnedPlaceholder: (n) => `Par exemple ${n}`,
    unused: (y) => `Droits inutilisés à la fin de ${y}`,
    unusedHint: (y) => `une ligne de votre avis de cotisation de ${y}`,
    unusedNote: (next) => `Vous avez déjà votre maximum déductible REER de ${next} sur cet avis ? Ce montant est votre réponse.`,
    pa: (y) => `Facteur d’équivalence de ${y}`,
    paHint: 'case 52 de votre feuillet T4, si vous avez un régime de retraite au travail',
    out: (y) => `Votre maximum REER estimé pour ${y}`,
    empty: 'Entrez le revenu de l’an dernier',
    use: 'Utiliser ce maximum dans le calculateur',
    emptyDetail: (share, max) => `Les nouveaux droits correspondent à ${share} de ce que vous avez gagné l’an dernier, jusqu’à ${max}, plus les droits que vous n’avez pas utilisés.`,
    detail: (w) => `${w.fresh} de nouveaux droits (${w.share} de ${w.earned}, jusqu’à ${w.max}${w.pa ? ', moins votre facteur d’équivalence' : ''}) plus ${w.unused} de droits reportés. Votre avis de cotisation indique le montant exact.`,
  },
  live: (label, amount) => `${label} : ${amount}.`,
};
