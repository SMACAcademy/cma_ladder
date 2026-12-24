/**
 * T25 figure templates: the floats of an activity, people needed from day to day, and what it costs to shorten a
 * project. Each `check` reads the printed table again and takes another road: paths for the floats, all combinations
 * of days for the costs.
 */
import { table } from '@/content/rich';
import { criticalPaths, jobPaths, pathTime, toJobs } from '@/engine/operations/network';
import { cheapestPlans, costSlope } from '@/engine/operations/crashing';
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { RUPEES, cell, computedTextTemplate, err, figureTemplate, grab, rupees, sum, val } from '../C/costing.shared';
import { TIMES, ancestors, listed } from './T24.figures';
import { FINISH_START, draw, jobPath, jobTable, lateAndEarly, pickProject, pickUnit, readJobs, rowOf, schedule, span } from './T24.networks';
import { cleanSteps, crashTable, dayText, drawCrash, leastExtra, needByDay, readCrash, readTeams, stepText, stretches, teamTable, teamsText, type Team } from './T25.plans';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const target = (q: { prompt: { text: string } }) => /activity \*\*([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '';
const SHORTEST = 'The project is to be finished as soon as possible.';
const CHEAP = ['Each day saved on an activity costs the same.', FINISH_START];

// ---------------------------------------------------------------- c1: total float

const totalFromTimes = figureTemplate({
  id: 'T25.total-float-from-times',
  conceptId: 'c1',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const [es, t, f] = [rng.int(3, 20), rng.int(3, 12), rng.int(2, 11)];
    if (es === f || t === f) return null;
    const lf = es + t + f;
    return {
      text: `In a project to ${pickProject(rng)}, one activity can start after ${span(es, u)} at the earliest. It takes ${span(t, u)}, and it must be finished after ${span(lf, u)} at the latest, or the project is late. What is its total float in ${u}?`,
      hints: ['How much time is there between these two dates, and how much of it is needed for the work?'],
      working: [
        { title: 'Time there is', text: `${lf} − ${es} = ${lf - es}` },
        { title: 'Less the time of the activity', text: `${lf - es} − ${t} = ${f}` },
      ],
      explanation: `Total float = latest finish − earliest start − time of the activity. The activity has a window of ${lf - es} and needs ${t} of it.`,
      answer: f,
      errors: [
        err(lf - es, 'Forgot the time of the activity itself.', `Of the ${lf - es} ${u} there are, ${t} are needed for the work.`, true),
        err(lf - t, 'Gave the latest start.', 'Take off the earliest start too, and you get the float.'),
        err(es + t, 'Gave the earliest finish.', 'The float is the latest finish less this figure.'),
        err(Math.abs(lf - es - 2 * t), 'Took the time of the activity off twice.', 'It is needed once.'),
      ],
    };
  },
  check: (q) => grab(q, /finished after (\d+)/) - grab(q, /start after (\d+)/) - grab(q, /takes (\d+)/),
});

const totalInNetwork = figureTemplate({
  id: 'T25.total-float-in-a-network',
  conceptId: 'c1',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const loose = jobs.filter((j) => rowOf(s, j.id).total > 0);
    if (loose.length === 0) return null;
    const j = rng.pick(loose);
    const r = rowOf(s, j.id);
    const paths = jobPaths(jobs).map((p) => ({ p, t: pathTime(jobs, p) })).sort((a, b) => b.t - a.t);
    const mine = paths.filter((x) => x.p.includes(j.id));
    const short = at(paths, paths.length - 1).t;
    // Otherwise the right figure would nearly always be the lowest one.
    if (at(mine, 0).t === at(paths, 1).t && r.free === 0 && rng.next() < 0.7) return null;
    return {
      text: `A firm plans to ${pickProject(rng)}. By how many ${u} can activity **${j.id}** be late without delaying the end of the project?`,
      tables: [jobTable(jobs, u)],
      conventions: [SHORTEST, FINISH_START],
      hints: [`Compare the longest path of all with the longest path through ${j.id}.`],
      working: [
        { title: 'Critical path', text: `${jobPath(at(paths, 0).p)}: ${s.duration}` },
        { title: `Longest path through ${j.id}`, text: `${jobPath(at(mine, 0).p)}: ${at(mine, 0).t}` },
        { title: 'Total float', text: `${s.duration} − ${at(mine, 0).t} = ${r.total}` },
      ],
      explanation: `This is the total float of ${j.id}. By the two passes: latest finish ${r.lf} − earliest finish ${r.ef} = ${r.total}.`,
      answer: r.total,
      errors: [
        err(r.free, 'Gave the free float.', 'It leaves the following activities where they are. The question asks only about the end of the project.', (r.free > 0) || undefined),
        err(r.total + r.time, 'Took the window for the work as the float.', `The time of ${j.id} itself has to be taken off.`, (r.free === 0) || undefined),
        err(s.duration - at(paths, 1).t, 'Compared the two longest paths of the project.', `${j.id} lies on a shorter path than that.`),
        err(s.duration - short, 'Compared with the shortest path of the project.', `What counts is the longest path that contains ${j.id}.`),
        err(s.duration - at(mine, mine.length - 1).t, `Compared with a shorter path through ${j.id}.`, `The longest path through ${j.id} would then run past the end.`),
        err(r.ls, 'Gave the latest start.', 'Take the earliest start from it.'),
        err(s.duration - r.ef, `Counted all the time after the earliest finish of ${j.id}.`, 'Later activities need a part of it.'),
      ].filter((e) => e.value !== r.total),
    };
  },
  check: (q) => {
    const x = lateAndEarly(readJobs(q), target(q));
    return x.duration - x.es - x.tail;
  },
});

