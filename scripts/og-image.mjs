#!/usr/bin/env node
// Renders the site's share images and icons from the built site, so they show what the site really shows.
//
//   npm run build && node scripts/og-image.mjs
//
// public/og-image.png (English) and public/og-image-fr.png (French), 1200 x 630: the home page's first screen as built
// (the hills, the headline, and the one-sentence plan with its answer and the line saying it is an estimate). The figures are the home page's example, which
// planView() (src/lib/plan-view.ts) computes from the tax engine at build time, so a new tax year or a new example
// changes the image the next time this runs. The answer card carries the page's own "Example" / « Exemple » stamp,
// and says "less tax", as the page does: the image never says what a visitor will get back.
//
// public/favicon.ico (16, 32 and 48 px), public/apple-touch-icon.png (180 px, square: iOS rounds the corners itself)
// and public/icon-512.png: drawn from public/favicon.svg. Base.astro links all of them.
//
// Look at every image after running this (docs/FRENCH.md, "Share images"). Needs Playwright's Chromium
// (`npx playwright install chromium`, already there for the e2e tests). Nothing is sent anywhere: the pages are
// served from dist/ on 127.0.0.1 and the visit log's endpoint is blocked.
import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';

const DIST = resolve(process.argv[2] ?? 'dist');
const PUBLIC = resolve('public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

const server = createServer(async (req, res) => {
  let file = normalize(join(DIST, decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)));
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

// The first screen of the home page, laid out for 1200 x 630: the header, the lines under the headline, the plan's
// second sentence and hints, and the link under the answer are hidden; the logo is put above the headline.
const SHARE_CSS = `
  .skip-link, .site-header, .hero .trust, .hero .lede, .hero .fact, .say-more, .say-hint, .pb-more,
  main > :not(.hero), .site-footer, [data-load-failed-note] { display: none !important; }
  html, body { overflow: hidden !important; background: var(--paper, #fbf8f3) !important; }
  * { transition: none !important; animation: none !important; }
  [data-enter] { opacity: 1 !important; transform: none !important; }
  .hero { padding: 0 !important; margin: 0 !important; }
  .hero > .wrap { max-width: none !important; padding: 0 !important; }
  .hero .frame { width: 1200px !important; height: 630px !important; min-height: 0 !important; margin: 0 !important; border-radius: 0 !important; padding: 0 !important; box-sizing: border-box; }
  .hero .hero-grid { display: grid !important; grid-template-columns: 560px 468px !important; gap: 0 76px !important; align-items: center !important; height: 630px !important; padding: 0 48px 0 64px !important; box-sizing: border-box; }
  .hero .hero-copy { align-self: center; padding: 0 !important; }
  .hero h1 { font-size: 84px !important; line-height: 1.02 !important; margin: 26px 0 0 !important; max-width: 11ch; }
  .share-logo { display: flex; align-items: center; gap: 14px; font: 700 30px/1 var(--font-display, 'Bricolage Grotesque Variable', sans-serif); color: var(--ink, #1c1713); letter-spacing: -0.01em; }
  .share-logo svg { width: 46px; height: 46px; }
  .hero .hero-tool { align-self: center; margin: 0 !important; }
  .hero .pb { margin: 0 !important; }
`;

async function shareImage(browser, path, out) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await page.route('**/api/**', (r) => r.abort());
  await page.goto(origin + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: SHARE_CSS });
  await page.evaluate(() => {
    const logo = document.querySelector('.site-header .logo')?.cloneNode(true);
    const copy = document.querySelector('.hero .hero-copy');
    if (!logo || !copy) throw new Error('home page: no logo or hero copy');
    const box = document.createElement('div');
    box.className = 'share-logo';
    box.append(logo.querySelector('svg'), logo.querySelector('.logo-word')?.textContent ?? 'MapleSavings');
    copy.prepend(box);
    window.scrollTo(0, 0);
  });
  // What the image says, read back from the page as it is drawn
  const said = await page.evaluate(() => ({
    h1: document.querySelector('.hero h1')?.textContent,
    stamp: document.querySelector('[data-stamp]')?.textContent,
    big: document.querySelector('[data-s="big"]')?.textContent,
    back: document.querySelector('[data-s="backLabel"]')?.textContent,
    note: document.querySelector('[data-s="bigNote"]')?.textContent,
    you: document.querySelector('[data-s="youLabel"]')?.textContent,
    stampShown: !!document.querySelector('[data-stamp]') && !document.querySelector('[data-stamp]').hidden,
  }));
  if (!said.stampShown) throw new Error(`${path}: the answer has no "Example" stamp`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(PUBLIC, out), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await page.close();
  console.log(`${out}: ${JSON.stringify(said)}`);
}

const svg = readFileSync(join(PUBLIC, 'favicon.svg'), 'utf8');
// Square, no rounded corners and no transparency (iOS draws transparent corners black and rounds the icon itself)
const squareSvg = svg.replace(/<rect width="32" height="32" rx="9"/, '<rect width="32" height="32"');
if (squareSvg === svg) throw new Error('favicon.svg: background rect not found');

async function png(browser, source, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  const src = `data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}`;
  await page.setContent(`<html><body style="margin:0;background:transparent"><img src="${src}" width="${size}" height="${size}" style="display:block"></body></html>`);
  const buf = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
  return buf;
}

/** An .ico file holding PNG images (every browser since IE 11 and Windows Vista reads PNG inside ICO). */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e); head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((im) => im.data)]);
}

const browser = await chromium.launch();
try {
  await shareImage(browser, '/', 'og-image.png');
  await shareImage(browser, '/fr/', 'og-image-fr.png');
  await writeFile(join(PUBLIC, 'apple-touch-icon.png'), await png(browser, squareSvg, 180));
  await writeFile(join(PUBLIC, 'icon-512.png'), await png(browser, svg, 512));
  const sizes = [16, 32, 48];
  await writeFile(join(PUBLIC, 'favicon.ico'), ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(browser, svg, size) })))));
  console.log('apple-touch-icon.png (180), icon-512.png, favicon.ico (16, 32, 48): written');
} finally {
  await browser.close();
  server.close();
}
