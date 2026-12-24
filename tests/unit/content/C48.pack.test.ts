import { describe, expect, it } from 'vitest';
import { INDEX, NEXT, curve, pack } from '@/content/C/C48.pack';
import { templates } from '@/generators/C/C48';
import { packSuite } from './C01.suite';

describe('C48 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect([1, 2, 4, 8].map(curve)).toEqual([{ average: 1000, total: 1000 }, { average: 800, total: 1600 }, { average: 640, total: 2560 }, { average: 512, total: 4096 }]);
    // 2 x 1.5 lakh + 960 x 250 = 3 lakh + 2.4 lakh; by the average 2 x 640 x 250 = 3.2 lakh.
    expect(NEXT).toEqual({ hours: 960, cost: 5_40_000, byAverage: 6_20_000 });
    expect(INDEX).toBeCloseTo(-0.0969 / 0.301, 3);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['3 to the power −0.322 is 0.702', 'average is 702 hours and the total 2,106', '"8","512","4,096","1,536"', 'come to ₹ 6,20,000']) expect(text).toContain(s);
  });

  it('hand-written figures hold', () => {
    const b = Math.log(0.8) / Math.log(2);
    expect(Math.round(5 ** b * 1000) / 1000).toBe(0.596);
    expect((5 * 0.596 - 1) * 1_20_000 + 4_00_000).toBeCloseTo(6_37_600, 6);
    expect((0.8 * 1_20_000 + 1_00_000) / 100).toBe(1960);
    expect(10 ** (3 - 0.322 * 0.4771)).toBeCloseTo(702, 0);
    expect(((0.596 * 1_20_000 + 1_00_000) / 100)).toBeCloseTo(1715.2, 6);
    expect(-0.0458 / 0.301).toBeCloseTo(-0.152, 3);
  });
});
