import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack } from '@/content/F/F02.pack';
import { templates } from '@/generators/F/F02';
import { packSuite } from './C01.suite';

describe('F02 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the dairy hold', () => {
    // Rent at the ends of years 4 to 8, one by one.
    const rent = [4, 5, 6, 7, 8].reduce((s, n) => s + 100_000 / 1.1 ** n, 0);
    expect(Math.abs(F.storeValue - rent)).toBeLessThan(100);
    expect(F.storeValue).toBe(284_800);
    const grants = Array.from({ length: 10 }, (_, i) => (60_000 * 1.04 ** i) / 1.1 ** (i + 1)).reduce((a, b) => a + b, 0);
    expect(F.tenYears).toBe(429_000);
    expect(Math.abs(F.tenYears - grants)).toBeLessThan(1000);
    expect(F.schedule.map((x) => [x.payment, x.interest])).toEqual([[133_100, 33_100], [133_100, 23_100], [133_100, 12_100]]);
  });

  it('the figures of the questions and cards hold', () => {
    expect(500_000 * 1.08 ** 2).toBeCloseTo(583_200, 6);
    expect(5.65 / 7.469).toBeCloseTo(0.756, 3);
    expect(1 / 0.05 - 1 / 0.06).toBeCloseTo(20 / 6, 9);
    expect(Math.sqrt(1.4 * 0.9) - 1).toBeCloseTo(0.1225, 4);
    expect(((1.08 ** 5 - 1) / 0.08) * 1.08).toBeCloseTo(6.336, 3);
    expect(1.5 * 0.96).toBeCloseTo(1.44, 9);
    expect((331_000 - 133_100) * 0.1).toBeCloseTo(19_790, 6);
  });
});
