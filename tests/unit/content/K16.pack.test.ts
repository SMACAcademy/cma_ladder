import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { ESTIMATE, LEFT, PARTS, SAVED, TARGET, gapAt, pack } from '@/content/K/K16.pack';
import { templates } from '@/generators/K/K16';
import { packSuite } from './C01.suite';

describe('K16 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the umbrella agrees with a hand working', () => {
    expect(TARGET).toBe(600 - (0.2 * 1_50_00_000) / 50_000);
    expect(ESTIMATE).toBe(600);
    // Frame 35 + 3 + 6; cloth 10 + 18; handle 12; sewing 5 + 9 + 2.
    expect(PARTS.map((p) => p.importance)).toEqual([44, 28, 12, 16]);
    expect(PARTS.map((p) => toDecimals(p.index, 2))).toEqual(['1.10', '1.12', '0.60', '1.07']);
    expect(PARTS.map((p) => p.cut)).toEqual([2.4, -1.2, 55.2, 3.6]);
    expect(PARTS.reduce((a, p) => a + p.cut, 0)).toBeCloseTo(60, 9);
    expect(SAVED.button).toBe(36);
    expect(LEFT).toBe(7);
    expect(gapAt(600, 50_000)).toBe(60);
    expect(gapAt(570, 75_000)).toBe(30);
    expect((0.4 * 60) / 20).toBeCloseTo(1.2, 9);
    expect(10_00_000 / 20_000).toBe(50);
  });

  it('hand-written figures hold', () => {
    expect(200 * 0.85 * 0.8).toBeCloseTo(136, 9);
    expect(1840 - 90 - 2000 * 0.85).toBe(50);
    expect((6000 * 50) / 2).toBe(1_50_000);
    expect((18_00_000 - 6_00_000) / (42 - 30)).toBe(1_00_000);
    expect([30 - 6, 42 - 18]).toEqual([24, 24]);
    expect(Math.round(18_00_000 / 42)).toBe(42_857);
    expect(500 - 80 - (460 - 50)).toBe(10);
  });
});
