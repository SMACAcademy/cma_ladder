import { describe, expect, it } from 'vitest';
import { FIGURES as F, LINE, pack } from '@/content/F/F18.pack';
import { templates } from '@/generators/F/F18';
import { packSuite } from './C01.suite';

describe('F18 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the noodle line hold', () => {
    expect(LINE.tax).toBe(30);
    expect(F.outlay).toBe(1_100_000);
    expect(F.cash).toBe(400_000);
    expect(F.dep).toBe(200_000);
    expect(F.tax).toBe(60_000);
    expect(F.yearly).toBe(340_000);
    expect(F.yearly).toBe(280_000 + 60_000);
    expect(F.end).toBe(300_000);
    expect(F.npv).toBeCloseTo(1_032_580 + 190_800 - 1_100_000, 6);
    // Without the rounding of the factors, the NPV is close to that.
    const exact = [1, 2, 3, 4].reduce((s, k) => s + (340_000 + (k === 4 ? 300_000 : 0)) / 1.12 ** k, -1_100_000);
    expect(Math.abs(exact - F.npv)).toBeLessThan(500);
    [200_000, 160_000, 128_000].forEach((x, i) => expect(F.block[i]).toBeCloseTo(x, 6));
  });

  it('total cash and total profit of the noodle line are equal', () => {
    expect(4 * F.yearly + F.end - F.outlay).toBe(4 * (F.cash - F.dep - F.tax));
  });

  it('the figures of the replacement and of the written questions hold', () => {
    expect(300_000 * 0.7 + 800_000 * 0.2 * 0.3).toBe(258_000);
    expect(300_000 * 0.7 + 800_000 * 0.8 * 0.2 * 0.3).toBe(248_400);
    expect(200_000 * 3.605 - 600_000).toBeCloseTo(121_000, 6);
    expect(200_000 * 3.605 - 900_000).toBeCloseTo(-179_000, 6);
    expect(100_000 - (100_000 - 160_000) * 0.3).toBe(118_000);
    // The old machine by itself: value for tax 2,60,000, sold for 2,00,000.
    expect(1_000_000 - 200_000 - (260_000 - 200_000) * 0.3).toBe(782_000);
  });
});
