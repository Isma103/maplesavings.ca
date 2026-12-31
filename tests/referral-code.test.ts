import { describe, expect, it } from 'vitest';
import { REFERRAL, REFERRAL_CODE, referralCopy } from '../src/lib/site';
import { en as chromeEn } from '../src/copy/chrome.en';
import { fr as chromeFr } from '../src/copy/chrome.fr';
import termsSrc from '../src/components/ReferralCode.astro?raw';
const { conditions: REFERRAL_CONDITIONS } = referralCopy('en');

// The code is read from the one referral link (CLAUDE.md, rule 3), never typed a second time.
describe('referral code', () => {
  it('is the last part of the referral link: six letters or digits, as Wealthsimple asks for', () => {
    expect(REFERRAL.href).toBe(`https://www.wealthsimple.com/invite/${REFERRAL_CODE}`);
    expect(REFERRAL_CODE).toMatch(/^[A-Z0-9]{6}$/);
  });
  it('is explained with the 7-day rule wherever it is offered for the app', () => {
    // The line under every button: the code itself, then where it goes and until when
    expect(termsSrc).toContain('REFERRAL_CODE');
    expect(chromeEn.referralCode.after(REFERRAL.codeDays)).toContain('before your first deposit or within 7 days after it');
    expect(chromeFr.referralCode.after(REFERRAL.codeDays)).toMatch(/7.jours/);
    expect(REFERRAL_CONDITIONS.join(' ')).toContain('or enter the code');
  });
});
