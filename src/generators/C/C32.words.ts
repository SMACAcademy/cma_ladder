/** C32 word templates: how costs move with volume (c5), the kinds of chart (c6), mix and own cost (c3), steps in fixed cost (c4), and the relevant range (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Move = 'step' | 'dearer' | 'cheaper' | 'level';
const costMoves = classifyTemplate<Move>({
  id: 'C32.how-the-cost-line-moves',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    step: { label: 'It jumps up at one output, then climbs as before', means: 'This happens when a fixed cost is added at a certain output.' },
    dearer: { label: 'It climbs more steeply beyond one output', means: 'This happens when each further unit costs more than the earlier ones.' },
    cheaper: { label: 'It climbs less steeply beyond one output', means: 'This happens when each further unit costs less than the earlier ones.' },
    level: { label: 'It keeps one slope all along, with no jump', means: 'This happens when neither fixed cost nor the cost of a unit changes with output.' },
  },
  ask: 'As output rises, what does the total cost line of this firm do?',
  hints: ['Is a sum added once, or does the cost of each further unit change?'],
  items: [
    item('Beyond 5,000 units a month, a second shed must be rented. The cost of a unit does not change.', 'step', 'dearer', 'The rent of the second shed is added once, however many units are made in it.'),
    item('One inspector can check 800 units a week. A second is hired, on a salary, when output goes past that.', 'step', 'level', 'The salary comes in one sum when the 801st unit is made.'),
    item('A machine must be hired for the season once orders pass 2,000 units. It runs at the same cost per unit as the present one.', 'step', 'cheaper', 'The hire is a fixed sum added at one point.'),
    item('Units beyond 1,200 a week are made in overtime at one and a half times the usual wage.', 'dearer', 'step', 'Each overtime unit costs more, so the line bends upwards.'),
    item('The nearest farm can supply 10 tonnes of fruit. Any more has to come from a distant market at a higher price.', 'dearer', 'cheaper', 'Every unit made from the distant fruit costs more.'),
    item('Beyond its sanctioned load the works pays a higher rate for each further unit of power it draws.', 'dearer', 'step', 'The extra charge is on each further unit, not one fixed sum.'),
    item('The supplier charges ₹ 50 a kg for the first 4,000 kg and ₹ 44 a kg for all kilograms beyond that.', 'cheaper', 'step', 'The lower price holds only for the further kilograms, so the line bends downwards.'),
    item('A transporter carries the first 500 boxes at ₹ 12 each and every further box at ₹ 9.', 'cheaper', 'dearer', 'Each further box costs less to send.'),
    item('Royalty is ₹ 20 a copy up to 3,000 copies and ₹ 15 on each copy after that.', 'cheaper', 'level', 'Each later copy costs ₹ 5 less.'),
    item('A press pays the same rent and the same price for paper at any output it can reach.', 'level', 'cheaper', 'Neither the fixed cost nor the cost of a unit changes with output.'),
    item('The works has idle space and idle staff for any order it may get, and materials cost the same in any quantity.', 'level', 'step', 'Nothing has to be added, and each unit costs the same.'),
    item('Workers are paid one piece rate for every unit, and the factory lease covers the whole output of the year.', 'level', 'dearer', 'The piece rate gives one slope, and the lease does not change.'),
  ],
});

type Chart = 'contribution' | 'cash' | 'path' | 'usual';
const chartKinds = classifyTemplate<Chart>({
  id: 'C32.which-chart-is-it',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    usual: { label: 'Usual break-even chart', means: 'Its fixed cost line is level and the variable cost is stacked on top of it.' },
    contribution: { label: 'Contribution break-even chart', means: 'Its variable cost line is drawn first, from zero, and the fixed cost is stacked on top.' },
    cash: { label: 'Cash break-even chart', means: 'It leaves out costs that need no cash, such as depreciation.' },
    path: { label: 'P/V chart of several products', means: 'It draws profit against sales, one product after another.' },
  },
  ask: 'Which kind of chart is this?',
  hints: ['What is on the vertical axis, and which cost is drawn first?'],
  items: [
    item('The variable cost line starts at zero. The total cost line runs parallel to it, higher by the fixed cost.', 'contribution', 'usual', 'With variable cost at the bottom, the whole contribution can be seen in one gap.'),
    item('The gap between the sales line and the lowest cost line shows, at any output, what is left for fixed cost and profit.', 'contribution', 'usual', 'That gap is contribution, and it can be read directly only when variable cost is drawn first.'),
    item('The fixed cost appears as a band of even width lying on top of the variable cost.', 'contribution', 'usual', 'The band has even width because the two cost lines are parallel.'),
    item('A level line shows fixed cost at every output. The total cost line starts from its left end.', 'usual', 'contribution', 'Fixed cost is drawn first and variable cost is added to it.'),
    item('Variable cost is the widening wedge above a level line, and sales start from zero.', 'usual', 'contribution', 'The wedge of variable cost lies on top of the fixed cost.'),
    item('The lowest line is level. A sloping line climbs from it and is crossed by the sales line.', 'usual', 'cash', 'This is the plain form: fixed cost, then total cost, then sales.'),
    item('Depreciation is left out of the fixed cost line, because no money is paid for it.', 'cash', 'usual', 'The chart shows where money received equals money paid.'),
    item('The level line is lower than the fixed cost in the books, since one item in the books is not a payment.', 'cash', 'usual', 'Costs that need no payment are left out.'),
    item('Its crossing point tells a firm short of money how much it must sell to keep its bank balance level.', 'cash', 'contribution', 'The point compares receipts with payments, not income with cost.'),
    item('A bent line starts below the axis. Its steepest stretch comes first and its flattest last.', 'path', 'cash', 'The products are drawn one after another, the best P/V ratio first.'),
    item('Three joined stretches show how each line of goods lifts the firm out of its loss at nil sales.', 'path', 'contribution', 'Each stretch climbs at the P/V ratio of one product.'),
    item('A dotted straight line joins the start and the end of a bent line, and shows the result at the usual mix.', 'path', 'usual', 'The dotted line climbs at the combined P/V ratio of all the products.'),
  ],
});

const MIX_FACTS: Fact[] = [
  fact('A firm with several products has a different break-even point for each mix.', 'A firm with several products has one break-even point, whatever the mix.', 'The average contribution changes with the mix, and the fixed cost is divided by that average.'),
  fact('More weight on products that contribute little per unit raises the break-even units.', 'More weight on products that contribute little per unit lowers the break-even units.', 'The average contribution falls, so more units are needed.'),
  fact('Each product may cover its own fixed cost while the firm as a whole makes a loss.', 'If each product covers its own fixed cost, the firm as a whole cannot make a loss.', 'The common fixed cost still has to be covered.'),
  fact('Common fixed cost belongs to the products together, not to any one of them.', 'Common fixed cost belongs to the product with the highest sales.', 'It stops only if all of them are given up.'),
  fact('A batch holds the products in the ratio in which they are sold.', 'A batch holds one unit of each product.', 'Only then does the contribution of a batch stand for the firm as a whole.'),
  fact('For units, weights are shares of units; for sales in rupees, weights are shares of sales value.', 'For units and for sales in rupees, the same shares serve as weights.', 'A dear product has a larger share of value than of units.'),
  fact('With the same total units, a firm can turn a profit into a loss by a change of mix.', 'With the same total units, the profit of a firm is the same for any mix.', 'Units that move to a product with a lower contribution bring in less.'),
  fact('If every product contributes the same per unit, the mix does not affect the break-even units.', 'If every product has the same price, the mix does not affect the break-even units.', 'The average can change only when the contributions differ.'),
  fact('Charging common fixed cost by sales value does not change the break-even point of the firm.', 'Charging common fixed cost by sales value lowers the break-even point of the firm.', 'The total to be covered is the same, however it is shared out.'),
];

const STEP_FACTS: Fact[] = [
  fact('A break-even point counts only if it lies in the range to which its fixed cost belongs.', 'A break-even point counts for every range, whichever fixed cost was used to find it.', 'Outside its range the fixed cost is a different sum.'),
  fact('Just past a step, profit can be lower than just before it.', 'Just past a step, profit must be higher than just before it.', 'The whole extra fixed cost comes at once, and only a few more units have been sold.'),
  fact('With steps in fixed cost, a firm can move from profit back into loss as output grows.', 'Once a firm has broken even, higher output cannot bring back a loss.', 'The next step may be larger than the profit earned so far.'),
  fact('A step need not bring a new break-even point, if the firm already earns more than the step.', 'Every step in fixed cost brings a new break-even point.', 'The profit falls by the step but stays above nil.'),
  fact('If all output can be sold, the best output is found by comparing the upper ends of the ranges.', 'If all output can be sold, the best output is the break-even point of the last range.', 'Within a range each further unit adds contribution, so its upper end earns the most.'),
  fact('With a constant contribution per unit, the units needed to pay for a step are the step ÷ that contribution.', 'With a constant contribution per unit, the units needed to pay for a step are the whole fixed cost ÷ that contribution.', 'The earlier fixed cost is already covered by earlier units.'),
  fact('A cost can be fixed for one bus trip and still rise with the number of buses.', 'A cost that is fixed for one bus trip is fixed for the whole business.', 'It is a step cost: constant within a step and higher in the next.'),
  fact('If units past a certain output contribute less, more of them are needed to cover a given sum.', 'If units past a certain output contribute less, fewer of them are needed to cover a given sum.', 'The sum still to be covered is divided by a smaller contribution.'),
];

const RANGE_FACTS: Fact[] = [
  fact('The relevant range is the span of output over which the cost pattern used is likely to hold.', 'The relevant range is the span of output between nil and the break-even point.', 'Outside the span the firm knows, fixed cost and unit cost may be different.'),
  fact('A fixed cost found for 6,000 to 9,000 units should not be relied on at 1,000 units.', 'A fixed cost found for 6,000 to 9,000 units is a safe guide at any output.', 'At a much lower output, some of the staff and space would be given up.'),
  fact('What-if tests change one figure at a time and see how profit answers.', 'What-if tests change every figure at once and take the average result.', 'Only then can the effect be traced to one figure.'),
  fact('For a firm that makes a profit, the same per cent change in price hurts more than one in units sold.', 'For a firm that makes a profit, the same per cent change in units sold hurts more than one in price.', 'A lower price takes away sales and saves no cost, while fewer units save their variable cost.'),
  fact('Break-even charts look a short way ahead, usually a year or less.', 'Break-even charts are meant for plans of ten years and more.', 'Over a long time prices, methods and fixed cost all change.'),
  fact('If output is above sales, profit by absorption costing will not agree with the chart.', 'If output is above sales, profit by any method agrees with the chart.', 'Absorption costing carries some fixed cost forward in stock, while the chart charges it all.'),
  fact('A small margin of safety makes errors in the estimates more serious.', 'A small margin of safety makes errors in the estimates harmless.', 'A slight fall in sales or rise in cost then brings a loss.'),
  fact('Volume is taken to be the one thing that moves cost and sales in the analysis.', 'Inflation is taken to be the one thing that moves cost and sales in the analysis.', 'Prices, methods and efficiency are held still.'),
  fact('A curved total cost line may bend up at high output, when overtime and breakdowns grow.', 'A curved total cost line may bend down at high output, when overtime and breakdowns grow.', 'Both make each further unit cost more.'),
];

const CHART_FACTS: Fact[] = [
  fact('On a P/V chart of several products, the product with the highest P/V ratio is usually drawn first.', 'On a P/V chart of several products, the product with the highest sales is usually drawn first.', 'The bent line then shows the quickest way to cover fixed cost, with the steepest stretch first.'),
  fact('The bent line and the dotted average line of a P/V chart end at the same point.', 'The bent line of a P/V chart ends above the dotted average line.', 'After all the products both show the total sales and the total profit.'),
  fact('The dotted average line gives the break-even point for the usual mix.', 'The bent line gives the break-even point for the usual mix.', 'The bent line takes the best products first, which is not how goods are sold day by day.'),
  fact('A product with a negative contribution makes the P/V line go down.', 'A product with a negative contribution makes the P/V line level.', 'Each rupee of its sales adds to the loss.'),
  fact('On a contribution chart, the total cost line is parallel to the variable cost line.', 'On a contribution chart, the total cost line is parallel to the sales line.', 'The two cost lines are apart by the fixed cost at every output.'),
  fact('A chart for two firms shows equal profit where their profit lines cross.', 'A chart for two firms shows equal profit where each line meets the axis.', 'Meeting the axis means no profit for that firm.'),
  fact('A step in fixed cost is drawn as a jump in the total cost line.', 'A step in fixed cost is drawn as a steeper total cost line.', 'The slope shows the variable cost of a unit, which has not changed.'),
  fact('Leaving depreciation out of the costs moves the crossing point to the left.', 'Leaving depreciation out of the costs moves the crossing point to the right.', 'Less has to be covered, so fewer units are enough.'),
];

export const wordTemplates: Template[] = [
  ...[
    costMoves,
    chartKinds,
    factTemplate({ id: 'C32.true-mix-and-own-cost', conceptId: 'c3', difficulty: 'easy', about: 'break-even with several products', facts: MIX_FACTS, hints: ['What is the average contribution, and which fixed cost must it cover?'] }),
    factTemplate({ id: 'C32.true-relevant-range', conceptId: 'c8', difficulty: 'medium', about: 'the limits of break-even analysis', facts: RANGE_FACTS, hints: ['Over what range of output is the pattern of cost known?'] }),
    statementsTemplate({ id: 'C32.three-statements-steps', conceptId: 'c4', difficulty: 'complex', about: 'fixed cost that rises in steps', facts: STEP_FACTS, hints: ['Picture the total cost line with a jump in it.'] }),
    statementsTemplate({ id: 'C32.three-statements-charts-and-mix', conceptId: 'c6', difficulty: 'complex', about: 'charts and the sales mix', facts: [...CHART_FACTS, ...MIX_FACTS], hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C32.tf-charts', conceptId: 'c6', difficulty: 'medium', facts: CHART_FACTS, hints: ['Sketch the chart in the margin.'] }),
];
