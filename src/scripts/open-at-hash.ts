/** Opens the fold a link points at, or points into (/methodology/#sources), on arrival and on a click in the page. */
export function openAtHash(): void {
  const show = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    // A shared scenario writes key=value pairs after the #, never an id
    if (!id || id.includes('=')) return;
    const target = document.getElementById(id);
    if (!target) return;
    let closed = false;
    for (let el: Element | null = target; el; el = el.parentElement) if (el instanceof HTMLDetailsElement && !el.open) { el.open = true; closed = true; }
    if (closed) target.scrollIntoView();
  };
  show();
  addEventListener('hashchange', show);
}
