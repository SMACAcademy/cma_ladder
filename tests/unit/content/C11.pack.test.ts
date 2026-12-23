import { describe, expect, it } from 'vitest';
import { FINAL, FULL, PRIMARY, ROUNDS, pack } from '@/content/C/C11.pack';
import { templates } from '@/generators/C/C11';
import { packSuite } from './C01.suite';

describe('C11 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the primary distribution agrees with a hand working', () => {
    // Machining: 22,000 + 16,000 + 6,000 + 20,000. Assembly: 16,500 + 12,000 + 8,000 + 6,000.
    expect(PRIMARY).toEqual({ Machining: 64_000, Assembly: 42_500, Stores: 18_500, Repairs: 11_000 });
  });

  it('the secondary distribution agrees with a hand working', () => {
    // s = 18,500 + 0.1t, t = 11,000 + 0.2s: 0.98s = 19,600.
    expect(FULL).toEqual([20_000, 15_000]);
    expect(Math.round(FINAL.Machining ?? 0)).toBe(64_000 + 10_000 + 7500);
    expect(Math.round(FINAL.Assembly ?? 0)).toBe(42_500 + 6000 + 6000);
    expect(ROUNDS.production).toEqual({ Machining: 81_499, Assembly: 54_501 });
    expect(ROUNDS.rounds.map((x) => x.amount)).toEqual([18_500, 14_700, 1470, 294, 29, 6]);
  });
});
