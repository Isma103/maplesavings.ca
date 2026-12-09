// FAQ answers become plain text for FAQPage JSON-LD (audit 2026-12-08, TS-07): paragraphs keep a space between
// them, links keep their words, and French non-breaking spaces survive.
import { describe, expect, it } from 'vitest';
import { plainAnswer as faqText } from '../src/lib/schema';

const NBSP = ' ';

describe('plainAnswer (src/lib/schema.ts), the text of every FAQPage answer', () => {
  it('puts a space where one paragraph ends and the next begins', () => {
    expect(faqText('<p>First answer.</p><p>Second one.</p>')).toBe('First answer. Second one.');
  });

  it('keeps the words of a link and drops its tag', () => {
    expect(faqText('<p>See <a href="https://www.canada.ca/en/">the CRA’s conditions</a>.</p>')).toBe('See the CRA’s conditions.');
  });

  it('separates list items and collapses line breaks', () => {
    expect(faqText('<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>')).toBe('One Two');
  });

  it('leaves the non-breaking space before French punctuation alone', () => {
    expect(faqText(`<p>Le 2 mars${NBSP}: oui${NBSP}!</p>`)).toBe(`Le 2 mars${NBSP}: oui${NBSP}!`);
  });
});
