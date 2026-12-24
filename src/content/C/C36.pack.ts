/**
 * C36 Limiting factors and the best product mix: the topic pack. It goes on from Paper 8 (one ranking)
 * to finding the limit that binds, promises and own fixed costs, the worth of one more hour, buying in,
 * and two limits at once.
 */
import { bestMix } from '@/engine/costing/marginal';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C36';

const concepts: Concept[] = [
  { id: 'c1', title: 'Finding the limit that binds', oneLiner: 'Set the need of the whole demand against what is there, resource by resource.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'The ranking turns with the limit', oneLiner: 'Rank by contribution per unit of whatever is short; another shortage may give another order.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Promises and own fixed costs', oneLiner: 'Keep promises first, and count a fixed cost that comes only with a product.', links: ['c2'] },
  { id: 'c4', title: 'What one more hour is worth', oneLiner: 'The contribution it brings on the next product in line, and nothing once all demand is met.', links: ['c2', 'c5', 'c7'] },
  { id: 'c5', title: 'Buying in when hours are short', oneLiner: 'Buy what costs the least extra for each hour set free, and make the rest.', links: ['c4'] },
  { id: 'c6', title: 'Two limits at once', oneLiner: 'Plans must fit both limits. The best one lies at a corner, often where both are used up.', links: ['c1', 'c2'] },
  { id: 'c7', title: 'A new product for scarce hours', oneLiner: 'It has to earn more in an hour than the work it pushes out, and cover its own fixed cost.', links: ['c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked examples

/** Nilima Toys: carts, puzzles and tops. */
export const TOYS = [
  { name: 'Cart', each: 150, hours: 5, wood: 2, demand: 600, extra: 60 },
  { name: 'Puzzle', each: 90, hours: 2, wood: 3, demand: 900, extra: 40 },
  { name: 'Top', each: 72, hours: 3, wood: 1, demand: 700, extra: 45 },
] as const;
export const HOURS = 5100;
export const WOOD = 5000;
const lines = TOYS.map((t) => ({ contribution: t.each, factor: t.hours, demand: t.demand }));
export const MIX = bestMix(lines, HOURS);
export const worth = (units: readonly number[]): number => units.reduce((s, u, i) => s + u * (TOYS[i] as (typeof TOYS)[number]).each, 0);
export const NEED = { hours: TOYS.reduce((s, t) => s + t.hours * t.demand, 0), wood: TOYS.reduce((s, t) => s + t.wood * t.demand, 0) };
/** Chairs and stools: hours 3 and 1, wood 2 and 2, contribution 90 and 50, with 900 hours and 1,000 kg. */
export const CORNERS = [
  { chairs: 300, stools: 0 },
  { chairs: 0, stools: 500 },
  { chairs: 200, stools: 300 },
] as const;
export const cornerWorth = (c: { chairs: number; stools: number }): number => 90 * c.chairs + 50 * c.stools;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Nilima Toys is offered 200 further machine hours at ₹ 28 an hour above the normal running cost. Carts earn ₹ 30 an hour, puzzles ₹ 45 and tops ₹ 24. Should it take them?',
    conventions: ['The present plan is the one in the table above.'],
    hints: ['Which toy would the new hours make?'],
    working: 'All the demand for puzzles and carts is met. New hours would go to tops, at ₹ 24 an hour. The extra cost is ₹ 28.',
    explanation: 'No. Each hour would lose ₹ 4. The rates of the better toys do not matter, as no more of them can be sold.',
    choices: [
      ['Yes, since an hour can earn ₹ 45 on puzzles', 'Used the rate of the best product.', 'All the puzzles that can be sold are made already.', 'key'],
      ['Yes, since an hour can earn ₹ 30 on carts', 'Used the rate of the second product.', 'The demand for carts is met as well.'],
      'No, since an hour would earn only ₹ 24 on tops',
      ['No, since machine hours are not the limiting factor', 'Mistook the limit.', 'Hours are short: 600 tops are left unmade for want of them.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the plan of 200 chairs and 300 stools, the workshop finds 100 kg more wood. It has no more machine hours. Can the plan of 200 chairs and 350 stools be carried out?',
    conventions: ['A chair takes 3 hours and 2 kg, and a stool 1 hour and 2 kg. There are 900 hours and now 1,100 kg.'],
    hints: ['Test the plan against both limits.'],
    working: 'Wood: 200 × 2 + 350 × 2 = 1,100 kg, which is there. Hours: 200 × 3 + 350 × 1 = 950, and there are 900.',
    explanation: 'No. The wood is enough, but the plan needs 50 hours more than there are. To make more stools, some chairs must give way.',
    choices: [
      ['Yes, since 50 stools need just 100 kg of wood', 'Tested one limit only.', 'The 50 stools also need 50 machine hours, and none are free.', 'key'],
      ['Yes, since stools earn more in an hour than chairs', 'Answered with the ranking.', 'The question is whether the plan fits.'],
      ['No, since the wood is not enough for 350 stools', 'Tested the wood wrongly.', 'The plan takes 1,100 kg, which is just what there is.'],
      'No, since it needs 950 hours and there are only 900',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Go beyond one ranking**',
      'In Paper 8 you were told what was short and ranked the products by contribution for each unit of it. Real cases ask more:',
      '- **What is short?** Several resources are listed, and you must find the one that binds.',
      '- **Is the plan free?** Some units may be promised, and a product may bring a fixed cost of its own.',
      '- **Can the shortage be eased?** Overtime, hired machines and bought-in goods all have a price. Is it worth paying?',
      '- **What if two things are short at once?** One ranking is then not enough.',
      '',
      'To find the limit, work out what the **whole demand** would take of each resource, and compare it with what is there. The size of a stock says nothing by itself. If every resource is enough, **demand** is the limit.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which limit, and which mix?',
    md: [
      `Nilima Toys has ${n(HOURS)} machine hours and ${n(WOOD)} kg of wood for the month. The demand of the table would take ${n(NEED.hours)} hours and ${n(NEED.wood)} kg. Wood is enough. **Machine hours** are short by ${n(NEED.hours - HOURS)}.`,
      '',
      'Ranked by contribution per hour, puzzles come first, then carts, then tops. Puzzles take 1,800 hours and carts 3,000. The 300 hours left make 100 tops.',
      `Contribution: 900 × ₹ 90 + 600 × ₹ 150 + 100 × ₹ 72 = **${r(worth(MIX))}**.`,
      '',
      'If **wood** were short instead, carts would come first and puzzles last. The products are the same, but the order has turned.',
    ].join('\n'),
    table: {
      caption: 'Nilima Toys, for one month',
      head: ['Toy', 'Contribution (₹)', 'Hours', 'Wood (kg)', 'Demand', 'Per hour (₹)', 'Per kg (₹)', 'Best mix'],
      rows: TOYS.map((t, i) => [t.name, String(t.each), String(t.hours), String(t.wood), String(t.demand), String(t.each / t.hours), String(t.each / t.wood), String(MIX[i])]),
    },
  },
  {
    type: 'steps',
    title: 'Four questions about the same plan',
    steps: [
      { title: 'What does a promise cost?', md: 'Suppose 250 tops are promised, 150 more than in the plan. They need 450 more hours, taken from carts. Each of these hours earns ₹ 24 on tops and not ₹ 30 on carts. The promise costs 450 × ₹ 6 = ₹ 2,700.' },
      { title: 'What is one more hour worth?', md: 'The next hour would make tops, so it is worth ₹ 24. If hours cost up to ₹ 24 more than usual, they are worth having. After 1,800 more hours all the demand is met, and a further hour is worth nothing. If the normal wage is already in the variable cost, the most to pay **in all** is the normal wage plus ₹ 24.' },
      { title: 'Should some toys be bought in?', md: 'Ready carts cost ₹ 60 more to buy than to make, puzzles ₹ 40 more and tops ₹ 45 more. Divide by the hours set free: ₹ 12, ₹ 20 and ₹ 15. So buy **carts**, though they cost the most extra for each toy. To free 1,800 hours, buy 360 carts, at 360 × ₹ 60 = ₹ 21,600. All 700 tops can then be made. The 600 tops that were missing bring ₹ 43,200, so the firm gains ₹ 21,600.' },
      { title: 'Does a new toy fit in?', md: 'A kite would contribute ₹ 50 and take 2 hours: ₹ 25 an hour. It beats tops by ₹ 1 an hour, but not carts. If it also needs a cutter hired for ₹ 1,000 a month, the 300 hours now used for tops would gain only ₹ 300. The kite should be left out.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: two limits at once',
    md: [
      'A workshop makes chairs and stools. A chair takes 3 machine hours and 2 kg of wood and contributes ₹ 90. A stool takes 1 hour and 2 kg and contributes ₹ 50. For the week there are 900 hours and 1,000 kg, and all that is made can be sold.',
      '',
      'By the hour, stools lead (₹ 50 against ₹ 30). By the kilogram, chairs lead (₹ 45 against ₹ 25). The two rankings disagree, so test the **corner plans**. The third one uses up both resources:',
      '- Hours: 3C + S = 900. Wood: 2C + 2S = 1,000, or C + S = 500.',
      '- Take one from the other: 2C = 400, so C = 200 and S = 300.',
    ].join('\n'),
    table: {
      caption: 'The three corner plans',
      head: ['Plan', 'Chairs', 'Stools', 'Hours used', 'Wood used (kg)', 'Contribution (₹)'],
      rows: CORNERS.map((c, i) => [['Chairs only', 'Stools only', 'Both limits used up'][i] as string, String(c.chairs), String(c.stools), n(3 * c.chairs + c.stools), n(2 * c.chairs + 2 * c.stools), n(cornerWorth(c))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The same thing on a graph**',
      'Put chairs on one axis and stools on the other. Each limit is a straight line, and a plan must lie on or below **both** lines. The plans that fit form an area with corners. From any plan inside it, you can still make more of something, so the best plan is never inside. It is at a corner. Now and then two corners earn the same, and so does every plan on the line between them.',
      '',
      'With two products you can draw this or test the corners by hand. With more products and limits, firms use a method called **linear programming**, and a computer does the search. The idea is the same.',
      '',
      '**Before you trust the plan**',
      '- Will customers who cannot get one product stop buying another?',
      '- Is the shortage for a week or for years? For years, look at new machines and not only at the mix.',
      '- Are the hours per unit reliable? A small error can turn a close ranking.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why contribution per hour, and not per unit?**',
      'When hours are short, making a unit has two costs. One is its variable cost. The other is hidden: the hours it takes could have earned something elsewhere. Contribution per hour puts both into one figure.',
      'It also explains the worth of an hour. The last hour in the plan goes to the product with the lowest rank that is still made. Lose that hour, and you lose what it earned there. Gain one, and you earn the same again. That figure, ₹ 24 in our example, is the **opportunity cost** of an hour. Any order, new product or transfer that takes hours should pay it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'How to find the limiting factor', 'For each resource, compare what the whole demand would take with what is there. The one that falls short binds.', `${n(NEED.hours)} hours needed, ${n(HOURS)} there: hours are short.`, 'Picking the resource with the smallest quantity.'),
  card('c1', 'When is demand the limiting factor?', 'When every resource could make more than customers will take.', 'Idle presses, and orders for only 3,000 umbrellas.', 'Saying that there is no limit.'),
  card('c2', 'What to rank by', 'Contribution per unit of the resource that is short.', 'Cart: ₹ 150 ÷ 5 h = ₹ 30 an hour, or ₹ 150 ÷ 2 kg = ₹ 75 a kg.', 'Keeping the old ranking when the shortage changes.'),
  card('c2', 'Ranking when sales value is limited', 'Contribution per rupee of sales, that is, the P/V ratio.', '₹ 30 on a price of ₹ 100 beats ₹ 40 on ₹ 200.', 'Ranking by contribution per unit.'),
  card('c3', 'Cost of keeping a promise', 'Hours it takes × (contribution per hour given up − contribution per hour of the promised product).', '450 h × (₹ 30 − ₹ 24) = ₹ 2,700.', 'Forgetting that the promised units earn something too.'),
  card('c3', 'A product with its own fixed cost', 'Work out the whole plan with it and without it, and take off the fixed cost only where the product is made.', 'A mould hired for one product.', 'Trusting the ranking alone.'),
  card('c4', 'Worth of one more scarce hour', 'Contribution per hour of the product that would get it.', 'All puzzles and carts are made, so ₹ 24 on tops.', 'Using the rate of the best product.'),
  card('c4', 'Most to pay in all for an extra labour hour', 'Normal wage + contribution per hour, if the contribution was worked out after the normal wage.', '₹ 45 + ₹ 35 = ₹ 80.', 'Giving ₹ 35 as the whole wage.'),
  card('c4', 'Worth of a resource that is not short', 'Nothing. More of it would lie idle.', 'More milk when the packing machine is full.', 'Buying it because it is cheap.'),
  card('c5', 'Which part to buy in first', 'The one with the lowest (price outside − variable cost of making) ÷ hours set free.', 'Cart ₹ 60 ÷ 5 h = ₹ 12: the first to buy.', 'Choosing the lowest extra cost per part.'),
  card('c5', 'Hours to set free by buying in', 'Hours that the whole need would take − hours available.', '6,900 − 5,100 = 1,800.', 'Buying more than is needed.'),
  card('c6', 'Where both limits are used up', 'Write one equation for each resource, and solve the two.', '3C + S = 900 and C + S = 500 give C = 200, S = 300.', 'Testing a plan against one limit only.'),
  card('c6', 'Corner plans for two products', 'X only, Y only, and the point where the two limits meet. Take the highest contribution that fits both limits.', '₹ 27,000, ₹ 25,000 and ₹ 33,000.', 'Assuming that the point where they meet always wins.'),
  card('c6', 'Linear programming', 'A method that finds the best plan when several limits hold at once.', 'Many products, machine hours, labour and material.', 'Using one ranking when two resources are short.'),
  card('c7', 'Test for a new product when hours are full', 'Its contribution per hour must beat that of the work it replaces, by enough to cover its own fixed cost.', '₹ 30 an hour against ₹ 40: leave it out.', 'Accepting it because price is above variable cost.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A dealer has a licence to sell goods worth ₹ 10,00,000 a month and no more. Goods of three kinds can be had in any quantity. By what should they be ranked?',
    hints: ['What is it that the dealer has only so much of?'],
    working: 'The limit is a sum of sales, so each rupee of sales should bring as much contribution as possible.',
    explanation: 'By contribution per rupee of sales, which is the P/V ratio.',
    choices: [
      ['By contribution per unit sold', 'Ranked by units.', 'The number of units is not limited. The sales value is.', 'key'],
      'By contribution per rupee of sales',
      ['By selling price per unit sold', 'Ranked by price.', 'A dear article may leave little contribution.'],
      ['By variable cost per rupee of sales', 'Turned the ranking round.', 'The highest variable cost leaves the least contribution.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm has met the demand for all its products and still has 300 machine hours free. A trader offers it 100 more machine hours at half the usual cost. What are these hours worth to the firm?',
    hints: ['What would the firm do with them?'],
    working: 'All demand is met, and 300 hours stand idle. More hours would stand idle too.',
    explanation: 'Nothing. Machine hours are not the limiting factor, so more of them earn nothing at any price.',
    choices: [
      ['Half the usual cost of an hour', 'Took a low price for a worth.', 'The worth lies in what the hours could earn, and they could earn nothing.', 'key'],
      ['The contribution per hour of the best product', 'Took it that more could be sold.', 'The demand for every product is met.'],
      'Nothing, as there are free hours already',
      ['The usual cost of an hour, less the discount', 'Priced the hours by their cost.', 'What the firm would pay is not what it would earn.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm must free 600 machine hours by buying in. Part M costs ₹ 36 more to buy and takes 3 hours; 100 are needed. Part N costs ₹ 75 more and takes 5 hours; 200 are needed. What is the cheapest plan?',
    hints: ['Extra cost for each hour: M ₹ 12, N ₹ 15.', 'How many hours can M set free in all?'],
    working: 'All 100 of M free 300 hours, at ₹ 3,600. The other 300 hours need 60 of N, at ₹ 4,500. Total ₹ 8,100.',
    explanation: 'Buy all 100 of M and 60 of N, at an extra cost of ₹ 8,100.',
    choices: [
      ['Buy 120 of N, at an extra cost of ₹ 9,000', 'Left out the cheaper part.', 'M sets an hour free for ₹ 12, and N for ₹ 15.', 'key'],
      'Buy 100 of M and 60 of N, at an extra cost of ₹ 8,100',
      ['Buy 200 of M, at an extra cost of ₹ 7,200', 'Bought more of M than is needed.', 'Only 100 of M are used, so no more than 300 hours can be freed there.'],
      ['Buy 100 of M and 200 of N, at an extra cost of ₹ 18,600', 'Bought every part in.', 'Only 600 hours have to be freed.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Product X leads in contribution per machine hour, and product X also leads in contribution per kg of material. Both resources are short, and there is no limit on sales. X uses up the machine hours before the material. Is it certain that only X should be made?',
    conventions: ['Y is the only other product.'],
    hints: ['Material is left over. Could giving up a little of X for some Y pay?'],
    working: 'Machine hours are the limit that binds when only X is made. In any plan, an hour moved from X to Y earns less, since X leads in contribution per hour.',
    explanation: 'Yes. The machine hours are all in use, and no hour can earn more on Y than on X. Left-over material does not change that.',
    choices: [
      ['No, since the material left over could be used for Y', 'Looked at the material only.', 'Y needs machine hours too, and each earns less there than on X.', 'key'],
      ['No, since two limits always call for two products', 'Took the crossing point as always best.', 'The best corner may have one product in it.'],
      'Yes, since each hour moved to Y would earn less',
      ['Yes, since the product with the highest price wins', 'Brought in the selling price.', 'Nothing is said about it, and it does not decide.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Product D ranks last by contribution per hour, and hours run out before D is reached. The firm has a contract to supply 50 units of D each month, with a penalty if it fails. How does D enter the plan?',
    hints: ['Which hours are free to follow the ranking?'],
    working: 'The 50 units are made first. The ranking then applies to the hours that remain.',
    explanation: 'Make 50 units of D first, and use the other hours in the order of the ranking.',
    choices: [
      ['Leave D out, as it ranks last for each hour', 'Let the ranking break a contract.', 'The contract has to be kept, or its penalty weighed.', 'key'],
      ['Make D up to its full demand, as it is under contract', 'Went beyond the contract.', 'More than 50 units would take hours from better products.'],
      ['Make D last, with whatever hours are left over', 'Put the contract at the end.', 'No hours would be left, and the contract would fail.'],
      'Make 50 units of D first, then follow the ranking',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what is short, and what is it worth?'),
  cardsLevel(T, 2, 'Cards: limits, hours and corners'),
  questionLevel(T, 3, 'recognition', 'Spot the limit', 10, 0.8, {
    templateIds: ['C36.what-holds-output-back', 'C36.true-limits-and-ranking', 'C36.resource-that-falls-short', 'C36.tf-shortages'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Rankings, promises and hours', 8, 0.7, {
    templateIds: ['C36.best-product-under-each-limit', 'C36.cost-of-a-promise', 'C36.most-to-pay-for-an-hour', 'C36.gain-from-hours-at-a-premium'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Buying in, and new products', 10, 0.7, {
    templateIds: ['C36.part-to-buy-in-first', 'C36.saving-per-hour-from-making', 'C36.new-product-in-scarce-hours', 'C36.true-worth-of-an-hour', 'C36.most-to-pay-for-an-hour'],
    handwrittenIds: hwIds(T, 2, 5),
  }),
  questionLevel(T, 7, 'medium', 'Two limits at once', 10, 0.7, {
    templateIds: ['C36.plan-within-both-limits', 'C36.units-where-both-limits-meet', 'C36.most-contribution-under-two-limits', 'C36.best-product-under-each-limit'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Limiting factor', definition: 'The thing that holds output back, such as hours, material or demand; also called the key factor.' },
  { term: 'Contribution per unit of the limiting factor', definition: 'Contribution of a unit divided by the quantity of the scarce resource it takes.' },
  { term: 'Best mix', definition: 'The number of units of each product that brings the highest contribution within the limits.' },
  { term: 'Worth of an extra hour', definition: 'The contribution that one more hour of a scarce resource would bring; also called its shadow price.' },
  { term: 'Premium', definition: 'What an extra hour costs above its normal cost, as in overtime.' },
  { term: 'Own fixed cost', definition: 'A fixed cost that arises only if a certain product is made; also called specific fixed cost.' },
  { term: 'Buying in', definition: 'Getting parts or goods from outside because there is no capacity to make them all.' },
  { term: 'Plan that fits', definition: 'A plan that needs no more of any resource than there is; also called a feasible plan.' },
  { term: 'Corner plan', definition: 'A plan at a corner of the area of plans that fit, where limits meet each other or an axis.' },
  { term: 'Linear programming', definition: 'A method of finding the best plan when several limits hold at once.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M4',
    unitTitle: 'Marginal costing in short-term decisions',
    title: 'Limiting factors and the best product mix',
    summary:
      'Finding which resource holds output back, building the best mix with promises and own fixed costs, working out what one more hour is worth, buying in when hours are short, testing a new product, and choosing a plan when two resources are short at once.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
