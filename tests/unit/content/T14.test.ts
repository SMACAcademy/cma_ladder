import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T14';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { cheapest } from '../engine/operations/transport.brute';

const BAR = 1000;
const rowsOf = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const cost = (q: McqQuestion) => rowsOf(q).slice(0, -1).map((r) => r.slice(1, -1).map((c) => (c === 'barred' ? BAR : n(c))));
const supply = (q: McqQuestion) => rowsOf(q).slice(0, -1).map((r) => n(r.at(-1)));
const demand = (q: McqQuestion) => rowsOf(q).at(-1)!.slice(1, -1).map((c) => n(c));
const loads = (q: McqQuestion) => rowsOf(q, 1).map((r) => r.slice(1).map((c) => (c === '—' ? null : n(c))));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const cellAt = (s: string): [number, number] => ['ABC'.indexOf(s[0]!), 'PQRS'.indexOf(s[2]!)];
const price = (q: McqQuestion, x: (number | null)[][]) => add(x.flatMap((r, i) => r.map((v, j) => (v ?? 0) * cost(q)[i]![j]!)));
/** Totals with a dummy where they differ, solved by trying every split in steps of 5. */
function lowest(c: number[][], s: number[], d: number[]): number {
  const gap = add(s) - add(d);
  if (gap > 0) return cheapest(c.map((r) => [...r, 0]), s, [...d, gap], 5);
  if (gap < 0) return cheapest([...c, d.map(() => 0)], [...s, -gap], d, 5);
  return cheapest(c, s, d, 5);
}
/** A first plan by a rule that names the next open route; written apart from the engine. */
function firstPlan(q: McqQuestion, next: (open: [number, number][], c: number[][]) => [number, number]) {
  const [c, s, d] = [cost(q), supply(q), demand(q)];
  const x: (number | null)[][] = c.map((r) => r.map(() => null));
  const order: [number, number][] = [];
  for (;;) {
    const open = c.flatMap((r, i) => r.map((_, j): [number, number] => [i, j])).filter(([i, j]) => s[i]! > 0 && d[j]! > 0);
    if (open.length === 0) return { x, order };
    const [i, j] = next(open, c);
    const v = Math.min(s[i]!, d[j]!);
    x[i]![j] = v; s[i]! -= v; d[j]! -= v; order.push([i, j]);
  }
}
const corner = (open: [number, number][]) => open[0]!;
const cheap = (open: [number, number][], c: number[][]) => [...open].sort((a, b) => c[a[0]]![a[1]]! - c[b[0]]![b[1]]!)[0]!;
const penal = (open: [number, number][], c: number[][]) => {
  const lines = [0, 1].flatMap((side) => [0, 1, 2, 3].map((k) => open.filter((o) => o[side] === k).sort((a, b) => c[a[0]]![a[1]]! - c[b[0]]![b[1]]!))).filter((l) => l.length > 1);
  if (new Set(open.map((o) => o[0])).size === 1 || new Set(open.map((o) => o[1])).size === 1) return open[0]!;
  const gap = (l: [number, number][]) => c[l[1]![0]]![l[1]![1]]! - c[l[0]![0]]![l[0]![1]]!;
  return lines.sort((a, b) => gap(b) - gap(a))[0]![0]!;
};
/** What one more unit on an empty route does to the cost: the cheapest way to make room for it among the used routes. */
function change(q: McqQuestion, [r, c]: [number, number]): { per: number; most: number } {
  const [x, k] = [loads(q), cost(q)];
  // Walk from the shop back to the plant over used routes; there is only one such path in a complete plan.
  const walk = (row: number, col: number, seen: string[], per: number, most: number): { per: number; most: number } | null => {
    for (let i = 0; i < x.length; i++) {
      if (x[i]![col] === null || seen.includes(`r${i}`)) continue;
      const [p2, m2] = [per - k[i]![col]!, Math.min(most, x[i]![col]!)];
      if (i === row) return { per: p2, most: m2 };
      for (let j = 0; j < x[i]!.length; j++) {
        if (x[i]![j] === null || j === col || seen.includes(`c${j}`)) continue;
        const done = walk(row, j, [...seen, `r${i}`, `c${j}`], p2 + k[i]![j]!, m2);
        if (done) return done;
      }
    }
    return null;
  };
  return walk(r, c, [`c${c}`], k[r]![c]!, Infinity)!;
}
const empties = (q: McqQuestion) => loads(q).flatMap((r, i) => r.flatMap((v, j) => (v === null ? [[i, j] as [number, number]] : [])));
const ask = (q: McqQuestion, re: RegExp) => re.exec(q.prompt.text)!.slice(1);

