#!/usr/bin/env node
// Post-build release gate for the static site in dist/.
// Runs in `npm run verify`, which is Vercel's build command, so any ERROR here
// fails the deployment and production stays on the last good build.
// Zero dependencies on purpose: regex parsing is enough for our own Astro output.
//
// Usage: node scripts/check-dist.mjs [distDir]
//
// Every referral button has the disclosure sentence before it, in the element that holds the button.
// French pages (under /fr/) are held to every rule below, plus their own (docs/FRENCH.md): <html lang>
// matches the URL, every pair of pages carries reciprocal hreflang links, a French page shows no leftover
// English (chrome, common English words, or a sentence of its English twin copied as it is), links only to
// French pages and shares the French image; an English page links to no French page but its language switch. Parity: every English page has a built French twin or is
// listed in scripts/fr-pending.json, a list that can only shrink (a listed page whose French twin is built
// is an error). Links to the French twins of listed pages are allowed until they are built, and a
// production build (Vercel production, or the main branch) fails while the list is not empty.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDated } from './dated-rules.mjs';

const DIST = process.argv[2] || 'dist';
const SITE = 'https://maplesavings.ca';
const REFERRAL_HREF = 'https://www.wealthsimple.com/invite/E7IMSP';
// Third-party script origins allowed on the site (privacy gate). Keep this list short and documented.
const SCRIPT_ORIGIN_ALLOWLIST = [
  'https://static.cloudflareinsights.com', // injected by Cloudflare at the edge, never in our build
];
const TITLE_MAX = 65;
const DESC_MIN = 70;
// Search results cut a description at about 155 to 160 characters (Ahrefs' audit of 2026-12-09 flagged two brackets
// guides at 163): a page over DESC_MAX fails the build, in either language, the 404s included (DECISIONS, wave 3 closing).
const DESC_MAX = 158;
const JS_CHUNK_BUDGET = 60 * 1024; // per file, uncompressed

const errors = [];
const warnings = [];
const err = (page, msg) => errors.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

// English pages whose French twin is not built yet (scripts/fr-pending.json; no file means none)
const PENDING_FILE = fileURLToPath(new URL('./fr-pending.json', import.meta.url));
const PENDING = existsSync(PENDING_FILE) ? new Set(JSON.parse(readFileSync(PENDING_FILE, 'utf8'))) : new Set();
// Words of the English chrome that must never show on a French page
const ENGLISH_TELLTALES = ['Skip to content', 'Calculators', 'Keep going', 'Questions people ask', 'Open a Wealthsimple account', 'How the referral works', 'Updated December', 'Home /'];
// The sentence said before every referral button, in each language (src/copy/site.*.ts, referral.before), word for
// word: tests/referral-terms.test.ts fails when the copy and this list differ. Each referral button must have it
// before it, inside the element that holds the button (Ad Standards: the disclosure comes before the link).
const DISCLOSURE_BEFORE = {
  'en-CA': 'Referral link: MapleSavings earns a bonus if you open and fund an account.',
  'fr-CA': 'Lien de parrainage\u00a0: MapleSavings reçoit une prime si vous ouvrez et approvisionnez un compte.',
};
// English on a French page: these words are never French, so more than one of them in a French page's visible text
// is English left behind (a string not translated, or hard-coded in a component).
const ENGLISH_WORDS = /\b(?:the|your|you|and|with|this|that|from|when|what|how)\b/gi;
// A French page may not repeat, word for word, a sentence of its English twin this long or longer and of four words or
// more (a string that was copied, not translated). Shorter runs are names, codes, addresses and figures, which the two
// languages share.
const SAME_TEXT_MIN = 30;
// Sentences that are the same in both languages on purpose (none so far)
const SAME_TEXT_ALLOWED = new Set([]);
const isFrench = (p) => p === '/fr/' || p.startsWith('/fr/');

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
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
/** Where the element that contains position `at` of `html` starts: the index of its start tag, from a scan of the tags before `at`. */
function parentStart(html, at) {
  const open = [];
  for (const m of html.slice(0, at).matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
    const tag = m[2].toLowerCase();
    if (m[1]) { const i = open.findLastIndex((o) => o.tag === tag); if (i >= 0) open.length = i; }
    else if (!m[3] && !VOID_TAGS.has(tag)) open.push({ tag, at: m.index });
  }
  return open.length ? open[open.length - 1].at : 0;
}
/** A page's visible sentences (its body's text, cut at tags and at sentence ends), each with its spaces made plain. */
const sentencesOf = (html) => stripScriptsAndStyles((html.match(/<body[\s\S]*<\/body>/i) || [''])[0])
  .split(/<[^>]+>/).flatMap((s) => decode(s).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/)).filter((s) => s.length >= SAME_TEXT_MIN && s.split(' ').length >= 4);
