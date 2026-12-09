import { describe, expect, it } from 'vitest';
import { REFERRAL, REFERRAL_CODE, referralCopy } from '../src/lib/site';
const { conditions: REFERRAL_CONDITIONS, faq: WEALTHSIMPLE_FAQ } = referralCopy('en');

// The code is read from the one referral link (CLAUDE.md, rule 3), never typed a second time.
describe('referral code', () => {
  it('is the last part of the referral link: six letters or digits, as Wealthsimple asks for', () => {
    expect(REFERRAL.href).toBe(`https://www.wealthsimple.com/invite/${REFERRAL_CODE}`);
    expect(REFERRAL_CODE).toMatch(/^[A-Z0-9]{6}$/);
  });
  it('is explained with the 7-day rule wherever it is offered for the app', () => {
    const app = WEALTHSIMPLE_FAQ.find((f) => f.q === 'Can I sign up in the Wealthsimple app instead?');
    expect(app?.a).toContain(REFERRAL_CODE);
    expect(app?.a).toContain('before your first deposit or within 7 days after it');
    expect(REFERRAL_CONDITIONS.join(' ')).toContain('when you enter the code in the app');
  });
});
