/**
 * C42 Sales variances: value and margin: the topic pack. The price variance, volume by value and by margin,
 * the split into mix and quantity, a mix in units or in rupees, market size and share, and causes.
 */
import { salesVariances, type ProductSales } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C42';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two methods: value and margin', oneLiner: 'By value a unit counts at its price; by margin it counts at its profit.', links: ['c2', 'c3', 'c5'] },
  { id: 'c2', title: 'Sales price variance', oneLiner: 'Units sold × (actual price − budgeted price), the same under both methods.', links: ['c1', 'c8'] },
  { id: 'c3', title: 'Sales volume variance by value', oneLiner: '(Units sold − budgeted units) × budgeted price.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Mix and quantity', oneLiner: 'Volume is split into other proportions (mix) and more or fewer units in all (quantity).', links: ['c3', 'c6', 'c7'] },
  { id: 'c5', title: 'Margin volume variance', oneLiner: '(Units sold − budgeted units) × budgeted margin: profit, or contribution under marginal costing.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Margin mix and margin quantity', oneLiner: 'Did buyers move to products that earn more or less?', links: ['c4', 'c5'] },
  { id: 'c7', title: 'A mix in units or in rupees', oneLiner: 'The budgeted ratio may be taken in units or in rupees, and the two split volume differently.', links: ['c4', 'c6'] },
  { id: 'c8', title: 'Market size, market share and causes', oneLiner: 'Did the market change, or the firm’s part of it?', links: ['c2', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Konkan Pickles, one month: jars of mango and lime pickle. */
export const LINES: readonly [ProductSales, ProductSales] = [
  { budgeted: 600, price: 200, cost: 150, sold: 540, actualPrice: 210 },
  { budgeted: 400, price: 150, cost: 120, sold: 560, actualPrice: 145 },
];
export const V = salesVariances(LINES);
const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Konkan Pickles sold 60 jars of mango pickle fewer than budgeted. By value that is ₹ 12,000 adverse. By how much did it lower the profit?',
    hints: ['What did the firm save by not selling these jars?'],
    working: 'Budgeted margin: ₹ 200 − ₹ 150 = ₹ 50 a jar. 60 × ₹ 50 = ₹ 3,000.',
    explanation: '₹ 3,000. The other ₹ 9,000 is the cost of 60 jars, which the firm did not have to bear.',
    choices: [
      ['₹ 12,000', 'Took lost sales for lost profit.', 'A jar that is not sold also saves its cost.', 'key'],
      ['₹ 9,000', 'Took the cost of the jars.', 'That is what the firm saved.'],
      '₹ 3,000',
      ['₹ 3,600', 'Used the actual price of ₹ 210.', 'The change in price is shown by the price variance, on the jars that were sold.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose Konkan Pickles had sold 660 jars of mango and 440 jars of lime pickle, at other prices than budgeted. What would the mix and the quantity variance by margin have been?',
    hints: ['Compare 660 : 440 with 600 : 400.'],
    working: '660 : 440 is 3 : 2, the budgeted mix. The total is 100 jars more. 60 × ₹ 50 + 40 × ₹ 30 = ₹ 4,200.',
    explanation: 'Mix nil, quantity ₹ 4,200 favourable. Prices have no effect on either of them.',
    choices: [
      ['Mix ₹ 4,200 favourable, quantity nil', 'Took a larger total for another mix.', 'Both products grew by 10%, so the proportions are as budgeted.', 'key'],
      ['Both unknown, as the prices are not given', 'Looked for the actual prices.', 'Mix and quantity use budgeted margins only.'],
      ['Mix nil, quantity ₹ 18,000 favourable', 'Valued the jars at their prices.', 'That is the quantity variance by value.'],
      'Mix nil, quantity ₹ 4,200 favourable',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The selling side of the budget**',
      'Costs are one half of the story. Profit also moves because goods are sold at another price, in another number or in other proportions than planned. For sales, **more than budgeted is favourable** and less is adverse, the reverse of a cost.',
      '',
      'There are two ways to put a figure on it, so a question has to say which one is meant.',
      '- **By value.** Every unit counts at its **budgeted price**. The variances explain the change in turnover.',
      '- **By margin.** Every unit counts at its **budgeted margin**, the budgeted price less the standard cost. The variances explain the change in profit.',
      '',
      'The margin always uses **standard** cost. If the goods really cost more, that shows in the material, labour and overhead variances. It must not show twice.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two pickles, both methods',
    md: [
      `Konkan Pickles sells jars of mango and lime pickle. The budgeted margins are ₹ 50 and ₹ 30 a jar. In the month ${n(1100)} jars were sold in place of ${n(1000)}.`,
      '',
      'The one new figure is the **revised quantity**: the 1,100 jars that were sold, split in the budgeted mix of 600 : 400. That is 660 and 440.',
      '',
      `**Price variance** (both methods): 540 × ₹ 10 favourable and 560 × ₹ 5 adverse = **${way(V.price)}**.`,
    ].join('\n'),
    table: {
      caption: 'Budget and sales of the month',
      head: ['Product', 'Budgeted jars', 'Price (₹)', 'Standard cost (₹)', 'Jars sold', 'Actual price (₹)', 'Revised jars'],
      rows: [
        ['Mango', '600', '200', '150', '540', '210', '660'],
        ['Lime', '400', '150', '120', '560', '145', '440'],
        ['Total', '1,000', 'None', 'None', '1,100', 'None', '1,100'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Volume, mix and quantity by both methods',
      head: ['Variance', 'Units compared', 'By value: prices 200 and 150 (₹)', 'By margin: 50 and 30 (₹)'],
      rows: [
        ['Mix', 'Sold − revised: −120 and +120', way(V.value.mix), way(V.margin.mix)],
        ['Quantity', 'Revised − budgeted: +60 and +40', way(V.value.quantity), way(V.margin.quantity)],
        ['Volume', 'Sold − budgeted: −60 and +160', way(V.value.volume), way(V.margin.volume)],
        ['Price', 'Units sold × change in price', way(V.price), way(V.price)],
        ['Total', 'Volume and price', way(V.value.total), way(V.margin.total)],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The working, in order',
    steps: [
      { title: 'Rates', md: 'Write the rate of each product: its budgeted price, or its budgeted margin.' },
      { title: 'Price variance', md: 'Units **sold** × (actual price − budgeted price).' },
      { title: 'Volume variance', md: '(Units sold − budgeted units) × rate.' },
      { title: 'Revised quantity', md: 'Total units sold × budgeted share of the product.' },
      { title: 'Mix and quantity', md: 'Mix = (sold − revised) × rate. Quantity = (revised − budgeted) × rate.' },
      { title: 'Checks', md: `Mix + quantity = volume, and price + volume = total. By value, the total is actual sales less budgeted sales: ₹ 1,94,600 − ₹ 1,80,000 = ${way(V.value.total)}.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What the two methods tell**',
      `By value, the volume looks fine: ${way(V.value.volume)}. By margin, it is worth only ${way(V.margin.volume)}, because buyers moved from mango (₹ 50 a jar) to lime (₹ 30). A sales manager who is paid on turnover sees the first figure. The owner should look at the second.`,
      '',
      '**State your basis**',
      '- **Names.** The quantity variance is also called the sub-volume or yield variance of sales. Some books say “sales value variance” or “sales margin value variance” for the total. Write what you compare.',
      '- **Profit or contribution.** Under marginal costing, the margin is the **contribution**. The volume variance is then larger, and there is no fixed overhead volume variance to go with it.',
      `- **A mix in units or in rupees.** If the products cannot be added in units, or the records are in rupees, take the actual units at budgeted prices, ${r(V.value.standard)}, and split them in the budgeted ratio of rupees (2 : 1). Mango sales are then ₹ 20,000 short and lime sales ₹ 20,000 over. The margins are 25% and 20% of the price, so the margin mix variance is ₹ 1,000 adverse and the quantity variance ₹ 2,800 favourable. The volume variance is ${way(V.margin.volume)} as before. Only its split has changed.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Behind the quantity: the market or the firm?',
    steps: [
      { title: 'The data', md: 'The 1,000 jars of the budget were 5% of an expected market of 20,000 jars. The market turned out to be 25,000.' },
      { title: 'Market size variance', md: '(Actual market − expected market) × budgeted share × average budgeted margin. The average is ₹ 42,000 ÷ 1,000 = ₹ 42: 5,000 × 5% × ₹ 42 = ₹ 10,500 favourable.' },
      { title: 'Market share variance', md: 'At 5% the firm would have sold 1,250 jars. It sold 1,100: 150 × ₹ 42 = ₹ 6,300 adverse.' },
      { title: 'Check', md: `Together they make the margin quantity variance of ${way(V.margin.quantity)}. The good figure hides a loss of ground to rivals.` },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why not use the actual price in the volume variance?**',
      'Because one event would then show in two places. With the budgeted price in the volume variance and the units sold in the price variance, every rupee of the change is counted once. The two parts add up without a remainder.',
      '',
      'The same thought explains standard cost in the margin. The sales manager answers for price, number and mix. A rise in the price of oil is a matter for the buyer, and it is found in the material variances.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sales variances: which way is favourable?', 'Actual above budget is favourable: more units, a higher price or a richer mix. It is the reverse of a cost.', 'Sold at ₹ 210 in place of ₹ 200: favourable.', 'Using the rule for costs.'),
  card('c1', 'Value method and margin method', 'By value, units count at the budgeted price. By margin, they count at the budgeted price less standard cost.', 'A jar: ₹ 200 by value, ₹ 50 by margin.', 'Not saying which method is used.'),
  card('c1', 'Total sales margin variance', 'Profit on actual sales at standard cost − budgeted profit. It equals price + margin volume.', '₹ 46,400 − ₹ 42,000 = ₹ 4,400 favourable.', 'Bringing the actual cost into it.'),
  card('c2', 'Sales price variance', 'Units sold × (actual price − budgeted price). The same by value and by margin.', '540 × ₹ 10 = ₹ 5,400 favourable.', 'Using the budgeted units.'),
  card('c2', 'Discounts and lots at other prices', 'Work each lot of units sold on its own price, then add the results with their directions.', '640 units at a 10% discount are adverse; the rest is not affected.', 'Applying one percentage to all the units.'),
  card('c3', 'Sales volume variance by value', '(Units sold − budgeted units) × budgeted price.', 'Lime: (560 − 400) × ₹ 150 = ₹ 24,000 favourable.', 'Using the actual price.'),
  card('c3', 'Standard sales', 'The units sold, valued at budgeted prices. They lie between budgeted and actual sales.', '540 × ₹ 200 + 560 × ₹ 150 = ₹ 1,92,000.', 'Mixing them up with the budgeted sales.'),
  card('c4', 'Revised quantity', 'The total number of units sold, split in the budgeted mix.', '1,100 jars at 600 : 400 = 660 and 440.', 'Splitting the budgeted total in the actual mix.'),
  card('c4', 'Mix and quantity variances', 'Mix = (sold − revised) × rate. Quantity = (revised − budgeted) × rate. Together they are the volume variance.', 'Mix ₹ 6,000 adverse, quantity ₹ 18,000 favourable.', 'Adding both to the volume variance.'),
  card('c5', 'Sales margin volume variance', '(Units sold − budgeted units) × budgeted margin a unit.', 'Mango: 60 × ₹ 50 = ₹ 3,000 adverse.', 'Taking lost sales for lost profit.'),
  card('c5', 'Margin under marginal costing', 'The margin is the contribution: budgeted price less standard variable cost. Fixed costs are left out.', 'Price ₹ 200, variable cost ₹ 115: ₹ 85.', 'Taking a share of fixed costs off.'),
  card('c6', 'Sales margin mix variance', '(Sold − revised) × budgeted margin. Adverse if buyers moved to products with a smaller margin.', '−120 × ₹ 50 + 120 × ₹ 30 = ₹ 2,400 adverse.', 'Judging the mix by selling prices.'),
  card('c7', 'Mix by value', 'Split the standard sales in the budgeted ratio of rupees, then use each product’s margin as a percentage of its price.', '₹ 1,92,000 at 2 : 1 = ₹ 1,28,000 and ₹ 64,000.', 'Splitting actual sales at actual prices.'),
  card('c8', 'Market size variance', '(Actual market − expected market) × budgeted share × budgeted margin.', '5,000 × 5% × ₹ 42 = ₹ 10,500 favourable.', 'Praising the sales team for a growing market.'),
  card('c8', 'Market share variance', '(Units sold − budgeted share of the actual market) × budgeted margin.', '(1,100 − 1,250) × ₹ 42 = ₹ 6,300 adverse.', 'Comparing the units sold with the budget.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A shop cut the price of its lamps, sold exactly the budgeted number, and had no other change. Which sales margin variances does it report?',
    hints: ['Has the number of units changed?'],
    working: 'Units as budgeted: volume is nil. Each lamp sold brought less: price is adverse.',
    explanation: 'An adverse price variance and no volume variance. The cut did not bring a single extra buyer, or it kept buyers who would have left. The variance alone cannot tell which.',
    choices: [
      ['An adverse volume variance only, as the margin fell', 'Looked for the smaller margin in volume.', 'Volume uses the budgeted margin, and the units are as planned.', 'key'],
      'An adverse price variance only',
      ['Adverse price and adverse volume variances', 'Counted the cut twice.', 'No unit was lost.'],
      ['Adverse price and favourable volume variances', 'Expected every cut to bring more buyers.', 'The number sold was exactly as budgeted.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A dealer sells two phones. The dear one has a margin of ₹ 600 and the cheap one a margin of ₹ 900. The total number sold is as budgeted, but more buyers chose the dear phone. How do the two mix variances turn out?',
    hints: ['Which phone brings more turnover, and which brings more profit?'],
    working: 'By value each move adds the difference in price: favourable. By margin each move loses ₹ 900 − ₹ 600 = ₹ 300: adverse.',
    explanation: 'By value favourable, by margin adverse. A higher price is not a higher margin.',
    choices: [
      ['Both favourable, as dearer phones were sold', 'Judged the margin by the price.', 'The dear phone earns ₹ 300 less.', 'key'],
      ['Both adverse, as the margin fell', 'Judged turnover by the margin.', 'Turnover rose with every dear phone.'],
      ['Both nil, as the total number is on budget', 'Mixed up mix and quantity.', 'The quantity variance is nil. The proportions changed.'],
      'By value favourable, by margin adverse',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A shop sells cloth by the metre, thread by the reel and buttons by the box. The owner wants a sales mix variance. Which basis fits, and why?',
    hints: ['Can the total number of units mean anything here?'],
    working: '1 metre + 1 reel + 1 box is not 3 of anything. Rupees at budgeted prices can be added.',
    explanation: 'Actual units at budgeted prices, split in the budgeted ratio of rupees. The basis should be named in the report.',
    choices: [
      'Rupees at budgeted prices, since the units cannot be added',
      ['Units, since a mix is always a matter of units', 'Added metres, reels and boxes.', 'A total of unlike units has no meaning.', 'key'],
      ['Rupees at actual prices, since these are in the books', 'Let the change in prices into the mix.', 'The mix should show only what was sold, not at what price.'],
      ['None, since a mix needs products of one kind', 'Gave up too early.', 'A mix by value is made for such a case.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'The market for water filters was expected to be 40,000 units and grew to 60,000. A maker with a budgeted share of 10% sold 5,000 filters against a budget of 4,000, and the sales team claims a bonus. The margin is ₹ 500 a unit. Which report is fair?',
    hints: ['How many would have been sold at a steady share?'],
    working: '10% of 60,000 = 6,000. Market size: 2,000 × ₹ 500 = ₹ 10,00,000 favourable. Market share: (5,000 − 6,000) × ₹ 500 = ₹ 5,00,000 adverse.',
    explanation: 'The market brought ₹ 10,00,000, and the team lost ₹ 5,00,000 of it to rivals. The quantity variance of ₹ 5,00,000 favourable is no proof of good selling.',
    choices: [
      ['The team earned an extra ₹ 5,00,000', 'Credited the team with the growth of the market.', 'With a steady share the extra would have been ₹ 10,00,000.', 'key'],
      ['The team earned ₹ 10,00,000, and the market took ₹ 5,00,000', 'Exchanged the two causes.', 'The market grew, and the share fell from 10% to about 8.3%.'],
      'The market brought ₹ 10,00,000, and a falling share cost ₹ 5,00,000',
      ['Nothing can be said, as the price variance is missing', 'Looked for a figure that does not matter here.', 'Market size and share explain the number of units.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A firm cut its price from ₹ 100 to ₹ 95. The standard cost is ₹ 80. Sales rose from the budgeted 1,000 units to 1,300. The sales manager points to a favourable volume variance. Was the cut worth it?',
    hints: ['Work price and volume by margin.'],
    working: 'Price: 1,300 × ₹ 5 = ₹ 6,500 adverse. Margin volume: 300 × ₹ 20 = ₹ 6,000 favourable. Profit at standard: 1,300 × ₹ 15 = ₹ 19,500 against ₹ 20,000.',
    explanation: 'Not quite: profit is ₹ 500 lower, although turnover is ₹ 23,500 higher. About 1,334 units were needed to earn the budgeted profit.',
    choices: [
      ['Yes: turnover is up by ₹ 23,500', 'Judged by turnover.', 'The extra units also cost ₹ 80 each.', 'key'],
      ['Yes: 300 units at ₹ 20 earn ₹ 6,000', 'Left out the price variance.', 'All 1,300 units were sold for ₹ 5 less.'],
      ['No: 1,300 units at ₹ 5 cost ₹ 6,500', 'Left out the extra units.', 'They bring back most of it.'],
      'No: profit at standard cost is ₹ 500 lower',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: turnover and profit'),
  cardsLevel(T, 2, 'Cards: sales variances'),
  questionLevel(T, 3, 'recognition', 'Know the variances', 10, 0.8, {
    templateIds: ['C42.which-variance-shows-it', 'C42.true-two-methods', 'C42.match-the-comparison', 'C42.tf-basis-of-the-mix'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One product', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Mix and quantity', 8, 0.7, {
    templateIds: ['C42.mix-by-value', 'C42.quantity-by-value', 'C42.mix-by-margin', 'C42.true-mix-and-quantity'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Discounts, contribution and mix', 10, 0.7, {
    templateIds: ['C42.price-with-a-discount', 'C42.volume-by-contribution', 'C42.mix-by-margin', 'C42.quantity-by-value'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'The market and the mix', 10, 0.7, {
    templateIds: ['C42.market-size-variance', 'C42.tf-basis-of-the-mix', 'C42.true-mix-and-quantity', 'C42.mix-by-value'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Value method', definition: 'Sales variances with units valued at budgeted selling prices; they explain the change in turnover.' },
  { term: 'Margin method', definition: 'Sales variances with units valued at budgeted margins; they explain the change in profit.' },
  { term: 'Sales price variance', definition: 'Units sold × the difference between actual and budgeted price.' },
  { term: 'Sales volume variance', definition: 'Units sold less budgeted units, valued at the budgeted price or margin.' },
  { term: 'Standard sales', definition: 'Units sold valued at budgeted selling prices.' },
  { term: 'Revised quantity', definition: 'The total units sold, split in the budgeted mix.' },
  { term: 'Sales mix variance', definition: 'The part of volume that comes from selling the products in other proportions than budgeted.' },
  { term: 'Sales quantity variance', definition: 'The part of volume that comes from selling more or fewer units in all; also called the sub-volume variance.' },
  { term: 'Market size variance', definition: 'The change in margin that a larger or smaller market brings at the budgeted share.' },
  { term: 'Market share variance', definition: 'The change in margin that comes from holding a larger or smaller part of the market than budgeted.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M6',
    unitTitle: 'Standard costing and variance analysis',
    title: 'Sales variances: value and margin',
    summary:
      'Why sales and the profit on them differ from the budget: the price variance, volume by value and by margin, mix and quantity, a mix in units or in rupees, contribution in place of profit, market size and market share, figures worked back, and causes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
