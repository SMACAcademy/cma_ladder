import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N04';
import type { DeskSheet } from '@/desk/types';
import { flow } from '../engine/operations/transport.flow';
import { add, ask, cellAt, change, cheap, corner, cost, demand, empties, loads, lowest, penal, price, startOf, supply } from '../content/N04.kit';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const n = (c: string) => Number(c.replace(/,/g, ''));
/** Plans printed as load × freight must keep every total; their worth is returned. */
export const planTables = (s: DeskSheet) => s.answer.flatMap((a) => a.tables ?? []).filter((t) => /\(load × ₹\)/.test(t.caption ?? '')).map((t) => {
  const body = t.rows.slice(0, -1).map((r) => r.slice(1, -1).map((c) => (c === '—' ? [0, 0] : c.split(' × ').map(n))));
  expect(body.map((r) => add(r.map((c) => c[0]!)))).toEqual(t.rows.slice(0, -1).map((r) => n(r.at(-1)!)));
  expect(body[0]!.map((_, j) => add(body.map((r) => r[j]![0]!)))).toEqual(t.rows.at(-1)!.slice(1, -1).map(n));
  return add(body.flat().map(([x, k]) => x! * k!));
});

describe('N04 written units, by a second method', () => {
  it('no table is wider than seven columns', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    }, 40);
  });

  it('starts: three plans, the best one and the year', () => sweep(unit(1), (s) => {
    const c = values(s);
    const z = lowest(s);
    expect([c.n, c.l, c.v, c.z]).toEqual([...[corner, cheap, penal].map((r) => startOf(s, r).cost), z]);
    expect(planTables(s)).toEqual([c.n, c.l, c.v, c.z]);
    expect(c.net).toBe((c.l! - z - n(ask(s, /worth ₹ ([\d,]+) a week/)[0]!)) * n(ask(s, /the (\d+) weeks/)[0]!));
    for (const x of [c.n!, c.l!, c.v!]) expect(all(s)).toMatch(new RegExp(`or ${toDecimals(Math.round(((x - z) / z) * 1000 + 1e-9) / 10, 1).replace('.', '\\.')}%`));
  }, 60));

  it('two loads fall together: four routes carry goods, and either nil load proves the plan', () => sweep(unit(2), (s) => {
    const [k, x, c] = [cost(s), loads(s), values(s)];
    const worst = empties(x).map((e) => change(k, x, e)).sort((a, b) => a.per - b.per)[0]!;
    expect([c.per, c.moved]).toEqual([-worst.per, worst.most]);
    const down = worst.path.filter((_, i) => i % 2 === 1).filter(([i, j]) => x[i]![j] === worst.most);
    expect(down).toHaveLength(2);
    expect(c.z).toBe(lowest(s));
    expect(planTables(s)).toEqual([c.z0, c.z]);
    const keep = cellAt(/Here it is \*\*(\S+)\*\*/.exec(all(s))![1]!);
    const [a, b] = down.map(([i, j]) => k[i]![j]!);
    expect(k[keep[0]]![keep[1]]).toBe(Math.min(a!, b!));
    for (const nil of down) {
      const y = x.map((r) => [...r]);
      worst.path.forEach(([i, j], q) => { y[i]![j] = (y[i]![j] ?? 0) + (q % 2 === 0 ? worst.most : -worst.most); });
      const plan = y.map((r, i) => r.map((v, j) => (v === 0 && !(i === nil[0] && j === nil[1]) ? null : v)));
      for (const e of empties(plan)) expect(change(k, plan, e).per).toBeGreaterThan(0);
    }
  }, 80));

  it('offers: each letter alone, solved afresh, and the winning one comes first or second', () => { const place = new Set<number>(); sweep(unit(3), (s) => {
    const c = values(s);
    const letters = [...s.prompt.text.matchAll(/On route (\S+),[^\n]+/g)].map((m) => ({ cell: cellAt(m[1]!), text: m[0] }));
    const at = (i: number, k: (old: number) => number) => { const [a, b] = letters[i]!.cell; return flow(cost(s).map((r, y) => r.map((v, x) => (y === a && x === b ? k(v) : v))), supply(s), demand(s)).cost; };
    const last = (i: number) => n(/₹ (\d+)\.$/.exec(letters[i]!.text)![1]!);
    expect(price(cost(s), loads(s))).toBe(c.now);
    expect(lowest(s)).toBe(c.now);
    const win = letters.findIndex((l) => l.text.startsWith(`On route ${/route (\S+) is worth/.exec(s.checkpoints[1]!.label)![1]},`));
    place.add(win);
    expect(at(win, () => last(win))).toBe(c.after);
    expect(at(1 - win, () => last(1 - win))).toBe(c.now);
    expect(at(2, (k) => k + last(2)) - c.now!).toBe(c.rise);
    // At the limit the route is as good as the plan, and one rupee below it is better.
    expect([at(win, () => c.limit!), at(win, () => c.limit! - 1) < c.now!]).toEqual([c.now, true]);
    expect(planTables(s)).toEqual([c.now, c.after]);
    // The rise after which the route would be given up, from the reply to the third carrier.
    const room = n(/only after a rise of more than ₹ ([\d,]+)\./.exec(all(s))![1]!);
    const [i, j] = letters[2]!.cell;
    const load = loads(s)[i]![j]!;
    expect([at(2, (k) => k + room), at(2, (k) => k + room + 1) < c.now! + load * (room + 1)]).toEqual([c.now! + load * room, true]);
  }, 80); expect([...place].sort()).toEqual([0, 1]); });

  it('an extra order: both sources solved afresh, and the direct rates point to the wrong one', () => { const advice = new Set<boolean>(); sweep(unit(4), (s) => {
    const c = values(s);
    const [place, more, pays] = ask(s, / ([PQR]) asks for (\d+) .+? pays ₹ ([\d,]+)/);
    const [r1, m1, r2, m2] = ask(s, / ([ABC]) could make them at ₹ (\d+) each, \S+ ([ABC]) at ₹ (\d+) each/);
    const j = 'PQR'.indexOf(place!);
    const costs = [[r1!, m1!], [r2!, m2!]].map(([r, m]) => {
      const i = 'ABC'.indexOf(r!);
      const z = flow(cost(s), supply(s).map((v, k) => (k === i ? v + n(more!) : v)), demand(s).map((v, k) => (k === j ? v + n(more!) : v))).cost;
      return { real: n(m!) + (z - lowest(s)) / n(more!), direct: n(m!) + cost(s)[i]![j]! };
    });
    expect(costs.map((x) => x.real)).toEqual([c.t1, c.t2]);
    expect(costs[0]!.real < costs[1]!.real).toBe(costs[0]!.direct > costs[1]!.direct);
    const gain = (n(pays!) - Math.min(c.t1!, c.t2!)) * n(more!);
    expect(c.profit).toBe(Math.abs(gain));
    expect(all(s)).toContain(`the right place for the order is **${c.t1! < c.t2! ? r1 : r2}**`);
    expect(all(s)).toContain(gain > 0 ? 'so the firm should accept' : 'It should not accept at this price');
    advice.add(gain > 0);
    expect(planTables(s)).toEqual([c.z]);
  }, 80); expect(advice.size).toBe(2); });
});
