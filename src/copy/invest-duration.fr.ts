// Version française de ./invest-duration.en.ts : « 1 an », « 2 ans et 3 mois ». En français, 0 et 1 sont
// au singulier et « mois » est invariable. Espace insécable entre le nombre et l’unité.
import type { Copy } from './invest-duration.en';

const ans = (n: number) => `${n} ${n < 2 ? 'an' : 'ans'}`;
const mois = (n: number) => `${n} mois`;

export const fr: Copy = {
  duration: (years, months) => {
    if (!years) return mois(months);
    if (!months) return ans(years);
    return `${ans(years)} et ${mois(months)}`;
  },
};
