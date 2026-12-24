import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K12';
import type { DeskSheet } from '@/desk/types';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['K12.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const num = (x: string | undefined) => Number((x ?? 'none').replace(/[₹,%\s]/g, ''));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);
const bold = (x: string | undefined) => num((x ?? '').replace(/\*/g, ''));

describe('answers hold together over many seeds', () => {
  it('has two whole questions', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 14, 7]);
  });

  it('line: every price is tried for each plan, and both kinds of advice come up', () => {
    const advice = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const [q1, p1, p2, q2] = [read(s, /sells ([\d,]+) at/), read(s, /at ₹ ([\d,]+) each/), read(s, /price was ₹ ([\d,]+)/), read(s, /and ([\d,]+) were/)];
      const [cost, fixed, cap, hire, up] = [read(s, /variable cost of ₹ ([\d,]+)/), read(s, /fixed cost is ₹ ([\d,]+)/), read(s, /can make ([\d,]+)/), read(s, /hired for ₹ ([\d,]+)/), read(s, /add ₹ ([\d,]+)/)];
      const k = (q1 - q2) / (p2 - p1);
      expect(v.top! * k - p1 * k).toBeCloseTo(q1, 6);
      const top = (c: number, limit: number) => {
        let most = -Infinity;
        for (let q = 0; q <= limit; q += k) most = Math.max(most, q * (v.top! - q / k - c));
        return most;
      };
      const plans = [top(cost, cap) - fixed, top(cost, 2 * cap) - fixed - hire, top(cost + up, cap) - fixed, top(cost + up, 2 * cap) - fixed - hire] as [number, number, number, number];
      [v.one!, v.big!, v.small2!, v.big2!].forEach((x, i) => expect(x).toBeCloseTo(plans[i]!, 3));
      const three = plans[1] - plans[0] + 2 * (plans[3] - plans[2]);
      expect(all(s).includes('Do not sign for three years')).toBe(three < 0);
      advice.add(three > 0 ? (plans[3] > plans[2] ? 'every year' : 'in all') : 'no');
      const c = (row: RegExp, j: number) => line(s, /^Yearly results/, row, j);
      for (const row of [/^First year, present/, /^First year, with/, /^After the duty, present/, /^After the duty, with/]) expect(c(row, 3) - c(row, 4)).toBe(c(row, 5));
    }, 80);
    expect(advice.size).toBe(3);
  });

  it('proposals: the units needed just reach the target, and each manager wins at times', () => {
    const wins = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const [now, target, cap] = [read(s, /earns a profit of ₹ ([\d,]+)/), read(s, /board wants ₹ ([\d,]+)/), read(s, /up to ([\d,]+)/)];
      const [cost, fixed] = s.prompt.tables![0]!.rows.map((r) => num(r[1])) as [number, number];
      const [units0, price] = [read(s, /sells ([\d,]+)/), read(s, /a year at ₹ ([\d,]+)/)];
      expect(units0 * (price - cost) - fixed).toBe(now);
      const row = (label: RegExp) => [1, 2, 3].map((c) => line(s, /^Likely results/, label, c));
      const [q, each, camp, profit] = [row(/^Units/), row(/^Contribution per/), row(/^Campaign/), row(/^Profit/)];
      [v.n1!, v.n2!, v.n3!].forEach((n, i) => {
        const at = (x: number) => x * each[i]! - fixed - camp[i]!;
        expect(at(n)).toBeGreaterThanOrEqual(target - 1e-6);
        expect(at(n - 1)).toBeLessThan(target);
        expect(at(q[i]!)).toBeCloseTo(profit[i]!, 4);
        expect(q[i]!).toBeLessThanOrEqual(cap);
      });
      expect(Math.max(...profit)).toBeCloseTo(v.top!, 6);
      const who = /proposal of the (\w+) head/.exec(all(s))![1]!;
      expect(who).toBe(['sales', 'production', 'marketing'][profit.indexOf(v.top!)]);
      wins.add(who);
    });
    expect(wins.size).toBe(3);
  });

  it('capital: the two prices together bring the wanted return, and hours go where they earn more', () => {
    const moves = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const t = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num)) as [number[], number[], number[]];
      const [plant, fixed, m, r] = [read(s, /plant has cost ₹ ([\d,]+)/), read(s, /Fixed cost is ₹ ([\d,]+)/), read(s, /for (\d+) months/), read(s, /return of (\d+)%/)];
      const cost = t[0][0]! * t[1][0]! + t[0][1]! * t[1][1]! + fixed;
      const sales = t[0][0]! * v.px! + t[0][1]! * v.py!;
      expect((100 * (sales - cost)) / (plant + (cost * m) / 12)).toBeCloseTo(r, 6);
      const move = !all(s).includes('Do not move the hours');
      expect(move).toBe(v.cx! > v.cy!);
      moves.add(move);
      for (const c of [1, 2]) {
        const rows = s.answer[0]!.tables![0]!.rows.map((x) => bold(x[c]));
        expect(rows[0]! + rows[1]!).toBe(rows[2]);
        expect(rows[2]! + rows[3]! + rows[4]!).toBe(rows[5]);
      }
    });
    expect(moves.size).toBe(2);
  });

  it('bid: both columns add up, and the recommended bid is the best of the four', () => {
    const later = new Set<boolean>();
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      const rows = s.answer[0]!.tables![0]!.rows;
      const col = (c: number) => rows.map((x) => (/Nil/.test(x[c]!) ? 0 : bold(x[c])));
      for (const c of [1, 2]) {
        const xs = col(c);
        expect(xs.slice(0, 7).reduce((a, b) => a + b, 0)).toBe(xs[7]);
        expect(xs[7]! + xs[8]!).toBe(xs[9]);
      }
      expect(col(1)[9]).toBe(v.low);
      expect(col(2)[9]).toBeCloseTo(v.clerk!, 6);
      const bids = s.prompt.tables![0]!.rows.map((x) => ({ bid: num(x[0]), worth: ((num(x[0]) - v.low!) * num(x[1])) / 100 }));
      const best = bids.reduce((a, b) => (b.worth > a.worth ? b : a));
      expect(best.worth).toBeCloseTo(v.worth!, 6);
      expect(num(/Recommendation\.\*\* Bid ₹ ([\d,]+)/.exec(all(s))?.[1])).toBe(best.bid);
      expect(all(s).includes('for this job only')).toBe(best.bid < v.next!);
      later.add(best.bid < v.next!);
    });
    expect(later.size).toBe(2);
  });

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' asks')[0]!));
    expect(firms.size).toBe(3);
  });
});

describe('K12.d2: the plans against today', () => {
  it('never speaks of ₹ 0 more or less than now', () => {
    sweep(unit(2), (s) => expect(all(s)).not.toMatch(/₹ 0 (more|less)/));
    sweep(unit(3), (s) => expect(all(s)).not.toMatch(/₹ 0 (more|less)/));
  });
});
