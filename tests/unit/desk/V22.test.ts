import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V22';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V22.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-').replace('+', ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
/** Exact worth of a level coupon and a repayment. */
const pv = (c: number, r: number, n: number) => Array.from({ length: n }, (_, i) => (c + (i === n - 1 ? 1000 : 0)) / (1 + r / 100) ** (i + 1)).reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('whole question: duration is the slope of the price, convexity its bend, and the advice goes both ways', () => {
    const [advice, ways] = [new Set<string>(), new Set<boolean>()];
    let broken = 0;
    sweep(unit(1), (s) => {
      const v = values(s);
      const [count, c, n, y, other, z, chance, limit] = [/holds ([\d,]+) bonds/, /pays (\d+)% a year/, /face value in (\d+) years/, /market yield is (\d+)%/, /at once to (\d+)%/, /repaid in (\d+) years\. The board/, /chance of (\d+)% to a rise/, /at most ₹ ([\d,]+\d) from/].map((x) => pick(s, x)) as [number, number, number, number, number, number, number, number];
      const p = pv(10 * c, y, n);
      expect(Math.abs(v.worth! / count - p)).toBeLessThan(2.6);
      // Slope and bend of the exact price, taken from prices close by.
      const [lo, hi] = [pv(10 * c, y - 0.01, n), pv(10 * c, y + 0.01, n)];
      const slope = (lo - hi) / (2 * 0.0001 * p);
      const bend = (lo + hi - 2 * p) / (0.0001 ** 2 * p);
      expect(Math.abs(slope * (1 + y / 100) - v.dur! / 100)).toBeLessThan(0.012);
      expect(Math.abs((v.line! / v.worth!) * 50 - slope)).toBeLessThan(0.012);
      const up = other > y;
      expect(Math.abs(Math.abs(v.both! - v.line!) / v.worth! - bend * 0.0002)).toBeLessThan(0.00003);
      expect(v.both! < v.line!).toBe(up);
      expect(Math.abs(Math.abs(pv(10 * c, other, n) / p - 1) - v.truth! / v.worth!)).toBeLessThan(0.0035);
      expect(Math.abs(v.both! - v.truth!)).toBeLessThan(Math.abs(v.line! - v.truth!));
      // The zero coupon bond: exact price change against duration and convexity.
      const exact = 1 - ((1 + y / 100) / (1 + (y + 2) / 100)) ** z;
      expect(Math.abs(exact - v.zero! / v.worth!)).toBeLessThan(0.0015);
      const rows = s.answer[3]!.tables![0]!.rows.map((r) => r.slice(2).map(read));
      for (const k of [0, 1]) expect(Math.abs((rows[0]![k]! * chance + rows[1]![k]! * (100 - chance)) / 100 - rows[2]![k]!)).toBeLessThanOrEqual(1);
      expect(-rows[0]![0]!).toBeLessThanOrEqual(limit);
      const change = rows[2]![1]! > rows[2]![0]! && -rows[0]![1]! <= limit;
      if (rows[2]![1]! > rows[2]![0]! && !change) broken += 1;
      const said = /\*\*The fund should (switch|not switch)/.exec(s.answer[4]!.text)![1]!;
      expect(said).toBe(change ? 'switch' : 'not switch');
      advice.add(said);
      ways.add(up);
    });
    expect([advice.size, ways.size]).toEqual([2, 2]);
    expect(broken).toBeGreaterThan(8);
  });

  it('one payment: exact growth confirms the match, and the rival plan wins or loses with the direction', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [due, h, a, b, y, other] = [/must pay ₹ ([\d,]+\d)/, /in exactly (\d+) years/, /bond S is repaid in (\d+) year/, /bond L in (\d+) years/, /yields are (\d+)%/, /jump to (\d+)%/].map((x) => pick(s, x)) as [number, number, number, number, number, number];
      const [g, q] = [1 + y / 100, 1 + other / 100];
      expect(Math.abs(due / g ** h / c.need! - 1)).toBeLessThan(0.0002);
      expect(((c.need! - c.long!) * a + c.long! * b) / c.need!).toBeCloseTo(h, 3);
      const [faceS, faceL] = [(c.need! - c.long!) * g ** a, c.long! * g ** b];
      const end = faceS * q ** (h - a) + faceL / q ** (b - h);
      expect(Math.abs(end / c.end! - 1)).toBeLessThan(0.0004);
      expect(c.end!).toBeGreaterThan(due);
      expect(end).toBeGreaterThan(c.need! * g ** h);
      const rival = c.need! * g ** a * q ** (h - a) - due;
      expect(rival > 0).toBe(other > y);
      expect(Math.abs(Math.abs(rival) - c.gap!)).toBeLessThan(due * 0.0005);
      const longNow = faceL / q ** b + (other > y ? 1 : -1) * c.move!;
      expect(((c.after! - longNow) * a + longNow * b) / c.after!).toBeCloseTo(h, 2);
      ways.add(other > y);
    });
    expect(ways.size).toBe(2);
  });

  it('convertible: two years are played through, and the limit binds at times', () => {
    const [limits, calls] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(3), (s) => {
      const v = values(s);
      const [money, count, price, share, c, n, k, call, dividend, r, up, down, limit] = [/has ₹ ([\d,]+\d) and likes/, /buys ([\d,]+) convertible/, /company at ₹ ([\d,]+\d) each/, /shares at ₹ ([\d,]+\d) each/, /coupon rate (\d+)%/, /face value in (\d+) years/, /conversion price ₹ ([\d,]+\d)/, /call it at ₹ ([\d,]+\d)/, /dividend of ₹ ([\d.]+\d)/, /quality yield (\d+)%/, /then (\d+)% higher/, /is (\d+)% lower/, /lose more than ₹ ([\d,]+\d)/].map((x) => pick(s, x)) as [number, number, number, number, number, number, number, number, number, number, number, number, number];
      const one = 1000 / k;
      expect(v.shares).toBeCloseTo(one * share, 6);
      expect(Math.abs(pv(10 * c, r, n) - v.plain!)).toBeLessThan(1.6);
      // Income month by month until the premium is paid for.
      let [left, months] = [price - v.shares!, 0];
      while (left > 0 && months < 100) { left -= (10 * c - one * dividend) / 12; months += 1; }
      expect(Math.abs(months - v.months!)).toBeLessThanOrEqual(1);
      expect(v.shares! * (1 + up / 100)).toBeGreaterThan(call);
      expect(v.shares! * (1 - down / 100)).toBeLessThan(v.plain!);
      expect(Math.abs(count * (v.shares! * (1 + up / 100) + 20 * c) - money - v.bondUp!)).toBeLessThan(1);
      expect(Math.abs(money - count * (v.plain! + 20 * c) - v.bondDown!)).toBeLessThan(1);
      const pieces = money / share;
      expect(Math.abs(money - pieces * (share * (1 - down / 100) + 2 * dividend) - v.shareDown!)).toBeLessThan(1);
      expect(v.shareDown!).toBeGreaterThan(limit);
      const all = s.answer[4]!.text.includes('can put all the money into the bonds');
      expect(all).toBe(v.bondDown! <= limit);
      limits.add(all);
      calls.add(v.months! < 24);
    });
    expect([limits.size, calls.size]).toEqual([2, 2]);
  });

  it('letters: every letter comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});
