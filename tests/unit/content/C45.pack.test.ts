import { describe, expect, it } from 'vitest';
import { BUY, CASH, M, MADE, PROFIT, RESERVES, UNIT, pack } from '@/content/C/C45.pack';
import { templates } from '@/generators/C/C45';
import { packSuite } from './C01.suite';

describe('C45 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the master budget agrees with a hand working, and its two sides are equal', () => {
    expect([MADE, BUY, UNIT]).toEqual([5400, 11_000, 100 + 120 + 30 + 50]);
    expect(PROFIT).toBe(2_000_000 - 1_500_000 - 200_000);
    // Opening: 9,00,000 + 2,50,000 + 1,58,000 + 1,80,000 of lamps + 90,000 of material, less 1,00,000 and 10,00,000.
    expect(RESERVES).toBe(478_000);
    // 1,58,000 + 18,50,000 − 5,00,000 − 6,48,000 − 1,62,000 − 2,30,000 − 2,00,000.
    expect(CASH).toBe(268_000);
    expect(860_000 + 300_000 + 100_000 + 400_000 + CASH).toBe(1_000_000 + RESERVES + PROFIT + 150_000);
    const rows = pack.lesson.flatMap((b) => (b.type === 'example' && b.table ? [b.table.rows] : []))[0]!;
    expect(rows.filter((x) => x[0]!.includes('Total')).map((x) => x[2])).toEqual(['**19,28,000**', '**19,28,000**']);
    // The cash that a profit of 3,00,000 leaves: + 40,000 depreciation, − 1,20,000 lamps, − 10,000 material, − 1,50,000 debtors, + 50,000 creditors.
    expect(CASH - 158_000).toBe(300_000 + 40_000 - 120_000 - 10_000 - 150_000 + 50_000);
  });

  it('treats the performance budget and the cash budget', () => {
    const lesson = JSON.stringify(pack.lesson);
    for (const t of ['Performance budget', 'Cash budget']) expect(pack.glossary.map((g) => g.term)).toContain(t);
    expect(lesson).toContain('performance budget');
    expect(lesson).toContain('The cash budget, month by month');
  });

  it('three columns: budget 1,14,000, flexed 1,44,000, result 1,32,000', () => {
    expect([M.planned * M.contribution - M.fixed, M.made * M.contribution - M.fixed, M.actual]).toEqual([114_000, 144_000, 132_000]);
  });

  it('hand-written answers', () => {
    // Machines bought: profit, depreciation and the changes in stocks, debtors and creditors against a fall in cash of 3,50,000.
    expect(600_000 + 50_000 - 400_000 - 500_000 + 100_000 + 350_000).toBe(200_000);
    expect(200 * 150 - 45_000).toBeLessThan(0);
    expect(7600 + 800 - 400).toBe(8000);
  });
});
