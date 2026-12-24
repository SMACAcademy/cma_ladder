import { describe, expect, it } from 'vitest';
import { BOTH, FOR_STOCK, LEVELS, MOVES, NEXT_ABSORPTION, NEXT_GAP, NEXT_MARGINAL, NEXT_RATE, TOTAL, YEARS, pack } from '@/content/C/C33.pack';
import { templates } from '@/generators/C/C33';
import { packSuite } from './C01.suite';

describe('C33 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the three years agree with a hand working', () => {
    // Marginal: 8,000, 9,000 and 11,000 x 200 less 9,00,000. Absorption: x 110, less 90,000 when 9,000 are made.
    expect(BOTH.map((y) => y.marginal)).toEqual([700_000, 900_000, 1_300_000]);
    expect(BOTH.map((y) => y.absorption)).toEqual([880_000, 900_000, 1_120_000]);
    expect(TOTAL).toEqual({ marginal: 2_900_000, absorption: 2_900_000 });
    expect([YEARS.reduce((s, y) => s + y.made, 0), YEARS.reduce((s, y) => s + y.sold, 0)]).toEqual([28_000, 28_000]);
    // 9,000 x 110 plus over-absorption of 2,000 x 90.
    expect([FOR_STOCK.marginal, FOR_STOCK.absorption]).toEqual([900_000, 1_170_000]);
  });

  it('the levels of output', () => {
    expect(LEVELS.map((l) => [l.sales, l.cost])).toEqual([[5_000_000, 3_900_000], [5_880_000, 4_560_000], [6_580_000, 5_310_000]]);
    expect(MOVES).toEqual([{ revenue: 880_000, cost: 660_000 }, { revenue: 700_000, cost: 750_000 }]);
    const average = LEVELS.map((l) => l.cost / l.units);
    expect(average[0]! > average[1]! && average[1]! > average[2]!).toBe(true);
    expect(average.map(Math.round)).toEqual([390, 380, 379]);
  });

  it('the year with old stock', () => {
    expect(NEXT_RATE).toBe(96);
    expect(NEXT_MARGINAL).toBe(4_940_000 - 3_020_000 - 960_000);
    expect(NEXT_ABSORPTION).toBe(4_940_000 - 3_926_000);
    expect(NEXT_ABSORPTION - NEXT_MARGINAL).toBe(54_000);
    expect(NEXT_GAP).toBe(54_000);
  });

  it('the chart draws each profit to one scale', () => {
    const block = pack.lesson.find((b) => b.type === 'diagram');
    const svg = block?.type === 'diagram' ? block.svg : '';
    const heights = [...svg.matchAll(/<rect x="\d+" y="[\d.]+" width="34" height="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(heights).toEqual([7, 8.8, 9, 9, 13, 11.2].map((x) => expect.closeTo(x * 12, 6)));
    expect(svg).not.toMatch(/href|<script|<image|NaN|undefined/);
  });
});
