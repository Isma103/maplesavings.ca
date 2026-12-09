// A length of time in whole years and months, as yearsMonths() in src/lib/invest.ts spells it out (the
// investment calculator's "How long it takes"). Its own file because src/lib/invest.ts is shared with the
// home page's planner, which should not load the investment calculator's other words.

export const en = {
  /** `years` and `months` are 0 or more (months under 12); both 0 only when the time is 0. */
  duration: (years: number, months: number) => {
    const y = `${years} year${years === 1 ? '' : 's'}`, m = `${months} month${months === 1 ? '' : 's'}`;
    if (!years) return m;
    if (!months) return y;
    return `${y} ${m}`;
  },
};

export type Copy = typeof en;