const shared = figureTemplate({
  id: 'T25.float-after-a-delay-before-it',
  conceptId: 'c1',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const pairs = jobs.flatMap((j) => ancestors(jobs, j.id).map((p) => ({ j, p })))
      .filter(({ j, p }) => rowOf(s, j.id).total > 2 && rowOf(s, p).total > 1);
    if (pairs.length === 0) return null;
    const { j, p } = rng.pick(pairs);
    const [f, g] = [rowOf(s, j.id).total, rowOf(s, p).total];
    const late = rng.int(2, Math.min(g, 9));
    const now = rowOf(schedule(jobs.map((x) => (x.id === p ? { ...x, time: x.time + late } : x))), j.id);
    if (now.total === f || now.total < 1) return null;
    const free = rowOf(s, p).free;
    return {
      text: `A firm plans to ${pickProject(rng)}. In the plan, activity **${j.id}** has a total float of ${span(f, u)}. Now ${p} takes ${span(late, u)} longer than planned. What total float is left for ${j.id}, in ${u}?`,
      tables: [jobTable(jobs, u)],
      conventions: ['All other times stay as planned.', FINISH_START],
      hints: [`When can ${j.id} start now?`],
      working: [
        { title: `Earliest start of ${j.id}`, text: `${rowOf(s, j.id).es} by the plan, ${now.es} after the delay of ${p}` },
        { title: `Latest start of ${j.id}`, text: `${now.ls}. The end of the project has not moved, so this has not changed.` },
        { title: 'Float left', text: `${now.ls} − ${now.es} = ${now.total}` },
      ],
      explanation: `Activities on one path share their float. ${p} has used up ${f - now.total} of it, and ${j.id} can use only what is left.`,
      answer: now.total,
      errors: [
        err(f, 'Took it that each activity has a float of its own.', `${j.id} starts later now, but its latest start is the same.`, true),
        err(f + late, 'Added the delay to the float.', 'A delay uses up float. It does not give any.'),
        err(g - late, `Gave the float that ${p} has left.`, `The question asks for ${j.id}.`),
        err(f - late, 'Took off the whole delay.', free > 0 ? `${p} could be ${span(free, u)} late before ${j.id} was touched.` : `Look at the earliest start of ${j.id}: it moves by ${now.es - rowOf(s, j.id).es}.`),
        err(late, 'Gave the delay.', 'The question asks what is left of the float.'),
        err(now.es - rowOf(s, j.id).es, `Gave the part of the float that ${p} has used.`, 'What is left is the old float less this figure.'),
      ].filter((e) => e.value !== now.total),
    };
  },
  check: (q) => {
    const [, p, late] = /Now ([A-J]) takes (\d+) /.exec(q.prompt.text) ?? [];
    const jobs = readJobs(q).map((j) => (j.id === p ? { ...j, time: j.time + Number(late) } : j));
    const x = lateAndEarly(jobs, target(q));
    return x.duration - x.es - x.tail;
  },
});

// ---------------------------------------------------------------- c2: free float

const freeFromStarts = figureTemplate({
  id: 'T25.free-float-before-two-others',
  conceptId: 'c2',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const [es, t, free, more, extra] = [rng.int(2, 15), rng.int(3, 10), rng.int(2, 9), rng.int(1, 6), rng.int(1, 6)];
    const ef = es + t;
    const [first, second] = [ef + free, ef + free + more];
    const lf = first + extra;
    if (free === t || lf === second) return null;
    const [g, h] = rng.next() < 0.5 ? [first, second] : [second, first];
    return {
      text: `In a project to ${pickProject(rng)}, activities G and H both come right after activity F. F can start after ${span(es, u)} at the earliest and takes ${span(t, u)}. Its latest finish is ${lf}. The table shows when G and H can start at the earliest. What is the free float of F in ${u}?`,
      tables: [table(['Activity', `Earliest start (${u} from the start)`], [['G', String(g)], ['H', String(h)]])],
      hints: ['How late may F be finished if neither G nor H is to be held up?'],
      working: [
        { title: 'Earliest finish of F', text: `${es} + ${t} = ${ef}` },
        { title: 'First activity to follow', text: `The lower of ${g} and ${h}: ${first}` },
        { title: 'Free float', text: `${first} − ${ef} = ${free}` },
      ],
      explanation: 'Free float = earliest start of the next activity − earliest finish. With two activities to follow, the one that can start sooner counts.',
      answer: free,
      errors: [
        err(lf - ef, 'Gave the total float.', 'It is measured up to the latest finish. That could already hold up the next activity.', true),
        err(second - ef, 'Took the activity that starts later.', 'The other one would then be held up.'),
        err(first - es, 'Forgot the time of F itself.', `F needs ${t} of these ${u}.`),
        err(lf - first, 'Gave the total float less the free float.', 'That part of the float does touch the next activity.'),
      ],
    };
  },
  check: (q) => Math.min(val(q, 'G'), val(q, 'H')) - grab(q, /start after (\d+)/) - grab(q, /and takes (\d+)/),
});

