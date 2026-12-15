// The rule of scripts/check-first-mention.mjs, proved on small pages: a page says what an account is where its running
// text first names it (the owner's check for the plain-language pass, 2026-12-14). The script reads the built site
// (npm run check:mentions); this file proves the rule itself catches the fault, accepts every form the site's account
// copy takes (src/copy/accounts.{en,fr}.ts), and keeps its three exceptions as narrow as they are meant to be.
import { describe, expect, it } from 'vitest';
import { blocksOf, checkPage } from '../scripts/check-first-mention.mjs';
import { en as accountsEn } from '../src/copy/accounts.en';
import { fr as accountsFr } from '../src/copy/accounts.fr';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';
import { en as homeEn } from '../src/copy/home.en';
import { fr as homeFr } from '../src/copy/home.fr';

const page = (lang: 'en' | 'fr', main: string) => `<!doctype html><html lang="${lang === 'fr' ? 'fr-CA' : 'en-CA'}"><body><header><nav><a href="/x/">RRSP, FHSA, TFSA, REER, CELIAPP, CELI</a></nav></header><main>${main}</main></body></html>`;
const read = (url: string, lang: 'en' | 'fr', main: string) => Object.fromEntries(checkPage(url, page(lang, main)).map((r) => [r.account, r.ok ? (r.exempt ? 'exempt' : 'ok') : 'FAIL']));

describe('the fault it exists to catch', () => {
  it('an account named in a paragraph and never said in words', () => {
    expect(read('/x/', 'en', '<h1>Deadlines</h1><p>RRSP deposits count until March 1.</p>')).toEqual({ RRSP: 'FAIL' });
    expect(read('/fr/x/', 'fr', '<h1>Dates</h1><p>Les cotisations au CELIAPP comptent jusqu’au 31 décembre.</p>')).toEqual({ CELIAPP: 'FAIL' });
  });

  it('an account said in words only after the paragraph that first names it', () => {
    expect(read('/x/', 'en', `<p>An FHSA deposit counts for the year it is made in.</p><p>Something else.</p><p>${accountsEn.fhsa}</p>`)).toEqual({ FHSA: 'FAIL' });
  });

  it('each account is judged on its own', () => {
    expect(read('/x/', 'en', `<p>${accountsEn.rrsp}</p><p>An RRSP and a TFSA differ.</p>`)).toEqual({ RRSP: 'ok', TFSA: 'FAIL' });
  });
});

describe('every form the site’s account copy takes is recognised, in both languages', () => {
  const en = { RRSP: [accountsEn.rrsp, accountsEn.gloss.rrsp, accountsEn.pair, accountsEn.named], FHSA: [accountsEn.fhsa, accountsEn.gloss.fhsa, accountsEn.pair, accountsEn.named], TFSA: [accountsEn.tfsa, accountsEn.gloss.tfsa, accountsEn.named] };
  const fr = { REER: [accountsFr.rrsp, accountsFr.gloss.rrsp, accountsFr.pair, accountsFr.named], CELIAPP: [accountsFr.fhsa, accountsFr.gloss.fhsa, accountsFr.pair, accountsFr.named], CELI: [accountsFr.tfsa, accountsFr.gloss.tfsa, accountsFr.named] };

  it('the one sentence, the gloss in passing, the pair sentence and the full names', () => {
    for (const [account, forms] of Object.entries(en)) for (const f of forms) expect(read('/x/', 'en', `<p>Before. ${f} After.</p>`)[account], f).toBe('ok');
    for (const [account, forms] of Object.entries(fr)) for (const f of forms) expect(read('/fr/x/', 'fr', `<p>Avant. ${f} Après.</p>`)[account], f).toBe('ok');
  });

  it('the band at the foot of a page and the home page’s dated sentence', () => {
    expect(read('/x/', 'en', `<p>${chromeEn.cta.body}</p>`)).toEqual({ RRSP: 'ok', FHSA: 'ok', TFSA: 'ok' });
    expect(read('/fr/x/', 'fr', `<p>${chromeFr.cta.body}</p>`)).toEqual({ REER: 'ok', CELIAPP: 'ok', CELI: 'ok' });
    for (const f of [homeEn.fact.fhsa({ year: 2026, rrspDue: 'March 1, 2027' }), homeEn.fact.rrsp({ year: 2026, next: 2027 })]) expect(read('/', 'en', `<p>Dec 31 ${f}</p>`), f).toEqual({ RRSP: 'ok', FHSA: 'ok' });
    for (const f of [homeFr.fact.fhsa({ year: 2026, rrspDue: '1er mars 2027' }), homeFr.fact.rrsp({ year: 2026, next: 2027 })]) expect(read('/fr/', 'fr', `<p>31 déc. ${f}</p>`), f).toEqual({ REER: 'ok', CELIAPP: 'ok' });
  });

  it('a non-breaking space or an HTML entity does not hide a form', () => {
    expect(read('/fr/x/', 'fr', '<p>Un CELI&nbsp;(compte d’épargne libre d’impôt) est un compte d’épargne.</p>')).toEqual({ CELI: 'ok' });
    expect(read('/x/', 'en', '<p>An RRSP (Registered Retirement Savings Plan) &amp; more.</p>')).toEqual({ RRSP: 'ok' });
  });
});

