import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V32';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V32.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string | undefined) => Number((x ?? '').replace('−', '-').replace(/[₹,*%\s]/g, ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read));

describe('worked by hand from the printed figures', () => {
  it('two shares: money at the end of each case, and both kinds of advice', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [a, b] = rows(s) as [number[], number[]];
      const f = pick(s, /risk-free rate is (\d+)%/);
      const v = pick(s, /has ₹ ([\d,]+) and/);
      const t = pick(s, /with a beta of (\d(?:\.\d)?)\. How/);
      const end = (r: number[]) => (c.money! * r[1]! + (v - c.money!) * r[2]!) / 100;
      expect((end(a) + end(b)) / 2).toBeCloseTo(c.gain!, 0);
      // The mix moves with the market just as a beta of t says.
      expect(((end(a) - end(b)) / v) * 100).toBeCloseTo(t * (a[0]! - b[0]!), 6);
      const index = (r: number[]) => (v * (t * r[0]! + (1 - t) * f)) / 100;
      const other = (index(a) + index(b)) / 2;
      expect(Math.abs(Math.abs(c.gain! - other) - c.diff!)).toBeLessThan(1);
      expect(s.answer[4]!.text.includes('Choose the two shares')).toBe(c.gain! > other);
      // The lead of two risky shares is worth talking about, and so is their lag.
      expect(c.diff! / v).toBeGreaterThanOrEqual(c.gain! > other ? 0.01 : 0.003);
      expect(s.answer[1]!.text.match(/too (low|high)\*\*/g)).toHaveLength(2);
      seen.add(c.gain! > other);
    });
    expect(seen.size).toBe(2);
  });

  it('the fund: alpha is what is left of the average, and all four replies occur', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const xs = rows(s);
      const avg = (g: (r: number[]) => number) => xs.reduce((t, r) => t + g(r), 0) / xs.length;
      const b = c.cross! / c.square!;
      const alpha = avg((r) => r[0]! - r[2]! - b * (r[1]! - r[2]!));
      expect(Math.abs(alpha) * 10_000).toBeCloseTo(c.alpha!, 4);
      // The distances from the line add up to nil and are not related to the market.
      const left = xs.map((r) => r[0]! - r[2]! - alpha - b * (r[1]! - r[2]!));
      expect(left.reduce((x, y) => x + y, 0)).toBeCloseTo(0, 6);
      expect(left.reduce((x, y, i) => x + y * (xs[i]![1]! - xs[i]![2]!), 0)).toBeCloseTo(0, 6);
      const lead = avg((r) => r[0]! - r[1]!);
      expect(s.prompt.text.includes('We beat the market')).toBe(lead > 0);
      expect(s.answer[5]!.text.includes('stay for now')).toBe(alpha > 0);
      seen.add(`${lead > 0}${alpha > 0}`);
    });
    expect(seen.size).toBe(4);
  }, 20_000);

  it('the lower beta: both ways reach it, and each of them is the cheaper one at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [v, b, t] = [pick(s, /worth ₹ ([\d,]+)\./), pick(s, /beta is ([\d.]+\d)\./), pick(s, /want a beta of (\d(?:\.\d+)?)\./)];
      const [hot, calm] = [...s.prompt.text.matchAll(/\(beta ([\d.]+)\)/g)].map((m) => Number(m[1])) as [number, number];
      expect(((v - c.sold!) * b) / v).toBeCloseTo(t, 9);
      expect(b + (c.moved! * (calm - hot)) / v).toBeCloseTo(t, 9);
      const rule = pick(s, /that is ₹ ([\d,]+), and/);
      expect(s.answer[0]!.text).toContain(`**${Number((((v - rule) * b) / v).toFixed(4))}**`);
      expect(s.answer[4]!.text.includes('the first way')).toBe(c.first! < c.second!);
      // Two different sums to work out, and the case in which the rule of the treasurer holds is named.
      expect(c.sold).not.toBe(c.moved);
      expect(s.answer[0]!.text).toContain('sold futures on the index');
      seen.add(c.first! < c.second!);
    });
    expect(seen.size).toBe(2);
  });

  it('case: three kinds of second part', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(s.answer[1]!.text.split('\n')[0]!));
    expect(seen.size).toBe(3);
  });
});
