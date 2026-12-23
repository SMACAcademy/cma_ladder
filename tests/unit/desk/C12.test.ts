import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C12';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `C12.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of C12', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C12.d1', 'C12.d2', 'C12.d3']));
  deskSuite(units, { noAccounts: ['C12.d1', 'C12.d2'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the machine hour rate', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s).slice(0, 13)).toEqual([
      '2,000', '400', '120', '₹ 11,82,000', '₹ 30,000', '12', '₹ 1,92,000', '45 and 360', '₹ 4,32,000', '9', '₹ 1,39,200', '₹ 30,000', '7 units at ₹ 11',
    ]);
    // For 2,400 hours: rent 24,000, foreman 48,000, operator 69,600, together 1,41,600 or 59 an hour.
    // For 2,000 hours: depreciation 96,000, repairs 30,000, power 1,54,000, together 2,80,000 or 140 an hour.
    expect(values(s)).toEqual({ hours: 2400, standing: 30, setup: 59, running: 59 + 140, job: 27 * 59 + 21 * 140 });
  });

  it('the quotation', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 8,00,000 | ₹ 2,56,000', '₹ 3,43,000 | ₹ 5,37,000', '8,000 | —', '2,000 | 16,000', '₹ 10,000', '₹ 4,200', '11', '57']);
    // 10,56,000 on wages of 8,80,000 is 120%. Cost 14,200 + 5,040 = 19,240; ÷ 0.8 = 24,050.
    // 11 × 100 + 57 × 16 = 2,012. Cost 16,212; ÷ 0.8 = 20,265.
    expect(values(s)).toEqual({ blanket: 120, p1: 24050, m: 100, a: 16, p2: 20265 });
  });

  it('the under-absorbed overheads', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 9,90,000', '22,000', '20,200', '₹ 10,28,500', '₹ 13,500', '₹ 6,000', '20%', '12,500', '1,500', '4,000']);
    // Hours lost 1,800 × 45 = 81,000 and overspending 10,09,000 − 9,90,000 = 19,000: 1,00,000 in all.
    // 80,000 over 16,000 units is 5; 62,500 to cost of sales; 19,500 + 20,000 to profit.
    expect(values(s)).toEqual({ absorbed: 909000, net: 1009000, under: 81000 + 19000, rate: 5, sales: 62500, profit: 39500 });
    expect(s.answer.at(-1)?.tables?.[0]?.rows.at(-1)).toEqual(['**Total**', '**10,28,500**', '**Total**', '**10,28,500**']);
  });
});
