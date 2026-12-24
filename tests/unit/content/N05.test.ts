import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N05';
import { flow } from '../engine/operations/transport.flow';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, ask, cellAt, change, cost, demand, empties, loads, lowest, price, supply } from './N04.kit';

const sign = (s: string) => Number(s.replace('−', '-'));
const each = (id: string, f: (q: McqQuestion, seed: number) => void, seeds = 200) => { for (let s = 1; s <= seeds; s++) f(build<McqQuestion>(templates, id, s), s); };
const profits = (q: McqQuestion) => q.prompt.tables![0]!.rows.slice(0, -1).map((r) => r.slice(1, -1).map(sign));
/** The largest total, sending the smaller of the two totals in full: a flow over negative costs made positive. */
const most = (gain: number[][], s: number[], d: number[]) => { const lift = 1000; const f = flow(gain.map((r) => r.map((x) => lift - x)), s, d); return lift * f.sent - f.cost; };
const fines = (q: McqQuestion) => ['P', 'Q', 'R'].map((c) => Number(new RegExp(`₹ (\\d+) at \\S+ ${c}\\b`).exec(q.prompt.text)![1]));
/** Freight and penalties: the missing goods travel as a fourth source. */
const withFines = (q: McqQuestion, fine: number[]) => flow([...cost(q), fine], [...supply(q), add(demand(q)) - add(supply(q))], demand(q));
const months = ['April', 'May', 'June', 'July'];

