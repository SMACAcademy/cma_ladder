import { describe, expect, it } from 'vitest';
import { exerciseEntry, gradedCharges, purchaseScheme, spreadOptionCost } from '@/engine/accounting/employeeOptions';

describe('employee options', () => {
  it('spreads the cost and catches up when the expected number changes', () => {
    // 30 a option over 3 years: 900 × 10 = 9,000; 870 × 20 = 17,400; 880 × 30 = 26,400.
    expect(spreadOptionCost(30, 3, [900, 870, 880])).toEqual([
      { cumulative: 9000, charge: 9000 },
      { cumulative: 17_400, charge: 8400 },
      { cumulative: 26_400, charge: 9000 },
    ]);
  });
  it('gives a credit when most options are lost', () => {
    expect(spreadOptionCost(30, 3, [900, 300]).map((y) => y.charge)).toEqual([9000, -3000]);
  });
  it('loads graded vesting on the early years', () => {
    // 600 each year on one-year options, 300 on two-year, 200 on three-year ones.
    const lots = [1, 2, 3].map((years) => ({ options: 60, years, value: 10 }));
    expect(gradedCharges(lots)).toEqual([1100, 500, 200]);
  });
  it('credits the value of the options to the premium on exercise', () => {
    expect(exerciseEntry({ options: 100, price: 50, value: 30, face: 10 })).toEqual({ bank: 5000, outstanding: 3000, capital: 1000, premium: 7000 });
  });
  it('charges a purchase scheme at once', () => {
    expect(purchaseScheme({ shares: 100, fair: 90, price: 60, face: 10 })).toEqual({ bank: 6000, expense: 3000, capital: 1000, premium: 8000 });
  });
});
