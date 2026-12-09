/**
 * Phone results bar: once the visitor has changed something, and while the form is on screen and the
 * result card isn't, a slim bar at the bottom shows the headline number. The bar is a button: a tap
 * (or Enter) jumps to the answer. Only where the step under the answer is about that very figure (the
 * saving on the FHSA and RRSP calculators) does it jump to the step, and then it says so.
 * The words follow the page's language (src/copy/peek.*.ts): English comes with the script; a French page's
 * calculator fetches the French ones with peekWordsFr() before it starts (src/scripts/lazy-words.ts).
 */
import { en, type Copy } from '../copy/peek.en';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let said: Copy = en;
const words = () => said;
/** Fetches the bar's French words (French pages only); the calculator waits for it with its own words. */
export const peekWordsFr = () => import('../copy/peek.fr').then((m) => { said = m.fr; });

/** What the bar holds: the label over the figure, then where a tap leads. */
export const PEEK_HTML = (label = '', value = '') =>
  `<span class="peek-fig"><span data-peek-label>${label}</span><b class="money" data-peek-value>${value}</b></span><span class="peek-go"><span data-peek-go>${words().next}</span><span aria-hidden="true"> ↓</span></span>`;

/**
 * Shows and hides `bar`, and makes it jump. `next` returns the step to jump to, or null when the page
 * offers none right now. `listenOn` is where the visitor's first edit is heard. Returns a function to
 * call after each redraw, so the bar names the place a tap leads to.
 */
export function wirePeek(bar: HTMLElement, form: Element, result: HTMLElement, next: () => HTMLElement | null, listenOn: Element = form) {
  const go = bar.querySelector<HTMLElement>('[data-peek-go]');
  const t = words();
  const refresh = () => { if (go) go.textContent = next() ? t.next : t.answer; };
  bar.addEventListener('click', () => {
    const to = next() ?? result;
    to.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    // Keyboard and screen-reader users continue from where the page went
    if (!to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1');
    to.focus({ preventScroll: true });
  });
  if ('IntersectionObserver' in window) {
    let formIn = false, resultIn = false, stepIn = false, used = false;
    // Never over the step it leads to: the bar leaves as soon as the result or the step is on screen
    const update = () => bar.classList.toggle('show', used && formIn && !resultIn && !stepIn);
    // Until the visitor changes something the figure is the example's, and the bar would cover the first field
    const firstUse = () => { used = true; update(); };
    listenOn.addEventListener('input', firstUse, { once: true });
    listenOn.addEventListener('change', firstUse, { once: true });
    new IntersectionObserver(([e]) => { formIn = e.isIntersecting; update(); }).observe(form);
    // The bar must not sit on the answer's headline: it leaves once the top of the answer clears the bar's own height
    new IntersectionObserver(([e]) => { resultIn = e.isIntersecting; update(); }, { rootMargin: '0px 0px -84px 0px' }).observe(result);
    const step = document.querySelector('[data-next-step], [data-cta]');
    if (step) new IntersectionObserver(([e]) => { stepIn = e.isIntersecting; update(); }).observe(step);
  }
  refresh();
  return refresh;
}

/** Adds the bar to a page that has none in its markup. Returns a setter for its label and value.
 *  These pages' step is general (it isn't about the figure in the bar), so the bar leads to the answer. */
export function mountPeek(form: Element, result: HTMLElement, next: () => HTMLElement | null = () => null) {
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'peek-bar';
  bar.innerHTML = PEEK_HTML();
  document.body.appendChild(bar);
  const [label, value] = [bar.querySelector('[data-peek-label]')!, bar.querySelector('[data-peek-value]')!];
  const refresh = wirePeek(bar, form, result, next);
  return (l: string, v: string) => { label.textContent = l; value.textContent = v; bar.hidden = !v; refresh(); };
}