describe('N05 transportation, special cases: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'N05.figures-of-the-dummy-column': (q) => ['A', 'B', 'C'].map((r) => {
        const line = q.prompt.text.split('\n').find((l) => l.startsWith(`- At ${r},`))!;
        const [a = 0, b = 1] = [...line.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
        return `${r} ${a * b}`;
      }).join(', '),
      'N05.who-goes-short': (q) => {
        const row = withFines(q, fines(q)).loads[3]!;
        const j = row.findIndex((x) => x > 0);
        expect(row.filter((x) => x > 0)).toHaveLength(1);
        // Every plan in which another place goes short, even by five, costs more.
        const gap = add(demand(q)) - add(supply(q));
        for (const k of [0, 1, 2]) if (k !== j) {
          const rest = flow([...cost(q), fines(q)], [...supply(q), gap - 5], demand(q).map((x, i) => (i === k ? x - 5 : x))).cost + 5 * fines(q)[k]!;
          expect(rest, q.id).toBeGreaterThan(withFines(q, fines(q)).cost);
        }
        const to = /at (\S+) P,/.exec(q.prompt.text)![1]!;
        return `${to[0]!.toUpperCase()}${to.slice(1)} ${'PQR'[j]}, by ${gap} ${/sends (\S+)/.exec(q.prompt.text)![1]}`;
      },
      'N05.lowest-cost-with-penalties': (q) => withFines(q, fines(q)).cost,
      'N05.customer-who-must-be-served': (q) => {
        const j = 'PQR'.indexOf(ask(q, /\*\*\S+ ([P-S])\*\* must get/)[0]!);
        return withFines(q, [0, 1, 2].map((i) => (i === j ? 9_999 : 0))).cost;
      },
      'N05.price-of-a-closed-route': (q) => {
        const [i, j] = cellAt(ask(q, /on route (\S+) has to be/)[0]!);
        const f = flow(cost(q).map((r, a) => r.map((k, b) => (a === i && b === j ? 9_999 : k))), supply(q), demand(q));
        expect(f.sent).toBe(add(supply(q)));
        expect(price(cost(q), loads(q))).toBe(lowest(q));
        return f.cost - lowest(q);
      },
      'N05.dummy-in-a-profit-table': (q) => {
        const idle = Number(/costs ₹ (\d+) for storage/.exec(q.prompt.text)?.[1] ?? 0);
        return Math.max(...profits(q).flat()) + idle;
      },
      'N05.best-profit-with-idle-capacity': (q) => most(profits(q), supply(q), demand(q)),
      'N05.best-use-of-money': (q) => most(profits(q), supply(q), demand(q)) * 1000,
      'N05.nil-loads-a-plan-needs': (q) => {
        const x = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => c !== '—'));
        // Groups of lines tied together by used cells; each nil load joins two groups.
        const group = new Map<string, string>();
        const root = (s: string): string => (group.get(s) === undefined ? s : root(group.get(s)!));
        const lines = [...x.map((_, i) => `r${i}`), ...x[0]!.map((_, j) => `c${j}`)];
        x.forEach((r, i) => r.forEach((on, j) => { if (on && root(`r${i}`) !== root(`c${j}`)) group.set(root(`r${i}`), root(`c${j}`)); }));
        const k = new Set(lines.map(root)).size - 1;
        return k === 0 ? 'None' : k === 1 ? '1 nil load' : `${k} nil loads`;
      },
      'N05.test-with-a-nil-load': (q) => { const p = change(cost(q), loads(q), cellAt(ask(q, /does route (\S+) show/)[0]!)).per; return p < 0 ? `−${-p}` : String(p); },
      'N05.load-in-the-second-best-plan': (q) => {
        const x = loads(q);
        const { per, most: move, path } = change(cost(q), x, cellAt(ask(q, /nil for route (\S+),/)[0]!));
        expect(per).toBe(0);
        expect(price(cost(q), x)).toBe(lowest(q));
        expect(empties(x).filter((e) => change(cost(q), x, e).per === 0)).toHaveLength(1);
        const [i, j] = cellAt(ask(q, /go over route (\S+) in this second/)[0]!);
        const z = path.findIndex(([a, b]) => a === i && b === j);
        return x[i]![j]! + (z % 2 === 0 ? move : -move);
      },
      'N05.mix-of-two-best-plans': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => [r[0]!, n(r[1]), n(r[2])] as const);
        const share = n(ask(q, /plan with ([\d,]+) on this route/)[0]) / rows[0]![2];
        const [, a, b] = rows.find((r) => r[0] === ask(q, /go over route (\S+) then/)[0])!;
        return a * (1 - share) + b * share;
      },
      'N05.dummy-with-overtime': (q) => add(q.prompt.tables![0]!.rows.flatMap((r) => r.slice(1).map((c) => n(c)))) - n(ask(q, /want ([\d,]+)/)[0]),
      'N05.cost-in-an-overtime-row': (q) => {
        const [stuff, wage, other, pct, freight] = ask(q, /material of ₹ (\d+), wages of ₹ (\d+) and other variable cost of ₹ (\d+)\. In overtime, wages are (\d+)% higher\. The freight .+? is ₹ (\d+)/).map(Number);
        return stuff! + wage! * (1 + pct! / 100) + other! + freight!;
      },
      'N05.lowest-cost-with-overtime': (q) => lowest(q),
      'N05.cost-of-making-early': (q) => {
        const [from, how, to] = ask(q, /made in (\S+) in (normal time|overtime), sold in (\S+)”/);
        let c = Number(new RegExp(`₹ (\\d+) in ${from}`).exec(q.prompt.text)![1]) + (how === 'overtime' ? Number(ask(q, /costs ₹ (\d+) more/)[0]) : 0);
        for (let i = months.indexOf(from!); i < months.indexOf(to!); i++) c += Number(ask(q, /costs ₹ (\d+) for storage/)[0]);
        return c;
      },
      'N05.lowest-cost-over-three-months': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));
        const hold = Number(ask(q, /costs ₹ (\d+) for storage/)[0]);
        const k = rows.map((r, i) => rows.map((_, j) => (j < i ? 9_999 : r[2]! + hold * (j - i))));
        const f = flow(k, rows.map((r) => r[1]!), rows.map((r) => r[0]!));
        expect(f.sent).toBe(add(rows.map((r) => r[0]!)));
        return f.cost;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every row of a table is as wide as its heading', () => {
    for (const t of templates) for (let s = 1; s <= 40; s++) for (const x of build(templates, t.id, s).prompt.tables ?? []) for (const r of x.rows) expect(r, `${t.id} ${s}`).toHaveLength(x.head.length);
  });

  it('none, one and two nil loads all come up', () => {
    const seen: Record<string, number> = {};
    each('N05.nil-loads-a-plan-needs', (q) => { seen[answerOf(q)] = (seen[answerOf(q)] ?? 0) + 1; });
    expect(Object.keys(seen)).toHaveLength(3);
    expect(Math.min(...Object.values(seen)), JSON.stringify(seen)).toBeGreaterThan(25);
  });

  it('a nil load is really on the loop that is asked for', () => each('N05.test-with-a-nil-load', (q) => {
    const x = loads(q);
    expect(x.flat().filter((v) => v === 0)).toHaveLength(1);
    expect(change(cost(q), x, cellAt(ask(q, /does route (\S+) show/)[0]!)).path.some(([i, j]) => x[i]![j] === 0)).toBe(true);
  }));

  it('the place with the lowest penalty is right in some cases and wrong in most', () => {
    let right = 0;
    each('N05.who-goes-short', (q) => { const fine = fines(q); if (answerOf(q).includes(` ${'PQR'[fine.indexOf(Math.min(...fine))]},`)) right++; });
    expect(right).toBeGreaterThan(40);
    expect(right).toBeLessThan(100);
  });

  it('no first plan in the options is cheaper than the best plan', () => {
    for (const id of ['N05.customer-who-must-be-served', 'N05.lowest-cost-with-overtime']) each(id, (q) => {
      const worth = (o: string) => n(q.options.find((x) => x.id === o)!.text.replace('₹ ', ''));
      for (const e of q.errors) if (/did no test/.test(e.mistake)) expect(worth(e.value), `${id} ${q.id}`).toBeGreaterThan(worth(q.answer));
    });
  });

  it('the storage named beside the lowest cost is the same in every best plan', () => each('N05.lowest-cost-over-three-months', (q) => {
    const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));
    const hold = Number(ask(q, /costs ₹ (\d+) for storage/)[0]);
    const total = n(answerOf(q).replace('₹ ', ''));
    // A hair more or less for storage: the cost must move by the same sum in both directions.
    const at = (h: number) => flow(rows.map((r, i) => rows.map((_, j) => (j < i ? 9_999_000 : 1000 * r[2]! + h * (j - i)))), rows.map((r) => r[1]!), rows.map((r) => r[0]!), 9_000_000).cost;
    const [up, down] = [at(1000 * hold + 1) - 1000 * total, 1000 * total - at(1000 * hold - 1)];
    expect(up).toBe(down);
    expect(n(/holds ₹ ([\d,]+) for storage/.exec(q.explanation)![1])).toBe(up * hold);
  }));

  it('a dummy column left at nil gives the same best plan, as the lesson says', () => {
    const gain = [[30, 42, 18], [24, 35, -4], [28, 33, 12]];
    const [turned, left] = [42, 0].map((d) => flow(gain.map((r) => [...r.map((x) => 42 - x), d]), [60, 50, 70], [50, 60, 40, 30]));
    expect(left!.loads).toEqual(turned!.loads);
    expect([42 * 180 - turned!.cost, turned!.cost - left!.cost]).toEqual([4380, 42 * 30]);
  });

  it('written scenes are many enough not to come back soon', () => {
    const seen = new Set<string>();
    each('N05.judge-the-decision', (q) => seen.add(q.prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });
});
