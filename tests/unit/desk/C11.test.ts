import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C11';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `C11.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of C11', () => {
  it('are numbered in order, and none has a ledger account', () => expect(units.map((u) => u.id)).toEqual(['C11.d1', 'C11.d2', 'C11.d3', 'C11.d4']));
  deskSuite(units, { noAccounts: units.map((u) => u.id) });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('primary distribution and simultaneous equations', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toContain('rent ₹ 33,000, staff welfare ₹ 14,250, depreciation of machines ₹ 31,200 and power ₹ 64,500');
    expect(cells(s)).toEqual([
      '₹ 26,500 | ₹ 26,000 | ₹ 16,400 | ₹ 15,150', '350 | 450 | 200 | 100', '50 | 30 | 5 | 10', '16 | 25 | 3 | 4', '6,000 | 5,200 | 500 | 1,200',
      '55% | 20% | — | 25%', '60% | 20% | 20% | —',
    ]);
    // Rates: rent 30, welfare 150, depreciation 650, power 5.
    // First department 26,500 + 10,500 + 7,500 + 10,400 + 30,000 = 84,900. Canteen 16,400 + 6,000 + 750 + 1,950 + 2,500 = 27,600.
    // Repairs 15,150 + 3,000 + 1,500 + 2,600 + 6,000 = 28,250. 0.95s = 27,600 + 5,650 = 33,250: s 35,000, t 28,250 + 8,750 = 37,000.
    // 84,900 + 19,250 + 22,200 = 1,26,350.
    expect(values(s)).toEqual({ p: 84900, s: 27600, t: 28250, x: 35000, y: 37000, end: 126350 });
  });

  it('repeated distribution and the direct method', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 46,200 | ₹ 87,900 | ₹ 71,000 | ₹ 27,200 | ₹ 12,000', '20% | 40% | 20% | — | 20%', '30% | 30% | 20% | 20% | —']);
    // By equations: s = 27,200 + 0.2t, t = 12,000 + 0.2s gives 0.96s = 29,600, s = 30,833.33, t = 18,166.67.
    // Totals 46,200 + 6,166.67 + 5,450 = 57,816.67; 87,900 + 12,333.33 + 5,450 = 1,05,683.33; 71,000 + 6,166.67 + 3,633.33 = 80,800.
    const v = values(s);
    expect(v).toMatchObject({ t1: 17440, s2: 3488, d0: 46200 + 6800 + 4500 });
    expect(Math.abs((v.e0 ?? 0) - 57816.67)).toBeLessThan(3);
    expect(Math.abs((v.e1 ?? 0) - 105683.33)).toBeLessThan(3);
    expect(Math.abs((v.e2 ?? 0) - 80800)).toBeLessThan(3);
    expect((v.e0 ?? 0) + (v.e1 ?? 0) + (v.e2 ?? 0)).toBe(244300);
  });

  it('the step method', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 56,500 | ₹ 56,000 | ₹ 23,000 | ₹ 85,000 | ₹ 54,600', '120 | 80 | 8 | 10 | 20', '11,700 | 4,400 | — | 100 | 1,100', '240 | 300 | — | — | —']);
    // Canteen 23,000 ÷ 230 = 100: 12,000, 8,000, 1,000, 2,000. Power 86,000 ÷ 17,200 = 5: 58,500, 22,000, 5,500.
    // Repairs 54,600 + 2,000 + 5,500 = 62,100 ÷ 540 = 115: 27,600, 34,500.
    expect(values(s)).toEqual({ c: 1000, s: 86000, t: 62100, p: 56500 + 12000 + 58500 + 27600, q: 56000 + 8000 + 22000 + 34500 });
  });

  it('direct expenses of two products', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s).slice(0, 7)).toEqual(['19,000 | 7,000', '₹ 9 | ₹ 13', '₹ 3,04,000 | ₹ 2,17,000', '76,000 | 31,000', '₹ 1,05,000 | —', '₹ 15,000 | —', '— | ₹ 99,000']);
    // 1,71,000 + 76,000 + 90,000 = 3,37,000; 91,000 + 49,000 + 99,000 = 2,39,000.
    expect(values(s)).toEqual({ ra: 171000, sa: 76000, sb: 49000, a: 337000, b: 239000 });
  });
});
