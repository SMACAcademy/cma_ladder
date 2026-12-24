import { describe, expect, it } from 'vitest';
import { PLAYGROUND, WORKERS, pack } from '@/content/T/T25.pack';
import type { McqQuestion } from '@/content/types';
import { arrowFloats } from '@/engine/operations/network';
import { SHAPES, arrowsOf } from '@/generators/T/T24.networks';
import { schedule, toJobs } from '@/engine/operations/network';
import { templates } from '@/generators/T/T25';
import { makeRng } from '@/generators/rng';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { change, length, spare, starts, target, works } from './T24.kit';
import { bars, fast, plans, top } from './T25.kit';

const many = (id: string, count = 200) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));
const money = (q: McqQuestion, re: RegExp) => n(re.exec(q.prompt.text)![1]!);

describe('T25 floats and crashing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T25.total-float-from-times': (q) => {
        const [es, t, lf] = [cap(q, /start after (\d+)/), cap(q, /takes (\d+)/), cap(q, /finished after (\d+)/)];
        return lf - (es + t);
      },
      'T25.total-float-in-a-network': (q) => spare(works(q), target(q)),
      'T25.float-after-a-delay-before-it': (q) => {
        const ws = works(q);
        const [, p, late] = /Now ([A-J]) takes (\d+)/.exec(q.prompt.text)!;
        expect(spare(ws, target(q))).toBe(cap(q, /total float of (\d+)/));
        const now = change(ws, p!, Number(late));
        // The delay by itself does not touch the end of the project.
        expect(length(now)).toBe(length(ws));
        return spare(now, target(q));
      },
      'T25.free-float-before-two-others': (q) => Math.min(at(q, 'G', 1), at(q, 'H', 1)) - cap(q, /start after (\d+)/) - cap(q, /and takes (\d+)/),
      'T25.free-float-in-a-network': (q) => {
        // Delay the activity until some other activity has to start later.
        const ws = works(q);
        const calm = (d: number) => {
          const [a, b] = [starts(ws), starts(change(ws, target(q), d))];
          return ws.every((w) => a[w.id] === b[w.id]);
        };
        let d = 0;
        while (calm(d + 1)) d += 1;
        return d;
      },
      'T25.independent-float-from-event-times': (q) => at(q, '7', 1) - at(q, '4', 2) - cap(q, /4–7 takes (\d+)/),
      'T25.three-floats-of-an-activity': (q) => {
        const t = cap(q, /4–7 takes (\d+)/);
        const w = (a: number, b: number) => at(q, '7', b) - at(q, '4', a) - t;
        return `Total ${w(1, 2)}, free ${w(1, 1)}, independent ${w(2, 1)}`;
      },
      'T25.most-workers-on-one-day': (q) => top(bars(q)),
      'T25.peak-after-moving-one-activity': (q) => {
        const bs = bars(q);
        const end = cap(q, /takes (\d+) days/);
        expect(Math.max(...bs.map((b) => b.start + b.time))).toBe(end);
        const d = bs.find((b) => b.id === target(q))!;
        return Math.min(...Array.from({ length: end - d.start - d.time + 1 }, (_, k) => top(bs.map((b) => (b === d ? { ...b, start: b.start + k } : b)))));
      },
      'T25.cost-of-one-day-saved': (q) => (at(q, 'As fast as possible', 2) - at(q, 'Normal', 2)) / (at(q, 'Normal', 1) - at(q, 'As fast as possible', 1)),
      'T25.activity-to-shorten-first': (q) => {
        const ws = fast(q);
        const useful = ws.filter((w) => w.most > 0 && length(change(ws, w.id, -1)) < length(ws)).sort((a, b) => a.slope - b.slope);
        // One single cut is also the cheapest of all ways to save a day.
        expect(plans(ws).get(length(ws) - 1)).toBe(useful[0]!.slope);
        return `Activity ${useful[0]!.id}`;
      },
      'T25.cost-of-some-days-on-one-path': (q) => {
        expect(length(works(q))).toBe(cap(q, /project takes (\d+)/));
        return plans(fast(q)).get(cap(q, /finished in (\d+) days/))!;
      },
      'T25.cost-when-two-paths-are-critical': (q) => plans(fast(q)).get(cap(q, /finishing it in (\d+) days/))!,
      'T25.least-total-cost-from-a-table': (q) => Math.min(...q.prompt.tables![0]!.rows.map((r) => Number(r[0]) * money(q, /Indirect costs are (₹ ?[\d,]+)/) + n(r[1]!))),
      'T25.best-duration-of-a-project': (q) => {
        const day = money(q, /Indirect costs are (₹ ?[\d,]+)/);
        const totals = [...plans(fast(q))].map(([d, c]) => [d, c + d * day] as const).sort((a, b) => a[1] - b[1]);
        expect(totals[0]![1]).toBeLessThan(totals[1]![1]);
        return totals[0]![0];
      },
    },
  });
  intermediateChecks(templates, pack);

  it('floats by events and by predecessors agree in every shape', () => {
    for (const [i, shape] of SHAPES.entries()) for (let seed = 1; seed <= 40; seed += 1) {
      const rng = makeRng(`${i}-${seed}`);
      const arrows = arrowsOf(shape, () => rng.int(2, 12));
      const rows = schedule(toJobs(arrows)).rows;
      for (const f of arrowFloats(arrows).filter((x) => x.id !== 'Dummy')) {
        const r = rows.find((x) => x.id === f.id)!;
        expect([f.total, f.free], `${i} ${seed} ${f.id}`).toEqual([r.total, r.free]);
      }
    }
  });

  it('the working of a daily need names exactly the activities under way on each day', () => {
    for (const q of many('T25.most-workers-on-one-day')) {
      const bs = bars(q);
      for (const w of q.working) {
        const [from, to] = w.title!.match(/\d+/g)!.map(Number);
        for (let day = from!; day <= (to ?? from!); day += 1) {
          const on = bs.filter((b) => b.start < day && day <= b.start + b.time);
          expect(w.text).toBe(`${on.map((b) => `${b.id} ${b.need}`).join(' + ')}${on.length > 1 ? ` = ${on.reduce((a, b) => a + b.need, 0)}` : ''}`);
        }
      }
    }
  });

  it('a wrong duration can be reached, or its feedback says why not', () => {
    for (const q of many('T25.best-duration-of-a-project')) expect(JSON.stringify(q.options)).not.toMatch(/No further day can be saved/);
  });

  it('an independent float in a question of choice is never below zero, so no rule for that is needed', () => {
    for (const q of many('T25.independent-float-from-event-times')) expect(Number(answerOf(q))).toBeGreaterThanOrEqual(0);
    for (const q of many('T25.three-floats-of-an-activity')) for (const o of q.options) expect(o.text).not.toMatch(/−/);
  });

  it('advice does not repeat before twelve cases', () => {
    expect(new Set(many('T25.advice-on-time-and-money', 400).map((q) => q.prompt.text)).size).toBeGreaterThanOrEqual(12);
  });

  it('with 8 workers the playground of the lesson takes 19 days, and with 9 it takes 16', () => {
    // Every plan is tried, one activity after another.
    const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const before: Record<string, string> = { A: '', B: '', C: 'A', D: 'B', E: 'B', F: 'CD', G: 'E' };
    const time = Object.fromEntries(PLAYGROUND.map((a) => [a.id, a.time]));
    const possible = (cap: number, end: number, i = 0, at: Record<string, number> = {}): boolean => {
      const x = ids[i];
      if (!x) return true;
      for (let s = Math.max(0, ...[...before[x]!].map((b) => at[b]! + time[b]!)); s + time[x]! <= end; s += 1) {
        const fits = Array.from({ length: time[x]! }, (_, d) => s + d).every((d) => WORKERS[x]! + Object.keys(at).filter((y) => at[y]! <= d && d < at[y]! + time[y]!).reduce((n, y) => n + WORKERS[y]!, 0) <= cap);
        if (fits && possible(cap, end, i + 1, { ...at, [x]: s })) return true;
      }
      return false;
    };
    expect([possible(8, 18), possible(8, 19), possible(9, 16), possible(8, 16)]).toEqual([false, true, true, false]);
  });

  it('the best duration is now the shortest one, now an earlier stop', () => {
    let shortest = 0;
    for (const q of many('T25.best-duration-of-a-project')) if (Math.min(...plans(fast(q)).keys()) === Number(q.options.find((o) => o.id === q.answer)!.text)) shortest += 1;
    expect(shortest).toBeGreaterThan(5);
    expect(shortest).toBeLessThan(110);
  });
});