const freeInNetwork = figureTemplate({
  id: 'T25.free-float-in-a-network',
  conceptId: 'c2',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const jobs = toJobs(draw(rng));
    const s = schedule(jobs);
    const fit = jobs.filter((j) => rowOf(s, j.id).free > 0 && jobs.some((x) => x.after.includes(j.id)));
    if (fit.length === 0) return null;
    const j = rng.pick(fit);
    const r = rowOf(s, j.id);
    if (r.free === r.total && rng.next() < 0.6) return null;
    const next = jobs.filter((x) => x.after.includes(j.id)).map((x) => rowOf(s, x.id));
    const first = Math.min(...next.map((x) => x.es));
    const holds = at(next.filter((x) => x.es === first), 0);
    return {
      text: `A firm plans to ${pickProject(rng)}. Every activity is to start as early as it can. By how many ${u} can activity **${j.id}** be late without any later activity having to start later?`,
      tables: [jobTable(jobs, u)],
      conventions: [FINISH_START],
      hints: [`Find the earliest finish of ${j.id} and the earliest start of ${listed(next.map((x) => x.id))}.`],
      working: [
        { title: `Earliest finish of ${j.id}`, text: `${r.es} + ${r.time} = ${r.ef}` },
        ...next.map((x) => ({ title: `Earliest start of ${x.id}`, text: `${x.es}, when all of ${listed(at(jobs.filter((y) => y.id === x.id), 0).after)} are finished` })).map((w, i) => (at(jobs.filter((y) => y.id === at(next, i).id), 0).after.length === 1 ? { ...w, text: `${at(next, i).es}, when ${j.id} is finished` } : w)),
        { title: 'Free float', text: `${first} − ${r.ef} = ${r.free}` },
      ],
      explanation: `This is the free float of ${j.id}. ${holds.id} cannot start before ${first} anyway, as it waits for other work too.`,
      answer: r.free,
      errors: [
        err(r.total, 'Gave the total float.', 'It saves the end of the project, but later activities may have to move.', (r.total !== r.free) || undefined),
        err(first - r.es, `Forgot the time of ${j.id} itself.`, `${j.id} needs ${r.time} of these ${u}.`, (r.total === r.free) || undefined),
        err(r.time, `Gave the time of ${j.id}.`, 'The float is the time that is not needed for the work.'),
        err(r.total - r.free, 'Gave the part of the float that touches later work.', 'Free float is the other part.'),
        err(s.duration - r.ef, 'Measured up to the end of the project.', 'The next activity starts long before that.'),
        err(r.free + r.total, 'Added the two floats.', 'The free float is a part of the total float.'),
      ].filter((e) => e.value !== r.free),
    };
  },
  check: (q) => {
    const jobs = readJobs(q);
    const id = target(q);
    const time = at(jobs.filter((j) => j.id === id), 0).time;
    return Math.min(...jobs.filter((j) => j.after.includes(id)).map((j) => lateAndEarly(jobs, j.id).es)) - lateAndEarly(jobs, id).es - time;
  },
});

// ---------------------------------------------------------------- c3: independent and interfering float

interface Ends { te: number; tl: number; he: number; hl: number; t: number }
function drawEnds(rng: { int: (a: number, b: number) => number }): Ends {
  const [te, slack, t, ind, more] = [rng.int(4, 16), rng.int(1, 6), rng.int(3, 11), rng.int(1, 9), rng.int(1, 6)];
  const tl = te + slack;
  const he = tl + t + ind;
  return { te, tl, he, hl: he + more, t };
}
const endsTable = (e: Ends, u: string) => table(['Event', `Earliest time (${u})`, `Latest time (${u})`], [['4', String(e.te), String(e.tl)], ['7', String(e.he), String(e.hl)]]);
const readEnds = (q: Parameters<typeof val>[0]): Ends => ({ te: val(q, '4', 1), tl: val(q, '4', 2), he: val(q, '7', 1), hl: val(q, '7', 2), t: grab(q, /4–7 takes (\d+)/) });

const independent = figureTemplate({
  id: 'T25.independent-float-from-event-times',
  conceptId: 'c3',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const u = pickUnit(rng);
    const e = drawEnds(rng);
    const answer = e.he - e.tl - e.t;
    return {
      text: `In a project to ${pickProject(rng)}, activity 4–7 takes ${span(e.t, u)}. The table shows the times of the two events. What is the independent float of the activity in ${u}?`,
      tables: [endsTable(e, u)],
      hints: ['Think of the worst case on both sides: the start as late as it may be, and the end as early as the next work may want it.'],
      working: [
        { title: 'Start at the latest time of event 4', text: String(e.tl) },
        { title: 'End by the earliest time of event 7', text: String(e.he) },
        { title: 'Independent float', text: `${e.he} − ${e.tl} − ${e.t} = ${answer}` },
      ],
      explanation: 'Independent float = earliest time of the end event − latest time of the start event − time of the activity. It remains even if all earlier work is late and no later work may wait.',
      answer,
      errors: [
        err(e.he - e.te - e.t, 'Gave the free float.', 'It takes for granted that the activity can start at the earliest time.', true),
        err(e.hl - e.he, 'Gave the slack of event 7.', 'Slack belongs to the event. The time of the activity is not in it.'),
        err(e.tl - e.te, 'Gave the slack of event 4.', 'Slack belongs to the event. The time of the activity is not in it.'),
        err(e.hl - e.te - e.t, 'Gave the total float.', 'It uses the best case on both sides.'),
        err(e.hl - e.tl - e.t, 'Measured from latest time to latest time.', 'The end event has to be reached at its earliest time.'),
        err(e.he - e.tl, 'Forgot the time of the activity.', `${e.t} ${u} are needed for the work.`),
      ],
    };
  },
  check: (q) => {
    const e = readEnds(q);
    return e.he - e.tl - e.t;
  },
});