const sentenceCache = new Map();
const sentencesFor = (p) => { if (!sentenceCache.has(p)) sentenceCache.set(p, new Set(sentencesOf(pages.get(p)?.html ?? ''))); return sentenceCache.get(p); };

const pages = new Map(); // urlPath -> { html, ids:Set, lang, hreflang:Map, switchHref }
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  // Every wording chosen by the date, read on the days the year turns (scripts/dated-rules.mjs): none may name a day
  // that has passed as one still to come, or say a deposit made that day counts for a year it can't count for
  for (const m of html.matchAll(/\sdata-dated="([^"]*)"/g)) {
    let entries;
    try { entries = JSON.parse(decode(m[1])); } catch { err(toUrlPath(file), 'a data-dated attribute is not valid JSON'); continue; }
    for (const problem of checkDated(entries)) err(toUrlPath(file), `dated wording ${problem}`);
  }
  const ids = new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/gi)].map((m) => m[1]));
  const lang = (html.match(/<html[^>]*\slang="([^"]*)"/i) || [])[1] || '';
  const hreflang = new Map();
  for (const m of html.matchAll(/<link\b[^>]*\shreflang="([^"]+)"[^>]*>/gi)) {
    if (attr(m[0], 'rel') === 'alternate') hreflang.set(m[1], attr(m[0], 'href'));
  }
  const sw = html.match(/<a\b[^>]*\sdata-lang-switch\b[^>]*>/i);
  pages.set(toUrlPath(file), { file, html, ids, lang, hreflang, switchHref: sw ? attr(sw[0], 'href') : null });
}

// French twins not built yet: where the language switch of each listed English page points
const pendingFrench = new Set();
for (const p of PENDING) {
  const page = pages.get(p);
  if (!page || isFrench(p)) { err('fr-pending.json', `${p} is not a built English page`); continue; }
  if (!page.switchHref) { err(p, 'no language switch'); continue; }
  if (fileForPath(page.switchHref)) err('fr-pending.json', `${p}: its French page ${page.switchHref} is built, so remove it from the list`);
  else pendingFrench.add(page.switchHref);
}
const isPendingFrench = (p) => pendingFrench.has(p.split('#')[0].split('?')[0]);
let pendingLinks = 0;
if (PENDING.size && (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_GIT_COMMIT_REF === 'main')) {
  err('fr-pending.json', `${PENDING.size} English pages have no French page yet: a production build would link to French pages that do not exist`);
}

