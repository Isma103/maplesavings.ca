// Every page says what an account is where it first names it (the owner's check for the plain-language pass,
// 2026-12-14): a reader can land on any page and may never have heard of an RRSP, a TFSA or an FHSA.
//
// Reads the built pages (dist/**/index.html) and walks <main> in document order. For each account a page names:
//
//   FIRST MENTION  the first block of running text that names it. Not running text, because they cannot hold a
//                  definition: headings, fold titles, form labels, buttons, menu options, table headers and
//                  captions, and items that are nothing but a link.
//   SAID IN WORDS  a block gives the account in one of the site's forms (src/copy/accounts.{en,fr}.ts):
//                  - the one sentence: "An RRSP (Registered Retirement Savings Plan) is a retirement savings account: …";
//                  - the gloss in passing: "an RRSP (a retirement savings account that …)";
//                  - the pair sentence: "An RRSP is a retirement savings account and an FHSA is …";
//                  - the full name beside the letters: "an RRSP (Registered Retirement Savings Plan)";
//                  - the band at the foot of a page: "An RRSP is for retirement and an FHSA is for a first home: …";
//                  - in the home page's dated sentence, where there is room for two words: "RRSP (retirement savings)".
//   PASS           the account is said in words at or before its first mention.
//
// Three exceptions, each listed in the output so they stay in view:
//   1. Wealthsimple's conditions beside a referral button ("If you move an existing RRSP, TFSA or FHSA …"): they are
//      Wealthsimple's terms and are not reworded.
//   2. The disclosure page's statement of the offer, for the same reason.
//   3. The filing deadline guide's short answer: a dated summary held to 100 words and pinned word for word
//      (tests/filing-deadline.test.ts). It names the RRSP and the FHSA as the labels of two dates, and the paragraph
//      under it says what each is; the check holds it to that (within WITHIN blocks).
//
// Usage: node scripts/check-first-mention.mjs [distDir] [--all]     (npm run check:mentions)
// Exit code 1 when a page names an account before saying what it is. Not part of `npm run verify` yet: see
// docs/PROGRESS.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const showAll = process.argv.includes('--all');