const threeText = (a: number, b: number, c: number) => `Total ${a}, free ${b}, independent ${c}`;
const threeFloats = computedTextTemplate({
  id: 'T25.three-floats-of-an-activity',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const u = pickUnit(rng);
    const e = drawEnds(rng);
    const [tot, free, ind] = [e.hl - e.te - e.t, e.he - e.te - e.t, e.he - e.tl - e.t];
    const other = e.hl - e.tl - e.t;
    return {
      text: `In a project to ${pickProject(rng)}, activity 4–7 takes ${span(e.t, u)}. The table shows the times of its two events. Which are its three floats, in ${u}?`,
      tables: [endsTable(e, u)],
      hints: ['Which of the four times gives the widest window, and which gives the narrowest?'],
      working: [
        { title: 'Total float', text: `${e.hl} − ${e.te} − ${e.t} = ${tot}` },
        { title: 'Free float', text: `${e.he} − ${e.te} − ${e.t} = ${free}` },
        { title: 'Independent float', text: `${e.he} − ${e.tl} − ${e.t} = ${ind}` },
      ],
      explanation: `Total and free float both count from the earliest start. The free float stops at the earliest time of event 7, and the total float at its latest. The independent float counts from the latest time of event 4.`,
      correct: threeText(tot, free, ind),
      errors: [
        err(threeText(tot, other, ind), 'Took the free float from the latest start to the latest finish.', `Free float runs from the earliest start to the earliest time of event 7: ${free}.`, true),
        err(threeText(free, tot, ind), 'Exchanged total and free float.', 'The free float is a part of the total float, so it can never be larger.'),
        err(threeText(tot + e.t, free + e.t, ind + e.t), 'Forgot the time of the activity.', `The ${span(e.t, u)} for the work must be taken off each window.`),
        err(threeText(tot, free, e.tl - e.te), 'Gave the slack of event 4 as the independent float.', 'That is how much later the activity may have to start.'),
      ].filter((x, i, all) => all.findIndex((y) => y.value === x.value) === i),
    };
  },
  check: (q) => {
    const e = readEnds(q);
    /** The most that can be waited if the work starts at `from` and must end by `by`, found by trying. */
    const wait = (from: number, by: number) => {
      let d = 0;
      while (from + d + 1 + e.t <= by) d += 1;
      return d;
    };
    return threeText(wait(e.te, e.hl), wait(e.te, e.he), wait(e.tl, e.he));
  },
});

// ---------------------------------------------------------------- c4: people

function drawTeams(rng: { int: (a: number, b: number) => number }, roomy = false): Team[] {
  const [a, b, c] = [rng.int(2, 5), rng.int(roomy ? 4 : 3, 7), rng.int(3, 6)];
  const need = () => rng.int(2, 12);
  const d = rng.int(2, roomy ? 3 : 6);
  // With `roomy`, D can move by two days or more.
  const e = rng.int(2, roomy ? Math.min(4, b + c - d - 2) : 6);
  return [
    { id: 'A', start: 0, time: a, need: need() },
    { id: 'B', start: a, time: b, need: need() },
    { id: 'C', start: a, time: d, need: need() },
    { id: 'D', start: a + d, time: e, need: need() },
    { id: 'E', start: a + b, time: c, need: need() },
  ];
}

const peak = figureTemplate({
  id: 'T25.most-workers-on-one-day',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const xs = drawTeams(rng);
    const need = needByDay(xs);
    const top = Math.max(...need);
    const parts = stretches(xs);
    const highs = parts.filter((p) => p.need === top);
    const high = at(highs, 0);
    const busy = high.ids;
    const touch = Math.max(...Array.from({ length: need.length + 1 }, (_, d) => sum(xs.filter((x) => x.start <= d && d <= x.start + x.time).map((x) => x.need))));
    if (busy.length < 2 || parts.length > 5) return null;
    return {
      text: `The table shows a plan to ${pickProject(rng)}. What is the highest number of workers needed on any one day?`,
      tables: [teamTable(xs)],
      conventions: ['“Start (after day) 4” means that the work begins on day 5.', 'All workers can do all the work.'],
      hints: ['Draw a bar for each activity, and add up the bars that lie above each other.'],
      working: parts.map((p) => ({ title: dayText(p).replace('d', 'D'), text: `${teamsText(xs, p.ids)}${p.ids.length > 1 ? ` = ${p.need}` : ''}` })),
      explanation: `The peak is ${highs.length > 1 ? 'first reached ' : ''}on ${dayText(high)}, when ${listed(busy)} go on side by side.`,
      answer: top,
      errors: [
        err(sum(xs.map((x) => x.need)), 'Added the workers of all activities.', 'They are not all at work on the same day.', true),
        err(Math.max(...xs.map((x) => x.need)), 'Took the largest single team.', 'Teams of activities that run side by side must be added.'),
        err(touch, 'Counted an activity that ends as still going on when the next one starts.', 'The team of the finished work is free for the next one.'),
        err(sum(xs.filter((x) => x.start === at(xs, 1).start).map((x) => x.need)), 'Looked only at the activities that start together.', 'Later activities can overlap with more need.'),
        err(at(need, need.length - 1), 'Gave the need on the last day.', 'The peak lies earlier.'),
      ].filter((e) => e.value !== top),
    };
  },
  check: (q) => {
    const xs = readTeams(q);
    return Math.max(...xs.map((x) => sum(xs.filter((y) => y.start <= x.start && x.start < y.start + y.time).map((y) => y.need))));
  },
});

