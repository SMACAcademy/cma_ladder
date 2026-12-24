import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F09';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const c = /^Comparative/;

describe('F09 written questions over many seeds', () => {
  it('the comparative statement adds up in every column, and each percentage is on the earlier year', () => sweep(unit(1), (s) => {
    for (const col of [1, 2, 3]) {
      const at = (l: RegExp) => line(s, c, l, col);
      expect(at(/^Net sales/) - at(/Cost of goods/)).toBe(at(/^Gross profit/));
      expect(at(/^Gross profit/) - at(/Operating/) - at(/Interest/)).toBe(at(/^Profit before/));
      expect(at(/^Profit before/) - at(/Tax/)).toBe(at(/^Profit after/));
    }
    for (const l of [/^Net sales/, /Cost of goods/, /^Gross profit/, /Operating/, /Interest/, /^Profit after/]) {
      expect(line(s, c, l, 4)).toBeCloseTo((100 * line(s, c, l, 3)) / line(s, c, l, 1), 1);
    }
    expect(line(s, c, /^Profit after/, 3)).toBe(values(s).rise);
  }));

  it('the comment names the right line: the one that grew faster than sales held profit back', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const faster = line(s, c, /Cost of goods/, 4) > line(s, c, /^Net sales/, 4);
      const text = s.answer.map((p) => p.text).join(' ');
      expect(/\*\*Held back:\*\* the cost of goods/.test(text)).toBe(faster);
      expect(line(s, c, /Operating/, 4) > line(s, c, /^Net sales/, 4)).toBe(!faster);
      seen.add(faster);
    });
    expect(seen.size).toBe(2);
  });

  it('both sides of each common-size balance sheet add up to 100', () => {
    const smallSafe = new Set<boolean>();
    sweep(unit(2), (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      for (const col of [1, 2]) {
        const xs = rows.map((r) => Number(r[col]!.replace(/[*%]/g, '')));
        expect(xs[0]! + xs[1]! + xs[2]!).toBe(100);
        expect(xs[4]! + xs[5]! + xs[6]! + xs[7]!).toBe(100);
        expect(Math.min(...xs)).toBeGreaterThan(0);
      }
      const v = values(s) as Record<string, number>;
      expect(v.large!).toBeGreaterThan(2.5 * v.small!);
      smallSafe.add(v.ownA! > v.ownB!);
    });
    expect(smallSafe.size).toBe(2);
  });

  it('the trends agree with the comment on debtors, and profit always lags behind sales', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      expect(v.gap!).toBeGreaterThan(10);
      const slower = v.debtors! > v.sales!;
      expect(/take ([\d.]+) months to pay against ([\d.]+)/.test(s.answer[3]!.text)).toBe(true);
      const [, now, then] = /take ([\d.]+) months to pay against ([\d.]+)/.exec(s.answer[3]!.text)!;
      expect(Number(now) > Number(then)).toBe(slower);
      seen.add(slower);
    });
    expect(seen.size).toBe(2);
  });

  it('part (b) of the comparative statement asks about the two costs that the answer names', () => sweep(unit(1), (s) => {
    const [, b] = s.prompt.text.split('(b)');
    expect(b).toMatch(/cost of goods sold and operating expenses/);
  }));

  it('the statement with gaps: one solution, whole shares, and a comment that explains the profit', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const read = (x: string) => Number(x.replace(/[*,]/g, ''));
      const [shares, rupees] = [s.answer[0]!.tables![0]!.rows, s.answer[1]!.tables![0]!.rows];
      const col = (rows: string[][], c: number) => rows.map((r) => read(r[c]!));
      for (const c of [1, 2]) for (const [sales, cost, gross, spent, interest, profit] of [col(shares, c), col(rupees, c)] as number[][]) {
        expect(sales! - cost!).toBe(gross);
        expect(gross! - spent! - interest!).toBe(profit);
      }
      // Each trend printed is the one that the rupees give, and each figure of the question stands in the answer.
      shares.forEach((r, i) => expect(read(r[3]!)).toBeCloseTo((100 * read(rupees[i]![2]!)) / read(rupees[i]![1]!), 2));
      s.prompt.tables![0]!.rows.forEach((r, i) => r.forEach((x, c) => { if (x !== '?') expect(shares[i]![c]!.replace(/\*/g, '')).toBe(x); }));
      const [before, after] = [col(shares, 1), col(shares, 2)];
      const moved = after.map((x, i) => x - before[i]!);
      const name = /largest change is in ([a-z ]+)\./.exec(s.answer[2]!.text)![1]!;
      const i = shares.findIndex((r) => r[0]!.toLowerCase() === name);
      expect(Math.abs(moved[i]!)).toBe(Math.max(...[1, 3, 4].map((k) => Math.abs(moved[k]!))));
      expect(moved[i]! > 0).toBe(moved[5]! < 0);
      expect(/takes a larger share/.test(s.prompt.text)).toBe(moved[5]! > 0);
      seen.add(`${name}${moved[5]! > 0}`);
    }, 300);
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});
