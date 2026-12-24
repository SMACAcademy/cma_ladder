import { describe, expect, it } from 'vitest';
import { BOOKS, DOTS, FULL, FULL_COGS, LEFT, MONTH, pack } from '@/content/K/K25.pack';
import { templates } from '@/generators/K/K25';
import { packSuite } from './C01.suite';

describe('K25 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the four sets of books of the worked example, posted entry by entry', () => {
    const { bought, made, sold, material: m, conversion: c, spent } = MONTH;
    // A: purchase and completion.
    const rip = bought - made * m;
    const fg = made * (m + c) - sold * (m + c);
    const over = spent - made * c;
    expect([rip, fg, over, sold * (m + c) + over]).toEqual([60_000, 50_000, 15_000, 965_000]);
    expect(BOOKS.map((b) => [b.name, b.materialStock, b.finished, b.stock, b.cogs])).toEqual([
      ['A', 60_000, 50_000, 110_000, 965_000],
      ['B', 90_000, null, 90_000, 985_000],
      ['C', null, 50_000, 50_000, 965_000],
      ['D', null, null, 0, 985_000],
    ]);
    // Full costing: 100 sets in the store, 100 half-done scales, 100 finished ones.
    expect([LEFT.rawMaterial, 100 * m + 50 * c, 100 * (m + c), FULL.total]).toEqual([30_000, 40_000, 50_000, 120_000]);
    expect(bought).toBe((made + 100 + 100) * m);
    // 2,050 full units of conversion work at ₹ 200, and ₹ 5,000 left over.
    expect(FULL_COGS).toBe(sold * (m + c) + (spent - 2050 * c));
  });

  it('the gaps named in the lesson', () => {
    expect(BOOKS.map((b) => FULL.total - b.stock)).toEqual([10_000, 30_000, 70_000, 120_000]);
    expect(BOOKS[1]!.under - BOOKS[0]!.under).toBe(20_000);
  });

  it('the drawing has its dots under the events that the table names', () => {
    const svg = (pack.lesson.find((b) => b.type === 'diagram') as { svg: string }).svg;
    expect((svg.match(/<circle/g) ?? []).length).toBe(DOTS.reduce((t, [, on]) => t + on.length, 0));
  });

  it('the hand-written questions are right', () => {
    expect([500_000 - 900 * 500, 100 * 800]).toEqual([50_000, 80_000]);
    expect(8000 * 90 + 510_000).toBe(1_230_000);
    expect([150 * 4 - 150 * 2, 2400 - 2100]).toEqual([300, 300]);
    expect([320_000 + 600 * 150, 320_000 - 90_000, 320_000 + 1000 * 150, 320_000 + 600 * 350]).toEqual([410_000, 230_000, 470_000, 530_000]);
  });
});
