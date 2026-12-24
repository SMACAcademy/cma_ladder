/** T24.d2: a network given by its events, with a dummy: event times, the critical path, the dummy explained, and a fixed date. */
import { eventPathTime, eventPaths, eventTimes, toJobs, type Arrow } from '@/engine/operations/network';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { SHAPES, arrowId, arrowTable, draw, eventPath, grab, listed, pickProject, pickUnit, readArrows, span, timeCheck } from './T24.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

const WITH_DUMMY = SHAPES.filter((x) => x.some((a) => a[2] === 'dummy'));
const names = (xs: readonly Arrow[]) => listed(xs.map(arrowId));

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const arrows = draw(rng, WITH_DUMMY, 3, 14);
  const times = eventTimes(arrows);
  const at = (n: number) => times.find((e) => e.event === n) as (typeof times)[number];
  const last = times.length;
  const duration = at(last).earliest;
  const dummy = arrows.find((a) => a.dummy === true) as Arrow;
  const paths = eventPaths(arrows).map((p) => ({ p, t: eventPathTime(arrows, p) })).sort((a, b) => b.t - a.t);
  const into = (n: number) => arrows.filter((a) => a.to === n);
  const out = (n: number) => arrows.filter((a) => a.from === n);
  const merge = at(dummy.to);
  const loose = times.filter((e) => e.slack > 0 && e.event !== merge.event && e.event !== last);
  if (loose.length === 0 || paths[0]?.t === paths[1]?.t) return null;
  const y = rng.pick(loose);
  const z = rng.pick(arrows.filter((a) => a.dummy !== true && a.from > 1 && a.to < last));
  const spare = rng.int(2, 9);
  const end = duration + spare;
  const start = end - (duration - (at(z.to).latest - z.time));
  const critical = paths[0]?.p ?? [];
  const waits = out(dummy.to).filter((a) => a.dummy !== true);
  const behind = into(dummy.from).filter((a) => a.dummy !== true);
  const beside = into(dummy.to).filter((a) => a.dummy !== true);
  const free = out(dummy.from).filter((a) => a.dummy !== true);
  if (at(y.event).earliest === merge.earliest) return null;
  return {
    prompt: {
      text: `The network of a project of ${pickFirm(rng)} to ${pickProject(rng)} has ${last} events. The table names each activity by its two events.\n\n(a) Work out the earliest and the latest time of every event.\n(b) Name the critical path and the time of the project.\n(c) What does the dummy ${arrowId(dummy)} tell? What would go wrong if it were left out?\n(d) A customer accepts the project ${span(end, u)} after its start. When must activity ${arrowId(z)} start at the latest to keep that date?`,
      tables: [arrowTable(arrows, u)],
    },
    conventions: ['Event 1 takes place at time 0.', 'In (a), the latest time of the last event is the shortest time of the project.'],
    checkpoints: [
      timeCheck('merge', `Earliest time of event ${merge.event} (${u})`, merge.earliest, 'Two arrows and more come in here, and one of them is the dummy. Take the highest figure.'),
      timeCheck('length', `Time of the project (${u})`, duration, 'Carry the earliest times on to the last event.'),
      timeCheck('late', `Latest time of event ${y.event} (${u})`, y.latest, 'Work back from the last event. Take the lowest figure where arrows part.'),
      timeCheck('spare', `Latest time less earliest time of event ${y.event} (${u})`, y.slack, `Compare the two times of event ${y.event}.`, (o) => (o.late ?? 0) - y.earliest),
      timeCheck('start', `Latest start of ${arrowId(z)} for the customer’s date (${u} from the start)`, start, 'The date of the customer moves all latest times by the same number.', (o) => end - ((o.length ?? 0) - (at(z.to).latest - z.time))),
    ],
    answer: [
      {
        text: '**(a) Times of the events**',
        tables: [
          {
            caption: `Earliest and latest times (${u})`,
            head: ['Event', 'Earliest: working', 'Earliest', 'Latest: working', 'Latest'],
            rows: times.map((e) => [
              String(e.event),
              into(e.event).length === 0 ? 'Start' : `${into(e.event).length > 1 ? 'Highest of ' : ''}${into(e.event).map((a) => `${at(a.from).earliest} + ${a.time}`).join('; ')}`,
              String(e.earliest),
              out(e.event).length === 0 ? 'Time of the project' : `${out(e.event).length > 1 ? 'Lowest of ' : ''}${out(e.event).map((a) => `${at(a.to).latest} − ${a.time}`).join('; ')}`,
              String(e.latest),
            ]),
          },
        ],
      },
      { text: `Event ${y.event} may be reached at ${y.earliest}, or up to ${span(y.slack, u)} later, at ${y.latest}.` },
      { text: `**(b) Critical path**\nThe earliest and the latest time agree at events ${listed(times.filter((e) => e.slack === 0).map((e) => String(e.event)))}. The critical path is **${eventPath(critical)}**: ${critical.slice(1).map((n, i) => arrows.find((a) => a.from === critical[i] && a.to === n)?.time).join(' + ')} = **${span(duration, u)}**.\nThe other paths are shorter: ${paths.slice(1).map((x) => `${eventPath(x.p)} takes ${x.t}`).join(', ')}.` },
      { text: `**(c) The dummy**\nIt tells that ${names(waits)} must wait for ${names(behind)} as well as for ${names(beside)}. ${names(free)} needs only ${names(behind)}. So ${names([...waits, ...free])} cannot start from one and the same event.\nWithout the dummy, the network would let ${names(waits)} start as soon as ${names(beside)} is finished, though ${names(behind)} might still be going on. The plan could come out too short. The dummy has no work, no cost and no time.` },
      { text: `**(d) Latest start of ${arrowId(z)}**\nIn the shortest plan, ${arrowId(z)} must start by ${at(z.to).latest} − ${z.time} = ${at(z.to).latest - z.time}. The customer gives ${end} − ${duration} = ${span(spare, u)} more. Latest start: ${at(z.to).latest - z.time} + ${spare} = **${start}**.` },
    ],
    guide: [
      step(1, 'Earliest times going forward, with the highest figure where arrows meet'),
      step(1, `Dummy treated as an arrow of no time, so that event ${merge.event} is reached at ${merge.earliest}`),
      step(1, 'Latest times going back, with the lowest figure where arrows part'),
      step(1, `Critical path ${eventPath(critical)}, ${span(duration, u)}`),
      step(1, `What the dummy tells: ${names(waits)} waits for ${names(behind)} too`),
      step(1, 'What would go wrong without it: work could be planned to start too early'),
      step(1, `Latest start of ${arrowId(z)} at ${start}, counted back from ${end}`),
    ],
    watch: [
      'Where arrows meet, look at every one of them. The dummy counts too.',
      'A path may lead through a dummy, and even the critical path may do so.',
      'In (d) count back from the date of the customer, not from the shortest time.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const arrows = readArrows({ prompt: s.prompt });
  const last = Math.max(...arrows.map((a) => a.to));
  const paths = eventPaths(arrows);
  const length = Math.max(...paths.map((p) => eventPathTime(arrows, p)));
  /** The longest way to an event, and from it to the end, by listing the paths. */
  const upTo = (n: number) => Math.max(...paths.filter((p) => p.includes(n)).map((p) => eventPathTime(arrows, p.slice(0, p.indexOf(n) + 1))));
  const from = (n: number) => Math.max(...paths.filter((p) => p.includes(n)).map((p) => eventPathTime(arrows, p.slice(p.indexOf(n)))));
  const events = s.checkpoints.map((c) => Number(/event (\d+) \(/.exec(c.label)?.[1]));
  const [merge = NaN, , y = NaN] = events;
  const end = grab(s, /accepts the project (\d+) (?:days|weeks)/);
  const [, a, b] = /must activity (\d+)–(\d+) start/.exec(s.prompt.text) ?? [];
  const z = arrows.find((x) => x.from === Number(a) && x.to === Number(b)) as Arrow;
  const dummy = arrows.find((x) => x.dummy === true);
  return dummy?.to === merge && last > 5 && toJobs(arrows).length === arrows.length - 1 && agrees(s, { merge: upTo(merge), length, late: length - from(y), spare: length - from(y) - upTo(y), start: end - from(z.to) - z.time });
}

export const eventsUnit = unitsFor('T24')(2, 'Event times in a network with a dummy', 'Earliest and latest times of all events, the critical path, the meaning of a dummy, and a fixed date', { build, verify });
