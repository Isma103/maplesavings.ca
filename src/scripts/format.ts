// Figures in the browser, in the language of the page (<html lang>): "$60,000" or "60 000 $". The
// formatting itself is src/lib/i18n/format.ts, which the build uses too, so a figure printed at build
// time and the same figure redrawn by a script never differ.
import { pageLang, type Lang } from '../lib/i18n';
import { formatter, parseMoney as parseIn, MONEY_CEILING, type Formatter } from '../lib/i18n/format';

const formatters: Partial<Record<Lang, Formatter>> = {};
const F = () => { const lang = pageLang(); return (formatters[lang] ??= formatter(lang)); };

export const fmt$ = (n: number) => F().money(n);
export const fmtPct = (n: number, digits = 1) => F().pct(n, digits);
export const fmtK = (n: number) => F().k(n);
export { MONEY_CEILING };
/** Reads a typed amount, in the page's language ("60,000" or "60 000"). Also the way people write pay:
 *  "60k" or "62.5k" is 60,000 or 62,500, on every calculator (until 2026-12-08 only the plan read it,
 *  and the others took "60k" for $60). A sign or brackets are ignored here: a field that means
 *  something by them (a capital loss) reads them itself. */
export const parseMoney = (s: string) => parseIn(s, pageLang());
/** parseMoney in whole dollars. */
export const parseAmount = (s: string) => Math.round(parseMoney(s));
export const groupDigits = (n: number) => F().digits(n);
/** Redraw at most once per screen refresh, however many events a dragged slider sends in between. */
export function oncePerFrame(draw: () => void): () => void {
  let queued = false;
  return () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; draw(); });
  };
}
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