describe('T14 the transportation problem: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T14.routes-a-plan-needs': (q) => { const [m, k] = ask(q, /from (\d+) plants to (\d+) shops/).map(Number); return `${m! + k! - 1} routes`; },
      'T14.cost-of-the-north-west-plan': (q) => price(q, firstPlan(q, corner).x),
      'T14.load-by-the-north-west-corner': (q) => { const [i, j] = cellAt(ask(q, /on route (\S+)\?/)[0]!); return firstPlan(q, corner).x[i]![j]!; },
      'T14.second-route-by-least-cost': (q) => { const [i, j] = firstPlan(q, cheap).order[1]!; return `${'ABC'[i]}–${'PQRS'[j]}`; },
      'T14.cost-of-the-least-cost-plan': (q) => price(q, firstPlan(q, cheap).x),
      'T14.penalty-of-a-line': (q) => {
        const [side, name] = ask(q, /penalty of (plant|shop) (\w)/);
        const line = (side === 'plant' ? cost(q)['ABC'.indexOf(name!)]! : cost(q).map((r) => r['PQRS'.indexOf(name!)]!)).slice();
        const low = Math.min(...line);
        line.splice(line.indexOf(low), 1);
        return Math.min(...line) - low;
      },
      'T14.cost-of-the-vogel-plan': (q) => price(q, firstPlan(q, penal).x),
      'T14.load-moved-round-a-loop': (q) => change(q, cellAt(ask(q, /route (\S+) should be used/)[0]!)).most,
      'T14.saving-of-one-improvement': (q) => {
        const all = empties(q).map((x) => change(q, x)).sort((a, b) => a.per - b.per);
        expect(all[0]!.per).toBeLessThan(all[1]!.per);
        return -all[0]!.per * all[0]!.most;
      },
      'T14.dummy-that-is-needed': (q) => { const g = add(supply(q)) - add(demand(q)); return `A dummy ${g > 0 ? 'shop' : 'plant'} with ${Math.abs(g)} ${ask(q, /sends (\w+)/)[0]}`; },
      'T14.lowest-cost-with-a-dummy': (q) => lowest(cost(q), supply(q), demand(q)),
      'T14.lowest-cost-with-a-barred-route': (q) => { const z = lowest(cost(q), supply(q), demand(q)); expect(z).toBeLessThan(BAR * 5); return z; },
      'T14.profit-of-a-route': (q) => { const [i, j] = cellAt(ask(q, /on route (\S+)\?/)[0]!); return n(rowsOf(q)[3]![j + 1]) - n(rowsOf(q)[i]![4]) - n(rowsOf(q)[i]![j + 1]); },
      'T14.profit-table-turned-round': (q) => { const [i, j] = cellAt(ask(q, /on route (\S+)\?/)[0]!); return Math.max(...cost(q).flat()) - cost(q)[i]![j]!; },
      'T14.highest-profit': (q) => -lowest(cost(q).map((r) => r.map((k) => -k)), supply(q), demand(q)),
    },
  });
  intermediateChecks(templates, pack);

  const each = (id: string, f: (q: McqQuestion) => void) => { for (let s = 1; s <= 300; s++) f(build<McqQuestion>(templates, id, s)); };

  it('printed plans keep every total and use m + n − 1 routes', () => {
    for (const id of ['T14.row-or-column-figure', 'T14.worth-of-an-empty-route', 'T14.test-of-a-plan', 'T14.load-moved-round-a-loop', 'T14.saving-of-one-improvement']) {
      each(id, (q) => {
        const x = loads(q);
        expect(x.map((r) => add(r.map((v) => v ?? 0))), q.id).toEqual(supply(q));
        expect(demand(q).map((_, j) => add(x.map((r) => r[j] ?? 0)))).toEqual(demand(q));
        expect(x.flat().filter((v) => v !== null)).toHaveLength(supply(q).length + demand(q).length - 1);
      });
    }
  });

  it('the first load by Vogel goes to the line with the highest penalty, which is the only one', () => each('T14.first-load-by-vogel', (q) => {
    const [i, j] = firstPlan(q, penal).order[0]!;
    expect(answerOf(q)).toBe(`${Math.min(supply(q)[i]!, demand(q)[j]!)} on route ${'ABC'[i]}–${'PQRS'[j]}`);
    const c = cost(q);
    const gaps = [...c, ...demand(q).map((_, k) => c.map((r) => r[k]!))].map((l) => [...l].sort((a, b) => a - b)).map((l) => l[1]! - l[0]!);
    expect(gaps.filter((g) => g === Math.max(...gaps))).toHaveLength(1);
  }));

  it('row and column figures fit every used route', () => each('T14.row-or-column-figure', (q) => {
    const [side, name] = ask(q, /What is (u|v) of \w+ (\w)/);
    const u: (number | undefined)[] = [0];
    const v: (number | undefined)[] = [];
    for (let k = 0; k < 9; k++) loads(q).forEach((r, i) => r.forEach((x, j) => { if (x === null) return; const c = cost(q)[i]![j]!; if (u[i] !== undefined) v[j] ??= c - u[i]!; else if (v[j] !== undefined) u[i] = c - v[j]!; }));
    const want = side === 'u' ? u['ABC'.indexOf(name!)]! : v['PQRS'.indexOf(name!)]!;
    expect(answerOf(q)).toBe(want < 0 ? `−${-want}` : `${want}`);
  }));

  it('an empty route changes the cost as a detour would', () => each('T14.worth-of-an-empty-route', (q) => {
    const { per } = change(q, cellAt(ask(q, /Route (\S+) is empty/)[0]!));
    expect(answerOf(q)).toMatch(per < 0 ? new RegExp(`^It would save ₹ ${-per} a `) : new RegExp(`^It would cost ₹ ${per} a \\w+ more$`));
  }));

  it('one unit round a loop: the change is the difference of two whole plans', () => {
    const seen = { rises: 0, falls: 0 };
    each('T14.one-unit-round-a-loop', (q) => {
      const { per } = change(q, cellAt(ask(q, /the empty route (\S+),/)[0]!));
      expect(answerOf(q)).toBe(`The total cost ${per < 0 ? 'falls' : 'rises'} by ₹ ${Math.abs(per)}`);
      seen[per < 0 ? 'falls' : 'rises'] += 1;
    });
    expect(Math.min(seen.rises, seen.falls), JSON.stringify(seen)).toBeGreaterThan(40);
  });

  it('the nil load ties all lines together, on the cheapest route that can do so', () => {
    let trap = 0;
    each('T14.route-for-the-nil-load', (q) => {
      const x = loads(q);
      const [m, k] = [x.length, x[0]!.length];
      const real = x.flatMap((r, i) => r.flatMap((v, j) => (v === null ? [] : [[i, j]])));
      expect(real).toHaveLength(m + k - 2);
      // Lines joined by used routes, spread from plant A; tied when every line is reached.
      const tied = (extra: [number, number]) => {
        const seen = new Set(['r0']);
        for (let z = 0; z < m + k; z++) for (const [i, j] of [...real, extra]) if (seen.has(`r${i}`) || seen.has(`c${j}`)) { seen.add(`r${i}`); seen.add(`c${j}`); }
        return seen.size === m + k;
      };
      const priced = empties(q).map((y) => ({ y, ok: tied(y), c: cost(q)[y[0]]![y[1]]! })).sort((a, b) => a.c - b.c);
      const [first, second] = priced.filter((y) => y.ok);
      expect(first!.c).toBeLessThan(second!.c);
      expect(answerOf(q)).toBe(`${'ABC'[first!.y[0]]}–${'PQRS'[first!.y[1]]}`);
      if (!priced[0]!.ok) trap += 1;
    });
    expect(trap).toBeGreaterThan(100);
  });

  it('second route by least cost: a closed route is never called open', () => each('T14.second-route-by-least-cost', (q) => {
    const [i, j] = firstPlan(q, cheap).order[0]!;
    const shut = (s: string) => { const [a, b] = cellAt(s); return supply(q)[i]! < demand(q)[j]! ? a === i : b === j; };
    for (const e of q.errors) {
      const text = q.options.find((o) => o.id === e.value)!.text;
      if (/closed/.test(e.mistake)) expect(shut(text), q.id).toBe(true);
      if (/open/.test(e.mistake)) expect(shut(text), q.id).toBe(false);
    }
  }));

  it('written scenes are many enough not to come back soon', () => {
    const seen = new Set<string>();
    each('T14.advice-to-a-shipper', (q) => seen.add(q.prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });

  it('the verdict on a plan agrees with a search of all plans, and each verdict comes up', () => {
    const seen: Record<string, number> = {};
    each('T14.test-of-a-plan', (q) => {
      const best = lowest(cost(q), supply(q), demand(q));
      const own = price(q, loads(q));
      const a = answerOf(q);
      const per = empties(q).map((x) => ({ x, per: change(q, x).per }));
      expect(own > best, q.id).toBe(a.startsWith('It can be improved'));
      if (own > best) expect(per.filter((p) => p.per < 0).map((p) => `${'ABC'[p.x[0]]}–${'PQRS'[p.x[1]]}`)).toEqual([a.slice(-3)]);
      else expect(per.some((p) => p.per === 0)).toBe(a.includes('another plan'));
      const kind = a.slice(0, 26);
      seen[kind + (a.includes('no other') ? '1' : '')] = (seen[kind + (a.includes('no other') ? '1' : '')] ?? 0) + 1;
    });
    expect(Object.keys(seen), JSON.stringify(seen)).toHaveLength(3);
    expect(Math.min(...Object.values(seen)), JSON.stringify(seen)).toBeGreaterThan(40);
  });
});
