export const fmt$ = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Math.round(n)).replace('CA', '');
export const fmtPct = (n: number, digits = 1) => {
  const f = 10 ** digits;
  return `${(Math.round(n * 100 * f + 1e-6) / f).toFixed(digits).replace(/\.0$/, '')}%`;
};
export const fmtK = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${Math.round(n)}`);
/** No calculator has a use for more than a billion dollars; beyond it figures stop fitting the page. */
export const MONEY_CEILING = 1_000_000_000;
/** Reads a typed amount. Also the way people write pay: "60k" or "62.5k" is 60,000 or 62,500, on every
 *  calculator (until 2026-12-08 only the plan read it, and the others took "60k" for $60). A sign or
 *  brackets are ignored here: a field that means something by them (a capital loss) reads them itself. */
export const parseMoney = (s: string) => {
  const k = /^\s*[-−(]?\s*\$?\s*(\d+(?:[.,]\d+)?)\s*k\s*\)?\s*$/i.exec(String(s));
  const n = k ? Math.round(Number(k[1].replace(',', '.')) * 1000) : Number(String(s).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.min(n, MONEY_CEILING) : 0;
};
/** parseMoney in whole dollars. */
export const parseAmount = (s: string) => Math.round(parseMoney(s));
export const groupDigits = (n: number) => (n ? Math.round(n).toLocaleString('en-CA') : '');
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Keep a text input and a range slider in sync, with digit grouping. A figure above `max` is
 * used, and shown on leaving the field, as `max` (the tax engine's own ceiling for an income).
 */
export function bindMoney(input: HTMLInputElement, range: HTMLInputElement | null, onChange: () => void, max = 5_000_000) {
  const read = () => Math.min(max, parseMoney(input.value));
  const syncRange = () => {
    if (!range) return;
    const v = Math.min(Number(range.max), read());
    range.value = String(v);
    range.style.setProperty('--pct', `${(v / Number(range.max)) * 100}%`);
  };
  input.addEventListener('input', () => { syncRange(); onChange(); });
  input.addEventListener('blur', () => { input.value = groupDigits(read()); });
  range?.addEventListener('input', () => {
    input.value = groupDigits(Number(range.value));
    range.style.setProperty('--pct', `${(Number(range.value) / Number(range.max)) * 100}%`);
    onChange();
  });
  return {
    get: read,
    set: (n: number) => { input.value = groupDigits(n); syncRange(); },
  };
}

/** Animate a money figure from its current value (ease-out, ~350 ms); instant under reduced motion.
 *  A few lines of requestAnimationFrame instead of a 60 KB animation library. */
const tweens = new WeakMap<HTMLElement, number>();
/** Set a money figure at once, stopping any count that is still running on it. */
export function setMoney(el: HTMLElement, to: number, format: (n: number) => string = fmt$) {
  cancelAnimationFrame(tweens.get(el) ?? 0);
  el.dataset.value = String(to);
  el.textContent = format(to);
}
/** Put words (not a money figure) in a slot that sometimes counts, stopping any count still running on it. */
export function setWords(el: HTMLElement, text: string) {
  cancelAnimationFrame(tweens.get(el) ?? 0);
  el.dataset.value = '0';
  el.textContent = text;
}
export function tweenMoney(el: HTMLElement, to: number, format: (n: number) => string = fmt$) {
  const from = Number(el.dataset.value ?? 0);
  el.dataset.value = String(to);
  cancelAnimationFrame(tweens.get(el) ?? 0);
  if (prefersReducedMotion() || Math.abs(to - from) < 1) { el.textContent = format(to); return; }
  const start = performance.now(), dur = 350;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    el.textContent = format(from + (to - from) * e);
    if (t < 1) tweens.set(el, requestAnimationFrame(step));
  };
  tweens.set(el, requestAnimationFrame(step));
}