const ACCOUNTS = {
  en: {
    RRSP: [/\bRRSPs?\b/, /RRSP \(Registered Retirement Savings Plan\)|Registered Retirement Savings Plan \(RRSP\)|RRSP \(a retirement savings account|RRSP is a retirement savings account|RRSP \(retirement savings\)|RRSP is for retirement/],
    FHSA: [/\bFHSAs?\b/, /FHSA \(First Home Savings Account\)|First Home Savings Account \(FHSA\)|FHSA · First Home Savings Account|FHSA \(a savings account for a first home|FHSA is a savings account for a first home|FHSA \(first-home savings\)|FHSA is for a first home/],
    TFSA: [/\bTFSAs?\b/, /TFSA \(Tax-Free Savings Account\)|Tax-Free Savings Account \(TFSA\)|TFSA \(a savings account whose earnings|TFSA is for anything: it gives no deduction, but what it earns is generally not taxed/],
  },
  fr: {
    REER: [/\bREER\b/, /REER \(régime enregistré d’épargne-retraite\)|régime enregistré d’épargne-retraite \(REER\)|REER \(un compte d’épargne-retraite|REER est un compte d’épargne pour la retraite|REER \(épargne-retraite\)|REER sert à la retraite/],
    CELIAPP: [/\bCELIAPP\b/, /CELIAPP \(compte d’épargne libre d’impôt pour l’achat d’une première propriété\)|compte d’épargne libre d’impôt pour l’achat d’une première propriété \(CELIAPP\)|CELIAPP \(un compte d’épargne pour une première habitation|CELIAPP est un compte d’épargne pour une première habitation|CELIAPP \(épargne pour une première habitation\)|CELIAPP, à l’achat d’une première habitation/],
    CELI: [/\bCELI\b/, /CELI \(compte d’épargne libre d’impôt\)|compte d’épargne libre d’impôt \(CELI\)|CELI \(un compte d’épargne dont les gains|CELI sert à tout projet : il ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé/],
  },
};

/** Exception 2: pages whose own text is the statement of Wealthsimple's offer. */
const OFFER_PAGES = new Set(['/disclosure/', '/fr/divulgation/']);
/** Exception 3: a pinned short answer that names an account as a date's label; it must be said in words right under it. */
const PINNED_SHORT_ANSWER = { '/blog/tax-filing-deadline/': ['RRSP', 'FHSA'], '/fr/guides/date-limite-impot/': ['REER', 'CELIAPP'] };
const WITHIN = 3;

const BLOCK = new Set(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'dt', 'dd', 'summary', 'div', 'label', 'button', 'figcaption', 'caption', 'option', 'section', 'article', 'ul', 'ol', 'table', 'tr', 'details', 'form', 'fieldset', 'legend', 'nav', 'header', 'footer', 'aside', 'blockquote', 'select', 'output', 'small']);
const NOT_TEXT = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'th', 'summary', 'label', 'button', 'option', 'legend', 'caption', 'nav', 'select']);
const VOID = new Set(['br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'col', 'area', 'base', 'embed', 'track']);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
/** Non-breaking spaces as plain ones, so a phrase is found however it is spaced. */
const sp = (s) => s.replace(/[  ]/g, ' ');
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

/** The text blocks of <main>, in document order: { kind: 'text' | 'link' | 'terms' | a tag that cannot hold a definition, text }. */
export function blocksOf(html) {
  const body = (html.match(/<main\b[\s\S]*<\/main>/i) || [html])[0].replace(/<(script|style|template|svg|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const out = [];
  const stack = [];
  let cur = '';
  let linked = 0;
  const bare = (s) => sp(decode(s)).replace(/[\s→↓.]/g, '');
  const kindNow = () => {
    // Exception 1: the list of Wealthsimple's conditions (CtaBand's .terms, the planner's .plan-terms)
    if (stack.some((s) => /(^|\s)(plan-terms|terms)(\s|$)/.test(s.cls || ''))) return 'terms';
    for (let i = stack.length - 1; i >= 0; i--) if (NOT_TEXT.has(stack[i].tag)) return stack[i].tag;
    return 'text';
  };
  const push = () => {
    const text = sp(decode(cur)).replace(/\s+/g, ' ').trim();
    if (text) {
      let kind = kindNow();
      if (kind === 'text' && linked >= bare(cur).length) kind = 'link';
      out.push({ kind, text });
    }
    cur = '';
    linked = 0;
  };
  const re = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
  let t;
  while ((t = re.exec(body))) {
    if (t[3] !== undefined) {
      cur += t[3];
      if (stack.some((s) => s.tag === 'a')) linked += bare(t[3]).length;
      continue;
    }
    const tag = t[1].toLowerCase();
    const closing = t[0][1] === '/';
    if (VOID.has(tag)) { if (tag === 'br') cur += ' '; continue; }
    if (BLOCK.has(tag)) push();
    if (!closing) stack.push({ tag, cls: ((t[2] || '').match(/\bclass="([^"]*)"/) || [])[1] });
    else for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; }
  }
  push();
  return out;
}

/** One built page: [{ account, ok, verdict, first?, exempt? }] for every account it names. */
export function checkPage(url, html) {
  const lang = /<html[^>]*\slang="fr/i.test(html) ? 'fr' : 'en';
  const blocks = blocksOf(html);
  const rows = [];
  for (const [account, [name, said]] of Object.entries(ACCOUNTS[lang])) {
    if (!blocks.some((b) => name.test(b.text))) continue;
    const saidAt = blocks.findIndex((b) => said.test(b.text));
    const firstText = blocks.findIndex((b) => b.kind === 'text' && name.test(b.text));
    const firstTerms = blocks.findIndex((b) => b.kind === 'terms' && name.test(b.text));
    if (OFFER_PAGES.has(url)) { rows.push({ account, ok: true, exempt: 'named in the statement of Wealthsimple’s offer, which is not reworded' }); continue; }
    let exempt;
    if (firstTerms >= 0 && (saidAt < 0 || firstTerms < saidAt) && (firstText < 0 || firstTerms < firstText)) exempt = `first named in Wealthsimple’s conditions, which are not reworded; ${saidAt >= 0 ? `said in words ${saidAt - firstTerms} blocks after` : 'not said in words after'}`;
    if (firstText < 0) { rows.push({ account, ok: true, verdict: 'named only in headings, labels or links', exempt }); continue; }
    if (saidAt >= 0 && saidAt <= firstText) { rows.push({ account, ok: true, verdict: 'said in words at or before its first mention', exempt }); continue; }
    const first = blocks[firstText].text;
    if ((PINNED_SHORT_ANSWER[url] || []).includes(account) && saidAt > firstText && saidAt - firstText <= WITHIN) {
      rows.push({ account, ok: true, exempt: `first named in the pinned short answer; said in words ${saidAt - firstText} blocks under it` });
      continue;
    }
    rows.push({ account, ok: false, first, verdict: saidAt > firstText ? `said in words ${saidAt - firstText} blocks after its first mention` : 'never said in words' });
  }
  return rows;
}

function main() {
  const files = walk(dist).filter((f) => f.endsWith('index.html')).sort();
  let pairs = 0;
  let bad = 0;
  const lines = [];
  const exempt = [];
  for (const file of files) {
    const rel = path.relative(dist, path.dirname(file)).split(path.sep).join('/');
    const url = rel ? `/${rel}/` : '/';
    if (/^\/(fr\/)?404\/$/.test(url)) continue;
    for (const r of checkPage(url, fs.readFileSync(file, 'utf8'))) {
      pairs++;
      if (r.exempt) exempt.push(`  ${url} ${r.account}: ${r.exempt}`);
      if (!r.ok) { bad++; lines.push(`FAIL ${url} ${r.account}: ${r.verdict}\n     first mention: ${r.first.slice(0, 240)}`); }
      else if (showAll && r.verdict) lines.push(`ok   ${url} ${r.account}: ${r.verdict}`);
    }
  }
  if (lines.length) console.log(lines.join('\n'));
  if (exempt.length) console.log(`\nExceptions (${exempt.length}):\n${exempt.join('\n')}`);
  console.log(`\ncheck-first-mention: ${files.length} pages, ${pairs} page-and-account pairs, ${bad} named before being said in words, ${exempt.length} exceptions`);
  process.exitCode = bad ? 1 : 0;
}

// Run as a script (not when a test imports the rule)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
