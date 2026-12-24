/**
 * F25 Managing inventory: the topic pack. Why stock is held and what it costs, money in lots and safety stock, the economic
 * order quantity with the cost of funds, quantity discounts, selective control, turnover, and just in time.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F25';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why hold stock, and at what cost?', oneLiner: 'Stock keeps work and sales going. It costs orders, space, spoilage and, above all, money.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Lots and safety stock', oneLiner: 'Money in stock = (half a lot + safety stock) × price. Sure suppliers make both smaller.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'The economic lot with cost of funds', oneLiner: '√(2 × need × cost of an order ÷ carrying cost), and the carrying cost includes the cost of money.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Quantity discounts', oneLiner: 'Set the discount and fewer orders against the cost of the larger stock.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Which items deserve care?', oneLiner: 'ABC sorts by value, VED by need, FSN by movement.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Turnover and the bank loan', oneLiner: 'Faster turnover frees cash once, and saves its carrying cost every year.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Just in time', oneLiner: 'Sure, small and frequent deliveries take the place of stock.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

export const NEED = 12_000;
export const ORDER = 500;
export const STORE = 12;
export const FUNDS = 12;
export interface Plan { lot: number; price: number; buying: number; ordering: number; carrying: number; total: number; money: number }
/** Yearly cost of buying the need in lots of one size at one price, with half a lot in store. */
export function planOf(lot: number, price: number): Plan {
  const [buying, ordering] = [NEED * price, (NEED / lot) * ORDER];
  const carrying = Math.round((lot / 2) * (STORE + (price * FUNDS) / 100));
  return { lot, price, buying, ordering, carrying, total: buying + ordering + carrying, money: (lot / 2) * price };
}
export const LOT = Math.sqrt((2 * NEED * ORDER) / (STORE + (300 * FUNDS) / 100));
export const PLANS = [planOf(LOT, 300), planOf(2000, 297)] as const;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Suppose that the maker of saddles offers only 0.5% off for lots of 2,000. The discount is then worth ₹ 18,000 a year, and ordering and carrying cost ₹ 50,820 in place of ₹ 24,000. Should Barsana Cycles Ltd accept?',
    hints: ['By how much do ordering and carrying cost rise?'],
    working: 'More ordering and carrying cost: ₹ 50,820 − ₹ 24,000 = ₹ 26,820. Discount: ₹ 18,000. ₹ 26,820 − ₹ 18,000 = ₹ 8,820 lost a year.',
    explanation: 'No. The larger stock costs ₹ 26,820 more a year, and the discount brings only ₹ 18,000.',
    choices: [
      ['Yes, as each saddle becomes cheaper', 'Looked at the price only.', 'The larger lots cost ₹ 26,820 more to order and keep.', 'key'],
      'No, as it would lose ₹ 8,820 a year',
      ['No, as it would lose ₹ 32,820 a year', 'Left out the present costs.', 'Ordering and carrying cost ₹ 24,000 a year already.'],
      ['Yes, as it would gain ₹ 18,000 a year', 'Took the discount for the gain.', 'The rise in the other costs has to come off.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Goods that cost ₹ 72 lakh are sold in a year. Stock turnover rises from 6 to 8 times. Keeping stock costs 20% of its value a year. What does the company gain?',
    hints: ['Stock = cost of goods sold ÷ turnover.'],
    working: '₹ 72 lakh ÷ 6 = ₹ 12 lakh. ₹ 72 lakh ÷ 8 = ₹ 9 lakh. Freed: ₹ 3 lakh. 20% of it: ₹ 60,000 a year.',
    explanation: 'Cash of ₹ 3 lakh is freed once, and ₹ 60,000 of carrying cost is saved each year.',
    choices: [
      ['₹ 3 lakh each year', 'Took cash freed once for a yearly gain.', 'The stock falls once and stays lower. Only the carrying cost is saved each year.', 'key'],
      ['₹ 9 lakh once, and ₹ 1.8 lakh each year', 'Used the stock that remains.', 'It is the fall in stock that frees cash.'],
      ['Nothing, as the sales are the same', 'Looked at sales only.', 'The same sales now need less money in stock.'],
      '₹ 3 lakh once, and ₹ 60,000 each year',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Stock is money on a shelf**',
      'Barsana Cycles Ltd buys saddles, tubes and paint, and sells bicycles. It holds stock for three reasons:',
      '- **To keep going**: material arrives in lots, but work goes on every day.',
      '- **To be safe**: a lorry may be late, or orders may jump.',
      '- **To gain from a chance**: a price may be about to rise, or a large lot may be cheaper.',
      '',
      'Stock costs money in several ways. **Ordering costs** come with each order: freight for a trip, inspection, paperwork. **Carrying costs** grow with the stock: space, insurance, spoilage, goods going out of fashion, and the **cost of funds**. **Shortage costs** come when stock runs out: lost sales, idle workers, rush freight.',
      'The store sees goods. The finance manager sees the loan behind them. The cost of funds is often the largest carrying cost, and it is real even if the company uses its own money.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How much money is in there?**',
      'You know the stock levels and the economic order quantity from cost accounting. For finance, two parts matter:',
      '- **Working stock** falls from a full lot to nothing. On average, half a lot is there.',
      '- **Safety stock** is there all the time, in full.',
      '',
      '**Money tied up = (lot ÷ 2 + safety stock) × price of a unit.**',
      'How large should the safety stock be? Each step up costs more to keep and saves some shortages. Go up while the shortages saved are worth more than the keep. A quicker and steadier supplier makes the safety stock smaller, and that frees cash.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: is one percent off worth it?',
    md: [
      `Barsana Cycles Ltd needs ${n(NEED)} saddles a year at ₹ 300 each. An order costs ₹ ${ORDER}. Storing a saddle for a year costs ₹ ${STORE}, and money costs ${FUNDS}% a year. So keeping one saddle costs ₹ 300 × 12% + ₹ 12 = ₹ 48.`,
      `**Economic lot** = √(2 × 12,000 × 500 ÷ 48) = √2,50,000 = **${n(LOT)} saddles**.`,
      'Now the maker offers 1% off for lots of 2,000. The formula cannot answer this, as it takes the price as fixed. Compare all costs that change:',
      `The offer saves **${r(PLANS[0].total - PLANS[1].total)}** a year. But ${r(PLANS[1].money - PLANS[0].money)} more has to be found for the larger stock. If the bank limit is used up, even a good offer may have to wait.`,
    ].join('\n'),
    table: {
      caption: 'Two ways to buy 12,000 saddles (₹ a year)',
      head: ['Particulars', 'Lots of 500 at ₹ 300', 'Lots of 2,000 at ₹ 297'],
      rows: [
        ['Price of the saddles', ...PLANS.map((p) => n(p.buying))],
        ['Ordering: 24 and 6 orders', ...PLANS.map((p) => n(p.ordering))],
        ['Carrying: half a lot × ₹ 48 and ₹ 47.64', ...PLANS.map((p) => n(p.carrying))],
        ['Total', ...PLANS.map((p) => n(p.total))],
        ['Money tied up on average', ...PLANS.map((p) => n(p.money))],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Give your attention to the right items',
    steps: [
      { title: 'ABC: by value', md: 'Multiply the units used in a year by the price, and rank. A few items (**class A**) make up most of the spending. Order them often, in small lots, and watch them. The many cheap ones (**class C**) may be bought in bulk with little control.' },
      { title: 'VED: by need', md: '**Vital** items stop the work or endanger a life if they are missing. **Essential** ones cause trouble. **Desirable** ones can wait. A vital item deserves a safety stock, however cheap it is.' },
      { title: 'FSN: by movement', md: '**Fast**, **slow** and **non-moving**. Stock that nobody has asked for in years takes up space and money. What was paid for it is gone. If the money from a sale today, with a year of interest and the rent saved, comes to more than the likely price next year, sell it.' },
      { title: 'Put them together', md: 'A cheap fuse that stops the line is class C and vital at once. Value says “do not fuss”. Need says “never run out”. So keep plenty of it. That costs little.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Turn it faster**',
      'Stock turnover = cost of goods sold ÷ average stock. If goods costing ₹ 72 lakh a year are turned over 6 times, ₹ 12 lakh lies in stock. A rise in turnover **frees cash once**. The interest and the other carrying costs on that cash are then saved **every year**. Do not mix the two up.',
      'Is a higher turnover always better? No. If the shelves are nearly empty, sales are lost, and many small orders cost more.',
      '**Just in time** takes the idea to its end. Material arrives shortly before it is used, in small lots of sound quality. Stock falls to almost nothing, and faults show up at once. But it works only with few, near and dependable suppliers and a steady plan. Compare the carrying cost saved with the higher price and the extra trips, and think of the day when a lorry does not come.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the lot not have to be exact?**',
      'Near the economic order quantity, the total cost is almost flat. With lots a fifth larger than the best size, ordering and carrying cost together rise by less than 2%. So round to full boxes or full lorries without worry. A mistake in the cost of funds or in the yearly need matters far more than the last few units of a lot.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Three groups of stock costs', 'Ordering: once with each order. Carrying: grows with the stock. Shortage: when stock runs out.', 'Freight for a trip, interest, and a lost sale.', 'Leaving out the cost of funds.'),
  card('c1', 'Which costs count in the size of a lot?', 'Only those that change with it. A fixed salary in the store does not.', 'Rent of extra space counts. The watchman’s pay does not.', 'Spreading fixed store costs over the units.'),
  card('c1', 'What does a lost sale cost?', 'Its contribution: price less variable cost, and perhaps the customer.', 'Price ₹ 900, cost ₹ 540: ₹ 360.', 'Taking the whole price.'),
  card('c2', 'Money tied up in stock', '(Half a lot + the whole safety stock) × price of a unit.', '(600 + 50) × ₹ 540 = ₹ 3,51,000.', 'Halving the safety stock too.'),
  card('c2', 'Best size of the safety stock', 'Where the cost of keeping it and the cost of shortages together are lowest.', 'Go up a step while it saves more than it costs.', 'Aiming for no shortage at any price.'),
  card('c2', 'What makes a smaller safety stock possible?', 'Quicker and steadier deliveries, and a steadier use.', 'A new supplier cuts the longest wait from 14 to 6 days.', 'Cutting it without a change in the risk.'),
  card('c3', 'Carrying cost of a unit', 'Price × (cost of funds + insurance + spoilage, in %) + space for a unit.', '₹ 300 × 12% + ₹ 12 = ₹ 48.', 'Using the storing cost alone. The lots come out too large.'),
  card('c3', 'Economic order quantity', '√(2 × yearly need × cost of an order ÷ yearly carrying cost of a unit).', '√(2 × 12,000 × 500 ÷ 48) = 500.', 'Mixing a month’s need with a year’s carrying cost.'),
  card('c4', 'Test for a quantity discount', 'Discount + fewer orders, against more carrying cost on the larger stock.', '1% off: a gain of ₹ 9,360 in the lesson.', 'Taking the discount for the gain.'),
  card('c4', 'What else does a bulk offer need?', 'Money for the larger stock, space, and goods that keep.', '₹ 2,22,000 more in stock.', 'Forgetting that the bank limit may be used up.'),
  card('c5', 'ABC, VED and FSN', 'ABC: by yearly value. VED: by need. FSN: by movement.', 'A cheap vital fuse is class C and V.', 'Taking class C for unimportant.'),
  card('c5', 'Dead stock: sell now or wait?', 'Price now + a year of interest on it + rent saved, against the price next year.', 'The cost of long ago plays no part.', 'Waiting to “get the cost back”.'),
  card('c6', 'Cash freed by faster turnover', 'Cost of goods sold ÷ old turnover − cost of goods sold ÷ new turnover.', '₹ 72 lakh: 12 − 9 = ₹ 3 lakh.', 'Working with sales in place of cost.'),
  card('c6', 'Freed once, saved yearly', 'A lower stock frees cash one time. Its carrying cost is saved every year.', '₹ 3 lakh once, ₹ 60,000 a year at 20%.', 'Counting the freed cash again each year.'),
  card('c7', 'Just in time', 'Material comes in small, faultless lots shortly before it is used.', 'Saves carrying cost, but may raise price and freight.', 'Trying it with distant or unsteady suppliers.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company finances its stock from its own reserves and pays no interest. Does the stock carry a cost of funds?',
    hints: ['What else could the money do?'],
    working: 'The reserves could repay loans, earn interest or be paid to the owners, who would invest them.',
    explanation: 'Yes. The return that the money could earn elsewhere is given up.',
    choices: [
      ['No, as no interest is paid to anyone', 'Looked for a payment.', 'A return that is given up is a cost, although nobody sends a bill for it.', 'key'],
      ['No, as reserves belong to the company', 'Took own money for free money.', 'The owners expect a return on it.'],
      ['Yes, but only if the stock spoils', 'Mixed it up with another carrying cost.', 'Spoilage is a cost of its own.'],
      'Yes, the return it could earn elsewhere',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A shop halves the size of its lots and keeps its safety stock of 200 units. Before, lots were 1,200 units. By how much does its average stock fall?',
    hints: ['Average stock = half a lot + safety stock.'],
    working: 'Before: 600 + 200 = 800. After: 300 + 200 = 500.',
    explanation: 'It falls from 800 to 500 units, or by 300. The safety stock does not change.',
    choices: [
      ['By 400, as the average stock halves', 'Halved the safety stock too.', 'Only the working stock depends on the lot.', 'key'],
      'By 300, as only the working stock halves',
      ['By 600, as the lots are 600 units smaller', 'Compared full lots.', 'On average, half a lot is in store.'],
      ['Not at all, as the yearly need is the same', 'Mixed up need and stock.', 'The same need is met by more and smaller orders.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Banks raise their rates, and the carrying cost of a part rises from ₹ 16 to ₹ 25 a year. Its economic lot was 500 units. What will it be now, and how do the ordering costs of a year change?',
    hints: ['√(16 ÷ 25) = 0.8.'],
    working: '500 × 0.8 = 400 units. The number of orders rises by the factor 500 ÷ 400 = 1.25.',
    explanation: 'The lot falls to 400 units. A quarter more orders are placed, so yearly ordering costs rise by 25%.',
    choices: [
      ['320 units, with ordering costs up by 56%', 'Left out the square root.', 'The carrying cost stands under a square root.', 'key'],
      ['625 units, with ordering costs down by 20%', 'Moved the lot the wrong way.', 'When stock costs more to keep, less of it should be held.'],
      '400 units, with ordering costs up by 25%',
      ['400 units, with ordering costs as before', 'Stopped half way.', 'Smaller lots mean more orders for the same need.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A factory cuts the stock of all its 3,000 items by a third, dear and cheap, needed and not. Two weeks later a missing seal of ₹ 30 stops the works. What was the mistake?',
    hints: ['Did all items deserve the same treatment?'],
    working: 'The seal ties up next to nothing, but the work depends on it. A cut there saves little and risks much.',
    explanation: 'It treated all items alike. The cuts belong where the money is, and vital items keep their safety stock.',
    choices: [
      ['It cut the stock at all, which is never wise', 'Went too far.', 'Less money in stock is a sound aim, if the right items are cut.', 'key'],
      ['It cut too little of the cheap items', 'Turned the lesson round.', 'Cheap items free hardly any money.'],
      ['It bought a seal of ₹ 30 in place of a dear one', 'Blamed the price.', 'The seal was missing, not faulty.'],
      'It treated all items alike, whatever their value and need',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Just in time would cut the carrying cost of a plant by ₹ 9 lakh a year, and raise its price and freight by ₹ 7 lakh. In a usual year, one late delivery would stop the plant for two days, at ₹ 1.5 lakh a day. What does this say?',
    hints: ['Add the cost of the stoppage.'],
    working: '9 − 7 − 2 × 1.5 = −₹ 1 lakh a year.',
    explanation: 'The plan would cost ₹ 1 lakh a year more than it saves. A small safety stock might change that.',
    choices: [
      ['It saves ₹ 2 lakh a year and should start at once', 'Left out the cost of the stoppage.', 'Two days without work cost ₹ 3 lakh.', 'key'],
      'It costs ₹ 1 lakh a year more than it saves',
      ['It saves ₹ 0.5 lakh a year, so it is worth a trial', 'Counted one day of standstill.', 'The plant stops for two days.'],
      ['It saves ₹ 9 lakh a year, and the rest is small', 'Looked at the carrying cost only.', 'Price, freight and stoppage come to ₹ 10 lakh.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: money on a shelf'),
  cardsLevel(T, 2, 'Cards: lots, classes and turnover'),
  questionLevel(T, 3, 'recognition', 'Costs, items and policies', 10, 0.8, { templateIds: ['F25.which-cost-of-stock', 'F25.how-to-treat-an-item', 'F25.true-money-in-stock', 'F25.tf-stock'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Money in stock, step by step', 8, 0.7, { templateIds: ['F25.money-in-lots-and-safety-stock', 'F25.yearly-cost-of-one-unit-in-stock', 'F25.economic-lot-with-the-cost-of-funds', 'F25.interest-behind-days-of-stock'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Lots, discounts and shortages', 10, 0.7, {
    templateIds: ['F25.extra-money-in-larger-lots', 'F25.gain-from-fewer-shortages', 'F25.economic-lot-with-the-cost-of-funds', 'F25.money-behind-the-economic-lot'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Control, turnover, just in time', 10, 0.7, {
    templateIds: ['F25.saving-from-selective-control', 'F25.sell-dead-stock-now-or-later', 'F25.cash-freed-by-faster-turnover', 'F25.net-saving-from-just-in-time', 'F25.what-finance-would-say'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Ordering cost', definition: 'Cost that comes once with each order, whatever its size.' },
  { term: 'Carrying cost', definition: 'Yearly cost of keeping stock: funds, space, insurance and loss of value.' },
  { term: 'Shortage cost', definition: 'What a company loses when stock runs out.' },
  { term: 'Safety stock', definition: 'Stock kept in addition to usual needs, against late deliveries and higher use.' },
  { term: 'Economic order quantity', definition: 'The size of an order for which ordering and carrying cost together are lowest.' },
  { term: 'ABC analysis', definition: 'Sorting of items by the yearly value of their use.' },
  { term: 'VED analysis', definition: 'Sorting of items into vital, essential and desirable ones.' },
  { term: 'FSN analysis', definition: 'Sorting of items into fast, slow and non-moving ones.' },
  { term: 'Stock turnover', definition: 'Cost of goods sold divided by the average stock.' },
  { term: 'Just in time', definition: 'A system in which material arrives in small lots shortly before it is used.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Managing inventory',
    summary:
      'Stock seen as money: the costs of ordering, keeping and running short, money in lots and safety stock, the economic order quantity with the cost of funds in it, quantity discounts, ABC, VED and FSN, cash freed by faster turnover, and just in time.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
