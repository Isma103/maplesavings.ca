#!/usr/bin/env node
// Post-build release gate for the static site in dist/.
// Runs in `npm run verify`, which is Vercel's build command, so any ERROR here
// fails the deployment and production stays on the last good build.
// Zero dependencies on purpose: regex parsing is enough for our own Astro output.
//
// Usage: node scripts/check-dist.mjs [distDir]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = process.argv[2] || 'dist';
const SITE = 'https://maplesavings.ca';
const REFERRAL_HREF = 'https://www.wealthsimple.com/invite/E7IMSP';
// Third-party script origins allowed on the site (privacy gate). Keep this list short and documented.
const SCRIPT_ORIGIN_ALLOWLIST = [
  'https://analytics.ahrefs.com',
  'https://static.cloudflareinsights.com', // injected by Cloudflare at the edge, never in our build
];
const TITLE_MAX = 65;
const DESC_MIN = 70;
const DESC_MAX = 165;
const JS_CHUNK_BUDGET = 60 * 1024; // per file, uncompressed

const errors = [];
const warnings = [];
const err = (page, msg) => errors.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

if (!existsSync(DIST)) {
  console.error(`check-dist: ${DIST}/ not found. Run the build first.`);
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const toUrlPath = (file) => {
  const rel = '/' + relative(DIST, file).split(sep).join('/');
  if (rel === '/404.html') return '/404.html';
  return rel.replace(/index\.html$/, '');
};
const fileForPath = (p) => {
  const clean = decodeURIComponent(p.split('#')[0].split('?')[0]);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, clean + '.html')];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
};

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const stripScriptsAndStyles = (html) =>
  html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<template\b[\s\S]*?<\/template>/gi, '');

const pages = new Map(); // urlPath -> { html, ids:Set }
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/gi)].map((m) => m[1]));
  pages.set(toUrlPath(file), { file, html, ids });
}

// Sitemap
const sitemapPath = join(DIST, 'sitemap.xml');
const sitemapUrls = new Set();
const sitemapLastmod = new Map();
if (!existsSync(sitemapPath)) err('sitemap.xml', 'missing');
else {
  const xml = readFileSync(sitemapPath, 'utf8');
  for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) sitemapUrls.add(m[1]);
  // Every URL carries the day its page last changed (src/lib/updated.ts), never a future day.
  const today = new Date().toISOString().slice(0, 10);
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1];
    const mod = (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1];
    if (loc && mod) sitemapLastmod.set(loc, mod);
    if (!mod || !/^\d{4}-\d{2}-\d{2}$/.test(mod)) err('sitemap.xml', `${loc}: missing or malformed lastmod`);
    else if (mod > today) err('sitemap.xml', `${loc}: lastmod ${mod} is in the future`);
  }
  for (const u of sitemapUrls) {
    if (!u.startsWith(SITE + '/')) err('sitemap.xml', `URL not on ${SITE}: ${u}`);
    else if (!fileForPath(u.slice(SITE.length))) err('sitemap.xml', `URL has no built page: ${u}`);
  }
}
const robotsPath = join(DIST, 'robots.txt');
if (!existsSync(robotsPath)) err('robots.txt', 'missing');
else if (!/Sitemap:\s*https:\/\/maplesavings\.ca\/sitemap\.xml/i.test(readFileSync(robotsPath, 'utf8'))) err('robots.txt', 'does not reference the sitemap');

