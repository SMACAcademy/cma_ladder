import { describe, expect, it } from 'vitest';
import { LINKED, MEAN, OPEN, pack } from '@/content/V/V08.pack';
import { normalArea } from '@/engine/stats/distribution';
import { templates } from '@/generators/V/V08';
import { packSuite } from './C01.suite';

describe('V08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the flute works agree with a hand working', () => {
    expect(MEAN).toBeCloseTo(20 * (0.943 + 0.89 + 0.84) - 40, 9);
    expect(LINKED).toBeCloseTo(3.772 + 4.45 + 5.04, 9);
    expect(OPEN).toBeCloseTo(Math.sqrt(3.772 ** 2 + 4.45 ** 2 + 5.04 ** 2), 9);
    expect(Math.round((100 * MEAN) / OPEN)).toBe(175);
    expect(Math.round((100 * MEAN) / LINKED)).toBe(101);
    expect(normalArea(1.75)).toBeCloseTo(0.4599, 4);
    expect(normalArea(1.01)).toBeCloseTo(0.3438, 4);
  });

  it('hand-written figures and cards hold', () => {
    expect(Math.sqrt(9 + 16 + 12)).toBeCloseTo(6.08, 2);
    expect(0.6 * 0.8 * 0.7).toBeCloseTo(0.336, 9);
    expect(normalArea(2.33)).toBeCloseTo(0.4901, 4);
    expect(normalArea(1) + normalArea(0.5)).toBeCloseTo(0.5328, 4);
    expect(0.28 / 0.4).toBeCloseTo(0.7, 9);
    // A premium in the rate raises z's denominator less than it lowers the mean.
    const z = (k: number) => { const f = [1, 2, 3].map((n) => (1 + k) ** -n); return (20 * f.reduce((a, b) => a + b) - 40) / Math.hypot(...f.map((x) => 5 * x)); };
    expect(z(0.13)).toBeLessThan(z(0.07));
  });
});
