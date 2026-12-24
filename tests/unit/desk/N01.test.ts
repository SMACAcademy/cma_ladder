import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N01';
import type { DeskSheet } from '@/desk/types';
import { bestOf, printedOnes, uses, type Row } from '../content/N01.kit';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N01.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace('−', '-').replace(/[₹%,*\s]/g, ''));
const cells = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const row = (takes: number[], sense: Row['sense'], rhs: number): Row => ({ takes, sense, rhs });

describe('N01 written units, worked again from the printed figures', () => {
  it('no table is wider than seven columns, and signs do not meet', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const t of [all(s), ...tables(s).flatMap((x) => x.rows.flat())]) expect(t, u.id).not.toMatch(/[−×+÷] −\d/);
    }, 60);
  });

  it('blend: the mix by hand from the ash figures, against all corners; both kinds of advice come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [[hp, ap, cp], [hq, aq, cq]] = cells(s) as [number[], number[]];
      const c = values(s);
      const [N, h, w, w2, Y] = [/at least ([\d,]+) t/, /heat of at least (\d+)/, /most (\d+)% ash/, /ash were (\d+)%/, /most ([\d,]+) t/].map((re) => read(s, re)) as [number, number, number, number, number];
      const best = (k: number) => bestOf([row([1, 1], '>=', N), row([hp! - h, hq! - h], '>=', 0), row([ap! - k, aq! - k], '<=', 0), row([0, 1], '<=', Y)], [cp!, cq!], 'min');
      expect(best(w).at).toHaveLength(1);
      expect(c.cost).toBeCloseTo(best(w).value, 3);
      expect(c.strict).toBeCloseTo(best(w2).value, 3);
      expect(c.y).toBeCloseTo((N * (ap! - w)) / (ap! - aq!), 6);
      expect(c.x! + c.y!).toBe(N);
      const offer = read(s, /pay ₹ ([\d,]+)/);
      const accept = all(s).includes('**Advice:** accept');
      expect(accept).toBe(offer > c.per!);
      seen.add(accept);
    });
    expect(seen.size).toBe(2);
  });

  it('freight: a programme with six loads gives the same plan', () => sweep(unit(2), (s) => {
    const [p, q, need] = cells(s) as [number[], number[], number[]];
    const c = values(s);
    const base = [
      row([1, 1, 1, 0, 0, 0], '=', p[3]!), row([1, 0, 0, 1, 0, 0], '=', need[0]!), row([0, 1, 0, 0, 1, 0], '=', need[1]!), row([0, 0, 1, 0, 0, 1], '=', need[2]!),
    ];
    const worth = [...p.slice(0, 3), ...q.slice(0, 3)];
    const one = bestOf(base, worth, 'min');
    expect(one.at).toHaveLength(1);
    expect(one.at[0]!.slice(0, 2).map(Math.round)).toEqual([c.x, c.y]);
    expect(c.freight).toBeCloseTo(one.value, 4);
    const two = bestOf([...base, row([0, 1, 0, 0, 0, 0], '<=', read(s, /at most (\d+) loads/))], worth, 'min');
    expect(c.rise).toBeCloseTo(two.value - one.value, 4);
    // The table of loads in the answer adds up to the stocks and the needs.
    const loads = s.answer[2]!.tables![1]!.rows.map((r) => r.slice(1).map(num));
    expect(loads.map((r) => r[0]! + r[1]! + r[2]!)).toEqual([p[3], q[3]]);
    expect([0, 1, 2].map((j) => loads[0]![j]! + loads[1]![j]!)).toEqual(need.slice(0, 3));
  }, 80));

  it('cash: a model with the cash carried over as a variable of its own agrees', () => sweep(unit(3), (s) => {
    const [q1, q2, h, z] = cells(s) as [number[], number[], number[], number[]];
    const c = values(s);
    const worth = [z[0]!, z[1]!, 0];
    const limits = (carry: number) => [row([q1[0]!, q1[1]!, 1], '=', q1[2]!), row([q2[0]!, q2[1]!, -carry], '<=', q2[2]!), row([h[0]!, h[1]!, 0], '<=', h[2]!)];
    const best = bestOf(limits(1), worth, 'max');
    expect(best.at).toHaveLength(1);
    expect(best.at[0]!.map((v) => Math.round(v))).toEqual([c.x, c.y, c.left]);
    expect(c.best).toBeCloseTo(best.value, 4);
    expect(c.fall).toBeCloseTo(best.value - bestOf(limits(0), worth, 'max').value, 4);
    expect(c.left).toBeGreaterThan(0);
  }));

  it('ties: two best corners, and the advice names the one with the lower figure', () => sweep(unit(4), (s) => {
    const [one, two, z] = cells(s) as [number[], number[], number[]];
    const c = values(s);
    const best = bestOf([row(one.slice(0, 2), '<=', one[2]!), row(two.slice(0, 2), '<=', two[2]!), row([0, 1], '>=', read(s, /at least (\d+)/))], z.slice(0, 2), 'max');
    expect(best.at).toHaveLength(2);
    expect(c.best).toBeCloseTo(best.value, 6);
    const m = /neighbourhood (\d+) .*, and each .*? (\d+)\. This/.exec(s.prompt.text)!;
    const e = [num(m[1]!), num(m[2]!)];
    const at = best.at.map((p) => ({ p: p.map(Math.round), w: uses(e, p) })).sort((p, q) => p.w - q.w);
    expect([c.least!, c.least! + c.saved!].map((v, i) => Math.abs(v - at[i]!.w) < 1e-6)).toEqual([true, true]);
    expect([c.x, c.y]).toEqual(at[0]!.p);
    const advice = /make ([\d,]+) .+? and ([\d,]+) /.exec(all(s).split('**Advice:**')[1]!)!;
    expect([num(advice[1]!), num(advice[2]!)]).toEqual(at[0]!.p);
  }));

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' ')[0]!));
    expect(firms.size).toBe(4);
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const u of units) sweep(u, (s, seed) => expect(printedOnes(s), `${u.id} ${seed}`).toEqual([]));
  });
});