const shifted = (xs: readonly Team[], id: string, by: number) => xs.map((x) => (x.id === id ? { ...x, start: x.start + by } : x));
const levelled = figureTemplate({
  id: 'T25.peak-after-moving-one-activity',
  conceptId: 'c4',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const xs = drawTeams(rng, true);
    const end = Math.max(at(xs, 4).start + at(xs, 4).time, at(xs, 3).start + at(xs, 3).time);
    const d = at(xs, 3);
    const free = end - d.start - d.time;
    if (free < 2 || at(xs, 4).start + at(xs, 4).time < end) return null;
    const top = Math.max(...needByDay(xs));
    const peaks = Array.from({ length: free + 1 }, (_, by) => Math.max(...needByDay(shifted(xs, 'D', by))));
    const best = Math.min(...peaks);
    const by = peaks.indexOf(best);
    if (best >= top || by === 0) return null;
    const now = shifted(xs, 'D', by);
    const parts = stretches(now);
    const last = at(peaks, free);
    return {
      text: `The table shows a plan to ${pickProject(rng)}, with every activity at its earliest start. The project takes ${end} days. Only activity **D** may be moved to a later start, and the project must not get longer. No other activity follows D. To what number can the highest daily need of workers be brought down?`,
      tables: [teamTable(xs, 'Earliest start (after day)')],
      conventions: ['“After day 4” means that the work begins on day 5.', 'All workers can do all the work, and D is not interrupted.'],
      hints: [`D has a float of ${free} days. Try each start.`],
      working: [
        { title: 'Highest need by the plan', text: String(top) },
        { title: `D started ${by} ${by === 1 ? 'day' : 'days'} later`, text: parts.map((p) => `${dayText(p)}: ${teamsText(now, p.ids)}${p.ids.length > 1 ? ` = ${p.need}` : ''}`).join('; ') },
        { title: 'All starts of D', text: peaks.map((p, i) => `${i} later: ${p}`).join('; ') },
      ],
      explanation: `With D on ${dayText({ from: d.start + by + 1, to: d.start + by + d.time })}, no day needs more than ${best}. No other start of D gives less.`,
      answer: best,
      errors: [
        err(top, 'Took the peak as given.', 'D has float, so it can be moved out of the peak.', true),
        err(top - d.need, 'Took the workers of D off the peak and forgot them.', 'The work of D has to be done on some other days.'),
        err(last, 'Moved D as far as it can go.', 'The latest start need not be the best one.'),
        err(Math.max(...xs.map((x) => x.need)), 'Took the largest single team.', 'Some activities still run side by side.'),
        err(Math.ceil(sum(xs.map((x) => x.need * x.time)) / end), 'Spread all the work evenly over the days.', 'The teams cannot be split up like that.'),
        err(at(peaks, by - 1), 'Stopped one day too soon.', `With D started ${by - 1} later, some day still needs ${at(peaks, by - 1)}.`),
        err(d.need + Math.max(...needByDay(xs.filter((x) => x.id !== 'D'))), 'Added D to the busiest day of all the others.', 'D can be put on quieter days.'),
        err(sum(xs.map((x) => x.need)), 'Added the workers of all activities.', 'They are not all at work on the same day.'),
      ].filter((e) => e.value !== best),
    };
  },
  check: (q) => {
    const xs = readTeams(q);
    const end = grab(q, /takes (\d+) days/);
    const d = at(xs, 3);
    const peaks: number[] = [];
    for (let s = d.start; s + d.time <= end; s += 1) {
      const now = xs.map((x) => (x.id === 'D' ? { ...x, start: s } : x));
      peaks.push(Math.max(...now.map((x) => sum(now.filter((y) => y.start <= x.start && x.start < y.start + y.time).map((y) => y.need)))));
    }
    return Math.min(...peaks);
  },
});

// ---------------------------------------------------------------- c5: cost slope

const slopeOf = figureTemplate({
  id: 'T25.cost-of-one-day-saved',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [time, saved, slope] = [rng.int(7, 20), rng.int(2, 5), rng.int(4, 30) * 100];
    const cost = rng.int(20, 90) * 500;
    const crashTime = time - saved;
    const crashCost = cost + slope * saved;
    if (costSlope({ time, cost, crashTime, crashCost }) !== slope) return null;
    return {
      text: `An activity of a project to ${pickProject(rng)} can be done at normal speed or as fast as possible. What does each day saved cost?`,
      tables: [table(['Way of working', 'Time (days)', 'Cost'], [['Normal', String(time), rupees(cost)], ['As fast as possible', String(crashTime), rupees(crashCost)]])],
      conventions: ['Each day saved costs the same.'],
      hints: ['How much more is paid, and how many days does that save?'],
      working: [
        { title: 'Extra cost', text: `${rupees(crashCost)} − ${rupees(cost)} = ${rupees(crashCost - cost)}` },
        { title: 'Days saved', text: `${time} − ${crashTime} = ${saved}` },
        { title: 'Cost slope', text: `${rupees(crashCost - cost)} ÷ ${saved} = ${rupees(slope)}` },
      ],
      explanation: 'The cost slope is the extra cost divided by the days saved.',
      answer: slope,
      errors: [
        err((crashCost - cost) / crashTime, 'Divided by the days of the fast way.', `The extra money buys ${saved} days, so divide by the days saved.`, true),
        err((crashCost - cost) / time, 'Divided by the normal time.', 'Divide by the days saved.'),
        err(crashCost - cost, 'Gave the extra cost for all days saved.', `It buys ${saved} days.`),
        err(crashCost / crashTime, 'Took the average cost of a day.', 'Only the extra cost counts, and only the days saved.'),
      ],
    };
  },
  check: (q) => (val(q, 'As fast as possible', 2) - val(q, 'Normal', 2)) / (Number(cell(q, 'Normal', 1)) - Number(cell(q, 'As fast as possible', 1))),
});

