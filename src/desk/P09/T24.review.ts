/** T24.d3: a project looked at part-way: work finished, work under way, the new end, and a cure that another path limits. */
import { toJobs } from '@/engine/operations/network';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { SHAPES, draw, grab, jobPath, jobTable, letter, listed, longestFirst, oneOf, pickProject, pickUnit, readJobs, rowOf, schedule, span, timeCheck } from './T24.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const jobs = toJobs(draw(rng, SHAPES.slice(1), 3, 12));
  const s = schedule(jobs);
  const done: string[] = [];
  const count = rng.int(2, 3);
  while (done.length < count) done.push(rng.pick(jobs.filter((j) => !done.includes(j.id) && j.after.every((p) => done.includes(p)))).id);
  done.sort();
  const active = rng.pick(jobs.filter((j) => !done.includes(j.id) && j.after.every((p) => done.includes(p))));
  const today = Math.max(...done.map((id) => rowOf(s, id).ef)) + rng.int(2, 5);
  const still = rng.int(2, active.time + 1);
  const rest = jobs.filter((j) => !done.includes(j.id)).map((j) => ({ ...j, time: j.id === active.id ? still : j.time, after: j.after.filter((p) => !done.includes(p)) }));
  const paths = longestFirst(rest);
  const [first, second] = paths;
  if (!first || !second || first.t === second.t) return null;
  const end = today + first.t;
  const late = end - s.duration;
  // An activity on the longest path that has not started yet, and a cut that another path limits.
  const cure = rest.filter((j) => first.p.includes(j.id) && j.id !== active.id && j.time > 3);
  const plans = longestFirst(jobs);
  if (late < 3 || cure.length === 0 || plans[0]?.t === plans[1]?.t) return null;
  const c = rng.pick(cure);
  const without = Math.max(0, ...paths.filter((x) => !x.p.includes(c.id)).map((x) => x.t));
  const cut = rng.int(2, c.time - 1);
  const gain = first.t - Math.max(first.t - cut, without);
  if (without === 0 || gain >= cut || gain < 1 || late - gain < 1) return null;
  const other = paths.find((x) => !x.p.includes(c.id) && x.t === without) as (typeof paths)[number];
  const planned = plans[0]?.p ?? [];
  return {
    prompt: {
      text: `${pickFirm(rng)} has begun to ${pickProject(rng)}. The table is its plan. After ${span(today, u)} the manager looks at the work. ${listed(done)} are finished. ${active.id} is under way and will take ${span(still, u)} more. Nothing else has been started.\n\n(a) How long was the project to take by the plan?\n(b) When will it be finished as things stand, and how late is that?\n(c) Extra workers could cut the time of activity ${c.id} by ${span(cut, u)}. When would the project then be finished?\n(d) Advise the manager in two or three sentences where to look next.`,
      tables: [jobTable(jobs, u)],
    },
    conventions: ['An activity can start as soon as all the activities it comes right after are finished.', 'All work not yet started takes the time of the table, except where (c) changes it.'],
    checkpoints: [
      timeCheck('plan', `Time of the project by the plan (${u})`, s.duration, 'The longest path of the whole table.'),
      timeCheck('left', `Longest path through the work that is left (${u})`, first.t, `Strike out what is finished, and count only what is left of ${active.id}.`),
      timeCheck('end', `End of the project as things stand (${u} from the start)`, end, 'Time gone plus time still needed.', (o) => today + (o.left ?? 0)),
      timeCheck('late', `Delay against the plan (${u})`, late, 'Compare the new end with the plan.', (o) => (o.end ?? 0) - (o.plan ?? 0)),
      timeCheck('cure', `End of the project with the extra workers (${u} from the start)`, end - gain, `Is there a path through the rest that does not contain ${c.id}?`),
    ],
    answer: [
      { text: `**(a) The plan**\nThe longest path is ${jobPath(planned)}: ${planned.map((id) => rowOf(s, id).time).join(' + ')} = **${span(s.duration, u)}**.` },
      {
        text: '**(b) As things stand**',
        tables: [{ caption: `Paths through the work that is left (${u})`, head: ['Path', 'Working', 'Time left'], rows: paths.map((x, i) => [x.p.join(' – '), x.p.map((id) => rest.find((j) => j.id === id)?.time).join(' + '), i === 0 ? `**${x.t}**` : String(x.t)]) }],
      },
      { text: `${listed(done)} no longer count, and of ${active.id} only ${still} ${still === 1 ? oneOf(u) : u}. The project ends at ${today} + ${first.t} = **${end}**. That is ${end} − ${s.duration} = **${span(late, u)} late**.` },
      { text: `**(c) With extra workers on ${c.id}**\nThe path ${jobPath(first.p)} would take ${first.t} − ${cut} = ${first.t - cut}. But ${jobPath(other.p)}, which does not contain ${c.id}, still takes ${without}. So ${without} ${u} are needed, and the project ends at ${today} + ${without} = **${end - gain}**.\nOf the ${span(cut, u)} saved on ${c.id}, only ${span(gain, u)} ${gain === 1 ? 'helps' : 'help'}.` },
      { text: `**(d) Advice**\nTo pay for more than ${span(gain, u)} on ${c.id} is a waste, as ${jobPath(other.p)} then decides the end. The project would still be ${span(late - gain, u)} late. Look next for work that lies on both of these paths, or cut both of them together. Tell the customer the new date, and check the paths again at each review.` },
    ],
    guide: [
      step(1, `Plan of ${span(s.duration, u)} from the longest path of the table`),
      step(1, `Finished work left out, and ${active.id} counted with ${still}`),
      step(1, `Longest path through the rest, ${jobPath(first.p)}, with ${first.t}`),
      step(1, `New end at ${end}, ${span(late, u)} late`),
      step(1, `Other path without ${c.id} found, with ${without}`),
      step(1, `End at ${end - gain} with the extra workers`),
      step(1, 'Advice: no more money on the one activity than helps, and both long paths to be watched'),
    ],
    watch: [
      'Do not add the delay of single activities. Find the longest path through what is left.',
      'The critical path of the plan need not be the critical path now.',
      'A cut helps only until another path is the longest.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readJobs({ prompt: s.prompt });
  const today = grab(s, /After (\d+) (?:days|weeks) the manager/);
  const done = (/looks at the work\. ([A-J, and]+) are finished/.exec(s.prompt.text)?.[1] ?? '').split(/, | and /);
  const active = letter(s, /finished\. ([A-J]) is under way/);
  const still = grab(s, /will take (\d+) (?:days|weeks) more/);
  const c = letter(s, /time of activity ([A-J]) by/);
  const cut = grab(s, / by (\d+) (?:days|weeks)\. When would/);
  // Finished work takes no more time, so the whole network can be used with changed times.
  const now = jobs.map((j) => ({ ...j, time: done.includes(j.id) ? 0 : j.id === active ? still : j.time }));
  const left = schedule(now).duration;
  const cured = schedule(now.map((j) => (j.id === c ? { ...j, time: j.time - cut } : j))).duration;
  const plan = schedule(jobs).duration;
  return agrees(s, { plan, left, end: today + left, late: today + left - plan, cure: today + cured });
}

export const reviewUnit = unitsFor('T24')(3, 'A project reviewed part-way through', 'The planned time, the new end date from the work that is left, a cure that another path limits, and advice', { build, verify });
