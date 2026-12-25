/**
 * N10 figure templates: dummies counted and read, times and floats in networks with dummies, float that a path shares, a
 * project at a review, and one crane or too few people. Each `check` lists paths or tries all cases on the printed table.
 */
import { table } from '@/content/rich';
import { eventTimes, jobPaths, pathTime, schedule, type Arrow, type Job } from '@/engine/operations/network';
import { endFrom, fewestDummies, fourFloats, machineOrders, whatIsLeft } from '@/engine/operations/projectPlan';
import type { Template } from '../api';
import { computedTextTemplate, err, figureTemplate, grab, sum } from '../C/costing.shared';
import { needByDay, type Team } from '../T/T25.plans';
import type { OptionFormat } from '../shared/objective';
import {
  ALL_DUMMY, EVENT_FLOATS, FINISH_START, NO_DUMMY, ONE_DUMMY, OVERLAPS, START_ZERO, TIMES, after, again, at, before, distinct, drawFrom, drawnTable, dummiesIn, dummyLines, jobPath, jobTable, jobsOf, lateText, listed,
  oneOf, pickPlan, pickUnit, readDrawn, readJobs, real, rowOf, span, twoMarks, type TimeUnit,
} from './N10.shared';

const uniq = <T>(xs: readonly T[]) => [...new Set(xs)];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const timesOf = (arrows: readonly Arrow[]) => new Map(eventTimes(arrows).map((e) => [e.event, e]));
const long = (jobs: readonly Job[], p: readonly string[]) => pathTime(jobs, p);
const longest = (jobs: readonly Job[]) => Math.max(...jobPaths(jobs).map((p) => long(jobs, p)));
const ends = (n: number) => (n === 1 ? 'ends' : 'end');

// ---------------------------------------------------------------- c1: dummies

const COUNTS = ['None', 'One', 'Two', 'Three'] as const;
const DRAWING = ['The project has one first event and one last event.', 'No two activities may have the same start event and the same end event.'];

/** The same structure gives the same text, whatever the letters. Trying all drawings takes time, so each is done once. */
const known = new Map<string, number>();
const leastFor = (jobs: readonly Job[]): number => {
  const up = (id: string): string => `(${(jobs.find((j) => j.id === id) as Job).after.map(up).sort().join('')})`;
  const down = (id: string): string => `[${jobs.filter((j) => j.after.includes(id)).map((j) => `${up(j.id)}${down(j.id)}`).sort().join('')}]`;
  const form = jobs.map((j) => up(j.id) + down(j.id)).sort().join('|');
  if (!known.has(form)) known.set(form, fewestDummies(jobs));
  return known.get(form) as number;
};

const countDummies = computedTextTemplate({
  id: 'N10.fewest-dummies',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const n = rng.pick([0, 1, 2, 2, 3, 3]);
    const pool = n === 0 ? NO_DUMMY : n === 1 ? ONE_DUMMY : ALL_DUMMY.filter((s) => dummiesIn(s) === n);
    const arrows = drawFrom(rng, pool as typeof ALL_DUMMY);
    const jobs = jobsOf(arrows);
    const plan = pickPlan(rng);
    const lines = dummyLines(arrows);
    const reason = (k: number) => (k > n ? `${n === 0 ? 'The list needs no dummy at all' : `${COUNTS[n]} ${n === 1 ? 'is' : 'are'} enough`}. A dummy that tells nothing new is redundant, and that counts as an error.` : 'With so few, an activity would wait for work that the list does not name, or two activities would share both their events.');
    const key = n === 3 ? 2 : n + 1;
    return {
      text: `${plan.who} plans to ${plan.job}. The network is drawn with activities as arrows. How many dummies are needed at least?`,
      tables: [table(['Activity', 'Comes right after'], jobs.map((j) => [j.id, after(j)]))],
      conventions: DRAWING,
      hints: ['Look for activities that share only a part of what they wait for, and for twins with the same start and the same end.'],
      working: n === 0 ? [{ title: 'Conditions', text: 'No two activities share only a part of what they wait for, and none would share both events. Every activity can start where the work before it ends.' }] : lines.map((text, i) => ({ title: n === 1 ? 'The dummy' : `Dummy ${i + 1}`, text: `${text}.` })),
      explanation: n === 0 ? 'None. Each activity can leave from the event at which all it waits for has ended.' : `${COUNTS[n]}: ${lines.map((l) => l.charAt(0).toLowerCase() + l.slice(1)).join('; ')}.`,
      correct: at(COUNTS, n),
      errors: [0, 1, 2, 3].filter((k) => k !== n).map((k) => err(at(COUNTS, k), k > n ? 'Drew a dummy that is not needed.' : 'Left out a condition of the list.', reason(k), k === key ? true : undefined)),
    };
  },
  check: (q) => at(COUNTS, leastFor((q.prompt.tables?.[0]?.rows ?? []).map(([id = '', list = '']) => ({ id, time: 1, after: list === 'None' ? [] : list.split(', ') })))),
});

