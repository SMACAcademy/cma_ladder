/** C23 word templates: what moves the break-even point (c8), the assumptions behind it (c2), the margin of safety and angle of incidence (c4), and the two charts (c6). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

const RATIO_FACTS: Fact[] = [
  fact('Contribution equals fixed cost plus profit.', 'Contribution equals variable cost plus profit.', 'Sales less variable cost leaves what covers fixed cost and gives profit.'),
  fact('A change in fixed cost leaves the P/V ratio as it was.', 'A rise in fixed cost lowers the P/V ratio.', 'The ratio compares contribution with sales, and fixed cost enters neither.'),
  fact('More units at the same price and unit cost leave the P/V ratio unchanged.', 'More units at the same price and unit cost raise the P/V ratio.', 'Sales and contribution rise in the same proportion.'),
  fact('Beyond break-even, each unit adds its whole contribution to profit.', 'Beyond break-even, each unit adds its profit after a share of fixed cost.', 'The fixed cost has already been covered.'),
  fact('At the break-even point, contribution equals fixed cost.', 'At the break-even point, contribution is nil.', 'It is the profit that is nil there.'),
  fact('A higher price with the same unit cost raises the P/V ratio.', 'A higher price with the same unit cost leaves the P/V ratio as it was.', 'Contribution rises by more, in proportion, than sales.'),
  fact('Two firms with the same P/V ratio can have different break-even points.', 'Two firms with the same P/V ratio must break even at the same sales.', 'The break-even point also depends on fixed cost.'),
  fact('The variable cost ratio and the P/V ratio add up to 100%.', 'The fixed cost ratio and the P/V ratio add up to 100%.', 'Every rupee of sales is either variable cost or contribution.'),
  fact('A profit after tax must be turned into profit before tax to find the sales needed.', 'Tax can be added to fixed cost to find the sales needed.', 'Tax depends on profit, so it is not a fixed cost.'),
];

const ASSUMPTION_FACTS: Fact[] = [
  fact('The usual analysis takes the selling price as constant at every volume.', 'The usual analysis lets the selling price fall as volume grows.', 'That is what makes the sales line straight.'),
  fact('Costs are taken to divide neatly into fixed and variable parts.', 'Costs are taken to be mostly semi-variable and are left whole.', 'Without the split there is no contribution to work with.'),
  fact('Output and sales are taken to be equal, so stock does not change.', 'Output is taken to be greater than sales, so stock builds up.', 'Costs of units made are set against sales of the same units.'),
  fact('With several products, the sales mix is taken to stay the same.', 'With several products, each is taken to sell in equal numbers.', 'The combined P/V ratio holds only for a given mix.'),
  fact('Fixed cost is taken to stay the same over the range considered.', 'Fixed cost is taken to fall as output rises.', 'Fixed cost per unit falls, but the total is taken as constant.'),
  fact('A curved sales line can cut the cost line at two points.', 'The sales line and the cost line can never meet more than once.', 'If prices must be cut to sell more, profit appears at the first point and is lost again at the second.'),
  fact('Efficiency and methods of work are taken to be the same at every volume.', 'Efficiency is taken to improve steadily as volume grows.', 'Variable cost per unit is taken as constant.'),
  fact('A step in fixed cost can give a firm more than one break-even point.', 'A step in fixed cost has no effect on the break-even point.', 'After the step, contribution has a larger sum to cover.'),
];

const SAFETY_FACTS: Fact[] = [
  fact('Profit equals the margin of safety in rupees times the P/V ratio.', 'Profit equals the break-even sales times the P/V ratio.', 'Contribution on break-even sales only covers the fixed cost.'),
  fact('A cut in fixed cost widens the margin of safety.', 'A cut in fixed cost leaves the margin of safety as it was.', 'The break-even point falls and actual sales stay where they are.'),
  fact('A wide angle of incidence means profit grows fast beyond break-even.', 'A wide angle of incidence means fixed cost is high.', 'The angle lies between the sales line and the total cost line, so it shows the rate of earning.'),
  fact('A narrow angle of incidence points to a high share of variable cost.', 'A narrow angle of incidence points to a high fixed cost.', 'Fixed cost sets where the lines cross, not the angle at which they cross.'),
  fact('High fixed cost with a high P/V ratio makes profit very sensitive to volume.', 'High fixed cost with a high P/V ratio makes profit steady at any volume.', 'Each unit lost takes a large contribution with it, while the fixed cost stays.'),
  fact('Selling more units at the same price widens the margin of safety.', 'Selling more units at the same price moves the break-even point.', 'Volume changes only the distance from the break-even point.'),
  fact('A firm selling below its break-even point has no margin of safety.', 'A firm selling below its break-even point has a wide margin of safety.', 'It is already making a loss.'),
  fact('The margin of safety may be given in units, in rupees or as a percentage of sales.', 'The margin of safety can be given only as a percentage of fixed cost.', 'It is the distance of actual sales from the break-even point, however it is measured.'),
  fact('A low margin of safety with a high P/V ratio points to fixed cost that is too heavy for the sales.', 'A low margin of safety with a high P/V ratio points to prices that are too low.', 'Each unit earns well, so the trouble is the size of fixed cost or too little volume.'),
];

const CHART_FACTS: Fact[] = [
  fact('On a break-even chart, the total cost line starts at the fixed cost.', 'On a break-even chart, the total cost line starts at zero.', 'With no output there is still fixed cost.'),
  fact('On a break-even chart, the lines of sales and total cost cross at the break-even point.', 'On a break-even chart, the lines of sales and fixed cost cross at the break-even point.', 'At that point sales equal total cost, not fixed cost alone.'),
  fact('On a P/V chart, the profit line starts below the axis by the amount of fixed cost.', 'On a P/V chart, the profit line starts at zero.', 'At zero sales the loss equals the fixed cost.'),
  fact('On a P/V chart, a steeper line means a higher P/V ratio.', 'On a P/V chart, a steeper line means a higher fixed cost.', 'The line rises by the contribution on each rupee of sales.'),
  fact('A rise in fixed cost moves the total cost line up and keeps its slope.', 'A rise in fixed cost makes the total cost line steeper.', 'The slope is the variable cost of a unit.'),
  fact('A rise in variable cost per unit makes the total cost line steeper.', 'A rise in variable cost per unit moves the whole total cost line up evenly.', 'At zero output nothing changes, and the gap grows with each unit.'),
  fact('To the left of the break-even point, the gap between the lines is a loss.', 'To the left of the break-even point, the gap between the lines is a profit.', 'Total cost is above sales there.'),
  fact('A chart that draws variable cost first, with fixed cost on top, shows contribution too.', 'A chart that draws fixed cost first, with variable cost on top, shows contribution as one band.', 'With variable cost at the foot, everything between it and the sales line is contribution.'),
  fact('With several products, a P/V chart can show each one as a separate stretch of line.', 'A P/V chart can be drawn for only one product.', 'The stretches are joined, usually from the highest P/V ratio to the lowest.'),
];

type Move = 'down' | 'up' | 'evenDown' | 'evenUp' | 'none';
const whatMoves = classifyTemplate<Move>({
  id: 'C23.what-moves-the-break-even-point',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    down: { label: 'Break-even units fall and the P/V ratio rises', means: 'Both move when the contribution of a unit goes up.' },
    up: { label: 'Break-even units rise and the P/V ratio falls', means: 'Both move when the contribution of a unit goes down.' },
    evenDown: { label: 'Break-even units fall and the P/V ratio stays the same', means: 'Only a fall in total fixed cost does this.' },
    evenUp: { label: 'Break-even units rise and the P/V ratio stays the same', means: 'Only a rise in total fixed cost does this.' },
    none: { label: 'Neither changes', means: 'Both stay the same when price, unit variable cost and total fixed cost are the same.' },
  },
  ask: 'What happens to the break-even point in units and to the P/V ratio?',
  conventions: ['The firm sells one product at a profit, and nothing else changes.'],
  hints: ['Does the change touch a unit’s contribution, the total fixed cost, or neither?'],
  items: [
    item('A supplier cuts the price of the main material.', 'down', 'evenDown', 'Variable cost falls, so each unit contributes more.'),
    item('The selling price goes up by ₹ 10.', 'down', 'none', 'Each unit contributes ₹ 10 more on the same variable cost.'),
    item('Workers paid by the piece take less time, and the rate for each piece is lowered.', 'down', 'evenDown', 'Piece wages are variable, so each unit contributes more.'),
    item('Agents are to get a commission on each unit sold, where none was paid before.', 'up', 'evenUp', 'Commission is a variable cost, so each unit contributes less.'),
    item('The price is cut by 5% to meet a rival’s offer.', 'up', 'none', 'Each unit contributes less, though its cost is the same.'),
    item('Packing for each unit becomes dearer.', 'up', 'evenUp', 'Packing is a variable cost, so each unit contributes less.'),
    item('The landlord raises the rent of the factory.', 'evenUp', 'up', 'Rent is fixed. There is more to cover with the same contribution from each unit.'),
    item('A second supervisor is engaged on a monthly salary.', 'evenUp', 'up', 'The salary adds to fixed cost and does not touch a unit’s contribution.'),
    item('The firm signs a yearly contract for advertising.', 'evenUp', 'none', 'The sum is fixed for the year, so more units are needed to cover it.'),
    item('The insurer lowers the yearly premium on the building.', 'evenDown', 'down', 'Fixed cost falls and the contribution of a unit is the same.'),
    item('The firm gives up an office it does not need and saves the rent.', 'evenDown', 'down', 'There is less fixed cost to cover with the same contribution from each unit.'),
    item('Sales go up by 800 units.', 'none', 'down', 'Volume changes profit and the margin of safety. It moves neither of these two.'),
    item('Customers order fewer units this quarter.', 'none', 'up', 'The firm moves nearer to its break-even point, but the point itself stays.'),
  ],
});

const matchChart = matchTemplate({
  id: 'C23.match-chart-parts',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each part of a break-even chart or a P/V chart with what it shows.',
  heads: ['Part of the chart', 'What it shows'],
  pairs: [
    ['Break-even chart: where the total cost line starts', 'Fixed cost'],
    ['Break-even chart: slope of the total cost line', 'Variable cost of a unit'],
    ['Break-even chart: slope of the sales line', 'Selling price of a unit'],
    ['Break-even chart: where sales meet total cost', 'Break-even point'],
    ['Break-even chart: angle at which sales meet total cost', 'Rate at which profit is earned'],
    ['P/V chart: depth of the profit line at zero sales', 'Loss when nothing is sold'],
    ['P/V chart: slope of the profit line', 'P/V ratio'],
    ['P/V chart: from the crossing point to actual sales', 'Margin of safety'],
    ['P/V chart: height of the line at actual sales', 'Profit of the period'],
  ],
  hints: ['Start with the points where the lines begin.'],
});

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'C23.true-ratio-and-break-even', conceptId: 'c1', difficulty: 'easy', about: 'contribution, the P/V ratio and break-even', facts: RATIO_FACTS, hints: ['Write sales as variable cost, fixed cost and profit.'] }),
    whatMoves,
    matchChart,
    factTemplate({ id: 'C23.true-assumptions', conceptId: 'c2', difficulty: 'medium', about: 'the assumptions behind break-even analysis', facts: ASSUMPTION_FACTS, hints: ['What has to hold for both lines to be straight?'] }),
    factTemplate({ id: 'C23.true-charts', conceptId: 'c6', difficulty: 'medium', about: 'break-even and P/V charts', facts: CHART_FACTS, hints: ['Picture where each line starts and how steeply it climbs.'] }),
    statementsTemplate({ id: 'C23.three-statements-safety', conceptId: 'c4', difficulty: 'complex', about: 'the margin of safety and the angle of incidence', facts: SAFETY_FACTS, hints: ['Separate what fixes the break-even point from what fixes the slope of each line.'] }),
    statementsTemplate({ id: 'C23.three-statements-cvp', conceptId: 'c2', difficulty: 'complex', about: 'cost, volume and profit', facts: [...RATIO_FACTS, ...ASSUMPTION_FACTS, ...CHART_FACTS], hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C23.tf-safety', conceptId: 'c4', difficulty: 'medium', facts: SAFETY_FACTS, hints: ['Try it on a small example.'] }),
];
