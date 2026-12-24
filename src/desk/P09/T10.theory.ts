/** T10.d1: theory. The kind of system and control that suits a given firm, then one of four shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  seen: string;
  system: string;
  machines: string;
  control: string;
  planner: string;
  route: string;
}
const SCENES: Scene[] = [
  { firm: 'Indravati Cement', seen: 'It makes one grade of cement in a kiln that runs day and night. Belts carry the goods from the quarry to the silo.', system: 'production is **continuous**: one standard product in large volume, mostly for stock', machines: 'special machines stand in the order of the process (product layout), and belts move the goods on a fixed path', control: '**flow control** fits. The rate at which stone enters and cement leaves is watched', planner: 'limestone, coal and bags are always at hand, and the kiln runs near its capacity without a stop', route: 'the route was settled when the plant was laid out' },
  { firm: 'Senthil Engineering', seen: 'It makes parts to drawings of its customers, from 5 to 400 of a kind. Some 60 orders are in the shop at a time.', system: 'production is **intermittent**: many products in small numbers, made to order', machines: 'general machines are grouped by kind (process layout), and trolleys take each lot along its own path', control: '**order control** fits. Each of the 60 orders has a number, a route and dates of its own', planner: 'each order is broken down into operations, the machines are not overloaded, and a customer can be told how far an order is', route: 'the route is worked out anew for each drawing' },
  { firm: 'Mithila Foods', seen: 'It cooks pickles and jams in kettles of 500 kg by recipe. Between two kinds, the kettles are cleaned.', system: 'production is **intermittent, in batches**: some standard goods, made one lot after the other', machines: 'kettles and fillers can take different recipes, and each lot moves from kettle to filler as a whole', control: '**batch control** fits. A lot is weighed out, cooked, filled and recorded under one number', planner: 'the lots follow each other so that little cleaning is needed, and no kind runs out in the store', route: 'the route is the same for each recipe, but times and heat differ' },
  { firm: 'Setu Constructions', seen: 'It is putting up a bridge of 14 spans over a river, which will take three years.', system: 'the work is a **project**: a single large product, made once at its own place', machines: 'the bridge stays where it is, and cranes, people and materials come to it (fixed position)', control: '**special project control** fits. A small team stays in close contact with the work instead of filling in sets of forms', planner: 'activities that depend on each other are drawn as a network, and the critical ones are watched most closely', route: 'the order of the activities follows from what must be ready before what' },
  { firm: 'Varnika Prints', seen: 'It prints and dyes cloth. Pieces from different dye lots look alike but must never end up in one garment.', system: 'production is **intermittent**: lots of many patterns pass through the same halls', machines: 'printing tables, vats and driers stand by kind, and bundles are moved on trolleys', control: '**block control** fits. The pieces of a lot are marked, and kept together and apart from others', planner: 'each marked lot passes all steps as a unit, and light shades are dyed before dark ones to save cleaning', route: 'the route is laid down for each pattern, before the lot is started' },
];

const system = (x: Scene): Part => ({
  ask: '(a) Describe the kind of production system, the machines and handling, the kind of production control that fits, and the main care of the planner in this firm. (4 marks)',
  title: '(a) System and control',
  points: [
    `**System.** At ${x.firm}, ${x.system}.`,
    `**Machines and handling.** Here ${x.machines}.`,
    `**Control.** Here ${x.control}.`,
    `**The planner’s care.** The planner sees to it that ${x.planner}. As to routing, ${x.route}.`,
  ],
  guide: ['The kind of system, with a reason from the case', 'Machines, layout and handling that go with it', 'The kind of control that fits, with a reason', 'What the planner mainly has to look after here'],
});

const ENDS: Record<'functions' | 'horizon' | 'schedule' | 'late', (x: Scene) => Part> = {
  functions: () => ({
    ask: '(b) Explain routing, scheduling and dispatching, and show how they build on each other. (3 marks)',
    title: '(b) Path, time and go-ahead',
    points: [
      '**Routing** lays down which operations are needed, in what order and at which work centres. The result is the route sheet.',
      '**Scheduling** gives each operation a start and an end. It needs the route, as nobody can set a time for operations that are not known. In turn, times and loads help to choose the best route.',
      '**Dispatching** sets the planned work going: job cards, material slips and tools are given out. With it, planning turns into control, and follow-up and inspection come next.',
    ],
    guide: ['Routing: operations, order and work centres', 'Scheduling: start and end, and how it depends on routing', 'Dispatching: orders and papers that set the work going'],
  }),
  horizon: () => ({
    ask: '(b) Explain how long-range, middle-range and short-range planning of production differ, with one decision for each. (3 marks)',
    title: '(b) Three horizons',
    points: [
      '**Long range, about seven years or more.** It deals with plants, their places and whole product lines. Building a second works is an example.',
      '**Middle range, two to five years.** It deals with equipment, capacity and layout, within the plants that there are. A budget for new machines is an example.',
      '**Short range, some months to a year.** It makes the best use of people, materials and machines at hand: stock levels, wage budgets, shifts. Here lies the main work of production planning and control.',
    ],
    guide: ['Long range: period, subject and an example', 'Middle range: period, subject and an example', 'Short range: period, subject and an example'],
  }),
  schedule: (x) => ({
    ask: '(b) State three principles of good scheduling, and say what each of them is good for. (3 marks)',
    title: '(b) Three principles of scheduling',
    points: [
      '**Task size.** Tasks should be small and of about equal length. A long task blocks all that comes after it, so it is split.',
      '**Even load.** Work is spread so that all work centres have about the same load for their capacity. Otherwise there are queues at one and idle hours at another.',
      `**Same sequence.** Work centres are used in the same order as far as possible, and like jobs follow one another. This saves set-ups. ${x.firm} gains from it wherever something has to be changed over or cleaned.`,
    ],
    guide: ['Small and equal tasks, with the reason', 'Even load on all centres, with the reason', 'Same sequence of centres and like jobs together, with the reason'],
  }),
  late: () => ({
    ask: '(b) Orders are often finished late, and the head hears of it only in the monthly report. Suggest three steps. (3 marks)',
    title: '(b) Hearing of delays in time',
    points: [
      '**Daily facts.** Good units finished are reported each day and set against the plan, both added up from the start. A Gantt chart or a Z chart shows the gap at a glance.',
      '**Causes and expediting.** For each gap, somebody finds out what holds the work up, for example a missing part or tool, and gets it moving.',
      '**A plan that can be kept.** Hours of work are compared with the capacity of each work centre before dates are promised. If the load is too large, work is moved, given to others or put off, and the customer is told.',
    ],
    guide: ['Daily comparison of plan and output', 'Search for the cause, and expediting', 'Load against capacity before dates are promised'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = system(x);
  const b = ENDS[rng.pick(['functions', 'horizon', 'schedule', 'late'] as const)](x);
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.seen}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Name the kind of system and give the reason from the case: volume, variety, to stock or to order.',
      'Do not mix up dispatching with sending goods to customers.',
      'The kind of control follows from the work. No kind is the best for all firms.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`Read this about ${v.firm}. ${v.seen}`));
  return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(x.control) === true;
};

export const theoryUnit = unitsFor('T10')(1, 'Theory: the control that suits the works', 'System, machines and kind of control for a given firm, then three points on planning or scheduling', { build, verify });
