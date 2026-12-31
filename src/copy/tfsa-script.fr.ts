// Version française de ./tfsa-script.en.ts : ce que le calculateur de droits CELI écrit dans sa réponse.
// Les montants arrivent déjà formatés (« 7 000 $ »), les années comme nombres. Espace insécable avant
// « : ; ? ! % $ ».
import type { Copy } from './tfsa-script.en';

export const fr: Copy = {
  sinceYear: (year) => `Depuis ${year}`,
  recapIn: (amount) => `${amount} versés`,
  recapOut: (amount) => `${amount} retirés`,
  label: (year) => `Vos droits de cotisation au CELI pour ${year}`,
  overLabel: (year) => `Vous dépassez vos droits de cotisation au CELI pour ${year}`,
  peek: { room: 'Droits CELI', over: 'Dépassement du CELI' },
  ask: 'Inscrivez votre année de naissance',
  subAsk: (first, total, year) => `Vos droits sont ce que vous pouvez verser. Ils commencent l’année de vos 18 ans. Les plafonds depuis ${first} totalisent ${total} pour ${year}.`,
  subYoung: (start) => `Les droits commencent l’année de vos 18 ans. Vos premiers droits arrivent en ${start}.`,
  subOver: (excessTax) => `Vous avez versé plus que vos droits. L’excédent est imposé à ${excessTax} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits l’absorbent.`,
  subRoom: (start) => `Vos droits ont commencé en ${start}. Ce qu’un CELI rapporte n’est généralement pas imposé au Canada.`,
  january: (nextYear, back) => `Au 1er janvier ${nextYear}${back ? `, avec les ${back} retirés cette année qui vous reviennent` : ''}`,
  overBy: (amount) => `dépassement de ${amount}`,
  // « années » et non « ans » : sur cette page, « 18 ans » est un âge
  limitsAdded: (from, to, n) => `Plafonds de ${from} à ${to}, additionnés (${n} ${n < 2 ? 'année' : 'années'})`,
  addedBack: 'Retraits des années précédentes, qui vous reviennent',
  putIn: 'Tout ce que vous avez versé',
  overIn: (year) => `Dépassement en ${year}`,
  roomIn: (year) => `Droits que vous pouvez utiliser en ${year}`,
  nextTitle: 'L’ouverture d’un CELI',
  nextTitleYoung: 'Un CELI peut s’ouvrir dès que vous pouvez signer un contrat',
  nextNote: 'Il faut avoir 18 ans, ou 19 ans dans certaines provinces et certains territoires.',
  nextLink: 'Comment s’ouvre un CELI : souvent en ligne, en quelques minutes.',
  nextLinkYoung: 'Un CELI peut s’ouvrir dès que vous pouvez signer un contrat (à 18 ou 19 ans, selon la province).',
  warn: (amount) => `Les ${amount} retirés cette année ne redeviennent des droits que le 1er janvier. Remis avant, ils utilisent d’autres droits, ou dépassent votre plafond s’il ne vous en reste pas.`,
  say: (label, value, more) => `${label} : ${value}.${more ? ` ${more}` : ''}`,
};
