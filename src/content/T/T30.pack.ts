/**
 * T30 Stock when demand varies: the topic pack. What a stock is for, use over several days, the reorder point,
 * chance and share served, two ways of ordering, the order at a review, falling prices, and goods bought only once.
 */
import { toDecimals } from '@/engine/math/round';
import { bestLot, bestPurchase, costOfLot, criticalRatio, expectedLoss, expectedProfit, priceBands, reorderPoint, shortageAt, upTo } from '@/engine/operations/stockpoints';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T30';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a stock is for', oneLiner: 'Each kind of stock has a reason, and each shortage has a price.', links: ['c3', 'c5'] },
  { id: 'c2', title: 'Use over several days', oneLiner: 'Averages grow with the days, deviations with their square root.', links: ['c3', 'c6'] },
  { id: 'c3', title: 'The reorder point', oneLiner: 'Average use while waiting, plus a safety stock.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Chance and share served', oneLiner: 'One counts waits without a shortage, the other counts units.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Fixed quantity or fixed period', oneLiner: 'Watch the stock all the time, or look at it on set days.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'The order at a review', oneLiner: 'Fill up for the time to the next review and the lead time.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Prices that fall with the lot', oneLiner: 'Compare only lots that can be bought at their price.', links: ['c1', 'c5'] },
  { id: 'c8', title: 'Goods bought only once', oneLiner: 'Weigh the loss of one too few against one too many.', links: ['c4', 'c1'] },
];

// ---------------------------------------------------------------- worked figures: a dealer in solar lanterns

const n = (x: number) => x.toLocaleString('en-IN');
const rs = (x: number) => formatRupees(x);

export const DAY = { mean: 60, sd: 20 };
export const LEAD = 9;
export const REVIEW = 16;
export const Z = 1.65;
export const POINT = reorderPoint(DAY, LEAD, Z);
export const FILL = reorderPoint(DAY, LEAD + REVIEW, Z);
export const IN_HAND = 480;
/** Lanterns asked for in vain in an average wait. */
export const SHORT = shortageAt(Z) * POINT.spread;

export const BUYING = { demand: 9000, perOrder: 500, rate: 0.2 };
export const PRICES = [{ from: 1, price: 50 }, { from: 600, price: 45 }, { from: 2000, price: 44 }];
export const BANDS = priceBands(BUYING, PRICES);
export const LOTS = BANDS.slice(1).map((b) => ({ lot: b.lot, price: b.price, ...costOfLot(BUYING, b.lot, b.price) }));
export const CHEAPEST = bestLot(BUYING, PRICES);

export const SEASON = { demand: [100, 110, 120, 130, 140], chance: [0.1, 0.2, 0.3, 0.25, 0.15] };
export const KITE = { cost: 60, sale: 90, left: 50 };
export const RATIO = criticalRatio(KITE);
export const BUY = bestPurchase(SEASON, KITE);
export const LOSS = Math.round(expectedLoss(SEASON, KITE, BUY));
const chances = upTo(SEASON.chance);