const say = (ids: readonly string[]) => (ids.length === 1 ? `Only ${ids[0]}` : listed([...ids].sort()));
const throughDummies = computedTextTemplate({
  id: 'N10.waits-for-through-dummies',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const u = pickUnit(rng);
    const arrows = drawFrom(rng, OVERLAPS);
    const jobs = jobsOf(arrows);
    const target = rng.pick(jobs.filter((j) => arrows.some((a) => a.dummy === true && a.to === (arrows.find((x) => x.id === j.id) as Arrow).from)));
    const own = arrows.find((a) => a.id === target.id) as Arrow;
    const direct = real(arrows).filter((a) => a.to === own.from).map((a) => a.id);
    const all = before(jobs, target.id);
    const others = real(arrows).filter((a) => a.id !== target.id && !target.after.includes(a.id)).map((a) => a.id);
    const pool = uniq([say(all), ...target.after.map((x) => say([x])), ...others.map((x) => say([...direct, x]))]).filter((x) => x !== say(target.after) && x !== say(direct));
    const left = target.after.filter((x) => !direct.includes(x));
    if (pool.length < 2) return null;
    const plan = pickPlan(rng);
    const key = direct.length > 0 ? say(direct) : at(pool, 0);
    const used = (e: number): number[] => arrows.flatMap((a, i) => (a.dummy === true && a.to === e ? [i, ...used(a.from)] : []));
    const why = `${direct.length > 0 ? `${listed(direct)} ${ends(direct.length)} at event ${own.from}. ` : ''}${uniq(used(own.from)).length === 1 ? 'A dummy brings' : 'Dummies bring'} the end of ${listed(left)} there${direct.length > 0 ? ' as well' : ''}.`;
    return {
      text: `${plan.who} is to ${plan.job}. The table shows the network of the project. Which activities come **right before** activity ${target.id}?`,
      tables: [drawnTable(arrows, u)],
      hints: [`Which arrows run into event ${own.from}? Follow a dummy back to where it comes from.`],
      working: [{ title: 'Start', text: `${target.id} starts from event ${own.from}.` }, { title: 'What ends there', text: why }],
      explanation: `${target.id} waits for ${listed(target.after)}. A dummy takes no time, but it passes on a condition.`,
      correct: say(target.after),
      errors: [
        err(key, direct.length > 0 ? 'Left out what comes by a dummy.' : 'Named only a part of the work.', why, true),
        ...pool.filter((x) => x !== key).slice(0, 2).map((x) => err(x, x === say(all) ? 'Named everything that comes earlier.' : 'Named the wrong work.', x === say(all) ? `Right before ${target.id} come only ${listed(target.after)}. The others are further back.` : why)),
      ],
    };
  },
  check: (q) => {
    const arrows = readDrawn(q);
    const id = /activity (\w)\?/.exec(q.prompt.text)?.[1];
    const reach = (e: number): string[] => arrows.filter((a) => a.to === e).flatMap((a) => (a.dummy === true ? reach(a.from) : [a.id]));
    return say(uniq(reach((arrows.find((a) => a.id === id) as Arrow).from)));
  },
});

// ---------------------------------------------------------------- c2: times, and paths nearly as long

const gapOf = (jobs: readonly Job[], id: string) => longest(jobs) - Math.max(0, ...jobPaths(jobs).filter((p) => !p.includes(id)).map((p) => long(jobs, p)));
const daysBeforeRival = figureTemplate({
  id: 'N10.days-until-another-path-is-critical',
  conceptId: 'c2',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const arrows = drawFrom(rng, OVERLAPS, 3, 14);
    const jobs = jobsOf(arrows);
    const s = schedule(jobs);
    const paths = jobPaths(jobs).map((p) => ({ p, t: long(jobs, p) })).sort((a, b) => b.t - a.t);
    const critical = at(paths, 0).p;
    const j = rng.pick(jobs.filter((x) => critical.includes(x.id)));
    const rival = paths.find((x) => !x.p.includes(j.id));
    if (!rival || at(paths, 1).t === s.duration) return null;
    const answer = s.duration - rival.t;
    if (answer >= j.time || answer < 1) return null;
    const plan = pickPlan(rng);
    const low = at(paths, paths.length - 1).t;
    return {
      text: `${plan.who} plans to ${plan.job}. The project takes ${span(s.duration, u)}, and activity **${j.id}** is on its only critical path. ${j.id} is now to be done faster. How many ${u} can be cut from it before a path without ${j.id} becomes critical too?`,
      tables: [jobTable(jobs, u)],
      conventions: [FINISH_START],
      hints: [`Which is the longest path that does not contain ${j.id}?`],
      working: [{ title: 'Critical path', text: `${jobPath(critical)}: ${s.duration}` }, { title: `Longest path without ${j.id}`, text: `${jobPath(rival.p)}: ${rival.t}` }, { title: 'Gap', text: `${s.duration} − ${rival.t} = ${answer}` }],
      explanation: `After ${span(answer, u)}, ${jobPath(rival.p)} is just as long. From there on, faster work on ${j.id} alone brings nothing.`,
      answer,
      errors: [
        err(j.time, `Took the whole time of ${j.id}.`, `${j.id} may be cut further, but the project does not get shorter with it.`, true),
        err(s.duration - at(paths, 1).t, 'Compared with the next longest path of all.', `That path contains ${j.id} too, and gets shorter with it.`),
        err(s.duration - low, 'Compared with the shortest path.', 'The longest of the other paths becomes critical first.'),
        err(j.time - answer, `Gave the time that is left for ${j.id}.`, 'The question asks what can be cut.'),
        err(answer + 1, 'Counted one too many.', `With ${span(answer, u)} cut, the two paths are already equal.`),
        err(rival.t - Math.min(rival.t - 1, s.duration - j.time), `Compared with the work around ${j.id}.`, 'Compare whole paths, from the start of the project to its end.'),
      ],
    };
  },
  check: (q) => gapOf(readJobs(q), /activity \*\*(\w)\*\*/.exec(q.prompt.text)?.[1] as string),
});

const latestAtDummy = figureTemplate({
  id: 'N10.latest-time-where-a-dummy-leaves',
  conceptId: 'c2',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const arrows = drawFrom(rng, OVERLAPS, 3, 14);
    const t = timesOf(arrows);
    const d = rng.pick(arrows.filter((a) => a.dummy === true));
    const e = t.get(d.from) as { earliest: number; latest: number };
    const out = arrows.filter((a) => a.from === d.from);
    const viaReal = Math.min(...out.filter((a) => a.dummy !== true).map((a) => (t.get(a.to)?.latest as number) - a.time));
    const most = Math.max(...out.map((a) => (t.get(a.to)?.latest as number) - a.time));
    const answer = e.latest;
    // The dummy decides in some cases and the real work in others.
    if (answer === most || answer === e.earliest) return null;
    const plan = pickPlan(rng);
    const end = Math.max(...[...t.values()].map((x) => x.latest));
    const lines = out.map((a) => `${a.dummy ? 'dummy' : a.id} to event ${a.to}: ${t.get(a.to)?.latest} − ${a.time} = ${(t.get(a.to)?.latest as number) - a.time}`);
    return {
      text: `${plan.who} is to ${plan.job}. The table shows the network of the project, which is to end as early as it can. What is the **latest** time of event ${d.from}, in ${u} from the start?`,
      tables: [drawnTable(arrows, u)],
      conventions: [START_ZERO],
      hints: ['Go back from the last event. Where arrows part, the lowest figure counts, and a dummy is an arrow too.'],
      working: [{ title: 'End of the project', text: span(end, u) }, { title: `Arrows that leave event ${d.from}`, text: cap(lines.join('; ')) }, { title: 'Lowest figure', text: String(answer) }],
      explanation: `Event ${d.from} must be ready for all that leaves it. The first call comes from ${answer < viaReal ? `the dummy to event ${d.to}` : listed(out.filter((a) => a.dummy !== true && (t.get(a.to)?.latest as number) - a.time === answer).map((a) => a.id))}, so ${answer} is the latest time.`,
      answer,
      errors: [
        err(most, answer < viaReal ? 'Left out the dummy.' : 'Took the highest of the figures.', 'The event must be ready for the first arrow that needs it.', true),
        err(e.earliest, 'Gave the earliest time.', 'That is the result of going forward.'),
        err(end - answer, 'Gave the time that is left after it.', `${end - answer} ${u} is the longest way from this event to the end.`),
        err(t.get(d.to)?.earliest as number, `Took the earliest time of event ${d.to}.`, 'Going back, latest times count.'),
        ...out.filter((a) => a.dummy !== true).map((a) => err(t.get(a.to)?.latest as number, `Did not take off the time of ${a.id}.`, `${a.id} must be finished by ${t.get(a.to)?.latest}, so it has to start ${span(a.time, u)} before.`)),
      ],
    };
  },
  check: (q) => {
    const arrows = readDrawn(q);
    const e = grab(q, /time of event (\d+)/);
    const rest = (n: number): number => Math.max(0, ...arrows.filter((a) => a.from === n).map((a) => a.time + rest(a.to)));
    return rest(1) - rest(e);
  },
});

