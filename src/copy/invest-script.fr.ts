// Version française de ./invest-script.en.ts : ce que le calculateur de placement écrit dans sa réponse.
// En français, 0 et 1 sont au singulier (« 1 an »). Espace insécable avant « : ; ? ! % $ » et entre un
// nombre et son unité.
import type { Copy } from './invest-script.en';

const ans = (n: number) => `${n} ${n < 2 ? 'an' : 'ans'}`;

export const fr: Copy = {
  modeNames: { endamount: 'Ce que votre argent pourrait devenir', contributeamount: 'Combien verser', investlength: 'Combien de temps il faut', returnrate: 'Le rendement qu’il vous faudrait', startingamount: 'Avec quoi commencer' },
  workingOut: (name) => `À calculer : ${name.toLowerCase()}`,
  yours: (e) => `${e.start} au départ, ${e.add} ${e.perMonth ? 'par mois' : 'par année'}, ${e.rate} par année pendant ${ans(e.years)}.`,
  addedEveryYear: 'Ajouts chaque année',
  compounding: (option) => `Capitalisation ${option.toLowerCase()}`,
  addedAtStart: 'Ajouts en début de période',
  each: { month: 'chaque mois', year: 'chaque année' },
  notReachableLabel: 'Impossible à atteindre avec ces chiffres',
  outOfReach: 'Hors d’atteinte',
  tryLabel: 'Essayez',
  tryValue: 'plus d’années, un montant plus élevé ou un taux plus haut',
  balanceAfter: (years) => `Solde après ${ans(years)}`,
  putInLabel: (monthly) => `Ce qu’il faut verser ${monthly ? 'par mois' : 'par année'}`,
  startLabel: 'Ce qu’il faut au départ',
  returnLabel: 'Rendement annuel nécessaire',
  noneNeeded: 'Aucun',
  timeLabel: 'Temps pour atteindre votre objectif',
  peek: {
    after: (years) => `Après ${ans(years)}`,
    putIn: (monthly) => (monthly ? 'À verser par mois' : 'À verser par année'),
    start: 'Au départ', rate: 'Rendement requis', time: 'Temps requis', none: 'Avec ces chiffres',
  },
  alreadyThere: 'Déjà atteint',
  total: { balance: 'Solde', noGrowth: 'Ce que vous auriez sans croissance', today: 'Ce que vous avez aujourd’hui', reached: 'Votre objectif, atteint' },
  started: 'Ce que vous aviez au départ',
  added: 'Ce que vous avez ajouté',
  growth: 'Croissance',
  bar: (year, balance) => `Année ${year} : ${balance}`,
  rateValue: (pct) => `${pct} par année`,
  yearsValue: (n) => ans(n),
  say: (label, value, more) => `${label} : ${value}.${more ? ` ${more}` : ''}`,
};
