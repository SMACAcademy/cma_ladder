import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T15.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T15';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Written apart from the engine: tables read from the question, and every plan tried. */
const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const cost = (q: McqQuestion) => rows(q).map((r) => r.slice(1).map((c) => (c === 'barred' ? 1000 : n(c))));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const plans = (size: number): number[][] => (size === 1 ? [[0]] : plans(size - 1).flatMap((p) => Array.from({ length: size }, (_, i) => [...p.slice(0, i), size - 1, ...p.slice(i)])));
const totals = (c: number[][]) => plans(c.length).map((p) => ({ p, z: add(p.map((j, i) => c[i]![j]!)) }));
const lowest = (c: number[][]) => Math.min(...totals(c).map((x) => x.z));
const fill = (c: number[][]) => {
  const size = Math.max(c.length, c[0]!.length);
  return Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => c[i]?.[j] ?? 0));
};
const byRows = (c: number[][]) => c.map((r) => r.map((x) => x - Math.min(...r)));
const byCols = (c: number[][]) => c.map((r) => r.map((x, j) => x - Math.min(...c.map((y) => y[j]!))));
/** The fewest lines, by trying every set of rows and columns. */
const fewest = (c: number[][]) => {
  const size = c.length;
  let low = size;
  for (let m = 0; m < 1 << (2 * size); m++) {
    const count = [...m.toString(2)].filter((x) => x === '1').length;
    if (count < low && c.every((r, i) => r.every((x, j) => x !== 0 || (m >> i) & 1 || (m >> (size + j)) & 1))) low = count;
  }
  return low;
};
const ask = (q: McqQuestion, re: RegExp) => re.exec(q.prompt.text)!.slice(1);
const pairOf = (q: McqQuestion, re: RegExp): [number, number] => { const [a, b] = ask(q, re); return ['ABCD'.indexOf(a!), Number(b) - 1]; };

