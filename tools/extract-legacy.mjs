// One-off: pull v1 guide and info page content into src/content/pages/*.json for the rebuild.
import { parse } from 'node-html-parser';
import fs from 'node:fs';
const pages = ['blog/tax-brackets-canada-2025', 'blog/how-to-reduce-taxes-canada', 'blog/marginal-tax-rate-explained', 'blog/rrsp-vs-fhsa', 'about', 'methodology', 'disclosure', 'privacy', 'terms', 'blog'];
fs.mkdirSync('src/content/pages', { recursive: true });
for (const p of pages) {
  const root = parse(fs.readFileSync(`legacy/${p}/index.html`, 'utf8'));
  const title = root.querySelector('title')?.text.trim();
  const description = root.querySelector('meta[name="description"]')?.getAttribute('content');
  const h1 = root.querySelector('h1')?.text.trim();
  const container = root.querySelector('article.article-container') ?? root.querySelector('main');
  for (const sel of ['h1', 'script', 'style', '.faq-section', '.related-articles', '.related-section', '.footer-cta-strip', '.page-hero', 'nav', '.cta-box', '.article-cta', '.breadcrumb', '.breadcrumbs']) container.querySelectorAll(sel).forEach((n) => n.remove());
  container.querySelectorAll('*').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); n.removeAttribute('id'); });
  const faq = root.querySelectorAll('script[type="application/ld+json"]').flatMap((s) => { try { return [JSON.parse(s.text)].flat(); } catch { return []; } })
    .filter((j) => j['@type'] === 'FAQPage').flatMap((j) => j.mainEntity.map((q) => ({ q: q.name, a: `<p>${q.acceptedAnswer.text}</p>` })));
  const body = container.innerHTML.replace(/\n\s*\n/g, '\n').trim();
  fs.writeFileSync(`src/content/pages/${p.replace('/', '__')}.json`, JSON.stringify({ title, description, h1, body, faq }, null, 1));
  console.log(p, '| body chars', body.length, '| faq', faq.length, '|', h1);
}
