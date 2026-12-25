import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N06';
import { flow } from '../engine/operations/transport.flow';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, ask } from './N04.kit';

type T = (number | null)[][];
const each = (id: string, f: (q: McqQuestion, seed: number) => void, seeds = 200) => { for (let s = 1; s <= seeds; s++) f(build<McqQuestion>(templates, id, s), s); };
const read = (q: McqQuestion, k = 0): T => q.prompt.tables![k]!.rows.map((r) => r.slice(1).map((c) => (c === 'barred' || c === '—' ? null : n(c))));
/** An assignment as a flow of single units; rows that are missing are left to the flow. */
const units = (t: T) => { const f = flow(t.map((r) => r.map((x) => x ?? 8_999)), t.map(() => 1), t[0]!.map(() => 1)); expect(f.cost).toBeLessThan(8_999); return f; };
const lowest = (t: T) => units(t).cost;
const LIFT = 2_000;
const highest = (t: T) => { const f = units(t.map((r) => r.map((x) => (x === null ? null : LIFT - x)))); return LIFT * f.sent - f.cost; };
const orders = (xs: readonly number[]): number[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])));
const every = (t: T) => orders(t[0]!.map((_, j) => j)).map((p) => ({ p, total: add(t.map((r, i) => r[p[i]!] ?? 9_999)) }));
const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const gap = (lands: string, leaves: string, rest: number) => { let w = minutes(leaves) - minutes(lands); while (w < rest * 60) w += 1440; return w; };
/** Waits in hours, from the two printed tables. */
const crew = (q: McqQuestion) => {
  const [out, back] = q.prompt.tables!.map((t) => t.rows);
  const rest = Number(ask(q, /at least (\d) hours/)[0]);
  const inY = out!.map((a) => back!.map((b) => gap(a[2]!, b[1]!, rest) / 60));
  const inX = out!.map((a) => back!.map((b) => gap(b[2]!, a[1]!, rest) / 60));
  return { inY, inX, least: inY.map((r, i) => r.map((x, j) => Math.min(x, inX[i]![j]!))) };
};
const chain = (q: McqQuestion, start: string) => {
  const legs = Object.fromEntries([...q.prompt.text.split('\n\n')[1]!.matchAll(/([A-G])–([A-G])/g)].map((m) => [m[1]!, m[2]!]));
  expect([Object.keys(legs).sort().join(''), Object.values(legs).sort().join('')]).toEqual(['ABCDEFG', 'ABCDEFG']);
  const seen = [start];
  while (legs[seen.at(-1)!] !== start) seen.push(legs[seen.at(-1)!]!);
  return seen.sort();
};

