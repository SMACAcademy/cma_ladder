/** T25.d1: event times, the three floats of every activity, and a delay that goes beyond the free float. */
import { arrowFloats, eventPathTime, eventPaths, eventTimes, toJobs, type Arrow } from '@/engine/operations/network';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { NO_DUMMY, arrowId, arrowTable, draw, eventPath, grab, listed, pickProject, pickUnit, readArrows, rowOf, schedule, span, timeCheck } from './T24.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

const named = (xs: readonly Arrow[]): Arrow[] => xs.map((a) => ({ ...a, id: arrowId(a) }));

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const arrows = named(draw(rng, NO_DUMMY, 3, 14));
  const times = eventTimes(arrows);
  const floats = arrowFloats(arrows);
  const jobs = toJobs(arrows);
  const s = schedule(jobs);
  const at = (n: number) => times.find((e) => e.event === n) as (typeof times)[number];
  const fit = floats.filter((f) => f.free > 0 && f.total > f.free + 1);
  if (fit.length === 0) return null;
  const x = rng.pick(fit);
  const a = arrows.find((y) => y.id === x.id) as Arrow;
  const late = rng.int(x.free + 1, x.total);
  const next = arrows.find((y) => y.from === a.to) as Arrow;
  const moved = rowOf(s, next.id).es + late - x.free;
  const loose = floats.filter((f) => f.total > 0);
  const paths = eventPaths(arrows).map((p) => ({ p, t: eventPathTime(arrows, p) })).sort((p, q) => q.t - p.t);
  if (paths[0]?.t === paths[1]?.t) return null;
  const worst = at(a.to).earliest - at(a.from).latest - a.time;
  const critical = paths[0]?.p ?? [];
  return {
    prompt: {
      text: `The table shows the network of a project of ${pickFirm(rng)} to ${pickProject(rng)}. Each activity is named by its two events.\n\n(a) Work out the earliest and the latest time of every event, and name the critical path.\n(b) Draw up a table of the total, the free and the independent float of every activity.\n(c) Activity ${x.id} is ${span(late, u)} late. All work before it was on time. What does this mean for ${next.id}, and what for the end of the project?`,
      tables: [arrowTable(arrows, u)],
    },
    conventions: ['Event 1 takes place at time 0. The project is to be finished as soon as possible.', 'An independent float below zero is written as 0.'],
    checkpoints: [
      timeCheck('length', `Time of the project (${u})`, s.duration, 'Go forward from event 1. Take the highest figure where arrows meet.'),
      timeCheck('total', `Total float of ${x.id} (${u})`, x.total, 'Latest time of the second event, less earliest time of the first, less the time of the activity.'),
      timeCheck('free', `Free float of ${x.id} (${u})`, x.free, 'As for the total float, but with the earliest time of the second event.'),
      timeCheck('rest', `Part of the float of ${x.id} that disturbs later work (${u})`, x.total - x.free, 'This is the interfering float.', (o) => (o.total ?? 0) - (o.free ?? 0)),
      timeCheck('moved', `New earliest start of ${next.id} (${u} from the start)`, moved, 'Only the part of the delay beyond the free float moves the next activity.', (o) => rowOf(s, next.id).es + late - (o.free ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Times of the events**',
        tables: [{ caption: `Earliest and latest times (${u})`, head: ['Event', 'Earliest time', 'Latest time'], rows: times.map((e) => [String(e.event), String(e.earliest), String(e.latest)]) }],
      },
      { text: `The critical path is **${eventPath(critical)}**, with **${span(s.duration, u)}**. The next longest path is ${eventPath(paths[1]?.p ?? [])}, with ${paths[1]?.t}.` },
      {
        text: '**(b) Floats**',
        tables: [
          {
            caption: `Floats of the activities (${u})`,
            head: ['Activity', 'Time', 'Total float', 'Free float', 'Independent float'],
            rows: arrows.map((y) => {
              const f = floats.find((z) => z.id === y.id) as (typeof floats)[number];
              return [y.id, String(y.time), f.total === 0 ? '**0**' : String(f.total), String(f.free), String(f.independent)];
            }),
          },
        ],
      },
      {
        text: `Working for ${x.id}, from event ${a.from} (${at(a.from).earliest} and ${at(a.from).latest}) to event ${a.to} (${at(a.to).earliest} and ${at(a.to).latest}):\nTotal float: ${at(a.to).latest} − ${at(a.from).earliest} − ${a.time} = **${x.total}**.\nFree float: ${at(a.to).earliest} − ${at(a.from).earliest} − ${a.time} = **${x.free}**.\nIndependent float: ${at(a.to).earliest} − ${at(a.from).latest} − ${a.time} = ${worst < 0 ? `−${-worst}, so 0` : worst}.\nProof: the activities without total float are those of the critical path. In no line is the free float above the total float.`,
      },
      {
        text: `**(c) The delay**\nThe delay of ${late} is more than the free float of ${x.free}, but not more than the total float of ${x.total}. So ${next.id} is disturbed, and the end of the project is not.\n${next.id} could start at ${rowOf(s, next.id).es}. Now it starts ${late} − ${x.free} = ${span(late - x.free, u)} later, at **${moved}**. The project still takes ${span(s.duration, u)}. Of the ${x.total - x.free} ${u} that ${x.id} and ${next.id} share, ${x.total - late} ${x.total - late === 1 ? 'is' : 'are'} left.`,
      },
    ],
    guide: [
      step(1, 'Earliest times of the events, going forward'),
      step(1, 'Latest times of the events, going back'),
      step(1, `Critical path ${eventPath(critical)}, ${span(s.duration, u)}`),
      step(1, `Total floats of all activities, with zero on the critical path (${loose.length} activities have some)`),
      step(1, `Free floats, with ${x.free} for ${x.id}`),
      step(1, 'Independent floats, with 0 where the figure falls below zero'),
      step(1, `Delay compared with both floats: ${next.id} starts at ${moved}, and the end does not move`),
    ],
    watch: [
      'The three floats differ only in which of the two times of each event they use.',
      'Take the time of the activity off in each of them.',
      'Do not say that a delay within the total float disturbs nobody. That is true of the free float only.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const arrows = named(readArrows({ prompt: s.prompt }));
  const jobs = toJobs(arrows);
  const [, x = '', y = ''] = /Activity (\d+–\d+) is .* mean for (\d+–\d+),/.exec(s.prompt.text) ?? [];
  const late = grab(s, /is (\d+) (?:days|weeks) late/);
  const length = schedule(jobs).duration;
  const after = (d: number) => schedule(jobs.map((j) => (j.id === x ? { ...j, time: j.time + d } : j)));
  // Floats by trial: the longest delay that leaves the end, and the longest that leaves every other start.
  let total = 0;
  while (after(total + 1).duration === length) total += 1;
  const calm = (d: number) => after(d).rows.every((r, i) => r.es === after(0).rows[i]?.es);
  let free = 0;
  while (calm(free + 1)) free += 1;
  return listed([x]) !== '' && late <= total && agrees(s, { length, total, free, rest: total - free, moved: rowOf(after(late), y).es });
}

export const floatsUnit = unitsFor('T25')(1, 'Three floats and what a delay does', 'Event times, the total, free and independent float of every activity, and the effect of a delay', { build, verify });
