import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T28';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['T28.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const plain = (x: string | undefined) => Number((x ?? '').replace(/[₹,%*\s]/g, ''));
const given = (s: DeskSheet, col: number) => s.prompt.tables![0]!.rows.map((r) => plain(r[col]));
const tables = (s: DeskSheet) => s.answer.flatMap((p) => p.tables ?? []).map((t) => t.rows.map((r) => r.map(plain)));

describe('worked by hand from the printed figures', () => {
  it('best age: each average is the mean of the single years, and the next year is dearer', () => {
    const ages = new Set<number>();
    const dates = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [price, run, sale] = [read(s, /costs ₹ ([\d,]+)\./), given(s, 1), given(s, 2)];
      const years = run.map((r, i) => r + (i === 0 ? price : sale[i - 1]!) - sale[i]!);
      const averages = tables(s)[0]!.map((r) => r[4]!);
      let sum = 0;
      averages.forEach((a, i) => { sum += years[i]!; expect(Math.abs(a - sum / (i + 1))).toBeLessThanOrEqual(0.5); });
      const best = averages.indexOf(Math.min(...averages)) + 1;
      expect(averages[best - 1]).toBe(c.avg);
      expect(c.next).toBe(years[best]);
      expect(c.next!).toBeGreaterThan(c.avg!);
      expect(years[best - 1]!).toBeLessThan(averages[best - 2]!);
      ages.add(best);
      dates.add(/change \*\*(.*?)\*\*/.exec(s.answer[3]!.text)![1]!);
    });
    expect(ages.size).toBeGreaterThanOrEqual(2);
    expect(dates.size).toBe(3);
  });

  it('with interest: factors fit the rate, and paying the equal sum each year repays all costs', () => {
    const moves = new Set<number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const pct = read(s, /Interest is (\d+)%/);
      const [price, run, f] = [read(s, /costs ₹ ([\d,]+), paid/), given(s, 1), given(s, 2)];
      f.forEach((x, i) => expect(x).toBeCloseTo((1 + pct / 100) ** -(i + 1), 3));
      const t = tables(s);
      const equal = t[0]!.map((r) => r[5]!);
      const best = equal.indexOf(Math.min(...equal)) + 1;
      expect([equal[best - 1], equal[best]]).toEqual([c.equal, c.equalNext]);
      // A debt of the price grows with interest; the equal sums, less the running costs, bring it down to nothing.
      const start = s.prompt.text.includes('**start**');
      let debt = price;
      for (let y = 0; y < best; y++) debt = start ? (debt + run[y]! - c.equal!) * (1 + pct / 100) : debt * (1 + pct / 100) + run[y]! - c.equal!;
      expect(Math.abs(debt)).toBeLessThan(0.006 * price);
      const simple = t[1]!.map((r) => r[3]!);
      const no = simple.indexOf(Math.min(...simple)) + 1;
      expect(simple[no - 1]).toBe(c.plain);
      moves.add(best - no);
    });
    expect(Math.min(...moves)).toBeGreaterThanOrEqual(0);
    expect(moves.size).toBeGreaterThan(1);
  });

  it('groups: failures and costs add up, and both kinds of advice come up', () => {
    const advice = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [n, each, together, pct] = [read(s, /hold ([\d,]+)/), read(s, /failed costs ₹ ([\d,]+)/), read(s, /cost is ₹ ([\d,]+)/), given(s, 1)];
      expect(pct.reduce((a, b) => a + b)).toBe(100);
      expect(c.single!).toBeCloseTo((100 * n * each) / pct.reduce((a, p, i) => a + p * (i + 1), 0), 3);
      const q = pct.map((p) => p / 100);
      const f1 = n * q[0]!;
      const f2 = n * q[1]! + n * q[0]! ** 2;
      const f3 = n * q[2]! + 2 * n * q[0]! * q[1]! + n * q[0]! ** 3;
      expect([c.f2, c.f3]).toEqual([Math.round(f2), Math.round(f3)]);
      const rows = tables(s)[0]!;
      expect(rows[1]![1]).toBe(Math.round(f1) + c.f2!);
      expect(rows[2]![1]).toBe(rows[1]![1]! + c.f3!);
      rows.forEach((r, i) => {
        expect(r[3]).toBe(n * together + r[1]! * each);
        expect(Math.abs(r[4]! - r[3]! / (i + 1))).toBeLessThanOrEqual(0.5);
      });
      expect(Math.min(...rows.map((r) => r[4]!))).toBe(c.group);
      advice.add(/together \*\*(.*?)\*\*|\*\*(one by one)\*\*/.exec(s.answer[3]!.text)![0]);
    });
    expect(advice.size).toBeGreaterThanOrEqual(3);
  });

  it('theory: every second question comes up', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => asks.add(s.prompt.text.split('\n').at(-1)!.slice(0, 22)));
    expect(asks.size).toBe(3);
  });
});
