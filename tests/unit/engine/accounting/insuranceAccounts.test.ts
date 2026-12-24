import { describe, expect, it } from 'vitest';
import { claimsIncurred, claimsOfYear, netOfReinsurance, premiumEarned, surplusSplit, unearnedPremium } from '@/engine/accounting/insuranceAccounts';

describe('accounts of insurers', () => {
  it('nets premium, claims and commission of reinsurance', () => expect(netOfReinsurance({ direct: 900, accepted: 150, ceded: 250 })).toBe(800));
  it('lowers premium by a growing reserve and raises it by a shrinking one', () => {
    expect(premiumEarned(800, { opening: 300, closing: 400 })).toBe(700);
    expect(premiumEarned(800, { opening: 450, closing: 400 })).toBe(850);
  });
  it('moves claims from payment to event', () => expect(claimsIncurred(500, { opening: 60, closing: 90 })).toBe(530));
  it('leaves premium for the days to come', () => expect(unearnedPremium(73_000, 146)).toBe(29_200));
  it('reads a register of claims by the year of intimation', () => {
    const r = claimsOfYear([
      { intimated: 2024, paid: 2025, amount: 10 }, { intimated: 2025, paid: 2025, amount: 100 }, { intimated: 2025, paid: 2026, amount: 20 },
      { intimated: 2024, paid: 2026, amount: 5 }, { intimated: 2023, paid: 2024, amount: 7 },
    ], 2025);
    // Incurred is what was intimated in the year: 100 + 20.
    expect(r).toEqual({ paid: 110, opening: 15, closing: 25, incurred: 120 });
  });
  it('splits the surplus of a life fund with the interim bonus added back', () => {
    expect(surplusSplit({ fund: 1000, liability: 850, interimBonus: 50, share: 90 })).toEqual({ shown: 150, surplus: 200, policyholders: 180, shareholders: 20, bonusDue: 130 });
  });
});
