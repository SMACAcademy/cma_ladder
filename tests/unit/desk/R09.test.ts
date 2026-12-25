import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R09';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R09.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const CR = 1e7;
/** A debt or deposit after some months of simple interest. */
const grow = (x: number, rate: number, m: number) => x * (1 + (rate * m) / 1200);

describe('worked by hand from the printed figures', () => {
  it('a later loan: the loan with its settlement comes to the planned cost, and both tools win at times', () => {
    const [ways, payers] = [new Map<string, number>(), new Set<string>()];
    sweep(unit(1), (s) => {
      const v = values(s);
      const [, a, b] = /a (\d+) × (\d+) forward/.exec(s.prompt.text)!.map(Number) as [number, number, number];
      const [N, m, sh, lo, q, ref] = [pick(s, /borrow ₹ (\d+) crore/) * CR, pick(s, /rate \+ ([\d.]+)%/), pick(s, /costs ([\d.]+)% a year for/), pick(s, /and ([\d.]+)% a year for/), pick(s, /agreement at ([\d.]+)%/), pick(s, /rate is ([\d.]+)%\. Find/)];
      const len = b - a;
      // Two steps at the fair rate reach the one long step.
      expect(Math.abs(grow(grow(1, sh, a), v.fair! / 100, len) - grow(1, lo, b))).toBeLessThan(0.00006);
      expect(q * 100).toBeGreaterThan(v.fair!);
      // Settlement placed at the reference rate, against the interest of the loan.
      const sign = ref > q ? 1 : -1;
      const cost = grow(N, ref + m, len) - N - (grow(sign * v.settle!, ref, len) - 0);
      expect(Math.abs(cost - v.fixed!)).toBeLessThan(1);
      const [p0, p1] = [pick(s, /rate stand at (\d+\.\d+)/), pick(s, /these stand at (\d+\.\d+)/)];
      const n = Number(/\*\*([\d,]+) contracts\*\*/.exec(s.answer[3]!.text)![1]!.replace(/,/g, ''));
      expect(n * 3 * CR).toBe(N * len);
      const gain = n * Math.round((p0 - p1) * 100) * 250;
      expect(Math.abs(gain)).toBe(v.gain);
      expect(grow(N, ref + m, len) - N - gain).toBeCloseTo(v.hedged!, 3);
      const worst = grow(N, 100 - p0 + pick(s, /up to ([\d.]+)% above/) + m, len) - N + pick(s, /costs up to ₹ ([\d,]+\d)/);
      expect(Math.abs(worst - v.fixed!)).toBeCloseTo(v.gap!, 3);
      const said = /should (buy the forward rate agreement|sell the futures)/.exec(s.answer[5]!.text)![1]!;
      expect(said).toBe(worst > v.fixed! ? 'buy the forward rate agreement' : 'sell the futures');
      ways.set(said, (ways.get(said) ?? 0) + 1);
      payers.add(/Bank pays\*\*/.test(s.answer[2]!.text) ? 'bank' : 'firm');
      expect(/Bank pays\*\*/.test(s.answer[2]!.text)).toBe(ref > q);
    });
    expect(payers.size).toBe(2);
    expect(Math.min(...ways.values())).toBeGreaterThan(40);
  });

  it('two quotes: inside the band no plan pays, outside just one does', () => {
    const [sides, ends] = [new Set<string>(), new Map<string, number>()];
    sweep(unit(2), (s) => {
      const v = values(s);
      const [r1, r2] = s.prompt.tables![0]!.rows;
      const [a, bs, ls] = r1!.map((x) => parseFloat(x)) as [number, number, number];
      const [b, bl, ll] = r2!.map((x) => parseFloat(x)) as [number, number, number];
      expect(bs).toBeGreaterThan(ls);
      expect(bl).toBeGreaterThan(ll);
      const N = pick(s, /deal for ₹ (\d+) crore/) * CR;
      const buy = (q: number) => grow(N, ll, b) - grow(grow(N, bs, a), q, b - a);
      const sell = (q: number) => grow(grow(N, ls, a), q, b - a) - grow(N, bl, b);
      expect(Math.abs(buy(v.low! / 100))).toBeLessThan(N * 0.00006);
      expect(Math.abs(sell(v.high! / 100))).toBeLessThan(N * 0.00006);
      const qs = [pick(s, /agreements at ([\d.]+)%/), pick(s, /in them at ([\d.]+)%/)];
      const plans = qs.flatMap((q) => [['bought', buy(q), grow(N, bs, a)], ['sold', sell(q), grow(N, ls, a)]] as [string, number, number][]).filter((p) => p[1] > 0);
      expect(plans).toHaveLength(1);
      const [side, gain, mid] = plans[0]!;
      expect(s.answer[1]!.text).toContain(`**${side}**`);
      expect(Math.abs(gain - v.profit!)).toBeLessThanOrEqual(1.01);
      expect(Math.abs(mid - v.mid!)).toBeLessThanOrEqual(0.5);
      const left = v.profit! - pick(s, /are ₹ ([\d,]+\d) in all/);
      expect(Math.abs(left)).toBe(v.left);
      expect(s.answer[3]!.text).toContain(left > 0 ? 'should go ahead' : 'should stay out');
      sides.add(side);
      ends.set(String(left > 0), (ends.get(String(left > 0)) ?? 0) + 1);
    });
    expect(sides.size).toBe(2);
    expect(Math.min(...ends.values())).toBeGreaterThan(40);
  });

  it('bonds: the factor by adding up payments, and the advice goes both ways', () => {
    const [ways, bonds] = [new Map<string, number>(), new Set<string>()];
    sweep(unit(3), (s) => {
      const v = values(s);
      const rows = s.prompt.tables![0]!.rows;
      const h = 2 * pick(s, /exactly (\d+) years/);
      const F = pick(s, /bonds stand at (\d+\.\d+)/);
      const factor = (c: number) => { let t = 1 / 1.035 ** h; for (let k = 1; k <= h; k++) t += c / 200 / 1.035 ** k; return t; };
      const list = rows.map((r) => ({ name: r[0]!, price: read(r[2]!), cf: r[3] === 'see (a)' ? v.factor! / 10_000 : Number(r[3]), c: read(r[1]!), asked: r[3] === 'see (a)' }));
      const asked = list.find((x) => x.asked)!;
      expect(Math.abs(factor(asked.c) - asked.cf)).toBeLessThan(0.00016);
      const best = [...list].sort((x, y) => x.price - F * x.cf - (y.price - F * y.cf))[0]!;
      expect(s.answer[2]!.text).toContain(`**${best.name}**`);
      expect(Math.round((best.price - F * best.cf) * 100)).toBe(v.low);
      const N = pick(s, /value of ₹ (\d+) crore/) * CR;
      expect(Math.abs((v.n! * 20e5) / N - best.cf)).toBeLessThan(20e5 / N);
      const [F1, P1] = [pick(s, /futures stand at (\d+\.\d+),/), pick(s, /costs (\d+\.\d+)\. Find/)];
      expect(Math.abs(Math.abs((N / 100) * (P1 - best.price) + v.n! * 20_000 * (F - F1)) - v.net!)).toBeLessThanOrEqual(1);
      // The hedge takes away most of the move.
      expect(v.net!).toBeLessThan(Math.abs((N / 100) * (P1 - best.price)) * 0.35);
      const sale = 2 * (N / 100) * best.price * (pick(s, /deal costs ([\d.]+)%/) / 100) + (N * pick(s, /earn ([\d.]+)% a year/)) / 400;
      const worst = v.n! * pick(s, /costs ₹ ([\d,]+) for a contract/) + (N / 100) * pick(s, /up to ₹ (\d\.\d+)/);
      expect(Math.abs(sale - v.sale!)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(Math.abs(sale - worst) - v.gap!)).toBeLessThanOrEqual(1);
      const said = /should (keep the bonds|sell the bonds)/.exec(s.answer[6]!.text)![1]!;
      expect(said).toBe(worst < sale ? 'keep the bonds' : 'sell the bonds');
      ways.set(said, (ways.get(said) ?? 0) + 1);
      bonds.add(best.name);
    });
    expect(bonds.size).toBe(3);
    expect(Math.min(...ways.values())).toBeGreaterThan(40);
  });

  it('one sum of money takes a singular verb, and no scene is tied to one trade', () => {
    for (const u of units) sweep(u, (s) => {
      const text = JSON.stringify(s);
      expect(text).not.toMatch(/₹ [\d.,]+( crore| lakh)? (are|were|have) /);
      expect(text).not.toMatch(/\b(fares|harvest|sold a plant)\b/);
    }, 60);
  });

  it('bonds: the words on what is left fit the sign of the net result', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const text = s.answer.map((a) => a.text).join('\n');
      const fell = !text.includes('Yields have fallen');
      const gain = text.includes('a net gain');
      expect(text).toContain(fell ? (gain ? 'made good the whole loss' : 'made good nearly all of the loss') : gain ? 'taken back nearly all of the gain' : 'taken back the whole gain');
      seen.add(`${fell} ${gain}`);
    });
    expect(seen.size).toBe(4);
  });
});
