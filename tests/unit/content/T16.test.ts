import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T16.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T16';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The printed table as rows of numbers, with nothing taken from the generator. */
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map(([id, ...xs]) => ({ id: id!, x: xs.map(n) }));
type Row = ReturnType<typeof rows>[number];
const order = (q: McqQuestion) => /\*\*([A-H –]+)\*\*/.exec(q.prompt.text)![1]!.split(' – ');
const inOrder = (rs_: Row[], ids: readonly string[]) => ids.map((id) => rs_.find((r) => r.id === id)!);
const perms = (xs: Row[]): Row[][] => (xs.length < 2 ? [xs] : xs.flatMap((x) => perms(xs.filter((y) => y !== x)).map((p) => [x, ...p])));

/** The clock of a shop, walked hour by hour: a machine takes the next job as soon as both are free. */
function walk(line: Row[]): { end: number; idle: number[] } {
  const machines = line[0]!.x.length;
  const next = Array.from({ length: machines }, () => 0);
  const left = Array.from({ length: machines }, () => 0);
  const passed = line.map(() => 0);
  const worked = Array.from({ length: machines }, () => 0);
  let t = 0;
  for (; passed.some((p) => p < machines); t += 1) {
    for (let m = 0; m < machines; m++) if (left[m] === 0 && next[m]! < line.length && passed[next[m]!] === m) left[m] = line[next[m]!]!.x[m]!;
    const busy = left.map((l) => l > 0);
    busy.forEach((b, m) => { if (b) { worked[m] = worked[m]! + 1; left[m] = left[m]! - 1; if (left[m] === 0) { passed[next[m]!] = m + 1; next[m] = next[m]! + 1; } } });
    if (t > 500) throw new Error('never ends');
  }
  return { end: t, idle: worked.map((w) => t - w) };
}
const best = (rs_: Row[]) => Math.min(...perms(rs_).map((p) => walk(p).end));
/** Johnson's order as a comparison of pairs: i before j if min(a of i, b of j) is below min(a of j, b of i). */
const pairs = (rs_: Row[]) => {
  const before = (i: Row, j: Row) => Math.min(i.x[0]!, j.x[1]!) < Math.min(j.x[0]!, i.x[1]!);
  return perms(rs_).filter((p) => p.every((a, i) => p.slice(i + 1).every((b) => before(a, b) || !before(b, a))));
};
const listed = (rs_: Row[]) => rs_.map((r) => r.id).join(' – ');
const ends = (line: Row[]) => line.map((_, i) => line.slice(0, i + 1).reduce((a, r) => a + r.x[0]!, 0));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const byRule = (q: McqQuestion) => [...rows(q)].sort((a, b) => (/due date/.test(q.prompt.text) ? a.x[1]! - b.x[1]! : a.x[0]! - b.x[0]!));
const delays = (line: Row[]) => ends(line).map((e, i) => Math.max(0, e - line[i]!.x[1]!));

