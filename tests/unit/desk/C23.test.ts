import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C23';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('tables hold together', () => {
  it('two years: sales less cost is the result, and the changes are the differences', () => sweep(unit(2), (s) => {
    const f = (l: RegExp, c: number) => line(s, /^Sales, cost/, l, c);
    for (const c of [1, 2, 3]) expect(f(/^Sales/, c) - f(/^Total cost/, c)).toBe(f(/^Profit/, c));
    for (const l of [/^Sales/, /^Total cost/, /^Profit/]) expect(f(l, 2) - f(l, 1)).toBe(f(l, 3));
  }));

  it('mix: both mixes give the same total sales, and the better one is accepted', () => sweep(unit(3), (s) => {
    const v = values(s);
    expect(line(s, /present mix/, /^Total/)).toBe(line(s, /proposed mix/, /^Total/));
    const text = s.answer.map((a) => a.text).join('\n');
    expect(/\nAccept the/.test(text)).toBe((v.p2 as number) > (v.p1 as number));
    expect((v.p2 as number) > (v.p1 as number)).toBe((v.e2 as number) < (v.e1 as number));
    for (const r of s.prompt.tables![0]!.rows) expect(Number(r[1]!.replace('%', ''))).toBeGreaterThan(0);
    for (const c of [2, 3]) expect(s.prompt.tables![0]!.rows.reduce((t, r) => t + Number(r[c]!.replace('%', '')), 0)).toBe(100);
  }));

  it('chart: every point is sales less total cost, and the loss at nil output is the fixed cost', () => sweep(unit(4), (s) => {
    for (const p of [/^Nil/, /^25%/, /^50%/, /^75%/, /^100%/]) expect(line(s, /five volumes/, p, 2) - line(s, /five volumes/, p, 4)).toBe(line(s, /five volumes/, p, 5));
    expect(-line(s, /five volumes/, /^Nil/, 5)).toBe(line(s, /five volumes/, /^Nil/, 3));
    // The chart is asked for, described and marked.
    expect(s.prompt.text).toContain('draw the chart');
    expect(s.answer[1]!.text).toContain(`at ${(values(s).even as number).toLocaleString('en-IN')} units`);
    expect(s.guide.filter((g) => g.text.startsWith('Chart:'))).toHaveLength(1);
  }));
});

describe('worked by hand from the printed figures', () => {
  it('one product and a price cut', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['11,000 units', '₹ 250 a unit', '₹ 61 a unit', '₹ 27 a unit', '₹ 37 a unit', '₹ 10,00,000 a year']);
    expect(s.prompt.text).toContain('profit of ₹ 5,30,000');
    expect(s.prompt.text).toContain('cut by 10%');
    // Contribution 13,75,000 in all, profit 3,75,000: margin = 3,75,000 ÷ 125 = 3,000 units = 7,50,000, so break-even is 8,000.
    // 1,55,000 more profit takes 1,240 more units. At 225 a unit gives 100: 13,75,000 ÷ 100.
    expect(values(s)).toEqual({ each: 125, even: 8000, safety: 750_000, target: 12_240, newEven: 10_000, same: 13_750 });
  });

  it('two years: from the variable cost ratio', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 21,50,000 | ₹ 26,50,000', '₹ 22,12,500 | ₹ 25,87,500']);
    // Cost rises 3,75,000 on 5,00,000 of sales: 75% variable. Fixed 22,12,500 − 16,12,500 = 6,00,000.
    // Margin 62,500 ÷ 25% = 2,50,000. 3,50,000 more sales add 87,500 to 62,500. 5,97,500 more profit needs 23,90,000 more sales.
    expect(s.prompt.text).toContain('sales of ₹ 30,00,000');
    expect(s.prompt.text).toContain('profit of ₹ 6,60,000');
    expect(values(s)).toEqual({ ratio: 25, fixed: 600_000, even: 2_400_000, safety: 250_000, profit: 150_000, needed: 5_040_000 });
  });

  it('a change of mix: from variable costs', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['70% | 60% | 30%', '75% | 30% | 20%', '65% | 10% | 50%']);
    expect(s.prompt.text).toContain('₹ 28,00,000 in all, and its fixed cost is ₹ 5,48,100');
    // Variable cost: 11,76,000 + 6,30,000 + 1,82,000 = 19,88,000, then 5,88,000 + 4,20,000 + 9,10,000 = 19,18,000.
    // Break-even: 18,90,000 × 29% = 17,40,000 × 31.5% = 5,48,100.
    expect(values(s)).toEqual({ c1: 812_000, e1: 1_890_000, p1: 263_900, c2: 882_000, e2: 1_740_000, p2: 333_900 });
  });

  it('chart and cash break-even', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['₹ 170 a unit', '₹ 115 a unit', '₹ 1,43,000 a year', '₹ 49,500 a year']);
    expect(s.prompt.text).toMatch(/can make 5,200 units a year and now makes and sells 3,700/);
    // 2,600 × 170 = 4,42,000 = 1,43,000 + 2,600 × 115. Depreciation is worth 900 units of contribution at 55.
    expect(values(s)).toEqual({ cost: 741_000, profit: 143_000, even: 2600, safety: 1100, cash: 1700 });
  });
});
