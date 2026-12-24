import { describe, expect, it } from 'vitest';
import { COSTS, LAMP, RISE, TOTAL, WORTH, pack } from '@/content/K/K03.pack';
import { templates } from '@/generators/K/K03';
import { packSuite } from './C01.suite';

describe('K03 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the veranda lamp', () => {
    expect(TOTAL).toBe(300);
    expect(COSTS).toEqual([60 + 20 + 35, 84 + 20, 36 + 10 + 35]);
    expect(WORTH).toEqual([135, 120, 45]);
    expect(RISE).toBeCloseTo(11.11, 2);
    expect(LAMP.cut * LAMP.units - LAMP.tools).toBe(810_000);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 115', '₹ 104', '₹ 81', 'Looks cost ₹ 36 more', '₹ 8,10,000', '11.1%']) expect(text).toContain(s);
  });

  it('the figures of cards and questions', () => {
    expect([100_000 + 5 * 10_000 - 8000, 40 - 25 - 50 * 0.12, 12 * 700]).toEqual([142_000, 9, 8400]);
    expect(1.2 / 1.1 - 1).toBeCloseTo(0.0909, 4);
    expect([900 / 60, (25 - 15) * 12_000, 12_000 / 60, 8 + 9 - 5]).toEqual([15, 120_000, 200, 12]);
  });
});