// ---------------------------------------------------------------- c3: four floats

const linked = figureTemplate({
  id: 'N10.float-from-free-float-and-slack',
  conceptId: 'c3',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const [tail, head] = [rng.int(1, 7), rng.int(1, 9)];
    const free = tail + rng.int(1, 9);
    const ask = rng.pick(['total', 'independent'] as const);
    const answer = ask === 'total' ? free + head : free - tail;
    if (!distinct([tail, head, free])) return null;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. An activity of the project has a free float of ${span(free, u)}. The slack of its tail event is ${span(tail, u)}, and that of its head event ${span(head, u)}. What is its **${ask}** float in ${u}?`,
      conventions: ['The tail event is the one where the activity starts, and the head event the one where it ends.'],
      hints: [ask === 'total' ? 'Total float lets the head event come as late as it may.' : 'Independent float lets the tail event come as late as it may.'],
      working: [{ title: ask === 'total' ? 'Total = free + head slack' : 'Independent = free − tail slack', text: ask === 'total' ? `${free} + ${head} = ${answer}` : `${free} − ${tail} = ${answer}` }],
      explanation: ask === 'total' ? 'The free float stops at the earliest time of the head event. If this event may move by its slack, the activity has that much more.' : 'The free float starts from the earliest time of the tail event. If the work before uses up the slack there, the activity has that much less.',
      answer,
      errors: ask === 'total'
        ? [err(free + tail, 'Used the wrong slack.', 'The slack of the head event is what total and free float differ by.', true), err(Math.abs(free - head), 'Took the slack off.', 'Total float is never below free float.'), err(free + head + tail, 'Added both slacks.', 'The slack of the tail event is already used by starting at the earliest time.'), err(head, 'Gave the interfering float.', 'The head slack is only the part that total float has beyond free float.')]
        : [err(free + tail, 'Added the slack.', 'Independent float is never above free float.', true), err(Math.abs(free - head), 'Used the wrong slack.', 'Independent float counts from the latest time of the tail event.'), err(free + head, 'Gave the total float.', 'It takes the best case on both sides.'), err(tail, 'Gave the slack itself.', 'It must come off the free float.')],
    };
  },
  check: (q) => {
    const [f, t, h] = [grab(q, /free float of (\d+)/), grab(q, /tail event is (\d+)/), grab(q, /head event (\d+)/)];
    // Put the events on a line: tail between 0 and t, head between t + f … as late as its slack.
    const time = 5;
    const [te, tl] = [0, t];
    const [he, hl] = [te + time + f, te + time + f + h];
    return /\*\*total\*\*/.test(q.prompt.text) ? hl - te - time : he - tl - time;
  },
});

const FLOAT_NAMES = { total: 'total float', free: 'free float', independent: 'independent float' } as const;
const timeBack = figureTemplate({
  id: 'N10.time-worked-back-from-a-float',
  conceptId: 'c3',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const te = rng.int(4, 20);
    const tl = te + rng.int(1, 6);
    const time = rng.int(3, 14);
    const ind = rng.int(1, 6);
    const he = tl + time + ind;
    const hl = he + rng.int(1, 6);
    const kind = rng.pick(['total', 'free', 'independent'] as const);
    const all = { total: hl - te - time, free: he - te - time, independent: ind };
    const f = all[kind];
    const [from, to] = { total: [te, hl], free: [te, he], independent: [tl, he] }[kind] as [number, number];
    const plan = pickPlan(rng);
    const events = [rng.int(2, 5), rng.int(6, 9)] as const;
    const which = kind === 'total' ? 'from the earliest time at the start to the latest time at the end' : kind === 'free' ? 'from earliest time to earliest time' : 'from the latest time at the start to the earliest time at the end';
    const wrong = (a: number, b: number) => b - a - f;
    return {
      text: `${plan.who} is to ${plan.job}. In the network plan, the time of activity ${events[0]}–${events[1]} can no longer be read. But its ${FLOAT_NAMES[kind]} is known to be ${span(f, u)}, and the table shows the times of its two events. How many ${u} does the activity take?`,
      tables: [table(['Event', 'Earliest time', 'Latest time'], [[String(events[0]), String(te), String(tl)], [String(events[1]), String(he), String(hl)]])],
      conventions: [EVENT_FLOATS],
      hints: [`The ${FLOAT_NAMES[kind]} is what a certain window leaves after the work. Which window is it?`],
      working: [{ title: 'Window', text: `${cap(which)}: ${to} − ${from} = ${to - from}` }, { title: 'Less float', text: `${to - from} − ${f} = ${time}` }],
      explanation: `The ${FLOAT_NAMES[kind]} is counted ${which}. What the window holds beyond the float is the work.`,
      answer: time,
      errors: [
        err(kind === 'total' ? wrong(te, he) : wrong(te, hl), kind === 'total' ? 'Used the window of the free float.' : 'Used the window of the total float.', `The ${FLOAT_NAMES[kind]} is counted ${which}.`, true),
        err(wrong(tl, hl), 'Measured from latest time to latest time.', 'No float uses this window.'),
        err(kind === 'independent' ? wrong(te, he) : wrong(tl, he), kind === 'independent' ? 'Used the window of the free float.' : 'Used the window of the independent float.', `The ${FLOAT_NAMES[kind]} is counted ${which}.`),
        err(to - from, 'Forgot to take off the float.', 'The window holds the work and the float.'),
        err(to - from + f, 'Added the float.', 'The float is a part of the window.'),
      ],
    };
  },
  check: (q) => {
    const [[, te, tl], [, he, hl]] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(Number)) as [[number, number, number], [number, number, number]];
    const f = grab(q, /known to be (\d+)/);
    const kind = /But its (\w+) float/.exec(q.prompt.text)?.[1];
    // The only time that gives the float back.
    for (let t = 1; t < 60; t += 1) if ({ total: hl - te - t, free: he - te - t, independent: he - tl - t }[kind as 'total'] === f) return t;
    return NaN;
  },
});

const KINDS = ['free', 'independent', 'interfering'] as const;
const inNetwork = figureTemplate({
  id: 'N10.float-in-a-network-with-dummies',
  conceptId: 'c3',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const arrows = drawFrom(rng, OVERLAPS, 2, 14);
    const t = timesOf(arrows);
    const kind = rng.pick(KINDS);
    const fits = fourFloats(arrows).filter((f, i) => at(arrows, i).dummy !== true && f[kind] > 0 && distinct([f[kind], f.total]) && f.tail > 0);
    if (fits.length === 0) return null;
    const f = rng.pick(fits);
    const a = arrows.find((x) => x.id === f.id) as Arrow;
    const [p, h] = [t.get(a.from), t.get(a.to)] as [{ earliest: number; latest: number }, { earliest: number; latest: number }];
    const plan = pickPlan(rng);
    const text = { free: `${h.earliest} − ${p.earliest} − ${a.time} = ${f.free}`, independent: `${h.earliest} − ${p.latest} − ${a.time} = ${f.independent}`, interfering: `${f.total} − ${f.free} = ${f.interfering}` }[kind];
    const others = ([['total', 'Gave the total float.', 'It counts from the earliest start to the latest finish.'], ['free', 'Gave the free float.', 'It takes for granted that the activity can start at the earliest time, and stops where the next work may start.'], ['independent', 'Gave the independent float.', 'It counts from the latest time of the start event.'], ['interfering', 'Gave the interfering float.', 'It is only the part of the total float that later work would feel.']] as const).filter(([k]) => k !== kind);
    return {
      text: `${plan.who} is to ${plan.job}. The table shows the network of the project. What is the **${kind}** float of activity ${a.id}, in ${u}?`,
      tables: [drawnTable(arrows, u)],
      conventions: [EVENT_FLOATS, START_ZERO],
      hints: [`Find the earliest and the latest time of events ${a.from} and ${a.to} first.`],
      working: [
        { title: 'Event times', text: `Event ${a.from}: ${p.earliest} and ${p.latest}. Event ${a.to}: ${h.earliest} and ${h.latest}.` },
        ...(kind === 'interfering' ? [{ title: 'Total and free float', text: `${h.latest} − ${p.earliest} − ${a.time} = ${f.total}, and ${h.earliest} − ${p.earliest} − ${a.time} = ${f.free}` }] : []),
        { title: cap(`${kind} float`), text },
      ],
      explanation: { free: 'Free float is the delay that no later work feels, if the activity starts at its earliest time.', independent: 'Independent float is what is left even if all earlier work is as late as it may be.', interfering: 'Interfering float is the part of the total float whose use moves later work. It is equal to the slack of the head event.' }[kind],
      answer: f[kind],
      errors: [
        ...others.map(([k, m, w], i) => err(f[k], m, w, i === 0 ? true : undefined)),
        err(f.tail, `Gave the slack of event ${a.from}.`, 'Slack belongs to the event, and the time of the activity is not in it.'),
        err(h.latest - p.latest - a.time, 'Measured from latest time to latest time.', 'No float uses this window.'),
        err(a.time, `Gave the time of ${a.id}.`, 'Float is what is left beside the work.'),
      ],
    };
  },
  check: (q) => {
    const arrows = readDrawn(q);
    const [, kind = '', id = ''] = /\*\*(\w+)\*\* float of activity (\w)/.exec(q.prompt.text) ?? [];
    const a = arrows.find((x) => x.id === id) as Arrow;
    const up = (n: number): number => Math.max(0, ...arrows.filter((x) => x.to === n).map((x) => x.time + up(x.from)));
    const down = (n: number): number => Math.max(0, ...arrows.filter((x) => x.from === n).map((x) => x.time + down(x.to)));
    const end = down(1);
    const e = { te: up(a.from), tl: end - down(a.from), he: up(a.to), hl: end - down(a.to) };
    return { free: e.he - e.te, independent: e.he - e.tl, interfering: e.hl - e.he + a.time }[kind as 'free'] - a.time;
  },
});

// ---------------------------------------------------------------- c4: who feels a delay

const QUIET = 'No other work has to move';
const MOVES = 'Later work must move, but the project ends on time';
const endsLate = (n: number, u: TimeUnit) => `The project ends ${span(n, u)} late`;
const whoFeels = computedTextTemplate({
  id: 'N10.who-feels-the-delay',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const u = pickUnit(rng);
    const free = rng.int(2, 6);
    const total = free + rng.int(2, 6);
    const ind = rng.int(0, free - 1);
    const kind = rng.pick([0, 1, 2]);
    const d = kind === 0 ? rng.int(ind + 1, free) : kind === 1 ? rng.int(free + 1, total) : total + rng.int(1, 5);
    const right = at([QUIET, MOVES, endsLate(d - total, u)], kind);
    const slips = [
      err(endsLate(d, u), 'Took the whole delay for a delay of the project.', `The activity has a total float of ${span(total, u)}, which takes up the first part of any delay.`),
      err(QUIET, 'Took the total float for the free float.', `Only ${span(free, u)} can be lost without any later work moving.`),
      err(MOVES, kind === 0 ? 'Did not look at the free float.' : 'Did not compare the delay with the total float.', kind === 0 ? `The free float of ${span(free, u)} covers the delay, so nobody after it has to move.` : `Only ${span(total, u)} can be lost before the project is late.`),
      err(endsLate(kind === 2 ? d - free : d - ind, u), kind === 2 ? 'Took the free float off the delay.' : 'Took the independent float off the delay.', 'The end of the project depends on the total float.'),
    ].filter((e) => e.value !== right);
    if (!distinct([right, ...slips.map((e) => e.value)])) return null;
    const key = kind === 1 ? QUIET : endsLate(d, u);
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} is to ${plan.job}. An activity off the critical path started at its earliest time, but it takes ${span(d, u)} longer than planned. All other work goes by the plan. What follows?`,
      tables: [table(['Float of the activity', cap(u)], [['Total', String(total)], ['Free', String(free)], ['Independent', String(ind)]])],
      hints: ['Compare the delay with the free float first, and then with the total float.'],
      working: [{ title: 'Free float', text: `${span(d, u)} against ${span(free, u)}: ${d <= free ? 'covered' : 'not covered'}` }, { title: 'Total float', text: `${span(d, u)} against ${span(total, u)}: ${d <= total ? 'covered' : `${d - total} too many`}` }],
      explanation: at([`The delay stays within the free float. As the work before was on time, the independent float does not matter.`, 'The delay is above the free float but within the total float. The team that comes next must be told of its new start.', `The first ${span(total, u)} are taken up by the total float. Only the rest reaches the end of the project.`], kind),
      correct: right,
      errors: [...slips].sort((a, b) => Number(b.value === key) - Number(a.value === key)).slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  check: (q) => {
    const u: TimeUnit = q.prompt.tables?.[0]?.head[1] === 'Days' ? 'days' : 'weeks';
    const [total, free] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1])) as [number, number];
    const d = grab(q, /takes (\d+)/);
    const over = Math.max(0, d - total);
    return over > 0 ? endsLate(over, u) : d > free ? MOVES : QUIET;
  },
});