// ---------------------------------------------------------------- c6: what to shorten first

const actText = (id: string) => `Activity ${id}`;
const firstCut = computedTextTemplate({
  id: 'T25.activity-to-shorten-first',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const jobs = drawCrash(rng);
    const s = schedule(jobs);
    const paths = jobPaths(jobs).map((p) => ({ p, t: pathTime(jobs, p) })).sort((a, b) => b.t - a.t);
    if (at(paths, 0).t === at(paths, 1).t) return null;
    const critical = at(paths, 0).p;
    const able = jobs.filter((j) => critical.includes(j.id) && j.most > 0).sort((a, b) => a.slope - b.slope);
    const loose = jobs.filter((j) => !critical.includes(j.id) && j.most > 0).sort((a, b) => a.slope - b.slope);
    const [best, second] = able;
    const trap = loose[0];
    if (!best || !second || !trap || trap.slope >= best.slope) return null;
    const rest = jobs.filter((j) => j !== best && j !== second && j !== trap);
    const longest = [...jobs].filter((j) => critical.includes(j.id)).sort((a, b) => b.time - a.time)[0];
    return {
      text: `A firm plans to ${pickProject(rng)}. The project is to be finished one day sooner, at the least extra cost. Which activity should be cut?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['Which activities decide the end of the project?'],
      working: [
        { title: 'Critical path', text: `${jobPath(critical)}: ${s.duration} days. The other path takes ${at(paths, 1).t}.` },
        { title: 'Cost of a day on this path', text: able.map((j) => `${j.id} ${rupees(j.slope)}`).join(', ') },
      ],
      explanation: `Only a cut on the critical path brings the end forward. There, ${best.id} costs least.`,
      correct: actText(best.id),
      errors: [
        err(actText(trap.id), 'Took the lowest cost of all activities.', `${trap.id} is not on the critical path. A cut there does not shorten the project.`, true),
        err(actText(second.id), second === longest ? 'Took the longest critical activity.' : 'Took a dearer critical activity.', `${best.id} is critical as well and costs less a day.`),
        ...rest.map((j) => err(actText(j.id), j.most === 0 ? 'Took an activity that cannot be done faster.' : critical.includes(j.id) ? 'Took a dearer critical activity.' : 'Took an activity off the critical path.', j.most === 0 ? `The shortest time of ${j.id} is its normal time.` : critical.includes(j.id) ? `${best.id} costs less a day.` : 'Its path has time to spare already.')),
      ],
    };
  },
  check: (q) => {
    const jobs = readCrash(q);
    const now = schedule(jobs).duration;
    const helps = jobs.filter((j) => j.most > 0 && schedule(jobs.map((x) => (x === j ? { ...x, time: x.time - 1 } : x))).duration < now).sort((a, b) => a.slope - b.slope);
    return actText(helps[0]?.id ?? '');
  },
});

const onePath = figureTemplate({
  id: 'T25.cost-of-some-days-on-one-path',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const jobs = drawCrash(rng);
    const steps = cleanSteps(jobs);
    if (!steps) return null;
    // Steps before a second path becomes critical.
    const alone = steps.filter((x, i) => steps.slice(0, i + 1).every((y) => y.critical.length === 1));
    const k = alone.length;
    if (k < 2 || k > 5) return null;
    const used = alone.map((x) => at(x.ids, 0));
    const kinds = [...new Set(used)];
    if (kinds.length < 2) return null;
    const slope = (id: string) => at(jobs.filter((j) => j.id === id), 0).slope;
    const critical = at(at(alone, 0).critical, 0);
    const s = schedule(jobs);
    const answer = sum(alone.map((x) => x.cost));
    const lowest = Math.min(...jobs.filter((j) => j.most > 0).map((j) => j.slope));
    const count = (id: string) => used.filter((x) => x === id).length;
    return {
      text: `A firm plans to ${pickProject(rng)}. At normal speed the project takes ${s.duration} days. It is to be finished in ${s.duration - k} days, at the least extra cost. What is this extra cost?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['Cut the cheapest activity on the critical path first. How far can it be cut?'],
      working: [
        { title: 'Critical path', text: `${jobPath(critical)}: ${s.duration} days` },
        ...kinds.map((id) => ({ title: `Cut ${id} by ${span(count(id), 'days')}`, text: `${count(id)} × ${rupees(slope(id))} = ${rupees(count(id) * slope(id))}` })),
        { title: 'Extra cost', text: rupees(answer) },
      ],
      explanation: `${at(kinds, 0)} is the cheapest critical activity, but it can be cut by ${span(count(at(kinds, 0)), 'days')} only. Then comes ${at(kinds, 1)}. The other path takes no more than ${s.duration - k} days, so it needs no cut.`,
      answer,
      errors: [
        err(k * slope(at(kinds, 0)), `Cut ${at(kinds, 0)} by all ${k} days.`, `Its shortest time does not allow more than ${count(at(kinds, 0))}.`, true),
        err(k * slope(at(kinds, 1)), `Charged all ${k} days at the cost of ${at(kinds, 1)}.`, `The first ${count(at(kinds, 0)) === 1 ? 'day comes' : 'days come'} cheaper, from ${at(kinds, 0)}.`),
        err(sum(kinds.map(slope)), 'Added the cost of one day for each activity.', 'Multiply by the days saved on each.'),
        err(k * lowest, 'Took the lowest cost in the table for all days.', 'Check whether that activity is critical, and how far it can be cut.'),
        err(answer + slope(at(kinds, kinds.length - 1)), 'Cut one day too many.', `${s.duration} − ${s.duration - k} = ${k} days are to be saved.`),
        err(s.duration * slope(at(kinds, 0)), 'Multiplied by the whole project time.', 'Only the days saved cost extra.'),
      ].filter((e) => e.value !== answer),
    };
  },
  check: (q) => leastExtra(readCrash(q), grab(q, /finished in (\d+) days/)),
});

