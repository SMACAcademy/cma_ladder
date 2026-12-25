/**
 * V10 Real options: the topic pack. Rights over a project, their twins among calls and puts, trees with risk-neutral
 * chances, early use, waiting, the Black-Scholes value with given areas, and what can go wrong.
 */
import { areaBelow, callFromAreas, neutralChance, rightOnTree, toGrow, toLeave, worths, type Moves } from '@/engine/investment/realOptions';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { rightTree } from './V10.drawing';

const T = 'V10';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Static and expanded NPV', oneLiner: 'Add the worth of later choices to the NPV of the fixed plan, and take off what they cost.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Rights, calls and puts', oneLiner: 'Expanding and waiting are calls. Contracting and abandoning are puts.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Risk-neutral chances', oneLiner: 'Use the chances at which the project earns the risk-free rate, then discount at that rate.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Several ways, several years', oneLiner: 'Work a tree back and take the best way at each point.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Build now or wait', oneLiner: 'A positive NPV must also beat the worth of the right to start later.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The Black-Scholes value', oneLiner: 'Cash flows × N(d1) less the later outlay, in money of today, × N(d2).', links: ['c3', 'c7'] },
  { id: 'c7', title: 'What drives a value, and what bends it', oneLiner: 'Doubt and time raise it, lost receipts lower it, and a weak input can make any plan look good.', links: ['c6', 'c1'] },
];

/** The kiln: worth of the cash flows, outlay and rights, in ₹ lakh. */
export const KILN = { worth: 100, outlay: 104, back: 92, share: 0.4, cost: 38 };
export const MOVES: Moves = { up: 1.5, down: 0.7, ratePct: 10 };
export const Q = neutralChance(MOVES);
export const SELL_ONE = rightOnTree(KILN.worth, MOVES, 1, toLeave(KILN.back));
export const GROW_ONE = rightOnTree(KILN.worth, MOVES, 1, toGrow(KILN.share, KILN.cost));
export const SELL_LATE = rightOnTree(KILN.worth, MOVES, 2, toLeave(KILN.back));
export const SELL_ANY = rightOnTree(KILN.worth, MOVES, 2, toLeave(KILN.back), true);
/** At the poor point of year 1: what the right is worth if it is kept for one more year. */
export const KEPT = rightOnTree(KILN.worth * MOVES.down, MOVES, 1, toLeave(KILN.back));
const pays = (v: number) => roundTo(Math.max(0, KILN.back - v), 2);
const drawing = rightTree([
  [{ worth: KILN.worth, right: roundTo(SELL_ANY, 1) }],
  worths(KILN.worth, MOVES, 1).map((v, i) => ({ worth: roundTo(v, 1), right: roundTo(i === 0 ? 0 : Math.max(pays(v), KEPT), 1) })),
  worths(KILN.worth, MOVES, 2).map((v) => ({ worth: roundTo(v, 1), right: pays(v) })),
]);