const bell = (x: number) => Math.exp(-(((x - POINT.average) / POINT.spread) ** 2) / 2);
const curve = lineChart({
  x: { from: 340, to: 740, ticks: [[360, '360'], [450, '450'], [540, '540'], [639, '639'], [720, '720']], title: 'Lanterns sold during a wait of nine days' },
  y: { from: 0, to: 1.15, ticks: [], title: 'How often' },
  curves: [
    { points: Array.from({ length: 81 }, (_, i) => [340 + 5 * i, bell(340 + 5 * i)] as const), thick: true },
    { points: [[540, 0], [540, 1]], dashed: true, name: { text: 'average', at: [540, 1.05], anchor: 'middle' } },
    { points: [[639, 0], [639, 0.72]], name: { text: 'order here', at: [645, 0.62] } },
    { points: [[540, 0.12], [639, 0.12]], name: { text: '99 safety', at: [548, 0.16] } },
    { points: [[639, 0], [639, 0]], name: { text: '5%', at: [668, 0.19] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The lantern dealer finds a supplier who delivers in 4 days instead of 9. Sales and the chance of 95% stay the same (z = 1.65). What is the new reorder point?',
    hints: ['Work out the average and the deviation again for 4 days.'],
    working: 'Average: 4 × 60 = 240. Deviation: 20 × √4 = 40. Safety stock: 1.65 × 40 = 66. 240 + 66 = 306.',
    explanation: '306 lanterns. The average falls to four ninths, but the safety stock only to two thirds.',
    choices: [
      ['339', 'Kept the safety stock of 99.', 'There are fewer days in which sales can run high.', 'key'],
      ['284', 'Cut the whole reorder point in line with the days.', 'This holds for the average only.'],
      '306',
      ['240', 'Left out the safety stock.', 'Then every second wait would end in a shortage.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The dealer orders at 639 lanterns, which gives a chance of 95%. The owner says: “So 5% of our customers go home without a lantern.” Is this right?',
    hints: ['What is counted: waits or customers?'],
    working: 'In 5 waits out of 100, more than 639 are asked for. Even then, the first 639 buyers are served.',
    explanation: `No. The 5% counts waits. On average, only about ${Math.round(SHORT)} lantern is missing in a wait, and none at any other time. So far fewer than 5% of the customers are turned away.`,
    choices: [
      ['Yes, as 95% of the demand is served', 'Took waits for customers.', 'In a bad wait, only the last buyers find nothing.', 'key'],
      ['No, it is half of this, as the curve has two sides', 'Halved the chance.', '5% is the part of the curve above 639 already.'],
      ['Yes, but only while the shop waits for goods', 'Took waits for customers once more.', 'Even in a wait, by far most of the buyers are served.'],
      'No, 5% of the waits bring a shortage of some units',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why is the average not enough?**',
      'You need 30 minutes to the station on average. If you leave 30 minutes before the train, you miss it on every second day. So you leave earlier. How much earlier depends on two things: how much the time varies, and how bad it is to miss the train.',
      '',
      'A shop that waits for goods has the same problem. **Safety stock** is its extra time. It is one of four kinds of stock:',
      '- **Cycle stock:** goods come in lots and are used up little by little.',
      '- **Safety stock:** kept for demand or delivery times above the average.',
      '- **Seasonal stock:** built up for a peak or a stop that is known in advance.',
      '- **Stock on the way:** sent off, but not there yet. Sales of a day × days on the road.',
      '',
      '**What does a shortage cost?** If the customer leaves, the profit on the sale. If the customer waits, a second journey, a rebate and some goodwill. If a line stops, the output of these hours.',
      '',
      '**The rule for several days**',
      'Averages are added: nine days need nine times as much as one. Deviations are not. Good and bad days partly cancel out. The **variances** (squared deviations) are added, so the deviation grows with the **square root** of the days. This holds if one day does not influence the next.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: when to order solar lanterns',
    md: [
      `A dealer sells ${DAY.mean} lanterns a day on average, with a standard deviation of ${DAY.sd}. Deliveries take ${LEAD} days. In 95% of all waits, the stock should be enough. For this chance, z = ${Z} (some tables say 1.64; use the one in the question).`,
      '',
      `**Average sales in the wait:** ${LEAD} × ${DAY.mean} = ${n(POINT.average)}`,
      `**Deviation of the wait:** ${DAY.sd} × √${LEAD} = ${POINT.spread}`,
      `**Safety stock:** ${Z} × ${POINT.spread} = ${POINT.safety}`,
      `**Reorder point:** ${n(POINT.average)} + ${POINT.safety} = **${n(POINT.level)} lanterns**`,
      '',
      'If a question does not say how to round, take the nearest whole unit and say so. Rounding up keeps the full chance.',
      '',
      '**Not the reorder level of maximum use × longest delivery time.** That rule fits a question that gives the greatest and smallest figures. Here you get a standard deviation and a chance.',
      '',
      'The picture below shows all possible waits. With no safety stock, half of them would end in a shortage.',
      '',
      `**Chance is not share.** 95% counts waits without a shortage. The share of the **demand** served from stock is higher, as only the last few units are missing in a bad wait. If a question gives the units short in a cycle, the share is 1 − units short ÷ units of the cycle. Here, about ${toDecimals(SHORT, 1)} lanterns are short on average. With lots of 900, more than 99.8% of the demand is served.`,
      '',
      'Some questions ask for “98% of the demand from stock”, but give only z and no units short. Then z = 2.05 is meant. Use it, and write that you take the 98% as the chance of not running out.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: curve,
    alt: `A bell-shaped curve of the lanterns sold during nine days. Its middle is at the average of ${POINT.average}. A line at ${POINT.level} marks the reorder point. The distance between the two is the safety stock of ${POINT.safety}. Only 5% of the curve lies beyond the line.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two ways of ordering, with the lanterns as example',
      head: ['Question', 'Fixed quantity', 'Fixed period'],
      rows: [
        ['When is an order sent?', 'When the stock falls to the reorder point', `On set days, here every ${REVIEW} days`],
        ['How much?', 'The same lot each time, such as the economic order quantity', 'As much as is missing up to a set level'],
        ['What varies?', 'The time between orders', 'The quantity ordered'],
        ['Days to be safe for', `Lead time: ${LEAD}`, `Review and lead time: ${REVIEW} + ${LEAD} = ${REVIEW + LEAD}`],
        ['Safety stock', `${Z} × ${DAY.sd} × √${LEAD} = ${POINT.safety}`, `${Z} × ${DAY.sd} × √${LEAD + REVIEW} = ${FILL.safety}`],
        ['Level', `Order at ${n(POINT.average)} + ${POINT.safety} = ${n(POINT.level)}`, `Fill up to ${n(FILL.average)} + ${FILL.safety} = ${n(FILL.level)}`],
        ['Order with 480 in hand, none on the way', 'The usual lot, as 480 is below 639', `${n(FILL.level)} − ${IN_HAND} = ${n(FILL.level - IN_HAND)}`],
        ['Average stock', 'Half a lot + safety stock', 'Half an average order + safety stock'],
        ['Fits for', 'Dear or vital goods, stock known at all times', 'Cheap goods, many kinds from one supplier'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Prices that fall with the lot',
    steps: [
      { title: 'The case', md: `A shop needs ${n(BUYING.demand)} tins of paint a year. An order costs ${rs(BUYING.perOrder)}. Holding costs 20% of the price a year. The price of a unit is ₹ 50. It is ₹ 45 in orders of 600 or more, and ₹ 44 in orders of 2,000 or more, for all units of the order. The simple case is one offer against the present lot. With several prices, go step by step.` },
      { title: 'Economic lot at each price', md: `√(2 × ${n(BUYING.demand)} × ${BUYING.perOrder} ÷ (20% × price)). As the holding cost follows the price, each price has a lot of its own: **${BANDS.map((b) => n(Math.round(b.ideal))).join(', ')}**.` },
      { title: 'Which lots are possible?', md: `At ₹ 44, ${n(Math.round(BANDS[2]!.ideal))} is too small. Go up to **2,000**, the smallest lot at this price. At ₹ 45, **1,000** is possible. At ₹ 50, ${Math.round(BANDS[0]!.ideal)} is not: from 600 units on, the price is lower already. So ₹ 50 drops out.` },
      { title: 'Compare the whole year', md: LOTS.map((l) => `${n(l.lot)} units: ${rs(l.purchase)} for the goods + ${rs(l.ordering)} for orders + ${rs(Math.round(l.holding))} for stock = **${rs(Math.round(l.total))}**.`).join(' ') },
      { title: 'Decide', md: `Order **${n(CHEAPEST.lot)}** at a time. Then ask what the formula does not know: is there room, will the paint keep, and is demand sure for so long?` },
    ],
  },
  {
    type: 'text',
    md: [
      '**Goods that can be bought only once**',
      `Kites for a festival, today’s newspaper, a cake: after the day, they are worth less, or nothing. A shop buys kites at ${rs(KITE.cost)}, sells them at ${rs(KITE.sale)}, and gets ${rs(KITE.left)} for those left over.`,
      '',
      `- **One too few** loses the profit: ${rs(KITE.sale)} − ${rs(KITE.cost)} = ${rs(KITE.sale - KITE.cost)}.`,
      `- **One too many** loses ${rs(KITE.cost)} − ${rs(KITE.left)} = ${rs(KITE.cost - KITE.left)}.`,
      `- **Critical ratio** = loss of one too few ÷ both losses = 30 ÷ (30 + 10) = **${100 * RATIO}%**.`,
      '',
      'Buy the **smallest number whose chance of being enough reaches the critical ratio**.',
      '',
      `Demand may be ${SEASON.demand.join(', ')}, with chances of ${SEASON.chance.map((p) => `${Math.round(100 * p)}%`).join(', ')}. Added up from the left: ${chances.map((p) => `${Math.round(100 * p)}%`).join(', ')}. The first figure of at least ${100 * RATIO}% belongs to **${BUY} kites**. They earn ${rs(expectedProfit(SEASON, KITE, BUY))} on average, more than any other number in the table.`,
      '',
      `**The same with losses.** A question may ask for the average **loss** of each order. For ${BUY} kites: 100 asked for means 30 too many × ₹ 10 = ₹ 300, 110 means ₹ 200, 120 means ₹ 100, 130 means nil, and 140 means 10 too few × ₹ 30 = ₹ 300. Weighed with the chances: 30 + 40 + 30 + 0 + 45 = **${rs(LOSS)}**. The order with the lowest average loss always has the highest average profit. A sure forecast would save just this loss, so it is worth ${rs(LOSS)} at most.`,
      '',
      'If customers who find nothing never come back, add this loss to “one too few”. The same ratio helps with the choice of a safety stock.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the critical ratio lead to the best order?**',
      'Think of adding one kite at a time. The next kite is sold only if demand is higher than the kites you have. Suppose that the kites you have are enough with a chance of 60%. Then the next one is sold with 40% and left over with 60%. It brings 40% × ₹ 30 = ₹ 12 and loses 60% × ₹ 10 = ₹ 6. Take it. At a chance of 75%, it brings ₹ 7.50 and loses ₹ 7.50. Beyond that point, each further kite costs more than it brings.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Cycle stock', 'Stock that is there because goods are bought or made in whole lots. On average, half a lot.', 'Lots of 600: 300 on average.', 'Counting the safety stock as a part of it.'),
  card('c1', 'Safety stock', 'Stock kept for demand or delivery times that turn out above the average.', '99 lanterns on top of the average need.', 'Halving it for the average stock. It counts in full.'),
  card('c1', 'Cost of a shortage', 'Lost profit if the customer leaves. Extra work, rebate and goodwill if the customer waits.', 'A courier for ₹ 900.', 'Taking the whole selling price as lost.'),
  card('c2', 'Standard deviation of the use over several days', 'Deviation of a day × √days, if the days do not influence each other.', '20 × √9 = 60.', 'Multiplying by the days: 180.'),
  card('c2', 'Lead time falls from 16 to 4 days', 'The safety stock for the same chance falls to a half: √(4 ÷ 16).', '80 to 40 units.', 'Cutting it to a quarter.'),
  card('c3', 'Reorder point when demand varies', 'Average use in the lead time + z × deviation over the lead time.', '540 + 1.65 × 60 = 639.', 'Using the deviation of a single day.'),
  card('c3', 'z', 'The number of standard deviations held as safety stock. It is read from a table for the chance wanted.', '95%: 1.64 or 1.65. 98%: 2.05. 99%: 2.33.', 'Taking 1.96 for 95%, which belongs to two sides of the curve.'),
  card('c4', 'Chance of not running out', 'The share of waits in which the stock is enough.', '95%: one wait in twenty ends in a shortage.', 'Reading it as the share of customers served.'),
  card('c4', 'Share of demand served from stock', '1 − units short in a cycle ÷ units asked for in a cycle.', '1 − 6 ÷ 500 = 98.8%.', 'Reading this share in the column of chances, although the units short are given.'),
  card('c5', 'Fixed-quantity system', 'The same lot is ordered whenever the stock falls to the reorder point.', 'Dear or vital goods with exact records.', 'Expecting the same time between orders.'),
  card('c5', 'Fixed-period system', 'The stock is checked on set days, and the order fills it up to a set level.', 'All goods of one supplier each Monday.', 'Expecting the same quantity each time.'),
  card('c5', 'Why a fixed period needs more safety stock', 'It has to be safe for the time between reviews and the lead time. A reorder point has to be safe for the lead time only.', '165 against 99 lanterns.', 'Looking at the lead time in both systems.'),
  card('c6', 'Order at a review', 'Average use in (review + lead time) + safety stock − stock in hand − goods on the way.', '1,500 + 165 − 480 = 1,185.', 'Forgetting goods that have been ordered already.'),
  card('c7', 'Economic lot is too small for a price', 'Go up to the smallest lot at which this price is given, and work out its total cost.', '1,011 at ₹ 44: go up to 2,000.', 'Ordering 1,011 and expecting to pay ₹ 44.'),
  card('c7', 'Costs to compare when prices fall with the lot', 'Goods + orders + stock for the whole year.', `${rs(407_050)} against ${rs(414_000)}.`, 'Leaving out the price of the goods.'),
  card('c8', 'Loss of one too few', 'Selling price − cost, and lost goodwill if it is given.', '₹ 90 − ₹ 60 = ₹ 30.', 'Taking the selling price.'),
  card('c8', 'Loss of one too many', 'Cost − what a unit left over still brings.', '₹ 60 − ₹ 50 = ₹ 10.', 'Taking the whole cost.'),
  card('c8', 'Average loss of an order', 'For each demand: units too many × loss of one too many, or units too few × loss of one too few. Weigh with the chances.', '130 kites: ₹ 145, the lowest of the table.', 'Counting only the units left over.'),
  card('c8', 'Critical ratio', 'Loss of one too few ÷ (loss of one too few + loss of one too many). Buy the first number whose chance of being enough reaches it.', '30 ÷ 40 = 75%.', 'Putting the loss of one too many on top.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A canteen uses 40 kg of rice a day on average, with a standard deviation of 5 kg. The days do not influence each other. What holds for four days?',
    hints: ['One of the two figures is multiplied by 4, the other by the root of 4.'],
    working: 'Average: 4 × 40 = 160. Deviation: 5 × √4 = 10.',
    explanation: 'Average 160 kg, deviation 10 kg. It is unlikely that all four days are high at the same time.',
    choices: [
      ['Average 160 kg, deviation 20 kg', 'Multiplied both by 4.', 'Variances are added: 4 × 25 = 100, and the root is 10.', 'key'],
      ['Average 80 kg, deviation 10 kg', 'Took the root for both.', 'Averages are simply added.'],
      'Average 160 kg, deviation 10 kg',
      ['Average 160 kg, deviation 5 kg', 'Left the deviation as it was.', 'More days bring more variation.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A dealer orders 600 tyres at a time and keeps a safety stock of 100. The lot is cut to 300, and the reorder point stays the same. What happens to the average stock?',
    hints: ['Which part of the stock comes from the lot?'],
    working: 'Before: 600 ÷ 2 + 100 = 400. After: 300 ÷ 2 + 100 = 250.',
    explanation: 'It falls from 400 to 250. Only the cycle stock is halved. But there are now twice as many waits in which stock may run out.',
    choices: [
      ['It falls from 400 to 200', 'Halved the safety stock too.', 'It does not depend on the lot.', 'key'],
      'It falls from 400 to 250',
      ['It falls from 700 to 400', 'Took the highest stock.', 'On average, half a lot is there.'],
      ['It stays at 400', 'Overlooked the cycle stock.', 'Half of the lot is in store on average.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A works needs 8,000 filters a year at ₹ 20. An order costs ₹ 200, and holding costs 25% of the price. The economic lot is 800. From 2,000 units on, the price is ₹ 19. What does the larger lot save in a year?',
    hints: ['Compare goods, orders and stock for both lots.'],
    working: 'Lot of 800: 1,60,000 + 2,000 + 2,000 = ₹ 1,64,000. Lot of 2,000: 1,52,000 + 800 + 4,750 = ₹ 1,57,550.',
    explanation: 'It saves ₹ 6,450. The goods cost ₹ 8,000 less, and orders and stock together ₹ 1,550 more.',
    choices: [
      ['₹ 8,000', 'Compared only the price of the goods.', 'The larger lot costs more in stock.', 'key'],
      ['Nothing, as 800 is the economic lot', 'Took the formula for the last word.', 'It does not see the lower price.'],
      ['₹ 5,250', 'Counted the dearer stock, but not the saving on orders.', 'Four orders instead of ten save ₹ 1,200.'],
      '₹ 6,450',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A supplier’s van calls every 10 days, and goods come 6 days after the order. Sales are 30 a day, with a deviation of 6. The shop holds two deviations of safety stock. If the van came every 3 days, by how much would the average stock fall?',
    hints: ['Average stock = half of the sales between two orders + safety stock.', 'The safety stock covers the time between calls and the lead time.'],
    working: 'Now: 300 ÷ 2 + 2 × 6 × √16 = 150 + 48 = 198. Then: 90 ÷ 2 + 2 × 6 × √9 = 45 + 36 = 81.',
    explanation: 'By 117 units. Most of it is cycle stock (105). The safety stock falls by 12 only, as the 6 days of the lead time stay.',
    choices: [
      ['By 105 units', 'Left the safety stock as it was.', 'The stock has to be safe for 9 days instead of 16.', 'key'],
      'By 117 units',
      ['By 222 units', 'Did not halve the sales between two orders.', 'On average, half of a delivery is in the store.'],
      ['By 12 units', 'Looked at the safety stock only.', 'The deliveries get smaller as well.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A stall buys garlands at ₹ 30 and sells them at ₹ 50. In the evening, those left over bring ₹ 10. The owner thinks that each customer who finds nothing also costs ₹ 10 in goodwill. With which chance should the garlands be enough?',
    hints: ['Add the goodwill to the right one of the two losses.'],
    working: 'One too few: 50 − 30 + 10 = ₹ 30. One too many: 30 − 10 = ₹ 20. 30 ÷ 50 = 60%.',
    explanation: '60%. Without the goodwill, it would be 20 ÷ 40 = 50%. The dearer a missing garland, the more should be bought.',
    choices: [
      ['50%', 'Left out the goodwill.', 'A missing garland costs ₹ 30, and not ₹ 20.', 'key'],
      ['40%', 'Added the goodwill to the loss, but put the loss of one too many on top.', 'The loss of one too few stands above the line.'],
      '60%',
      ['75%', 'Took what is left over from the loss of one too many twice.', 'One too many costs 30 − 10 = ₹ 20.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when the average is not enough'),
  cardsLevel(T, 2, 'Cards: levels, lots and losses'),
  questionLevel(T, 3, 'recognition', 'Kinds of stock, shortages and systems', 10, 0.8, {
    templateIds: ['T30.what-the-stock-is-for', 'T30.what-a-shortage-costs', 'T30.which-way-of-ordering', 'T30.true-chance-and-share'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step at a time', 10, 0.7, {
    templateIds: ['T30.spread-over-the-lead-time', 'T30.reorder-point-from-the-lead-time', 'T30.loss-of-one-too-many-or-too-few', 'T30.average-stock-with-reviews', 'T30.units-sold-on-average'],
  }),
  questionLevel(T, 5, 'guided', 'Reorder points, reviews and lots', 8, 0.7, {
    templateIds: ['T30.reorder-point-from-daily-sales', 'T30.safety-stock-after-a-change', 'T30.chance-at-a-given-reorder-point', 'T30.order-at-a-review', 'T30.lots-that-must-be-compared'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Stock for uncertain demand', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'complex', 'Prices, single orders and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Lead time', definition: 'The time from placing an order until the goods are there.' },
  { term: 'Reorder point', definition: 'The stock at which a new order is placed; also called reorder level.' },
  { term: 'Safety stock', definition: 'Stock on top of the average need, for demand or delivery times that turn out higher; also called buffer stock.' },
  { term: 'Cycle stock', definition: 'Stock that rises with each lot and is used up until the next one.' },
  { term: 'Chance of not running out', definition: 'The share of order cycles without a shortage; also called service level or cycle service level.' },
  { term: 'Share of demand served', definition: 'Units delivered from stock ÷ units asked for; also called fill rate.' },
  { term: 'Fixed-quantity system', definition: 'Ordering the same lot whenever the reorder point is reached; also called Q system or continuous review.' },
  { term: 'Fixed-period system', definition: 'Ordering on set days as much as fills the stock up to a level; also called P system or periodic review.' },
  { term: 'Price break', definition: 'The smallest lot from which a lower price is given for all units; also called quantity discount.' },
  { term: 'Back order', definition: 'An order that cannot be met now and is delivered later.' },
  { term: 'Critical ratio', definition: 'Loss of one too few ÷ (loss of one too few + loss of one too many); also called the service level that pays.' },
  { term: 'Single-period model', definition: 'Choosing how much to buy if there is only one order and leftovers lose their value; also called the newsboy or newsvendor problem.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Stock when demand varies',
    summary:
      'Reorder points with safety stock, the chance of running out against the share of demand served, fixed quantity against fixed period, orders at a review, prices that fall with the lot, and goods that can be bought only once.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
