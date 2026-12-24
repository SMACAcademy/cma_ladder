import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T19.pack';
import type { McqQuestion } from '@/content/types';
import { bestPlan, leastStations } from '@/engine/operations/balancing';
import { templates } from '@/generators/T/T19';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

interface Task { id: string; time: number; after: string[] }
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const tasks = (q: McqQuestion): Task[] => rows(q).map((r) => ({ id: r[0]!, time: n(r[1]), after: r[2] === '–' ? [] : r[2]!.split(', ') }));
const loads = (q: McqQuestion) => rows(q).map((r) => n(r[1]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const words = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const word = (q: McqQuestion, re: RegExp) => words.indexOf(re.exec(q.prompt.text)![1]!);
/** The rule, one second at a time: a station that is free takes the longest task that may come and ends before the bell. */
function place(list: Task[], cycle: number): string[][] {
  const out: string[][] = [];
  const done: string[] = [];
  while (done.length < list.length) {
    let clock = 0;
    const here: string[] = [];
    for (;;) {
      let pick: Task | undefined;
      for (const t of list) if (!done.includes(t.id) && t.after.every((a) => done.includes(a)) && clock + t.time <= cycle && (!pick || t.time > pick.time)) pick = t;
      if (!pick) break;
      here.push(pick.id);
      done.push(pick.id);
      clock += pick.time;
    }
    expect(here.length).toBeGreaterThan(0);
    out.push(here);
  }
  return out;
}
/** Units that leave a line in some seconds, if every station has its own unit in hand. */
const pace = (q: McqQuestion) => Math.max(...loads(q));

describe('T19 line balancing: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T19.cycle-time-for-an-output': (q) => (cap(q, /shift of (\d+) hours/) * 3600 - cap(q, /still for (\d+) minutes/) * 60) / cap(q, /make ([\d,]+)/),
      'T19.output-of-a-line': (q) => (cap(q, /in (\d+) hours/) * 3600) / pace(q),
      'T19.lowest-number-of-stations': (q) => Math.ceil((cap(q, /take (\d+) seconds/) * cap(q, /bring out (\d+) /)) / 3600 - 1e-9),
      'T19.followers-of-a-task': (q) => {
        const list = tasks(q);
        const start = /\*\*task ([A-J])\*\*/.exec(q.prompt.text)![1]!;
        const waits = (t: Task): boolean => t.after.some((a) => a === start || waits(list.find((x) => x.id === a)!));
        return list.filter(waits).length;
      },
      'T19.order-that-is-allowed': (q) => {
        const good = q.options.filter((o) => {
          const seen: string[] = [];
          return o.text.split(' – ').every((id) => { const ok = tasks(q).find((t) => t.id === id)!.after.every((a) => seen.includes(a)); seen.push(id); return ok; });
        });
        expect(good).toHaveLength(1);
        return good[0]!.text;
      },
      'T19.task-placed-next': (q) => {
        const plan = place(tasks(q), cap(q, /cycle time of (\d+)/));
        const here = /\*\*([A-J, ]+)\*\*/.exec(q.prompt.text)![1]!.split(', ');
        const station = plan.find((s) => here.every((id, i) => s[i] === id))!;
        return `Task ${station[here.length]}`;
      },
      'T19.tasks-of-a-station': (q) => place(tasks(q), cap(q, /cycle time of (\d+)/))[1]!.sort().join(', ').replace(/, (\w)$/, ' and $1'),
      'T19.stations-in-the-plan': (q) => place(tasks(q), 3600 / cap(q, /wants (\d+) /)).length,
      'T19.efficiency-of-a-line': (q) => (100 * cap(q, /takes (\d+) seconds/)) / (word(q, /has (\w+) stations/) * cap(q, /cycle time of (\d+)/)),
      'T19.balance-delay': (q) => 100 - (100 * add(loads(q))) / (pace(q) * rows(q).length),
      'T19.efficiency-of-the-plan': (q) => {
        const cycle = 3600 / cap(q, /line for (\d+) /);
        return (100 * add(tasks(q).map((t) => t.time))) / (cycle * place(tasks(q), cycle).length);
      },
      'T19.idle-seconds-for-a-unit': (q) => pace(q) * rows(q).length - add(loads(q)),
      'T19.labour-cost-of-a-unit': (q) => (word(q, /has (\w+) stations/) * rs(q)[0]!) / cap(q, /brings out (\d+) /),
      'T19.wages-for-idle-time': (q) => ((pace(q) * rows(q).length - add(loads(q))) * cap(q, /makes ([\d,]+)/) * rs(q)[0]!) / 3600,
      'T19.places-side-by-side': (q) => Math.ceil((cap(q, /takes (\d+) seconds/) * cap(q, /bring out (\d+) /)) / 3600 - 1e-9),
      'T19.output-gained-by-a-move': (q) => {
        const m = /task of (\d+) seconds is moved from station (\d) to station (\d)/.exec(q.prompt.text)!.map(Number);
        const after = loads(q).map((x, i) => x - (i + 1 === m[2] ? m[1]! : 0) + (i + 1 === m[3] ? m[1]! : 0));
        return 28_800 / Math.max(...after) - 28_800 / pace(q);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the rule never meets a tie, as no two tasks take the same time', () => {
    for (const id of ['T19.task-placed-next', 'T19.tasks-of-a-station', 'T19.stations-in-the-plan', 'T19.efficiency-of-the-plan']) {
      for (let seed = 1; seed <= 60; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(new Set(tasks(q).map((t) => t.time)).size).toBe(tasks(q).length);
        expect(q.conventions.join(' ')).toContain('No two tasks here take the same time');
      }
    }
  });

  it('a cycle of 60 seconds is called a mistake only where the cycle is another one', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const q = build<McqQuestion>(templates, 'T19.places-side-by-side', seed);
      const e = q.errors.find((x) => x.mistake.startsWith('Took a cycle of 60'));
      if (e) {
        expect(cap(q, /bring out (\d+) /)).not.toBe(60);
        expect(n(q.options.find((o) => o.id === e.value)!.text)).toBe(Math.ceil(cap(q, /takes (\d+) seconds/) / 60));
      }
    }
  });

  it('plans by the rule keep to the bounds, and the lowest number is not always reached', () => {
    const extra = Array.from({ length: 200 }, (_, i) => {
      const q = build<McqQuestion>(templates, 'T19.stations-in-the-plan', i + 1);
      const cycle = 3600 / cap(q, /wants (\d+) /);
      const plan = place(tasks(q), cycle).length;
      const low = leastStations(add(tasks(q).map((t) => t.time)), cycle);
      expect(plan).toBeGreaterThanOrEqual(bestPlan(tasks(q), cycle).length);
      expect(bestPlan(tasks(q), cycle).length).toBeGreaterThanOrEqual(low);
      return plan - low;
    });
    expect(extra.filter((x) => x === 0).length).toBeGreaterThan(20);
    expect(extra.filter((x) => x > 0).length).toBeGreaterThan(60);
  });
});
