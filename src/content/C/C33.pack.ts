/**
 * C33 Differential cost; marginal and absorption costing in depth: the topic pack. Differential cost and how it
 * differs from marginal cost, extra revenue against extra cost, rework and a change of material, the two
 * systems over several years, rates that change, and which system serves which purpose.
 */
import { toDecimals } from '@/engine/math/round';
import { yearsBothWays } from '@/engine/costing/twoSystems';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C33';

const concepts: Concept[] = [
  { id: 'c1', title: 'Differential cost', oneLiner: 'The difference in total cost between two choices, whether the cost is fixed or variable.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Differential and marginal cost', oneLiner: 'The two agree when no fixed cost changes. Differential cost is wider: it takes in fixed cost that the choice moves.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Extra revenue against extra cost', oneLiner: 'Move from one level to the next only if it brings in more than it adds to cost.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Rework and a change of material', oneLiner: 'Money already spent is the same either way. Compare what is still to be paid and received.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Two systems over several years', oneLiner: 'Yearly profits differ by the overhead that goes into or comes out of stock. Over the whole life of the stock, the totals agree.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Rates that change, and old stock', oneLiner: 'Opening stock keeps last year’s cost, and output off normal leaves overhead under- or over-absorbed.', links: ['c5'] },
  { id: 'c7', title: 'Which system for which purpose', oneLiner: 'Full cost for stock in published accounts and cost-plus prices; contribution for control and short-term choices.', links: ['c2', 'c5'] },
];

// ---------------------------------------------------------------- the worked examples

/** Surya Lamps: price 500, variable cost 300, fixed production overhead 9,00,000 a year on a normal output of 10,000. */
export const LAMP = { price: 500, variable: 300, fixed: 900_000, normal: 10_000, rate: 90 } as const;
export const YEARS = [{ made: 10_000, sold: 8000, fixed: LAMP.fixed }, { made: 9000, sold: 9000, fixed: LAMP.fixed }, { made: 9000, sold: 11_000, fixed: LAMP.fixed }] as const;
const unit = { contribution: LAMP.price - LAMP.variable, rate: LAMP.rate };
export const BOTH = yearsBothWays(YEARS, unit);
type Three = [(typeof BOTH)[number], (typeof BOTH)[number], (typeof BOTH)[number]];
const [y1, y2, y3] = BOTH as Three;
export const TOTAL = { marginal: y1.marginal + y2.marginal + y3.marginal, absorption: y1.absorption + y2.absorption + y3.absorption };
/** Year 2 again, with 12,000 lamps made and still only 9,000 sold. */
export const FOR_STOCK = yearsBothWays([{ made: 12_000, sold: 9000, fixed: LAMP.fixed }], unit, 2000)[0] as (typeof BOTH)[number];

/** Three levels of output, with a lower price and more fixed cost at each. */
export const LEVELS = [
  { units: 10_000, price: 500, fixed: 900_000 },
  { units: 12_000, price: 490, fixed: 960_000 },
  { units: 14_000, price: 470, fixed: 1_110_000 },
].map((l) => ({ ...l, sales: l.units * l.price, cost: l.units * LAMP.variable + l.fixed }));
type Levels = [(typeof LEVELS)[number], (typeof LEVELS)[number], (typeof LEVELS)[number]];
const [l1, l2, l3] = LEVELS as Levels;
export const MOVES = [{ revenue: l2.sales - l1.sales, cost: l2.cost - l1.cost }, { revenue: l3.sales - l2.sales, cost: l3.cost - l2.cost }] as const;

/** A later year: 1,000 lamps in stock at last year's cost, dearer material and a new overhead rate. */
const NEXT = { opening: 1000, old: 300, oldRate: 90, made: 10_000, sold: 9500, price: 520, variable: 320, fixed: 960_000 } as const;
const fresh = NEXT.sold - NEXT.opening;
const closing = NEXT.opening + NEXT.made - NEXT.sold;
export const NEXT_RATE = NEXT.fixed / NEXT.made;
export const NEXT_MARGINAL = NEXT.sold * NEXT.price - NEXT.opening * NEXT.old - fresh * NEXT.variable - NEXT.fixed;
export const NEXT_ABSORPTION = NEXT.sold * NEXT.price - NEXT.opening * (NEXT.old + NEXT.oldRate) - fresh * (NEXT.variable + NEXT_RATE);
export const NEXT_GAP = closing * NEXT_RATE - NEXT.opening * NEXT.oldRate;

