import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R08';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R08.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const CR = 1e7;

describe('worked by hand from the printed figures', () => {
  it('two loans and a bank: all money in equals all money out, and the choice goes both ways', () => {
    const [advice, payers] = [new Set<string>(), new Set<string>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const [a, b] = s.prompt.tables![0]!.rows.map((r) => [read(r[1]!), Number(/([\d.]+)%/.exec(r[2]!)![1])]) as [[number, number], [number, number]];
      const [P, keep, ref, days, first, rise] = [pick(s, /need ₹ (\d+) crore/) * CR, pick(s, /keeps ([\d.]+)%/), pick(s, /set at ([\d.]+)%/), pick(s, /of (\d+) days/), pick(s, /after (\d) year/), pick(s, /be ([\d.]+)% higher/)];
      const [x, y] = [v.toA! / 100, v.fromB! / 100];
      // Each company ends better than with the loan it wants, by the same margin.
      const [forA, forB] = [a[1] - (a[0] - x), b[0] - (b[1] + y)];
      expect(forA).toBeCloseTo(forB, 9);
      expect(forA).toBeGreaterThan(0);
      expect(forA + forB + keep).toBeCloseTo((v.year! / P) * 100, 9);
      // The bank: what comes from one goes to the other, whichever way.
      const bankGets = ((y - ref) * P * days) / 36500 - ((x - ref) * P * days) / 36500;
      expect(bankGets).toBeCloseTo((keep * P * days) / 36500, 3);
      expect(Math.abs(Math.abs(((y - ref) * P * days) / 36500) - v.netB!)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(Math.abs(((x - ref) * P * days) / 36500) - v.netA!)).toBeLessThanOrEqual(0.5);
      let gain = 0;
      for (let t = 1; t <= 5; t++) gain += (P * (b[0] - (b[1] + (t > first ? rise : 0) + y))) / 100;
      expect(Math.abs(gain)).toBeCloseTo(v.five!, 3);
      const said = /should choose (loan and swap|the fixed rate loan)/.exec(s.answer[3]!.text)![1]!;
      expect(said).toBe(gain > 0 ? 'loan and swap' : 'the fixed rate loan');
      advice.add(said);
      payers.add(y > ref ? 'company' : 'bank');
      expect(s.answer[2]!.text).toMatch(y > ref ? /higher\.\nThe|higher\.\n/ : /The bank pays, as the reference/);
    });
    expect([advice.size, payers.size]).toEqual([2, 2]);
  });

  it('leaving a swap: the value by forward rates, and both ways out win at times', () => {
    const [ways, signs] = [new Map<string, number>(), new Set<boolean>()];
    sweep(unit(2), (s) => {
      const v = values(s);
      const f = s.prompt.tables![0]!.rows.map((r) => Number(r[1]));
      const [c, P, next, q] = [pick(s, /pays ([\d.]+)% fixed/), pick(s, /on ₹ (\d+) crore/) * CR, pick(s, /set at ([\d.]+)%/), pick(s, /receives ([\d.]+)% fixed/)];
      const forward = f.map((x, i) => (i === 0 ? next / 100 : f[i - 1]! / x - 1));
      const value = P * f.reduce((t, x, i) => t + x * (forward[i]! - c / 100), 0);
      expect(Math.abs(Math.abs(value) - v.value!)).toBeLessThanOrEqual(1.01);
      const fair = f.reduce((t, x, i) => t + x * (i === 0 ? 1 / x - 1 : forward[i]!), 0) / f.reduce((t, x) => t + x, 0);
      expect(Math.abs(fair * 10_000 - v.fair!)).toBeLessThanOrEqual(0.5);
      const signed = Math.sign(value);
      const lock = f.reduce((t, x) => t + (x * P * (q - c)) / 100, 0);
      expect(Math.sign(lock)).toBe(signed);
      const quote = signed * pick(s, /of ₹ ([\d,]+\d)\. Or/);
      expect(Math.abs(Math.abs(lock - quote) - v.gap!)).toBeLessThanOrEqual(0.5);
      const said = /should (end the swap|make the second swap)/.exec(s.answer[3]!.text)![1]!;
      expect(said).toBe(quote > lock ? 'end the swap' : 'make the second swap');
      // Neither way gives more than the swap is worth, give or take the rounded first rate.
      expect(Math.max(quote, lock) - value).toBeLessThan(P * 0.001);
      ways.set(said, (ways.get(said) ?? 0) + 1);
      signs.add(signed > 0);
    });
    expect(signs.size).toBe(2);
    expect(Math.min(...ways.values())).toBeGreaterThan(30);
  });

  it('protection: ten thousand years played through, and each way is best at times', () => {
    const best = new Map<string, number>();
    let shut = 0;
    sweep(unit(3), (s) => {
      const v = values(s);
      const [N, c, sp, g, rec, p, limit] = [pick(s, /value of ₹ (\d+) crore/) * CR, pick(s, /They pay ([\d.]+)%/), pick(s, /at (\d+) basis/) / 100, pick(s, /value, pay ([\d.]+)%/), pick(s, /recovery of (\d+)%/), pick(s, /chance at ([\d.]+)%/), pick(s, /at most ₹ ([\d.]+) crore/) * CR];
      const bad = Math.round(p * 100);
      const mean = (good: number, worst: number) => (good * (10_000 - bad) + worst * bad) / 10_000;
      const loss = N * (1 - rec / 100);
      expect(loss).toBeCloseTo(v.paid!, 4);
      expect(mean((N * c) / 100, -loss)).toBeCloseTo(v.bare!, 3);
      expect(mean((N * (c - sp)) / 100, -loss + loss - (N * sp) / 100)).toBeCloseTo(v.cover!, 3);
      expect(Math.abs((v.behind! / 10_000) * loss - (N * sp) / 100)).toBeLessThan(N * 0.0001);
      // At the chance behind the spread, protection costs just what it brings.
      expect(v.cover! > v.bare!).toBe(p * 100 > v.behind!);
      const ways: [string, number, boolean][] = [['keep the bonds without', v.bare!, loss <= limit], ['keep the bonds and buy', v.cover!, true], ['sell the bonds', (N * g) / 100, true]];
      const top = ways.filter((w) => w[2]).sort((x, y) => y[1] - x[1])[0]![0];
      expect(s.answer[4]!.text).toContain(`should ${top}`);
      if (loss > limit) shut += 1;
      best.set(top, (best.get(top) ?? 0) + 1);
    });
    expect(best.size).toBe(3);
    expect(Math.min(...best.values())).toBeGreaterThan(10);
    expect(shut).toBeGreaterThan(40);
    expect(shut).toBeLessThan(180);
  });

  it('one sum of money takes a singular verb, and no scene is tied to one trade', () => {
    for (const u of units) sweep(u, (s) => {
      const text = JSON.stringify(s);
      expect(text).not.toMatch(/₹ [\d.,]+( crore| lakh)? (are|were|have) /);
      expect(text).not.toMatch(/\b(fares|harvest|sold a plant)\b/);
    }, 60);
  });

  it('protection: the limit is on face value, so a lost coupon cannot turn the advice', () => {
    sweep(unit(3), (s) => {
      expect(s.prompt.text).toMatch(/crore of face value in a year through the default/);
      expect(s.prompt.text).toContain('Lost interest and premiums do not count.');
    }, 20);
  });
});
