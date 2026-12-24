/** T24.d4: from a list of activities to a drawing: events, dummies, the times, and the same project drawn with boxes. */
import { eventTimes, jobPaths, pathTime, toJobs, type Arrow, type Job } from '@/engine/operations/network';
import { DUMMY_SHAPES } from '@/generators/T/T24.drawn';
import { arrowsOf } from '@/generators/T/T24.networks';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { after, eventPath, jobPath, jobTable, lateAndEarly, listed, pickProject, pickUnit, readJobs, rowOf, schedule, span, timeCheck } from './T24.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

const boxArrows = (jobs: readonly Job[]) => jobs.reduce((sum, j) => sum + j.after.length, 0);

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const arrows = arrowsOf(rng.pick(DUMMY_SHAPES), () => rng.int(3, 12));
  const jobs = toJobs(arrows);
  const s = schedule(jobs);
  const dummies = arrows.filter((a) => a.dummy === true);
  const merge = (dummies[0] as Arrow).to;
  const m = arrows.find((a) => a.from === merge) as Arrow;
  const loose = s.rows.filter((r) => r.total > 0 && r.es > 0 && r.id !== m.id);
  const paths = jobPaths(jobs).map((p) => ({ p, t: pathTime(jobs, p) })).sort((a, b) => b.t - a.t);
  if (loose.length === 0 || paths[0]?.t === paths[1]?.t) return null;
  const x = rowOf(s, rng.pick(loose).id);
  const critical = paths[0]?.p ?? [];
  const times = eventTimes(arrows);
  const early = rowOf(s, m.id).es;
  const real = (list: readonly Arrow[]) => list.filter((a) => a.dummy !== true).map((a) => a.id);
  const nameOf = (a: Arrow) => (dummies.length > 1 ? `Dummy ${dummies.indexOf(a) + 1}` : 'Dummy');
  const mAfter = (jobs.find((j) => j.id === m.id) as Job).after;
  const why = dummies.map((d) => {
    const behind = real(arrows.filter((a) => a.to === d.from));
    const alone = real(arrows.filter((a) => a.from === d.from));
    return `${nameOf(d)}, ${d.from}–${d.to}: ${m.id} waits for ${listed(mAfter)}, but ${listed(alone)} ${alone.length > 1 ? 'wait' : 'waits'} for ${listed(behind)} only. So ${listed([...alone, m.id].sort())} cannot start from the same event. The dummy passes on “${listed(behind)} finished”.`;
  });
  const count = dummies.length;
  const boxes = boxArrows(jobs);
  return {
    prompt: {
      text: `${pickFirm(rng)} plans to ${pickProject(rng)}. The activities are in the table.\n\n(a) Draw the network with the activities as arrows. Number the events, and write beside the drawing from which event to which each activity and each dummy runs. Use no more dummies than are needed.\n(b) Why is each dummy needed?\n(c) How long does the project take, and which path is critical? When can activity ${m.id} start at the earliest, and when must activity ${x.id} start at the latest?\n(d) Draw the project again with the activities in boxes. How many arrows join the boxes, and what becomes of the dummies?`,
      tables: [jobTable(jobs, u)],
    },
    conventions: ['The project starts at time 0, and is to be finished as soon as possible.', 'An activity can start as soon as all the activities it comes right after are finished.', 'In (d), no extra boxes are drawn for the start and the end of the project.'],
    checkpoints: [
      timeCheck('dummies', 'Number of dummies in (a)', count, 'Which activities share only a part of what they wait for?'),
      timeCheck('early', `Earliest start of ${m.id} (${u} from the start)`, early, 'Take the highest figure of all arrows that come in here. The dummy counts too.'),
      timeCheck('length', `Time of the project (${u})`, s.duration, 'Carry the earliest times on to the last event.'),
      timeCheck('late', `Latest start of ${x.id} (${u} from the start)`, x.ls, 'Work back from the end of the project.', (o) => (o.length ?? 0) - (s.duration - x.ls)),
      timeCheck('spare', `Latest less earliest start of ${x.id} (${u})`, x.total, `Compare the two starts of ${x.id}.`, (o) => (o.late ?? 0) - x.es),
      timeCheck('boxes', 'Number of arrows between the boxes in (d)', boxes, 'One arrow for each name in the second column of the table.'),
    ],
    answer: [
      {
        text: '**(a) Arrows and events**\nActivities that wait for nothing leave from event 1. Activities that wait for the same work start from the same event. Those that nothing waits for run into the last event.',
        tables: [{ caption: 'The drawing in figures', head: ['Arrow', 'From event', 'To event', 'Waits for'], rows: arrows.map((a) => (a.dummy === true ? [`${nameOf(a)} (dashed)`, String(a.from), String(a.to), listed(real(arrows.filter((b) => b.to === a.from)))] : [a.id, String(a.from), String(a.to), after(jobs.find((j) => j.id === a.id) as Job)])) }],
      },
      { text: `The drawing needs **${count}** ${count === 1 ? 'dummy' : 'dummies'}. Other numbers are right too, if every arrow runs from a lower to a higher number and each dummy joins the ends of the same activities.\nTo number the events, give 1 to the event with no arrow coming in. Then go on with an event whose incoming arrows all come from events that have a number.` },
      { text: `**(b) Why ${count === 1 ? 'the dummy is' : 'the dummies are'} needed**\n${why.join('\n')}` },
      {
        text: '**(c) Times**',
        tables: [{ caption: `Earliest and latest times of the events (${u})`, head: ['Event', 'Earliest time', 'Latest time'], rows: times.map((e) => [String(e.event), String(e.earliest), String(e.latest)]) }],
      },
      { text: `The critical path is **${jobPath(critical)}**: ${critical.map((id) => rowOf(s, id).time).join(' + ')} = **${span(s.duration, u)}**.\n${m.id} starts from event ${merge}, so its earliest start is **${early}**.\n${x.id} must be finished by ${x.lf}. Latest start: ${x.lf} − ${x.time} = **${x.ls}**. Its earliest start is ${x.es}, so it has ${x.ls} − ${x.es} = **${x.total}** to spare.` },
      { text: `**(d) Activities in boxes**\nEach activity is one box, with its time inside. An arrow leads to it from each activity that it comes right after: ${jobs.filter((j) => j.after.length > 0).map((j) => `to ${j.id} from ${listed(j.after)}`).join('; ')}. Together **${boxes}** arrows.\nThere are no dummies. Each condition has an arrow of its own, so nothing has to be passed on. The times and the critical path stay the same.` },
    ],
    guide: [
      step(1, 'One arrow for each activity, starting where the work it waits for has ended'),
      step(1, `One first and one last event, numbers that rise along every arrow (here ${eventPath(times.map((e) => e.event))})`),
      step(1, `${count === 1 ? 'One dummy' : 'Two dummies'}, dashed, in the right place and direction`),
      step(1, `Reason: ${m.id} shares only a part of what it waits for with other work`),
      step(1, `Critical path ${jobPath(critical)}, ${span(s.duration, u)}, and earliest start of ${m.id} at ${early}`),
      step(1, `Latest start of ${x.id} at ${x.ls}`),
      step(1, `Boxes joined by ${boxes} arrows, without any dummy`),
    ],
    watch: [
      'Before drawing, look for activities that share a part, but not all, of what they wait for. That is where a dummy belongs.',
      'A dummy points to the work that waits. Turned round, it holds up the wrong activity.',
      'Do not let paths end in the open. Whatever nothing waits for runs into the last event.',
      'In a drawing with boxes, the arrows have no time of their own.',
    ],
  };
}