describe('what counts as a first mention', () => {
  it('headings, fold titles, labels, buttons, table headers and bare links cannot hold a definition, so they do not count', () => {
    const before = '<h1>RRSP deadline</h1><h2>RRSP room</h2><details><summary>An RRSP or FHSA can lower tax</summary></details><label for="a">Into your RRSP</label><button>Open an RRSP</button><table><tr><th>RRSP limit</th></tr></table><ul><li><a href="/rrsp-calculator/">RRSP calculator</a></li></ul>';
    expect(read('/x/', 'en', `${before}<p>${accountsEn.rrsp} ${accountsEn.gloss.fhsa}.</p><p>An RRSP again.</p>`)).toEqual({ RRSP: 'ok', FHSA: 'ok' });
    // … but the paragraph after them does
    expect(read('/x/', 'en', `${before}<p>An RRSP deposit lowers your tax.</p><p>${accountsEn.rrsp}</p>`).RRSP).toBe('FAIL');
  });

  it('a table cell and a list item with words of their own do count', () => {
    expect(read('/x/', 'en', `<table><tr><td>Last day for RRSP deposits.</td></tr></table><p>${accountsEn.rrsp}</p>`)).toEqual({ RRSP: 'FAIL' });
    expect(read('/x/', 'en', `<ul><li>A TFSA has no deadline, see <a href="/t/">the calculator</a>.</li></ul><p>${accountsEn.tfsa}</p>`)).toEqual({ TFSA: 'FAIL' });
  });

  it('only <main> is read: the menu names every calculator on every page', () => {
    expect(read('/x/', 'en', '<p>Nothing about accounts.</p>')).toEqual({});
    expect(blocksOf(page('en', '<p>One.</p><p>Two <a href="/x/">link</a>.</p>')).map((b) => `${b.kind}:${b.text}`)).toEqual(['text:One.', 'text:Two link.']);
  });
});

describe('the three exceptions stay narrow', () => {
  const terms = '<ul class="xsmall terms"><li>If you move an existing RRSP, TFSA or FHSA from another bank, that institution may charge a fee.</li></ul>';

  it('1. Wealthsimple’s conditions may name an account first, and nothing else may', () => {
    expect(read('/x/', 'en', `${terms}<p>${accountsEn.named}.</p>`)).toEqual({ RRSP: 'exempt', FHSA: 'exempt', TFSA: 'exempt' });
    // The page's own sentence after the conditions is still held to the rule
    expect(read('/x/', 'en', `${terms}<p>A TFSA gives no deduction.</p><p>${accountsEn.tfsa}</p>`).TFSA).toBe('FAIL');
  });

  it('2. the disclosure page states Wealthsimple’s offer, in both languages, and no other page is treated that way', () => {
    const offer = '<p>The bonus is paid for a deposit into an RRSP, a TFSA or an FHSA.</p>';
    expect(read('/disclosure/', 'en', offer)).toEqual({ RRSP: 'exempt', FHSA: 'exempt', TFSA: 'exempt' });
    expect(read('/fr/divulgation/', 'fr', '<p>La prime est versée pour un dépôt dans un REER, un CELI ou un CELIAPP.</p>')).toEqual({ REER: 'exempt', CELIAPP: 'exempt', CELI: 'exempt' });
    expect(read('/about/', 'en', offer)).toEqual({ RRSP: 'FAIL', FHSA: 'FAIL', TFSA: 'FAIL' });
  });

  it('3. the filing guide’s pinned short answer, only when the accounts are said in words right under it', () => {
    const short = '<p>The short answer. RRSP deposits for 2026: by March 1, 2027; FHSA: by December 31, 2026.</p>';
    const said = `<p>The deposits are those made to ${accountsEn.gloss.rrsp} or to ${accountsEn.gloss.fhsa}.</p>`;
    expect(read('/blog/tax-filing-deadline/', 'en', `${short}<p>NETFILE.</p>${said}`)).toEqual({ RRSP: 'exempt', FHSA: 'exempt' });
    expect(read('/blog/tax-filing-deadline/', 'en', `${short}<p>1</p><p>2</p><p>3</p>${said}`)).toEqual({ RRSP: 'FAIL', FHSA: 'FAIL' });
    expect(read('/blog/tax-filing-deadline/', 'en', short)).toEqual({ RRSP: 'FAIL', FHSA: 'FAIL' });
    expect(read('/blog/rrsp-deadline/', 'en', `${short}<p>NETFILE.</p>${said}`)).toEqual({ RRSP: 'FAIL', FHSA: 'FAIL' });
    // Another account on that page gets no pass
    expect(read('/blog/tax-filing-deadline/', 'en', `<p>A TFSA has no deadline.</p><p>${accountsEn.tfsa}</p>`)).toEqual({ TFSA: 'FAIL' });
  });
});
