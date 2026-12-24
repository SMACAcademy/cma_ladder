import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { GAIN, MISSED, PAIR, pack } from '@/content/F/F24.pack';
import { templates } from '@/generators/F/F24';
import { packSuite } from './C01.suite';

describe('F24 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson', () => {
    expect(PAIR.map((x) => [x.contribution, x.bad, x.cost, x.invested, x.funds])).toEqual([
      [1_800_000, 60_000, 5_100_000, 425_000, 85_000],
      [2_250_000, 150_000, 6_150_000, 1_025_000, 205_000],
    ]);
    expect(GAIN).toBe(450_000 - 90_000 - 120_000);
    expect(MISSED[0]).toBeCloseTo(3600 / 98, 6);
    expect(MISSED[1]).toBeCloseTo(100 * (1.020408163 ** 18 - 1), 3);
    expect([(200 / 98) * 12, (200 / 98) * 6].map((x) => toDecimals(x, 1))).toEqual(['24.5', '12.2']);
  });
});