describe('T16 sequencing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T16.schedule-forward-or-backward': (q) => {
        const need = total(q.prompt.tables![0]!.rows.map((r) => Number(r[1]))) + 2 * n(/takes (\d+)/.exec(q.conventions[0]!)?.[1]);
        return cap(q, /hour (\d+)/) + (/ promised /.test(q.prompt.text) ? -need : need);
      },
      'T16.order-under-a-rule': (q) => {
        const key: Record<string, (r: Row) => number> = { 'processing time': (r) => r.x[0]!, 'due date': (r) => r.x[1]!, 'least slack': (r) => r.x[1]! - r.x[0]!, 'critical ratio': (r) => r.x[1]! / r.x[0]! };
        const f = Object.entries(key).find(([k]) => q.prompt.text.includes(k))![1];
        return listed([...rows(q)].sort((a, b) => f(a) - f(b)));
      },
      'T16.critical-ratio-of-a-job': (q) => {
        const left = cap(q, /due on (\d+)/) - cap(q, /Today is (\d+)/);
        const work = cap(q, /needs (\d+) more/);
        return `${toDecimals(Math.round((100 * left) / work) / 100, 2)}, and the job is ${left > work ? 'ahead of' : 'behind'} its plan`;
      },
      'T16.delay-saved-by-a-rule': (q) => total(delays(rows(q))) - total(delays(byRule(q))),
      'T16.average-finishing-time': (q) => mean(ends(inOrder(rows(q), order(q)))),
      'T16.average-delay-under-a-rule': (q) => {
        const key: Record<string, (r: Row) => number> = { 'shortest processing': (r) => r.x[0]!, 'longest processing': (r) => -r.x[0]!, 'due date': (r) => r.x[1]!, 'least slack': (r) => r.x[1]! - r.x[0]!, 'critical ratio': (r) => r.x[1]! / r.x[0]! };
        if (/last come/.test(q.prompt.text)) return mean(delays(rows(q).reverse()));
        const f = Object.entries(key).find(([k]) => q.prompt.text.includes(k))![1];
        return mean(delays([...rows(q)].sort((a, b) => f(a) - f(b))));
      },
      'T16.weighted-average-finishing-time': (q) => {
        const cost = (line: Row[]) => total(ends(line).map((x, i) => x * line[i]!.x[1]!));
        return Math.min(...perms(rows(q)).map(cost)) / total(rows(q).map((r) => r.x[1]!));
      },
      'T16.average-number-of-jobs-in-the-shop': (q) => {
        // Count the jobs in the shop on each single day.
        const e = ends(byRule(q));
        return mean(Array.from({ length: Math.max(...e) }, (_, d) => e.filter((x) => x > d).length));
      },
      'T16.order-with-weights': (q) => {
        const cost = (line: Row[]) => total(ends(line).map((x, i) => x * line[i]!.x[1]!));
        const all = perms(rows(q)).map((p) => ({ p, c: cost(p) })).sort((a, b) => a.c - b.c);
        expect(all[0]!.c).toBeLessThan(all[1]!.c);
        return listed(all[0]!.p);
      },
      'T16.first-or-last-place': (q) => {
        const all = pairs(rows(q));
        expect(all).toHaveLength(1);
        return `Job ${all[0]!.at(q.prompt.text.includes('**first**') ? 0 : -1)!.id}`;
      },
      'T16.order-by-johnsons-rule': (q) => {
        const all = pairs(rows(q));
        expect(all).toHaveLength(1);
        return listed(all[0]!);
      },
      'T16.elapsed-time-of-an-order': (q) => walk(inOrder(rows(q), order(q))).end,
      'T16.idle-time-of-the-second-machine': (q) => walk(inOrder(rows(q), order(q))).idle[1]!,
      'T16.least-elapsed-time': (q) => best(rows(q)),
      'T16.when-three-become-two': (q) => {
        const ok = q.prompt.tables![0]!.rows.filter((r) => {
          const [a, b, c] = r.slice(1).map((s) => s.match(/\d+/g)!.map(Number));
          return Math.max(a![0]!, c![0]!) >= b![1]!;
        });
        expect(ok).toHaveLength(1);
        return `List ${ok[0]![0]}`;
      },
      'T16.order-on-three-machines': (q) => {
        const three = rows(q);
        expect(Math.max(Math.min(...three.map((r) => r.x[0]!)), Math.min(...three.map((r) => r.x[2]!)))).toBeGreaterThanOrEqual(Math.max(...three.map((r) => r.x[1]!)));
        const all = pairs(three.map((r) => ({ id: r.id, x: [r.x[0]! + r.x[1]!, r.x[1]! + r.x[2]!] })));
        expect(all).toHaveLength(1);
        expect(walk(inOrder(three, all[0]!.map((r) => r.id))).end).toBe(best(three));
        return listed(all[0]!);
      },
      'T16.least-elapsed-time-on-three-machines': (q) => best(rows(q)),
      'T16.wages-saved-by-the-best-order': (q) => (walk(rows(q)).end - best(rows(q))) * total(rs(q)),
      'T16.cost-of-idle-machines': (q) => {
        const w = walk(inOrder(rows(q), order(q)));
        expect(w.end).toBe(best(rows(q)));
        return w.idle[0]! * rs(q)[0]! + w.idle[1]! * rs(q)[1]!;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('forward and backward, first and last, and all four rules come up', () => {
    const count = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter((q) => re.test(q.prompt.text)).length;
    for (const [id, re] of [['T16.schedule-forward-or-backward', / promised /], ['T16.first-or-last-place', /\*\*first/]] as const) {
      expect(count(id, re)).toBeGreaterThan(60);
      expect(count(id, re)).toBeLessThan(140);
    }
    for (const re of [/processing time/, /due date/, /slack/, /critical ratio/]) expect(count('T16.order-under-a-rule', re)).toBeGreaterThan(20);
    for (const re of [/shortest processing/, /due date/, /slack/, /critical ratio/, /last come/, /longest processing/]) expect(count('T16.average-delay-under-a-rule', re)).toBeGreaterThan(8);
    expect(answerOf(build<McqQuestion>(templates, 'T16.first-or-last-place', 3))).toMatch(/^Job [A-E]$/);
  });
});
