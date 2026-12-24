import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A54';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A54.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A54', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A54.d1', 'A54.d2', 'A54.d3', 'A54.d4', 'A54.d5']));
  // d3 asks for a statement, and has no account.
  deskSuite(units, { noAccounts: ['A54.d3'] });

  it('a department with a loss is carried to the debit side', () => {
    const sheets = Array.from({ length: 300 }, (_, i) => deskSheet(unit(1), i + 1)).filter((s) => JSON.stringify(s.answer).includes('To Net loss, '));
    expect(sheets.length).toBeGreaterThan(5);
    for (const s of sheets) expect(s.watch.some((w) => w.includes('makes a loss'))).toBe(true);
  });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('three departments in columns', () => {
    const s = deskSheet(unit(1), 7);
    expect(cells(s)).toEqual([
      '48,000 | 22,000 | 41,000', '2,16,000 | 1,44,000 | 2,16,000', '27,000 | 17,000 | 14,000', '3,60,000 | 2,40,000 | 3,60,000', '37,000 | 22,000 | 34,000', '160 | 160 | 320', '4 | 5 | 3',
      '12,000', '56,000', '35,200', '9,600', '8,400', '11,000', '30,000', '6,000',
    ]);
    // Three-eighths of 12,000, 35,200 and 8,400; a quarter of 56,000; a third of 9,600.
    // As one business: 9,60,000 + 93,000 − 1,11,000 − 5,76,000 − 58,000 − 1,12,800 + 14,400 − 41,000.
    expect(values(s)).toEqual({ gross: 101_500, net: 74_250, third: 78_050, business: 168_600 });
  });

  it('two departments with transfers', () => {
    const s = deskSheet(unit(2), 7);
    expect(cells(s)).toEqual(['50,000 | 32,000', '3,18,000 | 16,000', '12,000 | 59,000', '90,000 | 0', '3,30,000 | 2,12,000', '44,000 | 43,000', '22,500 | 22,000']);
    expect(s.prompt.text).toMatch(/₹ 23,000 are not shared[\s\S]*80% Cloth[\s\S]*₹ 18,000[\s\S]*15% on its/);
    // 84,000 on 4,20,000 is 20%, and four-fifths of 43,000 is 34,400.
    expect(values(s)).toEqual({ gross: 84_000, reserve: 6880, second: 36_000, business: 70_320 });
  });

  it('commission corrected', () => {
    const s = deskSheet(unit(3), 7);
    expect(cells(s)).toEqual(['34,200 | 45,000 | 65,700', '0 | 17,880 | 5,760', '15,100 | 0 | 11,600', '10,875 | 11,375 | 0']);
    expect(s.prompt.text).toMatch(/cost plus 20%.*30% on that price.*cost plus 25%[\s\S]*commission of 10%/);
    // A sixth of 23,640; three-tenths of 26,700; a fifth of 22,250. And 34,200 less nine-tenths of 3,940.
    expect(values(s)).toEqual({ first: 3940, second: 8010, third: 4450, after: 30_654, fall: 1640 });
  });

  it('one rate of gross profit', () => {
    const s = deskSheet(unit(4), 7);
    expect(cells(s)).toEqual(['200 | 170 | 120', '850 | 950 | 500', '1,000 | 900 | 390', '240 | 40 | 100']);
    expect(s.prompt.text).toMatch(/paid ₹ 2,04,400[\s\S]*Toys department 30 units/);
    // 2,04,400 is 70% of 2,92,000. Footwear: 850 at 168, and 50 left. Sales 3,15,000 at 30%.
    expect(values(s)).toEqual({ value: 292_000, cost: 142_800, stock: 8400, gross: 94_500 });
  });

  it('partners in charge', () => {
    const s = deskSheet(unit(5), 7);
    expect(cells(s)).toEqual(['97,000 | 53,000 | 95,000', '0 | 23,850 | 0', '0 | 29,400 | 0']);
    expect(s.prompt.text).toMatch(/gets 50%[\s\S]*3 : 2 : 1[\s\S]*cost plus 50%[\s\S]*₹ 41,000/);
    // 2,45,000 + 7,950 − 9,800 − 41,000. Less half of 2,45,000, a third of the rest to Q.
    expect(values(s)).toEqual({ reserve: 9800, net: 202_150, rest: 79_650, share: 53_050 });
  });
});
