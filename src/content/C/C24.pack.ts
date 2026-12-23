/**
 * C24 Marginal costing in decisions: the topic pack. Relevant cost, key factor and product mix, make
 * or buy, special and export orders, closing for a time, dropping a product, choice of method, level
 * of output and replacement of a machine.
 */
import { bestMix, indifferencePoint } from '@/engine/costing/marginal';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C24';

const concepts: Concept[] = [
  { id: 'c1', title: 'Costs that matter to a choice', oneLiner: 'Count only what would be different: extra payments, costs saved and income given up. Money already spent never counts.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Key factor and product mix', oneLiner: 'When something is short, rank products by contribution per unit of it, and fill demand in that order.', links: ['c1'] },
  { id: 'c3', title: 'Make or buy', oneLiner: 'Compare the buying price with the costs that would stop, and count what the freed capacity could earn.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Special orders and export prices', oneLiner: 'The lowest price is the extra cost of the order, plus any contribution it pushes out.', links: ['c1', 'c2'] },
  { id: 'c5', title: 'Working on or closing for a time', oneLiner: 'Work on while contribution covers the fixed cost that closing would save.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Dropping a product', oneLiner: 'The firm loses the product’s contribution and saves only the fixed cost that belongs to it alone.', links: ['c1', 'c5'] },
  { id: 'c7', title: 'Choosing between two methods', oneLiner: 'Below the indifference point the lower fixed cost wins; above it, the lower variable cost.', links: ['c8'] },
  { id: 'c8', title: 'Level of output and replacement', oneLiner: 'Go on as long as extra revenue is above extra cost. An old machine’s book value plays no part.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Kosi Pumps: three pumps, 6,000 machine hours. */
export const PUMPS = [
  { name: 'Mini', price: 900, variable: 600, hours: 2, demand: 1000 },
  { name: 'Midi', price: 1500, variable: 1000, hours: 4, demand: 800 },
  { name: 'Maxi', price: 2600, variable: 1800, hours: 5, demand: 500 },
] as const;
export const HOURS = 6000;
const FIXED = 500_000;
const each = PUMPS.map((p) => p.price - p.variable);
const perHour = PUMPS.map((p, i) => (each[i] as number) / p.hours);
export const UNITS = bestMix(PUMPS.map((p, i) => ({ contribution: each[i] as number, factor: p.hours, demand: p.demand })), HOURS);
export const EARNED = UNITS.reduce((s, u, i) => s + u * (each[i] as number), 0);
export const POINT = indifferencePoint({ fixed: 40_000, variable: 30 }, { fixed: 100_000, variable: 22 });

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Kosi Pumps finds 200 more machine hours for the month. By how much can its profit rise, if fixed cost stays the same?',
    hints: ['Which pump still has buyers waiting?'],
    working: 'All the Maxi and Mini pumps that can be sold are already made. The new hours go to Midi: 200 × ₹ 125 = ₹ 25,000.',
    explanation: '₹ 25,000. Extra hours are worth what they earn on the last product in the mix, not on the best one.',
    choices: [
      ['₹ 32,000', 'Valued the hours at the best product, Maxi.', 'No more Maxi pumps can be sold.', 'key'],
      ['₹ 30,000', 'Valued the hours at Mini.', 'The demand for Mini is already met in full.'],
      '₹ 25,000',
      ['₹ 1,00,000', 'Took 200 units of Midi in place of 200 hours.', 'One Midi pump takes 4 hours, so 200 hours make 50 pumps.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The books charge fixed cost to the three pumps by machine hours, and Midi then shows a loss. The sales manager asks to drop it. The hours set free could not be used for the other two, and no fixed cost would stop. What would happen to the month’s profit?',
    conventions: ['Midi: 375 pumps are made, with a contribution of ₹ 500 each.'],
    hints: ['What does Midi bring in that would be lost?'],
    working: '375 × ₹ 500 = ₹ 1,87,500 of contribution would go, and nothing would be saved.',
    explanation: 'It would fall by ₹ 1,87,500. The loss in the books comes only from the way fixed cost is shared.',
    choices: [
      'It would fall by ₹ 1,87,500',
      ['It would rise by the loss shown for Midi', 'Took the loss in the books as money saved.', 'The fixed cost charged to Midi would fall on the other pumps.', 'key'],
      ['It would stay the same', 'Thought that Midi adds nothing because it shows a loss.', 'Midi pays ₹ 1,87,500 towards fixed cost.'],
      ['It would fall by ₹ 5,62,500', 'Took the whole sales value of Midi.', 'Its variable cost of ₹ 1,000 a pump would stop.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One question behind every choice**',
      'Kosi Pumps must decide many things this year: which pumps to make, whether to buy a part, whether to take a cheap order, whether to close in a slack month. Each time the same question helps: **what would be different?**',
      '',
      'Three kinds of figure answer it:',
      '- **extra payments** that the choice brings, and payments that it stops;',
      '- **extra income** that it brings;',
      '- **income given up**, such as contribution on goods that have to make way.',
      '',
      'Two kinds of figure never do. Money **already spent** (a sunk cost) is gone, whatever is decided. Costs that will be **paid anyway**, such as rent under a lease, are the same on both sides. A fixed cost does count when the choice changes it.',
      '',
      'Material in stock is a good test. If it is used all the time, a job costs the firm its price of **replacement**. If it has no other use, the job costs only what the stock could be **sold** for. What was paid for it does not matter in either case.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which pumps to make?',
    md: [
      `Kosi Pumps has only ${n(HOURS)} machine hours in a month. To make every pump that can be sold, it would need 7,700. Machine time is the **key factor**: the thing that holds output back.`,
      '',
      `Maxi brings the most per pump, and Midi more than Mini. But hours are what is short, so ask what an **hour** earns: Maxi ${r(perHour[2] as number)}, Mini ${r(perHour[0] as number)}, Midi ${r(perHour[1] as number)}. Fill demand in that order. Maxi takes 2,500 hours and Mini 2,000. The 1,500 hours left make ${n(UNITS[1] as number)} Midi pumps.`,
      '',
      `Contribution is ${r(EARNED)}. After fixed cost of ${r(FIXED)} the profit is ${r(EARNED - FIXED)}. If units already promised to a customer are lower in the ranking, make them first and rank for the hours that remain.`,
    ].join('\n'),
    table: {
      caption: 'The best mix for the month',
      head: ['Particulars', 'Mini', 'Midi', 'Maxi'],
      rows: [
        ['Price (₹)', ...PUMPS.map((p) => n(p.price))],
        ['Variable cost (₹)', ...PUMPS.map((p) => n(p.variable))],
        ['Contribution per pump (₹)', ...each.map(n)],
        ['Machine hours per pump', ...PUMPS.map((p) => String(p.hours))],
        ['Contribution per hour (₹)', ...perHour.map(n)],
        ['Rank', '2', '3', '1'],
        ['Pumps that can be sold', ...PUMPS.map((p) => n(p.demand))],
        ['Pumps to make', ...UNITS.map(n)],
        ['Contribution (₹)', ...UNITS.map((u, i) => n(u * (each[i] as number)))],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Five more choices for Kosi Pumps',
    steps: [
      { title: 'Make or buy a seal', md: 'Each year 10,000 seals are made at a variable cost of ₹ 45, or ₹ 62 with a share of fixed overhead. A supplier asks ₹ 52. Buying would cost 10,000 × (₹ 52 − ₹ 45) = ₹ 70,000 more, so **make**. The answer changes if fixed cost of its own could be saved, or if the space could earn more than ₹ 70,000 a year.' },
      { title: 'A special order', md: 'An exporter offers ₹ 700 each for 200 Mini pumps, with ₹ 20 of special packing. If hours are **free**, the order adds 200 × (₹ 700 − ₹ 600 − ₹ 20) = ₹ 16,000. If hours are **short**, its 400 hours must come from Midi at ₹ 125 an hour, a loss of ₹ 50,000. Then refuse. The lowest price would be ₹ 620 + 2 × ₹ 125 = ₹ 870.' },
      { title: 'A slack month', md: 'Fixed cost is ₹ 5,00,000 a month, and ₹ 2,00,000 of it goes on even if the works close. Closing saves ₹ 3,00,000. So work on if contribution is more than ₹ 3,00,000, even at a loss. In units, the **shut-down point** is the fixed cost saved ÷ contribution per unit. In rupees of sales, divide by the P/V ratio. Any cost of closing and opening again makes closing less attractive.' },
      { title: 'Two ways to finish a casing', md: `By hand: ₹ 40,000 a year and ₹ 30 a casing. By machine: ₹ 1,00,000 a year and ₹ 22 a casing. They cost the same at (₹ 1,00,000 − ₹ 40,000) ÷ (₹ 30 − ₹ 22) = ${n(POINT)} casings, the **indifference point**. Below it the hand method is cheaper, and above it the machine.` },
      { title: 'A new lathe', md: 'It costs ₹ 3,00,000 and saves ₹ 80,000 a year for 5 years. The old lathe stands at ₹ 1,50,000 in the books and would fetch ₹ 40,000. Saving ₹ 4,00,000, less net price of ₹ 2,60,000: better by ₹ 1,40,000. The book value plays no part. (Interest and tax are ignored here.)' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'How far should output go?',
    md: [
      'To sell more Mini pumps, the firm must cut the price of all of them. Take each step up as a choice of its own, and compare its **extra revenue** with its **extra cost** (differential cost). Variable cost is ₹ 600 a pump, and a second shift from 1,400 pumps on adds ₹ 20,000 of fixed cost.',
      'The first step adds ₹ 1,40,400 for ₹ 1,20,000. The next adds ₹ 86,600 for ₹ 1,40,000. Stop at 1,200 pumps, though sales are higher at 1,400.',
    ].join('\n'),
    table: {
      caption: 'Extra revenue against extra cost',
      head: ['Pumps', 'Price (₹)', 'Revenue (₹)', 'Extra revenue (₹)', 'Extra cost (₹)', 'Change in profit (₹)'],
      rows: [
        ['1,000', '900', '9,00,000', 'Start', 'Start', 'Start'],
        ['1,200', '867', '10,40,400', '1,40,400', '1,20,000', '20,400'],
        ['1,400', '805', '11,27,000', '86,600', '1,40,000', '(53,400)'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Which comparison for which choice',
      head: ['Choice', 'Compare', 'Do not forget'],
      rows: [
        ['Product mix', 'Contribution per unit of the key factor', 'Sales limits, and orders already promised'],
        ['Make or buy', 'Buying price with cost that would stop', 'Use of the freed space, quality and supply'],
        ['Special or export order', 'Price with extra cost of the order', 'Regular sales pushed out, duty refunds, effect on other buyers'],
        ['Work on or close', 'Contribution with fixed cost saved', 'Cost of closing and opening, loss of workers and customers'],
        ['Drop a product', 'Its contribution with fixed cost of its own', 'Other products it helps to sell, better use of its capacity'],
        ['Two methods', 'Total cost at the output expected', 'How sure the output is'],
        ['Replace a machine', 'Saving over its life with net price', 'Book value and past depreciation are left out'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is a price below full cost not a rule for every day?**',
      'With idle capacity, any price above the extra cost adds something towards fixed cost, so one order at a low price can help. But if all orders were priced in this way, nobody would pay the rent. Regular buyers may hear of the low price and ask for it too. Marginal pricing is for the odd order, a slack season, a separate market such as export, or a new product finding its feet. Over the years, prices must recover full cost and a profit.',
      'Figures also leave things out. A part bought from outside may come late, a closed plant may lose its best workers, and a dropped product may take its buyers along. Name such points after the figures.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Relevant cost', 'A future cost that differs between the choices. Extra payments, payments saved and income given up all count.', 'Overtime for a new order counts; the manager’s salary does not.', 'Leaving out every fixed cost by habit.'),
  card('c1', 'Sunk cost', 'Money already spent. No choice can bring it back, so it is left out.', 'The book value of an old machine; a study already paid for.', 'Refusing a good order because it does not “recover” past spending.'),
  card('c1', 'Material in stock: which price?', 'Used all the time: replacement price. No other use: what it could be sold for. Never the price once paid.', 'Bought at ₹ 47, now ₹ 61, scrap ₹ 26: use ₹ 61 or ₹ 26.', 'Using the purchase price.'),
  card('c2', 'Key factor (limiting factor)', 'The thing that is short and so limits output: sales, labour, machine time, material or money.', '6,000 machine hours when 7,700 are needed.', 'Assuming that it is always sales.'),
  card('c2', 'Ranking when one thing is short', 'Contribution per unit ÷ units of the key factor it takes. Highest first, up to the demand for each.', 'Mini ₹ 300 ÷ 2 h = ₹ 150; Midi ₹ 500 ÷ 4 h = ₹ 125.', 'Ranking by contribution per unit.'),
  card('c3', 'Make or buy: the rule', 'Buy if the price is below the cost that would stop, after counting what the freed capacity could earn.', 'Price ₹ 52 against variable cost ₹ 45: make.', 'Comparing the price with full cost.'),
  card('c3', 'Points beyond the figures in make or buy', 'Quality, steady supply, secrets of the design, the workers’ future, and whether the price will last.', 'One late delivery can stop the assembly line.', 'Giving only the figures in the answer.'),
  card('c4', 'Lowest price for a special order', 'Extra cost of the order. If capacity is full, add the contribution of the sales it pushes out.', '₹ 620 + 2 hours × ₹ 125 = ₹ 870.', 'Starting from the regular price.'),
  card('c4', 'Export below the home price', 'It can pay if there is spare capacity, the price is above extra cost after freight and refunds, and the goods do not come back to the home market.', 'Variable ₹ 206 + freight ₹ 16 − refund ₹ 4 = ₹ 218.', 'Adding a duty refund to the cost.'),
  card('c5', 'Shut-down point', '(Total fixed cost − fixed cost that goes on after closing) ÷ contribution per unit. For sales in rupees, divide by the P/V ratio.', '(₹ 5,00,000 − ₹ 2,00,000) ÷ ₹ 300 = 1,000 units.', 'Giving the break-even point.'),
  card('c5', 'Why work at a loss?', 'Closing also makes a loss: the fixed cost that goes on. Work on if the working loss is the smaller one.', 'A loss of ₹ 1,50,000 is better than ₹ 2,00,000.', 'Closing as soon as profit is gone.'),
  card('c6', 'Dropping a product that shows a loss', 'Compare its contribution with the fixed cost that would really stop. Shared fixed cost does not stop.', 'Contribution ₹ 50,000, own fixed cost ₹ 28,000: keep it.', 'Believing the loss in the books.'),
  card('c7', 'Indifference point', 'Difference in fixed cost ÷ difference in variable cost per unit: the output at which two methods cost the same.', '₹ 60,000 ÷ ₹ 8 = 7,500 units.', 'Dividing the whole fixed cost of one method.'),
  card('c8', 'Extra revenue against extra cost', 'Take each step in output as a choice. Go on while the step adds more revenue than cost.', '₹ 1,40,400 against ₹ 1,20,000: go on.', 'Choosing the level with the highest sales or the lowest unit cost.'),
  card('c8', 'Replacing a machine', 'Saving in running cost over the years, against the price of the new machine less what the old one fetches.', '₹ 4,00,000 against ₹ 2,60,000.', 'Charging the loss on the old machine to the new one.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A printer paid ₹ 12,000 for a study on whether to print calendars. The study says that calendars would bring in ₹ 9,000 more than they cost to print. Should calendars be printed?',
    conventions: ['The ₹ 9,000 does not take the cost of the study into account.'],
    hints: ['Would the ₹ 12,000 come back if the printer said no?'],
    working: 'The study is paid for in either case. Printing adds ₹ 9,000, and not printing adds nothing.',
    explanation: 'Yes. The ₹ 12,000 is spent whatever is decided, so the printer is better off by ₹ 9,000.',
    choices: [
      ['No, since the plan loses ₹ 3,000 in all', 'Charged the study to the plan.', 'Without calendars the printer has lost the whole ₹ 12,000, which is worse.', 'key'],
      'Yes, since it adds ₹ 9,000',
      ['No, until the ₹ 12,000 has been recovered', 'Waited for money that cannot come back in any other way.', 'Refusing the plan does not recover the study.'],
      ['Yes, since it adds ₹ 21,000', 'Counted the study as money saved.', 'It is neither saved nor spent by the choice.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A mill works at 70% of capacity. A chain store offers to take the other 30% at a price that is above variable cost but well below the price paid by the mill’s regular dealers in the same towns. Which point should worry the mill most?',
    hints: ['What may the regular dealers do?'],
    working: 'The order adds contribution as it stands. But the store and the dealers sell in the same towns, so the dealers will see the low price and may ask for it, or lose sales.',
    explanation: 'The low price may pull down the price of the 70%. A marginal price is safe only where the markets can be kept apart.',
    choices: [
      ['The order does not cover its share of fixed cost', 'Judged the order by full cost.', 'The fixed cost is the same with or without the order.', 'key'],
      ['The mill would have no idle capacity left', 'Took full use of capacity as a harm.', 'Using idle capacity is just what makes the order attractive.'],
      ['The profit per unit would be lower than now', 'Looked at the average and not at the total.', 'What matters is whether total contribution rises.'],
      'Dealers in the same towns may ask for that price',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A hotel in the hills loses money every monsoon month, even with a few guests. Its owner says: “We lose ₹ 90,000 a month by staying open, so we should close.” Which one further fact is needed most?',
    hints: ['What would the hotel lose if it did close?'],
    working: 'Closed, the hotel still pays rent, guards and some salaries. The choice depends on whether those come to more or less than ₹ 90,000 a month.',
    explanation: 'The costs that go on when it is closed. If they are more than ₹ 90,000, staying open is the smaller loss.',
    choices: [
      ['The number of guests needed to break even', 'Looked for the point of no loss.', 'The hotel will not reach it in the monsoon. The choice is between two losses.', 'key'],
      ['The profit earned in the summer months', 'Set the good months against the bad.', 'The summer profit is the same whether or not it closes in the monsoon.'],
      'The costs that go on when it is closed',
      ['The cost of building the hotel', 'Counted money already spent.', 'That was paid long ago and does not change with the choice.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A dairy can fill packets by hand, or lease a filling machine with a high rent and a low cost per packet. The two cost the same at 40,000 packets a month. Demand has been anywhere between 25,000 and 60,000. What does this suggest?',
    hints: ['Which method loses more if demand is low?'],
    working: 'Above 40,000 packets the machine is cheaper, and below it the hand method. With demand on both sides of the point, the figures do not settle the matter. The machine carries the greater risk, because its rent must be paid in poor months too.',
    explanation: 'The machine pays only in the good months, so the dairy should first judge how often demand is above 40,000.',
    choices: [
      'The machine pays only if demand is mostly above 40,000',
      ['The machine is better, as demand can reach 60,000', 'Looked at the best month only.', 'In months below 40,000 packets the rent makes the machine dearer.', 'key'],
      ['The hand method is better, as it has no rent', 'Looked at fixed cost only.', 'Above 40,000 packets its higher cost per packet is more than the rent.'],
      ['The choice makes no difference to the dairy', 'Took the indifference point as the answer for every output.', 'The costs agree at 40,000 packets only.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A bakery ranks its cakes by contribution per oven hour. This month sugar is short as well, and there is not enough of either oven time or sugar to meet demand. What should it do?',
    hints: ['Does one ranking still serve both limits?'],
    working: 'A ranking by one key factor works only if that one factor holds output back. With two limits, a cake that is good on oven time may be poor on sugar.',
    explanation: 'If the two rankings agree, follow them. If not, the best mix has to be found by trying mixes against both limits, for which linear programming is the usual tool.',
    choices: [
      ['Keep the ranking by oven hour, as before', 'Ignored the second limit.', 'That mix may need more sugar than there is.', 'key'],
      ['Rank by contribution per cake instead', 'Went back to a measure that uses neither limit.', 'It takes no account of what is short.'],
      'See if both rankings agree; if not, test mixes on both limits',
      ['Add the oven hours and the kilograms of sugar together', 'Added two different things.', 'Hours and kilograms cannot be added into one limit.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what would be different?'),
  cardsLevel(T, 2, 'Cards: the rule for each choice'),
  questionLevel(T, 3, 'recognition', 'Know what counts', 10, 0.8, {
    templateIds: ['C24.costs-that-matter', 'C24.how-to-rank-products', 'C24.true-relevant-cost', 'C24.tf-dropping-and-closing'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'What is short, and what to make', 8, 0.7, {
    templateIds: ['C24.product-to-make-first', 'C24.units-of-the-second-product', 'C24.cost-of-material-in-stock', 'C24.output-where-making-pays'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Orders, prices and buying', 10, 0.7, {
    templateIds: ['C24.lowest-price-for-an-order', 'C24.export-price-for-a-profit', 'C24.true-buying-and-orders', 'C24.output-where-making-pays', 'C24.cost-of-material-in-stock'],
  }),
  questionLevel(T, 7, 'medium', 'Closing, dropping and methods', 10, 0.7, {
    templateIds: ['C24.shut-down-point', 'C24.shut-down-sales-value', 'C24.effect-of-dropping-a-product', 'C24.cheaper-method-at-an-output', 'C24.replacing-a-machine', 'C24.true-choice-of-method'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Relevant cost', definition: 'A future cost that is different under different choices.' },
  { term: 'Sunk cost', definition: 'Money already spent, which no choice can change.' },
  { term: 'Opportunity cost', definition: 'The income given up by choosing one thing and not the next best.' },
  { term: 'Key factor', definition: 'The scarce thing that limits output or sales at a given time; also called the limiting factor.' },
  { term: 'Product mix', definition: 'The quantities of each product that a firm chooses to make.' },
  { term: 'Special order', definition: 'A one-time order at a price other than the regular one.' },
  { term: 'Spare capacity', definition: 'Capacity that present sales do not use.' },
  { term: 'Shut-down point', definition: 'The level of sales below which closing for a time costs less than working on.' },
  { term: 'Avoidable fixed cost', definition: 'Fixed cost that stops if an activity is given up.' },
  { term: 'Indifference point', definition: 'The output at which two methods have the same total cost.' },
  { term: 'Extra revenue', definition: 'The rise in total sales value from one level of output to the next.' },
  { term: 'Book value', definition: 'The cost of an asset less the depreciation charged so far.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Marginal costing in decisions',
    summary:
      'Using contribution and relevant cost to choose: ranking products by a key factor and finding the best mix, make or buy, special orders and export prices, working on or closing for a time, dropping a product, the indifference point between two methods, the best level of output, and replacing a machine.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
