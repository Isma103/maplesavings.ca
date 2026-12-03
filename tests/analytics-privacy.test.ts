import { describe, expect, it } from 'vitest';
import { cleanUrl, scrubPayload, scrubValue } from '../src/lib/analytics-privacy';

describe('cleanUrl: what an analytics tool may learn from an address', () => {
  it('drops the fragment, where calculators keep shared numbers', () => {
    expect(cleanUrl('https://maplesavings.ca/fhsa-calculator/#i=70000&p=ON&f=8000')).toBe('https://maplesavings.ca/fhsa-calculator/');
  });

  it('drops every query parameter except our campaign tags', () => {
    expect(cleanUrl('https://maplesavings.ca/?income=90000&analytics=off&utm_source=instagram&utm_medium=social&utm_campaign=reels#c=200'))
      .toBe('https://maplesavings.ca/?utm_source=instagram&utm_medium=social&utm_campaign=reels');
    expect(cleanUrl('https://maplesavings.ca/tax-refund/?utm_content=boxtwentytwo&utm_term=x&utm_id=7&gclid=abc'))
      .toBe('https://maplesavings.ca/tax-refund/?utm_content=boxtwentytwo&utm_term=x');
  });

  it('caps a campaign tag at 100 characters', () => {
    const long = 'a'.repeat(300);
    expect(cleanUrl(`https://maplesavings.ca/?utm_source=${long}`)).toBe(`https://maplesavings.ca/?utm_source=${'a'.repeat(100)}`);
  });

  it('cuts a relative or unparseable address at its first ? or #', () => {
    expect(cleanUrl('/investment-calculator/#c=200&f=month')).toBe('/investment-calculator/');
    expect(cleanUrl('/investment-calculator/?c=200', 'https://maplesavings.ca')).toBe('https://maplesavings.ca/investment-calculator/');
    expect(cleanUrl('not a url?i=1')).toBe('not a url');
  });

  it('leaves the referral link as it is (it carries only our code)', () => {
    expect(cleanUrl('https://www.wealthsimple.com/invite/E7IMSP')).toBe('https://www.wealthsimple.com/invite/E7IMSP');
  });
});

describe('scrubPayload: the body of a request to the analytics provider', () => {
  // The shape Ahrefs' analytics.js sends (checked 2026-12-02): u = page, r = referrer,
  // p = props as a JSON string (a link click's href), m = meta as a JSON string.
  const click = {
    n: 'x-link-click',
    u: 'https://maplesavings.ca/?utm_source=instagram#c=200',
    l: ['en-CA', 'en'],
    k: 'KEY',
    r: 'https://maplesavings.ca/tfsa-calculator/?x=1',
    p: JSON.stringify({ href: 'https://maplesavings.ca/fhsa-calculator/#i=72000&p=ON&f=8000' }),
    m: JSON.stringify({ metaKey: 'false', ctrlKey: 'false' }),
    sw: 390,
    t: 'Plan your savings | MapleSavings',
  };

  it('removes the visitor’s numbers from every address, nested JSON included', () => {
    const out = scrubPayload(JSON.stringify(click));
    expect(out).not.toBeNull();
    expect(out).not.toContain('72000');
    expect(out).not.toContain('#');
    expect(out).not.toContain('c=200');
    const body = JSON.parse(out!);
    expect(body.u).toBe('https://maplesavings.ca/?utm_source=instagram');
    expect(body.r).toBe('https://maplesavings.ca/tfsa-calculator/');
    expect(JSON.parse(body.p)).toEqual({ href: 'https://maplesavings.ca/fhsa-calculator/' });
    expect(JSON.parse(body.m)).toEqual({ metaKey: 'false', ctrlKey: 'false' });
    expect(body.n).toBe('x-link-click');
    expect(body.sw).toBe(390);
    expect(body.l).toEqual(['en-CA', 'en']);
  });

  it('cleans addresses that appear inside text, such as an error stack', () => {
    expect(scrubValue('Error at https://maplesavings.ca/rrsp-calculator/#i=80000 line 3')).toBe('Error at https://maplesavings.ca/rrsp-calculator/ line 3');
  });

  it('sends nothing when the body is not JSON', () => {
    expect(scrubPayload('i=70000&p=ON')).toBeNull();
  });
});