/** The fewest dummies: one from each largest smaller set of conditions to the set that contains it. */
function dummiesNeeded(jobs: readonly Job[]): number {
  const sets = [...new Set(jobs.filter((j) => j.after.length > 0).map((j) => [...j.after].sort().join()))].map((x) => x.split(','));
  const inside = (a: readonly string[], b: readonly string[]) => a.length < b.length && a.every((x) => b.includes(x));
  return sets.reduce((sum, big) => sum + sets.filter((small) => inside(small, big) && !sets.some((mid) => inside(small, mid) && inside(mid, big))).length, 0);
}

function verify(s: DeskSheet): boolean {
  const jobs = readJobs({ prompt: s.prompt });
  const [, m = '', x = ''] = /can activity ([A-J]) start at the earliest, and when must activity ([A-J]) start/.exec(s.prompt.text) ?? [];
  const [a, b] = [lateAndEarly(jobs, m), lateAndEarly(jobs, x)];
  const late = b.duration - b.tail;
  return agrees(s, { dummies: dummiesNeeded(jobs), early: a.es, length: b.duration, late, spare: late - b.es, boxes: boxArrows(jobs) });
}

export const networkUnit = unitsFor('T24')(4, 'From a list of work to a network', 'Arrows, event numbers and dummies for a list of activities, the times of the project, and the same project in boxes', { build, verify });
