/**
 * C32 Break-even with several products, stepped costs and charts: the topic pack. The mix as one product, own
 * and common fixed cost, a mix that moves, fixed cost in steps, units at two rates of contribution, the
 * contribution, cash and multi-product charts, two firms on one chart, and what-if tests.
 */
import { toDecimals } from '@/engine/math/round';
import { breakEvensInSteps, pathBreakEven, profitPath } from '@/engine/costing/breakEven';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C32';

const concepts: Concept[] = [
  { id: 'c1', title: 'The mix as one product', oneLiner: 'Put the products together in the ratio in which they sell, and treat that batch as one product.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Own and common fixed cost', oneLiner: 'A product first covers the fixed cost that it alone causes. The firm breaks even only when the common cost is covered too.', links: ['c1'] },
  { id: 'c3', title: 'When the mix moves', oneLiner: 'With the same total units, a change of mix changes the average contribution, the profit and the break-even point.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Fixed cost that rises in steps', oneLiner: 'Each range of output has its own fixed cost. A break-even point counts only if it lies in its own range.', links: ['c5', 'c8'] },
  { id: 'c5', title: 'Units that contribute less', oneLiner: 'Overtime, a dearer source or a lower price for extra sales gives later units a contribution of their own.', links: ['c4'] },
  { id: 'c6', title: 'Contribution, cash and P/V charts', oneLiner: 'Each chart stacks or orders the same figures in another way, to show one thing clearly.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Two firms, two cost structures', oneLiner: 'High fixed cost with a high P/V ratio wins in good times and loses in bad ones.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Relevant range and what-if tests', oneLiner: 'The figures hold only near the outputs the firm knows. Test how far each one may slip before the profit is gone.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Kaveri Toys: three toys sold 5 : 3 : 2 by units, planned sales of 10,000 toys a year. */
export const TOYS = [
  { name: 'Puzzle', price: 200, variable: 140, units: 5000, own: 90_000 },
  { name: 'Blocks', price: 250, variable: 150, units: 3000, own: 120_000 },
  { name: 'Train', price: 600, variable: 450, units: 2000, own: 150_000 },
] as const;
const COMMON = 360_000;
const each = TOYS.map((t) => t.price - t.variable);
const units = TOYS.reduce((s, t) => s + t.units, 0);
export const FIXED = TOYS.reduce((s, t) => s + t.own, COMMON);
const contribution = TOYS.reduce((s, t, i) => s + t.units * (each[i] as number), 0);
export const AVERAGE = contribution / units;
export const EVEN = FIXED / AVERAGE;
export const PROFIT = contribution - FIXED;
export const OWN_EVEN = TOYS.map((t, i) => t.own / (each[i] as number));
/** After the drift to 75%, 15% and 10% of units. */
export const DRIFT = { average: 75, even: FIXED / 75, profit: units * 75 - FIXED } as const;
/** One assembly line makes 12,000 toys; a second adds ₹ 4,50,000. */
export const STEP = { limit: 12_000, extra: 450_000, top: 20_000 } as const;
export const POINTS = breakEvensInSteps([{ upTo: STEP.limit, fixed: FIXED }, { upTo: STEP.top, fixed: FIXED + STEP.extra }], AVERAGE);
export const REGAIN = STEP.limit + STEP.extra / AVERAGE;
const lines = TOYS.map((t, i) => ({ sales: t.units * t.price, contribution: t.units * (each[i] as number) }));
const sales = lines.reduce((s, l) => s + l.sales, 0);
export const PATH = profitPath(lines, FIXED);
export const CROSSING = pathBreakEven(lines, FIXED) as number;
export const AVERAGE_LINE = (FIXED * sales) / contribution;

const n = (x: number) => (x < 0 ? `(${r(-x).replace('₹ ', '')})` : r(x).replace('₹ ', ''));
const p2 = (x: number) => `${Number(toDecimals(x * 100, 2))}%`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In a poor year Kaveri Toys sells just enough of each toy to cover that toy’s own fixed cost. What is the result of the firm?',
    hints: ['Which cost has nobody covered?'],
    working: 'Each toy covers its own fixed cost and nothing more. The common fixed cost of ₹ 3,60,000 is left uncovered.',
    explanation: 'A loss of ₹ 3,60,000, the whole common fixed cost.',
    choices: [
      ['It breaks even', 'Took three break-even toys to make a break-even firm.', 'The rent and office cost, common to all the toys, are still to be covered.', 'key'],
      'A loss of ₹ 3,60,000',
      ['A loss of ₹ 7,20,000', 'Took all the fixed cost as uncovered.', 'The toys did cover ₹ 3,60,000 of their own fixed cost.'],
      ['A profit of ₹ 1,80,000', 'Gave the planned profit.', 'That needs the planned sales of 10,000 toys.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Kaveri Toys has started its second assembly line and sells 14,000 toys in the usual mix. How does its profit compare with that of 12,000 toys made on one line?',
    hints: ['How much do the 2,000 extra toys contribute? What did they cost in fixed cost?'],
    working: '2,000 toys × ₹ 90 = ₹ 1,80,000 of extra contribution, against ₹ 4,50,000 of extra fixed cost.',
    explanation: 'It is lower by ₹ 2,70,000. The second line pays for itself only beyond 17,000 toys.',
    choices: [
      ['Higher by ₹ 1,80,000', 'Counted the extra contribution and left out the step.', 'The second line adds ₹ 4,50,000 of fixed cost.', 'key'],
      ['The same, since both are above break-even', 'Took every output above break-even as equally good.', 'Break-even says only that there is no loss.'],
      ['Lower by ₹ 4,50,000', 'Counted the step and left out the extra contribution.', 'The 2,000 extra toys bring in ₹ 1,80,000.'],
      'Lower by ₹ 2,70,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- the two charts

const lakh = (x: number) => String(Number(toDecimals(x / 100_000, 1)));
const seg = (a: readonly [number, number], b: readonly [number, number], width: number, dash = '') =>
  `<line x1="${toDecimals(a[0], 1)}" y1="${toDecimals(a[1], 1)}" x2="${toDecimals(b[0], 1)}" y2="${toDecimals(b[1], 1)}" stroke="currentColor" stroke-width="${width}"${dash === '' ? '' : ` stroke-dasharray="${dash}"`}/>`;
const label = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
const dot = (at: readonly [number, number]) => `<circle cx="${toDecimals(at[0], 1)}" cy="${toDecimals(at[1], 1)}" r="4"/>`;

/** Contribution against a fixed cost line with one step. */
function stepChart(): string[] {
  const at = (u: number, rupees: number): [number, number] => [45 + u * 0.012, 215 - rupees * 0.0001];
  const second = FIXED + STEP.extra;
  return [
    seg(at(0, 0), at(STEP.top, 0), 1.5),
    seg(at(0, 0), at(0, 1_900_000), 1.5),
    seg(at(0, 0), at(STEP.top, STEP.top * AVERAGE), 2.5),
    seg(at(0, FIXED), at(STEP.limit, FIXED), 2.5),
    seg(at(STEP.limit, FIXED), at(STEP.limit, second), 1, '2 3'),
    seg(at(STEP.limit, second), at(STEP.top, second), 2.5),
    ...POINTS.map((p) => dot(at(p, p * AVERAGE))),
    ...POINTS.map((p) => seg(at(p, p * AVERAGE), at(p, 0), 1, '2 3')),
    label(12, 16, '₹ lakh'),
    label(38, 219, '0', 'end'),
    label(38, 147, lakh(FIXED), 'end'),
    label(38, 102, lakh(second), 'end'),
    label(141, 230, n(POINTS[0] as number), 'middle'),
    label(201, 230, n(POINTS[1] as number), 'middle'),
    label(285, 230, n(STEP.top), 'middle'),
    label(165, 246, 'Toys sold', 'middle'),
    label(290, 38, 'Contribution'),
    label(290, 102, 'Fixed cost'),
  ];
}

/** Profit against sales, one toy after another, with the average line dotted. */
function pathChart(): string[] {
  const top = 262;
  const at = (s: number, p: number): [number, number] => [45 + s * 0.00008, top + 50 - p * 0.00018];
  const corners = PATH.map((c) => at(c.sales, c.profit));
  const names = ['Blocks', 'Puzzle', 'Train'];
  return [
    seg(at(0, 0), at(sales, 0), 1.5),
    seg(at(0, 200_000), at(0, -780_000), 1.5),
    ...corners.slice(1).map((c, i) => seg(corners[i] as [number, number], c, 2.5)),
    seg(corners[0] as [number, number], corners[3] as [number, number], 1, '5 4'),
    dot(at(CROSSING, 0)),
    label(12, top + 10, '₹ lakh'),
    label(38, top + 54, '0', 'end'),
    label(38, top + 184, `−${lakh(FIXED)}`, 'end'),
    label(290, top + 22, `Profit ${lakh(PROFIT)}`),
    label(290, top + 54, 'Sales'),
    label(50, top + 118, names[0] as string),
    label(135, top + 90, names[1] as string, 'end'),
    label(252, top + 72, names[2] as string),
    label(217, top + 40, lakh(CROSSING), 'end'),
    label(150, top + 150, 'Average line'),
    seg([148, top + 142], [128, top + 124], 1),
  ];
}

const charts = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 456"><g fill="currentColor" font-size="12">${[...stepChart(), ...pathChart()].join('')}</g></svg>`;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One firm, three toys, one rent**',
      `A firm with one product divides its fixed cost by the contribution of a unit. Kaveri Toys sells three toys, and each contributes a different sum. It plans to sell ${n(units)} toys a year, in the ratio 5 : 3 : 2.`,
      '',
      'The way out is to pack them into a **batch**: 5 puzzles, 3 sets of blocks and 2 trains. If the mix holds, the firm sells only batches, and a batch behaves like a single product.',
      '',
      'Fixed cost needs care too. Some of it belongs to **one toy alone**, such as its mould or its advertising, and would stop with that toy. The rest is **common**: rent, office and security. No toy causes it, and all of them together must cover it.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: when does Kaveri Toys break even?',
    md: [
      `A batch of 10 toys contributes 5 × ₹ 60 + 3 × ₹ 100 + 2 × ₹ 150 = ₹ 900, or **${r(AVERAGE)} a toy on average**. All fixed cost comes to ${r(FIXED)}, with ${r(COMMON)} of it common.`,
      '',
      `Break-even is ${r(FIXED)} ÷ ₹ 900 = 800 batches, or **${n(EVEN)} toys**: 4,000 puzzles, 2,400 blocks and 1,600 trains. At the planned ${n(units)} toys the profit is ${r(contribution)} − ${r(FIXED)} = ${r(PROFIT)}.`,
      '',
      `The last line of the table answers another question: how many of each toy cover that toy’s **own** fixed cost? Selling only those numbers would leave the common ${r(COMMON)} as a loss.`,
      '',
      `**The mix moves.** Suppose ${n(units)} toys are sold, but 75% are puzzles, 15% blocks and 10% trains. The average contribution falls to ₹ 45 + ₹ 15 + ₹ 15 = ₹ ${DRIFT.average}. Profit drops to ${r(DRIFT.profit)}, and break-even rises to ${n(DRIFT.even)} toys. No price, cost or total has changed.`,
    ].join('\n'),
    table: {
      caption: 'The three toys',
      head: ['Particulars', ...TOYS.map((t) => t.name)],
      rows: [
        ['Price (₹)', ...TOYS.map((t) => n(t.price))],
        ['Variable cost (₹)', ...TOYS.map((t) => n(t.variable))],
        ['Contribution per toy (₹)', ...each.map(n)],
        ['Toys in a batch', '5', '3', '2'],
        ['Fixed cost of its own (₹)', ...TOYS.map((t) => n(t.own))],
        ['Toys that cover it', ...OWN_EVEN.map(n)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'When more output needs more fixed cost',
    steps: [
      { title: 'The step', md: `One assembly line can make ${n(STEP.limit)} toys. A second line adds ${r(STEP.extra)} a year and lifts capacity to ${n(STEP.top)}. The fixed cost is ${r(FIXED)} up to ${n(STEP.limit)} toys and ${r(FIXED + STEP.extra)} beyond.` },
      { title: 'A point for each range', md: `${r(FIXED)} ÷ ${r(AVERAGE)} = ${n(POINTS[0] as number)} toys, which one line can make. ${r(FIXED + STEP.extra)} ÷ ${r(AVERAGE)} = ${n(POINTS[1] as number)} toys, which needs both. Each lies in its own range, so the firm **breaks even twice**. Between ${n(STEP.limit)} and ${n(POINTS[1] as number)} toys it is back in loss.` },
      { title: 'A point that is not real', md: 'If the step were ₹ 2,70,000, the second sum would give 11,000 toys. One line makes those, so the point does not exist. The firm would never fall back into loss, though its profit would drop.' },
      { title: 'When is the step worth while?', md: `One full line earns ${r(STEP.limit * AVERAGE - FIXED)}. The second line must win back its own cost: ${r(STEP.extra)} ÷ ${r(AVERAGE)} = 5,000 toys. So the firm needs more than ${n(REGAIN)} toys, not ${n(POINTS[1] as number)}, before it is better off with two lines.` },
      { title: 'Or overtime?', md: `In overtime a toy costs ₹ 60 more, so each contributes ₹ 30. No fixed cost is added. On the toys beyond ${n(STEP.limit)}, a second line earns ₹ 90 each less ${r(STEP.extra)}, and overtime ₹ 30 each. The two agree at ${r(STEP.extra)} ÷ ₹ 60 = 7,500 toys. So overtime is better up to 19,500 toys in all.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'diagram',
    svg: charts,
    alt: `Two charts, one above the other. First, contribution and stepped fixed cost of Kaveri Toys. Toys sold run along the bottom from 0 to ${n(STEP.top)}, and rupees up the side. The contribution line climbs from zero to ${r(STEP.top * AVERAGE)}. The fixed cost line is level at ${r(FIXED)} up to ${n(STEP.limit)} toys, jumps, and is level at ${r(FIXED + STEP.extra)} beyond. The lines meet at ${n(POINTS[0] as number)} toys and again at ${n(POINTS[1] as number)}. Second, the P/V chart. Sales run along the axis. A bent line starts ${r(FIXED)} below the axis. It climbs through Blocks, then Puzzle, then Train, each stretch flatter than the last, crosses the axis at sales of ${r(CROSSING)} and ends at a profit of ${r(PROFIT)} at sales of ${r(sales)}. A dashed straight line joins the same start and end.`,
  },
  {
    type: 'example',
    title: 'Three charts, and what each one shows best',
    md: [
      '**P/V chart of several products.** Rank the toys by P/V ratio and draw them one after another. The table gives the corners of the line. The steepest stretch comes first, so the line shows at a glance which toy lifts the firm fastest.',
      `The bent line meets the axis at ${r(CROSSING)}. That is break-even only if all the blocks are sold first, then all the puzzles. The **dashed average line** joins the start and the end. It shows break-even at the usual mix, ${r(AVERAGE_LINE)}. Give this one as the break-even point.`,
      '**Contribution break-even chart.** Draw the variable cost line first, from zero, and stack the fixed cost on it. The gap between the sales line and the variable cost line is contribution, which the usual chart hides.',
      '**Cash break-even chart.** Leave out depreciation and other costs that need no payment. The lines then cross earlier, where cash received equals cash paid.',
    ].join('\n'),
    table: {
      caption: 'Corners of the P/V line (₹)',
      head: ['After', 'P/V ratio', 'Contribution', 'Running sales', 'Running profit or (loss)'],
      rows: [
        ['Nil sales', '—', '—', 'Nil', n(PATH[0]?.profit ?? 0)],
        ['Blocks', '40%', n(300_000), n(PATH[1]?.sales ?? 0), n(PATH[1]?.profit ?? 0)],
        ['Puzzle', '30%', n(300_000), n(PATH[2]?.sales ?? 0), n(PATH[2]?.profit ?? 0)],
        ['Train', '25%', n(300_000), n(PATH[3]?.sales ?? 0), n(PATH[3]?.profit ?? 0)],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Two firms with the same profit: which is safer?**',
      'Firm P has sales of ₹ 20,00,000, a P/V ratio of 25% and fixed cost of ₹ 3,00,000. Firm Q has the same sales, a ratio of 50% and fixed cost of ₹ 8,00,000. Both earn ₹ 2,00,000.',
      'If sales rise by 10%, P earns ₹ 2,50,000 and Q ₹ 3,00,000. If they fall by 10%, P earns ₹ 1,50,000 and Q ₹ 1,00,000. Q does better in a boom and worse in a slump. Their profits agree where **difference in fixed cost ÷ difference in P/V ratio** says: ₹ 5,00,000 ÷ 25% = ₹ 20,00,000.',
      'On one P/V chart, Q’s line starts lower and climbs faster. The two lines cross at that sales figure.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: `What if? How far each figure of Kaveri Toys may slip before the profit of ${r(PROFIT)} is gone`,
      head: ['Figure that slips', 'Profit ÷', 'Room before a loss'],
      rows: [
        ['Selling prices fall', `Sales of ${r(sales)}`, p2(PROFIT / sales)],
        ['Variable cost rises', `Variable cost of ${r(sales - contribution)}`, p2(PROFIT / (sales - contribution))],
        ['Units sold fall, mix unchanged', `Contribution of ${r(contribution)}`, p2(PROFIT / contribution)],
        ['Fixed cost rises', `Fixed cost of ${r(FIXED)}`, p2(PROFIT / FIXED)],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**How far can the straight lines be trusted?**',
      'Only over the **relevant range**, the span of output for which the firm knows its costs. Far below it, some “fixed” staff and space would be given up. Far above it come new steps, overtime, and price cuts to win more buyers.',
      'The what-if table shows where to look first. Prices have the least room, so a small mistake there matters most. Fixed cost has the most. When a paper asks for the limits of break-even analysis, name an assumption, say how it fails in practice, and say what that does to the answer.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Break-even with several products, in units', 'Make a batch in the ratio of units sold. Batches = all fixed cost ÷ contribution of a batch. Then multiply by the units of each product in a batch.', '₹ 7,20,000 ÷ ₹ 900 = 800 batches of 10 = 8,000 units.', 'Taking the simple average of the contributions.'),
  card('c1', 'Which weights: units or sales value?', 'Weight contribution per unit by shares of units. Weight P/V ratios by shares of sales value.', '50% of units may be only 34% of sales value.', 'Using shares of units on P/V ratios.'),
  card('c2', 'Fixed cost of a product’s own', 'Fixed cost that would stop if the product were given up, such as its own advertising. Own cost ÷ its contribution per unit = the units at which it begins to help the firm.', '₹ 90,000 ÷ ₹ 60 = 1,500 units.', 'Adding a share of the common cost.'),
  card('c2', 'Common fixed cost and break-even', 'It belongs to no single product. The firm breaks even when all products together have covered their own fixed costs and the common one.', 'Three products, each just covering its own cost, leave the common cost as a loss.', 'Sharing it out to find a break-even point for each product.'),
  card('c3', 'A change of sales mix', 'More of the products with a low contribution per unit lowers the average, the profit and the margin of safety, and raises break-even.', 'Average down from ₹ 90 to ₹ 75: break-even up from 8,000 to 9,600 units.', 'Expecting the same profit from the same total units.'),
  card('c3', 'Units of the better product needed', 'Find the contribution if every unit were the poorer product. Shortfall ÷ difference in contribution = units of the better one.', 'Shortfall ₹ 60,000 and difference ₹ 30: 2,000 units.', 'Dividing the shortfall by the whole contribution.'),
  card('c4', 'Break-even with a step in fixed cost', 'Work out fixed cost ÷ contribution for each range. Keep the point only if it lies in that range.', '8,000 units with one line; 13,000 with two.', 'Accepting a point that the range cannot reach.'),
  card('c4', 'Two break-even points', 'A step can push the firm back into loss just after it, so profit begins twice.', 'Profit from 8,000 to 12,000 units, loss up to 13,000, then profit again.', 'Thinking that profit is safe once break-even is passed.'),
  card('c4', 'When does a step pay?', 'Old capacity + step ÷ contribution per unit. Only beyond that output is profit higher than at the old full capacity.', '12,000 + ₹ 4,50,000 ÷ ₹ 90 = 17,000 units.', 'Stopping at the new break-even point.'),
  card('c5', 'Later units that contribute less', 'Take the contribution of the first units from fixed cost. Divide what is left by the lower contribution, and add the first units.', 'First 2,000 at ₹ 30, rest at ₹ 20, fixed cost ₹ 90,000: 3,500 units.', 'Using one contribution for all the units.'),
  card('c6', 'P/V chart of several products', 'Start below the axis by the fixed cost. Draw the products one after another, highest P/V ratio first. The dashed line from start to end shows the usual mix.', 'Blocks 40%, Puzzle 30%, Train 25%.', 'Reading break-even from the bent line.'),
  card('c6', 'Contribution break-even chart', 'Variable cost is drawn first and fixed cost is stacked on top. The gap from sales down to variable cost is contribution.', 'The two cost lines run parallel, apart by the fixed cost.', 'Drawing the fixed cost at the bottom.'),
  card('c6', 'Cash break-even chart', 'Leaves out costs that take no cash. Its lines cross where cash received equals cash paid.', 'Without depreciation the crossing moves to the left.', 'Taking the point as the start of profit.'),
  card('c7', 'Sales at which two firms earn the same', 'Difference in fixed cost ÷ difference in P/V ratio.', '₹ 5,00,000 ÷ 25% = ₹ 20,00,000.', 'Adding the two fixed costs.'),
  card('c7', 'High P/V ratio with high fixed cost', 'Profit rises fast when demand grows and falls fast when it shrinks. Low fixed cost with a low ratio is steadier.', 'Sales down 10%: profit down by 50% in one firm and 25% in the other.', 'Judging two firms by the present profit alone.'),
  card('c8', 'Relevant range', 'The span of output over which fixed cost, unit cost and price are likely to stay as assumed.', 'Costs known for 6,000 to 9,000 units say little about 1,000.', 'Carrying the straight lines on to any output.'),
  card('c8', 'What-if test of a budget', 'Profit ÷ the total that changes = how far it may slip. Use sales for price, contribution for units, and the cost itself for a cost.', 'Profit ₹ 1,80,000 on contribution of ₹ 9,00,000: units may fall 20%.', 'Using sales as the base when units fall.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A dairy sells milk, curd and ghee from one plant. The manager finds a “break-even point for ghee” by adding a one-third share of the plant’s rent to the fixed cost of the ghee section. What is the main weakness of that figure?',
    hints: ['Would the figure change if the rent were shared in another way?'],
    working: 'The rent is common to all three. A share by litres, by value or by floor area would each give a different point for ghee, though nothing about ghee has changed.',
    explanation: 'It depends on how the rent is shared, not on ghee itself. A sound point for ghee uses only its own fixed cost.',
    choices: [
      ['It leaves out the profit wanted from ghee', 'Mixed up break-even with a target.', 'A break-even point never includes a profit.', 'key'],
      ['It should charge the whole rent to ghee', 'Let one product carry a common cost.', 'Milk and curd use the plant as well.'],
      'It changes with the way the rent is shared',
      ['It treats the rent as a fixed cost', 'Doubted a right step.', 'The rent is fixed. The trouble is that it is common.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A shop sold more units than planned, at the planned prices and unit costs, and its fixed cost was as planned. Yet its profit was lower. Which explanation fits?',
    hints: ['What else decides total contribution, besides the number of units?'],
    working: 'Total contribution = units × average contribution. Units rose and the total fell, so the average must have fallen. With each product’s contribution unchanged, only the mix can do that.',
    explanation: 'Buyers moved to products that contribute less per unit.',
    choices: [
      'Buyers moved to products that contribute less a unit',
      ['The shop had already passed its break-even point', 'Thought that profit slows down after break-even.', 'Beyond that point each unit adds its whole contribution to profit.', 'key'],
      ['Fixed cost per unit fell as more units were sold', 'Took a fall in unit cost as a cause of lower profit.', 'The total of the fixed cost is what matters, and it was as planned.'],
      ['The margin of safety was larger than planned', 'Took a result of profit for its cause.', 'A larger margin of safety would go with a higher profit.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A bakery finds that it breaks even at 900 cakes a day, using the cost of a cake made in normal time. Its bakers can make only 800 cakes in normal time. The rest need overtime. What is true of the real break-even point?',
    conventions: ['Even in overtime, a cake sells for more than its variable cost.'],
    hints: ['Do the cakes beyond the 800th contribute as much as the earlier ones?'],
    working: 'The first 800 cakes contribute as assumed. The sum left to cover is that of 100 normal cakes, and an overtime cake contributes less, so more than 100 of them are needed.',
    explanation: 'It is above 900 cakes, because the last part of the fixed cost is covered by cakes that contribute less.',
    choices: [
      ['It is 900 cakes, as fixed cost is unchanged', 'Looked at fixed cost only.', 'The contribution of the cakes beyond 800 is lower.', 'key'],
      ['It is 800 cakes, where overtime begins', 'Took the change of cost for the break-even point.', 'At 800 cakes part of the fixed cost is still uncovered.'],
      ['It is below 900 cakes, as more are made', 'Read the effect the wrong way.', 'Dearer cakes cover fixed cost more slowly.'],
      'It is above 900 cakes, as later ones contribute less',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'On a P/V chart of four products, the third stretch of the bent line runs downwards. What does this tell the manager?',
    hints: ['What does the slope of a stretch stand for?'],
    working: 'Each stretch climbs at the P/V ratio of its product. A fall means that the ratio is below zero: the product sells for less than its variable cost.',
    explanation: 'The third product has a negative contribution. Each sale of it takes away profit earned by the others.',
    choices: [
      ['The third product has the most fixed cost', 'Read the slope as fixed cost.', 'Fixed cost sets where the line starts, not how it climbs.', 'key'],
      'The third product sells below its variable cost',
      ['The firm breaks even while selling the third product', 'Read a fall as a crossing.', 'Break-even is where the line meets the axis.'],
      ['The third product has the lowest sales value', 'Read the slope as sales.', 'Sales set how long the stretch is, not which way it runs.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'Two taxi firms earn the same profit this year. One owns its cars and pays high fixed costs. The other hires a car for each trip. A long slump in travel is expected. Which firm will hold up better?',
    hints: ['Whose costs fall when trips fall?'],
    working: 'When trips fall, the hire charges fall with them. The cost of owning cars goes on.',
    explanation: 'The firm that hires cars. Its P/V ratio is low, so it loses little contribution, and it has little fixed cost to cover.',
    choices: [
      ['The firm that owns its cars, as each trip costs it less', 'Looked at the cost of a trip only.', 'A low cost per trip means that a large contribution is lost with each trip.', 'key'],
      ['Both alike, as they earn the same profit now', 'Took equal profit today for equal risk.', 'Their profits move at different speeds.'],
      'The firm that hires cars, as its costs fall with trips',
      ['Neither, as both have lost their margin of safety', 'Assumed a fact that is not given.', 'Both earn a profit now, so both have some margin.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: three toys and one rent'),
  cardsLevel(T, 2, 'Cards: batches, steps, charts and tests'),
  questionLevel(T, 3, 'recognition', 'Know the shapes', 10, 0.8, {
    templateIds: ['C32.how-the-cost-line-moves', 'C32.which-chart-is-it', 'C32.true-mix-and-own-cost', 'C32.tf-charts'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Batches, own cost and a moving mix', 8, 0.7, {
    templateIds: ['C32.total-units-for-a-profit', 'C32.mix-with-own-and-common-cost', 'C32.result-when-the-mix-drifts', 'C32.units-that-cover-their-own-cost'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Steps and dearer units', 10, 0.7, {
    templateIds: ['C32.break-even-past-the-step', 'C32.break-even-with-overtime-units', 'C32.passengers-for-one-more-bus', 'C32.true-relevant-range'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Charts, two firms and what-if tests', 10, 0.7, {
    templateIds: ['C32.height-of-the-profit-path', 'C32.reading-a-contribution-chart', 'C32.sales-at-which-two-firms-agree', 'C32.how-far-before-the-profit-goes'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Batch', definition: 'A set of products in the ratio in which they are sold, treated as one unit.' },
  { term: 'Sales mix', definition: 'The share of each product in total units or total sales value.' },
  { term: 'Average contribution', definition: 'Contribution per unit of all products, each weighted by its share of units.' },
  { term: 'Common fixed cost', definition: 'Fixed cost caused by several products together, which no single one can save.' },
  { term: 'Fixed cost of a product’s own', definition: 'Fixed cost that would stop if that product were given up.' },
  { term: 'Step cost', definition: 'A cost that is constant over a range of output and jumps to a higher sum in the next.' },
  { term: 'Relevant range', definition: 'The span of output over which the assumed pattern of cost holds.' },
  { term: 'Contribution break-even chart', definition: 'A chart with variable cost at the bottom, so that the gap up to sales shows contribution.' },
  { term: 'Cash break-even point', definition: 'The volume at which cash received equals cash paid.' },
  { term: 'P/V chart of several products', definition: 'A line of profit against sales with one stretch for each product, in order of P/V ratio.' },
  { term: 'What-if test', definition: 'A trial that changes one figure of a budget to see how profit answers; also called sensitivity analysis.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M3',
    unitTitle: 'Marginal costing',
    title: 'Break-even with several products, stepped costs and charts',
    summary:
      'Break-even for a mix of products with fixed cost of their own and in common, what happens when the mix moves, fixed cost in steps and units that contribute less, the contribution, cash and multi-product charts, two firms with different cost structures, and how far a budget can slip before the profit is gone.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
