import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A87.pack';
import { templates } from '@/generators/A/A87';
import { packSuite } from './C01.suite';

describe('A87 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the example holds by hand', () => {
    expect([P.prefDividend, P.earnings, P.shares, P.free, P.interestSaved]).toEqual([180_000, 4_600_000, 460_000, 15_000, 150_000]);
    expect(P.result.basic).toBe(10);
    // 46,00,000 ÷ 4,75,000; 47,50,000 ÷ 5,35,000; preference shares at 9.00 stay out.
    expect(P.result.steps.map((s) => [s.id, s.dilutive, toDecimals(s.eps, 2)])).toEqual([['Options', true, '9.68'], ['Debentures', true, '8.88'], ['Preference shares', false, '8.88']]);
    expect([P.result.earnings, P.result.shares]).toEqual([4_750_000, 535_000]);
    expect(P.exPrice).toBe(55);
    expect(P.lastYear).toBeCloseTo(7.7, 10);
  });

  it('the questions of the pack hold by hand', () => {
    expect(4_600_000 / 575_000).toBe(8);
    expect(toDecimals(4_600_000 / 492_500, 2)).toBe('9.34');
    expect(toDecimals(4_600_000 / 650_000, 2)).toBe('7.08');
    expect(toDecimals(4_930_000 / 575_000, 2)).toBe('8.57');
    expect(toDecimals(4_750_000 / 575_000, 2)).toBe('8.26');
    expect(2_340_000 / 360_000).toBe(6.5);
    expect([2_340_000 / 380_000, 2_340_000 / 320_000].map((x) => toDecimals(x, 2))).toEqual(['6.16', '7.31']);
    expect(toDecimals(6_000_000 / (500_000 + (100_000 * 20) / 170), 2)).toBe('11.72');
    expect([3_684_000 / 650_000, 3_684_000 / 700_000, 3_720_000 / 650_000, 3_600_000 / 650_000].map((x) => toDecimals(x, 2))).toEqual(['5.67', '5.26', '5.72', '5.54']);
    expect([7_600_000 / 1_200_000, 8_940_000 / 1_400_000, 8_340_000 / 1_200_000].map((x) => toDecimals(x, 2))).toEqual(['6.33', '6.39', '6.95']);
  });
});