/** The second stage: ₹ lakh, areas as a table prints them. */
export const STAGE = { worth: 60, price: 64, factor: 0.9048, first: -6, d1: 0.29, d2: -0.11 };
export const AREAS = [STAGE.d1, STAGE.d2].map((z) => roundTo(areaBelow(z), 4)) as [number, number];
export const STAGE_RIGHT = callFromAreas(STAGE.worth, STAGE.price, STAGE.factor, AREAS[0], AREAS[1]);
const d2 = (x: number) => toDecimals(x, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The kiln firm asks a friend who knows the trade. The friend says: “The good case has a chance of 65%.” Which chance belongs in the tree of the example?',
    hints: ['Which rate is used to discount in this tree?'],
    working: 'The tree discounts at the risk-free rate of 10%. The chance that fits it is (110 − 70) ÷ (150 − 70) = 0.5.',
    explanation: '0.5. The tree discounts at the risk-free rate, so it needs the risk-neutral chance. The friend’s forecast is already part of the ₹ 100 lakh that the kiln is worth today.',
    choices: [
      ['0.65, since the friend knows the trade', 'Took a forecast for a pricing chance.', 'A forecast needs a rate with a reward for risk. The tree uses the risk-free rate.', 'key'],
      ['0.575, the middle of 0.65 and 0.5', 'Averaged two different things.', 'One is a forecast, the other a tool for pricing.'],
      '0.5, since the tree discounts at the risk-free rate',
      ['0.35, since the right to sell pays in the bad case', 'Turned the forecast round.', 'The bad case has a risk-neutral chance of 0.5 too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Built today, a plant has an NPV of ₹ 5 lakh. The firm may also start in a year. Valued as a call, this freedom to start now or later is worth ₹ 9 lakh. No receipts are lost. What should the firm do?',
    hints: ['What does the firm give up if it builds today?'],
    working: 'Building now gives ₹ 5 lakh and uses up a right worth ₹ 9 lakh. Waiting is better by ₹ 4 lakh.',
    explanation: 'It should wait. A positive NPV is not enough: it must be at least as high as the worth of the right that is used up.',
    choices: [
      ['Build now, since the NPV is above nil', 'Compared with nil only.', 'Building now gives up ₹ 9 lakh to get ₹ 5 lakh.', 'key'],
      'Wait, since the right is worth ₹ 4 lakh more than building now',
      ['Build now, since NPV and right together are worth ₹ 14 lakh', 'Added two ways of doing one plan.', 'The plant is built once, now or later.'],
      ['Wait, since a plant should never be built in the first year', 'Made up a rule.', 'With high lost receipts, building now can be better.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A plan is not a train on rails**',
      'You book a hotel room for a trip. One room is cheap but cannot be cancelled. Another costs a little more and can be cancelled until the last day. Many people pay for the second one. They buy a **right**: they may cancel, but need not.',
      '',
      'Firms hold such rights over projects. They are called **real options**, since they concern plants and land and not shares. An ordinary NPV leaves them out. It treats the plan as fixed from the first day, so it is called the **static NPV**.',
      '',
      '**Expanded NPV = static NPV + worth of the rights − what the rights cost**',
      '',
      'The topic “Decision trees and the value of information” valued rights with forecasts. Here you price them the way options on shares are priced.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Five rights and their twins',
      head: ['Right', 'Works like', 'Price that is fixed'],
      rows: [
        ['Expand: make a running plan larger', 'A call on the added part', 'Outlay for the added part'],
        ['Wait: put off the start', 'A call on the whole plan', 'Outlay for the plan'],
        ['Contract: give up a part', 'A put on that part', 'Money received or saved'],
        ['Abandon: end the plan for good', 'A put on the whole plan', 'Sale price'],
        ['Switch: change input or output, or stop and restart', 'A mix of calls and puts', 'Cost of each change'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a kiln with a way out',
    md: [
      'Bhaskar Tiles can build a kiln for ₹ 104 lakh. Its later cash flows are worth ₹ 100 lakh today, so the static NPV is **−₹ 4 lakh**. In a year they will be worth ₹ 150 lakh or ₹ 70 lakh. The risk-free rate is 10%. The maker promises to buy the kiln for ₹ 92 lakh at the end of year 1.',
      '',
      '**What does the promise pay?** Good case: the kiln is worth 150, so the firm keeps it. Nil. Bad case: 92 − 70 = 22.',
      '**Risk-neutral chance of the good case:** (100 × 1.10 − 70) ÷ (150 − 70) = **0.5**. The bad case then has 0.5 as well.',
      `**Worth today:** 0.5 × 22 ÷ 1.10 = **₹ ${toDecimals(SELL_ONE, 0)} lakh**.`,
      '',
      `Expanded NPV: −4 + ${toDecimals(SELL_ONE, 0)} = **₹ ${toDecimals(SELL_ONE - 4, 0)} lakh**. The promise turns a refusal into a yes.`,
      '',
      `Suppose the firm may instead spend ₹ 38 lakh in a year to raise the worth by 40%. Good case: 40% of 150 − 38 = 22. Bad case: 40% of 70 = 28, less than 38, so nil. Worth today: again 0.5 × 22 ÷ 1.10 = ₹ ${toDecimals(GROW_ONE, 0)} lakh.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply use the board’s own chances?**',
      'A right does not carry the same risk as the plant itself. In the good case the promise pays nothing at all. Nobody can say which discount rate fits such a claim, and this rate would change at every point of the tree.',
      '',
      'There is a way round it. Today’s worth of ₹ 100 lakh already holds what the market thinks of the two cases and of the risk. So we ask: with which chances would the kiln earn just the risk-free rate? 0.5 × 150 + 0.5 × 70 = 110 = 100 × 1.10. With these chances we may discount everything on the tree at the risk-free rate. They are a tool for pricing and **no forecast**.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: drawing,
    alt: `Tree over two years, in lakh rupees. Today the kiln is worth 100. Year 1: 150 or 70. Year 2: 225, 105 or 49. The right to sell for 92 is worth 43 at 49, 22 at 70 and nil at the other later points, and ${toDecimals(SELL_ANY, 0)} today.`,
  },
  {
    type: 'text',
    md: [
      '**Two years, and the question “sell now or later?”**',
      `In the drawing the maker’s promise holds for two years. Work from right to left. At 70, keeping the right for another year is worth 0.5 × 43 ÷ 1.10 = ${d2(KEPT)}. Selling at once gives 92 − 70 = 22. This is more, so the firm **sells early**, and the right is worth 0.5 × 22 ÷ 1.10 = ₹ ${toDecimals(SELL_ANY, 0)} lakh.`,
      `If the promise could be used only at the end of year 2, it would be worth 0.5 × 0.5 × 43 ÷ 1.10² = ₹ ${d2(SELL_LATE)} lakh. So always read when a right may be used.`,
      '',
      '**Waiting is a right too.** A firm that may build now or later holds a call on the plan. Building today uses this call up. So:',
      '- Compare the NPV of building now with the worth of the call. Do not add them. The plan is carried out only once.',
      '- What waiting adds = worth of the call − NPV now (or − nil, if the NPV is negative).',
      '- Receipts that are lost by waiting are taken off the worth of the cash flows before the call is valued. They work like dividends.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'A second stage by the Black-Scholes formula',
    steps: [
      { title: 'Collect the inputs', md: 'A pilot plant has an NPV of −₹ 6 lakh. In one year the firm may add a second stage for ₹ 64 lakh (**X**). Its cash flows are worth ₹ 60 lakh today (**S**), with a standard deviation of 40% a year (**σ**). Risk-free rate 10%, compounded continuously; ₹ 1 in a year is worth ₹ 0.9048 today.' },
      { title: 'Find d1 and d2', md: 'd1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ × √t) = [−0.0645 + (0.10 + 0.08) × 1] ÷ 0.40 = 0.29. d2 = d1 − σ × √t = −0.11.' },
      { title: 'Read the areas', md: `N(0.29) = ${toDecimals(AREAS[0], 4)} and N(−0.11) = ${toDecimals(AREAS[1], 4)}, both counted from the far left. If your table starts at the middle, add 0.5 for a positive d. For a negative one, take the area off 0.5.` },
      { title: 'Value the right', md: `C = 60 × ${toDecimals(AREAS[0], 4)} − 64 × 0.9048 × ${toDecimals(AREAS[1], 4)} = ${d2(STAGE.worth * AREAS[0])} − ${d2(STAGE.price * STAGE.factor * AREAS[1])} = **₹ ${d2(STAGE_RIGHT)} lakh**.` },
      { title: 'Decide', md: `−6 + ${d2(STAGE_RIGHT)} = **₹ ${d2(STAGE_RIGHT - 6)} lakh**. Build the pilot plant. For a right to abandon use the put: P = X × factor × N(−d2) − S × N(−d1).` },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why should a board not trust the figure blindly?**',
      'A value of a right is only as good as its inputs. Check these points:',
      '- **S has no outlay in it.** Use the present value of the cash flows. The outlay is X.',
      '- **The formula is for a right on its last day.** If it can be used earlier, and early use may pay, take a tree. Early use may pay for a put, or when waiting costs receipts.',
      '- **The volatility is an estimate.** Show the board at which volatility the decision turns.',
      '- **Rights can get in each other’s way.** A plant that is sold cannot grow. Put all rights on one tree.',
      '- **Rivals may hold the same right.** Then waiting is worth less than the sum says.',
      '- **No right without freedom.** If the firm could not act on what it learns, doubt alone is worth nothing.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Real option', 'A right, not a duty, to change a project later: start, enlarge, cut, end or switch it.', 'A permit that lets a firm add a second hall.', 'Counting any doubt as an option, even if the firm could not react.'),
  card('c1', 'Expanded (strategic) NPV', 'Static NPV + worth of the rights − price paid for them.', '−4 + 10 = ₹ 6 lakh.', 'Refusing a plan because its static NPV is below nil.'),
  card('c1', 'When do rights decide?', 'When the static NPV is near nil and much can still change.', 'NPV −₹ 4 lakh, right worth ₹ 10 lakh.', 'Valuing rights with care where the answer is clear anyway.'),
  card('c2', 'Expand or wait: which option?', 'A call. The firm may pay a fixed outlay and receive cash flows.', 'A second line for ₹ 38 lakh.', 'Taking the outlay for the share price.'),
  card('c2', 'Abandon or contract: which option?', 'A put. The firm gives up all or part of the project for a fixed sum.', 'The maker buys the kiln back for ₹ 92 lakh.', 'Taking the whole sale price as a gain.'),
  card('c2', 'Option to switch', 'Moving between inputs or outputs, or stopping and restarting. A mix of calls and puts.', 'Burners for gas and coal.', 'Mixing it up with abandoning, which is final.'),
  card('c2', 'S, X and σ of a project', 'S: present value of the cash flows. X: later outlay or sale price. σ: spread of the yearly return on that worth.', 'S 60, X 64, σ 40%.', 'Putting the NPV in the place of S.'),
  card('c3', 'Risk-neutral chance', 'q = (worth now × (1 + r) − bad) ÷ (good − bad).', '(110 − 70) ÷ (150 − 70) = 0.5.', 'Leaving out the growth (1 + r).'),
  card('c3', 'Value of a right for one year', '[q × gain in the good case + (1 − q) × gain in the bad case] ÷ (1 + r). A gain is never below nil.', '0.5 × 22 ÷ 1.10 = 10.', 'Writing a loss where the right is simply not used.'),
  card('c3', 'Forecast or risk-neutral chance?', 'Forecasts go with a risk-adjusted rate, risk-neutral chances with the risk-free rate.', 'Never 65% together with the risk-free rate.', 'Mixing the two pairs.'),
  card('c4', 'Two years on a tree', 'Three ends with q², 2q(1 − q) and (1 − q)². Discount for two years.', '225, 105 and 49 after two years.', 'Counting one path to the middle.'),
  card('c4', 'Use a right early?', 'At each point compare using it now with the worth of keeping it.', 'Sell: 22. Keep: 19.55. So sell.', 'Waiting for the last day out of habit.'),
  card('c4', 'Several rights at one point', 'Take the best single way: go on, grow, cut or sell.', 'Good case: grow. Bad case: sell.', 'Adding the gains of ways that exclude each other.'),
  card('c5', 'Build now or wait?', 'Build now only if its NPV is at least the worth of the right to start later.', 'NPV 5, right 9: wait.', 'Building since the NPV is above nil.'),
  card('c5', 'What waiting adds', 'Worth of the call − NPV of starting now (or − nil if that is negative).', '9 − 5 = 4.', 'Adding call and NPV.'),
  card('c5', 'Receipts lost by waiting', 'Take their present value off S before valuing the call.', 'S = 110 − 10 = 100.', 'Taking them off the plan that starts now.'),
  card('c6', 'Black-Scholes call', 'C = S × N(d1) − X × e^(−rt) × N(d2).', '60 × 0.6141 − 64 × 0.9048 × 0.4562 = 10.43.', 'Leaving X without its discount factor.'),
  card('c6', 'Black-Scholes put', 'P = X × e^(−rt) × N(−d2) − S × N(−d1), and N(−d) = 1 − N(d).', 'For the right to abandon.', 'Using N(d1) and N(d2) in place of N(−d1) and N(−d2).'),
  card('c6', 'd1 and d2', 'd1 = [ln(S ÷ X) + (r + σ² ÷ 2) × t] ÷ (σ√t). d2 = d1 − σ√t.', '0.29 and −0.11.', 'Writing 40 for σ in place of 0.40.'),
  card('c6', 'Area from the middle', 'N(d) = 0.5 + area for a positive d, and 0.5 − area for a negative d.', 'Area 0.0438 at 0.11: N(−0.11) = 0.4562.', 'Using the printed area as it is.'),
  card('c7', 'What raises a right to expand?', 'Higher S, longer time, higher volatility, higher risk-free rate. A higher X or lost receipts lower it.', 'σ up from 30% to 40%: worth more.', 'Thinking that more doubt always harms.'),
  card('c7', 'Limits of the method', 'Volatility is estimated, outlays can change, rivals react, rights overlap.', 'A sold mill cannot expand.', 'Adding separate values of rights over one project without a look at the tree.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A builder of ships promises a ferry firm to take a new ferry back for ₹ 12 crore at the end of year 3. In year 3 the ferry is worth ₹ 9 crore. What does the ferry firm gain from the promise at that time?',
    hints: ['What does the firm receive, and what does it give away?'],
    working: 'Received 12, given away 9. Gain 3.',
    explanation: '₹ 3 crore. The promise is a put. Its gain is the fixed price less the worth of what is handed over.',
    choices: [
      ['₹ 12 crore', 'Took the whole price for a gain.', 'The firm also gives away a ferry worth ₹ 9 crore.', 'key'],
      '₹ 3 crore',
      ['Nil', 'Left the right unused.', 'The price is higher than the worth of the ferry, so the firm sells.'],
      ['₹ 9 crore', 'Named what is given away.', 'It is taken off the price.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A mill is worth ₹ 200 lakh today. In a year it will be worth ₹ 260 lakh or ₹ 180 lakh. The risk-free rate is 5%. For ₹ 50 lakh, paid at the end of the year, the firm may raise the worth of the mill by 25%. What is this right worth today?',
    conventions: ['Use risk-neutral chances. The mill pays out no cash during the year.'],
    hints: ['25% of the worth in each case, less ₹ 50 lakh.'],
    working: 'Good: 65 − 50 = 15. Bad: 45 − 50, not used, nil. Chance: (210 − 180) ÷ 80 = 0.375. 0.375 × 15 ÷ 1.05 = 5.36.',
    explanation: '₹ 5.36 lakh. The right pays only in the good case, whose risk-neutral chance is 0.375.',
    choices: [
      '₹ 5.36 lakh',
      ['₹ 2.38 lakh', 'Took off a loss in the bad case.', 'In the bad case the firm does not use the right.', 'key'],
      ['₹ 8.93 lakh', 'Exchanged the two chances.', 'The good case has 0.375, not 0.625.'],
      ['₹ 5.63 lakh', 'Did not discount.', 'The gain comes in a year.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'At one point of a tree a plant is worth ₹ 80 lakh. In a year it will be worth ₹ 104 lakh or ₹ 64 lakh. The risk-free rate is 5%. A contract lets the firm sell the plant for ₹ 90 lakh now or in a year. What is right?',
    conventions: ['Use risk-neutral chances. The plant pays out no cash during the year.'],
    hints: ['What will the firm have in a year in each case if it keeps the plant and the right?'],
    working: 'Chance of the good case: (84 − 64) ÷ 40 = 0.5. In a year: 104 or 90. (0.5 × 104 + 0.5 × 90) ÷ 1.05 = 92.38, above 90.',
    explanation: 'Keep the plant. With its right it is worth ₹ 92.38 lakh, and a sale brings ₹ 90 lakh.',
    choices: [
      ['Sell now, since ₹ 90 lakh is more than the plant is worth', 'Compared the price with the bare plant.', 'If the firm goes on, it keeps the right to sell in a year.', 'key'],
      ['Sell now, since going on is worth ₹ 80 lakh', 'Left the right out of going on.', 'In the bad case the firm still gets ₹ 90 lakh.'],
      'Go on, since plant and right together are worth ₹ 92.38 lakh',
      ['Go on, since plant and right together are worth ₹ 97 lakh', 'Did not discount.', 'The sums of next year have to be brought back one year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A hotel can be built now for ₹ 70 lakh. Its cash flows are worth ₹ 78 lakh, of which ₹ 8 lakh come in the first year. If the firm builds in a year, the outlay is the same, but the first year is lost. The rest, worth ₹ 70 lakh today, will be worth ₹ 91 lakh or ₹ 56 lakh in a year. The risk-free rate is 5%. What should the firm do?',
    conventions: ['Use risk-neutral chances.'],
    hints: ['Value a call on ₹ 70 lakh, not on ₹ 78 lakh.'],
    working: 'Now: 78 − 70 = 8. Chance: (73.5 − 56) ÷ 35 = 0.5. Wait: 0.5 × (91 − 70) ÷ 1.05 = 10.',
    explanation: 'Wait. The right is worth ₹ 10 lakh, even after the loss of the first year, and building now gives ₹ 8 lakh.',
    choices: [
      ['Build now, since an NPV of ₹ 8 lakh is above nil', 'Compared with nil only.', 'The right to wait is worth ₹ 10 lakh.', 'key'],
      ['Build now, since waiting is worth only ₹ 2 lakh', 'Took the lost receipts off twice.', 'They are already left out of the ₹ 70 lakh.'],
      ['Wait, since the right is worth ₹ 18 lakh in all', 'Added the NPV to the right.', 'The hotel is built once.'],
      'Wait, since the right is worth ₹ 10 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'For a right to expand, S is ₹ 50 crore and the later outlay has a present value of ₹ 44 crore. N(d1) is 0.70 and N(d2) is 0.55. The first stage has an NPV of −₹ 8 crore. What follows?',
    hints: ['Value the call first.'],
    working: '50 × 0.70 − 44 × 0.55 = 35 − 24.2 = 10.8. 10.8 − 8 = 2.8.',
    explanation: 'Go ahead: the first stage loses ₹ 8 crore and buys a right worth ₹ 10.80 crore. The plan is worth ₹ 2.80 crore.',
    choices: [
      ['Refuse, since 50 − 44 = ₹ 6 crore does not cover the loss of ₹ 8 crore', 'Treated the second stage as a duty.', 'The firm will leave it alone if things go badly. That makes the right worth more.', 'key'],
      'Go ahead, since the plan is worth ₹ 2.80 crore',
      ['Go ahead, since the plan is worth ₹ 10.80 crore', 'Left out the first stage.', 'Its loss of ₹ 8 crore is the price of the right.'],
      ['Refuse, since 50 × 0.55 − 44 × 0.70 is below nil', 'Exchanged the two areas.', 'N(d1) goes with S, and N(d2) with the outlay.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A gas firm holds a drilling licence for five years. Which change, taken alone, makes the licence worth **less**?',
    hints: ['The licence is a call. Which input hurts a call?'],
    working: 'A drilling licence is a call: S is the worth of the gas, X the cost of the well. A rise of X lowers a call.',
    explanation: 'A higher cost of the well. It is the exercise price of the call.',
    choices: [
      ['Gas prices swing more widely than before', 'Took doubt for harm.', 'The firm gains from high prices and leaves the well alone at low ones.', 'key'],
      ['The state extends the licence to seven years', 'Took longer time for harm.', 'More time gives more chances to use the right.'],
      ['The risk-free rate rises by one point', 'Read the effect the wrong way round.', 'The later cost of the well then weighs less in money of today.'],
      'The cost of the well rises by a fifth',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the worth of a later choice'),
  cardsLevel(T, 2, 'Cards: rights, trees, the formula'),
  questionLevel(T, 3, 'recognition', 'Know the right and its twin', 10, 0.8, { templateIds: ['V10.kind-of-real-option', 'V10.which-input-is-it', 'V10.what-moves-the-worth-of-a-right', 'V10.match-project-and-option'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First values', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'One year on a tree', 8, 0.7, { templateIds: ['V10.right-to-grow-in-a-year', 'V10.right-to-sell-in-a-year', 'V10.right-to-shrink-in-a-year', 'V10.go-ahead-with-or-without-the-right'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Waiting, and who holds the right', 10, 0.7, { templateIds: ['V10.worth-of-a-plan-that-can-wait', 'V10.what-the-right-to-wait-adds', 'V10.who-holds-which-right', 'V10.tf-static-and-expanded-npv'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 7, 'medium', 'The formula with given areas', 10, 0.7, { templateIds: ['V10.second-stage-from-given-areas', 'V10.d1-of-a-later-stage', 'V10.promise-to-buy-by-the-formula'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Two years, two stages, two ways', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Real option', definition: 'A right, but no duty, to change a project later.' },
  { term: 'Static NPV', definition: 'The NPV of a plan that is taken as fixed from the first day.' },
  { term: 'Expanded NPV', definition: 'Static NPV plus the worth of the rights, less their price. Also called strategic NPV.' },
  { term: 'Option to expand', definition: 'The right to make a running project larger for a fixed outlay. A call.' },
  { term: 'Option to contract', definition: 'The right to give up a part of a project for money received or saved. A put on that part. Some texts use the name also for the right to stop work for a time when conditions turn bad.' },
  { term: 'Option to abandon', definition: 'The right to end a project for good and take its sale value. A put.' },
  { term: 'Option to wait', definition: 'The right to put off the outlay. A call on the whole project. Also called the option to defer or the timing option.' },
  { term: 'Option to switch', definition: 'The right to change inputs or outputs, or to stop and restart.' },
  { term: 'Call', definition: 'The right to buy something at a fixed price.' },
  { term: 'Put', definition: 'The right to sell something at a fixed price.' },
  { term: 'Exercise price', definition: 'The fixed price of an option. For a project, the later outlay or the promised sale price. Also called the strike price.' },
  { term: 'Volatility', definition: 'Standard deviation of the yearly return on the thing a right is held over.' },
  { term: 'Risk-neutral chance', definition: 'The probability at which a project earns just the risk-free rate. A tool for pricing, no forecast.' },
  { term: 'Binomial tree', definition: 'A tree in which a worth can take two values after each step.' },
  { term: 'Early exercise', definition: 'Using an option before its last day.' },
  { term: 'Black-Scholes formula', definition: 'A formula for the value of a right that can be used on its last day only, built on the areas N(d1) and N(d2).' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Real options',
    summary: 'Static and expanded NPV; the options to expand, contract, abandon, wait and switch as calls and puts; valuing them on a tree of one or two years with risk-neutral chances; using a right early; building now or waiting; the Black-Scholes value of a second stage or a promise to buy, with the areas given; and what raises, lowers or bends such a value.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
