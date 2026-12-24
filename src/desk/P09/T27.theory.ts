/** T27.d3: theory. The right kind of maintenance for four things in one firm, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  does: string;
  /** The key machine, and why a stop harms. */
  key: string;
  harm: string;
  /** What is planned for it. */
  plan: string;
  /** A cheap item that may fail. */
  cheap: string;
  why: string;
  /** Daily care. */
  daily: string;
  care: string;
  /** What must never stop. */
  never: string;
  reserve: string;
}
const SCENES: Scene[] = [
  { firm: 'Shital Foods', does: 'freezes vegetables', key: 'the freezing tunnel', harm: 'all later work stops with it', plan: 'open it every half year in the weeks between two harvests, and change worn belts and bearings', cheap: 'the hand trolleys', why: 'a trolley is repaired in an hour, and others stand by', daily: 'the washing and cutting machines', care: 'wash, dry and oil them after each shift', never: 'the cooling of the store', reserve: 'a second compressor with a monthly test run' },
  { firm: 'Aksharam Books', does: 'prints school books', key: 'the large printing machine', harm: 'nothing can be bound without printed sheets', plan: 'inspect the rollers every three months and change them before their usual life ends', cheap: 'the desk lamps and fans', why: 'nobody waits for a lamp, and a new one costs less than an inspection', daily: 'the folding machines', care: 'clean off paper dust and oil the joints each morning', never: 'the computer that holds all pages', reserve: 'a second computer with a daily copy of the data' },
  { firm: 'Agni Castings', does: 'casts parts for pumps', key: 'the main furnace', harm: 'metal would harden inside it and the whole shop would wait', plan: 'check the lining in each planned stop and renew it before it gets too thin', cheap: 'the hand grinders', why: 'a grinder can be exchanged in minutes, and spare ones are in the store', daily: 'the cranes', care: 'look at hooks and ropes and grease the wheels before each shift', never: 'the cooling water of the furnace', reserve: 'a second pump that runs without power from outside' },
  { firm: 'Sahyog Buses', does: 'runs buses in a large town', key: 'the brakes and the steering of the buses', harm: 'a failure on the road can cost lives', plan: 'inspect them after a fixed number of kilometres and change parts well before their limit', cheap: 'the lamps inside the buses', why: 'a dark lamp stops no bus and can be changed in the evening', daily: 'tyres, oil and water', care: 'let the driver check them before the first trip', never: 'the service on the main lines', reserve: 'two reserve buses with fuel and valid papers' },
  { firm: 'Rangoli Textiles', does: 'dyes cloth', key: 'the boiler', harm: 'without steam no vat can work', plan: 'have it inspected once a year as the law demands, and change weak tubes in that stop', cheap: 'the plastic buckets and small pumps for cleaning', why: 'they are cheap, and work goes on without them', daily: 'the vats', care: 'rinse them after each batch and check the seals', never: 'the treatment of the waste water', reserve: 'a second pump with its own switch' },
];

const kinds = (x: Scene): Part => ({
  ask: '(a) Name the kind of maintenance, or other measure, that suits each of these in the firm, with your reason: its key machine or part; its cheap items; daily care; and what must never stop. (4 marks)',
  title: '(a) The right measure for each',
  points: [
    `**Preventive maintenance for ${x.key}.** Here a failure harms most: ${x.harm}. The firm should ${x.plan}.`,
    `**Breakdown maintenance for ${x.cheap}.** They may be used until they fail, as ${x.why}. Inspections would cost more than they save.`,
    `**Routine maintenance for ${x.daily}.** The staff should ${x.care}. This costs little, and small faults are seen early.`,
    `**A standby for ${x.never}.** Even good care cannot rule out a failure. So the firm keeps ${x.reserve}. The reserve costs interest and care, but a stop would cost far more.`,
  ],
  guide: ['Preventive maintenance for the key machine or part, with the harm of a failure', 'Breakdown maintenance for cheap items, with the reason', 'Routine maintenance, with an example of the care', 'Standby for what must never stop, with its cost'],
});

const ENDS: Record<'order' | 'measure' | 'zero', (x: Scene) => Part> = {
  order: () => ({
    ask: '(b) Name three rules that keep the work of a maintenance department in order, and say what goes wrong without them. (3 marks)',
    title: '(b) Three rules for the department',
    points: [
      '**Written requests to one place.** The head of maintenance sees all requests and puts urgent ones first. Without this, fitters are called here and there, and planned work is never done.',
      '**Spare parts and tools at hand.** Parts for important machines are kept in store, and the work order names them. Without this, a short repair becomes a long standstill.',
      '**A history card for each machine.** The card shows repairs, parts and hours. Without it, nobody notices a machine that fails too often, and service dates are mere guesses.',
    ],
    guide: ['Written requests to one place, and why', 'Spare parts and tools at hand, and why', 'Records for each machine, and why'],
  }),
  measure: (x) => ({
    ask: '(b) The head of maintenance is judged only by the cost of the department. Suggest three further measures and say what each shows. (3 marks)',
    title: '(b) Three further measures',
    points: [
      `**Downtime rate.** Hours of standstill are divided by all hours in which the machines should be ready. The rate shows what ${x.firm} really suffers from.`,
      '**Frequency of breakdowns.** Breakdowns are divided by machine hours. A falling figure shows that prevention works.',
      '**Share of planned work.** Labour hours on planned maintenance are divided by all labour hours on maintenance. A low share shows that the fitters only run after breakdowns. Each figure must be compared with earlier months.',
    ],
    guide: ['Downtime rate and what it shows', 'Frequency of breakdowns and what it shows', 'Share of planned work or missed inspections, and what it shows'],
  }),
  zero: () => ({
    ask: '(b) A director demands so much prevention that no breakdown ever happens. Give your view in three points. (3 marks)',
    title: '(b) No breakdown at any price?',
    points: [
      '**Two costs move against each other.** More inspections cost more pay, parts and planned stops. In return, fewer breakdowns cost less in repairs and lost output.',
      '**The lowest total is the aim.** The first inspections find the worst faults. Each further one finds less, until it costs more than it saves.',
      '**There are limits and exceptions.** Failures by pure chance cannot be prevented by a service at all. Where people may be hurt, however, safety comes before cost, and more prevention is right.',
    ],
    guide: ['Prevention and breakdowns as two costs that pull apart', 'Lowest total cost as the aim', 'Chance failures, and safety as an exception'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [kinds(x), ENDS[rng.pick(['order', 'measure', 'zero'] as const)](x)];
  return {
    prompt: { text: `${x.firm} ${x.does}. Among other things, it has to look after ${x.key}, ${x.cheap}, ${x.daily}, and ${x.never}.\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Give the reason from the case. The name of the kind alone is not enough.',
      'A standby does not replace maintenance. It covers the time of a repair.',
      'Waiting for the breakdown is not always wrong. For cheap items it is the cheapest way.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.key, x.cheap, x.daily, x.never, x.reserve].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T27')(3, 'Theory: which care for which machine?', 'The kind of maintenance that suits four things in a firm, then three points on a second question', { build, verify });
