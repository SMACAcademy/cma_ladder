/** T24: networks whose logic needs a dummy, and the question which dashed arrow a drawing still lacks. */
import { table } from '@/content/rich';
import type { Question } from '@/content/types';
import { toJobs, type Arrow, type Job } from '@/engine/operations/network';
import { computedTextTemplate, err } from '../C/costing.shared';
import type { Rng } from '../rng';
import { SHAPES, after, arrowsOf, pickProject } from './T24.networks';

type Shape = (typeof SHAPES)[number];

/** Drawings with as few dummies as their logic allows. The last one needs two. */
export const DUMMY_SHAPES: readonly Shape[] = [
  ...SHAPES.filter((s) => s.some((a) => a[2] === 'dummy')),
  [[1, 2], [1, 3], [1, 4], [2, 5], [3, 4, 'dummy'], [3, 5], [4, 6], [5, 6]],
  [[1, 2], [1, 3], [2, 4], [3, 5], [4, 5, 'dummy'], [4, 6], [5, 7], [6, 7]],
  [[1, 2], [1, 3], [2, 4, 'dummy'], [3, 4, 'dummy'], [2, 5], [4, 5], [3, 6], [5, 7], [6, 7]],
];
/** Two activities, B and C, with the same start and the same end: the dummy tells them apart. */
const TWINS: Shape = [[1, 2], [2, 3], [2, 4], [3, 4, 'dummy'], [4, 5], [4, 6], [5, 7], [6, 7]];
const ONE_MISSING = [...DUMMY_SHAPES.filter((s) => s.filter((a) => a[2] === 'dummy').length === 1), TWINS];

type Pair = readonly [number, number];
const say = (p: Pair) => `From event ${p[0]} to event ${p[1]}`;
const listed = (ids: readonly string[]) => (ids.length < 2 ? ids.join('') || 'nothing' : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`);
const withDummy = (real: readonly Arrow[], [from, to]: Pair): Job[] => toJobs([...real, { id: 'Dummy', from, to, time: 0, dummy: true }]);
/** The first activity that would wait for something else than the list says. */
const astray = (jobs: readonly Job[], want: readonly Pick<Job, 'id' | 'after'>[]) => jobs.find((j) => after(j) !== after(want.find((w) => w.id === j.id) as Job));
/** The event at which nothing goes on although it is not the last one. */
const deadEnd = (real: readonly Arrow[], [from]: Pair) => {
  const last = Math.max(...real.map((a) => a.to));
  return real.map((a) => a.to).find((e) => e !== last && e !== from && !real.some((a) => a.from === e));
};
const pairs = (last: number): Pair[] => Array.from({ length: last * last }, (_, i) => [Math.floor(i / last) + 1, (i % last) + 1] as const).filter(([a, b]) => a !== b);
const joined = (real: readonly Arrow[], [a, b]: Pair) => real.some((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a));

export const missingDummy = computedTextTemplate({
  id: 'T24.dummy-that-is-missing',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng: Rng) {
    const arrows = arrowsOf(rng.pick(ONE_MISSING), () => 1);
    const real = arrows.filter((a) => a.dummy !== true);
    const dummy = arrows.find((a) => a.dummy === true) as Arrow;
    const right: Pair = [dummy.from, dummy.to];
    const turned: Pair = [dummy.to, dummy.from];
    const jobs = toJobs(arrows);
    const last = Math.max(...real.map((a) => a.to));
    const reason = (p: Pair): string => {
      const x = astray(withDummy(real, p), jobs);
      const end = deadEnd(real, p);
      if (x) return `Then ${x.id} would wait for ${listed(x.after)}. By the list it waits for ${listed((jobs.find((j) => j.id === x.id) as Job).after)}.`;
      return `Then nothing would lead on from event ${end}.`;
    };
    const others = rng.shuffle(pairs(last).filter(([a, b]) => a < b && !(a === right[0] && b === right[1]) && !joined(real, [a, b]) && (a === right[0] || b === right[1]) && astray(withDummy(real, [a, b]), jobs) !== undefined));
    if (others.length < 2 || !astray(withDummy(real, turned), jobs)) return null;
    const waits = jobs.filter((j) => real.some((a) => a.id === j.id && a.from === right[1]));
    const before = real.filter((a) => a.to === right[0]).map((a) => a.id);
    return {
      text: `The table lists the activities of a project to ${pickProject(rng)}. It also shows how far the drawing has come: each activity is an arrow from one event to another. One dummy is still missing. Where must it run?`,
      tables: [table(['Activity', 'Comes right after', 'Arrow from event', 'Arrow to event'], jobs.map((j) => { const a = real.find((x) => x.id === j.id) as Arrow; return [j.id, after(j), String(a.from), String(a.to)]; }), 'List of activities, and the drawing so far')],
      hints: ['For each activity, look at the event from which its arrow starts. Do all the activities it waits for end there?'],
      working: [
        { title: 'What is missing', text: `${listed(waits.map((j) => j.id))} ${waits.length > 1 ? 'start' : 'starts'} from event ${right[1]} and must wait for ${listed((waits[0] as Job).after)}. But ${listed(before)} ${before.length > 1 ? 'end' : 'ends'} at event ${right[0]}.` },
        { title: 'The dummy', text: `It passes on “${listed(before)} finished” from event ${right[0]} to event ${right[1]}.` },
      ],
      explanation: `The dummy runs from the end of the work that must be finished to the start of the work that waits for it: from event ${right[0]} to event ${right[1]}.`,
      correct: say(right),
      errors: [
        err(say(turned), 'Drew the dummy the wrong way round.', reason(turned), true as const),
        ...others.slice(0, 2).map((p) => err(say(p), 'Joined the wrong events.', reason(p))),
      ],
    };
  },
  check: (q) => {
    const { real, jobs } = readDrawing(q);
    const fits = pairs(Math.max(...real.map((a) => a.to))).filter((p) => p[0] < p[1] && !joined(real, p) && !astray(withDummy(real, p), jobs) && deadEnd(real, p) === undefined);
    return fits.length === 1 ? say(fits[0] as Pair) : '';
  },
});

function readDrawing(q: Pick<Question, 'prompt'>): { real: Arrow[]; jobs: Pick<Job, 'id' | 'after'>[] } {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  return {
    real: rows.map(([id = '', , from, to]) => ({ id, from: Number(from), to: Number(to), time: 1 })),
    jobs: rows.map(([id = '', before = '']) => ({ id, after: before === 'None' ? [] : before.split(', ') })),
  };
}
