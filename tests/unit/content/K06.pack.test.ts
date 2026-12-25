import { describe, expect, it } from 'vitest';
import { LOST, PLAN_TODAY, SAVED, SHARE, TOTAL, pack } from '@/content/K/K06.pack';
import { templates } from '@/generators/K/K06';
import { packSuite } from './C01.suite';

describe('K06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the report of the lesson adds up', () => {
    expect(TOTAL).toEqual([40, 37.84, 31]);
    expect(SHARE[0]).toBeCloseTo(10, 9);
    expect(SHARE[1]).toBeCloseTo(8.6, 9);
    expect(SHARE[2]).toBeCloseTo(6.2, 9);
    expect(SAVED).toBeCloseTo(19, 9);
    expect(LOST).toBe(5_40_000);
    expect(PLAN_TODAY).toBeCloseTo(5 * 0.909 + 11 * 0.826 + 15 * (0.751 + 0.683 + 0.621), 9);
    expect((14 + 18 - 8.5 - 7)).toBe(16.5);
  });

  it('hand-written figures hold', () => {
    expect(0.08 * 330 - 25.2).toBeCloseTo(1.2, 9);
    expect(0.08 * 360 - 25.2).toBeCloseTo(3.6, 9);
    expect((600 / 12) * 4 + 30).toBe(230);
    expect([3 * 460, 800 + 3 * 60, 500 + 460, 500 + 800 + 60]).toEqual([1380, 980, 960, 1360]);
    const s = [2_50_000, 4_00_000, 5_00_000];
    const f = [0.909, 0.826, 0.751];
    expect(s.reduce((a, x, i) => a + x * f[i]!, -9_00_000)).toBeCloseTo(33_150, 6);
    expect(Math.round((11_50_000 / 3) * 2.486 - 9_00_000)).toBe(52_967);
    expect(1.5 / 0.9).toBeCloseTo(1.67, 2);
    expect(1.2 * 0.9 * 100).toBeCloseTo(108, 9);
  });
});