const twoPaths = figureTemplate({
  id: 'T25.cost-when-two-paths-are-critical',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const jobs = drawCrash(rng);
    const steps = cleanSteps(jobs);
    if (!steps) return null;
    const joint = steps.findIndex((x) => x.critical.length > 1);
    if (joint < 0 || joint > 3) return null;
    const k = Math.min(steps.length, joint + rng.int(1, 2));
    if (k < 2) return null;
    const done = steps.slice(0, k);
    const s = schedule(jobs);
    const answer = sum(done.map((x) => x.cost));
    const slope = (id: string) => at(jobs.filter((j) => j.id === id), 0).slope;
    // The slip: going on along the first critical path only.
    const first = at(at(steps, 0).critical, 0);
    const days = jobs.filter((j) => first.includes(j.id)).flatMap((j) => Array.from({ length: j.most }, () => j.slope)).sort((a, b) => a - b);
    if (days.length < k) return null;
    const blind = sum(days.slice(0, k));
    const over = steps[k];
    return {
      text: `A firm plans to ${pickProject(rng)}. At normal speed the project takes ${s.duration} days. What is the least extra cost of finishing it in ${s.duration - k} days?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['Save one day at a time. After each day, look again which paths are the longest.'],
      working: done.map((x, i) => ({ title: `Day ${i + 1} saved: from ${x.duration + 1} to ${x.duration}`, text: `Critical: ${x.critical.map(jobPath).join('; and ')}. ${stepText(x)}: ${x.ids.map((id) => rupees(slope(id))).join(' + ')}${x.ids.length > 1 ? ` = ${rupees(x.cost)}` : ''}` })),
      explanation: `From ${at(steps, joint).duration + 1} days on, two paths are critical, and each further day must be saved on both. ${at(steps, joint).ids.length === 1 ? `One activity that lies on both, ${at(at(steps, joint).ids, 0)}, does this at the least cost.` : 'Here it is cheapest to cut one activity on each path.'} Total extra cost: ${rupees(answer)}.`,
      answer,
      errors: [
        err(blind, `Went on along the path ${jobPath(first)} only.`, `Then the other path still takes ${at(steps, joint).duration + 1} days.`, true),
        err(k * at(done, 0).cost, 'Charged each day at the cost of the first one.', 'Each day after the first may cost more, as cheap cuts are used up and paths are added.'),
        ...(over ? [err(answer + over.cost, 'Cut one day too many.', `${k} days are to be saved.`)] : []),
        err(answer - at(done, k - 1).cost, 'Cut one day too few.', `${k} days are to be saved.`),
        err(k * at(done, k - 1).cost, 'Charged each day at the cost of the last one.', 'The first days come cheaper.'),
      ].filter((e) => e.value !== answer),
    };
  },
  check: (q) => leastExtra(readCrash(q), grab(q, /finishing it in (\d+) days/)),
});

// ---------------------------------------------------------------- c7: least total cost

const fromTable = figureTemplate({
  id: 'T25.least-total-cost-from-a-table',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.int(14, 40);
    const direct = rng.int(40, 160) * 1000;
    const k = rng.int(4, 5);
    const rises = Array.from({ length: k }, () => rng.int(4, 40) * 100).sort((a, b) => a - b);
    const day = rng.int(8, 32) * 100;
    if (new Set([...rises, day]).size !== k + 1) return null;
    const worth = rises.filter((r) => r < day).length;
    if (worth < 1 || worth > k - 1) return null;
    const costs = [direct, ...rises.map((_, i) => direct + sum(rises.slice(0, i + 1)))];
    const total = (i: number) => at(costs, i) + day * (n - i);
    const answer = total(worth);
    return {
      text: `A firm plans to ${pickProject(rng)}. The table shows the lowest direct cost for each possible duration. Indirect costs are ${rupees(day)} for each day of the project. What is the lowest total cost of the project?`,
      tables: [table(['Duration (days)', 'Direct cost'], costs.map((c, i) => [String(n - i), rupees(c)]))],
      hints: ['A day less saves indirect cost. Up to where is that more than the rise in direct cost?'],
      working: [
        { title: 'Rise in direct cost for each day saved', text: rises.map(rupees).join(', ') },
        { title: 'Worth saving', text: `${worth === 1 ? 'The first day' : `The first ${worth} days`}, as long as the rise is below ${rupees(day)}. Best duration: ${n - worth} days` },
        { title: 'Total cost', text: `${rupees(at(costs, worth))} + ${n - worth} × ${rupees(day)} = ${rupees(answer)}` },
      ],
      explanation: `At ${n - worth} days the total is lowest. A day more would add ${rupees(day)} of indirect cost and save less than that. A day less would cost more than it saves.`,
      answer,
      errors: [
        err(total(k), 'Took the shortest duration as the best one.', `The last ${k - worth === 1 ? 'day costs' : 'days cost'} more than the ${rupees(day)} that each saves.`, true),
        err(total(0), 'Took the normal duration.', `The first day saved costs ${rupees(at(rises, 0))} and saves ${rupees(day)}.`),
        err(direct + day * (n - worth), 'Left out the extra direct cost.', 'Working faster has made the direct cost go up.'),
        err(at(costs, worth) + day * n, 'Charged indirect cost for the normal duration.', `The project now takes only ${n - worth} days.`),
        err(at(costs, worth), 'Left out the indirect cost.', 'It belongs to the total.'),
      ],
    };
  },
  check: (q) => {
    const day = grab(q, /Indirect costs are (₹ ?[\d,]+)/);
    return Math.min(...(q.prompt.tables?.[0]?.rows ?? []).map(([d, c]) => Number(d) * day + Number((c ?? '').replace(/[^\d]/g, ''))));
  },
});

const bestDuration = figureTemplate({
  id: 'T25.best-duration-of-a-project',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const jobs = drawCrash(rng);
    const steps = cleanSteps(jobs);
    if (!steps || steps.length < 3) return null;
    const day = rng.int(4, 32) * 100 + 50;
    const worth = steps.findIndex((x) => x.cost > day);
    const n = worth < 0 ? steps.length : worth;
    if (n < 1 || (n === steps.length && rng.next() < 0.7) || steps.slice(n).some((x) => x.cost < day)) return null;
    const s = schedule(jobs);
    const answer = s.duration - n;
    const most = s.duration - steps.length;
    // The slip: comparing single activities with the saving, though two have to be cut together.
    const lone = steps.filter((x) => Math.min(...x.ids.map((id) => at(jobs.filter((j) => j.id === id), 0).slope)) < day).length;
    const next = steps[n];
    // Without a further step, the slips must stay among durations that can be reached.
    const first = at(criticalPaths(jobs), 0);
    const alone = sum(jobs.filter((j) => first.includes(j.id)).map((j) => j.time - j.most));
    return {
      text: `A firm plans to ${pickProject(rng)}. At normal speed the project takes ${s.duration} days. Indirect costs are ${rupees(day)} for each day of the project. In how many days should it be finished for the total cost to be lowest?`,
      tables: [crashTable(jobs)],
      conventions: [...CHEAP, 'Total cost is the cost of the activities plus the indirect costs.'],
      hints: ['Save a day at a time in the cheapest way, and compare its cost with the indirect cost of a day.'],
      working: [
        ...steps.slice(0, n).map((x) => ({ title: `From ${x.duration + 1} to ${x.duration} days`, text: `${stepText(x)}: ${rupees(x.cost)}, less than ${rupees(day)}` })),
        next ? { title: `From ${next.duration + 1} to ${next.duration} days`, text: `${stepText(next)}: ${rupees(next.cost)}, more than ${rupees(day)}. Stop.` } : { title: 'Then', text: 'The critical path cannot be cut any further.' },
      ],
      explanation: `A day is worth saving while it costs less than the ${rupees(day)} it saves. That holds for ${n === 1 ? 'one day' : `${n} days`}: ${s.duration} − ${n} = ${answer}.`,
      answer,
      errors: [
        err(most, 'Went on until nothing can be cut any more.', 'The shortest project need not be the cheapest one.', (most !== answer) || undefined),
        err(s.duration, 'Kept to the normal time.', `The first day saved costs ${rupees(at(steps, 0).cost)} and saves ${rupees(day)}.`, (most === answer) || undefined),
        next ? err(answer - 1, 'Went one day too far.', `That day costs ${rupees(next.cost)}.`) : err(alone, 'Cut all of the first critical path as far as it goes.', 'By then another path is longer.'),
        err(answer + 1, 'Stopped one day too soon.', `The day from ${answer + 1} to ${answer} costs ${rupees(at(steps, n - 1).cost)} and saves ${rupees(day)}.`),
        err(s.duration - sum(steps.slice(0, n).map((x) => x.ids.length)), 'Counted two cuts on two paths as two days.', 'Cut together, they save one day.'),
        err(s.duration - lone, 'Compared the cost of one activity, though two had to be cut together.', 'With two critical paths, add the costs of both cuts.'),
        next ? err(answer - 2, 'Went two days too far.', 'The next day already costs more than it saves.') : err(answer + 2, 'Stopped two days too soon.', 'Both of these days cost less than they save.'),
      ].filter((e, i, all) => e.value !== answer && all.findIndex((x) => x.value === e.value) === i),
    };
  },
  check: (q) => {
    const jobs = readCrash(q);
    const day = grab(q, /Indirect costs are (₹ ?[\d,]+)/);
    return at(cheapestPlans(jobs).map((p) => ({ d: p.duration, c: p.extra + p.duration * day })).sort((a, b) => a.c - b.c), 0).d;
  },
});

export const figureTemplates: Template[] = [
  totalFromTimes, freeFromStarts, slopeOf,
  totalInNetwork, freeInNetwork, independent, peak, firstCut, onePath, fromTable,
  shared, threeFloats, levelled, twoPaths, bestDuration,
].map(twoMarks) as unknown as Template[];