const titles = new Map();
for (const [path, { html, ids }] of pages) {
  const is404 = path === '/404.html';
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  const body = stripScriptsAndStyles(html);
  const noindex = /<meta[^>]+name="robots"[^>]+noindex/i.test(head);

  if (!/<html[^>]*\slang="en-CA"/i.test(html) && !/<html[^>]*\slang="fr-CA"/i.test(html)) err(path, 'missing <html lang="en-CA|fr-CA">');

  // Title and description
  const title = decode(((head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim());
  if (!title) err(path, 'missing <title>');
  else {
    if (title.length > TITLE_MAX) warn(path, `title is ${title.length} chars (> ${TITLE_MAX}): "${title}"`);
    if (!is404 && !noindex) {
      if (titles.has(title)) err(path, `duplicate title also used by ${titles.get(title)}`);
      titles.set(title, path);
    }
  }
  const descTag = head.match(/<meta[^>]+name="description"[^>]*>/i);
  const desc = descTag ? decode(attr(descTag[0], 'content') || '') : '';
  if (!desc) err(path, 'missing meta description');
  else if (!is404 && (desc.length < DESC_MIN || desc.length > DESC_MAX)) warn(path, `meta description is ${desc.length} chars (want ${DESC_MIN}-${DESC_MAX})`);

  // Canonical
  if (!is404) {
    const canonTag = head.match(/<link[^>]+rel="canonical"[^>]*>/i);
    const canon = canonTag ? attr(canonTag[0], 'href') : null;
    if (!canon) err(path, 'missing canonical');
    else if (canon !== SITE + path) err(path, `canonical ${canon} does not match ${SITE + path}`);
    if (!noindex && !sitemapUrls.has(SITE + path)) err(path, 'indexable page missing from sitemap.xml');
    if (noindex && sitemapUrls.has(SITE + path)) err(path, 'noindex page listed in sitemap.xml');
    // Search and social basics: when the page last changed, and an absolute share image.
    if (!noindex && !/"@type":"WebPage"[^<]*?"dateModified":"\d{4}-\d{2}-\d{2}"/.test(html)) err(path, 'indexable page without WebPage dateModified markup');
    if (!noindex && !/<meta property="og:image" content="https:\/\/maplesavings\.ca\//.test(head)) err(path, 'missing absolute og:image');
  }

  // Exactly one H1
  const h1s = (body.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) err(path, `expected 1 <h1>, found ${h1s}`);

  // Rendering artifacts in visible text
  const text = body.replace(/<[^>]+>/g, ' ');
  for (const bad of ['NaN', 'undefined', '[object Object]', 'Infinity']) {
    if (new RegExp(`(^|[^A-Za-z])${bad.replace(/[[\]]/g, '\\$&')}([^A-Za-z]|$)`).test(text)) err(path, `visible text contains "${bad}"`);
  }

  // JSON-LD must parse
  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      const items = Array.isArray(data) ? data : [data];
      for (const it of items) {
        if (!it['@type']) err(path, 'JSON-LD item without @type');
        if (it['@type'] === 'BreadcrumbList') {
          for (const li of it.itemListElement || []) {
            if (!li.item?.startsWith(SITE + '/') || !fileForPath(li.item.slice(SITE.length))) err(path, `breadcrumb item has no built page: ${li.item}`);
          }
        }
        if (it['@type'] === 'WebPage' && !noindex) {
          const xmlMod = sitemapLastmod.get(SITE + path);
          if (xmlMod && it.dateModified !== xmlMod) err(path, `dateModified ${it.dateModified} differs from sitemap lastmod ${xmlMod}`);
        }
        if (it['@type'] === 'FAQPage') {
          const qs = it.mainEntity || [];
          if (!qs.length) err(path, 'FAQPage JSON-LD has no questions');
          for (const q of qs) if (!q.name || !q.acceptedAnswer?.text) err(path, 'FAQPage question missing name or answer');
        }
      }
    } catch (e) {
      err(path, `invalid JSON-LD: ${e.message}`);
    }
  }

  // Scripts and stylesheets: same-origin or allowlisted only (privacy gate)
  for (const m of html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"[^>]*>/gi)) {
    const src = m[1];
    if (/^https?:\/\//i.test(src) && !SCRIPT_ORIGIN_ALLOWLIST.some((o) => src.startsWith(o + '/'))) err(path, `third-party script not allowlisted: ${src}`);
  }
  for (const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/gi)) {
    const href = attr(m[0], 'href') || '';
    if (/^https?:\/\//i.test(href)) err(path, `third-party stylesheet: ${href}`);
  }

  // Images need alt
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) if (attr(m[0], 'alt') === null) err(path, `img without alt: ${m[0].slice(0, 80)}`);

  // Links
  let hasReferral = false;
  let linksDisclosure = false;
  for (const m of body.matchAll(/<a\b[^>]*>/gi)) {
    const tag = m[0];
    const rawHref = attr(tag, 'href');
    if (rawHref === null) continue;
    const href = decode(rawHref);
    const rel = (attr(tag, 'rel') || '').toLowerCase();
    const target = attr(tag, 'target');

    if (/wealthsimple\.com\/(?:[a-z-]+\/)?invite/i.test(href)) {
      hasReferral = true;
      if (href !== REFERRAL_HREF) err(path, `referral link is ${href}, expected ${REFERRAL_HREF}`);
      for (const r of ['sponsored', 'noopener']) if (!rel.split(/\s+/).includes(r)) err(path, `referral link missing rel="${r}"`);
      continue;
    }
    if (href === '/disclosure/' || href === SITE + '/disclosure/') linksDisclosure = true;
    if (target === '_blank' && /^https?:\/\//i.test(href) && !rel.includes('noopener') && !rel.includes('noreferrer')) warn(path, `target=_blank without rel=noopener: ${href}`);
    if (/^http:\/\/(www\.)?maplesavings\.ca/i.test(href)) err(path, `insecure self link: ${href}`);

    let internal = null;
    if (href.startsWith('/') && !href.startsWith('//')) internal = href;
    else if (href.startsWith(SITE + '/')) internal = href.slice(SITE.length);
    else if (/^https?:\/\/www\.maplesavings\.ca/i.test(href)) { err(path, `link to www host: ${href}`); continue; }
    if (internal !== null) {
      const [p, frag] = internal.split('#');
      const target = p === '' ? path : p;
      const f = fileForPath(target);
      if (!f) { err(path, `broken internal link: ${href}`); continue; }
      if (target.endsWith('.html') === false && !target.endsWith('/') && !/\.[a-z0-9]+$/i.test(target)) warn(path, `internal link without trailing slash: ${href}`);
      if (frag) {
        const tp = pages.get(target.endsWith('/') ? target : target + '/') || pages.get(target);
        if (tp && !tp.ids.has(frag)) err(path, `link to missing anchor: ${href}`);
      }
    } else if (href.startsWith('#') && href.length > 1 && !ids.has(href.slice(1))) {
      err(path, `same-page anchor not found: ${href}`);
    }
  }
  if (hasReferral && !linksDisclosure) err(path, 'has a referral link but no link to /disclosure/');
}

// JS chunk budget
for (const f of files.filter((f) => f.endsWith('.js'))) {
  const size = statSync(f).size;
  if (size > JS_CHUNK_BUDGET) warn(relative(DIST, f), `JS file is ${(size / 1024).toFixed(1)} KB (> ${JS_CHUNK_BUDGET / 1024} KB)`);
}

for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`check-dist: ${pages.size} pages, ${sitemapUrls.size} sitemap URLs, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
