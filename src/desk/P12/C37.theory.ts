/** C37.d4: theory. What to weigh up before a closure or an expansion, and which costs belong in the choice. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** 'the sugar mill' */
  works: string;
  staff: string;
  buyers: string;
  plant: string;
}
const SCENES: Scene[] = [
  { firm: 'Gomati Sugars', works: 'the sugar mill', staff: 'pan boilers', buyers: 'sweet makers', plant: 'the boilers' },
  { firm: 'Kamala Silks', works: 'the silk mill', staff: 'weavers', buyers: 'sari shops', plant: 'the looms' },
  { firm: 'Vindhya Cement Goods', works: 'the tile works', staff: 'mould makers', buyers: 'builders', plant: 'the kiln' },
  { firm: 'Lohit Castings', works: 'the foundry', staff: 'furnace hands', buyers: 'pump makers', plant: 'the furnace' },
  { firm: 'Padma Foods', works: 'the canning plant', staff: 'seam testers', buyers: 'grocers', plant: 'the canning line' },
  { firm: 'Sharada Paper', works: 'the paper mill', staff: 'machine tenders', buyers: 'printers', plant: 'the drying rollers' },
];
interface Part {
  ask: string;
  points: string[];
  guide: string[];
}
const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

const closure = (x: Scene): Part => ({
  ask: `Trade is poor, and ${x.firm} may close ${x.works} for some months. Name four points other than cost that it should weigh up first, and say why each matters.`,
  points: [
    `**Workers.** Trained ${x.staff} may find other jobs. When ${x.works} opens again, new people have to be found and taught.`,
    `**Customers.** ${cap(x.buyers)} will buy from other firms in the meantime, and some of them will stay there.`,
    `**Plant.** ${cap(x.plant)} may suffer or fall behind newer designs while standing still.`,
    '**Length of the slump.** If trade picks up sooner than expected, the firm has paid for closing and missed the better months.',
  ],
  guide: ['Workers: skills may be lost and new people must be trained', 'Customers: they may turn to others and stay with them', 'Plant: it may suffer or age while it stands still', 'Length of the slump: an early recovery would make closing a mistake'],
});
const costs = (x: Scene): Part => ({
  ask: `Say how each of these enters the choice to close: (i) the price paid for ${x.plant} years ago, (ii) rent under a lease that cannot be ended, (iii) the pay of a supervisor who would leave.`,
  points: [
    `**Price paid for ${x.plant}.** It does not enter. It was paid in the past and is the same in both choices.`,
    '**Rent under the lease.** It does not enter, or it stands on both sides. It has to be paid with the works open or closed.',
    '**Pay of the supervisor.** It enters as a saving of closing. It is a fixed cost, but it stops, so it differs between the choices.',
  ],
  guide: ['Price paid in the past: left out, as no choice changes it', 'Rent under the lease: the same in both choices', 'Pay of the supervisor: saved by closing, although it is a fixed cost'],
});
const growth = (x: Scene): Part => ({
  ask: `Trade is good, and ${x.firm} wants to make more than ${x.works} can. Compare a subcontractor, a second shift and a new plant. State one point about the cost of each, and one point about risk.`,
  points: [
    '**Subcontractor.** The cost per unit is high, but there is little or no fixed cost. It suits small or short needs.',
    `**Second shift.** It uses the plant that is there. The extra cost is higher wages, supervision and lighting, and ${x.plant} will wear faster.`,
    '**New plant.** The cost per unit is low, but depreciation, interest and staff come every year. It needs a large output.',
    `**Risk.** If ${x.buyers} buy less, the first two can be stopped. The cost of a new plant goes on for years.`,
  ],
  guide: ['Subcontractor: high cost per unit, little fixed cost', 'Second shift: uses present plant, with higher wages and supervision', 'New plant: low cost per unit, high yearly fixed cost', 'Risk: the first two can be stopped, and the plant cannot'],
});
const swap = (x: Scene): Part => ({
  ask: `The firm may also replace ${x.plant}. Say how each of these enters the choice: (i) the book value, (ii) the sale value today and a year from now, (iii) interest on the price of the new equipment.`,
  points: [
    '**Book value.** It does not enter. It is what remains of a price paid in the past.',
    '**Sale value.** It enters. Today’s value is received if the old equipment goes now, and its fall over the year is a cost of waiting.',
    '**Interest.** It enters as a cost of the new equipment, even if the firm uses its own money, which could earn something elsewhere.',
  ],
  guide: ['Book value: left out, as it comes from the past', 'Sale value: received now, and its fall is the cost of waiting', 'Interest: a cost of the new equipment, on own money as well'],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = rng.pick([[closure, costs], [growth, swap]] as const).map((f) => f(x)) as [Part, Part];
  const numbered = (p: Part) => p.points.map((t, i) => `${i + 1}. ${t}`).join('\n');
  return {
    prompt: { text: `(a) ${a.ask} (4 marks)\n(b) ${b.ask} (3 marks)` },
    conventions: ['Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [{ text: `**(a)**\n${numbered(a)}` }, { text: `**(b)**\n${numbered(b)}` }],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Give the reason with each point. A bare name earns little.',
      'Tie the points to the firm in the question.',
      'Do not sort costs by the words “fixed” and “variable”. Ask whether they change with the choice.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.includes(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && text.toLowerCase().includes(x.plant);
}

export const theoryUnit = unitsFor('C37')(4, 'Theory: closing, growing and replacing', 'Seven separate points in two parts, tied to the firm described', { build, verify });
