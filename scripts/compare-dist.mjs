#!/usr/bin/env node
// Proves that a refactor left the English site as it was: compares every page of a reference build
// (usually a fresh build of main) with the same page of a new build, after removing only what the
// French site adds to an English page on purpose:
//   (a) the <link rel="alternate" hreflang="..."> tags,
//   (b) the language switch: every element carrying data-lang-switch, and the CSS rules whose selector
//       names it (.lang-switch), which come inlined in each page's <style>; also the CSS rules that can
//       only ever match a French page (every selector in the rule starts with html:lang(fr)),
//   (c) the hash in asset names under /_astro/ (a changed script gets a new name).
// Nothing else is normalised. 404.html carries both languages on purpose, so a difference there is
// reported as intended. Pages present only in the new build (the French ones) are counted, not compared.
// sitemap.xml is XML and changes on purpose (French URLs, xhtml:link alternates): compare it by eye.
//
// Usage: node scripts/compare-dist.mjs <newDist> <referenceDist>
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const [NEW, REF] = process.argv.slice(2);
if (!NEW || !REF) {
  console.error('usage: node scripts/compare-dist.mjs <newDist> <referenceDist>');
  process.exit(2);
}
for (const d of [NEW, REF]) if (!existsSync(d)) { console.error(`compare-dist: ${d} not found`); process.exit(2); }

const INTENDED = new Map([['404.html', 'intended: the 404 page carries both languages']]);

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const pagesOf = (dir) => walk(dir).filter((f) => /(^|[\\/])(index|404)\.html$/.test(f)).map((f) => relative(dir, f).split(sep).join('/'));

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Remove every element whose start tag carries data-lang-switch, with its content. */
function stripSwitch(html) {
  const open = /<([a-zA-Z][\w-]*)\b[^>]*?\sdata-lang-switch(?=[\s=>/])[^>]*>/;
  for (;;) {
    const m = open.exec(html);
    if (!m) return html;
    const tag = m[1].toLowerCase();
    const start = m.index;
    let end = start + m[0].length;
    if (!VOID.has(tag)) {
      const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
      re.lastIndex = end;
      let depth = 1;
      let t;
      while (depth > 0 && (t = re.exec(html))) {
        depth += t[1] ? -1 : 1;
        end = re.lastIndex;
      }
      if (depth > 0) throw new Error(`unclosed <${tag} data-lang-switch>`);
    }
    html = html.slice(0, start) + html.slice(end);
  }
}

/** Split minified CSS into top-level blocks ("selector{...}" or "@media ...{...}"). */
function blocks(css) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) { out.push(css.slice(from, i + 1)); from = i + 1; }
    } else if (c === ';' && depth === 0) { out.push(css.slice(from, i + 1)); from = i + 1; }
  }
  if (from < css.length) out.push(css.slice(from));
  return out;
}
const SWITCH_SELECTOR = /lang-switch/;
const frenchOnly = (selectors) => selectors.split(',').every((s) => s.trim().startsWith('html:lang(fr)'));
/** Drop the CSS rules that style the language switch or match French pages only, inside @media/@supports blocks too. */
function stripSwitchCss(css) {
  return blocks(css).map((b) => {
    const brace = b.indexOf('{');
    if (brace < 0) return b;
    const head = b.slice(0, brace);
    if (head.startsWith('@media') || head.startsWith('@supports') || head.startsWith('@container') || head.startsWith('@layer')) {
      const inner = stripSwitchCss(b.slice(brace + 1, -1));
      return inner ? `${head}{${inner}}` : '';
    }
    return SWITCH_SELECTOR.test(head) || frenchOnly(head) ? '' : b;
  }).join('');
}

function normalise(html) {
  let h = html.replace(/<link\b[^>]*\shreflang=[^>]*>/gi, '');
  h = stripSwitch(h);
  h = h.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_, attrs, css) => `<style${attrs}>${stripSwitchCss(css)}</style>`);
  h = h.replace(/(\/_astro\/[\w.@-]+?)\.[A-Za-z0-9_-]{8}\.(js|mjs|css|woff2?|svg|png|webp|avif|jpe?g)/g, '$1.HASH.$2');
  return h;
}

const ref = pagesOf(REF);
const now = new Set(pagesOf(NEW));
let same = 0;
let intended = 0;
const bad = [];
for (const rel of ref.sort()) {
  const label = '/' + rel.replace(/index\.html$/, '');
  if (!now.has(rel)) { bad.push(rel); console.log(`MISSING   ${label}`); continue; }
  now.delete(rel);
  const a = normalise(readFileSync(join(NEW, rel), 'utf8'));
  const b = normalise(readFileSync(join(REF, rel), 'utf8'));
  if (a === b) { same++; console.log(`identical ${label}`); continue; }
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const from = Math.max(0, i - 60);
  if (INTENDED.has(rel)) {
    intended++;
    console.log(`differs   ${label}  (${INTENDED.get(rel)})`);
    continue;
  }
  bad.push(rel);
  console.log(`DIFFERS   ${label} at character ${i}`);
  console.log(`  new: ${JSON.stringify(a.slice(from, from + 300))}`);
  console.log(`  ref: ${JSON.stringify(b.slice(from, from + 300))}`);
}
const added = [...now].sort();
console.log(`\ncompare-dist: ${ref.length} reference pages: ${same} identical, ${intended} intended difference(s), ${bad.length} unintended difference(s) or missing.`);
if (added.length) console.log(`Only in ${NEW} (not compared): ${added.map((r) => '/' + r.replace(/index\.html$/, '')).join(' ')}`);
console.log('Normalised: hreflang alternate links, [data-lang-switch] elements, CSS rules naming lang-switch or starting with html:lang(fr), /_astro/ hashes. sitemap.xml is not compared: check it by eye.');
process.exit(bad.length ? 1 : 0);
