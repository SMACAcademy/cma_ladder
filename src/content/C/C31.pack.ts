/**
 * C31 Activity based costing in decisions: the topic pack. Products, customers and channels judged by
 * activity costs, value added, managing activities, capacity used and unused, and budgets built from
 * planned work.
 */
import { capacityCost } from '@/engine/costing/abc';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C31';

const concepts: Concept[] = [
  { id: 'c1', title: 'Product decisions with activity costs', oneLiner: 'Activity costs show what a product uses. A decision needs what would really change.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'What a customer earns for the firm', oneLiner: 'Margin on goods after discount, less orders, deliveries, visits and returns.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Acting on customers and channels', oneLiner: 'Change the habit that costs money first: order size, charges, service. Ending the sales comes last.', links: ['c2', 'c1'] },
  { id: 'c4', title: 'Work that adds value and work that does not', oneLiner: 'Work adds value if customers would pay for it or miss it. The rest is to be cut or done cheaply.', links: ['c5'] },
  { id: 'c5', title: 'Managing activities', oneLiner: 'Stop an activity, choose a cheaper way, do it faster, or share it.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Capacity used and unused', oneLiner: 'A rate on practical capacity separates the cost of work done from the cost of idle capacity.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Budgets built from activities', oneLiner: 'From planned output to activities, from activities to resources, and then to money.', links: ['c6', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Two customers of a maker of notebooks, each buying goods with a list price of ₹ 10,00,000. */
export const KIRAN = {
  list: 1_000_000,
  goods: 70,
  rates: { order: 500, urgent: 800, visit: 1500 },
  schools: { discount: 10, orders: 20, urgent: 0, visits: 4 },
  shops: { discount: 4, orders: 300, urgent: 60, visits: 24 },
};
type Buyer = typeof KIRAN.schools;
export const margin = (b: Buyer) => (KIRAN.list * (100 - b.discount - KIRAN.goods)) / 100;
export const toServe = (b: Buyer) => b.orders * KIRAN.rates.order + b.urgent * KIRAN.rates.urgent + b.visits * KIRAN.rates.visit;
const { schools, shops, rates } = KIRAN;
/** The order desk: pay is committed, stationery is not. */
export const DESK = capacityCost({ committed: 900_000, flexiblePerUnit: 50, practical: 2000, used: 1600 });
const n = (x: number) => (x === 0 ? '—' : r(x).replace('₹ ', ''));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The corner shops of the example agree to send 100 larger orders a year in place of 300. Everything else stays the same. If all order cost could be saved, what would they earn for Kiran Stationers?',
    conventions: ['Handling one order costs ₹ 500, as in the example.'],
    hints: ['How many orders fewer, and at what cost each?'],
    working: 'Orders saved: 200 × ₹ 500 = ₹ 1,00,000. Profit: ₹ 26,000 + ₹ 1,00,000 = ₹ 1,26,000.',
    explanation: 'The profit would rise from ₹ 26,000 to ₹ 1,26,000. The goods and the discount have not changed. Only the habit of ordering has.',
    choices: [
      ['₹ 76,000', 'Took the cost of the 100 orders that remain as the saving.', '200 orders would no longer be needed, and each saves ₹ 500.', 'key'],
      ['₹ 1,76,000', 'Took the cost of all 300 orders as saved.', '100 orders would still have to be handled.'],
      ['₹ 78,000', 'Multiplied the present profit by three.', 'Profit does not follow order size in this way. Count the orders saved.'],
      '₹ 1,26,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The order desk of the example improves its forms and now needs less time for each order. It handles the same 1,600 orders with the same staff. What happens to the profit of the firm this year?',
    hints: ['Has anything stopped being paid?'],
    working: 'The pay of ₹ 9,00,000 is the same. The orders use less of the time paid for, so more of it is unused.',
    explanation: 'Profit does not change yet. Used capacity has turned into unused capacity, and the gain comes when the free time is put to use or given up.',
    choices: [
      ['It rises by the value of the time saved', 'Took time saved for money saved.', 'The staff are paid as before. Nothing is saved until their free time is used.', 'key'],
      'It stays the same until the free time is used or given up',
      ['It falls, because the cost of unused capacity rises', 'Read a change of label as a loss.', 'More of the pay is now shown as unused, but the total paid is the same.'],
      ['It rises by the pay of one member of staff', 'Assumed that a post had been cut.', 'The desk still has the same staff.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Same sales, different customers**',
      'Two customers each buy notebooks with a list price of ₹ 10,00,000 a year. One sends 20 orders. The other sends 300, many of them urgent. The sales report shows them side by side as equals. Are they?',
      '',
      'Activity costs answer such questions. The last topic used them to cost **products**. Here they help to decide and to manage:',
      '- **Prices and product range.** What must a small special order pay for? Is a product worth keeping?',
      '- **Customers and channels.** Who earns money for the firm after all the work of serving them?',
      '- **Better work.** Which activities could be stopped, or done in less time?',
      '- **Budgets.** What will next year’s plan really need?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two customers of Kiran Stationers',
    md: [
      `The goods cost ${KIRAN.goods}% of the list price. It costs ${r(rates.order)} to handle an order, ${r(rates.urgent)} more if it is urgent, and ${r(rates.visit)} to visit a customer.`,
      '',
      `The corner shops get the smaller discount, so their goods show the better margin. But they cost ${r(toServe(shops))} to serve, and leave only ${r(margin(shops) - toServe(shops))}. The school group leaves ${r(margin(schools) - toServe(schools))}.`,
      '',
      'Should the firm turn the shops away? Not yet. The loss of profit comes from **how** they order. Fewer and larger orders, or a charge for urgent ones, would mend most of it.',
    ].join('\n'),
    table: {
      caption: 'Profit from each customer for a year',
      head: ['Particulars', 'School group (₹)', 'Corner shops (₹)'],
      rows: [
        ['Sales at list price', n(KIRAN.list), n(KIRAN.list)],
        ['Less: Discount, 10% and 4%', n(100_000), n(40_000)],
        ['Less: Cost of goods', n(700_000), n(700_000)],
        ['Margin on goods', n(margin(schools)), n(margin(shops))],
        ['Less: Handling 20 and 300 orders', n(schools.orders * rates.order), n(shops.orders * rates.order)],
        ['Less: Urgent delivery of 60 orders', n(0), n(shops.urgent * rates.urgent)],
        ['Less: 4 and 24 visits', n(schools.visits * rates.visit), n(shops.visits * rates.visit)],
        ['Profit from the customer', n(margin(schools) - toServe(schools)), n(margin(shops) - toServe(shops))],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Four ways to cut the cost of activities',
      head: ['Way', 'What it means', 'Example'],
      rows: [
        ['Eliminate', 'Stop work that adds no value', 'Good suppliers, so that goods received need no inspection'],
        ['Select', 'Choose the design or method that needs less activity', 'A design with one set-up in place of three'],
        ['Reduce', 'Do the same work with less time or fewer resources', 'Clamps that cut set-up time from 90 to 25 minutes'],
        ['Share', 'Let one activity serve several products', 'The same screw in every model'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Capacity: used and unused**',
      'The order desk of Kiran Stationers costs ₹ 9,00,000 a year in pay. Each order also uses ₹ 50 of stationery. The staff could handle 2,000 orders a year, after rests and training. That is the **practical capacity**.',
      '',
      `So an order costs ₹ 9,00,000 ÷ 2,000 + ₹ 50 = ${r(DESK.rate)}. This year the desk handled 1,600 orders. Work done cost 1,600 × ₹ 500 = ${r(DESK.usedCost)}. The other 400 orders’ worth of pay, 400 × ₹ 450 = ${r(DESK.unusedCost)}, is the **cost of unused capacity**.`,
      '',
      'If the firm divided all the cost by 1,600 orders, idle time would hide in the rate. The rate would go up when sales fell. Prices based on it would drive away more buyers.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Activity based budgeting: costing turned round',
    steps: [
      { title: 'Plan the output', md: 'Kiran Stationers plans 4,80,000 notebooks, in runs of 800.' },
      { title: 'Work out the activities', md: '4,80,000 ÷ 800 = 600 set-ups. Each takes 5 hours, so 3,000 set-up hours are needed.' },
      { title: 'Work out the resources', md: 'One setter gives 1,600 hours a year. 3,000 ÷ 1,600 is a little under 2, so **2 setters** are needed. People come in whole numbers.' },
      { title: 'Put money to it', md: '2 × ₹ 2,40,000 of pay + 600 × ₹ 100 of materials = ₹ 5,40,000.' },
      { title: 'Ask what could change', md: 'Runs of 1,600 would need 300 set-ups, 1,500 hours and 1 setter: ₹ 2,70,000. A budget of “last year plus 5%” would never have shown this.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is the cost charged not the same as the cost saved?**',
      'Because many activity costs are **committed**. If the corner shops left, Kiran Stationers would handle 300 orders fewer. But the pay of the order desk would go on until a post was cut or the time was used for other work. Only the stationery would stop at once.',
      '',
      'So use activity rates to see **what a product or customer uses**, to set prices, and to look for better ways over a longer time. Before you drop a product or a customer, ask a second question: **which costs would really end, and what else would be lost?**',
      '',
      'Not all work that adds no value can be stopped, either. Tax returns bring customers nothing, but the law requires them. Then the aim is to do the work well and cheaply.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Activity cost and price', 'A price for a special order must cover its own set-ups, inspections and design, spread over the units of that order.', '₹ 26,400 of activities for 400 units adds ₹ 66 to each.', 'Quoting on material and labour plus an average overhead rate.'),
  card('c1', 'Dropping a product with a loss', 'Compare the margin that would be lost with the costs that would really end.', 'Rent shared among products goes on without the product.', 'Taking the loss shown as the saving.'),
  card('c1', 'Profit as a percentage of price', 'Price = cost ÷ (100% − profit %).', 'Cost ₹ 633, profit 25% of price: ₹ 844.', 'Adding 25% to the cost, which gives only 20% of the price.'),
  card('c2', 'Customer profitability analysis', 'Sales less discount and cost of goods, less the activities the customer caused.', 'Margin ₹ 2,60,000 − cost to serve ₹ 2,34,000 = ₹ 26,000.', 'Ranking customers by sales.'),
  card('c2', 'What makes a customer costly to serve?', 'Many small orders, urgent deliveries, returns, special packing and frequent visits.', '300 orders of ₹ 3,200 cost more to handle than 20 of ₹ 48,000.', 'Looking at the discount only.'),
  card('c3', 'First steps with a customer who causes a loss', 'Change the cause: larger orders, a charge for urgent delivery, orders by computer, a smaller discount.', 'From 300 orders to 100: ₹ 1,00,000 less order cost.', 'Ending the sales at once.'),
  card('c3', 'Order size that breaks even', 'Margin on the yearly quantity, less yearly visits, ÷ cost of an order = orders that can be paid for. Then units ÷ orders.', '1,400 units; 40 orders can be paid for; 35 units in each.', 'Forgetting the yearly visits.'),
  card('c4', 'Value-added activity', 'Work that customers would pay for, or would miss if it were gone.', 'Painting a cooker; teaching a class.', 'Judging by what the work costs the firm.'),
  card('c4', 'Non-value-added activity', 'Work that adds cost but nothing the customer wants: moving, waiting, rework, double entry.', 'Counting stock again because the records are wrong.', 'Thinking that all of it can be stopped at once.'),
  card('c5', 'Activity based management', 'Using activity costs to do the same work better, or to choose better products, customers and methods.', 'Quicker set-ups are an operating step; a smallest order size is a strategic one.', 'Thinking that the method itself cuts cost.'),
  card('c5', 'Four ways to cut activity cost', 'Eliminate, select, reduce, share.', 'Common screws in all models: sharing.', 'Mixing up “select” (another way) and “reduce” (the same way, done faster).'),
  card('c6', 'Practical capacity', 'What can be done after normal rests, repairs and training, often about 80% to 85% of the time paid for.', '80% of 2,900 invoices = 2,320.', 'Using the time paid for, or the work that happened to be done.'),
  card('c6', 'Cost of unused capacity', 'Committed cost ÷ practical capacity × units not used.', '₹ 450 × 400 orders = ₹ 1,80,000.', 'Adding flexible cost, which was never spent on work not done.'),
  card('c7', 'Activity based budgeting', 'From planned output to driver quantities, then to resources, then to money.', '600 set-ups → 3,000 hours → 2 setters → ₹ 4,80,000.', 'Adding a percentage to last year.'),
  card('c7', 'Activity cost over-recovered', 'Products were charged more than was spent: actual driver units × budgeted rate is above the actual cost.', '26 × ₹ 380 = ₹ 9,880 against ₹ 10,600: under-recovered by ₹ 720.', 'Comparing the actual cost with the budget.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A wholesaler ranks its customers by gross margin, that is, sales less cost of goods. Which customer is most likely to be ranked too high?',
    hints: ['Which cost comes after gross margin?'],
    working: 'Gross margin leaves out orders, deliveries, visits and returns. The customer who causes most of them, for the same sales, looks better than the truth.',
    explanation: 'The one who sends many small orders and often returns goods.',
    choices: [
      ['One who buys a few costly goods in one yearly order', 'Chose the customer who is cheapest to serve.', 'One order and one delivery cost little, so gross margin tells nearly the whole story.', 'key'],
      'One who sends many small orders and often returns goods',
      ['One who gets no discount and collects the goods', 'Overlooked that this customer causes no delivery cost.', 'There is little cost to serve that the ranking could miss.'],
      ['One who buys goods with a low margin once a month', 'Looked at the margin, which the ranking already shows.', 'A low margin puts the customer low. It is not a cost that has been missed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A works spends ₹ 6,00,000 a year on moving materials. A manager asks the accounts office to spread this cost more fairly over products. A second manager wants to know why materials are moved at all. Which manager is practising activity based management?',
    hints: ['Whose question can make the ₹ 6,00,000 smaller?'],
    working: 'The first question divides the cost in another way. The second looks for the cause and may remove the work.',
    explanation: 'The second. Managing activities means acting on the work and its cause, not only on how its cost is shared.',
    choices: [
      ['The first, because a fair charge lowers the cost', 'Mixed up sharing a cost and saving it.', 'However it is shared, the ₹ 6,00,000 is still spent.', 'key'],
      ['Both, because both deal with the cost of an activity', 'Did not separate costing from managing.', 'The first manager improves product cost only. That is activity based costing.'],
      'The second, because the question goes to the cause of the work',
      ['Neither, because moving materials adds no value', 'Turned the reason round.', 'Work that adds no value is just what activity based management looks at first.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An order desk costs ₹ 9,00,000 a year in pay and can handle 2,000 orders. It handled 1,600 last year and 1,200 this year. The accountant sets the rate for each year as pay ÷ orders handled, and sales staff add it to the price of each order. What is likely to happen?',
    hints: ['Work out the two rates.'],
    working: 'Last year ₹ 9,00,000 ÷ 1,600 = ₹ 562.50. This year ₹ 9,00,000 ÷ 1,200 = ₹ 750. On practical capacity it is ₹ 450 in both years.',
    explanation: 'The rate jumps although each order takes the same work. Higher prices may drive more customers away, and the rate climbs again.',
    choices: [
      ['Prices fall, because fewer orders need less work', 'Expected fixed pay to follow the orders.', 'The pay stays at ₹ 9,00,000 and is spread over fewer orders.', 'key'],
      ['Nothing changes, because the pay is the same in both years', 'Looked at the total and not at the rate.', 'The same total over fewer orders gives a higher rate for each.'],
      ['The firm finds its true cost for each order', 'Trusted a rate that holds idle time.', 'Part of the ₹ 750 pays for orders that never came. The work on one order still costs ₹ 450.'],
      'Prices rise as orders fall, and may drive more customers away',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Next year a firm plans the same output as this year, but in batches twice as large. The head of the set-up section asks for this year’s budget plus 6% for higher pay. What would an activity based budget show?',
    hints: ['What drives set-up work?'],
    working: 'Set-ups = output ÷ batch size. With batches twice as large, half as many set-ups are needed.',
    explanation: 'That only about half the set-ups are needed, so the section should need fewer people or have time for other work.',
    choices: [
      'That half as many set-ups are needed, so the request is too high',
      ['That the request is right, as output is the same', 'Tied set-ups to output.', 'Set-ups follow the number of batches, and that number halves.', 'key'],
      ['That twice as many set-ups are needed, so the request is too low', 'Turned the effect of batch size round.', 'Larger batches mean fewer of them for the same output.'],
      ['That only the 6% should be refused', 'Looked at the increase and took the base for granted.', 'The base itself rests on twice as many set-ups as are planned.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'Product K earns ₹ 80,000 after material and labour. Activity rates charge it with ₹ 1,10,000, of which ₹ 45,000 would end this year if K were dropped. The rest is pay of staff who have no other work in sight. What do the figures say about dropping K this year?',
    hints: ['What is lost, and what is saved, this year?'],
    working: 'Lost: ₹ 80,000. Saved this year: ₹ 45,000. Profit would fall by ₹ 35,000.',
    explanation: 'Profit would fall by ₹ 35,000 this year, although K shows a loss of ₹ 30,000. K should be looked at again when the staff can be moved.',
    choices: [
      ['Profit would rise by ₹ 30,000', 'Took the loss shown as the gain from dropping K.', '₹ 65,000 of the activity cost would go on this year.', 'key'],
      ['Profit would rise by ₹ 45,000', 'Counted the saving and forgot what K earns.', 'The ₹ 80,000 after material and labour would be lost.'],
      'Profit would fall by ₹ 35,000',
      ['Profit would fall by ₹ 80,000', 'Forgot the cost that would end.', '₹ 45,000 of activity cost would be saved.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: same sales, different customers'),
  cardsLevel(T, 2, 'Cards: customers, value and capacity'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['C31.pick-by-value', 'C31.tf-value-added', 'C31.name-the-use-of-activity-costs', 'C31.true-of-customer-profit'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['C31.cost-of-serving-a-customer', 'C31.net-saving-from-less-rework', 'C31.cost-of-unused-capacity'],
  }),
  questionLevel(T, 5, 'guided', 'Customers, orders and prices', 8, 0.7, {
    templateIds: ['C31.profit-from-a-customer', 'C31.order-size-that-breaks-even', 'C31.price-for-a-special-order', 'C31.budget-of-the-purchase-office'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Managing activities', 10, 0.7, {
    templateIds: ['C31.which-way-to-cut-activity-cost', 'C31.what-to-do-with-a-customer', 'C31.statements-on-capacity', 'C31.true-of-activity-budgets'],
    handwrittenIds: hwIds(T, 2, 4),
  }),
  questionLevel(T, 7, 'medium', 'Figures for decisions', 10, 0.7, {
    templateIds: ['C31.profit-from-a-customer', 'C31.order-size-that-breaks-even', 'C31.price-for-a-special-order', 'C31.budget-of-the-purchase-office', 'C31.activity-cost-over-or-under-recovered'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Customer profitability analysis', definition: 'Finding what is earned from each customer after the cost of serving that customer.' },
  { term: 'Cost to serve', definition: 'The cost of the orders, deliveries, visits, returns and other work that a customer causes.' },
  { term: 'Distribution channel', definition: 'A way of reaching buyers, such as shops, distributors or a website.' },
  { term: 'Value-added activity', definition: 'Work that customers would pay for or would miss.' },
  { term: 'Non-value-added activity', definition: 'Work that adds cost but nothing that customers want.' },
  { term: 'Activity based management', definition: 'Using activity costs to improve work and to choose better products, customers and methods.' },
  { term: 'Activity based budgeting', definition: 'Building a budget from planned output, the activities it needs and the resources they need.' },
  { term: 'Practical capacity', definition: 'The work that can be done after normal rests, repairs and training.' },
  { term: 'Unused capacity', definition: 'Capacity that has been paid for but not used.' },
  { term: 'Committed cost', definition: 'Cost of resources paid for ahead of their use, such as the pay of permanent staff.' },
  { term: 'Flexible cost', definition: 'Cost of resources bought as they are needed, such as fuel or packing material.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M2',
    unitTitle: 'Activity based costing',
    title: 'Activity based costing in decisions',
    summary:
      'Activity costs in prices and in dropping a product, customer and channel profitability, value-added and non-value-added work, activity based management, the cost of used and unused capacity, and activity based budgeting.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
