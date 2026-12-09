import {describe, it, expect} from 'vitest';
import {getCodeStatus} from './discount-status';

const base = {
  pendingCodes: new Set<string>(),
  buyerIdentified: true,
  membersOnlyCodes: ['CLUB10'],
};

describe('getCodeStatus', () => {
  it('pending wins even when applicable is false', () => {
    expect(
      getCodeStatus(
        {code: 'club10', applicable: false},
        {...base, pendingCodes: new Set(['CLUB10'])},
      ),
    ).toBe('pending');
  });
  it('pending wins even when applicable is true', () => {
    expect(
      getCodeStatus(
        {code: 'SAVE5', applicable: true},
        {...base, pendingCodes: new Set(['SAVE5'])},
      ),
    ).toBe('pending');
  });
  it('not-applicable when Shopify says no', () => {
    expect(getCodeStatus({code: 'SAVE5', applicable: false}, base)).toBe('not-applicable');
  });
  it('applied for a normal code, even for a guest', () => {
    expect(
      getCodeStatus({code: 'SAVE5', applicable: true}, {...base, buyerIdentified: false}),
    ).toBe('applied');
  });
  it('members-only code with unknown buyer is confirmed at checkout', () => {
    expect(
      getCodeStatus({code: 'CLUB10', applicable: true}, {...base, buyerIdentified: false}),
    ).toBe('confirmed-at-checkout');
  });
  it('members-only code for an identified buyer is applied', () => {
    expect(getCodeStatus({code: 'CLUB10', applicable: true}, base)).toBe('applied');
  });
  it('members-only code Shopify rejected is not-applicable', () => {
    expect(getCodeStatus({code: 'CLUB10', applicable: false}, base)).toBe('not-applicable');
  });
  it('is case-insensitive', () => {
    expect(
      getCodeStatus({code: 'club10', applicable: true}, {...base, buyerIdentified: false}),
    ).toBe('confirmed-at-checkout');
  });
});
