import { describe, expect, it } from 'vitest';
import { EARNED, KEPT, LENT, NIGHT, PAID, pack } from '@/content/F/F04.pack';
import { templates } from '@/generators/F/F04';
import { packSuite } from './C01.suite';

describe('F04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([LENT, EARNED, PAID, KEPT]).toEqual([40_000_000, 4_800_000, 3_500_000, 600_000]);
    // ₹ 6,25,00,000 a year, shared out over 365 nights.
    expect(NIGHT).toBe(Math.round(62_500_000 / 365));
  });

  it('the figures of the questions hold', () => {
    expect(104 / (220 - 20)).toBeCloseTo(0.52, 9);
    expect((400_000 * 0.12) / 4).toBe(12_000);
    expect(1.08 ** 34).toBeGreaterThan(13.5);
    expect(1.08 ** 34).toBeLessThan(14.5);
    expect(1.06 ** 12).toBeGreaterThan(2);
  });
});
