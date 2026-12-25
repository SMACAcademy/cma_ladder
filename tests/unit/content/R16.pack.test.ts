import { describe, expect, it } from 'vitest';
import { BASKET, INTEREST, NOMINAL, PRICES, REAL, pack } from '@/content/R/R16.pack';
import { templates } from '@/generators/R/R16';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r = (x: number, d = 4) => Math.round(x * 10 ** d + 1e-7) / 10 ** d;

describe('R16 topic pack', () => {
  packSuite(pack, templates, 20);

  it('one set of figures runs through all four rules', () => {
    expect([BASKET.rate, r(BASKET.rupee)]).toEqual([72, -20]);
    expect([r(PRICES.one), r(PRICES.four)]).toEqual([93.4951, 104.8163]);
    expect(PRICES.path.map((x) => r(x))).toEqual([93.4951, 97.126, 100.8979, 104.8163]);
    expect([r(NOMINAL.india, 6), r(NOMINAL.states, 6)]).toEqual([9.14, 5.06]);
    expect(INTEREST).toBeCloseTo(PRICES.one, 10);
    expect(r(REAL.now, 1)).toBe(98.9);
  });

  it('the maker of shoes', () => {
    expect(25 * 90 - 1800).toBe(450);
    expect(r(25 * 1.03 * 92.5, 2)).toBe(2381.88);
    expect(r(25 * 1.03 * 92.5 - 1800 * 1.07, 1)).toBe(455.9);
    expect(r((25 * 1.03 * 92.5 - 1800 * 1.07) / 450, 3)).toBe(1.013);
  });

  it('figures of checks and hand-written questions hold', () => {
    expect([84 * (1.1 / 1.05) ** 2, 84 * (1.1 / 1.05), 84 * (1.05 / 1.1) ** 2].map((x) => r(x, 2))).toEqual([92.19, 88, 76.54]);
    expect(r(((1.04 * 96.3) / 90 - 1) * 100, 2)).toBe(11.28);
    expect(r(((1.04 * 90) / 96.3 - 1) * 100, 2)).toBe(-2.8);
    expect([((1.05 * 1.0385) / 1.08 - 1) * 100, (1.08 / 1.05 - 1) * 100].map((x) => r(x, 2))).toEqual([0.97, 2.86]);
    expect(r((92 / ((80 * 1.21) / 1.1)) * 100, 1)).toBe(104.5);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
