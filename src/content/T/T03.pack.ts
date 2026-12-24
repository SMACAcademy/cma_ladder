/**
 * T03 Capacity planning: the topic pack. What a works can do on paper and in practice, the bottleneck of a line, the
 * number of machines, the timing of growth, scale, and expansion judged against the base case.
 */
import { lineCapacity, machinesNeeded, steppedBreakEven } from '@/engine/operations/capacity';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T03';

const concepts: Concept[] = [
  { id: 'c1', title: 'What capacity is, and how to state it', oneLiner: 'The most a works can do in a period: on paper, in practice, or as the law allows.', links: ['c2'] },
  { id: 'c2', title: 'Utilisation and efficiency', oneLiner: 'Output ÷ design capacity, and output ÷ effective capacity.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The bottleneck of a line', oneLiner: 'A line is as fast as its slowest stage, with all machines of that stage.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'How many machines?', oneLiner: 'Hours of work and set-ups ÷ hours that may be planned, rounded up.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Cushion and timing', oneLiner: 'Some capacity stays free. Growth may lead demand, lag behind it, or follow in small steps.', links: ['c6', 'c4'] },
  { id: 'c6', title: 'Size, scale and ways to grow', oneLiner: 'Units get cheaper with size, up to a point. Short gaps need short remedies.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Is the expansion worth it?', oneLiner: 'Fixed cost climbs in steps. Compare with the firm as it would be without the step.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- worked figures: a juice maker

const n = (x: number) => x.toLocaleString('en-IN');
const rs = (x: number) => formatRupees(x);

export const DAY = { rate: 500, hours: 16, lost: 4, output: 5400 };
export const DESIGN = DAY.rate * DAY.hours;
export const EFFECTIVE = DAY.rate * (DAY.hours - DAY.lost);
export const STAGES = [{ rate: 400, machines: 2 }, { rate: 500, machines: 1 }, { rate: 250, machines: 3 }];
export const LINE = lineCapacity(STAGES);
export const WIDER = lineCapacity(STAGES.map((s, i) => (i === LINE.at ? { ...s, machines: s.machines + 1 } : s)));
export const NEED = machinesNeeded([{ demand: 2_100_000, hours: 1 / 500, batch: 7000, setUp: 2 }], 4000, 0.25);

export const PLAN = { contribution: 5, upTo: [140_000, 280_000], fixed: [600_000, 800_000], demand: 220_000 };
export const EVEN = steppedBreakEven(PLAN.contribution, PLAN.fixed.map((fixed, i) => ({ fixed, upTo: PLAN.upTo[i] as number }))) as number[];
const [u1, u2] = PLAN.upTo as [number, number];
const [f1, f2] = PLAN.fixed as [number, number];
export const FULL_ONE = u1 * PLAN.contribution - f1;
export const PAYS_FROM = (f2 + FULL_ONE) / PLAN.contribution;
export const GAIN = (PLAN.demand - u1) * PLAN.contribution - (f2 - f1);

const picture = lineChart({
  x: { from: 0, to: 6, ticks: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], title: 'Years' },
  y: { from: 8, to: 24, ticks: [[8, '8'], [12, '12'], [16, '16'], [20, '20'], [24, '24']], title: 'Units (thousand a year)' },
  curves: [
    { points: [[0, 10], [6, 22]], thick: true, name: { text: 'Demand', at: [5.95, 19.2], anchor: 'end' } },
    { points: [[0, 14], [2, 14], [2, 18], [4, 18], [4, 22], [6, 22]], name: { text: 'Lead', at: [2.1, 18.5] } },
    { points: [[0, 10], [2, 10], [2, 14], [4, 14], [4, 18], [6, 18]], dashed: true, name: { text: 'Lag', at: [2.6, 12.6] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The juice maker of the lesson now has two filling machines. The line has washing with 800, filling with 1,000 and labelling with 750 bottles an hour. The firm adds a third washing machine for 400 bottles. What does the line do then?',
    hints: ['Which stage is the slowest now?'],
    working: 'Washing 1,200, filling 1,000, labelling 750. The slowest is still labelling.',
    explanation: '750 bottles an hour, as before. Washing was not the bottleneck, so the new machine only makes the queue in front of the labels longer.',
    choices: [
      ['1,200 bottles an hour', 'Took the new capacity of washing for that of the line.', 'Bottles still have to be labelled, at 750 an hour.', 'key'],
      ['1,000 bottles an hour', 'Overlooked labelling.', 'The slowest stage does 750 an hour.'],
      ['1,150 bottles an hour', 'Added 400 bottles to the output of the line.', 'More capacity helps only at the bottleneck.'],
      '750 bottles an hour',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Demand for the juice turns out to be 1,70,000 bottles a month, and not 2,20,000. What should the firm do, going by profit alone?',
    hints: [`One full machine earns ${rs(FULL_ONE)} a month. What do two machines earn at 1,70,000 bottles?`],
    working: `Two machines: 1,70,000 × ${rs(5)} − ${rs(f2)} = ${rs(50_000)}. One full machine: ${rs(FULL_ONE)}.`,
    explanation: 'Stay with one machine and turn 30,000 bottles away. Two machines are above break-even at this output, but they earn less than one full machine.',
    choices: [
      ['Buy the second machine, as 1,70,000 is above its break-even output', 'Compared with nil and not with today’s profit.', `At 1,70,000 bottles, two machines earn ${rs(50_000)}. One full machine earns ${rs(FULL_ONE)}.`, 'key'],
      'Stay with one machine and sell 1,40,000 bottles',
      ['Buy the second machine, as orders must never be refused', 'Followed a rule and not the figures.', 'By profit alone, serving all orders costs money here.'],
      ['Stop making juice, as neither choice covers the fixed cost', 'Took the second fixed cost for the first one.', `One full machine covers its ${rs(f1)} and leaves ${rs(FULL_ONE)}.`],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How much can we do?**',
      'A cinema has 200 seats and four shows a day. It can never seat more than 800 people a day, whatever the film. That is its capacity: the most it can do in a period.',
      '',
      '**How to state it**',
      '- By **output**, where there is one main product: tonnes of cement, cars a day.',
      '- By **input**, where the work varies: beds of a hospital, machine hours of a repair shop.',
      '',
      '**On paper and in practice**',
      '- **Design capacity:** the largest output under ideal conditions, without any stop.',
      '- **Effective capacity:** what is left after the usual losses, such as set-ups, breaks, cleaning and maintenance. A wide mix of products, poor materials and untrained staff lower it further.',
      '- **Actual output:** what was really made.',
      '- **Licensed capacity:** what an authority permits. **Installed capacity:** what the plant put up can do, as its makers rate it.',
      '',
      '**Two measures**',
      '- **Utilisation** = actual output ÷ design capacity.',
      '- **Efficiency** = actual output ÷ effective capacity.',
      'A works may be efficient and still use little of its design. Then the usual losses are the thing to attack, for example with shorter set-ups.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'A juice maker plans its line',
    steps: [
      { title: 'One machine, one day', md: `A filling machine does ${DAY.rate} bottles an hour. In ${DAY.hours} hours that makes a design capacity of **${n(DESIGN)}**. Cleaning, set-ups and maintenance take ${DAY.lost} hours, so effective capacity is ${DAY.rate} × 12 = **${n(EFFECTIVE)}**.` },
      { title: 'How well was it used?', md: `Yesterday, ${n(DAY.output)} bottles were filled. Utilisation: ${n(DAY.output)} ÷ ${n(DESIGN)} = **67.5%**. Efficiency: ${n(DAY.output)} ÷ ${n(EFFECTIVE)} = **90%**.` },
      { title: 'The whole line', md: `Washing: 2 machines × 400 = ${LINE.each[0]}. Filling: 1 × 500 = ${LINE.each[1]}. Labelling: 3 × 250 = ${LINE.each[2]}. The line does **${LINE.capacity} an hour**, the pace of its **bottleneck**. The slowest single machine stands in labelling, but there are three of them.` },
      { title: 'Widening the bottleneck', md: `With a second filling machine, filling does 1,000. The line now does **${WIDER.capacity}**, as labelling has become the bottleneck. Half of the new machine’s capacity helps, the rest waits.` },
      { title: 'How many filling machines next year?', md: `Demand is 21,00,000 bottles: 4,200 hours at 500 an hour. They come in 300 batches with a set-up of 2 hours each: 600 hours. Together **${n(NEED.hours)} hours**.` },
      { title: 'Hours that may be planned', md: `A machine can run 4,000 hours a year. The firm keeps a **capacity cushion** of 25% for surprises, so it plans ${n(NEED.perMachine)} hours. ${n(NEED.hours)} ÷ ${n(NEED.perMachine)} = 1.6, rounded **up** to **${NEED.machines} machines**. It has one, so the **capacity gap** is one machine.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: does the second machine pay?',
    md: [
      `A bottle leaves a contribution of ${rs(PLAN.contribution)}. Fixed cost climbs in steps, as the table shows. Demand is expected at ${n(PLAN.demand)} bottles a month.`,
      '',
      '**1. Break-even output of each step.**',
      `- One machine: ${rs(f1)} ÷ ${rs(PLAN.contribution)} = ${n(EVEN[0] as number)} bottles. It can make them.`,
      `- Two machines: ${rs(f2)} ÷ ${rs(PLAN.contribution)} = ${n(EVEN[1] as number)} bottles. From ${n(u1 + 1)} to just below ${n(EVEN[1] as number)}, the firm makes a loss again.`,
      '',
      `**2. When are two machines better than one?** One full machine earns ${n(u1)} × ${rs(PLAN.contribution)} − ${rs(f1)} = ${rs(FULL_ONE)}. Two machines earn as much at (${rs(f2)} + ${rs(FULL_ONE)}) ÷ ${rs(PLAN.contribution)} = **${n(PAYS_FROM)} bottles**. Below that, it pays more to refuse some orders.`,
      '',
      `**3. The decision.** Without the step, ${n(u1)} bottles are sold. That is the **base case**. The step adds ${n(PLAN.demand - u1)} bottles, or ${rs((PLAN.demand - u1) * PLAN.contribution)}, and costs ${rs(f2 - f1)} more. The gain is **${rs(GAIN)} a month**.`,
      '',
      'Over several years, the extra cash flows are discounted and set against the price of the machine.',
    ].join('\n'),
    table: { head: ['Machines', 'Largest output a month', 'Fixed cost a month'], rows: [['1', n(u1), rs(f1)], ['2', n(u2), rs(f2)]] },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Demand rises in a straight line from 10 to 22 thousand units over six years. The capacity of a lead strategy climbs in steps of 4 thousand and stays on or above demand. The capacity of a lag strategy climbs in the same steps two years later and stays on or below demand.',
  },
  {
    type: 'why',
    md: [
      '**Why not simply run everything at 100%?**',
      'Think of a ticket window that needs one minute for each person, with sixty people an hour. If they came one a minute, all would be well. But they come in twos and fives. Whenever nobody comes, a minute is lost for good, and whenever five come, a queue forms. With no spare minute, the queue never quite goes away. A little free capacity is the price of short waiting times. How much of it pays depends on what is dearer: an idle hour or a lost customer.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When to add capacity**',
      '- **Lead:** before demand comes. No customer is lost, and rivals may be kept away, but capacity is idle and forecasts can fail. It is also called an expansionist strategy.',
      '- **Lag:** after demand has outgrown it. Machines are full and risk is low, but orders are lost meanwhile. This is the way of those who wait and see.',
      '- **Match:** small steps along with demand.',
      'With seasons, a firm can also hold capacity **level** and let stock take up the swings, if its goods keep.',
      '',
      '**How large?** Up to a point, a larger works makes a unit cheaper: fixed cost is spread, materials are bought in bulk. These are **economies of scale**. Beyond the **best operating level**, control gets hard and a unit costs more again: **diseconomies of scale**. Then two works, or one focused on few products, may be better.',
      '',
      '**Short or long term?** Overtime, temporary staff, renting and subcontracting help within weeks and can be stopped again. New works, new processes and closures take years and bind for years. A short peak calls for the first kind, lasting growth for the second.',
      '',
      '**Steps of the decision:** estimate the capacity needed, find the gap, list the ways to close it, and compare each of them with the base case, in money and in other respects such as quality, staff and rivals.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Design capacity and effective capacity', 'Design: largest output under ideal conditions. Effective: what is left after set-ups, breaks, cleaning and maintenance.', '8,000 bottles in 16 hours, or 6,000 in the 12 hours that remain.', 'Promising customers the design capacity.'),
  card('c1', 'Input or output measure of capacity?', 'Output where there is one main product. Input where the work varies from job to job.', 'Tonnes of cement; beds of a hospital.', 'Counting “jobs” in a repair shop, where no two are alike.'),
  card('c1', 'Installed, licensed and rated capacity', 'Installed or rated: what the plant put up can do by its makers’ figures. Licensed: what an authority permits.', 'A plant for 900 tonnes with a permit for 600.', 'Planning above the permit.'),
  card('c1', 'What lowers effective capacity?', 'A wide mix of products, long set-ups, poor materials, breakdowns, and staff without training or drive.', 'Forty shades of paint in one mixer.', 'Blaming the machines for all of it.'),
  card('c2', 'Utilisation', 'Actual output ÷ design capacity.', '5,400 ÷ 8,000 = 67.5%.', 'Dividing by effective capacity.'),
  card('c2', 'Efficiency', 'Actual output ÷ effective capacity.', '5,400 ÷ 6,000 = 90%.', 'Being content with 90% when half of the design is lost to set-ups.'),
  card('c3', 'Bottleneck', 'The stage with the smallest capacity, counting all its machines. It sets the pace of the line.', '2 × 400, 1 × 500, 3 × 250: the bottleneck does 500.', 'Taking the slowest single machine.'),
  card('c3', 'System efficiency', 'Actual output ÷ capacity of the whole line, which is that of the bottleneck.', '450 made, 500 possible: 90%.', 'Dividing by the average of the stages.'),
  card('c3', 'What happens when the bottleneck is widened?', 'The line speeds up, but only to the pace of the next slowest stage.', 'Filling goes from 500 to 1,000, and the line to 750.', 'Counting on the whole new capacity.'),
  card('c3', 'Capacity along a line with scrap', 'Start from the good units wanted and go back: divide by the good share of each stage.', '1,620 good units, 20% and then 10% spoilt before: 1,620 ÷ 0.8 ÷ 0.9 = 2,250.', 'Adding the rates of scrap to the good units.'),
  card('c4', 'Number of machines: the formula', '(Demand × time a unit + batches × set-up time) ÷ (hours of a machine × (1 − cushion)), rounded up.', '4,800 ÷ (4,000 × 75%) = 1.6: two machines.', 'Leaving out the set-ups.'),
  card('c4', 'Capacity gap', 'Capacity needed less capacity there. It may also be negative: too much capacity.', 'Two machines needed, one there: a gap of one.', 'Closing a short gap with a long-lived machine.'),
  card('c5', 'Capacity cushion', '100% − average utilisation. The part kept free for surprises.', 'Average utilisation 76%: cushion 24%.', 'Dividing the free capacity by demand.'),
  card('c5', 'Large or small cushion?', 'Large where demand jumps about and waiting is costly. Small where machines are dear and demand is steady.', 'A fire brigade; a shipyard.', 'Using one figure for every firm.'),
  card('c5', 'Lead, lag and match', 'Lead adds capacity before demand, lag after it, match in small steps with it.', 'Masts for the traffic of three years ahead: lead.', 'Calling every purchase of a machine a lead.'),
  card('c6', 'Economies and diseconomies of scale', 'A unit gets cheaper as the works grows, up to the best operating level. Beyond it, a unit costs more again.', '₹ 87, ₹ 84, ₹ 75, ₹ 78: the third size is best.', 'Taking the largest works for the cheapest.'),
  card('c6', 'Short-term and long-term ways to more capacity', 'Short: overtime, temporary staff, renting, subcontracting, stock. Long: new works, new processes, purchase of a firm.', 'Ten days before Christmas: overtime.', 'Building for a peak of ten days.'),
  card('c7', 'Break-even with steps in fixed cost', 'Work out fixed cost ÷ contribution for each step, and check that the output lies within the range of that step.', '₹ 20,800 ÷ ₹ 40 = 520, but one machine stops at 500: no break-even.', 'Skipping the check of the range.'),
  card('c7', 'Base case of an expansion', 'The firm as it would go on without the step. Only the difference counts: extra units and extra costs.', '40,000 units are sold anyway, so 5,000 count.', 'Crediting the new plant with all sales.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A works has a design capacity of 500 units a day, an effective capacity of 400 and an output of 360. A new method of changing tools lifts effective capacity to 450, and output rises to 390. How do the two measures change?',
    conventions: ['Percentages are rounded to whole numbers.'],
    hints: ['Work out both measures before and after.'],
    working: 'Utilisation: 360 ÷ 500 = 72%, then 390 ÷ 500 = 78%. Efficiency: 360 ÷ 400 = 90%, then 390 ÷ 450 = 87%.',
    explanation: 'Utilisation rises from 72% to 78%, and efficiency falls from 90% to 87%. The works turns out more, although efficiency has dropped, because the yardstick has moved.',
    choices: [
      'Utilisation rises and efficiency falls',
      ['Both rise, as more is made', 'Overlooked that effective capacity has changed as well.', 'Efficiency is now measured against 450, and 390 ÷ 450 is only 87%.', 'key'],
      ['Both fall, as capacity has grown', 'Took design capacity to have changed.', 'It stays at 500, and more is made of it.'],
      ['Utilisation falls and efficiency rises', 'Exchanged the two measures.', 'Utilisation is output ÷ design capacity. It rises to 78%.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A machine shop needs 5,600 hours a year, 1,400 of them for set-ups. A machine offers 2,000 hours, of which 80% may be planned. How many machines are saved if set-ups are cut to half?',
    conventions: ['A shop has whole machines only.'],
    hints: ['Work out the machines before and after, and round each time.'],
    working: 'Before: 5,600 ÷ 1,600 = 3.5, so 4. After: 4,200 + 700 = 4,900, and 4,900 ÷ 1,600 = 3.06, so still 4.',
    explanation: 'None. 4,900 hours need 3.06 machines, so four are still needed. A little overtime, 100 hours a year, would bring the shop down to three.',
    choices: [
      ['One machine', 'Rounded 3.06 down.', 'Three machines offer 4,800 planned hours, and 4,900 are needed.', 'key'],
      ['Two machines, as half of four', 'Halved the machines.', 'Only the set-ups are halved, and they are a quarter of the work.'],
      'None, unless 100 hours are found elsewhere',
      ['0.44 of a machine, which can be sold', 'Did not round.', 'A shop has whole machines only.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Two firms make the same goods. Firm A builds ahead of demand. Firm B builds only when its works is full and orders are lost. Demand suddenly falls by a third for some years. Which firm is hit harder?',
    hints: ['Who has more idle machines to pay for?'],
    working: 'A holds spare capacity on purpose. B holds none.',
    explanation: 'Firm A. It has the fixed cost of capacity that was built for growth. This is the risk of leading demand.',
    choices: [
      ['Firm B, as it has already lost orders', 'Looked at growth, not at the fall.', 'In a fall, B has less idle capacity to pay for.', 'key'],
      'Firm A, as it pays for more idle capacity',
      ['Both alike, as demand falls for both by a third', 'Left out fixed cost.', 'The fall is the same, but A has more fixed cost for the same sales.'],
      ['Neither, as capacity does not depend on demand', 'Took capacity for free.', 'Idle machines go on costing rent, interest and care.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm needs 20% more capacity, but only from October to December of each year. Its goods can be stored for eight months. What is worth comparing first?',
    hints: ['Can the quiet months help the busy ones?'],
    working: 'Goods that keep can be made earlier. The alternative is more hands in the peak.',
    explanation: 'Making for stock in the quiet months against overtime or temporary staff in the peak. The first costs storage and interest, the second a premium on wages.',
    choices: [
      ['A larger works against a second works', 'Answered a peak of three months with buildings.', 'Both would stand idle for nine months a year.', 'key'],
      ['Turning orders away against higher prices all year', 'Gave up before looking for capacity.', 'Goods that keep can be made earlier.'],
      ['A new process against the purchase of a rival', 'Chose steps that take years and bind for years.', 'The gap comes back each year for three months only.'],
      'Stock built in quiet months against overtime in the peak',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Fixed cost is ₹ 90,000 a month for one machine and ₹ 1,50,000 for two. A machine can make 1,000 units a month, and a unit gives a contribution of ₹ 100. Over which outputs does the firm make a loss?',
    conventions: ['The second machine is used only when more than 1,000 units are made.'],
    hints: ['Look at one machine first, and then at two.'],
    working: 'One machine: ₹ 90,000 ÷ ₹ 100 = 900. Two machines: ₹ 1,50,000 ÷ ₹ 100 = 1,500.',
    explanation: 'Below 900 units, and again from 1,001 to 1,499. Each step of fixed cost brings a new stretch of loss.',
    choices: [
      ['Below 900 units only', 'Stopped at the first break-even output.', 'With the second machine, fixed cost jumps to ₹ 1,50,000, and 1,001 units bring only ₹ 1,00,100.', 'key'],
      'Below 900 units, and from 1,001 to 1,499',
      ['Below 1,500 units throughout', 'Overlooked the profit of one machine.', 'From 901 to 1,000 units, one machine earns more than ₹ 90,000.'],
      ['Below 900 units, and from 1,001 to 1,599', 'Compared two machines with one full machine.', 'At 1,600 units, two machines earn as much as one full one. But the loss ends at 1,500.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from one machine to a new works'),
  cardsLevel(T, 2, 'Cards: capacity, bottlenecks and growth'),
  questionLevel(T, 3, 'recognition', 'Kinds, measures and ways', 10, 0.8, {
    templateIds: ['T03.which-capacity', 'T03.input-or-output-measure', 'T03.ways-to-change-capacity', 'T03.utilisation', 'T03.efficiency'],
  }),
  questionLevel(T, 4, 'practice', 'Lines, cushions and scale', 10, 0.7, {
    templateIds: ['T03.capacity-of-a-line', 'T03.capacity-cushion', 'T03.best-operating-level', 'T03.name-the-strategy'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 5, 'guided', 'Two steps at a time', 8, 0.7, {
    templateIds: ['T03.effective-capacity-of-a-week', 'T03.output-from-two-rates', 'T03.output-at-system-efficiency', 'T03.machines-for-a-product'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Use of capacity and its timing', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 7, 'complex', 'Scrap, set-ups and steps in cost', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Capacity', definition: 'The most a works, a machine or a service can do in a period.' },
  { term: 'Design capacity', definition: 'The largest output under ideal conditions, without any stop.' },
  { term: 'Effective capacity', definition: 'The output that can be reached once the usual losses of time are allowed for.' },
  { term: 'Utilisation', definition: 'Actual output as a share of design capacity.' },
  { term: 'Efficiency', definition: 'Actual output as a share of effective capacity.' },
  { term: 'Bottleneck', definition: 'The stage of a line with the smallest capacity, which sets the pace of the whole line.' },
  { term: 'System efficiency', definition: 'Actual output as a share of what the whole line can do.' },
  { term: 'Capacity cushion', definition: 'The part of the capacity that stays free on average: 100% less average utilisation.' },
  { term: 'Capacity gap', definition: 'The difference between the capacity needed and the capacity that is there.' },
  { term: 'Lead strategy', definition: 'Adding capacity before demand has reached it.' },
  { term: 'Lag strategy', definition: 'Adding capacity only after demand has gone beyond it.' },
  { term: 'Economies of scale', definition: 'The fall in the cost of a unit as a works and its output grow.' },
  { term: 'Best operating level', definition: 'The output at which a unit costs least.' },
  { term: 'Base case', definition: 'The firm as it would go on without the step under study.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Capacity planning',
    summary:
      'What a works can do on paper and in practice, utilisation and efficiency, the bottleneck of a line, the number of machines with set-ups and a cushion, lead and lag strategies, economies of scale, and expansion judged against the base case.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
