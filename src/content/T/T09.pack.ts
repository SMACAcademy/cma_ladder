/**
 * T09 Process design, selection and planning: the topic pack. What shapes a process, five types of process, making to stock or to
 * order, the focus of a plant, two ways of making compared by cost and volume, and the points that no cost table shows.
 */
import { toDecimals } from '@/engine/math/round';
import { sameCost, siteCost } from '@/engine/operations/location';
import { roomToFall, unitCost } from '@/engine/operations/process';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T09';

const concepts: Concept[] = [
  { id: 'c1', title: 'What shapes a process', oneLiner: 'Variety, volume, automation, and what is made or bought.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Five types of process', oneLiner: 'Job shop, batch, assembly line, continuous flow, project.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'To stock or to order', oneLiner: 'How much is ready when the order comes.', links: ['c2'] },
  { id: 'c4', title: 'The focus of a plant', oneLiner: 'Around kinds of work, one product, modules, or a fixed place.', links: ['c2', 'c7'] },
  { id: 'c5', title: 'Cost and volume of a process', oneLiner: 'High fixed cost and low unit cost pay only with volume.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Choosing a process', oneLiner: 'Compare at the expected volume, then look at what the table hides.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Fitting the process to the product', oneLiner: 'Many kinds need flexibility, many like units need a line.', links: ['c2', 'c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example: clay lamps by hand or on a line

export const HAND = { fixed: 60_000, variable: 14 };
export const LINE = { fixed: 420_000, variable: 5 };
export const EQUAL = sameCost(HAND, LINE);
export const PLAN = 50_000;
export const ROOM = roomToFall(LINE, HAND, PLAN);

const lines = lineChart({
  x: { from: 0, to: 70, ticks: [[20, '20'], [40, '40'], [60, '60']], title: 'Lamps a year (thousands)' },
  y: { from: 0, to: 1050, ticks: [[200, '2'], [400, '4'], [600, '6'], [800, '8'], [1000, '10']], title: 'Total cost (₹ lakh)' },
  curves: [
    { points: [[0, HAND.fixed / 1000], [70, siteCost(HAND, 70_000) / 1000]], thick: true, name: { text: 'By hand', at: [41, 880] } },
    { points: [[0, LINE.fixed / 1000], [70, siteCost(LINE, 70_000) / 1000]], dashed: true, name: { text: 'Line', at: [61, 660] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A works boils 800 kg of mango jam, cleans the kettle, and then boils 600 kg of lemon pickle. Which type of process is this?',
    hints: ['Is it one product without end, or one lot after another?'],
    working: 'Some kinds, each in a lot, on the same equipment, with a change in between.',
    explanation: 'A batch process. Lots of different kinds follow one another on the same kettle.',
    choices: [
      ['Continuous process', 'Took a kettle for a stream.', 'The kettle is emptied and cleaned between two kinds. A continuous process runs on with one product.', 'key'],
      'Batch process',
      ['Job shop', 'Saw variety only.', 'Lots of 600 and 800 kg of known kinds are more than single orders.'],
      ['Project', 'Took a lot for a single task.', 'Both products will be made again and again.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'With 50,000 lamps expected, the line is chosen. Then a large buyer cancels, and only 35,000 lamps are left. The line is not yet ordered. What do you advise?',
    hints: ['On which side of 40,000 are we now?'],
    working: 'By hand: 60,000 + 35,000 × 14 = 5,50,000. Line: 4,20,000 + 35,000 × 5 = 5,95,000.',
    explanation: 'Stay with hand work. At 35,000 lamps it costs ₹ 45,000 less, as the volume has fallen below 40,000.',
    choices: [
      ['Keep to the line, as ₹ 5 a lamp is less than ₹ 14', 'Left out the fixed cost.', 'With it, the line costs ₹ 5,95,000 and hand work ₹ 5,50,000.', 'key'],
      ['Keep to the line, as a decision should not be changed', 'Held on to an old plan.', 'Nothing has been ordered yet, and the facts are new.'],
      'Stay with hand work, which now costs ₹ 45,000 less',
      ['Stop making lamps, as neither way pays any more', 'Misread the comparison.', 'It says which way is cheaper. Without the price, nobody can speak of a loss.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Ten lamps or ten lakh?**',
      'A potter shapes ten clay lamps by hand, each a little different. A works that sells ten lakh of one shape would go broke in this way. The product is the same. The right **process** is not.',
      '',
      '**Process design** settles how a product is made. Four questions come first:',
      '- **Variety:** how many kinds, and how far does each buyer decide?',
      '- **Volume:** how many units?',
      '- **Automation:** what do people do, and what do machines do? Machines cost much when they stand still.',
      '- **Make or buy:** which steps do we do ourselves?',
      '',
      '**When does the work begin?** The more is ready before the order comes, the shorter is the wait, and the greater is the risk that goods stay unsold:',
      '- **Make to stock:** the finished goods lie ready (soap).',
      '- **Assemble to order:** parts lie ready (a pizza).',
      '- **Make to order:** the design lies ready (a suit of a known cut).',
      '- **Engineer to order:** nothing lies ready (a bridge).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Five types of process',
      head: ['Type', 'Kinds and volume', 'Equipment and people', 'Example'],
      rows: [
        ['Job shop', 'Many kinds, few units of each', 'General machines, high skill, each order takes its own path', 'Tool room, garage'],
        ['Batch', 'Some kinds, lots of middle size', 'Change of set-up between two lots', 'Bakery, paint'],
        ['Repetitive (line)', 'Few variants, many units', 'Special stations in a fixed order, short repeated tasks', 'Scooters'],
        ['Continuous', 'One product, a stream without units', 'Very costly plant, day and night, few people', 'Cement, petrol'],
        ['Project', 'One large task, done once', 'A team for a time, plan and dates', 'Bridge, new software'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'How is the plant organised?',
      head: ['Focus', 'What stands together', 'Strong point', 'Weak point'],
      rows: [
        ['Process', 'Machines of one kind', 'Can make almost anything', 'Orders wait between departments'],
        ['Product', 'All steps for one product', 'Lowest cost of a unit', 'Can make nothing else'],
        ['Repetitive', 'Stations where ready modules are joined', 'Variants at a low cost', 'Variants only within the modules'],
        ['Fixed position', 'People and tools round the product', 'Suits what cannot be moved', 'All must come to the site at the right time'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: lamps by hand or on a line',
    md: [
      'By hand: fixed cost ₹ 60,000 a year and ₹ 14 a lamp. On a line: ₹ 4,20,000 a year and ₹ 5 a lamp. The firm expects to sell 50,000 lamps.',
      '',
      `**1. Volume of equal cost:** (₹ 4,20,000 − ₹ 60,000) ÷ (₹ 14 − ₹ 5) = **${EQUAL.toLocaleString('en-IN')} lamps**. Below it, hand work is cheaper. Above it, the line is. At exactly this volume, both cost the same, and other points decide.`,
      `**2. Total cost at 50,000 lamps:** by hand ₹ 60,000 + 50,000 × ₹ 14 = ₹ 7,60,000. Line ₹ 4,20,000 + 50,000 × ₹ 5 = ₹ 6,70,000. The line saves **₹ 90,000**.`,
      `**3. Cost of one lamp:** by hand ₹ ${toDecimals(unitCost(HAND, PLAN), 2)}, on the line ₹ ${toDecimals(unitCost(LINE, PLAN), 2)}. These figures hold for 50,000 lamps only.`,
      `**4. How safe is it?** Demand may fall by (50,000 − 40,000) ÷ 50,000 = **${ROOM}%** before the line loses its advantage.`,
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: lines,
    alt: 'Total cost of a year against the number of lamps. The thick line for hand work begins at 0.6 lakh and rises steeply. The dashed line for the automatic line begins at 4.2 lakh and rises slowly. They cross at 40,000 lamps and a cost of 6.2 lakh.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply choose the cheapest?**',
      'The table shows cost at one volume. It does not show:',
      '- **Risk:** what if demand is half of the forecast? High fixed cost remains.',
      '- **Flexibility:** can the process follow a change of the product?',
      '- **Quality, safety, secrets and delivery:** above all when buying from others.',
      '- **What really changes:** rent and salaries that are paid anyway do not belong in the comparison.',
      '',
      'A process also ages with its product. Small lots suit the launch, a line suits the mature years. A **matrix of products and volume** against **layout and flow** helps to see whether the two still fit.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Process design', 'Settling how a product is made: steps, machines, people and their order.', 'Lamps shaped by hand or pressed on a line.', 'Beginning with the machine and not with the demand.'),
  card('c1', 'Four questions of process design', 'Variety, volume, automation, make or buy.', '8 kinds of bread, 4,000 loaves a day, own oven, bought boxes.', 'Forgetting that a process has to change when volume grows.'),
  card('c1', 'General or special machines?', 'General machines do many tasks at a middling cost. Special ones do a single task very cheaply.', 'A lathe – a press for one cap.', 'Buying special machines for changing products.'),
  card('c2', 'Job shop', 'Many kinds, few units, general machines, skilled people. Each order takes its own path.', 'A tool room.', 'Taking it for a project: a job shop goes on, a project ends.'),
  card('c2', 'Batch process', 'Some kinds, made lot after lot on the same equipment.', 'Mango ice cream, then chocolate.', 'Forgetting the time for changes.'),
  card('c2', 'Repetitive process', 'Many like units pass station after station.', 'A car every 50 seconds.', 'Mixing it up with continuous flow, which has no single units.'),
  card('c2', 'Continuous process', 'One uniform product in a stream, day and night, with a very costly plant.', 'Cement, petrol, paper.', 'Believing that it can be stopped each evening at no cost.'),
  card('c2', 'Project', 'One large task with many linked activities, a beginning and an end.', 'A bridge or a new vaccine.', 'Planning it like a batch.'),
  card('c3', 'Make to stock or make to order?', 'To stock: finished before the order. To order: made after it.', 'Soap – a suit to measure.', 'Overlooking the risk of unsold stock.'),
  card('c3', 'Assemble to order', 'Common parts lie ready, and the choice is added after the order.', 'A computer from ready parts.', 'Keeping every finished variant in stock as well.'),
  card('c3', 'Engineer to order', 'Even the design begins only with the order.', 'A cooling plant drawn for one dairy.', 'Promising a short wait.'),
  card('c4', 'Process focus and product focus', 'Process: like machines together, many products. Product: all steps for one product.', 'Hospital – paper mill.', 'Expecting low cost and full flexibility from one plant.'),
  card('c4', 'Repetitive focus', 'Ready modules are joined on a line, which gives many variants.', '3 engines × 2 frames × 5 panels = 30 scooters.', 'Calling each variant a new product.'),
  card('c5', 'Volume of equal cost', 'Difference of fixed costs ÷ difference of costs for each unit. At this volume, either process will do.', '3,60,000 ÷ 9 = 40,000 lamps.', 'Dividing the whole fixed cost of the line.'),
  card('c5', 'Cost of a unit', 'Fixed cost ÷ units made + cost for each unit. It holds for one volume only.', '4,20,000 ÷ 50,000 + 5 = ₹ 13.40.', 'Dividing by the capacity.'),
  card('c6', 'When does making pay against buying?', 'Extra fixed cost ÷ (price − own cost for each unit).', '5 lakh ÷ (1.20 − 0.70) = 10 lakh caps.', 'Counting rent that is paid anyway.'),
  card('c6', 'What does a cost table not show?', 'Risk, flexibility, quality, safety, secrets and delivery.', 'A new supplier for brake parts.', 'Deciding by 8% alone.'),
  card('c7', 'What happens when variety grows on a line?', 'Changes eat up time. The process must become more flexible, or kinds must share parts.', '20 changes × 3 hours of 200 hours: 30% lost.', 'Blaming the workers.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A maker of spectacles keeps 80 frames and all common lenses ready. An hour after the eye test, the glasses are done. Which way of meeting demand is this?',
    hints: ['What lies ready: the glasses, or their parts?'],
    working: 'Frames and lenses are in stock. They are joined after the order.',
    explanation: 'Assemble to order. Parts wait in stock, and only the last step follows the order.',
    choices: [
      ['Make to stock', 'Looked at the shelves only.', 'What lies there are parts. No finished pair waits for its buyer.', 'key'],
      ['Make to order', 'Overlooked the ready parts.', 'Then the frame, too, would be made after the order.'],
      'Assemble to order',
      ['Engineer to order', 'Took the eye test for a design.', 'It only finds out which ready lens is needed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Three processes: A costs ₹ 50,000 a year and ₹ 20 a unit, B ₹ 1,50,000 and ₹ 10, C ₹ 4,00,000 and ₹ 5. In which range is B the cheapest?',
    hints: ['Where do A and B cross, and where do B and C?'],
    working: 'A and B: 1,00,000 ÷ 10 = 10,000. B and C: 2,50,000 ÷ 5 = 50,000.',
    explanation: 'From 10,000 to 50,000 units. Below, A is cheaper. Above, C is. At the two limits themselves, B costs just as much as its neighbour.',
    choices: [
      'From 10,000 to 50,000 units',
      ['Above 10,000 units, without an upper limit', 'Forgot the third process.', 'Above 50,000 units, C is cheaper than B.', 'key'],
      ['From 15,000 to 80,000 units', 'Divided whole fixed costs.', '1,50,000 ÷ 10 and 4,00,000 ÷ 5 leave out the fixed cost of the other process.'],
      ['Below 10,000 units', 'Took the wrong side.', 'With few units, the low fixed cost of A decides.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A new spice mix is to be launched. Sales are unknown, and the recipe may still change. Which process suits the first year, and which one suits later, if sales reach 300 tonnes a month?',
    hints: ['First: small, uncertain, changing. Later: large and steady.'],
    working: 'Uncertain and changing: low fixed cost and flexibility. Large and steady: special equipment.',
    explanation: 'Small batches first, a line of its own later. The process grows with the product.',
    choices: [
      ['A line of its own from the start, so that it need not be bought later', 'Bought for a hope.', 'If the mix fails or the recipe changes, the line is worth little.', 'key'],
      ['A job shop with single orders, now and also at 300 tonnes a month', 'Did not let the process grow.', 'At 300 tonnes of one mix, this would be far too dear.'],
      ['A project team at first, and a second project team after the first year', 'Mixed up development and making.', 'Developing the mix is a project. Selling it month after month is not.'],
      'Small batches on general machines first, and a line of its own later',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Buying a part costs ₹ 48. Making it costs ₹ 30 for material and labour, ₹ 9 as a share of the salaries of the works office, and ₹ 1,80,000 a year for a new machine. The office stays as it is. The firm needs 15,000 parts. What is right?',
    hints: ['Which of these costs does the firm avoid by buying?'],
    working: 'Saving a part: 48 − 30 = 18. 15,000 × 18 = 2,70,000. Less machine 1,80,000 = 90,000.',
    explanation: 'Make it. The firm saves ₹ 90,000 a year. The share of the office is paid either way.',
    choices: [
      ['Buy it: making costs ₹ 45,000 more a year', 'Counted the share of the office.', 'The salaries stay the same whether the part is bought or made.', 'key'],
      'Make it: this saves ₹ 90,000 a year',
      ['Make it: this saves ₹ 2,70,000 a year', 'Forgot the new machine.', 'It costs ₹ 1,80,000 a year, and only if the firm makes the part.'],
      ['Buy it: ₹ 48 is less than ₹ 30 + ₹ 9 + ₹ 12 = ₹ 51', 'Compared full costs of a unit.', 'The ₹ 9 do not fall away when the part is bought.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A clinic groups its rooms by kind of work: blood, X-ray, eyes, heart. For its 60 heart check-ups a day, always the same six steps, people walk 700 metres and wait three hours. What would you change?',
    hints: ['Is there a group of like “orders” in this shop?'],
    working: 'Most patients differ, so the departments suit them. The check-ups are alike and frequent: they can get a small line of their own.',
    explanation: 'Bring the six steps for check-ups together, and leave the rest as it is. The large like group gets its own path.',
    choices: [
      ['Put all patients on the path of the check-ups, so that all walk less', 'Forced different needs into one line.', 'Someone with a sore eye does not need a heart test.', 'key'],
      ['Leave all as it is, since a clinic can only be organised by departments', 'Took the usual for the only way.', 'Sixty like cases a day are enough for a path of their own.'],
      'Set up the six steps side by side for check-ups, and keep the departments for all others',
      ['Limit the check-ups to twenty a day, so that the waiting becomes shorter', 'Cut the demand.', 'The walking remains, and 40 people are sent away.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: ten lamps or ten lakh?'),
  cardsLevel(T, 2, 'Cards: types, orders and costs'),
  questionLevel(T, 3, 'recognition', 'Which type of process?', 10, 0.8, {
    templateIds: ['T09.type-of-process', 'T09.to-stock-or-to-order', 'T09.question-of-process-design', 'T09.true-process-design'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Types and the cost of a unit', 10, 0.7, {
    templateIds: ['T09.types-and-examples', 'T09.cost-of-a-unit', 'T09.type-of-process', 'T09.to-stock-or-to-order'],
  }),
  questionLevel(T, 5, 'guided', 'Types, focus and equal cost', 10, 0.7, {
    templateIds: ['T09.true-types-of-process', 'T09.focus-of-a-plant', 'T09.volume-of-equal-cost', 'T09.tf-stock-or-order'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The process for a demand', 10, 0.7, {
    templateIds: ['T09.process-for-a-demand', 'T09.lowest-cost-of-three', 'T09.time-lost-by-changes', 'T09.true-focus', 'T09.true-choice-by-cost'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Make, buy or change the process?', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Process design', definition: 'Settling the steps, machines, people and order in which a product is made.' },
  { term: 'Job shop', definition: 'A process for many kinds in small numbers, with general machines and skilled people.' },
  { term: 'Batch process', definition: 'A process that makes several kinds in lots, one after the other.' },
  { term: 'Repetitive process', definition: 'A process in which many like units pass fixed stations.' },
  { term: 'Continuous process', definition: 'A process in which one product flows without a stop.' },
  { term: 'Make to stock', definition: 'Finishing goods before the order, by forecast.' },
  { term: 'Assemble to order', definition: 'Joining ready parts after the order has come.' },
  { term: 'Engineer to order', definition: 'Designing and making a product only after the order has come.' },
  { term: 'Module', definition: 'A ready block that can be combined with others in different ways.' },
  { term: 'Volume of equal cost', definition: 'The number of units at which two processes have the same total cost.' },
  { term: 'Capital intensity', definition: 'How much plant and machinery a process uses for each worker or unit.' },
  { term: 'Product-volume and layout-flow matrix', definition: 'A picture that sets the mix and number of products against layout and flow, to see which process fits.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M3',
    unitTitle: 'Designing of operational system and control',
    title: 'Process design, selection and planning',
    theory: true,
    summary:
      'How goods and services should be made: variety, volume, automation, make or buy, five types of process, making to stock or to order, the focus of a plant, and the choice between processes by cost and volume, with its limits.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
