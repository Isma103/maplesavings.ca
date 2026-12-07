// Wires the funnel rules (src/lib/funnel.ts) to the page. It only works out which events happened
// and announces each as a DOM event, `ms:analytics` ({ name, props }). The visit log, src/scripts/track.ts,
// records plan_viewed from it when the log is on; it counts starts and completions itself, leaving out
// check boxes and lists (see track.ts).
// Nothing here reads what was typed: an edit is "a visitor changed a field", and a result is
// "valid or only a prompt". Props are the page's tool code and, for a referral click, the link's
// placement code.
import { FunnelLatch, SETTLE_MS, placementOf, toolFor, type FunnelEvent } from '../lib/funnel';
import { REFERRAL } from '../lib/site';

export interface FunnelDetail { name: FunnelEvent; props: Record<string, string> }

declare global { interface Window { __msFunnel?: boolean } }

/** Calculators call this after each render. `valid` is false while the answer is only a prompt
 *  (no birth year, no amount, no income yet). */
export function resultShown(valid = true) {
  document.dispatchEvent(new CustomEvent('ms:result', { detail: { valid } }));
}

if (!window.__msFunnel) {
  window.__msFunnel = true;
  const tool = toolFor(location.pathname);
  const latch = new FunnelLatch(tool);
  const emit = (events: FunnelEvent[], extra: Record<string, string> = {}) => {
    for (const name of events) {
      document.dispatchEvent(new CustomEvent<FunnelDetail>('ms:analytics', { detail: { name, props: { tool, ...extra } } }));
    }
  };

  // A visitor's own edit in any form (every form on the site is a calculator). Programmatic
  // values and the example shown at load are not trusted events, so they never count.
  let timer = 0;
  const onEdit = (e: Event) => {
    if (!e.isTrusted || !(e.target instanceof Element) || !e.target.closest('form')) return;
    emit(latch.change());
  };
  document.addEventListener('input', onEdit, true);
  document.addEventListener('change', onEdit, true);

  // The home plan, "Your plan, step by step": seen when half of it, or half the screen, shows it.
  const plan = tool === 'plan' ? document.querySelector<HTMLElement>('#your-plan') : null;
  let planVisible = false;
  const checkPlan = () => { if (planVisible) emit(latch.planInView()); };
  if (plan && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      const screen = entry.rootBounds?.height ?? window.innerHeight;
      planVisible = entry.isIntersecting && (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= screen * 0.5);
      checkPlan();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(plan);
  }

  // A result that stands for SETTLE_MS with no newer result counts as seen. Each new result restarts
  // the wait; Enter or leaving a field (a `change` with no new answer) doesn't.
  document.addEventListener('ms:result', (e) => {
    latch.result(Boolean((e as CustomEvent<{ valid: boolean }>).detail?.valid));
    window.clearTimeout(timer);
    if (latch.pending) timer = window.setTimeout(() => { emit(latch.settled()); checkPlan(); }, SETTLE_MS);
  });

  // Referral links (every click, middle-click included) and "See the full plan"
  const onClick = (e: MouseEvent) => {
    if (!e.isTrusted || (e.type === 'auxclick' && e.button !== 1)) return;
    const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link) return;
    if (e.type === 'click' && link.matches('.pb-more')) { latch.fullPlan(); checkPlan(); }
    if (link.href.startsWith(REFERRAL.href)) emit(['referral_clicked'], { placement: placementOf(link.dataset.placement) });
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
}
