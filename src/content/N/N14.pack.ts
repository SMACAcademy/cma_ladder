/**
 * N14 Maxima and minima for a firm: the topic pack. It goes on where the calculus topic of the Foundation paper ends:
 * two level points and the second test, curved demand, average against total cost, duties and commissions, limits.
 */
import { lowest } from '@/engine/operations/optimum';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { profitCurve } from './N14.drawing';

const T = 'N14';

const concepts: Concept[] = [
  { id: 'c1', title: 'Slopes: the few rules you need', oneLiner: 'The slope tells what one more unit adds. Fixed amounts have none.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Slope nil, then the second test', oneLiner: 'A level point may be a top or a bottom. The sign of the second derivative tells which.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The best output of a firm', oneLiner: 'Marginal revenue equals marginal cost, and beyond that point cost is the larger.', links: ['c2', 'c5', 'c6'] },
  { id: 'c4', title: 'Highest sales value and elasticity', oneLiner: 'Sales value is highest where marginal revenue is nil. A curved demand has its own best price.', links: ['c3'] },
  { id: 'c5', title: 'Lowest cost', oneLiner: 'One part of the cost falls, another rises. At the lowest point their slopes cancel out.', links: ['c2', 'c3', 'c7'] },
  { id: 'c6', title: 'Duties, commissions and fixed sums', oneLiner: 'What comes with each unit moves the best output. A fixed sum does not.', links: ['c3'] },
  { id: 'c7', title: 'Limits, whole numbers, fitted functions', oneLiner: 'Compare the ends of the range, try both whole numbers, and stay near the data.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- worked figures

/** Devgiri Starch: x tonnes a day, money in thousands of rupees. */
export const price = (x: number): number => 150 - 2 * x;
export const cost = (x: number): number => x ** 3 / 3 - 9 * x * x + 174 * x + 60;
export const profit = (x: number): number => x * price(x) - cost(x);
export const slopeOf = (x: number): number => -x * x + 14 * x - 24;
export const second = (x: number): number => 14 - 2 * x;
/** A lathe shop: total cost of x stools a month in rupees. */
export const shop = (x: number): number => 4500 + 60 * x + 5 * x * x;
export const cheapest = lowest((x) => shop(x) / x, 1, 200);
/** A dairy: 7,200 kg of sugar a year, ₹ 400 an order and ₹ 1 a kg for carriage, ₹ 4 to keep a kg for a year. */
export const stock = (q: number): number => (7200 / q) * (400 + q) + 2 * q;
/** A maker of lamps: price 200 − 2x, cost 500 + 40x + 2x², and a duty of t on each lamp. */
export const lamps = (duty: number): number => (160 - duty) / 8;
export const lampPrice = (x: number): number => 200 - 2 * x;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const rs = (n: number) => formatRupees(n);
const two = (n: number) => `${n < 0 ? '−' : ''}${String(Math.round(Math.abs(n) * 100) / 100)}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Another firm has the profit function P = −x³/3 + 5x² − 9x − 10. Its slope is nil at x = 1 and at x = 9. Which of them is the top?',
    hints: ['The second derivative is −2x + 10.'],
    working: 'At 1: −2 + 10 = +8, a low point. At 9: −18 + 10 = −8, a top.',
    explanation: 'x = 9 is the top. There the second derivative is negative.',
    choices: [
      ['x = 1, as +8 is positive', 'Turned the sign round.', 'A positive second derivative means that the slope is rising, from minus to plus. That is a low point.', 'key'],
      'x = 9, as −8 is negative',
      ['x = 5, where the second derivative is nil', 'Set the wrong derivative to nil.', 'At 5 the slope is at its highest, so profit is still rising.'],
      ['Both, as the slope is nil at both', 'Stopped after the first test.', 'A nil slope is needed for a top, but it is not enough.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The lamp maker of the example makes 20 lamps at ₹ 160. Instead of a duty on each lamp, the state asks for a yearly licence fee. The firm goes on working. What happens to output and price?',
    hints: ['Does the fee change with x?'],
    working: 'The fee is a fixed sum. Its slope is nil, so MR = MC still gives x = 20 and a price of ₹ 160.',
    explanation: 'Both stay as they are. The fee lowers profit by the same sum at every output.',
    choices: [
      ['Output falls and the price rises, as with the duty', 'Treated a fixed sum like a sum for each unit.', 'One more lamp does not raise the fee, so marginal cost is as before.', 'key'],
      ['Output rises, to spread the fee over more lamps', 'Chased a low fee per lamp.', 'Beyond 20 lamps, each further one costs more than it brings.'],
      'Both stay, only the profit falls',
      ['The price rises, but output stays', 'Forgot the demand function.', 'At a higher price, buyers take fewer lamps. Price and output move together.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a slope tells a manager**',
      'A function such as C = 60 + 4x gives the cost of every output x. Its **slope** tells how much the cost rises if output grows by one small step. The slope is also called the **derivative** and is written dC/dx.',
      '- The slope of total cost is **marginal cost** (MC).',
      '- The slope of sales value is **marginal revenue** (MR).',
      '- The slope of profit is MR − MC: what the next unit leaves.',
      '',
      '**Why is the slope nil at the top?**',
      'Walk up a hill. As long as the path rises, you are not at the top. As soon as it falls, you have passed it. So at the top it does neither: it is **level**.',
      'But the bottom of a valley is level too. So a second test is needed. Before a top the path rises, after it the path falls: the slope goes from plus to minus, so **the slope itself is falling**. The slope of the slope is the **second derivative**, written d²P/dx².',
      '- Slope nil and second derivative **negative**: a top (maximum).',
      '- Slope nil and second derivative **positive**: a bottom (minimum).',
      '- Second derivative nil too: the test gives **no answer**. Look at the slope on both sides.',
      '',
      'The table brings back the few rules that you need. In it, a, m and n are fixed numbers. Two habits make it enough for most functions:',
      '- **Go term by term.** The slope of a sum is the sum of the slopes.',
      '- **A number in front stays in front.** The slope of x² is 2x, so that of 9x² is 9 × 2x = 18x.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Slopes that business functions need',
      head: ['Function', 'Slope', 'Example'],
      rows: [
        ['a fixed number', '0', '60 → 0'],
        ['ax', 'a', '174x → 174'],
        ['xⁿ', 'n × x to the power n − 1', '9x² → 18x; x³/3 → x²'],
        ['a/x', '−a/x²', '4,500/x → −4,500/x²'],
        ['√x', '1/(2√x)', '50√x → 25/√x'],
        ['ln x', '1/x', '300 ln x → 300/x'],
        ['e^(mx)', 'm × e^(mx)', 'e^(−0.02x) → −0.02e^(−0.02x)'],
        ['u × v', 'slope of u × v + u × slope of v', 'xe^(−0.02x) → e^(−0.02x) − 0.02xe^(−0.02x)'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the best output of a starch works',
    md: [
      'Devgiri Starch makes x tonnes a day. Money is in thousands of rupees. The price is p = 150 − 2x, the total cost C = x³/3 − 9x² + 174x + 60.',
      '',
      '**1. Profit.** P = px − C = −x³/3 + 7x² − 24x − 60',
      '**2. Slope nil.** −x² + 14x − 24 = 0. Two numbers with the sum 14 and the product 24 are 2 and 12, so (x − 2)(x − 12) = 0. So x = 2 or x = 12.',
      `**3. Second test.** d²P/dx² = 14 − 2x. At 2 it is +${second(2)}: the **lowest** profit nearby. At 12 it is −${-second(12)}: the **top**.`,
      `**4. Price and profit.** p = 150 − 24 = ${price(12)}. P = −576 + 1,008 − 288 − 60 = **${two(profit(12))}**, or ₹ 84,000 a day.`,
      `**5. Compare with the ends.** At nil output the firm loses its fixed cost of 60. So 12 tonnes are best.`,
      '',
      `**Proof by the slopes:** MR = 150 − 4x = ${150 - 48}, and MC = x² − 18x + 174 = ${144 - 216 + 174}. The two are equal.`,
      '**Proof without calculus:** try the neighbours.',
    ].join('\n'),
    table: {
      caption: 'Profit near the top, in ₹ thousand',
      head: ['Tonnes', ...[10, 11, 12, 13, 14].map(String)],
      rows: [['Profit', ...[10, 11, 12, 13, 14].map((x) => two(profit(x)))]],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: profitCurve(profit, slopeOf, 16, [
      { x: 2, text: '2: level, a low point', at: [122, 236] },
      { x: 7, text: 'rising', at: [196, 156] },
      { x: 12, text: '12: level, the top', at: [180, 34] },
      { x: 15, text: 'falling', at: [282, 130] },
    ], [0, 2, 7, 12, 15]),
    alt: 'Profit curve of Devgiri Starch over the tonnes a day. It falls to a low point at 2 tonnes, rises steeply at 7, is level at its top at 12 and falls after it. Dashed lines touch the curve at 2, 7, 12 and 15 tonnes. Those at 2 and 12 are level.',
  },
  {
    type: 'steps',
    title: 'Lowest cost, and a duty: the same two tests',
    steps: [
      { title: 'Lowest average cost', md: `A stool maker has C = 4,500 + 60x + 5x². Average cost is 4,500/x + 60 + 5x. Its slope −4,500/x² + 5 is nil at x = ${Math.round(cheapest)}. The second derivative 9,000/x³ is positive: a lowest point. Average cost is ${rs(shop(30) / 30)}, and MC = 60 + 10x is ${rs(360)} as well. **At its lowest point, average cost equals marginal cost.** This output is cheap, but not always the most profitable: demand has not been asked.` },
      { title: 'The order size', md: `A dairy uses 7,200 kg of sugar a year. An order costs ₹ 400 plus ₹ 1 for each kg. Keeping a kg for a year costs ₹ 4, and half a lot q is in store on average. T = 7,200/q × (400 + q) + 2q = 28,80,000/q + 7,200 + 2q. The slope −28,80,000/q² + 2 is nil at **q = 1,200**. The carriage of ₹ 7,200 has no slope, so it does not touch the lot.` },
      { title: 'A duty on each unit', md: `A lamp maker has p = 200 − 2x and C = 500 + 40x + 2x². MR = MC: 200 − 4x = 40 + 4x, so x = ${lamps(0)} and p = ${rs(lampPrice(lamps(0)))}. A duty of ₹ 16 on each lamp joins marginal cost: 200 − 4x = 56 + 4x, so x = ${lamps(16)} and p = ${rs(lampPrice(lamps(16)))}. Buyers bear ₹ 4 of the ₹ 16, the firm the rest.` },
      { title: 'Which duty brings the state most?', md: `With a duty of t, the firm makes x = (160 − t) ÷ 8. The state gets t × x = 20t − t²/8. The slope 20 − t/4 is nil at **t = ${rs(80)}**, with ${lamps(80)} lamps and ${rs(80 * lamps(80))}. A higher duty brings less.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Where the calculation needs your judgement**',
      `**A limit.** Say the starch works can make at most 5 tonnes a day. The top at 12 is out of reach. From 2 to 5, profit rises, so 5 is the best of these. P(5) = ${two(profit(5))} is a loss, but smaller than the 60 lost at a standstill. So the firm runs. With a limit of 3 tonnes, P(3) = ${two(profit(3))}, and the plant is better left idle. **Always compare the ends of the range with the level points.**`,
      '**Whole numbers.** If the best number of depots is 4.5, work out the cost of 4 **and** of 5. The nearer whole number is not always the better one.',
      `**A flat top.** Near the best point the slope is close to nil, so a small error costs little. Twice the best lot of sugar costs ${rs(stock(2400))} a year instead of ${rs(stock(1200))}. A round lot near the best one is fine.`,
      '**A jump.** A second shift with its own supervisor adds a sum all at once. No slope shows it. Compare total profit with and without the shift.',
      '**A fitted function.** Price and cost functions are drawn through past figures. They are safe only near those figures. If the best price lies far outside, move towards it in steps and measure again. The second test does not help here: it checks the function, not the market.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply try all outputs?**',
      'For one firm with a few outputs, you may. A table of profits is even a good proof.',
      'But the rule MR = MC tells more than a table. It shows **why** an output is best, what a duty or a dearer material will do to it, and that a higher rent will not move it at all.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Slope of total cost', 'Marginal cost: what a small step more of output adds to total cost.', 'C = 60 + 4x → MC = 4.', 'Keeping the fixed cost in the slope.'),
  card('c1', 'Slope of a/x', '−a/x². The minus shows that a/x falls as x grows.', '4,500/x → −4,500/x².', 'Losing the minus sign.'),
  card('c1', 'Slope of √x and of ln x', '√x: 1/(2√x). ln x: 1/x.', '50√x → 25/√x; 300 ln x → 300/x.', 'Forgetting the ½ of the root.'),
  card('c1', 'Slope of e^(mx)', 'm × e^(mx): the function stays, and the m of the power comes in front.', 'e^(−0.02x) → −0.02e^(−0.02x).', 'Lowering the power by one, as with xⁿ.'),
  card('c1', 'Slope of a product u × v', 'Slope of u × v, plus u × slope of v.', 'xe^(−2x) → e^(−2x) − 2xe^(−2x).', 'Multiplying the two slopes.'),
  card('c2', 'First test for a best point', 'The first derivative must be nil: a necessary condition.', '−x² + 14x − 24 = 0 at 2 and at 12.', 'Stopping here. A low point is level too.'),
  card('c2', 'Second test for a top', 'At the level point, the second derivative is negative.', '14 − 2x at 12: −10.', 'Reading a minus sign as a minimum.'),
  card('c2', 'Second test for a bottom', 'At the level point, the second derivative is positive.', '9,000/x³ is above nil: a lowest cost.', 'Reading a plus sign as a maximum.'),
  card('c2', 'First and second derivative both nil', 'The test gives no answer. Look at the slope on both sides of the point.', '−x⁴ has a top at 0, x³ only a pause.', 'Saying that there can be no top or bottom.'),
  card('c3', 'Best output of a firm', 'MR = MC, and the slope of MC is above the slope of MR.', '150 − 4x = x² − 18x + 174 at x = 12.', 'Setting the price equal to marginal cost when the firm can move the price.'),
  card('c3', 'Total cost from average cost', 'C = average cost × x. Only then take the slope.', '4,500/x + 60 + 5x → C = 4,500 + 60x + 5x².', 'Taking the variable part of the average for marginal cost.'),
  card('c3', 'Best spending on advertising', 'Spend until the last rupee brings one rupee of contribution.', '400 × 60√y − 1,000y has its top at y = 144.', 'Counting the price of the extra units instead of their contribution.'),
  card('c4', 'Highest sales value', 'Marginal revenue is nil, and elasticity is 1.', 'p = 200 − 2x: MR = 200 − 4x = 0 at 50.', 'Taking it for the highest profit.'),
  card('c4', 'Best price if elasticity E is the same at all prices', 'p = MC × E ÷ (E − 1), with E above 1.', 'MC ₹ 600, E = 6: ₹ 720.', 'Adding 1 ÷ E of the cost.'),
  card('c5', 'Average cost at its lowest point', 'It equals marginal cost there.', '30 stools: both ₹ 360.', 'Taking this output for the most profitable one.'),
  card('c5', 'Order size from the slope of yearly cost', 'q = √(2 × yearly use × cost of an order ÷ cost of keeping a unit).', '√(2 × 7,200 × 400 ÷ 4) = 1,200.', 'Adding carriage for each unit to the cost of an order.'),
  card('c5', 'Cheapest speed for a trip', 'Fuel an hour kv², other cost an hour w: v = √(w ÷ k).', '√(810 ÷ 0.4) = 45 km an hour.', 'Looking for the lowest cost of an hour, not of a kilometre.'),
  card('c6', 'Duty on each unit', 'It is added to marginal cost: output falls and the price rises, by less than the duty if demand is a straight line and marginal cost does not fall.', 'Duty ₹ 16: price up by ₹ 4.', 'Adding the whole duty to the price.'),
  card('c6', 'Licence fee or tax on profit', 'Neither moves the best output of a firm that goes on working.', 'Still 20 lamps at ₹ 160.', 'Passing a fixed fee on to buyers.'),
  card('c6', 'Commission of s% on sales', 'The firm keeps (100 − s)% of MR. The best price rises.', '20% on a cost of ₹ 200 acts like a cost of ₹ 250.', 'Raising the cost by s% only.'),
  card('c7', 'Best output beyond the capacity', 'If profit rises up to the limit, fill the plant, but compare with standing still.', 'Limit 3 t: loss of 78, against 60 when idle.', 'Filling the plant without a look at the result.'),
  card('c7', 'Best number is not whole', 'Work out the whole numbers on both sides and compare.', 'n = 4.5: cost at 4 and at 5.', 'Rounding to the nearer one.'),
  card('c7', 'Limits of a fitted function', 'It holds near the figures from which it was fitted. Go beyond them in small steps.', 'Prices tried: ₹ 80 to ₹ 120; best by formula: ₹ 190.', 'Taking the second test for a proof of the function.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The monthly cost of a printer is C = 9,000 + 14x, where x is the number of calendars. Next year only the rent will rise, by ₹ 1,000 a month. What will happen to the slope dC/dx?',
    hints: ['Which part of C does the rent change?'],
    working: 'New cost: 10,000 + 14x. The slope is 14, as before.',
    explanation: 'The slope stays at ₹ 14. Rent is a fixed amount, and one more calendar does not raise it.',
    choices: [
      ['It rises by ₹ 1,000', 'Put a fixed amount into the slope.', 'The slope only shows what one more calendar adds.', 'key'],
      'It stays at ₹ 14',
      ['It rises, but by less than ₹ 1,000', 'Mixed up marginal and average cost.', 'Average cost rises a little for each calendar. Marginal cost does not.'],
      ['It falls, as each calendar bears less rent', 'Mixed up two outputs with two rents.', 'The slope has no share of the rent in it, at any output.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The sales manager of a tile maker has found the price at which sales value is highest, and is proud of it. One more tile costs ₹ 30 to make at any output. Demand is a falling straight line. How should the price be changed for the highest profit?',
    hints: ['What is marginal revenue at the highest sales value?'],
    working: 'At the highest sales value MR = 0, but MC = ₹ 30. Fewer tiles save ₹ 30 each and cost almost no sales value.',
    explanation: 'The price should rise. At the present price, the last tile adds nothing to sales value and costs ₹ 30.',
    choices: [
      ['It is right already, as sales value is highest', 'Took sales value for profit.', 'The last tiles bring no sales value but cost ₹ 30 each to make.', 'key'],
      ['It should fall, to sell more tiles', 'Took more tiles for more profit.', 'Beyond the highest sales value, each further tile even lowers it.'],
      'It should rise, so that fewer tiles are sold',
      ['It should rise by exactly ₹ 30', 'Passed on the whole cost of a tile.', 'On a straight line, the best price lies ₹ 15 above this one: half of the marginal cost.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A dairy orders sugar in the best lot of 1,200 kg. Yearly use and the cost of keeping a kg stay the same, but the cost of an order falls from ₹ 400 to ₹ 100. What is the best lot now?',
    hints: ['The lot depends on the square root of the cost of an order.'],
    working: 'The cost of an order falls to one fourth. √(1/4) = ½. 1,200 × ½ = 600 kg.',
    explanation: '600 kg. A lot moves with the square root of the cost of an order, so a fourth of the cost means half the lot.',
    choices: [
      ['300 kg, a fourth of the old lot', 'Took lot and cost for a simple proportion.', 'q² falls to a fourth, so q itself falls to one half.', 'key'],
      ['1,200 kg, as the yearly use is the same', 'Overlooked the cost of an order.', 'Cheap orders make it worth while to order more often.'],
      ['2,400 kg, as orders are cheaper', 'Turned the effect round.', 'With cheap orders there is less reason to hold large stocks.'],
      '600 kg, half of the old lot',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A state can take the same sum from a firm in two ways: by a duty on each unit or by a yearly licence fee. The firm goes on working in both cases. Which way leaves the firm and its buyers better off?',
    hints: ['Which of the two changes the output?'],
    working: 'The duty lowers output and raises the price. The fee moves neither. If the state gets the same sum, the firm keeps more with the fee, as it stays at its best output.',
    explanation: 'The licence fee. Buyers pay the old price, and the firm loses only the fee. The duty also drives it away from its best output.',
    choices: [
      ['The duty, as buyers bear a part of it', 'Forgot the units that are no longer sold.', 'The firm also loses the profit on them, and buyers pay more.', 'key'],
      'The licence fee, as output and price stay',
      ['Neither, as the state gets the same sum', 'Looked at the state alone.', 'With the duty, some units that would have paid are no longer made. This loss helps nobody.'],
      ['The duty, as it falls with output', 'Took a lower output for a gain.', 'The firm makes less because each unit pays less, not because it wants to.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Profit P = 40x − x² − 100 was fitted to outputs between 8 and 14 units a day. The firm now makes 14. What is the soundest advice?',
    hints: ['Where is the top? And where are the data?'],
    working: 'dP/dx = 40 − 2x = 0 at x = 20. At 14 the slope is still +12. The data end at 14.',
    explanation: 'Raise output in small steps and measure again. The function points upwards, but 20 lies outside all that has been seen.',
    choices: [
      ['Go to 20 units at once, as the second test is passed', 'Took the second test for a proof of the function.', 'The test shows that 20 is the top of the formula. It cannot show that the formula holds there.', 'key'],
      ['Stay at 14 units, as nothing is known beyond', 'Threw the hint away.', 'The slope at 14 is clearly positive, so a small step more is likely to pay.'],
      ['Go back to 11 units, the middle of the data', 'Went where the data are, against the slope.', 'At 11, profit by the function is lower than at 14.'],
      'Raise output step by step, and measure again',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: over the hill and down again'),
  cardsLevel(T, 2, 'Cards: slopes, tests and best points'),
  questionLevel(T, 3, 'recognition', 'Slopes and level points', 10, 0.8, {
    templateIds: ['N14.true-about-slopes', 'N14.slope-of-a-business-function', 'N14.top-or-bottom', 'N14.what-a-change-does'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step to the best point', 10, 0.7, {
    templateIds: ['N14.cost-of-about-one-more', 'N14.make-more-or-less', 'N14.group-with-a-falling-fare', 'N14.slope-of-a-business-function'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Best output, price and lot', 8, 0.7, {
    templateIds: ['N14.best-output-with-a-curved-cost', 'N14.highest-sales-value-on-a-curve', 'N14.cheapest-speed', 'N14.order-size-with-carriage'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Duties, advertising and whole numbers', 10, 0.7, {
    templateIds: ['N14.price-rise-after-a-duty', 'N14.best-spending-on-advertising', 'N14.price-from-elasticity-and-cost', 'N14.whole-number-of-depots', 'N14.using-the-result', 'N14.match-terms', 'N14.tf-limits'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'complex', 'Two functions at once', 10, 0.7, {
    templateIds: ['N14.price-from-an-average-cost-function', 'N14.fixed-cost-behind-the-best-output', 'N14.profit-missed-at-the-lowest-average-cost', 'N14.cost-of-a-wrong-order-size', 'N14.duty-that-brings-most', 'N14.price-with-a-commission-on-sales', 'N14.best-output-with-a-small-plant', 'N14.three-statements-on-best-output'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Derivative', definition: 'The slope of a function: how much it changes for a very small step of x.' },
  { term: 'Second derivative', definition: 'The slope of the slope. Its sign tells to which side the curve bends.' },
  { term: 'Marginal cost', definition: 'What a small step more of output adds to total cost.' },
  { term: 'Marginal revenue', definition: 'What a small step more of output adds to sales value.' },
  { term: 'Critical value', definition: 'A value of x at which the first derivative is nil. The point of the curve there is called a critical, stationary or level point.' },
  { term: 'Maximum', definition: 'A point that is higher than all points near it.' },
  { term: 'Minimum', definition: 'A point that is lower than all points near it.' },
  { term: 'Point of inflexion', definition: 'A point at which the curve changes the side to which it bends.' },
  { term: 'Necessary condition', definition: 'Something that must be true at a best point, but does not prove it alone: the nil slope.' },
  { term: 'Sufficient condition', definition: 'Something that proves the point: a nil slope together with the right sign of the second derivative.' },
  { term: 'Average revenue', definition: 'Sales value divided by units, which is the price.' },
  { term: 'Fitted function', definition: 'A formula drawn through past figures. It is safe only near them.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M13',
    unitTitle: 'Business application of maxima and minima',
    title: 'Maxima and minima for a firm',
    summary:
      'The few rules of calculus a firm needs, with the reason for each: the nil slope and the second test, the best output and price with curved cost or demand, the lowest average cost and the order size, what duties, commissions and fixed sums do to the best output, and how far a limit, a whole number or a fitted function changes the advice.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