describe('N06 assignment and the travelling salesman: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'N06.decisions-and-limits': (q) => { const [m, k] = ask(q, /has (\d+) \S+ for (\d+)/).map(Number); return `${m! * k!} decisions, ${m! + k!} limits`; },
      'N06.nil-loads-in-the-other-test': (q) => {
        const size = Number(ask(q, /has (\d+) \S+ for/)[0]);
        // Lines tied together by one load in each row: every nil load joins two groups.
        return `${2 * size - size - 1} nil loads`;
      },
      'N06.total-after-a-change-of-whole-lines': (q) => n(ask(q, /takes (\d+) hours/)[0]) + n(ask(q, /needs (\d+) hours more/)[0]) - n(ask(q, /everybody (\d+) hour/)[0]),
      'N06.total-from-the-reductions': (q) => {
        const part = (re: RegExp) => ask(q, re)[0]!.split(', ').map(Number);
        const rows = part(/off the rows: ([\d, ]+)/);
        const k = ['three', 'four', 'two'].includes(ask(q, /Then (\S+) lines/)[0]!) ? { two: 2, three: 3, four: 4 }[ask(q, /Then (\S+) lines/)[0]!]! : NaN;
        return add(rows) + add(part(/off the columns: ([\d, ]+)/)) + (rows.length - k) * Number(ask(q, /line is (\d+)/)[0]);
      },
      'N06.cells-that-are-added': (q) => { const [m, k] = ask(q, /has (\d+) \S+ for (\d+)/).map(Number); return Math.max(m!, k!) ** 2 - m! * k!; },
      'N06.lowest-cost-with-fees': (q) => lowest(read(q)),
      'N06.task-that-goes-outside': (q) => {
        const t = read(q);
        const by = t[4]!.map((fee, j) => fee! + lowest(t.slice(0, 4).map((r) => r.filter((_, c) => c !== j))));
        const low = Math.min(...by);
        expect(by.filter((x) => x === low)).toHaveLength(1);
        const what = ask(q, /Which (\S+) goes/)[0]!;
        return `${what[0]!.toUpperCase()}${what.slice(1)} ${by.indexOf(low) + 1}`;
      },
      'N06.profit-of-one-pair': (q) => {
        const [market, share, margin, trip] = [/sales of ₹ ([\d,]+) a month/, /reaches (\d+)%/, /earns (\d+)%/, /zone costs ₹ ([\d,]+)\./].map((re) => n(ask(q, re)[0]));
        return (market! * share! * margin!) / 10_000 - trip!;
      },
      'N06.best-profit-with-a-barred-pair': (q) => highest(read(q)),
      'N06.number-of-best-plans': (q) => { const k = every(read(q)).filter((x) => x.total === 0).length; return `${k} plan${k > 1 ? 's' : ''}`; },
      'N06.choice-between-best-plans': (q) => {
        const [t, km] = [every(read(q)), read(q, 1)];
        const low = Math.min(...t.map((x) => x.total));
        return Math.min(...t.filter((x) => x.total === low).map((x) => add(x.p.map((c, r) => km[r]![c]!))));
      },
      'N06.most-a-new-machine-is-worth': (q) => { const t = read(q); return lowest(t.map((r) => r.slice(0, 4))) - lowest(t); },
      'N06.machine-that-is-replaced': (q) => {
        const t = read(q);
        const by = [0, 1, 2, 3].map((c) => lowest(t.map((r) => r.filter((_, j) => j !== c))));
        const low = Math.min(...by);
        expect(by.filter((x) => x === low)).toHaveLength(1);
        expect(low).toBeLessThan(lowest(t.map((r) => r.slice(0, 4))));
        return `Machine ${by.indexOf(low) + 1}`;
      },
      'N06.towns-of-a-small-round': (q) => { const x = chain(q, ask(q, /round of town ([A-G])/)[0]!); return `${x.slice(0, -1).join(', ')} and ${x.at(-1)}`; },
      'N06.shortest-round-of-five-towns': (q) => { const t = read(q); return Math.min(...orders([1, 2, 3, 4]).map((o) => [0, ...o]).map((o) => add(o.map((x, i) => t[x]![o[(i + 1) % 5]!]!)))); },
      'N06.what-the-branches-prove': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const single = Math.min(...rows.filter((r) => r[3] === 'one round').map((r) => Number(r[2])));
        const open = rows.filter((r) => r[3] === 'small rounds' && Number(r[2]) < single);
        expect(open.length).toBeLessThanOrEqual(1);
        for (const r of rows) expect(Number(r[2])).toBeGreaterThanOrEqual(Number(ask(q, /takes (\d+) km/)[0]));
        return open.length ? `Branch ${open[0]![0]} has to be split further` : `The round of ${single} km is the shortest`;
      },
      'N06.wait-between-two-flights': (q) => {
        const w = gap(ask(q, /lands in \S+ at (\d\d:\d\d)/)[0]!, ask(q, /leaves \S+ at (\d\d:\d\d)/)[0]!, Number(ask(q, /at least (\d) hours/)[0]));
        return `${Math.floor(w / 60)} hours${w % 60 ? ` ${w % 60} minutes` : ''}`;
      },
      'N06.home-of-the-crew': (q) => {
        const { inY, inX } = crew(q);
        const [x, y] = ask(q, /flight 1 from (\S+) to (\S+) and/);
        return inY[0]![0]! < inX[0]![0]! ? `In ${x}, with a wait of ${inY[0]![0]} hours` : `In ${y}, with a wait of ${inX[0]![0]} hours`;
      },
      'N06.shortest-waits-of-all-crews': (q) => { const w = crew(q); expect(w.least.flat().every(Number.isInteger)).toBe(true); return lowest(w.least); },
    },
  });
  intermediateChecks(templates, pack);

  it('every row of a table is as wide as its heading, and no text has a gap', () => {
    for (const t of templates) for (let s = 1; s <= 40; s++) {
      const q = build(templates, t.id, s);
      for (const x of q.prompt.tables ?? []) for (const r of x.rows) expect(r, `${t.id} ${s}`).toHaveLength(x.head.length);
      expect(JSON.stringify(q), t.id).not.toMatch(/undefined|NaN|Infinity|\ba (operator|engineer)\b/);
    }
  });

  it('the hours of the reductions belong to a real table: branches go both ways, and one to four plans all come up', () => {
    const count: Record<string, number> = {};
    each('N06.number-of-best-plans', (q) => { count[answerOf(q)] = (count[answerOf(q)] ?? 0) + 1; });
    expect(Object.keys(count)).toHaveLength(4);
    expect(Math.min(...Object.values(count))).toBeGreaterThan(25);
    const ends = { split: 0, done: 0 };
    each('N06.what-the-branches-prove', (q) => { ends[/split/.test(answerOf(q)) ? 'split' : 'done']++; });
    expect(Math.min(ends.split, ends.done), JSON.stringify(ends)).toBeGreaterThan(60);
  });

  it('the first guess is right in some cases and wrong in most: lowest fee outside, and the machine whose job is taken over', () => {
    const right = { fee: 0, machine: 0 };
    each('N06.task-that-goes-outside', (q) => { const fee = read(q)[4]!.map((x) => x!); if (answerOf(q).endsWith(` ${fee.indexOf(Math.min(...fee)) + 1}`)) right.fee++; });
    each('N06.machine-that-is-replaced', (q) => {
      const t = read(q);
      const old = every(t.map((r) => r.slice(0, 4))).sort((a, b) => a.total - b.total)[0]!.p;
      const now = every([...t, [0, 0, 0, 0, 0]]).sort((a, b) => a.total - b.total)[0]!.p;
      if (answerOf(q) === `Machine ${old[now.indexOf(4)]! + 1}`) right.machine++;
    });
    for (const k of [right.fee, right.machine]) { expect(k).toBeGreaterThan(40); expect(k).toBeLessThan(100); }
  });

  it('a dummy row left at nil gives the same best plans, as every plan uses it once', () => each('N06.best-profit-with-a-barred-pair', (q) => {
    const t = read(q);
    const top = Math.max(...t.flat().map((x) => x ?? 0));
    const best = (d: number) => { const all = every([...t.map((r) => r.map((x) => (x === null ? null : top - x))), t[0]!.map(() => d)]); const z = Math.min(...all.map((x) => x.total)); return all.filter((x) => x.total === z).map((x) => x.p.join()).sort(); };
    expect(best(0)).toEqual(best(top));
  }, 60));
});
