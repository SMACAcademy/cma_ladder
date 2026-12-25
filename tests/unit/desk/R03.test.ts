import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R03';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R03.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const money = (t: string, re: RegExp) => Number(re.exec(t)![1]!.replace(/,/g, ''));
const signed = (x: string) => {
  const t = x.replace(/\*/g, '');
  return t === 'Nil' ? 0 : (t.startsWith('Loss') ? -1 : 1) * Number(t.replace(/[^\d]/g, ''));
};

describe('worked by hand from the printed figures', () => {
  it('the fund: every row adds up, the covers bring the wished betas, and both choices come up', () => {
    const seen = { part: 0, full: 0 };
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const value = money(t, /are worth ₹ ([\d,.]+) crore/) * 1e7;
      const beta = Number(/a beta of ([\d.]+\d)/.exec(t)![1]);
      const lot = money(t, /months stand at ([\d,]+),/) * money(t, /stands for ₹ (\d+) for/);
      const half = lot / value / 2 + 1e-9;
      expect(Math.abs(beta - (c.all! * lot) / value)).toBeLessThanOrEqual(half);
      expect(Math.abs(beta - (c.some! * lot) / value - Number(/lower the beta to ([\d.]+) only/.exec(t)![1]))).toBeLessThanOrEqual(half);
      const rows = s.answer[2]!.tables![0]!.rows;
      for (const r of rows) {
        expect(signed(r[3]!)).toBe(-c.shares! + signed(r[2]!));
        expect(signed(r[5]!)).toBe(c.shares! + signed(r[4]!));
      }
      const limit = money(t, /at most ₹ ([\d,.]+) crore/) * 1e7;
      const fits = c.half! <= limit;
      expect(c.shares!).toBeGreaterThan(limit);
      expect(Math.abs(signed(rows[2]![3]!))).toBeLessThan(limit);
      expect(s.answer.at(-1)!.text.includes('Recommendation: the proposal')).toBe(fits);
      seen[fits ? 'part' : 'full']++;
    });
    expect(Math.min(seen.part, seen.full) / (seen.part + seen.full)).toBeGreaterThan(0.25);
  });

  it('the cross hedge: no other number of lots leaves less risk, and the rows add up', () => {
    const seen = { sells: 0, buys: 0, lost: 0, gained: 0 };
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const [q, lot] = [money(t, /(?:holds|needs) ([\d,]+) /), money(t, /One lot has ([\d,]+) /)];
      const [a, b, r] = [money(t, /deviation of ₹ ([\d,]+) per/), money(t, /with one of ₹ ([\d,]+)\./), Number(/correlation is \+([\d.]+\d)/.exec(t)![1])];
      const spread = (n: number) => Math.sqrt((a * q) ** 2 + (b * n * lot) ** 2 - 2 * r * a * q * b * n * lot);
      for (const n of [c.lots! - 1, c.lots! + 1]) expect(spread(n)).toBeGreaterThan(spread(c.lots!));
      expect(Math.abs(spread(c.lots!) / c.left! - 1)).toBeLessThan(0.01);
      const rows = s.answer[2]!.tables![0]!.rows.map((x) => signed(x[2]!));
      expect(rows[0]! + rows[1]!).toBe(rows[2]);
      expect(Math.abs(rows[2]!)).toBe(c.total);
      const sells = s.answer[0]!.text.includes('**sells**');
      expect(sells).toBe(t.includes(' holds '));
      seen[sells ? 'sells' : 'buys']++;
      seen[rows[1]! < 0 ? 'lost' : 'gained']++;
      expect(t.includes('was a mistake')).toBe(rows[1]! < 0);
    });
    for (const x of Object.values(seen)) expect(x / (seen.sells + seen.buys)).toBeGreaterThan(0.25);
  });

  it('another beta: both ways reach it, and the cheaper one is recommended', () => {
    const seen = { up: 0, down: 0, one: 0, two: 0 };
    sweep(unit(3), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const value = money(t, /are worth ₹ ([\d,.]+) crore/) * 1e7;
      const [beta, target] = [Number(/a beta of ([\d.]*\d) against/.exec(t)![1]), Number(/wants a beta of ([\d.]*\d)\./.exec(t)![1])];
      const s1 = target > beta ? 1 : -1;
      const lot = money(t, /They stand at ([\d,]+),/) * money(t, /stands for ₹ (\d+) for/);
      expect(Math.abs(beta + (s1 * c.lots! * lot) / value - target)).toBeLessThanOrEqual(lot / value / 2 + 1e-9);
      expect((beta * (value + s1 * c.traded!)) / value).toBeCloseTo(target, 6);
      const one = c.one! < c.two!;
      expect(s.answer.at(-1)!.text.includes('Way 1, index futures')).toBe(one);
      seen[s1 > 0 ? 'up' : 'down']++;
      seen[one ? 'one' : 'two']++;
    });
    for (const x of Object.values(seen)) expect(x / (seen.up + seen.down)).toBeGreaterThan(0.2);
  });

  it('the case: every decision and every question of the board turns up', () => {
    const [faults, last] = [new Set<string>(), new Set<string>()];
    sweep(unit(4), (s) => {
      for (const m of s.prompt.text.matchAll(/\n\d\. “(.{25})/g)) faults.add(m[1]!);
      last.add(/\(c\) (.{40})/.exec(s.prompt.text)![1]!);
    });
    expect([faults.size, last.size]).toEqual([9, 3]);
  });
});
