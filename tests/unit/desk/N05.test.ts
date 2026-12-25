import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N05';
import type { DeskSheet } from '@/desk/types';
import { flow } from '../engine/operations/transport.flow';
import { add, ask, cellAt, change, cost, empties, loads, lowest, price } from '../content/N04.kit';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const n = (c: string | undefined) => (c === undefined || c === '—' ? 0 : Number(c.replace(/,/g, '')));
const grid = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(n));
/** Plans printed as load × figure must keep every total; what each is worth at its printed figures. */
const planTables = (s: DeskSheet) => s.answer.flatMap((a) => a.tables ?? []).filter((t) => /\(load × /.test(t.caption ?? '')).map((t) => {
  const body = t.rows.slice(0, -1).map((r) => r.slice(1, -1).map((c) => (c === '—' ? [0, 0] : c.split(' × ').map(n))));
  expect(body.map((r) => add(r.map((c) => c[0]!)))).toEqual(t.rows.slice(0, -1).map((r) => n(r.at(-1)!)));
  expect(body[0]!.map((_, j) => add(body.map((r) => r[j]![0]!)))).toEqual(t.rows.at(-1)!.slice(1, -1).map(n));
  return add(body.flat().map(([x, k]) => x! * k!));
});

describe('N05 written units, by a second method', () => {
  it('no table is wider than seven columns', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    }, 40);
  });

  it('overtime: a flow without any dummy finds the same cost, and the offer the same worth', () => { const advice = new Set<boolean>(); sweep(unit(1), (s) => {
    const c = values(s);
    const g = grid(s);
    const more = ask(s, /adds ₹ (\d+) to the cost .+? at A and ₹ (\d+) at B/).map(Number);
    const k = [0, 1].flatMap((i) => [0, more[i]!].map((m) => [0, 1, 2].map((j) => g[i]![j]! + g[i]![3]! + m)));
    const can = [0, 1].flatMap((i) => [g[i]![4]!, g[i]![5]!]);
    const want = g[2]!.slice(0, 3);
    const best = flow(k, can, want);
    expect([best.sent, best.cost]).toEqual([add(want), c.z]);
    expect(planTables(s)).toEqual([c.first, c.z]);
    expect(c.first! - c.z!).toBeGreaterThan(0);
    expect(c.over).toBe(add(want) - g[0]![4]! - g[1]![4]!);
    const [units0, pays] = ask(s, /offers up to (\d+) .+? at ₹ (\d+) each/).map(Number);
    const good = pays! < c.top!;
    advice.add(good);
    expect(c.z! - flow([...k, [pays!, pays!, pays!]], [...can, units0!], want).cost).toBe(good ? c.save : 0);
    expect(c.save).toBe(units0! * Math.abs(c.top! - pays!));
    expect(all(s)).toContain(good ? '**Recommendation:** accept all' : '**Recommendation:** do not accept');
    // Part (c) asks why the cheaper overtime is not used first: it must be cheaper, and some of it must be left.
    const cheap = more[0]! < more[1]! ? 0 : 1;
    expect(more[0]).not.toBe(more[1]);
    const used0 = Number(new RegExp(cheap === 0 ? 'A works (\\d+)' : 'and B (\\d+) of them').exec(all(s))![1]);
    expect(g[cheap]![5]! - used0).toBe(Number(/and (\d+) units of it stay unused/.exec(all(s))![1]));
    expect(used0).toBeLessThan(g[cheap]![5]!);
    // At its full worth the offer saves nothing, and one rupee below it saves something.
    const at = (p: number) => c.z! - flow([...k, [p, p, p]], [...can, units0!], want).cost;
    expect([at(c.top!), at(c.top! - 1) > 0]).toEqual([0, true]);
  }, 80); expect(advice.size).toBe(2); });

  it('promise: the profit with and without it, from flows over the real routes', () => sweep(unit(2), (s) => {
    const c = values(s);
    const g = grid(s);
    const [bi, bj] = cellAt(ask(s, /Goods from ([ABC]) may not go to/)[0]! + '–' + ask(s, /may not go to ([PQR])/)[0]!);
    const must = 'PQR'.indexOf(ask(s, /Customer ([PQR]) has a contract/)[0]!);
    const have = [0, 1, 2].map((i) => g[i]![4]!);
    const want = g[4]!.slice(0, 3);
    const gain = [0, 1, 2].map((i) => [0, 1, 2].map((j) => g[3]![j]! - g[i]![3]! - g[i]![j]!));
    // All goods are sent. A large bonus on the promised customer makes the flow serve it in full.
    const best = (bonus: number) => {
      const f = flow(gain.map((r, i) => r.map((x, j) => (i === bi && j === bj ? 8_999 : 500 - x + (j === must ? 0 : bonus)))), have, want);
      expect(f.sent).toBe(add(have));
      return { profit: add(f.loads.flatMap((r, i) => r.map((x, j) => (x ?? 0) * gain[i]![j]!))), got: add(f.loads.map((r) => r[must] ?? 0)) };
    };
    const [free, held] = [best(0), best(3_000)];
    expect(held.got).toBe(want[must]);
    expect(free.got).toBeLessThan(want[must]!);
    expect([held.profit, free.profit - held.profit]).toEqual([c.profit, c.cost]);
    const extra = n(ask(s, /offers ₹ (\d+) more/)[0]);
    expect(c.more).toBe(extra * want[must]!);
    expect(all(s)).toContain(c.more! > c.cost! ? '**Advice:** renew the promise' : '**Advice:** do not renew the promise');
    planTables(s);
  }, 80));

  it('choice: all three plans have the lowest cost, and the advice follows the figures', () => {
    const advice = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const x = loads(s);
      expect(price(cost(s), x)).toBe(c.z);
      expect(lowest(s)).toBe(c.z);
      expect(planTables(s)).toEqual([c.z, c.z, c.z]);
      const cell = cellAt(ask(s, /carrier on route (\S+) has room/)[0]!);
      const loop = change(cost(s), x, cell);
      expect([loop.per, loop.most]).toEqual([0, c.moved]);
      expect(empties(x).filter((e) => change(cost(s), x, e).per === 0)).toHaveLength(1);
      const [i, j] = cellAt(ask(s, /\(d\) Route (\S+) crosses/)[0]!);
      const room = n(ask(s, /room for only (\d+)/)[0]);
      expect(c.hill).toBe(x[i]![j]! - room);
      const [pct, more] = ask(s, /In (\d+)% of the weeks .+? costs ₹ (\d+) more/).map(Number);
      expect(c.saved).toBeCloseTo((pct! / 100) * room * more!, 6);
      const go = c.saved! > n(ask(s, /charges ₹ (\d+) for each week/)[0]);
      advice.add(go);
      expect(all(s)).toContain(go ? '**Advice:** change to the plan' : '**Advice:** keep the present plan');
    }, 80);
    expect(advice.size).toBe(2);
  });

  it('months: the rule followed by hand, and the best plan by a flow', () => sweep(unit(4), (s) => {
    const c = values(s);
    const g = grid(s);
    const hold = n(ask(s, /costs ₹ (\d+) for storage/)[0]);
    const src = g.flatMap((r, i) => [{ i, can: r[1]!, k: r[2]! }, { i, can: r[3]!, k: r[4]! }]).filter((x) => x.can > 0);
    const f = flow(src.map((x) => g.map((_, j) => (j < x.i ? 9_999 : x.k + hold * (j - x.i)))), src.map((x) => x.can), g.map((r) => r[0]!));
    expect(f.sent).toBe(add(g.map((r) => r[0]!)));
    expect(f.cost).toBe(c.z);
    // The rule: own month first, then the nearest month before, normal time ahead of overtime.
    const left = src.map((x) => x.can);
    const need = g.map((r) => r[0]!);
    let spent = 0;
    let stored = 0;
    for (const back of [0, 1, 2]) for (const j of [0, 1, 2]) src.forEach((x, y) => {
      if (x.i !== j - back) return;
      const v = Math.min(left[y]!, need[j]!);
      left[y]! -= v; need[j]! -= v; spent += v * (x.k + hold * back); stored += v * hold * back;
    });
    expect(add(need)).toBe(0);
    expect(spent).toBe(c.old);
    expect(planTables(s)).toEqual([c.old, c.z]);
    expect(c.save).toBe(c.old! - c.z!);
    expect(c.save! % c.per!).toBe(0);
    // Storage of both plans, as told to the foreman: the better plan pays more of it and less for making.
    const table = s.answer.flatMap((a) => a.tables ?? []).find((x) => x.caption?.startsWith('Best plan'))!;
    const wait = add(table.rows.slice(0, -1).flatMap((r) => r.slice(1, 4).map((v, j) => (v === '—' ? 0 : n(v.split(' × ')[0]) * Math.max(0, j - ['July', 'August', 'September'].indexOf(r[0]!.split(' ')[0]!))))));
    const [more, less, making, before] = /pays ₹ ([\d,]+) for storage, against ₹ ([\d,]+) under the rule\. But its making costs ₹ ([\d,]+), against ₹ ([\d,]+)\./.exec(all(s))!.slice(1).map(n);
    expect([less, before]).toEqual([stored, c.old! - stored]);
    expect([more, more! + making!]).toEqual([wait * hold, c.z]);
    expect(more!).toBeGreaterThan(less!);
  }, 80));
});
