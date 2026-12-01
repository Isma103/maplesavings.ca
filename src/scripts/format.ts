export const fmt$ = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(Math.round(n)).replace('CA', '');
export const fmtPct = (n: number, digits = 1) => {
  const f = 10 ** digits;
  return `${(Math.round(n * 100 * f + 1e-6) / f).toFixed(digits).replace(/\.0$/, '')}%`;
};
export const fmtK = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${Math.round(n)}`);
export const parseMoney = (s: string) => {
  const n = Number(String(s).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
export const groupDigits = (n: number) => (n ? Math.round(n).toLocaleString('en-CA') : '');
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Keep a text input and a range slider in sync, with digit grouping. */
export function bindMoney(input: HTMLInputElement, range: HTMLInputElement | null, onChange: () => void) {
  const syncRange = () => {
    if (!range) return;
    const v = Math.min(Number(range.max), parseMoney(input.value));
    range.value = String(v);
    range.style.setProperty('--pct', `${(v / Number(range.max)) * 100}%`);
  };
  input.addEventListener('input', () => { syncRange(); onChange(); });
  input.addEventListener('blur', () => { input.value = groupDigits(parseMoney(input.value)); });
  range?.addEventListener('input', () => {
    input.value = groupDigits(Number(range.value));
    range.style.setProperty('--pct', `${(Number(range.value) / Number(range.max)) * 100}%`);
    onChange();
  });
  return {
    get: () => parseMoney(input.value),
    set: (n: number) => { input.value = groupDigits(n); syncRange(); },
  };
}

/** Animate a money figure from its current value; instant under reduced motion. */
export async function tweenMoney(el: HTMLElement, to: number, format: (n: number) => string = fmt$) {
  const from = Number(el.dataset.value ?? 0);
  el.dataset.value = String(to);
  if (prefersReducedMotion() || Math.abs(to - from) < 1) { el.textContent = format(to); return; }
  const { animate } = await import('motion');
  animate(from, to, { duration: 0.35, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v: number) => { el.textContent = format(v); } });
}
