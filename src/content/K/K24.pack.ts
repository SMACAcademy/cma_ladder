/**
 * K24 Throughput accounting: the topic pack. Three core measures, five steps at the bottleneck, the return on its minutes, ratios of a
 * product and of the factory, the efficiency of a week, a bottleneck that moves when it is widened, and labour that can be avoided.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K24';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three core measures', oneLiner: 'Throughput is sales less material. All other cost of the month is operating expense.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Five steps at the bottleneck', oneLiner: 'Identify, exploit, subordinate, elevate, and begin again.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'What a minute there earns', oneLiner: 'Rank by throughput for a minute at the bottleneck, up to the demand.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'The ratio, and what it says', oneLiner: 'Return for an hour ÷ cost of an hour, for a product or for the whole factory.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Judging a week', oneLiner: 'Standard minutes made × cost of a minute, against the actual cost.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Widen it, and look again', oneLiner: 'Count the gain only up to the next limit, and test offers together.', links: ['c2', 'c3'] },
  { id: 'c7', title: 'Labour by the piece, and stock', oneLiner: 'Pay that ends with the piece comes off first. A full store earns nothing.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Nalini Lamps in a week: welding is open for 2,400 minutes, and the factory costs ₹ 36,000. */
export const OPEN = 2400;
export const COST = 36_000;
export const LAMPS = [
  { name: 'Desk lamp', price: 420, material: 240, minutes: 4, most: 300, made: 300 },
  { name: 'Floor lamp', price: 900, material: 600, minutes: 10, most: 90, made: 90 },
  { name: 'Wall lamp', price: 260, material: 200, minutes: 5, most: 100, made: 60 },
] as const;
export const RATIOS = LAMPS.map((l) => (l.price - l.material) / l.minutes / (COST / OPEN));
export const THROUGHPUT = LAMPS.reduce((t, l) => t + l.made * (l.price - l.material), 0);
/** Minutes that the whole demand needs at each station, as a percentage of the minutes open. */
export const LOAD = [['Cutting', 75], ['Welding', 108], ['Painting', 92], ['Packing', 60]] as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The owner of Nalini Lamps sees that the wall lamp has a ratio of 0.8 and wants to stop it. No other lamp could fill its minutes. What would happen to the weekly profit?',
    hints: ['Which cost would end with the 60 wall lamps?'],
    working: 'Lost: 60 × (260 − 200) = ₹ 3,600 of throughput. The factory cost of ₹ 36,000 stays.',
    explanation: 'It would fall by ₹ 3,600. A ratio below one means that a week of wall lamps alone could not pay the factory. It does not mean that each lamp makes a loss.',
    choices: [
      ['It would rise, as the wall lamp does not cover its minutes', 'Took the factory cost as saved.', '300 minutes × ₹ 15 are paid whether lamps are welded or not.', 'key'],
      ['It would stay the same', 'Overlooked the throughput.', 'Each wall lamp brings ₹ 60 more than its material.'],
      'It would fall by ₹ 3,600',
      ['It would fall by ₹ 15,600', 'Took the whole price as lost.', 'The material of ₹ 200 a lamp would no longer be bought.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Nalini Lamps could get 600 more minutes of welding a week for ₹ 2,000. All other stations have time for the whole demand. What would the weekly profit gain?',
    hints: ['Which lamps are still wanted and not made? How many?'],
    working: 'Desk and floor lamps are made up to the demand. 100 − 60 = 40 wall lamps are missing, which take 200 minutes. 40 × ₹ 60 − ₹ 2,000 = ₹ 400.',
    explanation: '₹ 400. Only 200 of the 600 minutes can be used. Then all that customers want is made, and the market is the new limit.',
    choices: [
      ['₹ 25,000', 'Valued all minutes at the desk lamp.', 'No more desk lamps can be sold.', 'key'],
      ['₹ 5,200', 'Filled all 600 minutes with wall lamps.', 'Only 40 more are wanted.'],
      ['A loss of ₹ 8,600', 'Charged ₹ 15 for each of the 600 minutes as well.', 'The cost of the factory does not rise with the minutes used.'],
      '₹ 400',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

/** Minutes needed in percent of the minutes open: 1 px for each percent. The figure stands above its bar and the name below. */
const barSvg =
  '<svg viewBox="0 0 360 176" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M20 140H340" stroke-width="1"/>' +
  LOAD.map(([, v], i) => `<rect x="${36 + i * 80}" y="${140 - v}" width="48" height="${v}" stroke-width="${v > 100 ? 2.5 : 1.5}"${v > 100 ? ' fill="currentColor" fill-opacity="0.25"' : ''}/>`).join('') +
  '</g><g font-family="sans-serif" font-size="12" fill="currentColor" text-anchor="middle">' +
  LOAD.map(([name, v], i) => `<text x="${60 + i * 80}" y="${132 - v}">${v}%</text><text x="${60 + i * 80}" y="160">${name}</text>`).join('') +
  '</g></svg>';

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A short way to look at a factory**',
      'You know how to rank products by contribution for a scarce hour (Limiting factors and the best product mix). Throughput accounting takes this further: it looks at the **whole chain** of a factory, and it treats nearly all cost as fixed in the short run. It rests on the **theory of constraints**: a chain can do no more than its weakest place, the **bottleneck**.',
      '',
      'Three core measures are enough:',
      '- **Throughput (T)** = sales − totally variable cost: material, and also freight, commission and pay by the piece.',
      '- **Investment (I)** = money tied up in stock, machines and buildings.',
      '- **Operating expense (OE)** = all money spent to turn stock into throughput: monthly pay, rent, power.',
      '',
      'From these come **net profit** = T − OE, **return on investment** = (T − OE) ÷ I, **productivity** = T ÷ OE and **investment turns** = T ÷ I. The aim is more throughput with less of the two others. Cost can be cut only down to nothing, but throughput has no such end.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: barSvg,
    alt: 'Four bars: the minutes that the whole demand needs, as a percentage of the minutes open. Cutting 75%, welding 108%, painting 92%, packing 60%. Only welding is above 100%, so it is the bottleneck.',
  },
  {
    type: 'example',
    title: 'Worked example: a week at Nalini Lamps',
    md: [
      'The bars show the minutes that the whole demand needs, in percent of the minutes open. Only **welding** is above 100%. It is open for 2,400 minutes a week. The factory costs ₹ 36,000 a week beside the material, or **₹ 15 for a minute of welding**.',
      '',
      'Rank by the return for a minute. 300 desk lamps take 1,200 minutes, 90 floor lamps 900, and the last 300 minutes make 60 of the 100 wall lamps that are wanted.',
      '',
      'Throughput: 300 × ₹ 180 + 90 × ₹ 300 + 60 × ₹ 60 = ₹ 84,600. Profit: ₹ 84,600 − ₹ 36,000 = **₹ 48,600**. The ratio of the whole factory is 84,600 ÷ 36,000 = **2.35**.',
    ].join('\n'),
    table: {
      caption: 'Return for a minute of welding (₹), and the ratio',
      head: ['Lamp', 'Price − material', 'Minutes', 'For a minute', 'Ratio'],
      rows: LAMPS.map((l, i) => [l.name, `${l.price} − ${l.material} = ${l.price - l.material}`, String(l.minutes), String((l.price - l.material) / l.minutes), String(Math.round((RATIOS[i] as number) * 100) / 100)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The five steps at the bottleneck',
    steps: [
      { title: 'Identify', md: 'Compare hours needed with hours open at every place. Work also piles up in front of the bottleneck.' },
      { title: 'Exploit', md: 'Win its minutes without spending much: no stop at lunch, repairs at night, only sound parts, best products first.' },
      { title: 'Subordinate', md: 'All other places work at its pace. A small stock before it keeps it going. Free time elsewhere is no loss.' },
      { title: 'Elevate', md: 'If time is still missing, buy some: a shift, a machine, an outside shop. Compare the cost with the throughput that it adds.' },
      { title: 'Begin again', md: 'Another place, or the market, is now the limit. Review old rules too. Count the gain of step four only up to this new limit.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Reading the ratio**',
      '**Throughput accounting ratio** = return for a factory hour ÷ cost of a factory hour. For the whole factory, a ratio below one means a loss. For a single product it means only that a week filled with this product would end in a loss. Such a product still helps as long as no better one wants its minutes.',
      '',
      '**Judging a week.** Throughput cost = standard minutes of the output × cost of a minute. **Throughput efficiency** = throughput cost ÷ actual factory cost. If welding made 2,160 standard minutes and the week cost ₹ 36,000, it is 2,160 × 15 ÷ 36,000 = 90%.',
      '',
      '**What is a lost minute worth?** Not ₹ 15, which is paid in any case, but what the next lamp would bring: ₹ 12 for a wall lamp here. If more desk lamps could be sold, it would be ₹ 45.',
      '',
      '**A bottleneck can wander** when the mix of orders changes from week to week. Then compare the hours of every place each week, and prefer capacity that can move, such as people who know two jobs.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does throughput sometimes rank products wrongly?**',
      'Because it calls labour fixed. That is right for monthly staff who stay. But if painters are paid for each piece, their pay ends with the piece, and it must come off the price like material. Then throughput and contribution agree. In the long run posts and leases can be changed too, so a plan for years has to look at all cost.',
      '',
      '**Why value stock at material only?**',
      'In **throughput costing** (also called super-variable costing) all other cost of the month is charged at once. So nobody can raise the profit by filling the store. Absorption costing would move a part of the month’s cost into the stock. Published accounts must do this. For the firm’s own reports, throughput costing gives the better signal.',
      '',
      '**What are its limits?** An accepted order has to be made, even if it ranks last. Much depends on the people who plan the bottleneck. And the ranking says nothing about customers who buy several products together.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Throughput', 'Sales − totally variable cost (material, freight, commission, pay by the piece).', '₹ 420 − ₹ 240 = ₹ 180 a lamp.', 'Taking off monthly wages.'),
  card('c1', 'Return on investment from the core measures', '(T − OE) ÷ I.', '(50 − 38) ÷ 80 = 15%.', 'Adding operating expense to investment.'),
  card('c1', 'Productivity and investment turns', 'T ÷ OE, and T ÷ I.', '₹ 6,00,000 ÷ ₹ 4,00,000 = 1.5.', 'Mixing the two up.'),
  card('c2', 'Five focusing steps', 'Identify, exploit, subordinate, elevate, begin again.', 'No lunch stop first, a second machine later.', 'Buying capacity as the first step.'),
  card('c2', 'Output of a chain', 'The lowest capacity of all its stations, or the demand if that is lower.', '700, 480, 620, 800: 480.', 'Taking the average of the stations.'),
  card('c2', 'Buffer before the bottleneck', 'A small stock, so that it never waits. Its pace decides when material is given out.', 'Parts for four hours, not for three weeks.', 'Letting the stations before it run at full speed.'),
  card('c3', 'Ranking at the bottleneck', 'Throughput of a unit ÷ its minutes there. Fill the minutes in this order, up to the demand.', '₹ 180 ÷ 4 = ₹ 45 comes before ₹ 300 ÷ 10 = ₹ 30.', 'Ranking by throughput for each unit.'),
  card('c4', 'Throughput accounting ratio', '(Throughput ÷ hours at the bottleneck) ÷ (factory cost ÷ hours open).', '45 ÷ 15 = 3.', 'Leaving out the time that a unit takes.'),
  card('c4', 'A product with a ratio below one', 'Keep it if nothing better wants its minutes. The factory cost is due in any case.', '0.8, and still ₹ 60 a lamp.', 'Dropping it because it “makes a loss”.'),
  card('c4', 'Ratio of the whole factory', 'Total throughput ÷ total factory cost. Below one the week ends with a loss.', '84,600 ÷ 36,000 = 2.35.', 'Averaging the ratios of the products.'),
  card('c5', 'Throughput efficiency', 'Standard minutes made × cost of a minute ÷ actual factory cost.', '2,160 × ₹ 15 ÷ ₹ 36,000 = 90%.', 'Comparing minutes only, when the cost has moved too.'),
  card('c5', 'Worth of a minute at the bottleneck', 'What the next unit would bring for it, less nothing for the factory.', '₹ 60 ÷ 5 = ₹ 12.', 'Using the cost of a factory minute.'),
  card('c6', 'Gain from a wider bottleneck', 'Units up to the next limit × throughput − cost of the offer.', 'From 480 to 620, not to 700.', 'Counting all bought capacity.'),
  card('c6', 'Most to pay an outside shop', 'Minutes won × throughput for a minute of the next best use − transport.', '8 × ₹ 32 − ₹ 40 = ₹ 216.', 'Taking the throughput of the product that is made in any case.'),
  card('c7', 'Labour paid by the piece', 'It ends with the piece, so it is taken off the price like material.', 'Embroidery at home, ₹ 390 a shawl.', 'Calling all labour operating expense.'),
  card('c7', 'Stock in throughput costing', 'At material cost only. All other cost is charged in the month.', '200 fans × ₹ 90.', 'Reporting it in the published accounts.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm sold goods for ₹ 9,00,000 in a month. Material cost ₹ 3,60,000 and freight to customers ₹ 40,000. Monthly pay came to ₹ 2,50,000 and rent to ₹ 1,00,000. What was the throughput?',
    hints: ['Which of these costs would fall if one unit fewer were sold?'],
    working: '9,00,000 − 3,60,000 − 40,000 = ₹ 5,00,000.',
    explanation: '₹ 5,00,000. Material and freight are totally variable. Pay and rent are operating expense, so the net profit is ₹ 1,50,000.',
    choices: [
      ['₹ 5,40,000', 'Left out the freight.', 'It is paid only for goods that are sold.', 'key'],
      ['₹ 2,50,000', 'Took off the pay as well.', 'Monthly pay is operating expense.'],
      '₹ 5,00,000',
      ['₹ 1,50,000', 'Gave the net profit.', 'It is throughput less operating expense.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Goods pass three stations that can do 60, 45 and 80 pieces an hour. The second one is widened to 75 pieces. Customers would take 100 an hour. How many can leave the factory in an hour now?',
    hints: ['Which station is the slowest after the change?'],
    working: '60, 75 and 80: the lowest is 60.',
    explanation: '60 pieces. The output rises by 15 and not by 30, since the first station is the bottleneck now.',
    choices: [
      ['75', 'Followed the station that was widened.', 'The first station can do only 60.', 'key'],
      '60',
      ['80', 'Took the fastest station.', 'A chain moves at the pace of its slowest place.'],
      ['45', 'Kept the old limit.', 'The second station can do 75 now.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The bottleneck of a factory was open for 2,000 minutes, and the week was planned to cost ₹ 40,000. The output was worth 1,800 standard minutes. The week really cost ₹ 45,000. Which statement is right?',
    hints: ['Value the output at the planned cost of a minute. Then compare with the actual cost.'],
    working: 'Cost of a minute ₹ 20. Throughput cost 1,800 × ₹ 20 = ₹ 36,000. 36,000 ÷ 45,000 = 80%.',
    explanation: 'The efficiency is 80%. It has two causes: a tenth of the minutes brought no output, and the factory cost ₹ 5,000 more than planned.',
    choices: [
      ['The efficiency is 90%, as 200 minutes were lost', 'Looked at the minutes only.', 'The factory also cost more than planned.', 'key'],
      ['The efficiency is 89%, as the week cost ₹ 5,000 too much', 'Looked at the cost only.', '200 minutes also brought no output.'],
      ['The efficiency is 125%, so the week was good', 'Turned the ratio round.', 'The throughput cost stands above, and the actual cost below.'],
      'The efficiency is 80%, from lost minutes and higher cost',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A kiln has 400 hours a month. A vase brings a throughput of ₹ 500 for 2 hours, and a bowl ₹ 180 for 1 hour. Painters are paid only by the piece: ₹ 300 a vase and ₹ 40 a bowl. At most 100 vases and 300 bowls can be sold. The firm makes vases first, by throughput for an hour. What would the profit do if it made bowls first?',
    conventions: ['All other cost stays the same.'],
    hints: ['Take the painters off before you rank.', 'Work out both plans in full, with all 400 hours.'],
    working: 'Vases first: 100 × ₹ 200 + 200 × ₹ 140 = ₹ 48,000. Bowls first: 300 × ₹ 140 + 50 × ₹ 200 = ₹ 52,000. Difference ₹ 4,000.',
    explanation: 'It would rise by ₹ 4,000. After the painters, an hour of vases leaves ₹ 100 and an hour of bowls ₹ 140. The pay for each piece ends with the piece, so it belongs to the material.',
    choices: [
      ['It would fall by ₹ 7,000', 'Compared the throughput of the two plans.', 'The painters cost ₹ 11,000 less with bowls first.', 'key'],
      ['It would rise by ₹ 11,000', 'Compared only the pay of the painters.', 'The throughput falls by ₹ 7,000.'],
      'It would rise by ₹ 4,000',
      ['It would stay the same, as all hours are used', 'Looked at the hours only.', 'An hour of one product leaves more than an hour of the other.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two products have ratios of 1.5 and 0.9 at the bottleneck, and both are made. Then the rent of the factory rises, and the cost of a factory hour with it, by 20%. Nothing else changes. What should happen to the plan?',
    hints: ['Work out the new ratios. Has the order changed?'],
    working: '1.5 ÷ 1.2 = 1.25. 0.9 ÷ 1.2 = 0.75. The return for an hour is as before.',
    explanation: 'Nothing. The ratios fall to 1.25 and 0.75, but the ranking and the throughput stay. The higher rent has to be paid with any plan. It is a reason to look at prices or at the rent, not at the mix.',
    choices: [
      ['Drop the second product, as its ratio falls to 0.75', 'Took a ratio below one for a loss.', 'Its throughput still helps to pay the rent.', 'key'],
      'It should stay the same',
      ['Make more of the second product, to raise its ratio again', 'Thought that the ratio depends on the number made.', 'It depends on price, material, minutes and factory cost.'],
      ['Make less of both, to save factory cost', 'Took the rent for a cost of each unit.', 'It does not fall when less is made.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the chain, its weakest place and the ratio'),
  cardsLevel(T, 2, 'Cards: measures, steps and ratios'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['K24.where-does-it-belong', 'K24.which-of-the-five-steps', 'K24.match-the-term'],
    handwrittenIds: hwIds(T, 1, 2),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K24.return-on-investment-from-core-measures', 'K24.throughput-needed-for-a-productivity', 'K24.units-the-chain-can-make', 'K24.ratio-of-a-product'],
  }),
  questionLevel(T, 5, 'guided', 'Mix, price and the week', 8, 0.7, {
    templateIds: ['K24.throughput-of-the-best-mix', 'K24.price-for-a-ratio', 'K24.efficiency-of-the-week', 'K24.profit-with-stock-at-material-cost'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What is a minute worth?', 10, 0.7, {
    templateIds: ['K24.what-a-stop-of-the-bottleneck-costs', 'K24.most-to-pay-for-outside-work', 'K24.tf-the-chain-and-its-bottleneck', 'K24.true-ratios-and-weeks', 'K24.true-limits-of-throughput'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 7, 'medium', 'Offers and advice', 10, 0.7, {
    templateIds: ['K24.throughput-of-the-best-mix', 'K24.most-to-pay-for-outside-work', 'K24.gain-when-the-bottleneck-moves', 'K24.ratio-of-the-factory', 'K24.advice-at-the-bottleneck'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Throughput', definition: 'Sales less totally variable cost, which is mostly material.' },
  { term: 'Totally variable cost', definition: 'Cost that arises only because a unit is made or sold, and ends without it.' },
  { term: 'Operating expense', definition: 'All money spent to turn stock into throughput, such as monthly pay, rent and power.' },
  { term: 'Investment (in throughput accounting)', definition: 'Money tied up in stock, machines and buildings.' },
  { term: 'Theory of constraints', definition: 'The idea that one limit holds back the whole system, and that work on this limit comes first.' },
  { term: 'Bottleneck', definition: 'The place whose capacity is lower than the demand on it and so sets the output.' },
  { term: 'Total factory cost', definition: 'All cost of the factory except material, taken as fixed in the short run.' },
  { term: 'Throughput accounting ratio', definition: 'Return for a factory hour divided by the cost of a factory hour.' },
  { term: 'Throughput cost', definition: 'Standard minutes of the output at the bottleneck, valued at the cost of a factory minute.' },
  { term: 'Throughput efficiency', definition: 'Throughput cost divided by actual factory cost.' },
  { term: 'Wandering bottleneck', definition: 'A bottleneck that changes its place as the mix of orders changes.' },
  { term: 'Manufacturing response time', definition: 'The time that the factory needs to turn an order into finished goods.' },
  { term: 'Throughput costing', definition: 'Costing in which stock is valued at material only. Also called super-variable costing.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Throughput accounting',
    summary:
      'Throughput, investment and operating expense, the five steps at a bottleneck, products ranked by what a minute there earns, ratios of a product and of the factory, the efficiency of a week, a bottleneck that moves when it is widened, and throughput against contribution where labour can be avoided.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