const twoDelays = computedTextTemplate({
  id: 'N10.two-delays-in-one-project',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const u = pickUnit(rng);
    const jobs = jobsOf(drawFrom(rng, OVERLAPS, 3, 13));
    const s = schedule(jobs);
    const spare = s.rows.filter((r) => r.total > 1);
    if (spare.length < 2) return null;
    const [x, y] = rng.shuffle(spare).slice(0, 2).sort((a, b) => a.id.localeCompare(b.id)) as [(typeof spare)[number], (typeof spare)[number]];
    const [a, b] = [rng.int(1, x.total), rng.int(1, y.total)];
    const now = schedule(jobs.map((j) => (j.id === x.id ? { ...j, time: j.time + a } : j.id === y.id ? { ...j, time: j.time + b } : j)));
    const late = now.duration - s.duration;
    const chain = before(jobs, y.id).includes(x.id) || before(jobs, x.id).includes(y.id);
    if (rng.bool(0.6) ? late === 0 : late > 0) return null;
    const why = chain ? `${x.id} and ${y.id} lie on one path, so they share its float.` : `${x.id} and ${y.id} do not lie on one path, so each has its float to itself.`;
    const options = uniq([lateText(0, u), lateText(a + b, u), lateText(Math.max(a, b), u), lateText(Math.min(a, b), u), lateText(Math.abs(a - b), u), lateText(late + 1, u)]).filter((o) => o !== lateText(late, u));
    const key = late === 0 ? lateText(a + b, u) : lateText(0, u);
    const slip: Record<string, [string, string]> = {
      [lateText(a + b, u)]: ['Added the two delays.', `Neither ${x.id} nor ${y.id} is critical, so float takes up a part at least.`],
      [lateText(0, u)]: ['Compared each delay with the float of its own activity.', `${why} One delay uses up what the other one counts on.`],
    };
    const path = jobPaths(jobs).map((p) => ({ p, t: long(jobs, p) + (p.includes(x.id) ? a : 0) + (p.includes(y.id) ? b : 0) })).sort((m, n) => n.t - m.t)[0] as { p: string[]; t: number };
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} plans to ${plan.job} in ${span(s.duration, u)}. Then it learns that activity **${x.id}** will take ${span(a, u)} longer and activity **${y.id}** ${span(b, u)} longer. By themselves, neither of the two delays would move the end. When will the project end?`,
      tables: [jobTable(jobs, u)],
      conventions: [FINISH_START],
      hints: [`Is there a path that contains both ${x.id} and ${y.id}?`],
      working: [{ title: 'Floats by the plan', text: `${x.id}: ${x.total}, ${y.id}: ${y.total}` }, { title: 'Longest path now', text: `${jobPath(path.p)}: ${path.t}` }, { title: 'Against the plan', text: `${path.t} − ${s.duration} = ${late}` }],
      explanation: `${why} ${late === 0 ? 'Even with both delays, no path is longer than before.' : `Together, the delays are more than the float of the path, by ${span(late, u)}.`}`,
      correct: lateText(late, u),
      errors: [key, ...options.filter((o) => o !== key)].slice(0, 3).map((o, i) => err(o, slip[o]?.[0] ?? 'Did not list the paths again.', slip[o]?.[1] ?? `With the new times, the longest path takes ${span(path.t, u)}, against ${s.duration} in the plan.`, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const u: TimeUnit = / in \d+ weeks?\./.test(q.prompt.text) ? 'weeks' : 'days';
    const jobs = readJobs(q);
    const more = new Map([...q.prompt.text.matchAll(/\*\*(\w)\*\*(?: will take)? (\d+)/g)].map((m) => [m[1] as string, Number(m[2])]));
    return lateText(longest(jobs.map((j) => ({ ...j, time: j.time + (more.get(j.id) ?? 0) }))) - longest(jobs), u);
  },
});

// ---------------------------------------------------------------- c5: at a review

const PACE = 'Work under way goes on at the pace it has had so far. Work that has not begun takes its planned time.';
const review = figureTemplate({
  id: 'N10.end-seen-at-a-review',
  conceptId: 'c5',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const x = again(rng, (r) => {
      const jobs = jobsOf(drawFrom(r, OVERLAPS, 4, 12));
      const s = schedule(jobs);
      const today = r.int(Math.round(s.duration * 0.3), Math.round(s.duration * 0.6));
      const done = s.rows.filter((k) => k.ef <= today).map((k) => k.id);
      const going = s.rows.filter((k) => k.es < today && k.ef > today && k.es > 0);
      if (done.length < 1 || going.length < 1 || going.length > 2) return null;
      const states = going.map((k) => ({ id: k.id, spent: today - k.es, share: r.pick([20, 25, 40, 50, 60, 75, 80]), plan: k.time }));
      const left = states.map((k) => (k.spent * (100 - k.share)) / k.share);
      if (left.some((l) => !Number.isInteger(l) || l > 15)) return null;
      // A pace that a site could have: not above twice, nor below half, the pace of the plan.
      if (states.some((k, i) => k.spent < 2 || k.spent + at(left, i) > 2 * k.plan || 2 * (k.spent + at(left, i)) < k.plan)) return null;
      if (jobs.some((j) => !done.includes(j.id) && !going.some((g) => g.id === j.id) && j.after.every((p) => done.includes(p)))) return null;
      const rest = whatIsLeft(jobs, done, Object.fromEntries(states.map((k, i) => [k.id, at(left, i)])));
      return { jobs, s, today, done, states, left, end: endFrom(today, rest), rest };
    }, 400);
    if (!x) return null;
    const { jobs, s, today, done, states, left, end, rest } = x;
    const byPlan = endFrom(today, whatIsLeft(jobs, done, Object.fromEntries(states.map((k) => [k.id, (k.plan * (100 - k.share)) / 100]))));
    const onTime = endFrom(today, whatIsLeft(jobs, done, Object.fromEntries(states.map((k) => [k.id, k.plan - k.spent]))));
    const path = jobPaths(rest).map((p) => ({ p, t: long(rest, p) })).sort((a, b) => b.t - a.t)[0] as { p: string[]; t: number };
    if (byPlan === end) return null;
    const plan = pickPlan(rng);
    const state = (id: string) => { const k = states.find((y) => y.id === id); return done.includes(id) ? 'Finished' : k ? `${k.share}% done in ${k.spent} days` : 'Not begun'; };
    return {
      text: `${plan.who} is to ${plan.job}. By the plan, this takes ${s.duration} days. At the end of day ${today}, the manager notes how far each activity is. After how many days from the start will the project be finished?`,
      tables: [table(['Activity', 'Comes right after', 'Planned days', `State after day ${today}`], jobs.map((j) => [j.id, after(j), String(j.time), state(j.id)]))],
      conventions: [PACE, FINISH_START],
      hints: ['If 30% took 3 days, the other 70% take 7 at the same pace. Do the same here, then look for the longest path.'],
      working: [
        ...states.map((k, i) => ({ title: `${k.id} still needs`, text: `${k.spent} × ${100 - k.share} ÷ ${k.share} = ${span(at(left, i), 'days')}` })),
        { title: 'Longest way through what is left', text: `${jobPath(path.p)}: ${path.p.map((id) => (rest.find((j) => j.id === id) as Job).time).join(' + ')} = ${path.t}` },
        { title: 'End', text: `${today} + ${path.t} = ${end}` },
      ],
      explanation: `Finished work no longer counts. From day ${today}, the longest way through the rest takes ${path.t} days.`,
      answer: end,
      errors: [
        err(byPlan, 'Took the open share of the planned time.', 'The pace so far says how long the rest takes, not the plan.', true),
        err(s.duration, 'Kept to the plan.', 'The plan does not know how the work has gone.'),
        err(onTime, 'Took what the plan left for the work under way.', 'The share that is done shows that the work runs faster or slower than planned.'),
        err(today + sum(rest.map((j) => j.time)), 'Added up all that is left.', 'Work goes on side by side.'),
        err(path.t, 'Forgot the days that are gone.', `The question asks for the days from the start, so ${today} must be added.`),
        err(today + schedule(jobs.filter((j) => !done.includes(j.id)).map((j) => ({ ...j, after: j.after.filter((p) => !done.includes(p)) }))).duration, 'Counted the work under way in full.', 'A part of it is done already.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const today = grab(q, /end of day (\d+)/);
    const jobs = rows.map(([id = '', list = '', t = '', state = '']) => {
      const m = /^(\d+)% done in (\d+) days/.exec(state);
      const time = state === 'Finished' ? 0 : m ? (Number(m[2]) / Number(m[1])) * 100 - Number(m[2]) : Number(t);
      return { id, time: Math.round(time * 1e6) / 1e6, after: list === 'None' ? [] : list.split(', ') };
    });
    return today + longest(jobs);
  },
});

const saves = (xs: readonly { n: string; d: number }[], u: TimeUnit) => cap(xs.map((x) => `${span(x.d, u)} on ${x.n}`).join(', '));
const winBack = computedTextTemplate({
  id: 'N10.time-to-win-back',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const u = pickUnit(rng);
    const today = rng.int(8, 30);
    const room = rng.int(12, 30);
    const count = rng.pick([1, 2, 2, 3]);
    const over = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, count);
    const gaps = [...over, ...rng.shuffle([-1, -2, -3, -4, 0]).slice(0, 3 - count)];
    const chains = rng.shuffle(gaps).map((g, i) => ({ n: at(['P', 'Q', 'R'], i), t: room + g, g }));
    const late = chains.filter((c) => c.g > 0).map((c) => ({ n: c.n, d: c.g }));
    const worst = [...late].sort((a, b) => b.d - a.d)[0] as { n: string; d: number };
    const right = saves(late, u);
    const plan = pickPlan(rng);
    const pool = [
      err(saves([worst], u), 'Looked at the longest chain only.', `Then the other late ${late.length > 2 ? 'chains hold' : 'chain holds'} up the end.`),
      err(saves(late.map((x) => ({ ...x, d: worst.d })), u), 'Asked the same saving of all late chains.', 'Each chain has to save only what it is over the date.'),
      err(saves(chains.map((c) => ({ n: c.n, d: worst.d })), u), 'Asked a saving of every chain.', 'What a chain needs to save depends on its own length.'),
      err(`${span(sum(late.map((x) => x.d)), u)} on ${worst.n}`, 'Put all savings on one chain.', 'A saving on one chain does not shorten another.'),
      err(saves(late.map((x) => ({ ...x, d: x.d + 1 })), u), 'Saved one too many.', 'The date itself is still in time.'),
      err(saves([{ n: worst.n, d: worst.d + today }], u), 'Compared the wrong figures.', 'Take the days that are gone off the date first.'),
    ].filter((e) => e.value !== right);
    const shown = pool.filter((e, i) => pool.findIndex((y) => y.value === e.value) === i).slice(0, 3);
    if (shown.length < 3) return null;
    return {
      text: `${plan.who} is to ${plan.job} and must hand over after ${span(today + room, u)} at the latest. At a review, ${span(today, u)} have gone. The table shows the chains of work that are left. They have no activity in common. Where must time be saved, at least, to keep the date?`,
      tables: [table(['Chain', `Time still needed (${u})`], chains.map((c) => [c.n, String(c.t)]))],
      hints: [`How many ${u} are left until the date?`],
      working: [{ title: 'Time left', text: `${today + room} − ${today} = ${room}` }, ...chains.map((c) => ({ title: `Chain ${c.n}`, text: c.g > 0 ? `${c.t} − ${room} = ${c.g} too long` : c.g === 0 ? 'Just in time' : `${span(-c.g, u)} to spare` }))],
      explanation: `${late.length === 1 ? `Only chain ${worst.n} has` : `The chains ${listed(late.map((x) => x.n))} have`} negative float: ${late.length === 1 ? 'it needs' : 'they need'} more time than is left. ${late.length === 3 ? 'None of the three may be forgotten.' : 'The rest can go on by the plan.'}`,
      correct: right,
      errors: shown.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  check: (q) => {
    const [date, gone] = [grab(q, /after (\d+) (?:days|weeks) at the latest/), grab(q, /review, (\d+)/)];
    const u: TimeUnit = /weeks/.test(q.prompt.text) ? 'weeks' : 'days';
    return saves((q.prompt.tables?.[0]?.rows ?? []).filter((r) => gone + Number(r[1]) > date).map((r) => ({ n: at(r, 0), d: gone + Number(r[1]) - date })), u);
  },
});

// ---------------------------------------------------------------- c6: one crane, few people

const MACHINES = ['crane', 'digger', 'concrete pump', 'welding robot', 'drilling rig', 'lifting platform'] as const;
const first = (id: string, n: number, u: TimeUnit) => `${id} first, ${span(n, u)}`;
const oneCrane = computedTextTemplate({
  id: 'N10.which-gets-the-machine-first',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const u = pickUnit(rng);
    const jobs = jobsOf(drawFrom(rng, [...OVERLAPS, ...NO_DUMMY] as typeof OVERLAPS, 2, 12));
    const s = schedule(jobs);
    const free = jobs.flatMap((x, i) => jobs.slice(i + 1).filter((y) => !before(jobs, y.id).includes(x.id) && !before(jobs, x.id).includes(y.id)).map((y) => [x.id, y.id] as const));
    if (free.length === 0) return null;
    const [x, y] = rng.pick(free);
    const [best, other] = machineOrders(jobs, [x, y]) as [{ order: string[]; duration: number }, { order: string[]; duration: number }];
    if (best.duration === other.duration || best.duration === s.duration) return null;
    const [a, b] = [at(best.order, 0), at(best.order, 1)];
    const added = s.duration + Math.min(rowOf(s, x).time, rowOf(s, y).time);
    const early = rowOf(s, x).es === rowOf(s, y).es ? null : rowOf(s, x).es < rowOf(s, y).es ? x : y;
    const wrong = uniq([first(b, other.duration, u), first(b, best.duration, u), ...(added !== best.duration ? [first(a, added, u)] : []), ...(added !== other.duration ? [first(b, added, u)] : [])]).filter((o) => o !== first(a, s.duration, u));
    if (wrong.length < 2 || !distinct([first(a, best.duration, u), first(a, s.duration, u), ...wrong])) return null;
    const plan = pickPlan(rng);
    const machine = rng.pick(MACHINES);
    const path = (o: { order: string[] }) => `${at(o.order, 1)} waits for ${at(o.order, 0)}`;
    return {
      text: `${plan.who} plans to ${plan.job}. If people and machines were free at any time, this would take ${span(s.duration, u)}. But activities **${x}** and **${y}** both need the only ${machine}, from their first to their last ${oneOf(u)}. Which of them should have it first, and how long does the project take then at least?`,
      tables: [jobTable(jobs, u)],
      conventions: [FINISH_START, 'Work with the machine is not interrupted once it has begun.'],
      hints: [`Work the plan out twice: once with ${y} after ${x}, and once with ${x} after ${y}.`],
      working: [best, other].map((o) => ({ title: `${at(o.order, 0)} first`, text: `${path(o)}: the longest path takes ${span(o.duration, u)}` })),
      explanation: `The machine adds a condition that is not in the list. ${a} first gives ${span(best.duration, u)}, and ${b} first ${other.duration}. ${early === b ? `${b} could start sooner, but the first who can start need not be the best to begin with.` : 'What counts is the work that still follows each of them.'}`,
      correct: first(a, best.duration, u),
      errors: [
        err(first(a, s.duration, u), 'Left the machine out of the plan.', `${x} and ${y} cannot go on side by side in the way the plan takes for granted.`, true),
        ...wrong.slice(0, 2).map((o) => err(o, o === first(b, other.duration, u) ? 'Did not try the other order.' : 'Did not follow the longest path.', `With ${a} first, the project takes ${span(best.duration, u)}, and with ${b} first ${span(other.duration, u)}.`)),
      ],
    };
  },
  check: (q) => {
    const jobs = readJobs(q);
    const u: TimeUnit = /would take \d+ weeks?/.test(q.prompt.text) ? 'weeks' : 'days';
    const [x, y] = [...q.prompt.text.matchAll(/\*\*(\w)\*\*/g)].map((m) => m[1]) as [string, string];
    const end = (a: string, b: string) => longest(jobs.map((j) => (j.id === b ? { ...j, after: [...j.after, a] } : j)));
    return end(x, y) < end(y, x) ? first(x, end(x, y), u) : first(y, end(y, x), u);
  },
});

interface Loose extends Team {
  spare: number;
}
const moveText = (id: string, s: number) => `Start ${id} after day ${s}`;
const looseTable = (xs: readonly Loose[]) => table(['Activity', 'Start (after day)', 'Time (days)', 'Workers each day', 'Free float'], xs.map((x) => [x.id, String(x.start), String(x.time), String(x.need), String(x.spare)]));
const peakWith = (xs: readonly Loose[], id: string, start: number) => Math.max(...needByDay(xs.map((x) => (x.id === id ? { ...x, start } : x))));
const oneMove = computedTextTemplate({
  id: 'N10.move-that-keeps-the-limit',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const x = again(rng, (r) => {
      const end = r.int(14, 20);
      const cut = r.int(5, end - 6);
      const xs: Loose[] = [{ id: 'A', start: 0, time: cut, need: r.int(3, 7), spare: 0 }, { id: 'B', start: cut, time: end - cut, need: r.int(3, 7), spare: 0 }];
      for (const id of ['C', 'D', 'E']) {
        const start = r.int(0, end - 7);
        const time = r.int(2, 5);
        xs.push({ id, start, time, need: r.int(2, 7), spare: Math.max(0, Math.min(r.int(1, 9), end - start - time)) });
      }
      const top = Math.max(...needByDay(xs));
      const moves = xs.filter((t) => t.spare > 0).flatMap((t) => Array.from({ length: t.spare + 3 }, (_, i) => ({ id: t.id, start: t.start + i + 1, ok: i + 1 <= t.spare, peak: peakWith(xs, t.id, t.start + i + 1) })));
      const limit = top - r.int(1, 4);
      const good = moves.filter((m) => m.ok && m.peak <= limit);
      if (good.length === 0) return null;
      const right = r.pick(good);
      const over = r.shuffle(moves.filter((m) => !m.ok && m.peak <= limit));
      const small = r.shuffle(moves.filter((m) => m.ok && m.peak > limit && m.id === right.id));
      const other = r.shuffle(moves.filter((m) => m.ok && m.peak > limit && m.id !== right.id));
      const wrong = [over[0], small[0], other[0], small[1], other[1]].filter((m) => m !== undefined).slice(0, 3);
      return wrong.length === 3 ? { xs, limit, right, wrong, top } : null;
    }, 200);
    if (!x) return null;
    const plan = pickPlan(rng);
    const why = (m: (typeof x.wrong)[number]) => (m.ok ? `Then some day still needs ${m.peak} workers.` : `${m.id} has a free float of only ${span(at(x.xs.filter((t) => t.id === m.id), 0).spare, 'days')}. A later start holds up other work or the end.`);
    return {
      text: `${plan.who} plans to ${plan.job} and has ${x.limit} workers. The table shows the plan with every activity at its earliest start. On the busiest day it needs ${x.top}. One activity is to be moved so that no day needs more than ${x.limit}. No other work may move, and the project must not end later. Which change does it?`,
      tables: [looseTable(x.xs)],
      conventions: ['Work that starts “after day 4” begins on day 5 and is not interrupted.', 'A and B are critical.', 'All workers can do all the work.'],
      hints: ['Leave out any start that goes beyond the free float. Then add up the busy days again.'],
      working: [{ title: 'Within the float?', text: `${x.right.id} may start as late as after day ${at(x.xs.filter((t) => t.id === x.right.id), 0).start + at(x.xs.filter((t) => t.id === x.right.id), 0).spare}.` }, { title: 'Highest need after the move', text: `${x.right.peak} workers` }],
      explanation: `With ${x.right.id} starting after day ${x.right.start}, no day needs more than ${x.right.peak} workers, and all other work stays where it is.`,
      correct: moveText(x.right.id, x.right.start),
      errors: x.wrong.map((m, i) => err(moveText(m.id, m.start), m.ok ? 'Did not add up the days again.' : 'Moved the work beyond its float.', why(m), i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).map(([id = '', ...r]) => { const [start = 0, time = 0, need = 0, spare = 0] = r.map(Number); return { id, start, time, need, spare }; });
    const limit = grab(q, /has (\d+) workers/);
    const fits = q.options.filter((o) => {
      const [, id = '', s = ''] = /^Start (\w) after day (\d+)$/.exec(o.text) ?? [];
      const t = xs.find((x) => x.id === id) as Loose;
      if (Number(s) > t.start + t.spare) return false;
      for (let day = 1; day <= 30; day += 1) if (sum(xs.map((x) => { const from = x.id === id ? Number(s) : x.start; return day > from && day <= from + x.time ? x.need : 0; })) > limit) return false;
      return true;
    });
    return fits.length === 1 ? at(fits, 0).text : '';
  },
});

const SHARE: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Percentages in the options are rounded to the nearest whole number.' };
const useOfPeople = figureTemplate({
  id: 'N10.use-of-a-steady-team',
  conceptId: 'c6',
  difficulty: 'easy',
  format: SHARE,
  build(rng) {
    const parts = [0, 1, 2, 3].map(() => ({ days: rng.int(2, 9), need: rng.int(4, 20) }));
    const days = sum(parts.map((p) => p.days));
    const work = sum(parts.map((p) => p.days * p.need));
    const top = Math.max(...parts.map((p) => p.need));
    if (!distinct(parts.map((p) => p.need))) return null;
    const exact = (100 * work) / (top * days);
    if (Math.abs((exact % 1) - 0.5) < 0.03 || exact > 90) return null;
    let day = 0;
    const plan = pickPlan(rng);
    const flat = (100 * sum(parts.map((p) => p.need))) / (4 * top);
    return {
      text: `${plan.who} is to ${plan.job}. The table shows the workers that the plan needs. The firm wants to keep one team from the first to the last day, large enough for the busiest day. For what share of its paid days is this team really needed?`,
      tables: [table(['Days', 'Workers needed'], parts.map((p) => { const from = day + 1; day += p.days; return [`${from} to ${day}`, String(p.need)]; }))],
      conventions: ['Share = worker-days needed ÷ worker-days paid. The options are rounded to the nearest whole per cent.'],
      hints: ['How many days does each line cover?'],
      working: [{ title: 'Needed', text: `${parts.map((p) => `${p.days} × ${p.need}`).join(' + ')} = ${work} worker-days` }, { title: 'Paid', text: `${days} × ${top} = ${days * top} worker-days` }, { title: 'Share', text: `${work} ÷ ${days * top} = ${Math.round(exact)}%` }],
      explanation: `The team of ${top} is paid for ${days * top} days and needed for ${work}. Moving work within its float would lower the peak and raise this share.`,
      answer: Math.round(exact),
      errors: [
        err(flat, 'Took the plain average of the four lines.', 'The lines do not cover the same number of days.', true),
        err(100 - exact, 'Gave the share that is not needed.', 'The question asks for the share that is needed.'),
        err((100 * parts.filter((p) => p.need === top)[0]!.days) / days, 'Gave the share of the busiest days.', 'On the other days a part of the team is needed too.'),
        err((100 * Math.min(...parts.map((p) => p.need))) / top, 'Compared the quietest with the busiest days.', 'All days of the project count.'),
      ],
    };
  },
  check: (q) => {
    const all = (q.prompt.tables?.[0]?.rows ?? []).flatMap(([d = '', n = '']) => { const [a = 0, b = 0] = d.split(' to ').map(Number); return Array.from({ length: b - a + 1 }, () => Number(n)); });
    return Math.round((100 * sum(all)) / (Math.max(...all) * all.length));
  },
});

export const figureTemplates: Template[] = [throughDummies, linked, whoFeels, useOfPeople, daysBeforeRival, latestAtDummy, timeBack, winBack, oneMove, countDummies, inNetwork, twoDelays, review, oneCrane].map(twoMarks) as Template[];
