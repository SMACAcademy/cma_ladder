import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C22';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C22.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('statements add up', () => {
  it('one period', () => sweep(unit(1), (s) => {
    const A = /\(absorption/;
    const M = /\(marginal/;
    expect(line(s, A, /^Production cost/) - line(s, A, /^Less: Closing/)).toBe(line(s, A, /^Cost of goods/));
    const adj = /over-absorbed by/.test(s.answer[0]!.text) ? line(s, A, /^Less: Over/) : -line(s, A, /^Add: Under/);
    expect(line(s, A, /^Sales/) - line(s, A, /^Cost of goods/) + adj).toBe(line(s, A, /^Gross/));
    expect(line(s, A, /^Gross/) - line(s, A, /^Less: Variable/) - line(s, A, /^Less: Fixed/)).toBe(line(s, A, /^Profit/));
    expect(line(s, M, /^Variable production/) - line(s, M, /^Less: Closing/)).toBe(line(s, M, /^Variable cost of goods/));
    expect(line(s, M, /^Sales/) - line(s, M, /^Variable cost of goods/) - line(s, M, /^Add: Variable/)).toBe(line(s, M, /^Contribution/));
    expect(line(s, M, /^Contribution/) - line(s, M, /^Less: Fixed production/) - line(s, M, /^Less: Fixed selling/)).toBe(line(s, M, /^Profit/));
  }));

  it('two years', () => sweep(unit(2), (s) => {
    for (const col of [1, 2]) {
      const [a, m, r] = [/\(absorption/, /\(marginal/, /^Reconciliation/].map((c) => (l: RegExp) => line(s, c, l, col)) as [(l: RegExp) => number, (l: RegExp) => number, (l: RegExp) => number];
      expect(a(/^Opening/) + a(/^Add: Cost/) - a(/^Less: Closing/)).toBe(a(/^Cost of goods/));
      expect(a(/^Sales/) - a(/^Cost of goods/) - a(/^Add: Under/)).toBe(a(/^Gross/));
      expect(a(/^Gross/) - a(/^Less: Variable/) - a(/^Less: Fixed/)).toBe(a(/^Profit/));
      expect(m(/^Opening/) + m(/^Add: Variable cost/) - m(/^Less: Closing/)).toBe(m(/^Variable cost of goods/));
      expect(m(/^Sales/) - m(/^Variable cost of goods/) - m(/^Add: Variable selling/)).toBe(m(/^Contribution/));
      expect(m(/^Contribution/) - m(/^Less: Fixed production/) - m(/^Less: Fixed selling/)).toBe(m(/^Profit/));
      expect(r(/^Profit under marginal/) + r(/^Add/) - r(/^Less/)).toBe(r(/^Profit under absorption/));
    }
    expect(line(s, /\(absorption/, /^Opening/, 2)).toBe(line(s, /\(absorption/, /^Less: Closing/, 1));
  }));

  it('a redrafted statement, and the printed one it starts from', () => sweep(unit(3), (s) => {
    const p = (l: string) => Number((s.prompt.tables![0]!.rows.find((r) => r[0] === l)?.[1] ?? '').replace(/,/g, ''));
    expect(p('Opening stock') + p('Add: Production cost of the year') - p('Less: Closing stock')).toBe(p('Cost of goods sold'));
    expect(p('Sales') - p('Cost of goods sold')).toBe(p('Gross profit'));
    expect(p('Gross profit') - p('Less: Variable selling cost') - p('Less: Fixed selling and office cost')).toBe(p('Profit'));
    const m = (l: RegExp) => line(s, /\(marginal/, l);
    expect(m(/^Opening/) + m(/^Add: Variable production/) - m(/^Less: Closing/)).toBe(m(/^Variable cost of goods/));
    expect(m(/^Sales/) - m(/^Variable cost/) - m(/^Add: Variable selling/)).toBe(m(/^Contribution/));
    expect(m(/^Contribution/) - m(/^Less: Fixed production/) - m(/^Less: Fixed selling/)).toBe(m(/^Profit/));
    const c = (l: RegExp) => line(s, /^Reconciliation/, l);
    expect(c(/^Profit under absorption/) + c(/^Add/) - c(/^Less/)).toBe(c(/^Profit under marginal/));
  }));
});

it('theory: both forms of part (a), seven points each', () => {
  const asked = new Set<string>();
  sweep(unit(4), (s) => asked.add(s.prompt.text.includes('two uses') ? 'uses' : 'differs'));
  expect(asked.size).toBe(2);
});

describe('worked by hand from the printed figures', () => {
  it('one period: profits from contribution per unit and the stock left', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['4,000 units', '3,100 units', '3,000 units', '₹ 195 a unit', '₹ 51 a unit', '₹ 25 a unit', '₹ 14 a unit', '₹ 18 a unit sold', '₹ 75,000 for the month', '₹ 30,000 for the month']);
    // Contribution a unit is 195 − 108 = 87, so 3,100 units give 2,69,700. Fixed cost is 1,05,000: marginal profit 1,64,700.
    // Rate 75,000 ÷ 3,000 = 25; 900 units left carry 22,500 of it: absorption profit 1,87,200.
    expect(values(s)).toEqual({ rate: 25, closing: 900 * 115, gap: 25_000, absorption: 187_200, contribution: 269_700, marginal: 164_700 });
  });

  it('two years: each profit from the movement in stock', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['20,000 | 18,500', '18,600 | 19,500', '₹ 280 a unit', '₹ 157 a unit', '₹ 18 a unit sold', '₹ 7,40,000 a year', '₹ 1,30,000 a year', '20,000 units a year']);
    // Contribution 105 a unit. 2025-26: 19,53,000 − 8,70,000 = 10,83,000, and stock up 1,400 × 37 = 51,800.
    // 2026-27: 20,47,500 − 8,70,000 = 11,77,500, and stock down 1,000 × 37 = 37,000. Output short by 1,500 × 37.
    expect(values(s)).toEqual({ m1: 1_083_000, m2: 1_177_500, rate: 37, a1: 1_134_800, under: 55_500, a2: 1_140_500 });
  });

  it('a redraft: only the overhead inside the two stocks moves the profit', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['34,12,500', '2,97,000', '19,38,000', '1,02,000', '21,33,000', '12,79,500', '1,99,500', '1,75,000', '9,05,000', '1,500 | 9,500', '₹ 157 | ₹ 169', '₹ 41 | ₹ 35']);
    expect(s.conventions[0]).toContain('Closing stock is 500 units');
    // 1,500 × 41 = 61,500 came in and 500 × 35 = 17,500 went out: 9,05,000 + 44,000 = 9,49,000.
    // Contribution = 9,49,000 + 9,500 × 35 + 1,75,000 = 14,56,500.
    expect(values(s)).toEqual({ open: 235_500, close: 84_500, contribution: 1_456_500, marginal: 949_000, gap: 44_000 });
  });
});