// Sitemap
const sitemapPath = join(DIST, 'sitemap.xml');
const sitemapUrls = new Set();
const sitemapLastmod = new Map();
const sitemapAlternates = new Map(); // loc -> Map(hreflang -> href)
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
    if (loc) sitemapAlternates.set(loc, new Map([...m[1].matchAll(/<xhtml:link\b[^>]*>/g)].map((x) => [attr(x[0], 'hreflang'), attr(x[0], 'href')])));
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

  const { lang, hreflang } = pages.get(path);
  const french = isFrench(path);
  if (lang !== (french ? 'fr-CA' : 'en-CA')) err(path, `<html lang="${lang}">, expected ${french ? 'fr-CA' : 'en-CA'}`);

  // hreflang: both pages of a pair name each other, and x-default is the English one
  if (!is404) {
    if (hreflang.size) {
      const enHref = hreflang.get('en-CA');
      const frHref = hreflang.get('fr-CA');
      if (!enHref || !frHref || !hreflang.get('x-default')) err(path, 'hreflang links incomplete (need en-CA, fr-CA and x-default)');
      else {
        if (hreflang.get('x-default') !== enHref) err(path, `hreflang x-default ${hreflang.get('x-default')} is not the English page ${enHref}`);
        const self = french ? frHref : enHref;
        const other = french ? enHref : frHref;
        if (self !== SITE + path) err(path, `hreflang for its own language points to ${self}`);
        if (!other.startsWith(SITE + '/') || !fileForPath(other.slice(SITE.length))) err(path, `hreflang target has no built page: ${other}`);
        else {
          const twin = pages.get(other.slice(SITE.length));
          if (!twin || twin.hreflang.get('en-CA') !== enHref || twin.hreflang.get('fr-CA') !== frHref) err(path, `hreflang not reciprocal with ${other}`);
        }
        const inSitemap = sitemapAlternates.get(SITE + path);
        if (inSitemap && !noindex && (inSitemap.get('en-CA') !== enHref || inSitemap.get('fr-CA') !== frHref || inSitemap.get('x-default') !== enHref)) err(path, 'sitemap.xml xhtml:link alternates differ from the page\'s hreflang links');
      }
    } else if (french) err(path, 'French page without hreflang links');
    else if (sitemapAlternates.get(SITE + path)?.size) err(path, 'sitemap.xml lists alternates the page does not carry');
    // Open Graph says the same language as the page, and names the other language when the page has a twin
    const ogLocale = attr((head.match(/<meta[^>]+property="og:locale"[^>]*>/i) || [''])[0], 'content');
    const ogAlternates = [...head.matchAll(/<meta[^>]+property="og:locale:alternate"[^>]*>/gi)].map((m) => attr(m[0], 'content'));
    if (ogLocale !== lang.replace('-', '_')) err(path, `og:locale ${ogLocale} does not match <html lang="${lang}">`);
    const otherLocale = french ? 'en_CA' : 'fr_CA';
    if (hreflang.size && (ogAlternates.length !== 1 || ogAlternates[0] !== otherLocale)) err(path, `og:locale:alternate should be ${otherLocale} (the page has hreflang links), found ${ogAlternates.join(', ') || 'none'}`);
    if (!hreflang.size && ogAlternates.length) err(path, 'og:locale:alternate on a page with no twin in the other language');
    // Parity: an English page has a built French twin, or is listed as pending
    if (!french) {
      if (hreflang.size && PENDING.has(path)) err(path, 'has a French page: remove it from scripts/fr-pending.json');
      if (!hreflang.size && !PENDING.has(path)) err(path, 'no French page: build it (docs/FRENCH.md) or list the path in scripts/fr-pending.json');
    }
  }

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
  else if (desc.length > DESC_MAX) err(path, `meta description is ${desc.length} chars (at most ${DESC_MAX}): "${desc}"`);
  else if (!is404 && desc.length < DESC_MIN) warn(path, `meta description is ${desc.length} chars (want ${DESC_MIN}-${DESC_MAX})`);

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
    // The share image is in the build, and it is the page's language's (SHARE_IMAGE in src/lib/site.ts)
    const ogImage = attr((head.match(/<meta property="og:image"[^>]*>/i) || [''])[0], 'content');
    if (ogImage?.startsWith(SITE + '/')) {
      if (!fileForPath(ogImage.slice(SITE.length))) err(path, `og:image is not in the build: ${ogImage}`);
      if (/\/og-image(?:-fr)?\.png$/.test(ogImage) && ogImage !== `${SITE}/og-image${french ? '-fr' : ''}.png`) err(path, `og:image ${ogImage} is not the ${french ? 'French' : 'English'} share image`);
    }
  }

  // Exactly one H1
  const h1s = (body.match(/<h1[\s>]/gi) || []).length;
  // The 404 page says it in both languages, one block each, and shows one of them (src/pages/404.astro)
  const h1Expected = is404 ? Math.max(1, (body.match(/\sdata-not-found="/g) || []).length) : 1;
  if (h1s !== h1Expected) err(path, `expected ${h1Expected} <h1>, found ${h1s}`);

  // Rendering artifacts in visible text
  const text = body.replace(/<[^>]+>/g, ' ');
  for (const bad of ['NaN', 'undefined', '[object Object]', 'Infinity']) {
    if (new RegExp(`(^|[^A-Za-z])${bad.replace(/[[\]]/g, '\\$&')}([^A-Za-z]|$)`).test(text)) err(path, `visible text contains "${bad}"`);
  }
  const flat = decode(text).replace(/\s+/g, ' ');
  if (french) for (const en of ENGLISH_TELLTALES) if (flat.includes(en)) err(path, `French page shows English chrome: "${en}"`);
  // English body text on a French page: English words, or a sentence of the English twin copied as it is
  if (french) {
    const words = flat.match(ENGLISH_WORDS) || [];
    if (words.length > 1) err(path, `French page shows English text (${words.length} English words: ${[...new Set(words.map((w) => w.toLowerCase()))].join(', ')})`);
    const twin = hreflang.get('en-CA');
    if (twin?.startsWith(SITE + '/') && pages.has(twin.slice(SITE.length))) {
      const english = sentencesFor(twin.slice(SITE.length));
      for (const s of new Set(sentencesOf(html))) if (english.has(s) && !SAME_TEXT_ALLOWED.has(s)) err(path, `French page repeats its English twin word for word: "${s.slice(0, 80)}"`);
    }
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
            if (li.item?.startsWith(SITE + '/') && isPendingFrench(li.item.slice(SITE.length))) continue;
            if (!li.item?.startsWith(SITE + '/') || !fileForPath(li.item.slice(SITE.length))) err(path, `breadcrumb item has no built page: ${li.item}`);
            if (french && !isFrench(li.item.slice(SITE.length))) err(path, `breadcrumb item is not French: ${li.item}`);
          }
        }
        if (it['@type'] === 'WebPage' && !noindex) {
          const xmlMod = sitemapLastmod.get(SITE + path);
          if (xmlMod && it.dateModified !== xmlMod) err(path, `dateModified ${it.dateModified} differs from sitemap lastmod ${xmlMod}`);
        }
        // Structured data in one language says so, and it is the page's
        if (['WebPage', 'Article', 'FAQPage', 'WebApplication'].includes(it['@type']) && typeof it.inLanguage === 'string' && it.inLanguage !== lang) err(path, `${it['@type']} inLanguage ${it.inLanguage} differs from <html lang="${lang}">`);
        if (it['@type'] === 'FAQPage') {
          const qs = it.mainEntity || [];
          if (!qs.length) err(path, 'FAQPage JSON-LD has no questions');
          for (const q of qs) if (!q.name || !q.acceptedAnswer?.text) err(path, 'FAQPage question missing name or answer');
          // Two paragraphs stripped of their tags without a space ("…absorb it.You also…"): use faqLd() (src/lib/schema.ts)
          for (const q of qs) if (/[a-zà-ÿ0-9%)][.!?][A-ZÀ-Ý]/.test(q.acceptedAnswer?.text ?? '')) err(path, `FAQ answer has sentences joined without a space: "${q.name}"`);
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
  // A French page's disclosure is the French one: where the English disclosure page's switch points
  const disclosurePath = french ? pages.get('/disclosure/')?.switchHref ?? '/fr/divulgation/' : '/disclosure/';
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
      // The disclosure sentence, before this very button and inside the element that holds it (not just somewhere on the page)
      const lead = decode(body.slice(parentStart(body, m.index), m.index).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
      if (DISCLOSURE_BEFORE[lang] && !lead.includes(DISCLOSURE_BEFORE[lang].replace(/\s+/g, ' '))) err(path, `referral link without the disclosure sentence before it in the same block ("${DISCLOSURE_BEFORE[lang].slice(0, 40)}…")`);
      for (const r of ['sponsored', 'noopener']) if (!rel.split(/\s+/).includes(r)) err(path, `referral link missing rel="${r}"`);
      continue;
    }
    // The funnel and the visit log count a click on any rel="sponsored" link as a referral click (REFERRAL_LINK in src/lib/funnel.ts)
    if (rel.split(/\s+/).includes('sponsored')) {
      err(path, `rel="sponsored" on a link that is not the referral link: ${href}`);
      continue;
    }
    if (href === disclosurePath || href === SITE + disclosurePath) linksDisclosure = true;
    if (target === '_blank' && /^https?:\/\//i.test(href) && !rel.includes('noopener') && !rel.includes('noreferrer')) warn(path, `target=_blank without rel=noopener: ${href}`);
    if (/^http:\/\/(www\.)?maplesavings\.ca/i.test(href)) err(path, `insecure self link: ${href}`);

    let internal = null;
    if (href.startsWith('/') && !href.startsWith('//')) internal = href;
    else if (href.startsWith(SITE + '/')) internal = href.slice(SITE.length);
    else if (/^https?:\/\/www\.maplesavings\.ca/i.test(href)) { err(path, `link to www host: ${href}`); continue; }
    if (internal !== null) {
      const [p, frag] = internal.split('#');
      const target = p === '' ? path : p;
      // A French page links to French pages only (the language switch and files excepted)
      if (french && target !== path && !isFrench(target) && !/\sdata-lang-switch(?=[\s>=/])/.test(tag) && !/^\/(?:_astro|api|favicon|og-image)/.test(target) && !/\.[a-z0-9]+$/i.test(target)) err(path, `French page links to an English page: ${href}`);
      // And an English page links to English pages only, except its language switch (the 404 page is in both languages)
      if (!french && !is404 && target !== path && isFrench(target) && !/\sdata-lang-switch(?=[\s>=/])/.test(tag)) err(path, `English page links to a French page: ${href}`);
      if (isPendingFrench(target)) { pendingLinks++; continue; }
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
  if (hasReferral && !linksDisclosure) err(path, `has a referral link but no link to ${disclosurePath}`);
}

// Calculator answers in the HTML (TS-01, 2026-12-09). A calculator's answer panel (a `.slip` that holds an
// `[data-example]` line) is what a crawler or an AI fetcher reads before any script runs, so it carries the page's
// example worked out, never "$0".
// R1: the panel's visible text (outside `hidden` elements) holds no zero amount ("$0", "0 $", "0%", "0 %"), except
//     inside `[data-zero-ok]`.
// R2: the example line names a figure; on a tax calculator (one with a province list), the year and a province too.
// R3: the first 150 words of <main> after the breadcrumb (menus aside) hold a money amount, and on a tax calculator a year.
// R4 (wave-1 code review, 2026-12-09): the panel's visible text holds at least one money amount; the masthead holds
//     at most one `[data-answer]` sentence, with a money amount (and a year on a tax calculator): since v16 a page whose
//     panel already says the example doesn't say it twice (the owner's least-text rule); and every calculator
//     that answers an example has its panel, in both languages (EXAMPLE_PAGES), so a page that loses its
//     `data-example` marker fails instead of going unchecked. R1 also catches a zero in cents ("0¢", « 0 ¢ »).
const EXAMPLE_PAGES = ['/fhsa-calculator/', '/rrsp-calculator/', '/take-home-pay/', '/tax-refund/', '/capital-gains/', '/investment-calculator/',
  '/alberta/', '/bc/', '/manitoba/', '/new-brunswick/', '/newfoundland/', '/nova-scotia/', '/northwest-territories/', '/nunavut/', '/ontario/',
  '/pei/', '/quebec/', '/saskatchewan/', '/yukon/'];
const examplePages = new Set();
/** The index just past the end of the element whose start tag is at `start` (our own well-formed output). */
function elementEnd(html, start) {
  let depth = 0;
  const re = /<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;
  re.lastIndex = start;
  for (let m; (m = re.exec(html));) {
    const tag = m[2].toLowerCase();
    if (m[1]) { if (--depth === 0) return re.lastIndex; }
    else if (!m[3] && !VOID_TAGS.has(tag)) depth++;
  }
  return html.length;
}
/** `html` without the elements that carry `hidden` (or `data-zero-ok`), and without their contents. */
function dropHidden(html) {
  for (;;) {
    const m = html.match(/<[a-zA-Z][\w-]*\b[^>]*\s(?:hidden|data-zero-ok)(?=[\s>=/])[^>]*>/);
    if (!m) return html;
    html = html.slice(0, m.index) + html.slice(elementEnd(html, m.index));
  }
}
const textOf = (html) => decode(stripScriptsAndStyles(html).replace(/<[^>]+>/g, ' ')).replace(/&nbsp;/g, ' ');
const ZERO_NODE = /^[−-]?(?:\$0(?:\.0+)?|0(?:,0+)?[\s  ]\$|0(?:[.,]0+)?[   ]?%|0[   ]?¢)$/;
const ZERO_IN_TEXT = /(?:^|[ (])[−-]?(?:\$0(?![\d,.]*\d)|0(?:,0+)?[  ]\$|0(?:[.,]0+)?[  ]?%|0[  ]?¢)/;
const PROVINCE_WORDS = /Alberta|British Columbia|Colombie-Britannique|Manitoba|New Brunswick|Nouveau-Brunswick|Newfoundland|Terre-Neuve|Nova Scotia|Nouvelle-Écosse|Northwest Territories|Territoires du Nord-Ouest|Nunavut|Ontario|Prince Edward Island|Île-du-Prince-Édouard|Quebec|Québec|Saskatchewan|Yukon/;
const MONEY = /\$\s?\d|\d[   ]?\$/;
for (const [path, { html }] of pages) {
  const main = (html.match(/<main\b[\s\S]*<\/main>/i) || [''])[0];
  const taxCalc = /<select\b[^>]*\sid="[a-z]-province"/.test(main);
  let panels = 0;
  for (const m of main.matchAll(/<(section|div)\b[^>]*\sclass="[^"]*\bslip\b[^"]*"[^>]*>/g)) {
    const panel = main.slice(m.index, elementEnd(main, m.index));
    if (!/\sdata-example(?=[\s>=])/.test(panel)) continue;
    panels++;
    // R1, node by node (the figures sit in their own elements) and inside sentences
    const shown = dropHidden(panel);
    for (const node of stripScriptsAndStyles(shown).split(/<[^>]+>/).map((s) => decode(s).replace(/&nbsp;/g, ' ').trim()).filter(Boolean)) {
      if (ZERO_NODE.test(node) || ZERO_IN_TEXT.test(node)) err(path, `the answer panel shows a zero amount before any script runs: "${node.slice(0, 80)}" (TS-01)`);
    }
    // R2: the line that holds the "Example" label (`[data-example-line]`: since the production QA of wave 2 the label
    // is one chip of it, and "Your figures" takes its place once the visitor types), or the label itself
    const LINE = /<[a-zA-Z][\w-]*\b[^>]*\sdata-example-line(?=[\s>=])[^>]*>/;
    const LABEL = /<[a-zA-Z][\w-]*\b[^>]*\sdata-example(?=[\s>=])[^>]*>/;
    const ex = panel.match(LINE) ?? panel.match(LABEL);
    const line = ex ? textOf(panel.slice(ex.index, elementEnd(panel, ex.index))) : '';
    if (!/\d/.test(line)) err(path, `the example line names no figure: "${line.trim().slice(0, 80)}" (TS-01)`);
    if (taxCalc && !(/\b20\d\d\b/.test(line) && PROVINCE_WORDS.test(line))) err(path, `the example line names no year or no province: "${line.trim().slice(0, 80)}" (TS-01)`);
    // R4: an answer to read beside the example line, so a hidden or emptied panel can't pass R1 by showing nothing
    const exShown = shown.match(LINE) ?? shown.match(LABEL);
    const answerPart = exShown ? shown.slice(0, exShown.index) + shown.slice(elementEnd(shown, exShown.index)) : shown;
    if (!MONEY.test(textOf(answerPart))) err(path, 'the answer panel shows no money amount beside its example line before any script runs (TS-01)');
  }
  if (!panels) continue;
  examplePages.add(path);
  // R4: at most one answer sentence, in the masthead, with its figure (and its year on a tax calculator)
  const mh = main.match(/<header\b[^>]*\sclass="[^"]*\bmasthead\b[^"]*"[^>]*>/);
  const masthead = mh ? main.slice(mh.index, elementEnd(main, mh.index)) : '';
  const answers = [...masthead.matchAll(/<[a-zA-Z][\w-]*\b[^>]*\sdata-answer(?=[\s>=])[^>]*>/g)];
  const inMain = (main.match(/<[a-zA-Z][\w-]*\b[^>]*\sdata-answer(?=[\s>=])/g) || []).length;
  if (answers.length !== inMain || inMain > 1) err(path, `want at most one [data-answer] sentence, in the masthead; found ${answers.length} there and ${inMain} in <main> (TS-01)`);
  else if (answers.length === 1) {
    const said = textOf(masthead.slice(answers[0].index, elementEnd(masthead, answers[0].index)));
    if (!MONEY.test(said) || (taxCalc && !/\b20\d\d\b/.test(said))) err(path, `the answer sentence names no money amount${taxCalc ? ' or no year' : ''}: "${said.trim().slice(0, 80)}" (TS-01)`);
  }
  // R3
  const afterCrumbs = main.replace(/<nav\b[^>]*aria-label="(?:Breadcrumb|Fil d’Ariane)"[\s\S]*?<\/nav>/, '');
  const first = textOf(dropHidden(afterCrumbs).replace(/<select\b[\s\S]*?<\/select>/g, ' ')).replace(/\s+/g, ' ').trim().split(' ').slice(0, 150).join(' ');
  if (!MONEY.test(first) || (taxCalc && !/\b20\d\d\b/.test(first))) err(path, `no answer with a money amount${taxCalc ? ' and a year' : ''} in the first 150 words (TS-01)`);
}
// R4: every calculator that answers its example still has its panel, in English and in French
for (const p of EXAMPLE_PAGES) if (!examplePages.has(p)) err(p, 'no answer panel with [data-example]: the page no longer answers its example in the HTML (TS-01)');
if (examplePages.size !== EXAMPLE_PAGES.length * 2) err('dist', `${examplePages.size} pages answer an example in the HTML, want ${EXAMPLE_PAGES.length * 2} (${EXAMPLE_PAGES.length} in each language; update EXAMPLE_PAGES when a calculator is added)`);

// JS chunk budget
for (const f of files.filter((f) => f.endsWith('.js'))) {
  const size = statSync(f).size;
  if (size > JS_CHUNK_BUDGET) warn(relative(DIST, f), `JS file is ${(size / 1024).toFixed(1)} KB (> ${JS_CHUNK_BUDGET / 1024} KB)`);
}

for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
const frenchPages = [...pages.keys()].filter(isFrench).length;
console.log(`check-dist: ${pages.size} pages (${frenchPages} French), ${sitemapUrls.size} sitemap URLs, ${errors.length} errors, ${warnings.length} warnings`);
if (PENDING.size) console.log(`check-dist: French site in progress: ${PENDING.size} English pages listed in scripts/fr-pending.json; ${pendingLinks} links point to their French pages, not built yet`);
process.exit(errors.length ? 1 : 0);
