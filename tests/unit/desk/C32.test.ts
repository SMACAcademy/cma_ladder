import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C32';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const text = (s: ReturnType<typeof deskSheet>) => s.answer.map((a) => a.text).join('\n');

describe('tables hold together', () => {
  it('own costs: a batch adds up, and the richer mix always breaks even earlier', () => {
    const better = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      for (const t of [/^One batch/, /^One new batch/]) {
        const rows = s.answer.flatMap((a) => a.tables ?? []).find((x) => t.test(x.caption ?? ''))!.rows;
        expect(rows.slice(0, 3).reduce((sum, r) => sum + Number(r[3]!.replace(/,/g, '')), 0)).toBe(line(s, t, /^Batch/, 3));
        expect(rows.slice(0, 3).reduce((sum, r) => sum + Number(r[1]), 0)).toBe(line(s, t, /^Batch/, 1));
      }
      expect(v.p2! > v.p1!).toBe(v.e2! < v.e1!);
      better.add(v.p2! > v.p1!);
      expect(text(s)).toContain(v.p2! > v.p1! ? 'more. The total' : 'less. The total');
    });
    expect(better.size).toBe(2);
  });

  it('shifts: contribution less fixed cost is profit, and all the cases come up', () => {
    const [best, points] = [new Set<string>(), new Set<number>()];
    sweep(unit(2), (s) => {
      for (const c of [1, 2, 3]) expect(line(s, /full output/, /^Contribution/, c) - line(s, /full output/, /^Less: Fixed/, c)).toBe(line(s, /full output/, /^Profit/, c));
      const v = values(s) as Record<string, number>;
      const top = Math.max(v.p1!, v.p2!, v.p3!);
      expect(text(s)).toContain(`with a profit of ₹ ${top.toLocaleString('en-IN')}.`);
      best.add(top === v.p2 ? 'two' : top === v.p3 ? 'three' : 'one');
      const yes = s.answer[0]!.tables![0]!.rows.filter((r) => r[4] === 'Yes');
      for (const r of yes) {
        const span = r[3]!.match(/\d[\d,]*/g)!.map((x) => Number(x.replace(/,/g, '')));
        const u = Number(r[2]!.replace(/,/g, ''));
        expect(u <= span.at(-1)! && (span.length === 1 || u >= span[0]!)).toBe(true);
      }
      points.add(yes.length);
    });
    expect([...best].sort()).toEqual(['three', 'two']);
    expect(points.size).toBeGreaterThanOrEqual(2);
  });

  it('path: ends at the profit, climbs by rank, and meets the axis before the average line', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    const rows = s.answer[0]!.tables![1]!.rows;
    const at = (i: number, c: number) => line(s, /^Running/, new RegExp(`^${rows[i]![0]}`), c);
    expect(at(3, 3)).toBe(v.profit);
    const slope = [1, 2, 3].map((i) => (at(i, 3) - at(i - 1, 3)) / (at(i, 2) - at(i - 1, 2)));
    expect(slope[0]! > slope[1]! && slope[1]! > slope[2]!).toBe(true);
    expect(v.early!).toBeLessThan(v.average!);
    const i = [1, 2, 3].find((k) => at(k, 2) >= v.early!)!;
    expect(at(i - 1, 3) + (v.early! - at(i - 1, 2)) * slope[i - 1]!).toBeCloseTo(0, 4);
  }));
});

describe('worked by hand from the printed figures', () => {
  it('own and common fixed cost', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toContain('ratio 3:4:3 by units, 15,000 units');
    expect(s.prompt.text).toContain('ratio of 5:4:1');
    expect(cells(s)).toEqual(['₹ 190 | ₹ 160 | ₹ 510', '₹ 120 | ₹ 120 | ₹ 390', '₹ 66,500 | ₹ 52,000 | ₹ 1,02,000']);
    expect(s.conventions[0]).toContain('₹ 5,15,340');
    // 66,500 ÷ 70 = 950. Fixed 7,35,840; averages 73 and 63 a unit: 10,080 and 11,680 units.
    // 15,000 × 73 = 10,95,000 and 15,000 × 63 = 9,45,000, less 7,35,840.
    expect(values(s)).toEqual({ own: 950, e1: 10_080, p1: 359_160, e2: 11_680, p2: 209_160 });
  });

  it('shifts', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toContain('at ₹ 185 a unit. The variable cost is ₹ 110');
    expect(cells(s)).toEqual(['Up to 5,000 | ₹ 3,07,500', '5,001 to 10,000 | ₹ 4,12,500', '10,001 to 15,000 | ₹ 6,37,500']);
    // 75 a unit: 3,75,000, 7,50,000 and 11,25,000 less fixed cost. (4,12,500 + 67,500) ÷ 75 = 6,400.
    expect(values(s)).toEqual({ even: 4100, p1: 67_500, p2: 337_500, p3: 487_500, regain: 6400 });
  });

  it('the P/V chart', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 16,00,000 | ₹ 14,40,000', '₹ 5,00,000 | ₹ 3,00,000', '₹ 11,00,000 | ₹ 9,35,000']);
    expect(s.prompt.text).toContain('is ₹ 4,46,250 a year');
    // Contribution 1,60,000 + 2,00,000 + 1,65,000. 4,46,250 is 85% of it, so 85% of 32,00,000.
    // Best two cover 3,65,000 on 16,00,000; 81,250 at 10% takes 8,12,500 more.
    expect(values(s)).toEqual({ all: 525_000, profit: 78_750, average: 2_720_000, early: 2_412_500 });
  });
});
