import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V33';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V33.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string | undefined) => Number((x ?? '').replace('−', '-').replace(/[₹,*%\s]/g, ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('best portfolio: no mix on a grid of 5% pays more for its risk', () => {
    sweep(unit(1), (s, seed) => {
      if (seed > 60) return;
      const c = values(s);
      const xs = rows(s);
      const [v, f, sm] = [pick(s, /invest ₹ ([\d,]+)\./), pick(s, /risk-free rate is (\d+)%/), pick(s, /index is (\d+)%/)];
      const risk = (w: number[]) => Math.sqrt(sum(w.map((x, i) => x * xs[i]![1]!)) ** 2 * sm ** 2 + sum(w.map((x, i) => x * x * xs[i]![2]!)));
      const pay = (w: number[]) => sum(w.map((x, i) => x * (xs[i]![0]! - f))) / risk(w);
      const paid = s.answer[2]!.tables![0]!.rows.slice(0, 3);
      const w = s.prompt.tables![0]!.rows.map((r) => read(paid.find((p) => p[0] === r[0])?.[3] ?? '0') / v);
      expect(sum(w)).toBeCloseTo(1, 9);
      for (let i = 0; i <= 20; i++) for (let j = 0; i + j <= 20; j++) for (let k = 0; i + j + k <= 20; k++) expect(pay([i, j, k, 20 - i - j - k].map((x) => x / 20))).toBeLessThanOrEqual(pay(w) + 1e-9);
      expect(Math.abs(risk(w) ** 2 - c.variance!)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(((f + pay(w) * risk([0.25, 0.25, 0.25, 0.25])) * v) / 100 - c.same!)).toBeLessThan(1);
      expect(c.same!).toBeGreaterThan(c.equal!);
      // The printed rate is not rounded: rate × money gives the printed gain.
      const shown = Number(/quarter in each\*\*\nExpected return: ([\d.]+)%/.exec(s.answer.map((x) => x.text).join('\n'))![1]);
      expect((shown * v) / 100).toBeCloseTo(c.equal!, 4);
      expect(s.answer[4]!.text.includes('a loan is needed')).toBe(risk([0.25, 0.25, 0.25, 0.25]) > risk(w));
    });
  }, 30_000);

  it('fund: the corrected risk is higher, and the rule is kept in some cases and broken in others', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const limit = pick(s, /deviation of ([\d.]+)% at the most/);
      expect(c.truth!).toBeGreaterThan(c.total!);
      // The model alone keeps the rule in every case.
      expect(Math.sqrt(c.total!)).toBeLessThan(limit + 0.05);
      const broken = Math.sqrt(c.truth!) > limit;
      expect(s.answer[4]!.text.includes('**does not**')).toBe(broken);
      // The measured link is possible: its correlation is below 1.
      const xs = rows(s);
      expect(pick(s, /covariance of (\d+) between/)).toBeLessThan(xs[1]![2]! * xs[2]![2]!);
      seen.add(broken);
    });
    expect(seen.size).toBe(2);
  });

  it('arbitrage: the result in any year is the same, and both decisions occur', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [x, y, z] = rows(s) as [number[], number[], number[]];
      const [f, v] = [pick(s, /risk-free rate is (\d+)%/), pick(s, /with ₹ ([\d,]+) of Fund Z/)];
      const side = s.answer[1]!.text.includes('too low') ? 1 : -1;
      for (const [d1, d2] of [[0, 0], [2, -1], [-3, 4]] as const) {
        const now = (r: number[]) => r[0]! + r[1]! * d1 + r[2]! * d2;
        expect((side * (v * now(z) - c.x! * now(x) - c.y! * now(y) + c.rest! * f)) / 100).toBeCloseTo(c.gain!, 4);
      }
      expect(v + c.rest!).toBe(c.x! + c.y!);
      seen.add(`${side}${s.answer.at(-1)!.text.includes('**Make the trade.**')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('two models: prices found by hand, agreement and disagreement, and both kinds of advice', () => {
    const seen = new Set<string>();
    sweep(unit(5), (s, seed) => {
      const c = values(s);
      const [f, p, b, price] = [pick(s, /risk-free rate at (\d+)%/), pick(s, /premium at (\d+) points/), pick(s, /with the market is (\d\.\d)\./), pick(s, /stand at ₹ ([\d,]+) today/)];
      const four = rows(s).map(([q, x]) => q! * x!);
      expect(four.filter((x) => x < 0), `seed ${seed}`).toHaveLength(1);
      expect(f + sum(four)).toBeCloseTo(c.apt! / 1000, 6);
      expect(f + b * p).toBeCloseTo(c.capm! / 1000, 6);
      const states = s.prompt.tables![1]!.rows.map((r) => [read(r[1]), read(r[2])] as const);
      expect(sum(states.map(([q, v]) => q * v))).toBeCloseTo(c.later!, 6);
      // At the fair price, the share returns just what the four factors call for.
      expect(Math.abs(c.fair! * (1 + c.apt! / 1e5) - c.later!)).toBeLessThan(0.65);
      const [one, all] = [c.gain! > c.capm!, c.gain! > c.apt!];
      expect(all).toBe(c.fair! > price);
      expect(s.answer.at(-1)!.text.includes('should buy more shares')).toBe(all);
      expect(s.answer.at(-1)!.text.includes('The two models disagree')).toBe(one !== all);
      expect(Math.abs(c.gain! - c.apt!)).toBeGreaterThanOrEqual(1499);
      seen.add(`${one}${all}`);
    });
    expect(seen.size).toBe(4);
  });

  it('case: three kinds of second part', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(s.answer[1]!.text.split('\n')[0]!));
    expect(seen.size).toBe(3);
  });
});
