import { describe, expect, it } from 'vitest';
import { currentAccount, errorsAndOmissions, monthsOfImports, reserveChange, unitValue } from '@/engine/markets/payments';

describe('international payments', () => {
  it('current account, reserves and errors close the account', () => {
    const current = currentAccount({ goods: -180, services: 150, primary: -45, secondary: 60 });
    expect(current).toBe(-15);
    const rise = reserveChange({ current, capital: 33, errors: -2 });
    expect(rise).toBe(16);
    expect(errorsAndOmissions({ current, capital: 33, reserves: rise })).toBe(-2);
    expect(current + 33 - 2 - rise).toBe(0);
  });
  it('months of imports', () => {
    expect(monthsOfImports(300, 600)).toBe(6);
  });
  it('basket: quotes either way round', () => {
    expect(unitValue([{ amount: 0.6, perDollar: 1 }, { amount: 0.4, dollars: 1.1 }, { amount: 1.05, perDollar: 7 }, { amount: 12, perDollar: 150 }])).toBeCloseTo(1.27, 9);
  });
});
