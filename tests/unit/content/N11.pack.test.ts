import { describe, expect, it } from 'vitest';
import { BOTH, CALM, CALM_BOTH, DRONE, FIRST, ONE, PENALTY, REVIEW, SAFE_BOTH, SECOND, TWO, pack } from '@/content/N/N11.pack';
import { templates } from '@/generators/N/N11';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

/** Area of the normal curve up to z, by strips. */
const upTo = (z: number) => { const w = (z + 8) / 8000; let a = 0; for (let i = 0; i < 8000; i++) a += Math.exp(-((-8 + (i + 0.5) * w) ** 2) / 2) * w; return a / Math.sqrt(2 * Math.PI); };

describe('N11 pack', () => {
  packSuite(pack, templates, 20);

  it('the drone: averages, spreads and chances that the lesson states', () => {
    expect(DRONE.map((j) => j.time)).toEqual([6, 10, 14, 8, 9, 11]);
    expect([FIRST.path.join(''), FIRST.mean, FIRST.variance, FIRST.sd]).toEqual(['ABC', 30, 9, 3]);
    expect([SECOND.path.join(''), SECOND.mean, SECOND.variance, SECOND.sd]).toEqual(['DEF', 28, 36, 6]);
    expect([ONE, TWO, BOTH]).toEqual([0.9082, 0.8413, 0.7641]);
    expect([upTo(1.33), upTo(1), upTo(8 / 3), upTo(10 / 6)].map((x) => Math.round(x * 100))).toEqual([91, 84, 100, 95]);
    expect(SAFE_BOTH).toBeCloseTo(0.9962 * 0.9525, 6);
    // 95% with both paths: week 38 just misses it, and week 39 keeps it.
    expect(upTo(8 / 3) * upTo(10 / 6)).toBeLessThan(0.95);
    expect(upTo(3) * upTo(11 / 6)).toBeGreaterThan(0.95);
    expect(JSON.stringify(pack.lesson)).toContain('Only week 39 is safe with 95%');
    expect([CALM, CALM_BOTH]).toEqual([0.9099, 0.8264]);
    expect([(1 - BOTH) * PENALTY, (1 - CALM_BOTH) * PENALTY, (CALM_BOTH - BOTH) * PENALTY].map(Math.round)).toEqual([471800, 347200, 124600]);
    expect(REVIEW).toEqual([0.6915, 0.8413]);
    expect(Math.round(REVIEW[0] * REVIEW[1] * 100)).toBe(58);
    expect(Math.round(0.95 ** 10 * 1e4)).toBe(5987);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
