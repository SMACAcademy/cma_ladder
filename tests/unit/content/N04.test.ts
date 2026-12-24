import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N04';
import { flow } from '../engine/operations/transport.flow';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, ask, cellAt, change, cheap, corner, corners, cost, demand, empties, loads, lowest, nameOf, penal, penalties, price, startOf, supply, withFixed } from './N04.kit';

const sign = (s: string) => Number(s.replace('−', '-'));
const say = (v: number) => (v < 0 ? `−${-v}` : String(v));
const first = (q: McqQuestion, i: number, rule: typeof penal) => { const f = startOf(q, rule); const [a, b] = f.order[i]!; return `${f.x[a]![b]} on route ${nameOf([a, b])}`; };
const each = (id: string, f: (q: McqQuestion, seed: number) => void, seeds = 200) => { for (let s = 1; s <= seeds; s++) f(build<McqQuestion>(templates, id, s), s); };

describe('N04 transportation, from the first plan to the best: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'N04.size-of-the-model': (q) => { const [m, k] = ask(q, /from (\d+) .+? to (\d+) /).map(Number); return `${Array.from({ length: m! }, () => k!).reduce((a, b) => a + b, 0)} variables and ${k! + m!} limits`; },
      'N04.freight-that-cannot-be-read': (q) => {
        const [i, j] = cellAt(ask(q, /freight on route (\S+) for/)[0]!);
        const x = startOf(q, corner).x;
        const k = cost(q).map((r) => r.map((v) => (Number.isNaN(v) ? 0 : v)));
        expect(Number.isNaN(cost(q)[i]![j]!)).toBe(true);
        return (n(ask(q, /costs ₹ ([\d,]+) in all/)[0]) - price(k, x)) / x[i]![j]!;
      },
      'N04.first-load-when-costs-tie': (q) => first(q, 0, cheap),
      'N04.first-load-when-penalties-tie': (q) => first(q, 0, penal),
      'N04.next-load-by-vogel': (q) => {
        const f = startOf(q, penal);
        const shown = loads(q).flatMap((r, i) => r.flatMap((v, j) => (v === null ? [] : [[i, j].join()])));
        expect(shown.sort()).toEqual(f.order.slice(0, 2).map((c) => c.join()).sort());
        return first(q, 2, penal);
      },
      'N04.price-of-stopping-early': (q) => startOf(q, cheap).cost - lowest(q),
      'N04.cheapest-first-plan': (q) => {
        const all = [['North-west corner rule', corner], ['Least cost method', cheap], ['Vogel’s method', penal]] as const;
        const priced = all.map(([name, rule]) => ({ name, z: startOf(q, rule).cost })).sort((a, b) => a.z - b.z);
        expect(priced[0]!.z).toBeLessThan(priced[1]!.z);
        return `${priced[0]!.name}, at ₹ ${priced[0]!.z.toLocaleString('en-IN')}`;
      },
      'N04.lowest-cost-after-two-rounds': (q) => lowest(q),
      'N04.cost-from-row-and-column-figures': (q) => add(q.prompt.tables![0]!.rows.map((r) => sign(r[1]!) * n(r[2]))),
      'N04.two-loads-fall-to-nil': (q) => {
        const x = loads(q, 0);
        const cell = cellAt(ask(q, /Route (\S+) is to be used/)[0]!);
        const path = corners(x, cell);
        const down = path.filter((_, i) => i % 2 === 1).map(([i, j]) => x[i]![j]!);
        const nil = down.filter((v) => v === Math.min(...down)).length;
        const real = x.flat().filter((v) => v !== null).length + 1 - nil;
        const lack = x.length + x[0]!.length - 1 - real;
        return `${real} routes carry goods, and ${lack === 0 ? 'no nil load is' : lack === 1 ? '1 nil load is' : `${lack} nil loads are`} needed`;
      },
      'N04.how-far-a-rate-can-rise': (q) => {
        const [k, x] = [cost(q), loads(q)];
        const [i, j] = cellAt(ask(q, /on route (\S+) wants/)[0]!);
        expect(price(k, x)).toBe(lowest(q));
        // Raise the rate rupee by rupee until some other plan is cheaper.
        for (let t = 1; ; t++) {
          k[i]![j]! += 1;
          if (flow(k, supply(q), demand(q)).cost < price(k, x)) return t - 1;
        }
      },
      'N04.cost-of-an-extra-order': (q) => {
        const [place, more, from] = ask(q, / ([P-S]) orders (\d+) .+? only \S+ ([A-D]) can supply/);
        const s = supply(q).map((v, i) => (i === 'ABCD'.indexOf(from!) ? v + Number(more) : v));
        const d = demand(q).map((v, j) => (j === 'PQRS'.indexOf(place!) ? v + Number(more) : v));
        return flow(cost(q), s, d).cost - lowest(q);
      },
      'N04.price-of-a-wish': (q) => {
        const [place, some, from] = ask(q, / ([P-S]) insists on getting (\d+) of its .+? from \S+ ([A-D])\./);
        return withFixed(cost(q), supply(q), demand(q), ['ABCD'.indexOf(from!), 'PQRS'.indexOf(place!)], Number(some)) - lowest(q);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every row of a table is as wide as its heading', () => {
    for (const t of templates) for (let s = 1; s <= 40; s++) for (const x of build(templates, t.id, s).prompt.tables ?? []) for (const r of x.rows) expect(r, `${t.id} ${s}`).toHaveLength(x.head.length);
  });

  it('ties really occur, and only where the rule settles them', () => {
    each('N04.first-load-when-costs-tie', (q) => { const k = cost(q).flat(); expect(k.filter((v) => v === Math.min(...k))).toHaveLength(2); });
    each('N04.first-load-when-penalties-tie', (q) => {
      const c = cost(q);
      const lines = penalties(c.flatMap((r, i) => r.map((_, j): [number, number] => [i, j])), c);
      const top = Math.max(...lines.map((l) => l.gap));
      expect(lines.filter((l) => l.gap === top)).toHaveLength(2);
    });
  });

  it('each of the three methods gives the cheapest start in some questions', () => {
    const seen: Record<string, number> = {};
    each('N04.cheapest-first-plan', (q) => { const k = answerOf(q).split(',')[0]!; seen[k] = (seen[k] ?? 0) + 1; }, 300);
    expect(Object.keys(seen)).toHaveLength(3);
    expect(Math.min(...Object.values(seen)), JSON.stringify(seen)).toBeGreaterThan(30);
  });

  it('figures from another start: both sets give the same sums, and the answer belongs to the new one', () => each('N04.figures-from-another-start', (q) => {
    const read = (re: RegExp) => [...ask(q, re)[0]!.matchAll(/(−?\d+)/g)].map((m) => sign(m[1]!));
    const [u, v] = [read(/rows: (.+)/), read(/columns: (.+)/)];
    const i = 'ABC'.indexOf(ask(q, /figure of \*\*([A-D])\*\*/)[0]!);
    const [kind, name] = ask(q, /for the (row|column) figure [uv] of \S+ ([A-DP-S])\?/);
    // The new set: nil at the new start, and every sum of a row and a column as before.
    const u2 = u.map((x) => x - u[i]!);
    const v2 = v.map((y) => u[0]! + y - u2[0]!);
    expect(u2[i]).toBe(0);
    u.forEach((x, a) => v.forEach((y, b) => expect(u2[a]! + v2[b]!).toBe(x + y)));
    expect(answerOf(q)).toBe(say(kind === 'row' ? u2['ABC'.indexOf(name!)]! : v2['PQR'.indexOf(name!)]!));
  }));

  it('one or two routes are emptied, and both come up often', () => {
    let two = 0;
    each('N04.two-loads-fall-to-nil', (q) => { if (/1 nil load/.test(answerOf(q))) two += 1; });
    expect(two).toBeGreaterThan(60);
    expect(two).toBeLessThan(170);
  });

  it('the printed first plan of the two rounds is the north-west one, and two moves are needed', () => each('N04.lowest-cost-after-two-rounds', (q) => {
    expect(loads(q)).toEqual(startOf(q, corner).x);
    let [x, rounds] = [loads(q), 0];
    for (;;) {
      const worst = empties(x).map((c) => change(cost(q), x, c)).sort((a, b) => a.per - b.per);
      if (worst[0]!.per >= 0) break;
      expect(worst[0]!.per).toBeLessThan(worst[1]!.per);
      const { path, most } = worst[0]!;
      x = x.map((r) => [...r]);
      path.forEach(([i, j], z) => { x[i]![j] = (x[i]![j] ?? 0) + (z % 2 === 0 ? most : -most); });
      x = x.map((r) => r.map((v) => (v === 0 ? null : v)));
      rounds += 1;
    }
    expect(rounds).toBe(2);
    expect(price(cost(q), x)).toBe(lowest(q));
  }));

  it('written scenes are many enough not to come back soon', () => {
    const seen = new Set<string>();
    each('N04.judge-the-planner', (q) => seen.add(q.prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });
});
