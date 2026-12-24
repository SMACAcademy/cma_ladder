import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N10.pack';
import type { McqQuestion } from '@/content/types';
import { fewestDummies } from '@/engine/operations/projectPlan';
import { toJobs, type Arrow } from '@/engine/operations/network';
import { ALL_DUMMY, ONE_DUMMY, OVERLAPS, dummiesIn } from '@/generators/N/N10.shared';
import { arrowsOf } from '@/generators/T/T24.networks';
import { templates } from '@/generators/N/N10';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const find = (q: McqQuestion, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
const word = (q: McqQuestion, re: RegExp) => re.exec(q.prompt.text)![1]!;
interface Node { id: string; time: number; after: string[] }
const list = (q: McqQuestion): Node[] => q.prompt.tables![0]!.rows.map(([id, after, time]) => ({ id: id!, time: Number(time), after: after === 'None' ? [] : after!.split(', ') }));
/** The length of the project by growing all chains one activity at a time. */
function duration(jobs: readonly Node[], skip?: string): number {
  let best = 0;
  const grow = (id: string, so: number) => {
    const j = jobs.find((x) => x.id === id)!;
    if (id === skip) return;
    const now = so + j.time;
    const next = jobs.filter((x) => x.after.includes(id));
    if (next.length === 0) best = Math.max(best, now);
    next.forEach((x) => grow(x.id, now));
  };
  jobs.filter((j) => j.after.length === 0).forEach((j) => grow(j.id, 0));
  return best;
}
interface Line { id: string; from: number; to: number; time: number }
const lines = (q: McqQuestion): Line[] => q.prompt.tables![0]!.rows.map(([id, from, to, time]) => ({ id: id!, from: Number(from), to: Number(to), time: Number(time) }));
/** Earliest times by raising every event until nothing changes; latest times by lowering in the same way. */
function events(xs: readonly Line[]) {
  const last = Math.max(...xs.map((x) => x.to));
  const early = Array.from({ length: last + 1 }, () => 0);
  for (let i = 0; i <= last; i++) for (const x of xs) early[x.to] = Math.max(early[x.to]!, early[x.from]! + x.time);
  const late = Array.from({ length: last + 1 }, () => early[last]!);
  for (let i = 0; i <= last; i++) for (const x of xs) late[x.from] = Math.min(late[x.from]!, late[x.to]! - x.time);
  return { early, late };
}
const known = new Map<string, number>();
/** The brute force of the engine, once for each structure: jobs are renamed by what stands before and after them. */
function dummiesNeeded(jobs: readonly { id: string; after: string[] }[]): number {
  const back = (id: string): string => `(${jobs.find((j) => j.id === id)!.after.map(back).sort().join('')})`;
  const on = (id: string): string => `(${jobs.filter((j) => j.after.includes(id)).map((j) => on(j.id) + back(j.id)).sort().join('')})`;
  const order = [...jobs].sort((a, b) => `${back(a.id)}${on(a.id)}`.localeCompare(`${back(b.id)}${on(b.id)}`)).map((j) => j.id);
  const name = (id: string) => `J${order.indexOf(id)}`;
  const same = order.map((id) => ({ id: name(id), after: jobs.find((j) => j.id === id)!.after.map(name).sort() }));
  const key = JSON.stringify(same);
  if (!known.has(key)) known.set(key, fewestDummies(same));
  return known.get(key)!;
}
const unit = (q: McqQuestion) => (/weeks/.test(JSON.stringify(q)) ? 'week' : 'day');
const spell = (n: number, q: McqQuestion) => `${n} ${unit(q)}${n === 1 ? '' : 's'}`;

describe('N10 networks: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N10.fewest-dummies': (q) => ['None', 'One', 'Two', 'Three'][dummiesNeeded(q.prompt.tables![0]!.rows.map(([id, after]) => ({ id: id!, after: after === 'None' ? [] : after!.split(', ') })))]!,
      'N10.waits-for-through-dummies': (q) => {
        const xs = lines(q);
        const at = new Set([xs.find((x) => x.id === word(q, /activity (\w)\?/))!.from]);
        for (let i = 0; i < 5; i++) for (const x of xs) if (x.id === 'Dummy' && at.has(x.to)) at.add(x.from);
        const ids = xs.filter((x) => x.id !== 'Dummy' && at.has(x.to)).map((x) => x.id).sort();
        return ids.length === 1 ? `Only ${ids[0]}` : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`;
      },
      'N10.days-until-another-path-is-critical': (q) => { const jobs = list(q); return duration(jobs) - duration(jobs, word(q, /\*\*(\w)\*\*/)); },
      'N10.latest-time-where-a-dummy-leaves': (q) => events(lines(q)).late[find(q, /event (\d+)/)]!,
      'N10.float-from-free-float-and-slack': (q) => { const free = find(q, /free float of (\d+)/); return /\*\*total/.test(q.prompt.text) ? free + find(q, /head event (\d+)/) : free - find(q, /tail event is (\d+)/); },
      'N10.time-worked-back-from-a-float': (q) => {
        const [a, b] = q.prompt.tables![0]!.rows.map((r) => r.map(Number)) as [number[], number[]];
        const kind = word(q, /its (\w+) float/);
        return (kind === 'total' ? b[2]! : b[1]!) - (kind === 'independent' ? a[2]! : a[1]!) - find(q, /known to be (\d+)/);
      },
      'N10.float-in-a-network-with-dummies': (q) => {
        const xs = lines(q);
        const x = xs.find((y) => y.id === word(q, /of activity (\w)/))!;
        const { early, late } = events(xs);
        const kind = word(q, /\*\*(\w+)\*\*/);
        return kind === 'interfering' ? late[x.to]! - early[x.to]! : early[x.to]! - (kind === 'free' ? early : late)[x.from]! - x.time;
      },
      'N10.who-feels-the-delay': (q) => {
        const [total, free] = q.prompt.tables![0]!.rows.map((r) => Number(r[1])) as [number, number];
        const d = find(q, /takes (\d+)/);
        return d <= free ? 'No other work has to move' : d <= total ? 'Later work must move, but the project ends on time' : `The project ends ${spell(d - total, q)} late`;
      },
      'N10.two-delays-in-one-project': (q) => {
        const jobs = list(q);
        const [, x, a, y, b] = /\*\*(\w)\*\* will take (\d+) \w+ longer and activity \*\*(\w)\*\* (\d+)/.exec(q.prompt.text)!;
        const plus = (id: string, d: string) => (j: Node) => (j.id === id ? { ...j, time: j.time + Number(d) } : j);
        expect(duration(jobs.map(plus(x!, a!)))).toBe(duration(jobs));
        expect(duration(jobs.map(plus(y!, b!)))).toBe(duration(jobs));
        const late = duration(jobs.map(plus(x!, a!)).map(plus(y!, b!))) - duration(jobs);
        return late === 0 ? 'On time' : `${spell(late, q)} late`;
      },
      'N10.end-seen-at-a-review': (q) => {
        const today = find(q, /end of day (\d+)/);
        const jobs = q.prompt.tables![0]!.rows.map(([id, after, time, state]) => {
          const [share, spent] = [...state!.matchAll(/\d+/g)].map(Number);
          const left = state === 'Finished' ? 0 : share ? Math.round(spent! / (share / 100) - spent!) : Number(time);
          return { id: id!, time: left, after: after === 'None' ? [] : after!.split(', ') };
        });
        return today + duration(jobs);
      },
      'N10.time-to-win-back': (q) => {
        const left = find(q, /over after (\d+)/) - find(q, /review, (\d+)/);
        const s = q.prompt.tables![0]!.rows.filter((r) => Number(r[1]) > left).map((r) => `${spell(Number(r[1]) - left, q)} on ${r[0]}`).join(', ');
        return s;
      },
      'N10.which-gets-the-machine-first': (q) => {
        const jobs = list(q);
        const [x, y] = [...q.prompt.text.matchAll(/\*\*(\w)\*\*/g)].map((m) => m[1]!) as [string, string];
        const link = (a: string, b: string) => duration(jobs.map((j) => (j.id === b ? { ...j, after: [...j.after, a] } : j)));
        const [p, r] = [link(x, y), link(y, x)];
        expect(p).not.toBe(r);
        expect(Math.min(p, r)).toBeGreaterThan(duration(jobs));
        return p < r ? `${x} first, ${spell(p, q)}` : `${y} first, ${spell(r, q)}`;
      },
      'N10.move-that-keeps-the-limit': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => ({ id: r[0]!, s: Number(r[1]), t: Number(r[2]), n: Number(r[3]), f: Number(r[4]) }));
        const limit = find(q, /has (\d+) workers/);
        const end = Math.max(...rows.map((r) => r.s + r.t));
        const fits = q.options.filter((o) => {
          const [, id, start] = /Start (\w) after day (\d+)/.exec(o.text)!;
          const now = rows.map((r) => (r.id === id ? { ...r, late: Number(start) - r.s, s: Number(start) } : { ...r, late: 0 }));
          const need = Array.from({ length: 40 }, (_, d) => now.filter((r) => r.s <= d && d < r.s + r.t).reduce((a, r) => a + r.n, 0));
          return Math.max(...need) <= limit && now.every((r) => r.late <= r.f) && Math.max(...now.map((r) => r.s + r.t)) <= end;
        });
        expect(fits).toHaveLength(1);
        return fits[0]!.text;
      },
      'N10.use-of-a-steady-team': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => ({ d: Number(/to (\d+)/.exec(r[0]!)![1]) - Number(/^(\d+)/.exec(r[0]!)![1]) + 1, n: Number(r[1]) }));
        const [work, days] = [rows.reduce((a, r) => a + r.d * r.n, 0), rows.reduce((a, r) => a + r.d, 0)];
        return Math.round((100 * work) / days / Math.max(...rows.map((r) => r.n)));
      },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('no shape has a dummy too many, and floats by events and by followers agree where they are asked', () => {
    for (const s of [...ALL_DUMMY, ...ONE_DUMMY]) expect(fewestDummies(toJobs(arrowsOf(s, () => 1))), JSON.stringify(s)).toBe(dummiesIn(s));
    for (const s of OVERLAPS) {
      const xs: Arrow[] = arrowsOf(s, () => 1);
      const last = Math.max(...xs.map((a) => a.to));
      for (const a of xs) if (a.to !== last) expect(xs.some((b) => b.from === a.to && b.dummy !== true)).toBe(true);
    }
  });

  it('no answer comes up all the time', () => {
    for (const id of ['N10.fewest-dummies', 'N10.who-feels-the-delay', 'N10.two-delays-in-one-project', 'N10.time-to-win-back']) {
      const all = many(id).map((q) => answerOf(q).replace(/\d+/g, 'n'));
      const most = Math.max(...[...new Set(all)].map((a) => all.filter((x) => x === a).length));
      expect(most / all.length, id).toBeLessThan(0.62);
    }
    // The activity that can start first is not always the right one to begin with.
    const orders = many('N10.which-gets-the-machine-first').map((q) => /could start sooner/.test(q.explanation));
    expect(orders.filter(Boolean).length).toBeGreaterThan(10);
  });

  it('text: one day is a day', () => {
    for (const t of templates) for (const q of many(t.id).slice(0, 60)) expect(JSON.stringify(q), q.id).not.toMatch(/\b1 (days|weeks)\b/);
  });
});
