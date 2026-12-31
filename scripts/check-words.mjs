// Least text: what a reader sees on a page before opening anything, measured on the built HTML.
//   npm run check:words            fails when a page is over its limit or shows a paragraph over MAX_BLOCK words
//   node scripts/check-words.mjs dist --list    every page, longest first
// The owner's rule (2026-12-31): "as much information with as little text as possible". Folding is not a way
// around it: an opened answer has a limit too (MAX_OPEN), so a long text is cut or turned into rows, not hidden.
// Counted: the page between the header and the footer. Not counted: menus' options, text for screen readers only,
// tables (figures are the information), and anything inside a closed fold.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const LIST = process.argv.includes('--list');
/** No visible paragraph, list item or definition may be longer, in words. French says the same in about a quarter more. */
const MAX_BLOCK = { en: 25, fr: 32 };
/** The same inside a fold, once opened. */
const MAX_OPEN = { en: 40, fr: 50 };
/** Visible words a page, by kind; French gets a quarter more. */
const MAX_PAGE = { home: 700, calculator: 460, province: 520, guide: 600, other: 350 };
const FR_MORE = 1.25;

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP = new Set(['script', 'style', 'template', 'svg', 'select', 'noscript', 'head', 'title']);
const BLOCK = new Set(['p', 'li', 'label', 'button', 'dd', 'figcaption', 'blockquote', 'dt', 'summary', 'h1', 'h2', 'h3', 'h4']);
const wordsIn = (s) => (s.replace(/&nbsp;|&#160;|\u00a0/g, ' ').replace(/&[a-z#0-9]+;/gi, ' x ').match(/[\p{L}\p{N}$][^\s]*/gu) ?? []).length;

/** The page's visible words, and its blocks of text with where each one stands. */
export function read(html) {
  const stack = []; const blocks = []; let visible = 0; let open = null;
  const state = () => stack[stack.length - 1] ?? { skip: false, folded: false, table: false };
  const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--') || m[0].startsWith('<!')) continue;
    const tag = m[1]?.toLowerCase();
    if (!tag) {
      const s = state(); if (s.skip) continue;
      const n = wordsIn(m[0]);
      if (open && !s.table) { open.text += m[0]; open.n += n; }
      if (!s.folded && !s.table) visible += n;
      continue;
    }
    if (m[0][1] === '/') {
      let i = stack.length - 1; while (i >= 0 && stack[i].tag !== tag) i--;
      if (i < 0) continue;
      const gone = stack.splice(i); if (gone.some((g) => g.block)) { const b = gone.find((g) => g.block).block; if (b.n) blocks.push(b); open = [...stack].reverse().find((x) => x.block)?.block ?? null; }
      continue;
    }
    const attrs = m[2] ?? ''; const up = state();
    const cls = /class="([^"]*)"/.exec(attrs)?.[1] ?? '';
    const skip = up.skip || SKIP.has(tag) || /(^|\s)hidden(=|\s|$)/.test(attrs.replace(/"[^"]*"/g, '""')) || /visually-hidden|skip-link/.test(cls) || (tag === 'header' && /site-header|bar|top/.test(cls) && !/masthead/.test(cls)) || (tag === 'footer' && /site-footer/.test(cls)) || /aria-hidden="true"/.test(attrs);
    // A closed fold hides everything in it but its summary
    const closed = tag === 'details' && !/\sopen(=|\s|$)/.test(attrs);
    const folded = tag === 'summary' && up.closed ? up.outer : up.folded || up.closed;
    if (VOID.has(tag) || m[0].endsWith('/>')) continue;
    const rec = { tag, skip, folded: !!folded, table: up.table || tag === 'table', closed, outer: !!(up.folded || up.closed) };
    // What a fold holds is its own block, even inside a list item
    if ((BLOCK.has(tag) || (up.closed && tag !== 'summary')) && !skip) { rec.block = { tag, text: '', n: 0, folded: rec.folded, table: rec.table }; open = rec.block; }
    stack.push(rec);
  }
  return { visible, blocks };
}

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f === 'index.html') files.push(p); } })(DIST);
const rows = []; const bad = [];
for (const f of files) {
  const path = `/${relative(DIST, f).replace(/\\/g, '/').replace(/index\.html$/, '')}`;
  const html = readFileSync(f, 'utf8'); if (/http-equiv="refresh"|name="robots" content="noindex/.test(html)) continue;
  const lang = path.startsWith('/fr/') ? 'fr' : 'en';
  const { visible, blocks } = read(html);
  const kind = path === '/' || path === '/fr/' ? 'home' : /\/(blog|guides)\/.+/.test(path) ? 'guide' : /data-lead="tax"/.test(html) ? 'province' : /class="[^"]*\btool\b[^"]*"/.test(html) && !/\/(blog|guides)\/$/.test(path) ? 'calculator' : 'other';
  const limit = Math.round(MAX_PAGE[kind] * (lang === 'fr' ? FR_MORE : 1));
  const seen = blocks.filter((b) => !b.folded && !b.table).sort((a, b) => b.n - a.n); const folded = blocks.filter((b) => b.folded && !b.table).sort((a, b) => b.n - a.n);
  rows.push({ path, kind, visible, limit, longest: seen[0]?.n ?? 0, opened: folded[0]?.n ?? 0 });
  const clip = (b) => `"${b.text.replace(/\s+/g, ' ').trim().slice(0, 90)}…"`;
  if (visible > limit) bad.push(`${path} (${kind}): ${visible} visible words, limit ${limit}`);
  for (const b of seen) if (b.n > MAX_BLOCK[lang]) bad.push(`${path}: a ${b.tag} of ${b.n} words, limit ${MAX_BLOCK[lang]}: ${clip(b)}`);
  // The terms' legal clauses keep their exact wording
  for (const b of folded) if (b.n > MAX_OPEN[lang] && !/^\/(terms|fr\/conditions)\/$/.test(path)) bad.push(`${path}: a folded ${b.tag} of ${b.n} words, limit ${MAX_OPEN[lang]}: ${clip(b)}`);
}
if (LIST) for (const r of rows.sort((a, b) => b.visible - a.visible)) console.log(`${String(r.visible).padStart(5)} /${String(r.limit).padStart(4)}  p ${String(r.longest).padStart(3)}  fold ${String(r.opened).padStart(3)}  ${r.kind.padEnd(10)} ${r.path}`);
if (bad.length) { console.error(bad.slice(0, 400).join('\n')); console.error(`check:words: ${bad.length} to fix on ${rows.length} pages`); process.exit(1); }
console.log(`check:words: ${rows.length} pages within their limits`);
