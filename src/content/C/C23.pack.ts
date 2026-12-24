/**
 * C23 Cost, volume and profit; margin of safety: the topic pack. P/V ratio, break-even, target
 * profit, margin of safety and angle of incidence, two-period figures, charts, several products,
 * cash break-even and changes in price, cost or volume.
 */
import { toDecimals } from '@/engine/math/round';
import { pvRatio, salesFor, unitsFor } from '@/engine/costing/marginal';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C23';

const concepts: Concept[] = [
  { id: 'c1', title: 'The P/V ratio', oneLiner: 'Contribution as a percentage of sales: how much of each extra rupee of sales is left for fixed cost and profit.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'The break-even point', oneLiner: 'The sales at which total contribution just covers fixed cost, so there is no profit and no loss.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Sales for a wanted profit', oneLiner: 'Treat the profit wanted, before tax, as one more sum that contribution must cover.', links: ['c2'] },
  { id: 'c4', title: 'Margin of safety and angle of incidence', oneLiner: 'How far sales can fall before a loss begins, and how fast profit grows beyond break-even.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Working from two periods', oneLiner: 'With price, unit cost and fixed cost unchanged, change in profit ÷ change in sales is the P/V ratio.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'Break-even and P/V charts', oneLiner: 'Two pictures of the same figures: one shows sales against total cost, the other profit against sales.', links: ['c2', 'c4'] },
  { id: 'c7', title: 'Several products', oneLiner: 'Weight each P/V ratio by its share of sales. The combined ratio holds only while the mix does.', links: ['c1', 'c2'] },
  { id: 'c8', title: 'Changes and cash break-even', oneLiner: 'Price and unit cost move contribution; fixed cost moves only the sum to be covered; depreciation needs no cash.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Rohini Fans: one kind of table fan, figures for a year. */
export const FAN = { price: 400, variable: 240, fixed: 480_000, depreciation: 80_000, sold: 5000, target: 240_000 } as const;
const each = FAN.price - FAN.variable;
export const RATIO = pvRatio(FAN.price, FAN.variable);
export const EVEN = unitsFor(FAN.fixed, each);
export const TARGET_UNITS = unitsFor(FAN.fixed, each, FAN.target);
export const PROFIT = FAN.sold * each - FAN.fixed;
const sales = FAN.sold * FAN.price;
const margin = sales - EVEN * FAN.price;
/** After a price cut of 10%. */
export const CUT = { price: 360, even: unitsFor(FAN.fixed, 120), same: Math.ceil((FAN.sold * each) / 120) } as const;
export const CASH_EVEN = unitsFor(FAN.fixed - FAN.depreciation, each);
/** Fans at 40% and lamps at 20%, by share of sales value. */
export const MIX = { before: salesFor(FAN.fixed, 32), after: salesFor(FAN.fixed, 30) } as const;

const n = (x: number) => (x < 0 ? `(${r(-x).replace('₹ ', '')})` : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Rohini Fans has sold 3,000 fans this year and has just broken even. It now sells one more fan. By how much does its profit rise?',
    hints: ['Is there any fixed cost left to cover?'],
    working: 'The first 3,000 fans have covered the whole fixed cost. The next fan brings ₹ 400 and costs ₹ 240 more.',
    explanation: '₹ 160. Beyond break-even the full contribution of every unit is profit.',
    choices: [
      ['₹ 64', 'Took the profit per fan at sales of 5,000 fans.', 'That average shares out fixed cost, which is already covered.', 'key'],
      ['₹ 400', 'Took the whole price as profit.', 'The fan still costs ₹ 240 to make and sell.'],
      '₹ 160',
      ['Nil', 'Thought that break-even goes on after the point is passed.', 'From here on each fan adds its contribution to profit.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Rohini Fans thinks of spending ₹ 64,000 more a year on advertising. The price and the variable cost stay the same. How many more fans must the advertising sell to pay for itself?',
    hints: ['What does each extra fan bring towards the new cost?'],
    working: '₹ 64,000 ÷ ₹ 160 = 400 fans.',
    explanation: '400 fans. Their contribution of ₹ 160 each covers the extra fixed cost of ₹ 64,000.',
    choices: [
      ['160', 'Divided by the selling price.', 'Each extra fan brings ₹ 400 but costs ₹ 240, so only ₹ 160 is left for the advertising.', 'key'],
      '400',
      ['1,000', 'Divided by the profit per fan of ₹ 64.', 'The present fixed cost is already covered by present sales.'],
      ['3,400', 'Gave the new break-even point.', 'The question asks for the extra fans only. Break-even moves from 3,000 to 3,400.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const chartRow = (u: number) => [n(u), n(u * FAN.price), n(FAN.fixed), n(FAN.fixed + u * FAN.variable), n(u * each - FAN.fixed)];

// ---------------------------------------------------------------- the two charts

/** Rupees in lakh, as the charts mark them. */
const lakh = (x: number) => String(Number(toDecimals(x / 100_000, 1)));
const seg = (a: readonly [number, number], b: readonly [number, number], width: number, dash = '') =>
  `<line x1="${toDecimals(a[0], 1)}" y1="${toDecimals(a[1], 1)}" x2="${toDecimals(b[0], 1)}" y2="${toDecimals(b[1], 1)}" stroke="currentColor" stroke-width="${width}"${dash === '' ? '' : ` stroke-dasharray="${dash}"`}/>`;
const label = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;

/** Break-even chart of Rohini Fans, drawn from the same figures as the table of points. */
function breakEvenChart(): string[] {
  const at = (units: number, rupees: number): [number, number] => [45 + units * 0.048, 205 - rupees * 0.00009];
  const [end, cross] = [FAN.sold, at(EVEN, EVEN * FAN.price)];
  return [
    seg(at(0, 0), at(end, 0), 1.5),
    seg(at(0, 0), at(0, 2_000_000), 1.5),
    seg(at(0, 0), at(end, end * FAN.price), 2.5),
    seg(at(0, FAN.fixed), at(end, FAN.fixed + end * FAN.variable), 2.5),
    seg(at(0, FAN.fixed), at(end, FAN.fixed), 1.5, '6 4'),
    seg(cross, at(EVEN, 0), 1, '2 3'),
    seg(cross, at(0, EVEN * FAN.price), 1, '2 3'),
    `<circle cx="${toDecimals(cross[0], 1)}" cy="${toDecimals(cross[1], 1)}" r="4"/>`,
    label(12, 16, '₹ lakh'),
    label(38, 101, lakh(EVEN * FAN.price), 'end'),
    label(38, 166, lakh(FAN.fixed), 'end'),
    label(38, 209, '0', 'end'),
    label(189, 220, n(EVEN), 'middle'),
    label(285, 220, n(end), 'middle'),
    label(165, 236, 'Fans sold', 'middle'),
    label(290, 29, 'Sales'),
    label(290, 58, 'Total cost'),
    label(290, 166, 'Fixed cost'),
    label(50, 177, 'Loss'),
    label(222, 30, 'Profit', 'end'),
    seg([225, 28], [264, 50], 1),
    label(200, 128, 'Angle of incidence'),
    seg([222, 116], [215, 79], 1),
  ];
}

/** P/V chart of Rohini Fans, one profit line against sales, set below the first chart. */
function profitChart(): string[] {
  const top = 262;
  const at = (rupeesOfSales: number, profit: number): [number, number] => [45 + rupeesOfSales * 0.00012, top + 95 - profit * 0.0002];
  const cross = at(EVEN * FAN.price, 0);
  return [
    seg(at(0, 0), at(sales, 0), 1.5),
    seg(at(0, 340_000), at(0, -520_000), 1.5),
    seg(at(0, -FAN.fixed), at(sales, PROFIT), 2.5),
    seg(at(sales, 0), at(sales, PROFIT), 1, '2 3'),
    `<circle cx="${toDecimals(cross[0], 1)}" cy="${toDecimals(cross[1], 1)}" r="4"/>`,
    label(12, top + 16, '₹ lakh'),
    label(38, top + 99, '0', 'end'),
    label(38, top + 195, `−${lakh(FAN.fixed)}`, 'end'),
    label(290, top + 35, `Profit ${lakh(PROFIT)}`),
    label(290, top + 99, 'Sales'),
    label(285, top + 110, lakh(sales), 'middle'),
    label(183, top + 84, `Break-even ${lakh(EVEN * FAN.price)}`, 'end'),
    label(54, top + 112, 'Loss'),
    seg([189, top + 122], [285, top + 122], 1),
    seg([189, top + 118], [189, top + 126], 1),
    seg([285, top + 118], [285, top + 126], 1),
    label(237, top + 138, 'Margin of safety', 'middle'),
    label(120, top + 185, 'Fixed cost = loss at nil sales'),
    seg([116, top + 181], [50, top + 189], 1),
  ];
}

const charts = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 474"><g fill="currentColor" font-size="12">${[...breakEvenChart(), ...profitChart()].join('')}</g></svg>`;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How many fans before the year pays?**',
      `Rohini Fans sells one table fan at ${r(FAN.price)}. Each fan costs ${r(FAN.variable)} in material, labour, power and packing. Rent, salaries and depreciation come to ${r(FAN.fixed)} a year, whatever it sells.`,
      '',
      `Each fan contributes ${r(each)}. As a percentage of the price that is ${r(each)} ÷ ${r(FAN.price)} = **${RATIO}%**. This is the **P/V ratio** (profit–volume ratio, or contribution to sales ratio). Of every extra ₹ 100 of sales, ₹ ${RATIO} is contribution.`,
      '',
      `The year’s fixed cost needs ${r(FAN.fixed)} ÷ ${r(each)} = **${n(EVEN)} fans**. That is the **break-even point**: contribution equals fixed cost, and there is neither profit nor loss. In rupees it is ${r(FAN.fixed)} ÷ ${RATIO}% = ${r(EVEN * FAN.price)}, the same as ${n(EVEN)} fans at ${r(FAN.price)}.`,
      '',
      'All of this rests on one line: **sales − variable cost = fixed cost + profit**. If you know any three of the four, you can find the last.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Five things to find for Rohini Fans, at sales of 5,000 fans',
    steps: [
      { title: 'Profit', md: `${n(FAN.sold)} × ${r(each)} − ${r(FAN.fixed)} = ${r(PROFIT)}.` },
      { title: 'Margin of safety', md: `Actual sales − break-even sales = ${r(sales)} − ${r(EVEN * FAN.price)} = ${r(margin)}, or ${(margin / sales) * 100}% of sales. Sales can fall that far before a loss begins. Check: margin × P/V ratio = ${r(margin)} × ${RATIO}% = ${r(PROFIT)}, the profit.` },
      { title: `Fans for a profit of ${r(FAN.target)}`, md: `(${r(FAN.fixed)} + ${r(FAN.target)}) ÷ ${r(each)} = ${n(TARGET_UNITS)} fans.` },
      { title: `The same profit wanted after tax at 25%`, md: `Divide by what is left after tax: ${r(FAN.target)} ÷ 75% = ${r(FAN.target / 0.75)} before tax. Then (${r(FAN.fixed)} + ${r(FAN.target / 0.75)}) ÷ ${r(each)} = ${n(unitsFor(FAN.fixed, each, FAN.target / 0.75))} fans.` },
      { title: 'Cash break-even', md: `${r(FAN.depreciation)} of the fixed cost is depreciation, which takes no cash. (${r(FAN.fixed)} − ${r(FAN.depreciation)}) ÷ ${r(each)} = ${n(CASH_EVEN)} fans keep the cash balance level.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'The same figures on two charts',
    md: [
      '**Break-even chart.** Units (or sales) run along the bottom and rupees up the side. The sales line starts at zero. The total cost line starts at the fixed cost and climbs by the variable cost of a unit. Where they cross is the break-even point. Before it, the gap between the lines is a loss; after it, a profit.',
      'The angle at which the two lines cross is the **angle of incidence**. A wide angle means that profit grows fast once the point is passed. A narrow one means that variable cost takes most of each rupee.',
      '**P/V chart.** Sales run along the bottom, and one line shows profit. It starts below the axis by the fixed cost, climbs at the P/V ratio and crosses the axis at break-even. How far actual sales lie beyond the crossing is the margin of safety. Several products can be shown as joined stretches, each at its own slope.',
    ].join('\n'),
    table: {
      caption: 'Points for both charts (₹)',
      head: ['Fans sold', 'Sales line', 'Fixed cost line', 'Total cost line', 'Profit or (loss)'],
      rows: [0, 1500, 3000, 5000].map(chartRow),
    },
  },
  {
    type: 'diagram',
    svg: charts,
    alt: `Two charts, one above the other. First, the break-even chart of Rohini Fans. Fans sold run along the bottom, from 0 to ${n(FAN.sold)}, and rupees up the side. The sales line climbs from zero to ${r(sales)}. The total cost line climbs from ${r(FAN.fixed)} to ${r(FAN.fixed + FAN.sold * FAN.variable)}. A dashed fixed cost line stays level at ${r(FAN.fixed)}. Sales and total cost cross at ${n(EVEN)} fans and ${r(EVEN * FAN.price)}, the break-even point, with loss between the lines to its left and profit to its right. Second, the P/V chart of the same firm. Sales in rupees run along the axis. One line shows profit: it starts ${r(FAN.fixed)} below the axis at no sales, crosses the axis at break-even sales of ${r(EVEN * FAN.price)} and reaches a profit of ${r(PROFIT)} at sales of ${r(sales)}. The distance from the crossing to present sales is the margin of safety, ${r(margin)}.`,
  },
  {
    type: 'why',
    md: [
      '**How is a chart drawn in the exam?**',
      '1. Work out two points for each line, at nil output and at full capacity. A straight line needs no more, and a third point is a check.',
      '2. Name both axes, choose a scale that fills the page and give the chart a title.',
      '3. Rule the lines and name each one. Mark the break-even point, the loss and profit areas, the margin of safety and the angle of incidence.',
      '',
      'To compare two plans, draw one profit line for each on the same P/V chart. A plan with more fixed cost starts lower, and one with a better P/V ratio climbs faster. Beyond the sales at which the lines cross, the steeper one earns more.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a price cut hurt so much?**',
      `Suppose the price is cut by 10%, to ${r(CUT.price)}. Sales value per fan drops by a tenth, but contribution falls from ${r(each)} to ₹ 120, a quarter. Break-even rises from ${n(EVEN)} to ${n(CUT.even)} fans. To earn the present profit the firm must sell ${r(FAN.sold * each)} ÷ ₹ 120 = ${n(CUT.same)} fans, a third more than now.`,
      'A rise in variable cost works in the same way, through contribution. A rise in fixed cost leaves the P/V ratio alone and only adds to the sum that has to be covered. A change in volume moves neither: it only moves the firm nearer to its break-even point, or away from it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Two years of figures, and more than one product',
    md: [
      '**Two years.** A firm gives only sales and profit: ₹ 8,00,000 and ₹ 60,000 last year, ₹ 10,00,000 and ₹ 1,20,000 this year. Fixed cost and the price and cost of a unit did not change, so the whole rise in profit is contribution on the extra sales. P/V ratio = ₹ 60,000 ÷ ₹ 2,00,000 = 30%. Fixed cost = 30% of ₹ 10,00,000 − ₹ 1,20,000 = ₹ 1,80,000. Break-even = ₹ 1,80,000 ÷ 30% = ₹ 6,00,000. If one year shows a **loss**, add it to the profit of the other to find the change.',
      `**Several products.** Rohini Fans starts to sell lamps too, at a P/V ratio of 20%, with the same fixed cost. The table finds the combined ratio from the share of each in sales value. When lamps grow from 40% to 50% of sales, the break-even point rises from ${r(MIX.before)} to ${r(MIX.after)}, though no price or cost has changed.`,
    ].join('\n'),
    table: {
      caption: 'Combined P/V ratio of Rohini Fans',
      head: ['Product', 'P/V ratio', 'Share now', 'Share × ratio', 'New share', 'Share × ratio'],
      rows: [
        ['Fans', '40%', '60%', '24%', '50%', '20%'],
        ['Lamps', '20%', '40%', '8%', '50%', '10%'],
        ['Both', 'Weighted', '100%', '32%', '100%', '30%'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Formulas, and the assumptions behind them',
      head: ['To find', 'Work', 'Holds only if'],
      rows: [
        ['Break-even units', 'Fixed cost ÷ contribution per unit', 'Fixed cost stays the same over the range'],
        ['Break-even sales', 'Fixed cost ÷ P/V ratio', 'Price and variable cost per unit are constant'],
        ['Sales for a profit', '(Fixed cost + profit before tax) ÷ P/V ratio', 'Costs split cleanly into fixed and variable'],
        ['Margin of safety', 'Actual − break-even sales, or profit ÷ P/V ratio', 'Units made equal units sold'],
        ['Profit as p% of sales', 'Fixed cost ÷ (P/V ratio − p%)', 'The P/V ratio is above p%'],
        ['Combined break-even', 'Fixed cost ÷ weighted P/V ratio', 'The sales mix does not change'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Can a firm break even twice?**',
      'Yes, when the lines are not straight. If a firm must keep cutting its price to sell more, or pays overtime at high volume, contribution on the last units shrinks and may turn negative. Profit then begins at one volume and ends at a higher one. A step in fixed cost, such as a second shift, can also bring a second break-even point. The straight-line method is reliable only near the volumes the firm knows.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'P/V ratio', 'Contribution ÷ sales × 100. Also called the contribution to sales ratio.', '₹ 160 ÷ ₹ 400 = 40%.', 'Dividing profit, not contribution, by sales.'),
  card('c1', 'Three ways to raise the P/V ratio', 'Raise the price, lower the variable cost of a unit, or sell more of the products with a high ratio.', 'A mix with 60% fans in place of 50% lifts the ratio from 30% to 32%.', 'Expecting more units or a lower rent to raise it.'),
  card('c2', 'Break-even point in units and in rupees', 'Units: fixed cost ÷ contribution per unit. Rupees: fixed cost ÷ P/V ratio.', '₹ 4,80,000 ÷ ₹ 160 = 3,000 units; ₹ 4,80,000 ÷ 40% = ₹ 12,00,000.', 'Dividing fixed cost by the price.'),
  card('c2', 'What break-even analysis assumes', 'Constant price and unit variable cost, constant total fixed cost, output equal to sales, one product or a constant mix, and the same efficiency at all volumes.', 'Within these limits both lines of the chart are straight.', 'Using the answer for a volume far outside the usual range.'),
  card('c3', 'Units for a wanted profit', '(Fixed cost + profit before tax) ÷ contribution per unit.', '(₹ 4,80,000 + ₹ 2,40,000) ÷ ₹ 160 = 4,500 units.', 'Leaving out the fixed cost.'),
  card('c3', 'Profit wanted after tax', 'Divide by (100% − tax rate) to get profit before tax. Then add fixed cost.', '₹ 75,000 after tax at 25% needs ₹ 1,00,000 before tax.', 'Adding 25% to the profit after tax.'),
  card('c3', 'Profit wanted as a percentage of sales', 'Fixed cost ÷ (P/V ratio − that percentage) gives the sales.', 'P/V 40%, profit 10% of sales, fixed cost ₹ 3,00,000: sales ₹ 10,00,000.', 'Taking the percentage of the present sales.'),
  card('c4', 'Margin of safety', 'Actual sales − break-even sales. It also equals profit ÷ P/V ratio.', '₹ 20,00,000 − ₹ 12,00,000 = ₹ 8,00,000, or 40% of sales.', 'Expressing it as a percentage of break-even sales.'),
  card('c4', 'Widening the margin of safety', 'Sell more units, raise the price, lower variable cost, lower fixed cost, or drop lines that earn little contribution.', 'Rent down by ₹ 80,000 lowers break-even by 500 fans.', 'Thinking that only higher sales can widen it.'),
  card('c4', 'Angle of incidence', 'The angle at which the sales line crosses the total cost line. Wide: profit grows fast beyond break-even. Narrow: variable cost is high.', 'Read it with the margin of safety: both large is a strong position.', 'Reading it as a measure of fixed cost.'),
  card('c5', 'P/V ratio from two periods', 'Change in profit ÷ change in sales × 100, when prices, unit cost and fixed cost are the same.', '₹ 60,000 ÷ ₹ 2,00,000 = 30%.', 'Deducting a loss where it should be added.'),
  card('c5', 'Fixed cost from two periods', 'Find the P/V ratio. Then sales × ratio − profit, for either period.', '30% of ₹ 10,00,000 − ₹ 1,20,000 = ₹ 1,80,000.', 'Taking the sales of one period and the profit of the other.'),
  card('c6', 'Break-even chart', 'Shows sales and total cost against volume. The total cost line starts at the fixed cost, and the lines cross at break-even.', 'At 3,000 fans both lines stand at ₹ 12,00,000.', 'Starting the total cost line at zero.'),
  card('c6', 'P/V chart', 'One line for profit against sales. It starts below the axis by the fixed cost and climbs at the P/V ratio.', 'From (₹ 4,80,000) at no sales to ₹ 3,20,000 at ₹ 20,00,000.', 'Starting the line at zero profit.'),
  card('c7', 'Break-even with several products', 'Fixed cost ÷ combined P/V ratio, where each ratio is weighted by its share of sales value.', '60% × 40% + 40% × 20% = 32%.', 'Taking the simple average of the ratios.'),
  card('c8', 'Cash break-even', '(Fixed cost − depreciation and other costs that take no cash) ÷ contribution per unit.', '(₹ 4,80,000 − ₹ 80,000) ÷ ₹ 160 = 2,500 fans.', 'Adding depreciation back twice, or not at all.'),
  card('c8', 'Units that hold the profit after a price cut', 'Present total contribution ÷ new contribution per unit.', '₹ 8,00,000 ÷ ₹ 120 = 6,667 fans, up from 5,000.', 'Raising the units by the percentage of the price cut.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A sweet shop finds that its P/V ratio has slipped from 42% to 37%, though its prices and the cost of each item are just as before. What is the likely reason?',
    hints: ['The shop sells many items. What else can change?'],
    working: 'With prices and unit costs unchanged, the ratio of each item is unchanged. Only the shares of the items in total sales can move the combined ratio.',
    explanation: 'More of its sales now come from items with a low P/V ratio.',
    choices: [
      ['The rent of the shop has gone up', 'Thought that fixed cost enters the ratio.', 'The ratio uses contribution, which is struck before fixed cost.', 'key'],
      ['Fewer customers came to the shop', 'Thought that volume alone moves the ratio.', 'Fewer sales of the same mix leave the ratio unchanged.'],
      'More of its sales are of low-ratio items',
      ['The shop has passed its break-even point', 'Linked the ratio to the break-even point.', 'The ratio is the same before and after that point.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Firms P and Q each have sales of ₹ 10,00,000 and a profit of ₹ 1,00,000. P has a P/V ratio of 50% and Q one of 20%. Sales of both now fall by 15%. What happens?',
    conventions: ['Prices, variable cost per unit and total fixed cost do not change.'],
    hints: ['Find the margin of safety of each firm.'],
    working: 'P: margin of safety ₹ 1,00,000 ÷ 50% = ₹ 2,00,000 (20%). Profit falls by ₹ 75,000 to ₹ 25,000. Q: ₹ 1,00,000 ÷ 20% = ₹ 5,00,000 (50%). Profit falls by ₹ 30,000 to ₹ 70,000.',
    explanation: 'P’s profit falls to ₹ 25,000 and Q’s to ₹ 70,000. A high P/V ratio cuts both ways: profit rises fast with volume and falls just as fast.',
    choices: [
      ['Both firms earn ₹ 85,000', 'Cut the profit by 15%.', 'Fixed cost does not fall with sales, so profit falls by the whole lost contribution.', 'key'],
      ['P earns ₹ 70,000 and Q earns ₹ 25,000', 'Matched the results with the wrong firms.', 'P loses 50% of ₹ 1,50,000 and Q only 20% of it.'],
      ['Both firms make a loss of ₹ 50,000', 'Took the whole fall in sales out of profit.', 'Variable cost falls too, so only contribution is lost.'],
      'P earns ₹ 25,000 and Q earns ₹ 70,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'On a firm’s break-even chart the total cost line is redrawn. It starts at the same point as before but climbs less steeply. Which change would explain this?',
    hints: ['What does the starting point show? What does the slope show?'],
    working: 'The same start means the same fixed cost. A gentler slope means a lower variable cost per unit.',
    explanation: 'A cheaper material was found. Variable cost per unit is lower and the lines cross sooner.',
    choices: [
      'A cheaper material was found',
      ['A lower rent was agreed', 'Read a fall in fixed cost.', 'That would lower the whole line and keep its slope.', 'key'],
      ['The selling price was raised', 'Mixed up the cost line with the sales line.', 'A new price changes the slope of the sales line.'],
      ['More units were sold', 'Took a movement along the line for a new line.', 'Volume moves the firm along the same line.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'To double its output a workshop must rent a second shed. It breaks even at 700 units with one shed. The first shed can make at most 1,000 units, and with both sheds the break-even point is 1,250 units. At which outputs does it earn a profit?',
    hints: ['Look at each range of output with the fixed cost that goes with it.'],
    working: 'Up to 1,000 units only one shed is rented, and profit begins above 700. Beyond 1,000 units both rents are paid, and profit begins again above 1,250.',
    explanation: 'Between 700 and 1,000 units, and again above 1,250. A step in fixed cost gives the workshop two break-even points.',
    choices: [
      ['At every output above 700', 'Missed the step in fixed cost.', 'Past 1,000 units the second rent has to be covered too.', 'key'],
      ['Only at outputs above 1,250', 'Charged both rents at every output.', 'Up to 1,000 units the second shed is not needed.'],
      'From 700 to 1,000, and above 1,250',
      ['From 1,000 to 1,250 only', 'Picked out the range that makes a loss.', 'In that range both rents are paid and contribution is still too small.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A trainee finds the P/V ratio of a firm from the sales and profits of two years. In the second year the firm moved to a costlier building. What is wrong with the result?',
    hints: ['What must stay the same for the method to work?'],
    working: 'The method takes the whole change in profit as contribution. Part of the change came from the higher rent, so the ratio found is too low.',
    explanation: 'It is too low, because the higher rent held back the rise in profit. The rent must be adjusted first.',
    choices: [
      ['Nothing, since rent does not enter the P/V ratio', 'Forgot how the ratio was found.', 'Rent does not enter the ratio itself, but it does enter the profits used to find it.', 'key'],
      'It is too low, since higher rent cut the profit',
      ['It is too high, since fixed cost has gone up', 'Read the effect the wrong way.', 'A higher rent makes the rise in profit smaller, so the ratio looks smaller.'],
      ['It is right for the second year but not the first', 'Thought that the ratio belongs to one of the years.', 'One figure is found from the change between them, and that change is not contribution alone.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: how many fans before the year pays?'),
  cardsLevel(T, 2, 'Cards: ratio, break-even, safety and charts'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C23.true-ratio-and-break-even', 'C23.what-moves-the-break-even-point', 'C23.match-chart-parts', 'C23.tf-safety'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Break-even, profit and safety, step by step', 8, 0.7, {
    templateIds: ['C23.break-even-sales', 'C23.sales-for-a-profit-after-tax', 'C23.margin-of-safety-amount', 'C23.price-to-hold-the-ratio', 'C23.sales-for-a-wider-margin'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two years, and charts', 10, 0.7, {
    templateIds: ['C23.fixed-cost-from-two-years', 'C23.break-even-from-two-years', 'C23.reading-a-pv-chart', 'C23.true-charts', 'C23.true-assumptions'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 7, 'medium', 'Several products, changes and cash', 10, 0.7, {
    templateIds: ['C23.composite-break-even', 'C23.break-even-units-of-a-mix', 'C23.break-even-after-changes', 'C23.cash-break-even'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'P/V ratio', definition: 'Contribution as a percentage of sales.' },
  { term: 'Variable cost ratio', definition: 'Variable cost as a percentage of sales; with the P/V ratio it makes 100%.' },
  { term: 'Break-even point', definition: 'The sales, in units or rupees, at which there is neither profit nor loss.' },
  { term: 'Margin of safety', definition: 'How far actual sales are above break-even sales.' },
  { term: 'Angle of incidence', definition: 'The angle at which the sales line crosses the total cost line on a break-even chart.' },
  { term: 'Break-even chart', definition: 'A chart of sales and total cost against volume; the lines cross at break-even.' },
  { term: 'P/V chart', definition: 'A chart of profit against sales; the line crosses the axis at break-even.' },
  { term: 'Target profit', definition: 'The profit a firm plans to earn, for which the needed sales are worked out.' },
  { term: 'Combined P/V ratio', definition: 'The P/V ratio of several products together, weighted by their shares of sales.' },
  { term: 'Sales mix', definition: 'The proportions in which the products of a firm are sold.' },
  { term: 'Cash break-even point', definition: 'The sales at which contribution covers the fixed costs that are paid in cash.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Cost, volume and profit; margin of safety',
    summary:
      'How cost, volume and profit move together: the P/V ratio, the break-even point in units and rupees, sales for a target profit before and after tax, the margin of safety and angle of incidence, figures from two periods, break-even and P/V charts, several products, cash break-even, and the effect of changes in price, cost or volume.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
