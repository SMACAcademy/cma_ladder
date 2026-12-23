import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C16';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `C16.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, ''));

describe('the written questions of C16', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C16.d1', 'C16.d2', 'C16.d3']));
  deskSuite(units, { noAccounts: ['C16.d1'] });

  it('the printed statement of d1 walks from one profit to the other', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rows = deskSheet(unit(1), seed).answer[0]?.tables?.[0]?.rows ?? [];
      let sign = 1;
      let total = read(rows[0]?.[2]);
      for (const r of rows.slice(1, -1)) {
        if (r[0]?.startsWith('Less')) sign = -1;
        total += sign * read(r[1]);
      }
      expect(total).toBe(read(rows.at(-1)?.[2]));
    }
  });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the statement', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toContain('profit of ₹ 1,81,500');
    expect(cells(s)).toEqual(['1,30,000 | 1,32,000', '41,500 | 37,000', '22,000 | 26,500', '24,500 | 29,000', '61,500 | 56,000', '55,500 | 51,500', '— | 8,000', '— | 4,000', '— | 25,500', '— | 3,500', '19,500 | —']);
    // Add 4,500 + 5,500 + 3,500 + 19,500. Less 2,000 + 4,500 + 4,500 + 4,000 + 8,000 + 4,000 + 25,500.
    expect(values(s)).toEqual({ overheads: 2000, stock: 1500, plus: 33000, minus: 52500, end: 162000, gap: 19500 });
  });

  it('the memorandum account', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toContain('₹ 4,000');
    expect(cells(s)).toEqual(['₹ 97,600', '120%', '₹ 78,000', '₹ 38,500', '₹ 42,500', '₹ 17,500', '₹ 4,000', '₹ 12,000', '₹ 3,000', '₹ 7,000']);
    // 78,000 × 1.2 = 93,600. −4,000 + 37,500 − 14,000 = 19,500.
    expect(values(s)).toEqual({ short: 4000, over: 4000, plus: 37500, minus: 14000, end: 19500 });
  });

  it('the two profits', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['2,400', '1,920', '₹ 86', '₹ 79,200', '₹ 33,600', '₹ 22,700', '₹ 17,040', '₹ 12,000', '₹ 9,000']);
    expect(s.conventions[0]).toMatch(/75% .* ₹ 12 /);
    // A unit costs 33 + 14 + 10.50 = 57.50 in the cost books: 1,920 × (86 − 57.50 − 12) = 31,680.
    // Financial: 1,65,120 − 1,35,500 × 0.8 − 17,040 − 12,000 + 9,000 = 36,680.
    expect(values(s)).toEqual({ finStock: 27100, financial: 36680, costStock: 27600, costing: 31680, gapStock: 500 });
  });
});