const n = (x: number) => (x === 0 ? 'Nil' : x < 0 ? `(${r(-x).replace('₹ ', '')})` : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'At 14,000 lamps the average cost is ₹ 379 a lamp, lower than at any smaller output. Why does Surya Lamps still stop at 12,000?',
    hints: ['What do the last 2,000 lamps bring in, and what do they add to cost?'],
    working: 'The last step adds ₹ 7,00,000 to revenue and ₹ 7,50,000 to cost.',
    explanation: 'The last 2,000 lamps add more to total cost than to total revenue. A low average does not show that.',
    choices: [
      ['Because fixed cost per lamp is higher at 14,000', 'Took fixed cost per lamp to rise.', 'It falls from ₹ 80 to about ₹ 79. That fall is what makes the average look good.', 'key'],
      'Because the last step costs more than it brings in',
      ['Because the variable cost of a lamp rises', 'Assumed a change that is not there.', 'It is ₹ 300 at every level.'],
      ['Because 14,000 is above the normal output', 'Treated normal output as a limit.', 'So is 12,000. Normal output only sets the overhead rate.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In Year 2 the manager of Surya Lamps makes 12,000 lamps in place of 9,000 and still sells 9,000. Marginal costing profit stays at ₹ 9,00,000, but absorption costing now shows ₹ 11,70,000. Where did the extra ₹ 2,70,000 come from?',
    hints: ['How many extra lamps went into stock? What does each carry?'],
    working: '3,000 more lamps in stock × ₹ 90 of fixed overhead = ₹ 2,70,000.',
    explanation: 'It is fixed overhead put into 3,000 unsold lamps and carried forward. No customer has paid for it.',
    choices: [
      ['From contribution on 3,000 more lamps', 'Counted contribution on lamps that were not sold.', 'Contribution comes only from sales, and those did not change.', 'key'],
      ['From a saving in total fixed overhead', 'Thought that more output lowers the total overhead.', 'The total is still ₹ 9,00,000.'],
      'From overhead carried forward in unsold lamps',
      ['From a lower variable cost for each lamp', 'Took the change to lie in variable cost.', 'Each lamp still costs ₹ 300 in variable cost.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- the chart: three years, two profits

const bars = (() => {
  const base = 210;
  const high = (p: number) => (p / 100_000) * 12;
  const label = (x: number, y: number, text: string) => `<text x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
  const lakh = (p: number) => String(Number(toDecimals(p / 100_000, 1)));
  const year = (y: { marginal: number; absorption: number }, i: number) => {
    const x = 45 + i * 105;
    return [
      `<rect x="${x}" y="${base - high(y.marginal)}" width="34" height="${high(y.marginal)}"/>`,
      `<rect x="${x + 40}" y="${base - high(y.absorption)}" width="34" height="${high(y.absorption)}" fill="none" stroke="currentColor" stroke-width="2"/>`,
      label(x + 17, base - high(y.marginal) - 6, lakh(y.marginal)),
      label(x + 57, base - high(y.absorption) - 6, lakh(y.absorption)),
      label(x + 37, base + 17, `Year ${i + 1}`),
    ];
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 262"><g fill="currentColor" font-size="12">${[
    `<line x1="25" y1="${base}" x2="350" y2="${base}" stroke="currentColor" stroke-width="1.5"/>`,
    ...BOTH.flatMap(year),
    label(80, 14, 'Profit in ₹ lakh'),
    '<rect x="45" y="240" width="14" height="12"/><text x="65" y="250">Marginal costing</text>',
    '<rect x="195" y="240" width="14" height="12" fill="none" stroke="currentColor" stroke-width="2"/><text x="215" y="250">Absorption costing</text>',
  ].join('')}</g></svg>`;
})();

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What difference does it make?**',
      'Marginal cost is the variable cost of one more unit. Many choices are wider than that. A second shift, a new method or the closing of a depot changes some **fixed** costs as well.',
      '',
      'For such choices we use **differential cost**: the total cost of one plan less the total cost of the other. If the plan raises cost, we also call it incremental cost. If it lowers cost, it is decremental cost.',
      '',
      'Set it against **differential revenue**, found in the same way. The plan pays only if it brings in more than it adds to cost. Costs that are the same in both plans, and money already spent, drop out by themselves.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how far should Surya Lamps go?',
    md: [
      `Surya Lamps makes 10,000 lamps a year. The variable cost is ${r(LAMP.variable)} a lamp at every level. To sell more it must lower the price of **every** lamp, and it needs more supervisors and space.`,
      '',
      `From 10,000 to 12,000 lamps, revenue rises by ${r(MOVES[0].revenue)} and cost by ${r(MOVES[0].cost)}. The step adds ${r(MOVES[0].revenue - MOVES[0].cost)} to profit, so take it. The cost includes ₹ 60,000 of extra **fixed** cost, which marginal cost would have missed.`,
      '',
      `From 12,000 to 14,000, revenue rises by ${r(MOVES[1].revenue)} and cost by ${r(MOVES[1].cost)}. Stop at 12,000.`,
      '',
      'Look at the last line. The cost of a lamp goes on falling, even at the step that loses money. An average can never tell you whether the next step pays.',
    ].join('\n'),
    table: {
      caption: 'Three levels of output (₹)',
      head: ['Particulars', ...LEVELS.map((l) => `${n(l.units)} lamps`)],
      rows: [
        ['Price of a lamp', ...LEVELS.map((l) => n(l.price))],
        ['Sales', ...LEVELS.map((l) => n(l.sales))],
        ['Total cost', ...LEVELS.map((l) => n(l.cost))],
        ['Extra revenue', '—', ...MOVES.map((m) => n(m.revenue))],
        ['Extra cost', '—', ...MOVES.map((m) => n(m.cost))],
        ['**Gain or (loss) from the step**', '—', ...MOVES.map((m) => `**${n(m.revenue - m.cost)}**`)],
        ['Average cost of a lamp', ...LEVELS.map((l) => n(Math.round(l.cost / l.units)))],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Rework or scrap? The same idea on a small scale',
    steps: [
      { title: 'The facts', md: '400 lamps have faulty wiring. Each cost ₹ 390 to make. As scrap they fetch ₹ 120 each. After rework they would sell as seconds for ₹ 350. Rework takes material and wages of ₹ 90 a lamp, and the accounts would add ₹ 30 of absorbed fixed overhead.' },
      { title: 'Cross out what does not differ', md: 'The ₹ 390 is spent. The ₹ 30 of fixed overhead will be paid by the firm in any case. Neither belongs in the comparison.' },
      { title: 'Compare the rest', md: 'Extra revenue: ₹ 350 − ₹ 120 = ₹ 230. Extra cost: ₹ 90. Rework gains ₹ 140 a lamp, or **₹ 56,000** in all.' },
      { title: 'Say what could change it', md: 'If the workers would have to leave good lamps to do the rework, add the contribution of those lamps to the cost. Check too that seconds will not take sales from the full-price lamp.' },
    ],
  },
  {
    type: 'example',
    title: 'The two systems, year after year',
    md: [
      `Now back to the accounts. Surya Lamps sells at ${r(LAMP.price)}. Its fixed production overhead of ${r(LAMP.fixed)} is absorbed on a normal output of ${n(LAMP.normal)} lamps, so the rate is ${r(LAMP.rate)}. The next table follows three years.`,
      '',
      'Marginal costing charges ₹ 9,00,000 every year. Its profit moves with sales alone. Absorption costing gives each lamp ₹ 90. Lamps left in stock take their ₹ 90 into the next year, and lamps sold out of stock bring it back.',
    ].join('\n'),
    table: {
      caption: 'Surya Lamps over three years',
      head: ['Particulars', 'Year 1', 'Year 2', 'Year 3', 'Total'],
      rows: [
        ['Lamps made', ...YEARS.map((y) => n(y.made)), n(28_000)],
        ['Lamps sold', ...YEARS.map((y) => n(y.sold)), n(28_000)],
        ['Stock at the end', ...BOTH.map((y) => n(y.closing)), '—'],
        ['Sold × ₹ 200, less ₹ 9,00,000 (₹)', ...BOTH.map((y) => n(y.marginal)), n(TOTAL.marginal)],
        ['Sold × ₹ 110 (₹)', ...YEARS.map((y) => n(y.sold * 110)), n(28_000 * 110)],
        ['Less: Under-absorbed overhead (₹)', ...BOTH.map((y) => n(-y.absorbed)), n(180_000)],
        ['**Absorption costing profit (₹)**', ...BOTH.map((y) => `**${n(y.absorption)}**`), `**${n(TOTAL.absorption)}**`],
        ['**Marginal costing profit (₹)**', ...BOTH.map((y) => `**${n(y.marginal)}**`), `**${n(TOTAL.marginal)}**`],
      ],
    },
  },
  {
    type: 'diagram',
    svg: bars,
    alt: `Bar chart of the yearly profit of Surya Lamps, in lakhs of rupees. Solid bars show marginal costing and outlined bars absorption costing. Year 1: ${r(y1.marginal)} and ${r(y1.absorption)}. Year 2: ${r(y2.marginal)} under both. Year 3: ${r(y3.marginal)} and ${r(y3.absorption)}. The marginal costing bars climb faster, in step with sales.`,
  },
  {
    type: 'why',
    md: [
      '**Why do the totals agree?**',
      'Year 1 puts 2,000 lamps into stock with 2,000 × ₹ 90 = ₹ 1,80,000 of overhead, so absorption costing is ahead by that sum. In Year 2 stock does not change, and neither does the gap. In Year 3 the 2,000 lamps are sold and their overhead is charged, so absorption costing falls behind by ₹ 1,80,000. Over the three years nothing is left in stock, and both systems have charged every rupee.',
      'So the choice of system does not create profit. It decides **which year** gets it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'When costs change from one year to the next',
    steps: [
      { title: 'The facts', md: `A later year opens with ${n(NEXT.opening)} lamps in stock, made at ${r(NEXT.old)} variable cost and ${r(NEXT.oldRate)} overhead. This year ${n(NEXT.made)} lamps are made and ${n(NEXT.sold)} sold at ${r(NEXT.price)}. Variable cost is now ${r(NEXT.variable)}. Fixed overhead is ${r(NEXT.fixed)}, so on normal output the rate is ${r(NEXT_RATE)}. Older lamps are sold first.` },
      { title: 'Marginal costing', md: `Cost of lamps sold: 1,000 × ₹ 300 + 8,500 × ₹ 320 = ₹ 30,20,000. Contribution: ₹ 49,40,000 − ₹ 30,20,000 = ₹ 19,20,000. Less ₹ 9,60,000 of fixed overhead: profit **${r(NEXT_MARGINAL)}**.` },
      { title: 'Absorption costing', md: `Cost of lamps sold: 1,000 × ₹ 390 + 8,500 × ₹ 416 = ₹ 39,26,000. Output is normal, so all the overhead is absorbed. Profit: **${r(NEXT_ABSORPTION)}**.` },
      { title: 'Agree the two', md: `Overhead in closing stock 1,500 × ₹ 96 = ₹ 1,44,000, less overhead in opening stock 1,000 × ₹ 90 = ₹ 90,000. The difference is ${r(NEXT_GAP)}, as the two profits show. Use the **old** rate for the old lamps.` },
    ],
  },
  {
    type: 'why',
    md: [
      '**Which system, then?**',
      'Use **full cost** to value stock in published accounts, because the accounting standard on inventories asks for it. Use it too where a contract pays cost plus a percentage, and as a reminder that prices must cover fixed cost in the long run.',
      'Use **contribution** for monthly control and short-term choices. Profit then follows sales, and nobody can raise it by filling the store. Its weak points are that costs must be split into fixed and variable, that it values stock low, and that it says little where fixed cost is most of the total.',
      'Use **differential figures** whenever a choice moves fixed cost as well. They fit beside either system, and are never posted in the books.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Differential cost', 'Total cost of one plan less total cost of the other. Every cost that changes is in it, fixed or variable.', '₹ 45,60,000 at 12,000 lamps less ₹ 39,00,000 at 10,000 = ₹ 6,60,000.', 'Comparing costs per unit.'),
  card('c1', 'Incremental and decremental cost', 'Differential cost when the plan raises total cost, and when it lowers it.', 'Closing a depot saves ₹ 80,000: decremental cost.', 'Leaving out a fixed cost that the plan saves.'),
  card('c2', 'Differential cost against marginal cost', 'Marginal cost is variable cost only. Differential cost adds any change in fixed cost. With no such change the two agree.', 'A new supervisor for a second shift is in differential cost only.', 'Using the two words for the same thing.'),
  card('c2', 'Where is differential cost recorded?', 'Nowhere in the books. It is worked out for one choice, under marginal or absorption costing alike.', 'A note to the manager with two columns and a difference.', 'Thinking that it needs marginal costing.'),
  card('c3', 'Best level of output from a table', 'Go up one step at a time while extra revenue is more than extra cost. Stop before the first step that loses.', '+₹ 2,20,000, then −₹ 50,000: stop after the first step.', 'Choosing the level with the lowest average cost.'),
  card('c3', 'Price cut to sell more', 'The cut is lost on the old units as well as the new. Extra revenue = new total sales − old total sales.', '12,000 × ₹ 490 − 10,000 × ₹ 500 = ₹ 8,80,000.', 'Pricing only the extra units.'),
  card('c4', 'Rework or scrap', 'Rework if price after rework − scrap value is more than the extra cost of the rework.', '₹ 350 − ₹ 120 − ₹ 90 = ₹ 140 a unit in favour of rework.', 'Bringing in the cost so far.'),
  card('c4', 'Absorbed fixed overhead in a rework cost', 'Leave it out unless the rework makes the firm pay more of it.', '₹ 30 a lamp is charged in the books, but no more is spent.', 'Adding it because the accounts do.'),
  card('c4', 'Dearer material that saves time', 'Set the extra material against wages and variable overhead saved, and add any new tool or mould.', '₹ 40 more material against 1 hour at ₹ 60 saved.', 'Looking at the price of the material alone.'),
  card('c5', 'Profits of one year under the two systems', 'With steady unit costs: stock up, absorption is higher; stock down, absorption is lower; no change, the two agree.', '2,000 lamps more in stock × ₹ 90 = ₹ 1,80,000.', 'Comparing output with normal output instead of with sales.'),
  card('c5', 'Profits of several years together', 'The totals differ only by the overhead in the last closing stock, less that in the first opening stock.', 'Stock from nil to nil: the same total.', 'Adding up the closing stocks of each year.'),
  card('c5', 'Making goods for stock', 'Under absorption costing each unsold unit lifts the profit of the year by the overhead rate. Marginal costing is not moved.', '3,000 more lamps in stock: ₹ 2,70,000 more profit on paper.', 'Taking the higher figure as better work.'),
  card('c6', 'Opening stock when costs have changed', 'It comes in at last year’s cost: variable cost only, or full cost at last year’s rate.', '1,000 lamps at ₹ 390, though a new one costs ₹ 416.', 'Valuing all units at this year’s cost.'),
  card('c6', 'Agreeing the profits when the rate has changed', 'Closing units × new rate − opening units × old rate.', '1,500 × ₹ 96 − 1,000 × ₹ 90 = ₹ 54,000.', 'Multiplying the change in units by one rate.'),
  card('c7', 'Stock in published accounts', 'Valued at production cost with a share of fixed production overhead based on normal output.', 'Variable ₹ 320 + ₹ 96 = ₹ 416 a lamp.', 'Using the value from the monthly contribution statement.'),
  card('c7', 'Limits of marginal costing', 'Needs a split of fixed and variable cost, values stock low, and tempts sellers to forget fixed cost in long-term prices.', 'A plant with robots: variable cost is a small part of the whole.', 'Calling it unfit for short-term choices.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A courier firm plans to serve one more town. The plan needs fuel, one more van on yearly hire and one more driver on a yearly salary. The accountant puts its marginal cost at the fuel alone. For this decision, what is wrong with that?',
    hints: ['Which costs would the firm not pay if it left the town alone?'],
    working: 'The hire and the salary are fixed for the year, so they are outside marginal cost. Both arise only because of the plan, so they are inside its differential cost.',
    explanation: 'The van and the driver are fixed costs that the plan itself brings. Differential cost takes them in.',
    choices: [
      ['Fuel is a cost of the van and not of the parcels', 'Quarrelled with the right part.', 'Fuel varies with the work and belongs to both ideas of cost.'],
      ['A share of the head office rent should be added', 'Added a cost that does not change.', 'The head office costs the same with or without the new town.', 'key'],
      ['Marginal cost can never be used for a service', 'Limited marginal cost to goods.', 'Services have variable costs too.'],
      'It leaves out fixed costs that the plan would bring',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A new factory reports by absorption costing. Profit rose in each of its first three years, although sales did not change. Costs, prices and total fixed overhead were steady. What most likely happened?',
    hints: ['With sales level, what else can move absorption costing profit?'],
    working: 'With the same sales, contribution and fixed overhead, only a growing increase in stock can raise absorption costing profit from year to year.',
    explanation: 'Each year it added more to stock than in the year before, and carried more overhead forward.',
    choices: [
      ['Output was cut a little each year to match sales', 'Turned the effect round.', 'A smaller addition to stock would lower the profit.', 'key'],
      'More units were added to stock in each year than the last',
      ['The same number of units was added to stock each year', 'Missed that a steady addition gives a steady profit.', 'Then the same overhead would be carried forward each year, and profit would be level.'],
      ['Closing stock was valued at variable cost only', 'Described the other system.', 'Under absorption costing stock carries fixed overhead as well.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A maker of sweaters produces evenly through the year and sells almost all of them in winter. Its bank asks for monthly profit figures. How will marginal costing show the summer months?',
    conventions: ['Fixed cost is the same every month.'],
    hints: ['What is charged in a summer month, and what is earned?'],
    working: 'Few sweaters are sold in summer, so contribution is small. The whole fixed cost of each month is still charged.',
    explanation: 'As months of loss, since the fixed cost of making the winter stock is charged at once.',
    choices: [
      ['As months of high profit, since stock is growing', 'Gave the effect of absorption costing.', 'Marginal costing carries no fixed cost forward in stock.', 'key'],
      ['As months with the same profit as in winter', 'Took profit to follow output.', 'Under marginal costing profit follows sales.'],
      'As months of loss, since few sweaters are sold',
      ['As months with no result, since sales come later', 'Thought that the result is put off.', 'Fixed cost is charged to the month in which it falls.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Cloth bought for ₹ 40,000 has faded. A dealer offers ₹ 9,000 for it as it is. Dyeing it would cost ₹ 6,000, and the dyed cloth would fetch ₹ 18,000. What should the owner do?',
    hints: ['Leave out the ₹ 40,000. What does dyeing add?'],
    working: 'Dyeing adds ₹ 18,000 − ₹ 9,000 = ₹ 9,000 to receipts and ₹ 6,000 to cost.',
    explanation: 'Dye it. That leaves ₹ 12,000, against ₹ 9,000 from the dealer.',
    choices: [
      ['Sell it as it is, as dyeing gives a loss of ₹ 28,000', 'Brought the price paid for the cloth into the choice.', 'The ₹ 40,000 is spent in both cases.', 'key'],
      ['Sell it as it is, as dyeing adds to a cost already lost', 'Refused to spend more on a poor purchase.', 'What matters is that ₹ 6,000 more brings ₹ 9,000 more.'],
      ['Keep it until its price covers ₹ 40,000 again', 'Tied the choice to the past cost.', 'Faded cloth will not recover its price by waiting.'],
      'Dye it, as this leaves ₹ 3,000 more than the dealer pays',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Output and sales were both 10,000 units, and opening stock was 1,000 units. The fixed overhead rate rose from ₹ 20 last year to ₹ 26 this year. Older goods are sold first. How do the two profits compare?',
    hints: ['Stock is 1,000 units at both ends. Does it carry the same overhead?'],
    working: 'Closing stock carries 1,000 × ₹ 26 = ₹ 26,000. Opening stock brought in 1,000 × ₹ 20 = ₹ 20,000. Absorption costing carries ₹ 6,000 more forward than it brought in.',
    explanation: 'Absorption costing is higher by ₹ 6,000, though the number of units in stock has not changed.',
    choices: [
      ['They are equal, as output equals sales', 'Used the short rule after the rate had changed.', 'The rule needs a steady rate. Here the closing stock carries more overhead than the opening stock did.', 'key'],
      'Absorption is higher by ₹ 6,000',
      ['Absorption is lower by ₹ 6,000', 'Got the direction wrong.', 'More overhead goes out with closing stock than came in, so less is charged.'],
      ['Absorption is higher by ₹ 26,000', 'Left out the overhead in the opening stock.', 'The opening stock brought ₹ 20,000 into this year.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what difference does it make?'),
  cardsLevel(T, 2, 'Cards: differential cost and two systems'),
  questionLevel(T, 3, 'recognition', 'Tell the costs apart', 10, 0.8, {
    templateIds: ['C33.what-the-change-does-to-a-cost', 'C33.marginal-or-differential-cost', 'C33.which-figures-the-manager-needs', 'C33.true-differential-cost', 'C33.tf-over-years'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 5, 'guided', 'What changes, and by how much', 8, 0.7, {
    templateIds: ['C33.cost-saved-by-a-smaller-output', 'C33.differential-cost-of-each-extra-unit', 'C33.most-extra-fixed-cost-to-accept', 'C33.gain-from-further-work'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rework, materials and steps', 10, 0.7, {
    templateIds: ['C33.rework-or-scrap', 'C33.a-change-of-material', 'C33.most-extra-fixed-cost-to-accept', 'C33.differential-cost-of-each-extra-unit'],
  }),
  questionLevel(T, 7, 'medium', 'Two systems over the years', 10, 0.7, {
    templateIds: ['C33.gap-over-three-years', 'C33.normal-output-behind-the-rate', 'C33.true-two-systems-over-years', 'C33.true-which-system'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Differential cost', definition: 'The difference in total cost between two choices, taking in every cost that changes.' },
  { term: 'Incremental cost', definition: 'Differential cost when the chosen plan raises total cost.' },
  { term: 'Decremental cost', definition: 'Differential cost when the chosen plan lowers total cost.' },
  { term: 'Differential revenue', definition: 'The difference in total sales between two choices.' },
  { term: 'Normal output', definition: 'The output expected on average over several ordinary years, used to set the fixed overhead rate.' },
  { term: 'Under-absorbed overhead', definition: 'Fixed overhead that was paid but not charged to units, because output was low or spending was high.' },
  { term: 'Over-absorbed overhead', definition: 'Overhead charged to units in excess of what was paid.' },
  { term: 'Rework', definition: 'Further work that makes faulty goods fit for sale.' },
  { term: 'Product cost and period cost', definition: 'A product cost follows the unit into stock. A period cost is charged in full in the year in which it falls.' },
  { term: 'Full cost', definition: 'Variable cost plus a share of fixed overhead; also called absorbed cost or total cost of a unit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M3',
    unitTitle: 'Marginal costing',
    title: 'Differential cost; marginal and absorption costing in depth',
    summary:
      'Differential cost and how it differs from marginal cost, extra revenue against extra cost at each level of output, rework and a change of material, marginal and absorption costing over several years, opening stock at old rates, goods made for stock, and which system serves which purpose.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
