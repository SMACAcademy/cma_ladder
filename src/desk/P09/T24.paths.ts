/** T24.d1: all paths, the table of earliest and latest times, and what a delay does. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { SHAPES, ancestors, draw, grab, jobPath, jobTable, lateAndEarly, letter, listed, longestFirst, oneOf, pathsTable, pickProject, pickUnit, readJobs, rowOf, schedule, span, timeCheck, timesTable } from './T24.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';
import { toJobs } from '@/engine/operations/network';

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const day = oneOf(u);
  const jobs = toJobs(draw(rng, SHAPES.slice(1), 3, 12));
  const s = schedule(jobs);
  const paths = longestFirst(jobs);
  const loose = jobs.filter((j) => rowOf(s, j.id).total > 1 && jobs.some((x) => x.after.includes(j.id)) && j.after.length > 0);
  if (loose.length === 0 || paths[0]?.t === paths[1]?.t) return null;
  const x = rng.pick(loose);
  const r = rowOf(s, x.id);
  const late = r.total + rng.int(1, 4);
  const now = s.duration + late - r.total;
  const critical = paths[0]?.p ?? [];
  const merge = jobs.filter((j) => j.after.length > 1);
  const through = paths.filter((p) => p.p.includes(x.id))[0]?.p ?? [];
  const next = jobs.filter((j) => j.after.includes(x.id));
  return {
    prompt: {
      text: `${pickFirm(rng)} plans to ${pickProject(rng)}. The activities are in the table.\n\n(a) List all paths through the network with their lengths, and name the critical path.\n(b) Draw up a table of the earliest and latest start and finish of each activity.\n(c) By how many ${u} can activity ${x.id} be late without delaying the project?\n(d) Activity ${x.id} is in fact ${span(late, u)} late. When will the project be finished?`,
      tables: [jobTable(jobs, u)],
    },
    conventions: ['The project starts at time 0, and is to be finished as soon as possible.', 'An activity can start as soon as all the activities it comes right after are finished.', 'In (d) all other times stay as planned.'],
    checkpoints: [
      timeCheck('length', `Time of the project (${u})`, s.duration, 'Did you find every path? Follow each activity to all that wait for it.'),
      timeCheck('early', `Earliest finish of ${x.id} (${u} from the start)`, r.ef, 'Where activities meet, wait for the last one. Then add the time of the activity itself.'),
      timeCheck('late', `Latest finish of ${x.id} (${u} from the start)`, r.lf, `Work back from the end of the project. Which activity after ${x.id} must start first?`),
      timeCheck('spare', `Delay of ${x.id} that does no harm (${u})`, r.total, 'Latest finish less earliest finish.', (o) => (o.late ?? 0) - (o.early ?? 0)),
      timeCheck('end', `End of the project in (d) (${u} from the start)`, now, 'Only the part of the delay beyond the time to spare moves the end.', (o) => (o.length ?? 0) + Math.max(0, late - (o.spare ?? 0))),
    ],
    answer: [
      { text: '**(a) Paths**', tables: [pathsTable(jobs, u)] },
      { text: `The longest path is ${jobPath(critical)}. It is the critical path, and the project takes **${span(s.duration, u)}**.` },
      { text: '**(b) Earliest and latest times**', tables: [timesTable(s, u)] },
      {
        text: `Forward: where activities meet, the highest finish counts. So ${merge.map((j) => `${j.id} waits for the later of ${listed(j.after)} and starts at ${rowOf(s, j.id).es}`).join('; ')}.\nBack from ${s.duration}: where an activity has several others after it, the lowest of their latest starts counts. ${x.id} must be finished by ${r.lf}, so that ${listed(next.map((j) => j.id))} can start in time.\nProof: for each activity of the critical path, the earliest and the latest times are the same.`,
      },
      { text: `**(c) Time to spare**\nLatest finish ${r.lf} − earliest finish ${r.ef} = **${span(r.total, u)}**.` },
      { text: `**(d) The delay**\nOf the ${span(late, u)}, ${r.total} ${r.total === 1 ? 'does' : 'do'} no harm. The end moves by ${late} − ${r.total} = ${span(late - r.total, u)}, to **${now}**.\nProof: the path ${jobPath(through)} now takes ${s.duration - r.total} + ${late} = ${now}. It has become the critical path.` },
    ],
    guide: [
      step(1, `All ${paths.length} paths listed with their lengths`),
      step(1, `Critical path ${jobPath(critical)}, ${span(s.duration, u)}`),
      step(1, 'Earliest starts and finishes, each start being the last finish of the activities before'),
      step(1, 'Latest finishes and starts, worked back from the end of the project'),
      step(1, `Lowest latest start taken where several activities follow, with ${r.lf} as the latest finish of ${x.id}`),
      step(1, `${span(r.total, u)} to spare for ${x.id}`),
      step(1, `New end at ${now}, with the reason that only ${span(late - r.total, u)} of the delay count`),
    ],
    watch: [
      'Do not stop at the first long path. Go through the table, and follow every activity to all that come after it.',
      'Forward take the highest figure where paths meet. Back take the lowest where they part.',
      `A delay off the critical path is not harmless. Compare it with the time to spare, ${day} by ${day}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readJobs({ prompt: s.prompt });
  const id = letter(s, /can activity ([A-J]) be late/);
  const late = grab(s, /is in fact (\d+) (?:days|weeks) late/);
  const { es, tail, duration } = lateAndEarly(jobs, id);
  const time = jobs.find((j) => j.id === id)?.time ?? NaN;
  const spare = duration - es - tail;
  const slow = jobs.map((j) => (j.id === id ? { ...j, time: j.time + late } : j));
  return ancestors(jobs, id).length > 0 && agrees(s, { length: duration, early: es + time, late: duration - tail + time, spare, end: lateAndEarly(slow, id).duration });
}

export const pathsUnit = unitsFor('T24')(1, 'Paths, earliest and latest times, and a delay', 'All paths, the critical path, a table of times, the time to spare, and a new end date', { build, verify });
