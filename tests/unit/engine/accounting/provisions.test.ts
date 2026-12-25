import { describe, expect, it } from 'vitest';
import { chargeOfYear, expectedValue, midPoint, onerousProvision, presentValue, reimbursementAsset, unwind } from '@/engine/accounting/provisions';

describe('provisions', () => {
  it('weighs outcomes by their chance', () => {
    // 15% of 6,00,000 and 4% of 25,00,000
    expect(expectedValue([{ chance: 81, cost: 0 }, { chance: 15, cost: 600_000 }, { chance: 4, cost: 2_500_000 }])).toBe(190_000);
    expect(midPoint(1_200_000, 2_000_000)).toBe(1_600_000);
  });
  it('discounts and unwinds back to the sum', () => {
    expect(presentValue(1_331_000, 10, 3)).toBeCloseTo(1_000_000, 6);
    const rows = unwind(1_000_000, 10, 3);
    expect(rows.map((r) => Math.round(r.interest))).toEqual([100_000, 110_000, 121_000]);
    expect(rows[2]!.closing).toBeCloseTo(1_331_000, 6);
  });
  it('limits a reimbursement', () => {
    expect([reimbursementAsset(500, 300, true), reimbursementAsset(500, 700, true), reimbursementAsset(500, 300, false)]).toEqual([300, 500, 0]);
  });
  it('takes the cheaper way out of a contract', () => {
    expect(onerousProvision({ benefit: 900, cost: 1100, penalty: 150 })).toBe(150);
    expect(onerousProvision({ benefit: 900, cost: 1100, penalty: 250 })).toBe(200);
    expect(onerousProvision({ benefit: 900, cost: 800, penalty: 250 })).toBe(0);
  });
  it('finds the charge, and a reversal', () => {
    expect(chargeOfYear(400, 250, 300)).toBe(150);
    expect(chargeOfYear(400, 100, 200)).toBe(-100);
  });
});
