/** T17.d4: theory. Four features of a queue at a given place, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  place: string;
  opens: string;
  /** What a visitor sees, in plain words. */
  seen: string;
  source: string;
  arrivals: string;
  service: string;
  turn: string;
  who: string;
}
const SCENES: Scene[] = [
  { place: 'The outpatient clinic of Karuna Hospital', opens: 'treats people from the whole district', seen: 'Patients take a number and are registered at one desk. One of several doctors sees them, and then they fetch their medicines. Emergencies are taken at once.', source: 'the people of the district are so many that the source is infinite', arrivals: 'patients come at random, mostly one by one, and more in the morning', service: 'each patient is registered, then examined, then goes to the pharmacy: three phases, with several doctors as channels in the second', turn: 'patients go by their number, but emergencies come first', who: 'patients' },
  { place: 'The repair shop of Sharada Spinning', opens: 'looks after the 12 spinning machines of the mill', seen: 'Machines break down without warning. Two fitters each repair one machine at a time, and they begin with the one whose standstill costs most.', source: 'only 12 machines can break down, so the source is finite', arrivals: 'breakdowns come at random and one at a time', service: 'two fitters repair one machine each: two channels, one phase', turn: 'the machine whose standstill costs most is repaired first', who: 'machines' },
  { place: 'The car wash of Neelam Motors', opens: 'stands on the main road of a large town', seen: 'Cars turn in as they pass by. Each is washed, then dried, then polished, always at one station. Nobody can overtake.', source: 'the cars of the town are so many that the source is infinite', arrivals: 'cars come singly and at random, and in clusters after rain', service: 'each car is washed, dried and polished at three stations: one channel, three phases', turn: 'cars are washed in the order in which they come', who: 'drivers' },
  { place: 'The canteen of Udyam Tech Park', opens: 'serves 5,000 people from forty firms', seen: 'Guests come mostly at lunch time and often with colleagues. They stand in one line for the food counter and then pay at one of three cash desks.', source: 'the people of the park are so many that the source can be taken as infinite', arrivals: 'guests often come in groups, and most between 12:30 and 13:30', service: 'guests pass the food counter and then one of three cash desks: two phases, with three channels in the second', turn: 'guests are served as they stand in the line', who: 'guests' },
  { place: 'The unloading dock of Pragati Stores', opens: 'takes in goods from more than 300 suppliers', seen: 'Trucks may come at any hour. Four gates each unload one truck at a time. Trucks with fresh food go ahead of the others.', source: 'the suppliers send so many trucks that the source can be taken as infinite', arrivals: 'trucks come at random and one at a time, unless the dock gives them fixed hours', service: 'four gates each unload one truck: four channels, one phase', turn: 'trucks with fresh food are taken before the others', who: 'drivers' },
];

const features = (x: Scene): Part => ({
  ask: '(a) Describe the source, the arrivals, the service and the queue discipline of this place, and explain each term. (4 marks)',
  title: '(a) Four features of the queue',
  points: [
    `**Source.** This is the group from which those who need service come. It is finite if one more in the queue clearly lowers further arrivals, and infinite if not. Here ${x.source}.`,
    `**Arrivals.** They may be regular or random, single or in groups. For random arrivals the number in a period is often described by the Poisson law. Here ${x.arrivals}.`,
    `**Service.** Servers side by side are channels, and steps one after the other are phases. The service times may be constant or vary, often by the exponential law. Here ${x.service}.`,
    `**Queue discipline.** This is the rule that says who is served next: by arrival, last come first served, at random, or by priority. Here ${x.turn}.`,
  ],
  guide: ['Source: finite or infinite, with the reason in this case', 'Arrivals: random or regular, single or in groups, in this case', 'Service: channels and phases, in this case', 'Queue discipline: the rule used in this case'],
});

const ENDS: Record<'leave' | 'cost' | 'model', (x: Scene) => Part> = {
  leave: () => ({
    ask: '(b) Some people do not wait patiently. Name three ways in which they act, with an example of each. (3 marks)',
    title: '(b) Those who do not wait patiently',
    points: [
      '**Balking.** They see a long line and do not join it. A traveller who passes a full tea stall and goes on to the platform is an example.',
      '**Reneging.** They join the line and leave it before being served. A caller who hangs up after ten minutes on hold is an example.',
      '**Jockeying.** They change from one line to another that seems to move faster. Drivers at a toll plaza do this. The firm loses the first two groups as customers, but not the third.',
    ],
    guide: ['Balking: does not join, with an example', 'Reneging: leaves before the service, with an example', 'Jockeying: changes lines, with an example'],
  }),
  cost: (x) => ({
    ask: '(b) The manager wants to add servers until nobody has to wait. Give your view in three points. (3 marks)',
    title: '(b) Servers until nobody waits?',
    points: [
      '**Two costs move against each other.** More servers cost more in wages and equipment. Fewer servers cost more in lost time, lost sales and goodwill.',
      '**The lowest total counts.** Servers should be added as long as each of them saves more in waiting than it costs. After some point the next server saves very little.',
      `**No waiting at all is out of reach.** Arrivals vary, so for no waiting ever, many servers would have to stand idle most of the day. ${x.place} would pay for them without any use.`,
    ],
    guide: ['Cost of service rises and cost of waiting falls with more servers', 'Best number: lowest total of the two costs', 'No waiting at all would need very many idle servers'],
  }),
  model: (x) => ({
    ask: '(b) A trainee wants to use the simple formulas for one server with random arrivals and exponential service. Name three conditions that must hold, and say why each matters. (3 marks)',
    title: '(b) Conditions of the simple formulas',
    points: [
      '**The arrival rate is below the service rate.** Otherwise the queue grows without end, and no average exists.',
      '**The system is in a steady state.** Rates stay the same, and enough time has passed since the opening. In the first minutes or at a rush hour, the averages do not fit.',
      `**There is one queue at one server, in order of arrival, and nobody leaves.** The place here differs from this. For several channels or phases, a small source or impatient ${x.who}, other formulas or a simulation are needed.`,
    ],
    guide: ['Arrival rate below service rate, and why', 'Steady state with constant rates, and why', 'One server, one queue by arrival, nobody leaves, and what to do otherwise'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [features(x), ENDS[rng.pick(['leave', 'cost', 'model'] as const)](x)];
  return {
    prompt: { text: `${x.place} ${x.opens}. ${x.seen}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Explain the term and then apply it. A definition alone does not describe this place.',
      'Channels stand side by side, phases follow one another. Do not mix them up.',
      'Whether a source is finite depends on how many may come, not on how long the queue is.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.place} `));
  return x !== undefined && sevenPoints(s) && [x.source, x.arrivals, x.service, x.turn].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T17')(4, 'Theory: describing a queue', 'Source, arrivals, service and discipline of a place, then three points on a second question', { build, verify });
