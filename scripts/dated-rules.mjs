// The rule every dated sentence must keep on the days the year turns (search-season critique, item 9): read with the
// clock at each of CLOCKS, no sentence may name a day that has passed as one still to come ("by March 1, 2027" on
// March 2). Shared by scripts/check-dist.mjs, which reads every [data-dated] element of the built site, and
// tests/dated-clock.test.ts, which reads the dated text the views build. Plain JavaScript, so both can import it.

/** The days the critique names: the eve and the first day of the year, the RRSP deadline and the day after, the
 *  filing deadline and the day after, and the day after the self-employed deadline. */
export const CLOCKS = ['2026-12-31', '2027-01-01', '2027-03-01', '2027-03-02', '2027-04-30', '2027-05-01', '2027-06-16'];

/** The wording a reader sees on `day` (YYYY-MM-DD): the first entry whose window holds it, as src/lib/dated.ts picks. */
export const pickOn = (entries, day) => entries.find((e) => (!e.from || day >= e.from) && (!e.until || day <= e.until));

const EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SP = '[\\s\\u00a0\\u202f]';
const DATE_EN = new RegExp(`\\b(${EN.join('|')})${SP}(\\d{1,2}),?${SP}(20\\d\\d)`, 'gi');
const DATE_FR = new RegExp(`\\b(\\d{1,2})(?:er)?${SP}(${FR.join('|')})${SP}(20\\d\\d)`, 'gi');
/** Words that put the date that follows them in the future: a last day, a day to act by, a day something opens. */
const AHEAD = new RegExp([
  '\\b(by|until|before|due|deadline|opens?|will|still|left|have to|has to|must)\\b',
  '(d’ici|d\'ici|au plus tard|avant|jusqu’au|jusqu\'au|échéance|doit|doivent|ouvrira|il reste|il vous reste)',
].join('|'), 'i');
/** Words that put it in the past, which make the sentence true after the day ("was due", « était »). */
const BEHIND = /\b(was|were|passed|ended|counted|moved)\b|(était|étaient|est passée|a pris fin|comptaient)/i;

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Every date a sentence names, with the 60 characters before it. */
export function datesIn(text) {
  const plain = String(text).replace(/<[^>]+>/g, '');
  const out = [];
  for (const m of plain.matchAll(DATE_EN)) out.push({ day: iso(m[3], EN.indexOf(m[1].toLowerCase()) + 1, m[2]), before: plain.slice(Math.max(0, m.index - 60), m.index) });
  for (const m of plain.matchAll(DATE_FR)) out.push({ day: iso(m[3], FR.indexOf(m[2].toLowerCase()) + 1, m[1]), before: plain.slice(Math.max(0, m.index - 60), m.index) });
  return out;
}

/** The problems of one sentence read on `day`: each past date it names as still to come. */
export function staleOn(text, day) {
  return datesIn(text)
    .filter((d) => d.day < day)
    .filter((d) => { const near = d.before.split(/[.;:!?]/).pop(); return AHEAD.test(near) && !BEHIND.test(near); })
    .map((d) => `names ${d.day} as still to come on ${day}: "${String(text).replace(/<[^>]+>/g, '').slice(0, 140)}"`);
}

/** The RRSP deadline for deposits that count for `year`: the 60th day of the next year, or the next business day when
 *  that is a Saturday or Sunday (CRA, "Important dates for RRSPs"; src/lib/dated.ts sixtiethDay for the same rule). */
export function rrspDeadlineFor(year) {
  const d = new Date(Date.UTC(year + 1, 0, 60));
  const wd = d.getUTCDay();
  if (wd === 6) d.setUTCDate(d.getUTCDate() + 2);
  if (wd === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

// "Deposits made now count for 2027", « Les cotisations versées maintenant comptent pour 2027 »
const NOW_COUNTS = /\b(?:now|today)\b[^.;]{0,50}?\bcounts?\s+(?:for|on)\s+(?:your\s+|the\s+)?(20\d\d)|\bmaintenant\b[^.;]{0,50}?\bcomptent?\s+pour\s+(?:l’année\s+|l'année\s+)?(20\d\d)/gi;
const FHSA_ONLY = /\b(FHSA|CELIAPP)\b/;
const RRSP_TOO = /\b(RRSP|REER)\b/;

/** The problems of one sentence read on `day`: a deposit made that day said to count for a tax year it can't count
 *  for. An FHSA deposit counts for the year it is made in; an RRSP deposit also for the year before, until that
 *  year's RRSP deadline. */
export function wrongYearOn(text, day) {
  const plain = String(text).replace(/<[^>]+>/g, '');
  const year = Number(day.slice(0, 4));
  const fhsaOnly = FHSA_ONLY.test(plain) && !RRSP_TOO.test(plain);
  const ok = new Set([year]);
  if (!fhsaOnly && day <= rrspDeadlineFor(year - 1)) ok.add(year - 1);
  const out = [];
  for (const m of plain.matchAll(NOW_COUNTS)) {
    const y = Number(m[1] ?? m[2]);
    if (!ok.has(y)) out.push(`says a deposit made on ${day} counts for ${y}: "${plain.slice(0, 140)}"`);
  }
  return out;
}

/** Every problem of one sentence read on `day`. */
export const problemsOn = (text, day) => [...staleOn(text, day), ...wrongYearOn(text, day)];

/** The problems of a set of dated wordings, read on every day of CLOCKS. */
export function checkDated(entries) {
  return CLOCKS.flatMap((day) => { const e = pickOn(entries, day); return e && e.text ? problemsOn(e.text, day) : []; });
}
