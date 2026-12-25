import { describe, expect, it } from 'vitest';
import { IDLE, P, Q, TILE, pack } from '@/content/K/K33.pack';
import { templates } from '@/generators/K/K33';
import { packSuite } from './C01.suite';

describe('K33 topic pack', () => {
  packSuite(pack, templates, 15);

  it('two tile makers on one footing', () => {
    expect(P).toEqual({ total: 920_000 + 60_000 + 40_000 + 10_000, unit: 103 });
    expect(Q).toEqual({ total: 3_150_000 - 150_000, unit: 100 });
    expect([50 + 25 + 28, 45 + 26 + 29]).toEqual([103, 100]);
    expect(IDLE).toBeCloseTo(3.5, 12);
  });

  it('the uniform price and what it leaves', () => {
    expect(TILE.cost).toBeCloseTo((1_030_000 + 3_000_000) / 40_000, 10);
    expect([TILE.capital, TILE.price]).toEqual([35, 107.75]);
    expect([4.75 * 10_000, 7.75 * 30_000]).toEqual([47_500, 232_500]);
    expect([47_500 / 4000, 232_500 / 10_000].map((x) => Math.round(x * 100) / 100)).toEqual([11.88, 23.25]);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 100.75', '₹ 107.75', '₹ 3.50', '10,30,000', '30,00,000']) expect(text).toContain(s);
  });

  it('the figures of cards and questions', () => {
    expect((103 + 100) / 2).toBe(101.5);
    expect((12 - 2) / (70 - 20)).toBeCloseTo(0.2, 12);
    expect((90 + 0.15 * 40 - 93) / 30).toBeCloseTo(0.1, 12);
    expect(300_000 + 80_000 + 20_000).toBe(400_000);
  });
});
