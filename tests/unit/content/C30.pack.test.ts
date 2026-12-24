import { describe, expect, it } from 'vitest';
import { CHARGED, RATE, REVATI, TOTAL, pack } from '@/content/C/C30.pack';
import { templates } from '@/generators/C/C30';
import { packSuite } from './C01.suite';

describe('C30 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example holds', () => {
    // Hand: 10,000 x 10 + 10 x 3,000 + 30 x 600; garden: 1,000 x 10 + 20 x 3,000 + 40 x 600.
    expect(CHARGED).toEqual([100_000 + 30_000 + 18_000, 10_000 + 60_000 + 24_000]);
    expect(TOTAL).toBe(242_000);
    expect(RATE).toBe(22);
    expect(CHARGED[1]! / 500).toBe(188);
    expect(CHARGED[0]! / 10_000).toBe(14.8);
    expect([150 - 120 - 22, 500 - 400 - 44, 500 - 400 - 188]).toEqual([8, 56, -88]);
    expect(150 - 120 - 14.8).toBeCloseTo(15.2, 9);
    expect([REVATI.price, REVATI.prime, REVATI.units]).toEqual([[150, 500], [120, 400], [10_000, 500]]);
    expect(1000 * RATE).toBe(22_000);
    expect(45_000 * 4 / 9).toBe(20_000);
  });
});
