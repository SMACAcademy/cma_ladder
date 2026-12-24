/**
 * T24 figure templates: paths, earliest and latest times, dummies and faults in a drawing, and the end of the project
 * when a time changes. Each `check` reads the printed table again and works by listing paths, not by the two passes.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { criticalPaths, eventPathTime, eventPaths, jobPaths, pathTime, toJobs, type Arrow, type Job } from '@/engine/operations/network';
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { computedTextTemplate, err, figureTemplate, grab, sum, val } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';
import { missingDummy } from './T24.drawn';
import { FINISH_START, NO_DUMMY, SHAPES, START_ZERO, arrowTable, draw, eventPath, jobPath, jobTable, lateAndEarly, oneOf, pickProject, pickUnit, readArrows, readJobs, rowOf, schedule, span } from './T24.networks';

/** Whole numbers of days or weeks that may stand one apart. A wrong option that needs a half shows it. */
export const TIMES: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };

const distinct = (xs: readonly number[]) => new Set(xs).size === xs.length;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const listed = (ids: readonly string[]) => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`);
const long = (jobs: readonly Job[], p: readonly string[]) => pathTime(jobs, p);

// ---------------------------------------------------------------- c1: events and what comes before

const degree = (arrows: readonly Arrow[]) => {
  const events = [...new Set(arrows.flatMap((a) => [a.from, a.to]))];
  return {
    merges: events.filter((e) => arrows.filter((a) => a.to === e).length > 1),
    bursts: events.filter((e) => arrows.filter((a) => a.from === e).length > 1),
    events,
  };
};
const pairLine = (m: number, b: number) => `Event ${m} is a merge event, and event ${b} is a burst event`;
const mergeBurst = computedTextTemplate({
  id: 'T24.merge-and-burst-events',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const u = pickUnit(rng);
    const arrows = draw(rng, NO_DUMMY);
    const { merges, bursts, events } = degree(arrows);
    const right = rng.pick(merges.flatMap((m) => bursts.filter((b) => b !== m).map((b) => [m, b] as const)));
    const wrong = (m: number, b: number) => m !== b && !(merges.includes(m) && bursts.includes(b));
    const turned = [right[1], right[0]] as const;
    const pool = events.flatMap((m) => events.filter((b) => wrong(m, b)).map((b) => [m, b] as const));
    const key = wrong(...turned) ? turned : rng.pick(pool);
    const rest = rng.shuffle(pool.filter((p) => p !== key && !(p[0] === key[0] && p[1] === key[1]))).slice(0, 2);
    const why = `Merge events, with two or more arrows coming in: ${listed(merges.map(String))}. Burst events, with two or more going out: ${listed(bursts.map(String))}.`;
    return {
      text: `The table lists the activities of a project to ${pickProject(rng)}. Each is named by the event where it starts and the event where it ends. Which statement about the events is correct?`,
      tables: [arrowTable(arrows, u)],
      hints: ['Count how often an event stands on the right of a name, and how often on the left.'],
      working: [{ title: 'Arrows coming in', text: merges.length === 1 ? `Two or more activities end at event ${merges[0]}.` : `Two or more activities end at each of the events ${listed(merges.map(String))}.` }, { title: 'Arrows going out', text: bursts.length === 1 ? `Two or more activities start from event ${bursts[0]}.` : `Two or more activities start from each of the events ${listed(bursts.map(String))}.` }],
      explanation: why,
      correct: pairLine(...right),
      errors: [
        err(pairLine(...key), key === turned ? 'Exchanged the two terms.' : 'Did not count the arrows at each event.', key === turned ? 'Paths merge where arrows come in, and burst apart where they go out.' : why, true),
        ...rest.map((p) => err(pairLine(...p), 'Did not count the arrows at each event.', why)),
      ],
    };
  },
  check: (q) => {
    const { merges, bursts } = degree(readArrows(q));
    const hits = q.options.filter((o) => {
      const [, m, b] = /^Event (\d+) .* event (\d+) /.exec(o.text) as unknown as [string, string, string];
      return merges.includes(Number(m)) && bursts.includes(Number(b));
    });
    return hits.length === 1 ? at(hits, 0).text : '';
  },
});

const ancestors = (jobs: readonly Job[], id: string): string[] => {
  const j = jobs.find((x) => x.id === id) as Job;
  return [...new Set(j.after.flatMap((p) => [p, ...ancestors(jobs, p)]))].sort();
};
const allBefore = computedTextTemplate({
  id: 'T24.all-that-comes-before',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const target = rng.pick(jobs.filter((j) => j.after.length > 0 && ancestors(jobs, j.id).length > j.after.length && ancestors(jobs, j.id).length < jobs.length - 1));
    const right = ancestors(jobs, target.id);
    const others = jobs.map((j) => j.id).filter((x) => x !== target.id && !right.includes(x));
    const far = right.filter((x) => !target.after.includes(x));
    const say = (xs: readonly string[]) => (xs.length === 1 ? `Only ${xs[0]}` : listed([...xs].sort()));
    const extra = others.filter((x) => x < target.id);
    const wrong = [[...right, rng.pick(extra.length > 0 ? extra : others)], jobs.map((j) => j.id).filter((x) => x < target.id), right.filter((x) => x !== rng.pick(far)), right.filter((x) => x !== at(target.after, 0))];
    const why = `${target.id} comes right after ${listed(target.after)}. Before that, ${listed(far)} must be finished too.`;
    return {
      text: `A firm plans to ${pickProject(rng)}. Which activities must be finished before activity **${target.id}** can start?`,
      tables: [jobTable(jobs, u)],
      hints: ['The table names only what comes right before. Go back from there, line by line.'],
      working: [{ title: 'Right before', text: `${target.id} waits for ${listed(target.after)}.` }, { title: 'Further back', text: `These in turn wait for ${listed(far)}.` }],
      explanation: why,
      correct: say(right),
      errors: [
        err(say(target.after), 'Took only the activities named in the line.', why, true),
        err(say(wrong[0] as string[]), 'Counted an activity that may run at the same time.', why),
        err(say(wrong[1] as string[]), 'Went by the alphabet.', 'The letters are only names. What counts is the column of activities that come before.'),
        err(say(wrong[2] as string[]), 'Left out an activity further back.', why),
        err(say(wrong[3] as string[]), 'Left out an activity that comes right before.', why),
      ].filter((e, _, all) => all.findIndex((x) => x.value === e.value) === all.indexOf(e)),
    };
  },
  check: (q) => {
    const jobs = readJobs(q);
    const id = /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '';
    const before = jobs.map((j) => j.id).filter((x) => x !== id && jobPaths(jobs).some((p) => p.includes(id) && p.indexOf(x) >= 0 && p.indexOf(x) < p.indexOf(id)));
    return before.length === 1 ? `Only ${before[0]}` : listed(before.sort());
  },
});

// ---------------------------------------------------------------- c2: faults in a drawing

type Link = readonly [number, number];
const FAULT = {
  loop: 'It has a loop, so some activities wait for one another',
  dead: 'It has a dead end, from which no arrow leads on to the last event',
  starts: 'It has a second starting event, which no arrow leads to',
  twin: 'It has two activities that run between the same two events',
} as const;
type FaultKind = keyof typeof FAULT;
const WHAT: Record<FaultKind, string> = {
  loop: 'In a loop you come back to an event by following the arrows.',
  dead: 'At a dead end an arrow comes in and none goes out, though the event is not the last one.',
  starts: 'Only the first event may have no arrow coming in.',
  twin: 'Two activities with the same pair of events cannot be told apart by their numbers.',
};
function faultsOf(links: readonly Link[]): FaultKind[] {
  const events = [...new Set(links.flat())];
  const [first, last] = [Math.min(...events), Math.max(...events)];
  const reach = (from: number, seen: Set<number> = new Set()): Set<number> => {
    for (const [a, b] of links) if (a === from && !seen.has(b)) { seen.add(b); reach(b, seen); }
    return seen;
  };
  const out: FaultKind[] = [];
  if (events.some((e) => reach(e).has(e))) out.push('loop');
  if (events.some((e) => e !== last && !links.some(([a]) => a === e))) out.push('dead');
  if (events.some((e) => e !== first && !links.some(([, b]) => b === e))) out.push('starts');
  if (new Set(links.map(String)).size < links.length) out.push('twin');
  return out;
}
const linksOf = (q: Pick<McqQuestion, 'prompt'>): Link[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]), Number(r[2])] as const);
const faultInDrawing = computedTextTemplate({
  id: 'T24.fault-in-a-drawing',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const base: Link[] = rng.pick(NO_DUMMY).map(([a, b]) => [a, b] as const);
    const last = Math.max(...base.flat());
    const kind = rng.pick(Object.keys(FAULT) as FaultKind[]);
    const shift = (k: number): Link[] => base.map(([a, b]) => [a >= k ? a + 1 : a, b >= k ? b + 1 : b] as const);
    let links: Link[];
    let where: string;
    if (kind === 'twin') {
      const t = rng.pick(base);
      links = [...base, t];
      where = `Two activities run from event ${t[0]} to event ${t[1]}. One of them should end at an event of its own, joined on by a dummy.`;
    } else if (kind === 'loop') {
      const [a, b] = rng.pick(base.filter(([x, y]) => x > 1 && y < last));
      const c = base.find(([x, y]) => x === b && y < last)?.[1];
      links = [...base, [c ?? b, a] as const];
      where = `From event ${a} the arrows lead on to event ${c ?? b}, and from there back to event ${a}. Nothing in this ring could ever start.`;
    } else {
      const k = rng.int(3, last);
      if (kind === 'dead') {
        const from = rng.int(2, k - 1);
        links = [...shift(k), [from, k] as const];
        where = `An arrow leads to event ${k}, and none leads away from it. Its activity should run on to the event that waits for it, or to the last one.`;
      } else {
        links = [...shift(k), [k, rng.int(k + 1, last + 1)] as const];
        where = `No arrow leads to event ${k}. An activity that waits for nothing should start from event 1.`;
      }
    }
    links = [...links].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    if (faultsOf(links).join() !== kind) return null;
    const others = rng.shuffle((Object.keys(FAULT) as FaultKind[]).filter((k) => k !== kind));
    return {
      text: `A trainee has drawn the network of a project to ${pickProject(rng)}. The table gives the two events of each arrow. What is wrong with the drawing?`,
      tables: [table(['Activity', 'From event', 'To event'], links.map(([a, b], i) => ['ABCDEFGHIJKL'.charAt(i), String(a), String(b)]))],
      hints: ['Follow the arrows from event 1. Then check which events have no arrow coming in, or none going out.'],
      working: [{ title: 'Where the fault lies', text: where }],
      explanation: `${FAULT[kind]}. ${where}`,
      correct: FAULT[kind],
      errors: others.map((k, i) => err(FAULT[k], 'Named a fault that this drawing does not have.', WHAT[k], i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const found = faultsOf(linksOf(q));
    return found.length === 1 ? FAULT[at(found, 0)] : '';
  },
});

// ---------------------------------------------------------------- c3: dummies

/** Small projects as 'activity: what it waits for'. The first group cannot be drawn with arrows unless a dummy is used. */
const NEEDS: readonly string[] = ['S:P,Q R:P', 'S:Q R:P,Q', 'R:P S:P T:R,S', 'S:P,Q T:Q,R', 'R:P,Q S:R', 'R:P S:P,Q T:R', 'Q:P R:P S:Q,R'];
const CLEAR: readonly string[] = ['R:P S:Q T:R,S', 'R:P S:P T:R', 'R:P S:Q,R', 'Q:P R:Q S:P', 'R:P S:R T:Q,S', 'Q:P R:P S:Q T:R', 'Q:P R:Q S:R T:P', 'R:P T:Q,R S:P'];
const parse = (s: string): { id: string; after: string[] }[] => s.split(' ').map((x) => ({ id: x.charAt(0), after: x.slice(2).split(',') }));
const spell = (lines: readonly { id: string; after: readonly string[] }[]) => lines.map((l) => `${l.id} after ${listed([...l.after].sort())}`).join('; ');
/** A dummy is needed if two activities wait for things in part the same, or if two run side by side from start to end. */
function needsDummy(text: string): boolean {
  const lines = text.split('; ').map((x) => ({ id: x.charAt(0), after: x.slice(8).split(/, | and /) }));
  const ids = [...new Set(lines.flatMap((l) => [l.id, ...l.after]))];
  const before = (x: string) => lines.find((l) => l.id === x)?.after ?? [];
  const next = (x: string) => lines.filter((l) => l.after.includes(x)).map((l) => l.id).sort().join();
  return ids.some((x) => ids.some((y) => {
    if (x >= y) return false;
    const [a, b] = [before(x), before(y)];
    const same = [...a].sort().join() === [...b].sort().join();
    return (!same && a.some((z) => b.includes(z))) || (same && next(x) === next(y));
  }));
}
const DUMMY_ASK = {
  needs: 'Which of these projects **cannot** be drawn without a dummy?',
  clear: 'Three of these projects need a dummy. Which one can be drawn **without** any?',
};
const dummyNeeded = computedTextTemplate({
  id: 'T24.project-that-needs-a-dummy',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const ask = rng.pick(['needs', 'clear'] as const);
    const rename = (s: string) => {
      const swap = rng.pick([['P', 'Q'], ['R', 'S'], ['P', 'P']] as const);
      const f = (x: string) => (x === swap[0] ? swap[1] : x === swap[1] ? swap[0] : x);
      return spell(parse(s).map((l) => ({ id: f(l.id), after: l.after.map(f) })).sort((a, b) => a.id.localeCompare(b.id)));
    };
    const [good, bad] = ask === 'needs' ? [NEEDS, CLEAR] : [CLEAR, NEEDS];
    const correct = rename(rng.pick(good));
    const wrong = [...new Set(rng.shuffle(bad).map(rename))].slice(0, 3);
    if (needsDummy(correct) !== (ask === 'needs') || wrong.length < 3 || wrong.some((w) => needsDummy(w) === (ask === 'needs')) || wrong.every((w) => w.split(';').length !== correct.split(';').length)) return null;
    const rule = 'A dummy is needed when two activities wait for sets that are in part the same, or when two activities would run between the same two events.';
    return {
      text: `Activities are drawn as arrows between events. An activity for which nothing is said can start at once, and each project ends when all its activities are finished.\n\n${DUMMY_ASK[ask]}`,
      conventions: ['Every project has one first event and one last event.', 'Each project has only the activities that its line names.'],
      hints: ['Look for two activities that share some, but not all, of what they wait for. Then look for twins with the same start and the same end.'],
      working: [{ title: 'The test', text: rule }, { title: 'The answer', text: ask === 'needs' ? `“${correct}” fails the test.` : `“${correct}” passes the test. Each of the others fails it.` }],
      explanation: `${rule} ${ask === 'needs' ? 'Only this project has such a pair.' : 'Only this project has no such pair.'}`,
      correct,
      errors: wrong.map((w, i) => err(w, ask === 'needs' ? 'Saw a need for a dummy where there is none.' : 'Missed the need for a dummy.', ask === 'needs' ? 'Here arrows alone show who waits for whom.' : rule, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const want = q.prompt.text.includes(DUMMY_ASK.needs);
    const hits = q.options.filter((o) => needsDummy(o.text) === want);
    return hits.length === 1 ? at(hits, 0).text : '';
  },
});

// ---------------------------------------------------------------- c4: paths

const durationByPaths = figureTemplate({
  id: 'T24.duration-from-the-paths',
  conceptId: 'c4',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const arrows = draw(rng, [SHAPES[0], SHAPES[1], SHAPES[2], SHAPES[5]] as (typeof SHAPES)[number][]);
    const paths = eventPaths(arrows).map((p) => ({ p, t: eventPathTime(arrows, p) })).sort((a, b) => b.t - a.t);
    const times = paths.map((x) => x.t);
    if (!distinct(times)) return null;
    const answer = at(times, 0);
    return {
      text: `The table gives the activities of a project to ${pickProject(rng)}. Each is named by its two events. What is the shortest time, in ${u}, in which the whole project can be finished?`,
      tables: [arrowTable(arrows, u)],
      conventions: ['Activities on different paths can be done at the same time.'],
      hints: ['List every way from event 1 to the last event. Add up the times along each.'],
      working: paths.map((x) => ({ title: `Path ${eventPath(x.p)}`, text: `${x.p.slice(1).map((e, i) => arrows.find((a) => a.from === x.p[i] && a.to === e)?.time).join(' + ')} = ${x.t}` })),
      explanation: `The project is finished only when its longest path is. That is ${eventPath(at(paths, 0).p)}, with ${span(answer, u)}. It is the critical path.`,
      answer,
      errors: [
        err(at(times, times.length - 1), 'Took the shortest path.', 'All paths must be finished, so the longest one decides.', true),
        err(at(times, 1), 'Missed the longest path.', `Path ${eventPath(at(paths, 0).p)} takes ${span(answer, u)}.`),
        err(sum(arrows.map((a) => a.time)), 'Added up all the activities.', 'Activities on different paths run side by side.'),
        err(Math.round(sum(times) / times.length), 'Took the average of the paths.', 'The project waits for its longest path, not for an average one.'),
      ],
    };
  },
  check: (q) => {
    const arrows = readArrows(q);
    return Math.max(...eventPaths(arrows).map((p) => eventPathTime(arrows, p)));
  },
});

/** Shapes with four or five paths. */
const WIDE: (typeof SHAPES)[number][] = [SHAPES[6], SHAPES[7], [[1, 2], [1, 3], [2, 4], [2, 5], [3, 5], [4, 6], [5, 6], [5, 7], [6, 7]]] as (typeof SHAPES)[number][];
const criticalPath = computedTextTemplate({
  id: 'T24.critical-path-of-a-project',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng, WIDE));
    const paths = jobPaths(jobs).map((p) => ({ p, t: long(jobs, p) })).sort((a, b) => b.t - a.t);
    if (!distinct(paths.slice(0, 2).map((x) => x.t))) return null;
    const [best, second] = paths as [{ p: string[]; t: number }, { p: string[]; t: number }];
    const most = [...paths].sort((a, b) => b.p.length - a.p.length)[0] as { p: string[]; t: number };
    const why = (x: { p: string[]; t: number }) => `${jobPath(x.p)} takes ${span(x.t, u)}, and ${jobPath(best.p)} takes ${best.t}.`;
    return {
      text: `A firm plans to ${pickProject(rng)}. Which is the critical path of the project?`,
      tables: [jobTable(jobs, u)],
      hints: ['Start from each activity that comes after nothing, and follow the work to the end.'],
      working: paths.map((x) => ({ title: jobPath(x.p), text: `${x.p.map((id) => jobs.find((j) => j.id === id)?.time).join(' + ')} = ${x.t}` })),
      explanation: `${jobPath(best.p)} is the longest path, with ${span(best.t, u)}. A delay on it delays the whole project.`,
      correct: jobPath(best.p),
      errors: paths.slice(1).map((x) => err(jobPath(x.p), x === second ? 'Stopped before the longest path was found.' : x === most ? 'Took the path with the most activities.' : 'Took a path that is not the longest.', why(x), x === second ? true : undefined)),
    };
  },
  check: (q) => {
    const all = criticalPaths(readJobs(q));
    return all.length === 1 ? jobPath(at(all, 0)) : '';
  },
});

const shorterActivity = figureTemplate({
  id: 'T24.end-after-a-shorter-activity',
  conceptId: 'c4',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng, SHAPES, 3, 14));
    const s = schedule(jobs);
    const without = (id: string) => Math.max(0, ...jobPaths(jobs).filter((p) => !p.includes(id)).map((p) => long(jobs, p)));
    const mostCut = (j: Job) => Math.floor(j.time * 0.6);
    const fit = jobs.filter((j) => without(j.id) > 0 && s.duration - without(j.id) >= 1 && s.duration - without(j.id) < mostCut(j));
    if (fit.length === 0) return null;
    const target = rng.pick(fit);
    const rival = without(target.id);
    const gap = s.duration - rival;
    const cut = rng.int(gap + 1, mostCut(target));
    const answer = s.duration - gap;
    const other = at(jobPaths(jobs).filter((p) => !p.includes(target.id) && long(jobs, p) === rival), 0);
    return {
      text: `A firm plans to ${pickProject(rng)}. With the times in the table, the project takes ${span(s.duration, u)}. A better method would cut activity **${target.id}** from ${span(target.time, u)} to ${target.time - cut}. How many ${u} would the project then take?`,
      tables: [jobTable(jobs, u)],
      conventions: ['No other time changes.'],
      hints: [`Which is the longest path that does not contain ${target.id}?`],
      working: [
        { title: `Longest path with ${target.id}`, text: `${s.duration} before, and ${s.duration} − ${cut} = ${s.duration - cut} after the change` },
        { title: `Longest path without ${target.id}`, text: `${jobPath(other)}: ${rival}. The change does not touch it.` },
        { title: 'Project', text: `The longer of ${s.duration - cut} and ${rival} is ${answer}.` },
      ],
      explanation: `The project gets shorter only until another path becomes the longest. Of the ${span(cut, u)} saved on ${target.id}, just ${gap} ${gap === 1 ? 'helps' : 'help'} the project.`,
      answer,
      errors: [
        err(s.duration - cut, `Took off all ${span(cut, u)}.`, `The path ${jobPath(other)} still takes ${rival}.`, true),
        err(s.duration, 'Left the end of the project as it was.', `${target.id} is on the critical path, so the project does get shorter.`),
        err(s.duration - cut + gap, 'Took off what does not help the project.', `The other path is ${gap} shorter than the old critical path, so the project gains ${gap}.`),
        err(rival - cut, 'Took the cut off the other path as well.', `${target.id} is not on that path.`),
      ],
    };
  },
  check: (q) => {
    const id = /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1];
    const now = grab(q, /to (\d+)\. How many/);
    const jobs = readJobs(q).map((j) => (j.id === id ? { ...j, time: now } : j));
    return Math.max(...jobPaths(jobs).map((p) => long(jobs, p)));
  },
});

// ---------------------------------------------------------------- c5: forward

const waitsForThree = figureTemplate({
  id: 'T24.start-after-three-activities',
  conceptId: 'c5',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const rows = ['D', 'E', 'F'].map((id) => ({ id, es: rng.int(3, 15), t: rng.int(2, 12) }));
    const ends = rows.map((r) => r.es + r.t);
    if (!distinct(ends) || !distinct(rows.map((r) => r.t)) || !distinct(rows.map((r) => r.es))) return null;
    const answer = Math.max(...ends);
    const longest = at([...rows].sort((a, b) => b.t - a.t), 0);
    const latest = at([...rows].sort((a, b) => b.es - a.es), 0);
    const lead = at(rows, ends.indexOf(answer));
    if (lead === longest && rng.next() < 0.6) return null;
    return {
      text: `In a project to ${pickProject(rng)}, activity G can start only when D, E and F are all finished. What is the earliest time, in ${u} from the start of the project, at which G can start?`,
      tables: [table(['Activity', 'Earliest start', `Time it takes (${u})`], rows.map((r) => [r.id, String(r.es), String(r.t)]))],
      conventions: [START_ZERO],
      hints: ['When will each of the three be finished?'],
      working: rows.map((r) => ({ title: `Earliest finish of ${r.id}`, text: `${r.es} + ${r.t} = ${r.es + r.t}` })),
      explanation: `G has to wait for the last of the three. That is ${lead.id}, finished at ${answer}.`,
      answer,
      errors: [
        err(Math.min(...ends), 'Started G when the first of them was finished.', 'G needs all three, so it waits for the last.', true),
        err(longest.es + longest.t, `Went by the activity that takes longest, ${longest.id}.`, 'What counts is when an activity ends, and that depends on its start too.'),
        err(latest.es, 'Took the latest of the three starts.', 'The activities must be finished, not only started.'),
        err(latest.es + latest.t, `Went by the activity that starts last, ${latest.id}.`, 'Another one may start sooner and still end later.'),
        err(Math.max(...rows.map((r) => r.es)) + longest.t, 'Added the latest start to the longest time.', 'These belong to different activities.'),
      ],
    };
  },
  check: (q) => Math.max(...['D', 'E', 'F'].map((r) => val(q, r, 1) + val(q, r, 2))),
});

const earliestStart = figureTemplate({
  id: 'T24.earliest-start-of-an-activity',
  conceptId: 'c5',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const target = rng.pick(jobs.filter((j) => j.after.length > 1));
    const row = rowOf(s, target.id);
    const ends = target.after.map((p) => rowOf(s, p));
    if (!distinct(ends.map((r) => r.ef))) return null;
    const last = at([...ends].sort((a, b) => b.ef - a.ef), 0);
    const before = ancestors(jobs, target.id);
    return {
      text: `A firm plans to ${pickProject(rng)}. What is the earliest start of activity **${target.id}**, in ${u} from the start of the project?`,
      tables: [jobTable(jobs, u)],
      conventions: [START_ZERO, FINISH_START],
      hints: [`Find the earliest finish of ${listed(target.after)}. Which of them ends last?`],
      working: [
        ...before.map((id) => rowOf(s, id)).map((r) => ({ title: `Activity ${r.id}`, text: `Earliest start ${r.es}, earliest finish ${r.es} + ${r.time} = ${r.ef}` })),
        { title: `Activity ${target.id}`, text: `Waits for ${listed(target.after)}, and so for the later of ${ends.map((r) => r.ef).join(' and ')}: ${row.es}` },
      ],
      explanation: `${target.id} can start when the last of ${listed(target.after)} is finished. That is ${last.id}, at ${row.es}.`,
      answer: row.es,
      errors: [
        err(Math.min(...ends.map((r) => r.ef)), 'Took the earliest of the finishes.', `${target.id} needs all of them, so take the highest figure where paths meet.`, true),
        err(row.ef, `Gave the earliest finish of ${target.id}.`, 'The question asks when it can start.'),
        err(sum(before.map((id) => rowOf(s, id).time)), 'Added up everything that comes before.', 'Some of these activities run side by side.'),
        err(row.ls, 'Gave the latest start.', 'That is the latest that will do. The earliest comes from the forward pass.'),
        err(Math.max(...ends.map((r) => r.time)), 'Counted only the activity right before.', 'That one had to wait too.'),
      ],
    };
  },
  check: (q) => lateAndEarly(readJobs(q), /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '').es,
});

const missingTime = figureTemplate({
  id: 'T24.time-that-was-not-noted',
  conceptId: 'c5',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const target = rng.pick(jobs);
    const through = jobPaths(jobs).filter((p) => p.includes(target.id)).map((p) => ({ p, rest: long(jobs, p) - target.time })).sort((a, b) => b.rest - a.rest);
    const avoid = Math.max(0, ...jobPaths(jobs).filter((p) => !p.includes(target.id)).map((p) => long(jobs, p)));
    if (through.length < 2 || avoid >= s.duration || at(through, 0).rest === at(through, 1).rest || avoid === 0) return null;
    const { es, tail } = lateAndEarly(jobs, target.id);
    const [best, next] = [at(through, 0), at(through, 1)];
    return {
      text: `In the plan of a project to ${pickProject(rng)}, the time of activity **${target.id}** was not noted. It is known that the project takes ${span(s.duration, u)} in all, and that ${target.id} lies on the only critical path. How many ${u} does ${target.id} take?`,
      tables: [table(['Activity', 'Comes right after', `Time (${u})`], jobTable(jobs, u).rows.map((r) => (r[0] === target.id ? [r[0], r[1] as string, '?'] : r)))],
      conventions: [FINISH_START],
      hints: [`Which is the longest path through ${target.id}, counting the other activities only?`],
      working: [
        ...through.map((x) => ({ title: `Path ${jobPath(x.p)}`, text: `Without ${target.id} it takes ${x.rest}.` })),
        { title: `Time of ${target.id}`, text: `${s.duration} − ${best.rest} = ${target.time}` },
      ],
      explanation: `The critical path is the longest one, so it is ${jobPath(best.p)}. Its other activities take ${best.rest}, and ${target.id} takes what is left of ${s.duration}.`,
      answer: target.time,
      errors: [
        err(s.duration - next.rest, `Worked with the path ${jobPath(next.p)}.`, `${jobPath(best.p)} is longer, and with that time it would run past ${s.duration}.`, true),
        err(s.duration - avoid, `Took off the longest path that does not contain ${target.id}.`, `That path tells nothing about ${target.id}.`),
        err(s.duration - es, `Forgot the activities after ${target.id}.`, 'The project is not finished with this activity.'),
        err(s.duration - (tail - target.time), `Forgot the activities before ${target.id}.`, 'It cannot start at time 0.'),
      ],
    };
  },
  check: (q) => {
    const id = /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '';
    const jobs = readJobs(q).map((j) => (j.id === id ? { ...j, time: 0 } : j));
    return grab(q, /takes (\d+) (?:days|weeks) in all/) - Math.max(...jobPaths(jobs).filter((p) => p.includes(id)).map((p) => long(jobs, p)));
  },
});

// ---------------------------------------------------------------- c6: backward

const threeThatFollow = figureTemplate({
  id: 'T24.finish-before-three-activities',
  conceptId: 'c6',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const rows = ['F', 'G', 'H'].map((id) => ({ id, lf: rng.int(18, 34), t: rng.int(3, 12) }));
    const starts = rows.map((r) => r.lf - r.t);
    if (!distinct(starts) || !distinct(rows.map((r) => r.t)) || !distinct(rows.map((r) => r.lf))) return null;
    const answer = Math.min(...starts);
    const lead = at(rows, starts.indexOf(answer));
    const longest = at([...rows].sort((a, b) => b.t - a.t), 0);
    const soonest = at([...rows].sort((a, b) => a.lf - b.lf), 0);
    if (lead === longest && rng.next() < 0.6) return null;
    return {
      text: `In a project to ${pickProject(rng)}, activities F, G and H all come right after activity C. What is the latest finish of C, in ${u} from the start, that does not delay the project?`,
      tables: [table(['Activity', 'Latest finish', `Time it takes (${u})`], rows.map((r) => [r.id, String(r.lf), String(r.t)]))],
      conventions: [START_ZERO],
      hints: ['When must each of the three start at the latest?'],
      working: rows.map((r) => ({ title: `Latest start of ${r.id}`, text: `${r.lf} − ${r.t} = ${r.lf - r.t}` })),
      explanation: `C must be finished in time for the first of the three. That is ${lead.id}, which has to start by ${answer}.`,
      answer,
      errors: [
        err(Math.max(...starts), 'Took the highest of the latest starts.', `${lead.id} would then start too late.`, true),
        err(longest.lf - longest.t, `Went by the activity that takes longest, ${longest.id}.`, 'What counts is when an activity must start, and that depends on its latest finish too.'),
        err(soonest.lf - soonest.t, `Went by the activity with the lowest latest finish, ${soonest.id}.`, 'Another one may have to start sooner.'),
        err(soonest.lf, 'Took the lowest of the latest finishes.', 'The time of the activity itself has to come off first.'),
        err(soonest.lf - longest.t, 'Took the longest time off the lowest finish.', 'These belong to different activities.'),
      ],
    };
  },
  check: (q) => Math.min(...['F', 'G', 'H'].map((r) => val(q, r, 1) - val(q, r, 2))),
});

/** The latest start if, where paths part, the highest figure is taken and not the lowest. */
function wrongWay(jobs: readonly Job[], id: string, end: number): number {
  const time = (x: string) => (jobs.find((j) => j.id === x) as Job).time;
  const shortest = (x: string): number => {
    const next = jobs.filter((j) => j.after.includes(x));
    return time(x) + (next.length === 0 ? 0 : Math.min(...next.map((j) => shortest(j.id))));
  };
  return end - shortest(id);
}
const latestStart = figureTemplate({
  id: 'T24.latest-start-of-an-activity',
  conceptId: 'c6',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const loose = jobs.filter((j) => rowOf(s, j.id).total > 0 && jobs.some((x) => x.after.includes(j.id)));
    if (loose.length === 0) return null;
    const target = rng.pick(loose);
    const row = rowOf(s, target.id);
    const later = jobs.filter((x) => ancestors(jobs, x.id).includes(target.id)).reverse();
    // Otherwise the right figure would nearly always be the second lowest.
    if (row.ef >= row.ls && rng.next() < 0.6) return null;
    return {
      text: `A firm plans to ${pickProject(rng)} and wants to be finished as soon as possible. What is the latest start of activity **${target.id}**, in ${u} from the start of the project, that does not delay the end?`,
      tables: [jobTable(jobs, u)],
      conventions: [START_ZERO, FINISH_START],
      hints: ['First find how long the project takes. Then work back from the end.'],
      working: [
        { title: 'Project time', text: criticalPaths(jobs).map((p) => `${jobPath(p)}: ${s.duration}`).join('; ') },
        ...later.map((j) => rowOf(s, j.id)).map((r) => ({ title: `Activity ${r.id}`, text: `Latest finish ${r.lf}, latest start ${r.lf} − ${r.time} = ${r.ls}` })),
        { title: `Activity ${target.id}`, text: `Latest finish ${row.lf}, latest start ${row.lf} − ${row.time} = ${row.ls}` },
      ],
      explanation: `${target.id} must be finished by ${row.lf}, so that what follows can still start in time. It takes ${row.time}, so it has to start by ${row.ls}.`,
      answer: row.ls,
      errors: [
        err(row.es, 'Gave the earliest start.', `${target.id} is not on the critical path, so it can start later than that.`, true),
        err(row.lf, `Gave the latest finish of ${target.id}.`, 'Take off its own time to find the start.'),
        err(s.duration - row.time, `Counted back over ${target.id} only.`, 'The activities after it need their time as well.'),
        err(wrongWay(jobs, target.id, s.duration), 'Took the highest figure where paths part.', 'On the way back the lowest figure counts, or one of the paths would end too late.'),
        err(row.ef, `Gave the earliest finish of ${target.id}.`, 'That comes from the forward pass.'),
        err(s.duration - row.time - sum(later.map((j) => j.time)), 'Took off all the activities that come later.', 'Some of them run side by side. Only the longest way to the end counts.'),
      ],
    };
  },
  check: (q) => {
    const x = lateAndEarly(readJobs(q), /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '');
    return x.duration - x.tail;
  },
});

const latestOrder = figureTemplate({
  id: 'T24.latest-start-for-a-fixed-date',
  conceptId: 'c6',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const target = rng.pick(jobs.filter((j) => j.after.length > 0 && jobs.some((x) => x.after.includes(j.id))));
    const row = rowOf(s, target.id);
    const spare = rng.int(2, 8);
    const end = s.duration + spare;
    const answer = row.ls + spare;
    return {
      text: `A firm plans to ${pickProject(rng)}. The project must be finished ${span(end, u)} after its start, and the firm does not mind if it is not finished sooner. Material for activity **${target.id}** is to arrive just when it is needed. After how many ${u} at the latest must it be there?`,
      tables: [jobTable(jobs, u)],
      conventions: ['The material is needed when the activity starts.', FINISH_START],
      hints: [`Count back from ${end}, and not from the shortest time of the project.`],
      working: [
        { title: `Longest way from the start of ${target.id} to the end`, text: `${s.duration - row.ls} ${u}, with ${target.id} itself` },
        { title: 'Latest start', text: `${end} − ${s.duration - row.ls} = ${answer}` },
      ],
      explanation: `From the start of ${target.id}, the longest path to the end takes ${s.duration - row.ls}. Counted back from ${end}, that gives ${answer}.`,
      answer,
      errors: [
        err(row.ls, `Counted back from the shortest project time, ${s.duration}.`, `The firm has until ${end}.`, true),
        err(row.es, 'Gave the earliest start.', 'The material would lie waiting. The question asks for the latest date.'),
        err(end - row.time, `Counted back over ${target.id} only.`, 'The activities after it need time as well.'),
        err(row.lf + spare, `Gave the latest finish of ${target.id}.`, 'The material is needed at its start.'),
        err(wrongWay(jobs, target.id, end), 'Took the shorter way to the end.', 'The longer path from here would then run past the date.'),
      ],
    };
  },
  check: (q) => {
    const x = lateAndEarly(readJobs(q), /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '');
    return grab(q, /finished (\d+) (?:days|weeks) after/) - x.tail;
  },
});

// ---------------------------------------------------------------- c7: when times change

const longerActivity = figureTemplate({
  id: 'T24.end-after-a-delay',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const loose = jobs.filter((j) => rowOf(s, j.id).total > 0);
    if (loose.length === 0) return null;
    const target = rng.pick(loose);
    const f = rowOf(s, target.id).total;
    const late = f + rng.int(1, 6);
    const answer = s.duration + late - f;
    if (late > 12 || (2 * f < late && rng.next() < 0.5)) return null;
    const path = at(jobPaths(jobs).filter((p) => p.includes(target.id)).sort((a, b) => long(jobs, b) - long(jobs, a)), 0);
    return {
      text: `A firm plans to ${pickProject(rng)}. Then it learns that activity **${target.id}** will take ${span(late, u)} longer than the table says. How many ${u} will the project now take?`,
      tables: [jobTable(jobs, u)],
      conventions: ['No other time changes.'],
      hints: [`Compare the longest path through ${target.id}, with the delay, with the old critical path.`],
      working: [
        { title: 'Old project time', text: `${jobPath(at(criticalPaths(jobs), 0))}: ${s.duration}` },
        { title: `Longest path through ${target.id}`, text: `${jobPath(path)}: ${s.duration - f} before, ${s.duration - f} + ${late} = ${answer} now` },
        { title: 'Project', text: `The longer of ${s.duration} and ${answer} is ${answer}.` },
      ],
      explanation: `The first ${f === 1 ? `${oneOf(u)} of the delay does` : `${span(f, u)} of the delay do`} no harm, as ${target.id} is not critical. The other ${late - f} ${late - f === 1 ? 'moves' : 'move'} the end of the project.`,
      answer,
      errors: [
        err(s.duration + late, 'Added the whole delay to the project time.', `${target.id} was not on the critical path, so a part of the delay is taken up.`, true),
        err(s.duration, 'Took it that an activity off the critical path cannot delay the project.', 'It can, once the path through it becomes the longest.'),
        err(s.duration + f, 'Added the spare time.', 'The spare time comes off the delay.'),
        err(s.duration - f, `Gave the old length of the path through ${target.id}.`, 'The delay has to be added.'),
      ],
    };
  },
  check: (q) => {
    const id = /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1];
    const late = grab(q, /take (\d+) (?:days?|weeks?) longer/);
    const jobs = readJobs(q).map((j) => (j.id === id ? { ...j, time: j.time + late } : j));
    return Math.max(...jobPaths(jobs).map((p) => long(jobs, p)));
  },
});

const partWay = figureTemplate({
  id: 'T24.end-seen-part-way-through',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const count = rng.int(2, 4);
    const done: string[] = [];
    while (done.length < count) done.push(rng.pick(jobs.filter((j) => !done.includes(j.id) && j.after.every((p) => done.includes(p)))).id);
    done.sort();
    const left = jobs.filter((j) => !done.includes(j.id)).map((j) => ({ ...j, after: j.after.filter((p) => !done.includes(p)) }));
    const now = Math.max(...done.map((id) => rowOf(s, id).ef)) + rng.int(0, 5);
    const paths = jobPaths(left).map((p) => ({ p, t: long(left, p) })).sort((a, b) => b.t - a.t);
    if (paths.length < 2 || at(paths, 0).t === at(paths, 1).t) return null;
    const answer = now + at(paths, 0).t;
    if (answer <= s.duration) return null;
    const old = at(criticalPaths(jobs), 0);
    const oldLeft = sum(old.filter((id) => !done.includes(id)).map((id) => (jobs.find((j) => j.id === id) as Job).time));
    return {
      text: `A firm planned to ${pickProject(rng)} in ${span(s.duration, u)}. After ${span(now, u)}, ${listed(done)} are finished and nothing else has been started. The rest will take the times in the table. How many ${u} will the project take in all, from its first ${oneOf(u)}?`,
      tables: [jobTable(jobs, u)],
      conventions: ['The other activities start as early as they now can.', FINISH_START],
      hints: ['Strike out what is finished. How long is the longest path through the rest?'],
      working: [
        ...paths.map((x) => ({ title: `Path ${jobPath(x.p)}`, text: `${x.t}` })),
        { title: 'Project', text: `${now} already gone + ${at(paths, 0).t} still to come = ${answer}` },
      ],
      explanation: `What is finished no longer counts. The longest path through the rest is ${jobPath(at(paths, 0).p)}, with ${span(at(paths, 0).t, u)}. The project ends ${span(answer - s.duration, u)} late, unless something is done faster.`,
      answer,
      errors: [
        err(s.duration, 'Kept the old project time.', `${span(now, u)} are gone, and ${at(paths, 0).t} are still needed.`, true),
        err(now + sum(left.map((j) => j.time)), 'Added up all the work that is left.', 'Activities on different paths run side by side.'),
        err(now + at(paths, paths.length - 1).t, 'Took the shortest path through the rest.', 'The project waits for the longest one.'),
        err(now + oldLeft, 'Kept to the old critical path.', 'With the activities finished so far, another path is longer.'),
        err(s.duration + now, 'Added the time gone to the whole project time.', 'A part of the work is done already.'),
      ],
    };
  },
  check: (q) => {
    const [, now, done] = /After (\d+) (?:days|weeks), ([A-J, and]+) are finished/.exec(q.prompt.text) ?? [];
    const ids = (done ?? '').split(/, | and /);
    const jobs = readJobs(q).map((j) => (ids.includes(j.id) ? { ...j, time: 0 } : j));
    return Number(now) + Math.max(...jobPaths(jobs).map((p) => long(jobs, p)));
  },
});

export { ancestors, listed };

export const figureTemplates: Template[] = [
  mergeBurst, allBefore, durationByPaths, waitsForThree, threeThatFollow,
  faultInDrawing, dummyNeeded, missingDummy, criticalPath, earliestStart, latestStart,
  shorterActivity, missingTime, latestOrder, longerActivity, partWay,
].map(twoMarks) as unknown as Template[];
