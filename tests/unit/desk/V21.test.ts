import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V21';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V21.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
/** Exact worth of a level coupon and a repayment. */
const pv = (c: number, back: number, r: number, n: number) => Array.from({ length: n }, (_, i) => (c + (i === n - 1 ? back : 0)) / (1 + r / 100) ** (i + 1)).reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('two bonds: worths and yields agree with exact arithmetic, and each bond wins at times', () => {
    const [seen, sides] = [new Set<string>(), new Set<boolean>()];
    let trap = 0;
    sweep(unit(1), (s) => {
      const c = values(s);
      const r = pick(s, /yield of (\d+)% a year on either/);
      const [, ca, na, pa] = /Bond A.*rate (\d+)%.* in (\d+) years, price ₹ ([\d,]+\d)/.exec(s.prompt.text)!.map(read) as [number, number, number, number];
      const [, cb, nb, pb, k, call] = /Bond B.*rate (\d+)%, repaid at face value in (\d+) years, price ₹ ([\d,]+\d)\..* in (\d+) years, at ₹ ([\d,]+\d)/.exec(s.prompt.text)!.map(read) as [number, number, number, number, number, number];
      expect(Math.abs(pv(10 * ca, 1000, r, na) - c.a!)).toBeLessThan(1.6);
      expect(Math.abs(pv(10 * cb, 1000, r, nb) - c.end!)).toBeLessThan(2);
      expect(Math.abs(pv(10 * cb, call, r, k) - c.call!)).toBeLessThan(1.5);
      // At the yield found, the payments of bond A are worth its price, but for the interpolation.
      expect(Math.abs(pv(10 * ca, 1000, c.ya! / 100, na) - pa)).toBeLessThan(5);
      expect((c.ya! / 100 > r) === (c.a! > pa)).toBe(true);
      expect(Math.abs(pv(10 * cb, call, c.toCall! / 100, k) - pb)).toBeLessThan(7);
      const best = /\*\*Buy bond ([AB])/.exec(s.answer[3]!.text)![1]!;
      expect(best).toBe(c.a! - pa > c.call! - pb ? 'A' : 'B');
      expect(c.gain).toBe(pick(s, /can buy ([\d,]+) bonds/) * Math.max(c.a! - pa, c.call! - pb));
      if (c.call! < pb && c.end! > pb) trap += 1;
      seen.add(best);
      sides.add(c.a! > pa);
    });
    expect(seen.size).toBe(2);
    expect(sides.size).toBe(2);
    expect(trap).toBeGreaterThan(20);
  });

  it('every box for a rate shows how to type it', () => {
    for (const u of [unit(1), unit(2), unit(3)]) sweep(u, (s) => s.checkpoints.filter((c) => c.label.includes('basis points')).forEach((c) => {
      expect(c.label).toContain('(1.25% is 125)');
      expect(c.value).not.toBe(125);
    }));
  });

  it('three prices: spot rates rebuild every figure, and both ways of lending win at times', () => {
    const [ways, prices, shapes] = [new Set<boolean>(), new Set<boolean>(), new Set<boolean>()];
    sweep(unit(2), (s) => {
      const c = values(s);
      const p = s.prompt.tables![0]!.rows[0]!.map(read) as [number, number, number];
      const spot = p.map((x, i) => (1000 / x) ** (1 / (i + 1)) - 1) as [number, number, number];
      expect(((1 + spot[1]) ** 2 / (1 + spot[0]) - 1) * 10_000).toBeCloseTo(c.f2!, -1);
      expect(((1 + spot[2]) ** 3 / (1 + spot[1]) ** 2 - 1) * 10_000).toBeCloseTo(c.f3!, -1);
      const [face, rate, money, guess, quote] = [/face value of ₹ ([\d,]+\d) for/, /They pay (\d+)%/, /also has ₹ ([\d,]+\d) to/, /rate of ([\d.]+)% next/, /for ₹ ([\d,]+\d)\. They/].map((x) => pick(s, x)) as [number, number, number, number, number];
      const pay = (face * rate) / 100;
      const worth = pay / (1 + spot[0]) + pay / (1 + spot[1]) ** 2 + (face + pay) / (1 + spot[2]) ** 3;
      expect(Math.abs(worth - c.worth!)).toBeLessThan(1);
      expect(Math.abs(c.worth! * (1 + spot[0]) - pay - c.later!)).toBeLessThan(1.5);
      // A learner who discounts at the rounded rates of (a) is right too.
      const byForwards = pay / (1 + c.f2! / 10_000) + (face + pay) / ((1 + c.f2! / 10_000) * (1 + c.f3! / 10_000));
      expect(Math.abs(byForwards - c.later!)).toBeLessThanOrEqual(s.checkpoints.find((x) => x.id === 'later')!.tolerance);
      expect(Math.abs(money * (1 + spot[1]) ** 2 - c.fixed!)).toBeLessThan(1);
      const rolled = money * (1 + spot[0]) * (1 + guess / 100);
      expect(Math.abs(Math.abs(rolled - c.fixed!) - c.gap!)).toBeLessThan(1.5);
      const roll = s.answer[4]!.text.includes('Renewing is better');
      expect(roll).toBe(guess * 100 > c.f2!);
      expect(s.answer[2]!.text.includes('too low')).toBe(quote < worth);
      const total = s.answer[1]!.tables![0]!.rows.slice(0, 3).reduce((a, x) => a + read(x[3]!), 0);
      expect(Math.abs(total - c.worth!)).toBeLessThanOrEqual(2);
      ways.add(roll);
      prices.add(quote < worth);
      shapes.add(spot[1] > spot[0]);
    });
    expect([ways.size, prices.size, shapes.size]).toEqual([2, 2, 2]);
  });

  it('saver: both choices built up year by year, and each wins at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [paid, count, price, coupon, d, t, g, q, z] = [/has ₹ ([\d,]+\d) to put/, /buy ([\d,]+) bonds/, /at ₹ ([\d,]+\d) each/, /They pay (\d+)% a year/, /four years at ([\d.]+)% a year/, /takes (\d+)% of all/, /taxed at (\d+)% when/, /leaves (\d+)% a year after/, /then want (\d+)%/].map((x) => pick(s, x)) as [number, number, number, number, number, number, number, number, number];
      let [purse, bank] = [0, paid];
      const net = (count * coupon * 10 * (100 - t)) / 100;
      expect(net).toBe(c.net);
      for (let y = 1; y <= 4; y++) {
        purse = purse * (1 + q / 100) + net;
        bank += (bank * d * (100 - t)) / 10_000;
        if (y === 2) {
          const sold = count * pv(coupon * 10, 1000, z, 2);
          expect(sold).toBeLessThan(paid);
          expect(Math.abs(purse + sold - c.early!)).toBeLessThan(count * 1.1);
          expect(Math.abs(bank - c.early! - c.short!)).toBeLessThan(paid * 0.0001);
        }
      }
      const end = purse + count * 1000 - (count * (1000 - price) * g) / 100;
      expect(Math.abs(end - c.end!)).toBeLessThan(paid * 0.0001);
      expect(Math.abs(bank - c.dep!)).toBeLessThan(paid * 0.0001);
      expect(paid * (1 + c.rate! / 10_000) ** 4 / c.end!).toBeCloseTo(1, 3);
      const bonds = s.answer[4]!.text.includes('take the bonds.**');
      expect(bonds).toBe(c.end! > c.dep!);
      seen.add(bonds);
    });
    expect(seen.size).toBe(2);
  });

  it('remarks: every remark comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
    expect((45 * 148) / 180).toBe(37);
  });
});
