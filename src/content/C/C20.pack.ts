/**
 * C20 Joint products and by-products: the topic pack. The split-off point, joint cost shared by
 * quantity, points, sales value, net realisable value and constant margin, by-products and their
 * treatment, the reverse cost method, and the choice to sell or to process further.
 */
import { apportion, constantMargin, furtherGain, netRealisable, reverseCost } from '@/engine/costing/joint';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C20';

const concepts: Concept[] = [
  { id: 'c1', title: 'One process, several products', oneLiner: 'Up to the split-off point the products share one cost; after it, each has its own.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Sharing by quantity or points', oneLiner: 'Each kilogram bears the same cost, or units are first weighted by points.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'Sharing by sales value at split-off', oneLiner: 'A product that can earn more at split-off bears more of the joint cost.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Sharing by net realisable value', oneLiner: 'Final sales less all later costs stands in for a value at split-off.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Equal margins, and what sharing shows', oneLiner: 'Any basis gives the same total profit; it moves cost between products and into their stock.', links: ['c3', 'c8'] },
  { id: 'c6', title: 'By-products and their treatment', oneLiner: 'Usually the net realisable value of the by-product is taken off the joint cost.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'The reverse cost method', oneLiner: 'Work back from the sales of a by-product to the joint cost it can bear.', links: ['c6', 'c4'] },
  { id: 'c8', title: 'Sell now or process further', oneLiner: 'Process further if extra sales are more than extra cost; leave the joint cost out.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Sona Mills crushes oilseeds: 4,000 kg of oil, 6,000 kg of cake and a little husk. */
export const MILL = { spent: 248_000, husk: { kg: 1000, price: 9, pack: 1 } } as const;
export const HUSK = MILL.husk.kg * (MILL.husk.price - MILL.husk.pack);
export const JOINT = MILL.spent - HUSK;
export const OIL = { kg: 4000, atSplit: 45, final: 61, after: 32_000 } as const;
export const CAKE = { kg: 6000, atSplit: 20, final: 26, after: 48_000 } as const;
const products = [OIL, CAKE];
export const SPLIT = products.map((p) => p.kg * p.atSplit) as [number, number];
export const FINAL = products.map((p) => ({ sales: p.kg * p.final, after: p.after }));
export const NRV = FINAL.map(netRealisable) as [number, number];
const pair = (xs: readonly number[]) => xs.map((x) => Math.round(x * 100) / 100) as [number, number];
export const BY_KG = pair(apportion(JOINT, products.map((p) => p.kg)));
export const BY_SALES = pair(apportion(JOINT, SPLIT));
export const BY_NRV = pair(apportion(JOINT, NRV));
export const MARGIN = constantMargin(JOINT, FINAL);
export const BY_MARGIN = pair(MARGIN.shares);
export const PROFIT = NRV[0] + NRV[1] - JOINT;
export const GAINS = FINAL.map((f, i) => furtherGain(SPLIT[i] as number, f)) as [number, number];
export const BEST = PROFIT + Math.max(0, -GAINS[1]);
/** Husk by the reverse cost method, with a usual profit of 10% of sales. */
export const HUSK_REVERSE = reverseCost(9000, 900, 0, 1000);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => r(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: `Sold at split-off, the cake brings in ${r(SPLIT[1])}. Shared by quantity, it bears ${r(BY_KG[1])} of joint cost and shows a loss. What should the mill make of this loss?`,
    hints: ['Can the mill crush the seed without getting cake?'],
    working: `The loss comes from giving a cheap kilogram the same cost as a dear one. If the cake were thrown away, the mill would lose ${r(SPLIT[1])} and save no joint cost.`,
    explanation: 'It comes from the basis of sharing. The cake still brings in money that costs nothing extra.',
    choices: [
      ['It should stop making cake', 'Took a shared cost for a cost that can be saved.', 'Cake comes out with the oil. The joint cost would stay as it is.', 'key'],
      'It comes from the basis of sharing, and cake is still worth selling',
      ['It should raise the price of cake until the loss is gone', 'Let a way of sharing cost set the price.', 'Buyers pay what cake is worth to them, whatever cost it is given.'],
      ['It should charge the loss to the oil as an abnormal loss', 'Took the result of a method for a real loss.', 'No cost was wasted. The mill as a whole earns a profit.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: `A buyer now offers ${r(29)} a kg for the finished feed made from the cake, in place of ${r(CAKE.final)}. Should the mill process the cake?`,
    hints: ['Compare extra sales with the later cost of the cake.'],
    working: `Extra sales: ${n(CAKE.kg)} × (${r(29)} − ${r(CAKE.atSplit)}) = ${r(54_000)}. Later cost: ${r(CAKE.after)}. Gain: ${r(6000)}.`,
    explanation: `Yes. It now gains ${r(6000)} by processing the cake.`,
    choices: [
      [`No, as it loses ${r(12_000)}`, 'Used the old price.', 'At ₹ 29 the extra sales are ₹ 54,000, not ₹ 36,000.', 'key'],
      [`Yes, as it gains ${r(54_000)}`, 'Left out the later cost.', 'Processing costs ₹ 48,000.'],
      `Yes, as it gains ${r(6000)}`,
      ['It depends on the joint cost borne by the cake', 'Brought the joint cost into the choice.', 'The joint cost is the same whether the cake is processed or not.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One cost, many products**',
      'Sona Mills crushes oilseeds. Out come oil, cake for cattle and a little husk. No one can crush seed for oil alone, and no one can say which part of the crushing was for the cake. All the cost up to the point where they part is **joint cost**, and that point is the **split-off point**. What is spent after it, such as refining the oil, belongs to one product and is charged there.',
      '',
      'Oil and cake both bring in a large part of the sales, so they are **joint products**. Husk brings in little and comes out by the way, so it is a **by-product**. Do not mix these up with **co-products**, which a firm makes side by side but could also make separately, such as tables and chairs. A process may split more than once: one product leaves early, and the rest goes on.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Bases for sharing joint cost',
      head: ['Basis', 'Each product bears cost by', 'Use it when', 'Weak point'],
      rows: [
        ['Physical quantity, or average cost of a unit', 'Weight, volume or number', 'Products are alike in value and in unit', 'A cheap, heavy product may show a loss'],
        ['Points', 'Output × points for a unit', 'Units differ in size, time or care', 'The points are a matter of judgement'],
        ['Sales value at split-off', 'Output × price at split-off', 'There is a market price at split-off', 'Not every product can be sold there'],
        ['Net realisable value', 'Final sales − all later costs', 'Products need more work before sale', 'Rests on estimates of later costs'],
        ['Constant gross margin', 'Sales − equal margin − later cost', 'The question asks for equal margins', 'Hides which product really earns more'],
        ['Variable cost by quantity, fixed cost by contribution', 'Output, then sales − share of variable cost', 'Joint cost is split into variable and fixed', 'A product that contributes nothing bears no fixed cost'],
        ['Technical estimate', 'What experts judge fair', 'A product is used inside and has no price', 'Hard to check from outside'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Sona Mills',
    md: [
      `Crushing cost ${r(MILL.spent)}. Husk of ${n(MILL.husk.kg)} kg sells at ${r(MILL.husk.price)} after packing at ${r(MILL.husk.pack)}, so its net realisable value is ${r(HUSK)}. That is taken off, and **${r(JOINT)}** is left for oil and cake.`,
      '',
      `Oil: ${n(OIL.kg)} kg, worth ${r(OIL.atSplit)} a kg at split-off. Refined for ${r(OIL.after)}, it sells at ${r(OIL.final)}. Cake: ${n(CAKE.kg)} kg, worth ${r(CAKE.atSplit)} at split-off. Made into feed for ${r(CAKE.after)}, it sells at ${r(CAKE.final)}.`,
      '',
      `For the equal margin: final sales ${r(400_000)} less all cost ${r(JOINT + OIL.after + CAKE.after)} leaves ${r(PROFIT)}, or 20%. Oil must then cost 80% of ${r(FINAL[0]!.sales)} = ${r(195_200)}, and ${r(OIL.after)} of that is refining.`,
    ].join('\n'),
    table: {
      caption: `The same joint cost of ${r(JOINT)} on four bases`,
      head: ['Basis', 'Ratio, oil : cake', 'Oil ₹', 'Cake ₹'],
      rows: [
        ['Quantity', `${n(OIL.kg)} : ${n(CAKE.kg)}`, ...BY_KG.map(n)],
        ['Sales value at split-off', `${n(SPLIT[0])} : ${n(SPLIT[1])}`, ...BY_SALES.map(n)],
        ['Net realisable value', `${n(NRV[0])} : ${n(NRV[1])}`, ...BY_NRV.map(n)],
        ['Constant gross margin of 20%', 'worked back from sales', ...BY_MARGIN.map(n)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why share the joint cost at all?**',
      `If both products are processed and sold, the mill earns ${r(PROFIT)} on every one of the four bases. Sharing adds no profit. It is needed to put a value on **stock**, to set some regulated prices and to report the cost of each product. It is a poor guide to anything else. A loss on cake may only be a sign of the basis chosen.`,
      'The cost accounting standard on joint costs, **CAS 19**, names physical units, net realisable value at split-off and technical estimates. By-products are valued at net realisable value or by technical estimate, and that value is adjusted against the joint cost. The basis used has to be disclosed. Exam problems also ask for points, sales value, contribution or an equal margin, so follow the question.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'By-products: four treatments, with husk that sells for ₹ 9,000 and costs ₹ 1,000 to pack',
      head: ['Treatment', 'What happens', 'Joint cost left for the main products'],
      rows: [
        ['Net realisable value taken off cost (most used)', `${r(HUSK)} is credited to the process`, r(MILL.spent - HUSK)],
        ['Other income', `${r(HUSK)} goes to the Costing Profit and Loss Account`, r(MILL.spent)],
        ['Added to main sales', `Sales go up by ${r(HUSK)}; cost does not change`, r(MILL.spent)],
        ['Reverse cost, usual profit 10% of sales', `9,000 − 900 − 1,000 = ${r(HUSK_REVERSE)} is borne by the husk`, r(MILL.spent - HUSK_REVERSE)],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Sell at split-off or process further?',
    steps: [
      { title: 'Forget the joint cost', md: 'It has been spent. It is the same under both plans.' },
      { title: 'Find the extra sales', md: `Final sales − sales at split-off. Oil: ${r(FINAL[0]!.sales)} − ${r(SPLIT[0])} = ${r(64_000)}. Cake: ${r(FINAL[1]!.sales)} − ${r(SPLIT[1])} = ${r(36_000)}.` },
      { title: 'Take off the extra cost', md: `Only cost that arises because of processing. Oil: ${r(64_000)} − ${r(OIL.after)} = gain of **${r(GAINS[0])}**. Cake: ${r(36_000)} − ${r(CAKE.after)} = loss of **${r(-GAINS[1])}**.` },
      { title: 'Decide product by product', md: `Refine the oil and sell the cake as it is. Profit rises from ${r(PROFIT)} to **${r(BEST)}**.` },
      { title: 'Watch the fixed costs', md: 'A share of rent or of fixed selling expenses does not go away if a product is sold at split-off. Leave such a share out, unless the question says that it is saved.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Working backwards: the reverse cost method**',
      'Some problems give the usual profit of each by-product and ask for its joint cost. Start from its sales. Take off the profit, its selling expenses and its costs after split-off. What is left is the joint cost it can bear. The main product bears the rest.',
      '',
      'Read the profit percentage with care: 25% of **sales** and 25% of **cost** are not the same. On sales of ₹ 10,000 they are ₹ 2,500 and ₹ 2,000.',
      '',
      'The same road works for the whole firm if the joint cost is not given. Say total sales are ₹ 5,00,000, profit is 25% on cost and costs after split-off are ₹ 60,000. Total cost is ₹ 5,00,000 ÷ 125% = ₹ 4,00,000, so the joint cost was ₹ 3,40,000.',
      '',
      'If a by-product is used inside the works, for instance husk burnt as fuel, value it at the price of the fuel it saves.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What are joint products?', 'Two or more products that come out of one process together, each with a high value.', 'Cream and skimmed milk.', 'Calling a product of small value a joint product.'),
  card('c1', 'Split-off point', 'The point in a common process at which the products can be told apart. Cost up to it is joint cost.', 'The press, where oil and cake part.', 'Sharing out cost that arises after it.'),
  card('c1', 'Joint product and co-product', 'Joint products must come out together. Co-products are made by the same firm but can be made separately.', 'Oil and cake against tables and chairs.', 'Using the two words for the same thing.'),
  card('c2', 'Joint cost by physical quantity', 'Joint cost × output of the product ÷ total output. Each unit bears the same cost.', `${r(JOINT)} over 10,000 kg: ₹ 24 a kg.`, 'Adding kilograms to litres.'),
  card('c2', 'Joint cost by points', 'Share on output × points for a unit.', '2,000 kg at 3 points and 1,000 kg at 4 points: 6 : 4.', 'Sharing on the points alone.'),
  card('c2', 'Joint cost split into variable and fixed', 'Share the variable part on quantity. Share the fixed part on contribution: sales value less the share of variable cost.', 'Contributions of ₹ 30,000 and ₹ 10,000: fixed cost 3 : 1.', 'Sharing the fixed part on sales value.'),
  card('c3', 'Joint cost by sales value at split-off', 'Joint cost × (output × split-off price) ÷ total of these values.', `${n(SPLIT[0])} : ${n(SPLIT[1])} gives ${r(BY_SALES[0])} and ${r(BY_SALES[1])}.`, 'Sharing on price for a unit and forgetting quantity.'),
  card('c4', 'Net realisable value of a joint product', 'Final sales value − further processing cost − selling cost.', `${r(FINAL[0]!.sales)} − ${r(OIL.after)} = ${r(NRV[0])}.`, 'Leaving out selling cost.'),
  card('c4', 'Total cost of a joint product after processing', 'Its share of joint cost + its own cost after split-off.', `Oil: ${r(BY_NRV[0])} + ${r(OIL.after)} = ${r(BY_NRV[0] + OIL.after)}.`, 'Stopping at the share of joint cost.'),
  card('c5', 'Constant gross margin method', 'Find the margin of all products together. From each product’s sales take off that margin and its later cost; the rest is its joint cost.', `Oil: ${n(FINAL[0]!.sales)} − 20% − ${n(OIL.after)} = ${r(BY_MARGIN[0])}.`, 'Forgetting to take off the later cost.'),
  card('c5', 'What does the basis of sharing change?', 'The cost and profit shown for each product, and the value of its stock. Not the total profit when all output is sold.', `${r(PROFIT)} on every basis at Sona Mills.`, 'Dropping a joint product because it shows a loss after sharing.'),
  card('c5', 'Which bases does CAS 19 name for joint products?', 'Physical units, net realisable value at split-off, and technical estimates. The basis must be disclosed.', 'A note in the cost statement gives the basis.', 'Thinking that the standard fixes one basis for all.'),
  card('c6', 'Usual treatment of a by-product', 'Take its net realisable value off the joint cost.', `${r(MILL.spent)} − ${r(HUSK)} = ${r(JOINT)}.`, 'Taking off its full selling price.'),
  card('c6', 'Other treatments of a by-product', 'Show it as other income, add it to the sales of the main product, or give it a cost by the reverse cost method.', 'Husk money credited to the Costing Profit and Loss Account.', 'Mixing two treatments, so that it is counted twice.'),
  card('c7', 'Reverse cost method for by-products', 'Sales − usual profit − selling expenses − cost after split-off = joint cost borne.', `₹ 9,000 − ₹ 900 − ₹ 1,000 = ${r(HUSK_REVERSE)}.`, 'Leaving the profit in.'),
  card('c7', 'Joint cost when it is not given', 'Total sales − total profit − all costs after split-off, selling costs included.', 'Sales ₹ 5,00,000, profit 25% on cost, later costs ₹ 60,000: ₹ 4,00,000 − ₹ 60,000 = ₹ 3,40,000.', 'Taking a profit on cost as a percentage of sales.'),
  card('c8', 'Rule for processing further', 'Process if final sales − sales at split-off is more than the extra cost of processing.', `Oil: ${r(64_000)} against ${r(OIL.after)}.`, 'Bringing in the share of joint cost.'),
  card('c8', 'Least price for a product processed further', 'Price at split-off + extra cost of processing for a unit.', 'Split-off ₹ 20, extra cost ₹ 8: at least ₹ 28.', 'Adding the extra cost to the joint cost of a unit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'For years a rice mill sold its bran for a little money. Now bran oil is in demand, and bran brings in 35% of the mill’s sales. How should the mill treat bran from now on?',
    hints: ['What separates a by-product from a joint product?'],
    working: 'Bran still comes out of the same process, but its value is no longer small.',
    explanation: 'As a joint product, which bears a share of the joint cost.',
    choices: [
      ['As a by-product, since it always was one', 'Went by the past and not by value.', 'The line between the two depends on value, and that has changed.', 'key'],
      ['As a co-product, since it is sold on its own', 'Mixed up joint products and co-products.', 'Bran cannot be made without milling the rice.'],
      'As a joint product, which bears a share of joint cost',
      ['As scrap, at its sale value', 'Took a valuable product for a leftover.', 'It brings in more than a third of the sales.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm changes its basis of sharing joint cost from quantity to net realisable value. The dear product now bears more. At the year end the firm holds stock of the dear product only. There was no opening stock. What happens to the profit of the year?',
    hints: ['How much cost now goes into the closing stock?'],
    working: 'Each unit of the dear product carries more cost, so closing stock is higher. More cost is carried forward, and the cost of sales falls.',
    explanation: 'It is higher, because more of the joint cost is carried forward in stock.',
    choices: [
      ['It stays the same, as sharing never changes total profit', 'Forgot the closing stock.', 'That holds only if all the output is sold.', 'key'],
      ['It is lower, as the dear product now costs more', 'Looked at the product and not at the firm.', 'The dear product in stock carries its cost forward to the next year.'],
      ['It stays the same, as the later costs have not changed', 'Looked at a cost that does not matter here.', 'The joint cost held in stock has changed.'],
      'It is higher, as more joint cost goes into stock',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'At split-off a by-product can be sold for ₹ 41,000. Processed for ₹ 14,000, it sells for ₹ 57,000. If it is processed, the cost sheet also charges it with ₹ 4,000 of the firm’s fixed selling expenses, which do not change in total. What should the firm do?',
    hints: ['Which of these costs arises only because of processing?'],
    working: 'Extra sales ₹ 16,000 − extra cost ₹ 14,000 = gain of ₹ 2,000. The ₹ 4,000 is only a share of a fixed cost.',
    explanation: 'Process it and gain ₹ 2,000. The fixed selling expenses would be paid in any case.',
    choices: [
      ['Sell at split-off and save ₹ 2,000', 'Counted the share of fixed selling expenses.', 'These expenses do not change in total, so the choice does not save them.', 'key'],
      'Process it and gain ₹ 2,000',
      ['Process it and gain ₹ 16,000', 'Left out the cost of processing.', '₹ 14,000 has to be spent to earn the higher price.'],
      ['Sell at split-off and save ₹ 14,000', 'Looked only at the cost of processing.', 'Processing also adds ₹ 16,000 to sales.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A by-product sells for ₹ 30,000. Its costs after split-off are ₹ 9,000. It usually earns a profit of 25% of its **cost**. By the reverse cost method, how much joint cost does it bear?',
    hints: ['If cost is 100, what is the price?'],
    working: 'Total cost: ₹ 30,000 ÷ 125% = ₹ 24,000. Joint cost: ₹ 24,000 − ₹ 9,000 = ₹ 15,000.',
    explanation: '₹ 15,000. A profit of 25% on cost is 20% of the price, or ₹ 6,000.',
    choices: [
      ['₹ 13,500', 'Took the profit as 25% of sales.', 'The usual profit is given on cost.', 'key'],
      ['₹ 21,000', 'Left the profit out.', 'The method leaves the by-product its usual profit.'],
      '₹ 15,000',
      ['₹ 24,000', 'Stopped at the total cost.', 'Costs after split-off are ₹ 9,000 of this figure.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Product K sells for ₹ 80,000 after further work that costs ₹ 90,000. The buyer of the firm’s other joint product insists that K be taken away in finished form. On net realisable value, how much joint cost should K bear?',
    hints: ['Can K contribute anything towards the joint cost?'],
    working: 'Net realisable value of K: ₹ 80,000 − ₹ 90,000 = −₹ 10,000. It has nothing to bear joint cost with.',
    explanation: 'None. All the joint cost, and the shortfall of ₹ 10,000 on K, must be covered by the other product.',
    choices: [
      ['A share in the ratio of its sales of ₹ 80,000', 'Used final sales in place of net realisable value.', 'Later costs come off first, and here they are more than the sales.', 'key'],
      ['A share based on a net realisable value of ₹ 10,000', 'Dropped the minus sign.', 'K costs ₹ 10,000 more to finish than it brings in.'],
      ['Half of it, as there are two products', 'Shared the cost equally.', 'The basis is net realisable value, not the number of products.'],
      'None of it',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: oil, cake and a little husk'),
  cardsLevel(T, 2, 'Cards: joint cost and by-products'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C20.true-joint-products', 'C20.kind-of-output', 'C20.method-of-sharing-joint-cost', 'C20.matters-for-further-processing', 'C20.tf-joint-and-by-products'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Sharing the joint cost, step by step', 8, 0.7, {
    templateIds: ['C20.joint-cost-by-quantity', 'C20.joint-cost-by-points', 'C20.joint-cost-by-sales-value', 'C20.joint-cost-by-net-realisable-value', 'C20.constant-gross-margin-rate'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'By-products', 10, 0.7, {
    templateIds: ['C20.treatment-of-by-product', 'C20.joint-cost-after-by-product', 'C20.joint-cost-share-after-by-product', 'C20.by-product-by-reverse-cost'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Values, margins and choices', 10, 0.7, {
    templateIds: ['C20.net-realisable-value', 'C20.joint-cost-from-overall-profit', 'C20.true-sharing-joint-cost', 'C20.gain-from-further-processing', 'C20.least-price-after-processing', 'C20.joint-cost-by-net-realisable-value'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Joint products', definition: 'Products of high value that come out of one process together.' },
  { term: 'By-product', definition: 'A product of small value that comes out while something else is being made.' },
  { term: 'Co-products', definition: 'Products made by one firm that do not depend on one another and can be made separately.' },
  { term: 'Split-off point', definition: 'The point at which the products of a common process can be told apart.' },
  { term: 'Joint cost', definition: 'All the cost of a common process up to the split-off point.' },
  { term: 'Further processing cost', definition: 'Cost after split-off that one product alone causes.' },
  { term: 'Physical quantity method', definition: 'Sharing joint cost by weight, volume or number of units.' },
  { term: 'Points method', definition: 'Sharing joint cost on output weighted by points for each unit.' },
  { term: 'Net realisable value of a joint product', definition: 'Final sales value less all costs after split-off.' },
  { term: 'Constant gross margin method', definition: 'Sharing joint cost so that every product shows the same margin on sales.' },
  { term: 'Technical estimate', definition: 'A share of joint cost or a value fixed by the judgement of experts in the process.' },
  { term: 'Reverse cost method', definition: 'Finding the joint cost of a by-product by working back from its sales and usual profit.' },
  { term: 'CAS 19', definition: 'The cost accounting standard on joint costs.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M5',
    unitTitle: 'Methods of costing',
    title: 'Joint products and by-products',
    summary:
      'Joint products, by-products and co-products; the split-off point; joint cost shared by quantity, points, sales value at split-off, net realisable value and constant gross margin; what the cost accounting standard allows; four treatments of by-products, with the reverse cost method; and the choice to sell at split-off or to process further.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