describe('T15 job evaluation and the assignment problem: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T15.points-of-a-job': (q) => add(rows(q).map((r) => n(r[1]) * n(r[2]))),
      'T15.which-job-is-worth-more': (q) => {
        const [a, b] = [2, 3].map((c) => add(rows(q).map((r) => n(r[1]) * n(r[c])))) as [number, number];
        return `The ${q.prompt.tables![0]!.head[a > b ? 2 : 3]!.slice(8)}, by ${Math.abs(a - b)} points`;
      },
      'T15.pay-from-two-key-jobs': (q) => {
        const [p1, w1, p2, w2, p] = ask(q, /has (\d+) points and gets ₹ ([\d,]+) a month.*has (\d+) points and gets ₹ ([\d,]+)\..*with (\d+) points/).map((x) => n(x)) as [number, number, number, number, number];
        return (w1 * (p2 - p) + w2 * (p - p1)) / (p2 - p1);
      },
      'T15.grade-of-a-job': (q) => {
        const total = add(ask(q, /got (\d+) points for skill, (\d+) for effort, (\d+) for responsibility and (\d+) for working/).map(Number));
        const hit = rows(q).filter((r) => { const [a, b] = r[1]!.split(' to ').map(Number); return a! <= total && total <= b!; });
        expect(hit).toHaveLength(1);
        return `Grade ${hit[0]![0]}, at ${hit[0]![2]}`;
      },
      'T15.pay-by-factor-comparison': (q) => add(ask(q, /to the (.*?) in skill, to the (.*?) in effort, to the (.*?) in responsibility and to the (.*?) in working/).map((job, i) => n(rows(q)[i]![q.prompt.tables![0]!.head.findIndex((h) => h.toLowerCase() === job)]))),
      'T15.number-of-plans': (q) => { let z = 1; for (let k = { four: 4, five: 5, six: 6, seven: 7 }[ask(q, /has (\w+) /)[0] as 'four']; k > 1; k--) z *= k; return z; },
      'T15.after-the-row-operation': (q) => { const [i, j] = pairOf(q, /stands for \w+ (\w) on \w+ (\d)/); return byRows(cost(q))[i]![j]!; },
      'T15.after-both-operations': (q) => { const [i, j] = pairOf(q, /stands for \w+ (\w) on \w+ (\d)/); return byCols(byRows(cost(q)))[i]![j]!; },
      'T15.hours-taken-off': (q) => (add(cost(q).flat()) - add(byCols(byRows(cost(q))).flat())) / 3,
      'T15.lines-that-are-needed': (q) => { const k = fewest(cost(q)); return `${k} lines, so ${k === 4 ? 'a best plan can be read' : 'the table must be improved'}`; },
      'T15.figure-after-improvement': (q) => {
        const [i, j] = pairOf(q, /stands for \w+ (\w) on \w+ (\d)/);
        const said = ask(q, /through (.*?)\. The table is/)[0]!;
        const [r, c] = [[...said.matchAll(/\b[A-D]\b/g)].map((m) => 'ABCD'.indexOf(m[0])), [...said.matchAll(/\d/g)].map((m) => Number(m[0]) - 1)];
        const t = cost(q);
        expect(r.length + c.length).toBe(3);
        expect(fewest(t)).toBe(3);
        const free = t.flatMap((y, a) => y.filter((_, b) => !r.includes(a) && !c.includes(b)));
        expect(Math.min(...free)).toBeGreaterThan(0);
        // Off every row without a line, on to every column with one.
        return t[i]![j]! - (r.includes(i) ? 0 : Math.min(...free)) + (c.includes(j) ? Math.min(...free) : 0);
      },
      'T15.who-gets-the-job': (q) => {
        const all = totals(cost(q)).filter((x) => x.z === 0);
        expect(all).toHaveLength(1);
        return `${q.prompt.tables![0]!.head[0]} ${'ABCD'[all[0]!.p.indexOf(Number(ask(q, /Who gets \w+ (\d)/)[0]) - 1)]}`;
      },
      'T15.lowest-total': (q) => lowest(cost(q)),
      'T15.lowest-total-with-a-dummy': (q) => lowest(fill(cost(q))),
      'T15.who-stays-free': (q) => {
        const all = totals(fill(cost(q)));
        const z = Math.min(...all.map((x) => x.z));
        const free = new Set(all.filter((x) => x.z === z).map((x) => x.p.indexOf(3)));
        expect(free.size).toBe(1);
        return `${q.prompt.tables![0]!.head[0]} ${'ABCD'[[...free][0]!]}`;
      },
      'T15.lowest-total-with-a-barred-pair': (q) => lowest(cost(q)),
      'T15.price-of-a-wish': (q) => { const [i, j] = pairOf(q, /insists on \w+ (\w) on \w+ (\d)/); return Math.min(...totals(cost(q)).filter((x) => x.p[i] === j).map((x) => x.z)) - lowest(cost(q)); },
      'T15.shortest-round-trip': (q) => {
        const t = rows(q).map((r) => r.slice(1).map((c) => (c === '—' ? NaN : n(c))));
        const trips = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]].map(([a, b, c]) => t[0]![a!]! + t[a!]![b!]! + t[b!]![c!]! + t[c!]![0]!);
        return Math.min(...trips);
      },
      'T15.profit-table-turned-round': (q) => { const [i, j] = pairOf(q, /stands for \w+ (\w) in \w+ (\d)/); return Math.max(...cost(q).flat()) - cost(q)[i]![j]!; },
      'T15.highest-profit': (q) => Math.max(...totals(cost(q)).map((x) => x.z)),
    },
  });
  intermediateChecks(templates, pack);

  it('a barred pair is printed once, and it is the one named in the text', () => {
    for (let s = 1; s <= 300; s++) {
      const q = build<McqQuestion>(templates, 'T15.lowest-total-with-a-barred-pair', s);
      const [i, j] = pairOf(q, /The pair (\w)–(\d) is not allowed/);
      expect(cost(q).flat().filter((x) => x === 1000)).toHaveLength(1);
      expect(cost(q)[i]![j]).toBe(1000);
    }
  });

  it('round trips: the plan of next towns is a floor, and it often falls into two rounds', () => {
    let split = 0;
    for (let s = 1; s <= 300; s++) {
      const q = build<McqQuestion>(templates, 'T15.shortest-round-trip', s);
      const [, round, floor] = /with (\d+) minutes\..* which has (\d+)\./.exec(q.explanation)!.map(Number) as [number, number, number];
      const two = /falls into two rounds/.test(q.working[0]!.text);
      if (two) { split++; expect(floor).toBeLessThan(round); } else expect(floor).toBe(round);
    }
    expect(split).toBeGreaterThan(100);
    expect(split).toBeLessThan(270);
  });

  it('written scenes are many enough not to come back soon', () => {
    for (const id of ['T15.advice-on-job-rating', 'T15.advice-on-assignments']) {
      expect(new Set(Array.from({ length: 400 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text)).size, id).toBeGreaterThanOrEqual(12);
    }
  });

  it('both verdicts on the lines come up, and each place of a pair in an improvement', () => {
    const seen: Record<string, number> = {};
    for (let s = 1; s <= 300; s++) {
      const a = answerOf(build<McqQuestion>(templates, 'T15.lines-that-are-needed', s)).slice(0, 7);
      const kind = /(no line|Two lines|One line)/.exec(build<McqQuestion>(templates, 'T15.figure-after-improvement', s).explanation)![0];
      for (const k of [a, kind]) seen[k] = (seen[k] ?? 0) + 1;
    }
    expect(Object.keys(seen).sort(), JSON.stringify(seen)).toEqual(['3 lines', '4 lines', 'One line', 'Two lines', 'no line']);
    expect(Math.min(...Object.values(seen)), JSON.stringify(seen)).toBeGreaterThan(20);
  });
});
