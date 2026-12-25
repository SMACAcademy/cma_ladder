/** T16.d4: theory. The four stages of planning a job, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  makes: string;
  /** The way of one product: 'cutting, bending, welding and painting'. */
  route: string;
  /** A choice of machine. */
  load: string;
  /** A choice of turn. */
  turn: string;
  /** A start and an end. */
  clock: string;
}
const SCENES: Scene[] = [
  { firm: 'Trikuta Gates', makes: 'gates and railings to order', route: 'cutting, bending, welding and painting', load: 'gate 14 goes to welding bay 2, as bay 1 is full', turn: 'the gate for the school is welded before the one for the temple', clock: 'gate 14 is welded on Monday from 9:00 to 13:00' },
  { firm: 'Anjali Printers', makes: 'books, cards and posters to order', route: 'typesetting, printing, folding and binding', load: 'the posters go to the large press and the cards to the small one', turn: 'the wedding cards are printed before the calendars', clock: 'the calendars are on the press on 4 May from 14:00 to 18:00' },
  { firm: 'Malabar Boat Yard', makes: 'fishing boats', route: 'laying the keel, planking, sealing and painting', load: 'boat 7 is given to the team of slip 3', turn: 'boat 7 is planked before boat 8', clock: 'planking of boat 7 runs from 2 to 9 June' },
  { firm: 'Kesaria Uniforms', makes: 'uniforms for schools and hotels', route: 'cutting, stitching, pressing and packing', load: 'the hotel’s order goes to stitching line B', turn: 'the school’s order is cut before the hotel’s', clock: 'the school’s order is pressed on Friday from 8:00 to 12:00' },
  { firm: 'Himadri Castings', makes: 'pump bodies and valves', route: 'moulding, casting, cleaning and drilling', load: 'the valves are given to drill 3', turn: 'the pump bodies are cast before the valves', clock: 'the valves are drilled on 11 July from 10:00 to 15:00' },
];

const stages = (x: Scene): Part => ({
  ask: '(a) Distinguish routing, loading, sequencing and scheduling, with an example from this firm for each. (4 marks)',
  title: '(a) Four stages of planning',
  points: [
    `**Routing** fixes the way of a product through the works: which operations it needs, in which order, and on which kind of machine. Example: ${x.route}.`,
    `**Loading** gives each job to a machine, a work centre or a team, so that none has more than it can do. Example: ${x.load}.`,
    `**Sequencing** settles the turn of the jobs that wait at the same place. A priority rule can be used, or the promised dates. Example: ${x.turn}.`,
    `**Scheduling** puts all this on the clock. It fixes when each operation starts and when it ends, and so tells whether a promise can be kept. Example: ${x.clock}.`,
  ],
  guide: ['Routing: operations and their order for one product, with an example', 'Loading: jobs given to machines or teams, with an example', 'Sequencing: the turn of waiting jobs, with an example', 'Scheduling: start and end by the clock, with an example'],
});

const ENDS: Record<'ways' | 'rules' | 'limits', (x: Scene) => Part> = {
  ways: (x) => ({
    ask: '(b) Compare forward and backward scheduling, and say when each is used. (3 marks)',
    title: '(b) Forward and backward scheduling',
    points: [
      '**Forward scheduling** starts from the moment at which work can begin. It adds the times of all operations, with moving and waiting, and finds the earliest end. It answers the question “When will it be ready?”.',
      '**Backward scheduling** starts from the promised date. It takes the times off, last operation first, and finds the latest start. It answers the question “When must we begin?”.',
      `**Use.** ${x.firm} would go forward to quote a date to a new customer. It would go backward for an order with a fixed date, so that material is not bought too early and goods do not lie about.`,
    ],
    guide: ['Forward: from the start to the earliest end', 'Backward: from the promise to the latest start', 'Use: forward to quote a date, backward for a fixed date'],
  }),
  rules: (x) => ({
    ask: '(b) Explain three priority rules for jobs that wait at one machine, with a merit or a weakness of each. (3 marks)',
    title: '(b) Three priority rules',
    points: [
      '**First come, first served.** Jobs are done as they arrive. It is simple and seems fair to customers, but it looks neither at promised dates nor at the length of the work.',
      '**Shortest processing time.** The quickest job goes first. It gives the lowest average time in the shop, but a long job may wait again and again.',
      `**Earliest due date.** The job promised soonest goes first. ${x.firm} would keep more of its promises, but the rule does not see how much work is left. Least slack or the critical ratio put this right.`,
    ],
    guide: ['One rule explained, with a merit or a weakness', 'A second rule explained, with a merit or a weakness', 'A third rule explained, with a merit or a weakness'],
  }),
  limits: (x) => ({
    ask: '(b) A planner wants to use Johnson’s rule for two machines. Name three things that the rule takes for granted, and say why each may fail in practice. (3 marks)',
    title: '(b) What Johnson’s rule takes for granted',
    points: [
      '**All jobs are there at the start and pass both machines in the same order.** In a firm that works to order, new jobs come in every day, and some need only one of the machines.',
      '**The times are known and do not change.** They are only estimates. A breakdown or a difficult piece makes a job longer, and another order might then have been better.',
      `**Only the total time matters.** The rule knows no promised dates, no urgent customers and no cost of half-finished goods. ${x.firm} may have to put an important order first, though the whole then takes longer.`,
    ],
    guide: ['All jobs there at the start, with the same route through both machines, and why this may fail', 'Times known and fixed, and why this may fail', 'Only the total time counts: no due dates, weights or costs of stock'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [stages(x), ENDS[rng.pick(['ways', 'rules', 'limits'] as const)](x)];
  return {
    prompt: { text: `${x.firm} makes ${x.makes}. Orders are often late, though all machines are busy. The owner finds that nobody plans the work before it starts.\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Do not mix up two orders. Routing is about the order of operations on one product, sequencing about the order of jobs at one machine.',
      'Give an example from the firm in the question for each point.',
      'Scheduling needs times. An answer without start and end describes loading or sequencing.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.route, x.load, x.turn, x.clock].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T16')(4, 'Theory: planning the work of a shop', 'Four stages with examples, then three points on a second question', { build, verify });
