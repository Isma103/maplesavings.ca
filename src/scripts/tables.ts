// Wide tables on narrow screens (post-deploy design review F3 and F4, 2026-12-09). A table wider than its
// box scrolls inside it: `.table-wrap` is a labelled region you can focus and scroll with the keyboard, and
// its first column stays put (global.css). This makes the scroll obvious: it marks the side that has more
// (data-overflow="left right", which global.css turns into an edge fade and a shadow on the first column), and
// puts a short line above the table for as long as it is wider than its box. The line's words are the
// page's own (data-table-hint on <body>, from src/copy/chrome.*.ts). Without JavaScript the table still
// scrolls, with the soft edge shadows global.css draws on its own.
const wraps = document.querySelectorAll<HTMLElement>('.table-wrap');
const words = document.body.dataset.tableHint;

function mark(wrap: HTMLElement) {
  const over = wrap.scrollWidth - wrap.clientWidth > 1;
  const left = over && wrap.scrollLeft > 1;
  const right = over && wrap.scrollLeft + wrap.clientWidth < wrap.scrollWidth - 1;
  const more = [left ? 'left' : '', right ? 'right' : ''].filter(Boolean).join(' ');
  if ((wrap.dataset.overflow ?? '') !== more) {
    if (more) wrap.dataset.overflow = more;
    else delete wrap.dataset.overflow;
  }
  let hint = wrap.previousElementSibling as HTMLElement | null;
  if (!hint?.classList.contains('table-hint')) {
    if (!over || !words) return;
    hint = document.createElement('p');
    hint.className = 'table-hint';
    // The region's own label names the table; the line is for eyes only
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = words;
    wrap.before(hint);
  }
  hint.hidden = !over;
}

if (wraps.length && 'ResizeObserver' in window) {
  // A size change re-checks (a phone turned sideways, a folded table opened); so does a scroll, and a table that
  // grows or shrinks inside a box that keeps its size (a web font arriving). The first check waits for the page's
  // fonts: measured with a fallback font, a table that fits could look wider than its box for a moment, and the
  // line would appear and go again, moving the table (a layout shift that depended on when this script ran;
  // PROGRESS v14.2, 0b).
  const watch = new ResizeObserver((entries) => entries.forEach((e) => {
    const wrap = (e.target as HTMLElement).closest<HTMLElement>('.table-wrap');
    if (wrap) mark(wrap);
  }));
  const start = () => wraps.forEach((wrap) => {
    watch.observe(wrap);
    const table = wrap.querySelector('table');
    if (table) watch.observe(table);
    wrap.addEventListener('scroll', () => mark(wrap), { passive: true });
  });
  if (document.fonts?.ready) document.fonts.ready.then(start, start);
  else start();
}
