/**
 * Mobile results bar: once the visitor has changed something, and while the form is on screen and
 * the result card isn't, show the headline number in a slim bar at the bottom. Returns a setter for its label and value.
 */
export function mountPeek(form: Element, result: Element) {
  const bar = document.createElement('div');
  bar.className = 'peek-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span></span><b class="money"></b>';
  document.body.appendChild(bar);
  const [label, value] = [bar.querySelector('span')!, bar.querySelector('b')!];
  if ('IntersectionObserver' in window) {
    let formIn = false, resultIn = false, used = false;
    const update = () => bar.classList.toggle('show', used && formIn && !resultIn);
    // Until the visitor changes something the figure is the example's, so the bar waits
    const firstUse = () => { used = true; update(); };
    form.addEventListener('input', firstUse, { once: true });
    form.addEventListener('change', firstUse, { once: true });
    new IntersectionObserver(([e]) => { formIn = e.isIntersecting; update(); }).observe(form);
    new IntersectionObserver(([e]) => { resultIn = e.isIntersecting; update(); }, { threshold: 0.2 }).observe(result);
  }
  return (l: string, v: string) => { label.textContent = l; value.textContent = v; bar.hidden = !v; };
}
