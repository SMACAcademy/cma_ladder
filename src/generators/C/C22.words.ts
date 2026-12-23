/**
 * C22 word templates: the idea of marginal cost (c1), the income statement both ways (c3), what goes
 * into stock (c4), why the two profits differ (c5), and the uses and limits of the technique (c7).
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

const IDEA_FACTS: Fact[] = [
  fact('Marginal cost is the extra cost of making one more unit.', 'Marginal cost is the average cost of all units made.', 'It is the change in total cost when output changes by one unit.'),
  fact('Within present capacity, marginal cost is the variable cost of a unit.', 'Within present capacity, marginal cost is the full cost of a unit.', 'Fixed cost does not move when one more unit is made.'),
  fact('Marginal costing is a technique that can be used with job or process costing.', 'Marginal costing is a method used in place of job or process costing.', 'Methods follow the kind of product. This technique only decides which costs go to units.'),
  fact('Fixed cost is charged in full to the period in which it is incurred.', 'Fixed cost is held in stock until the units are sold.', 'Marginal costing treats fixed cost as a cost of time, not of units.'),
  fact('A semi-variable cost is split into its fixed and variable parts.', 'A semi-variable cost is treated as wholly variable.', 'Only the variable part changes with output, so only that part belongs to the units.'),
  fact('Costs are grouped by the way they behave when output changes.', 'Costs are grouped by the department that spends them.', 'The split between fixed and variable cost is the basis of the technique.'),
  fact('A unit’s variable cost is taken to be constant within the usual range of output.', 'A unit’s variable cost is taken to fall as output rises.', 'The total varies with output; the amount for a unit is assumed to stay the same.'),
  fact('Contribution is sales less all variable costs.', 'Contribution is sales less all production costs.', 'It includes no fixed cost, and variable selling cost is taken off too.'),
  fact('Contribution first covers fixed cost, and what is left is profit.', 'Contribution is the profit left after fixed cost.', 'Profit appears only when fixed cost has been covered.'),
  fact('One more unit sold adds its contribution to profit.', 'One more unit sold adds its full-cost profit to profit.', 'Fixed cost is the same with or without the unit, so the whole contribution is gained.'),
];

const STATEMENT_FACTS: Fact[] = [
  fact('Variable selling cost is deducted before contribution is struck.', 'Variable selling cost is deducted after contribution, with the fixed costs.', 'Contribution is sales less every variable cost, wherever it arises.'),
  fact('Variable selling cost is charged on the units sold.', 'Variable selling cost is charged on the units made.', 'It is incurred only when goods are sold.'),
  fact('Under absorption costing, cost of goods sold includes fixed production overhead.', 'Under absorption costing, cost of goods sold includes fixed selling cost.', 'Only production cost is absorbed into units. Selling cost is charged to the period.'),
  fact('A marginal statement deducts fixed production cost in one sum.', 'A marginal statement deducts fixed production cost for the units sold only.', 'The whole fixed cost of the period is charged, whatever the sales.'),
  fact('Over-absorbed overhead is added back to profit under absorption costing.', 'Over-absorbed overhead is deducted from profit under absorption costing.', 'The units were charged more than was incurred.'),
  fact('Under-absorption cannot arise under marginal costing.', 'Under-absorption is worked out under marginal costing as well.', 'No fixed overhead is absorbed into units, so there is nothing to under-absorb.'),
  fact('Sales are the same figure in both statements.', 'Sales are higher in the absorption statement.', 'The two differ only in when fixed production cost is charged.'),
  fact('A marginal statement shows how profit moves when sales change.', 'An absorption statement shows how profit moves when sales change.', 'Contribution moves in step with sales; full cost mixes in fixed amounts.'),
];

const STOCK_ITEMS = [
  item('Cloth cut and sewn into the goods.', 'both', 'absorption', 'Direct material is a variable production cost, so both systems put it into stock.'),
  item('Piece wages of the machine workers.', 'both', 'absorption', 'Wages paid for each unit are a variable production cost.'),
  item('Power that rises and falls with the machine hours.', 'both', 'absorption', 'Variable production overhead goes into stock under both systems.'),
  item('Royalty paid to a designer for every unit made.', 'both', 'neither', 'It is a direct expense that varies with output, so it is part of the cost of each unit.'),
  item('Rent of the factory building.', 'absorption', 'both', 'It is a fixed production overhead: a part of unit cost only under absorption costing.'),
  item('Salary of the works manager.', 'absorption', 'neither', 'It is a fixed production overhead, absorbed into units only under absorption costing.'),
  item('Straight-line depreciation of the factory machines.', 'absorption', 'both', 'It is fixed for the year. Absorption costing spreads it over units; marginal costing charges it to the year.'),
  item('Insurance of the plant.', 'absorption', 'both', 'It is a fixed production overhead, so it reaches stock only under absorption costing.'),
  item('Commission paid to agents on each unit sold.', 'neither', 'both', 'It varies with sales, but it is a selling cost. Unsold goods have not caused it.'),
  item('Rent of the showroom.', 'neither', 'absorption', 'It is a fixed selling cost, charged to the period under both systems.'),
  item('Freight on goods sent out to customers.', 'neither', 'both', 'It is a distribution cost of the goods sold, not of those in stock.'),
  item('Salary of the head-office accountant.', 'neither', 'absorption', 'It is a general office cost not linked to production, so it is a cost of the period.'),
  item('Income tax for the year.', 'out', 'neither', 'Tax is a share of the profit, not a cost. It is left out of the cost accounts.'),
  item('Dividend paid to shareholders.', 'out', 'neither', 'It is a use of the profit and is left out of the cost accounts.'),
  item('Loss on the sale of an old machine.', 'out', 'absorption', 'It is a financial loss and has no place in the cost accounts.'),
];

const stockCost = classifyTemplate({
  id: 'C22.what-goes-into-stock',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    both: { label: 'In the value of stock under both systems', means: 'Variable production cost is part of stock under marginal and absorption costing alike.' },
    absorption: { label: 'In the value of stock under absorption costing only', means: 'Fixed production overhead reaches stock only under absorption costing.' },
    neither: { label: 'A cost of the period under both systems', means: 'Selling, distribution and general office costs never go into the value of stock.' },
    out: { label: 'Left out of the cost accounts altogether', means: 'Shares of profit and purely financial losses are not costs of making or selling.' },
  },
  ask: 'How is this item treated under marginal and absorption costing?',
  hints: ['Is it a production cost? If so, does it change with output?'],
  items: STOCK_ITEMS,
});

const DIFFERENCE_FACTS: Fact[] = [
  fact('With the overhead rate unchanged, a rise in stock makes absorption profit the higher one.', 'With the overhead rate unchanged, a rise in stock makes marginal profit the higher one.', 'Some of the period’s fixed overhead is carried forward in the extra stock.'),
  fact('With the overhead rate unchanged, a fall in stock makes marginal profit the higher one.', 'With the overhead rate unchanged, a fall in stock makes absorption profit the higher one.', 'Absorption costing then charges this period’s fixed overhead and some brought forward in stock.'),
  fact('With no opening or closing stock, both systems show the same profit.', 'With no opening or closing stock, absorption costing shows the higher profit.', 'All the fixed overhead is charged in the period under either system.'),
  fact('The two profits differ by the change in the fixed overhead held in stock.', 'The two profits differ by the change in the full cost of the stock held.', 'Variable cost is treated alike, so only fixed overhead can cause a gap.'),
  fact('Over the whole life of a firm, both systems show the same total profit.', 'Over the whole life of a firm, absorption costing shows more total profit.', 'In the end all stock is sold and all fixed cost has been charged.'),
  fact('More output with the same sales can raise profit under absorption costing.', 'More output with the same sales can raise profit under marginal costing.', 'Absorption costing moves fixed overhead into the unsold units. Marginal profit follows sales.'),
  fact('With the same sales units, price and costs, marginal profit does not change with output.', 'With the same sales units, price and costs, absorption profit does not change with output.', 'Marginal profit is contribution on units sold less a fixed sum.'),
  fact('Equal opening and closing units can still give different profits if the fixed rate has changed.', 'Equal opening and closing units always give the same profit under both systems.', 'What matters is the fixed overhead held in each stock, not the number of units.'),
  fact('Under-absorbed overhead does not by itself cause the gap between the two profits.', 'Under-absorbed overhead is the cause of the gap between the two profits.', 'It is charged to the period, just as marginal costing would do. The gap comes from stock.'),
];

const whichHigher = classifyTemplate({
  id: 'C22.which-profit-is-higher',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    absorption: { label: 'Absorption costing', means: 'Absorption profit is higher when more fixed overhead leaves in closing stock than came in with opening stock.' },
    marginal: { label: 'Marginal costing', means: 'Marginal profit is higher when opening stock held more fixed overhead than closing stock does.' },
    same: { label: 'Neither: both show the same profit', means: 'The profits agree when the fixed overhead in opening and closing stock is the same.' },
    unknown: { label: 'It cannot be told from these facts', means: 'The change in the fixed overhead held in stock is needed to tell.' },
  },
  ask: 'Which system shows the higher profit for the period?',
  conventions: ['Unless something else is said, the fixed production overhead charged to a unit is the same in every period.'],
  hints: ['Has the stock risen or fallen? Which stock holds more fixed overhead?'],
  items: [
    item('A new firm makes 5,000 units and sells 4,200.', 'absorption', 'marginal', 'Stock rises by 800 units, and they carry fixed overhead forward.'),
    item('Output is greater than sales.', 'absorption', 'marginal', 'The unsold units take some fixed overhead into the next period.'),
    item('Opening stock is 300 units and closing stock 750 units.', 'absorption', 'marginal', 'Stock has risen, so more fixed overhead is carried out than came in.'),
    item('A firm builds up stock before a festival season.', 'absorption', 'marginal', 'A rise in stock carries fixed overhead forward.'),
    item('Sales are greater than output.', 'marginal', 'absorption', 'Goods from stock are sold, and their fixed overhead is charged now under absorption costing.'),
    item('Opening stock is 900 units and closing stock 250 units.', 'marginal', 'absorption', 'Stock has fallen, so absorption costing charges fixed overhead of an earlier period too.'),
    item('A firm clears its whole stock and makes nothing in the last month.', 'marginal', 'same', 'Absorption costing charges the month’s fixed cost and the fixed overhead that was in the stock.'),
    item('Everything made in the period is sold in it, and there was no stock at the start.', 'same', 'absorption', 'No fixed overhead is carried in or out.'),
    item('Stock is 400 units at both ends of the period.', 'same', 'absorption', 'The same amount of fixed overhead comes in and goes out.'),
    item('Output equals sales, and the opening stock is still there, unit for unit.', 'same', 'marginal', 'The stock has not changed, so neither has the fixed overhead in it.'),
    item('Sales are 6,000 units and closing stock is 500 units. Nothing is said about opening stock or output.', 'unknown', 'absorption', 'Without opening stock or output, nobody can say whether stock rose or fell.'),
    item('Stock is 400 units at both ends, but the fixed overhead charged to a unit has changed by an amount not given.', 'unknown', 'same', 'The same number of units may hold more or less fixed overhead than before.'),
  ],
});

const USE_FACTS: Fact[] = [
  fact('It suits short-term decisions made within present capacity.', 'It suits long-term decisions on adding capacity.', 'In the long run fixed costs change too, so they cannot be left out.'),
  fact('It helps in choosing what to make when a resource is scarce.', 'It helps in finding the full cost of a product for the year.', 'Contribution per unit of the scarce resource gives the ranking.'),
  fact('Published accounts need stock at a cost that includes fixed production overhead.', 'Published accounts need stock at variable production cost only.', 'The accounting standard on inventories asks for a fair share of fixed production overhead.'),
  fact('Splitting every cost into fixed and variable parts is not always accurate.', 'Every cost can be split exactly into fixed and variable parts.', 'Many costs move in steps or change with something other than output.'),
  fact('Prices set only to cover marginal cost can lead to losses in the long run.', 'Prices set only to cover marginal cost are safe in the long run.', 'Fixed cost must be recovered from somewhere, or the firm cannot last.'),
  fact('It avoids sharing out fixed overhead on doubtful bases.', 'It gives the fairest way of sharing out fixed overhead.', 'It does not share out fixed overhead at all.'),
  fact('A manager cannot raise marginal profit by making goods that stay unsold.', 'A manager can raise marginal profit by making goods that stay unsold.', 'Marginal profit follows sales, so building stock brings nothing.'),
  fact('It gives little help where work takes long and stocks hold large fixed costs.', 'It suits work such as shipbuilding, where stocks hold large fixed costs.', 'Stock of unfinished work would be shown far below what it has cost, and profits would swing.'),
  fact('Differential cost includes any change in fixed cost.', 'Differential cost never includes any fixed cost.', 'It is the whole difference in cost between two choices. Marginal cost leaves fixed cost out.'),
  fact('Marginal and differential cost agree when fixed cost does not change.', 'Marginal and differential cost can never agree.', 'If only variable cost moves, the difference in total cost is the marginal cost.'),
];

const matchTerms = matchTemplate({
  id: 'C22.match-terms',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Marginal cost', 'Extra cost of one more unit'],
    ['Contribution', 'Sales less all variable cost'],
    ['Period cost', 'Charged to the time in which it arises'],
    ['Product cost', 'Attached to units and held in stock until sale'],
    ['Differential cost', 'Difference in total cost between two choices'],
    ['Under-absorption', 'Overhead incurred is more than overhead charged to units'],
    ['Semi-variable cost', 'Partly fixed and partly moving with output'],
    ['Normal capacity', 'Output expected on average in ordinary conditions'],
  ],
  hints: ['Start with the terms you are sure of.'],
});

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'C22.true-marginal-costing', conceptId: 'c1', difficulty: 'easy', about: 'marginal cost and marginal costing', facts: IDEA_FACTS, hints: ['What changes when one more unit is made?'] }),
    stockCost,
    whichHigher,
    factTemplate({ id: 'C22.true-income-statements', conceptId: 'c3', difficulty: 'medium', about: 'income statements under marginal and absorption costing', facts: STATEMENT_FACTS, hints: ['Think of where fixed production cost enters each statement.'] }),
    factTemplate({ id: 'C22.true-uses-and-limits', conceptId: 'c7', difficulty: 'medium', about: 'the uses and limits of marginal costing', facts: USE_FACTS, hints: ['How far ahead does the decision look? Who will read the figures?'] }),
    statementsTemplate({ id: 'C22.three-statements-profits', conceptId: 'c5', difficulty: 'complex', about: 'profit under marginal and absorption costing', facts: DIFFERENCE_FACTS, hints: ['Trace the fixed overhead that comes in and goes out with stock.'] }),
    statementsTemplate({ id: 'C22.three-statements-technique', conceptId: 'c7', difficulty: 'complex', about: 'marginal costing', facts: [...USE_FACTS, ...IDEA_FACTS, ...STATEMENT_FACTS], hints: ['Take each statement by itself.'] }),
    matchTerms,
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C22.tf-idea', conceptId: 'c2', difficulty: 'easy', facts: [...IDEA_FACTS.slice(6), ...STATEMENT_FACTS.slice(0, 5)], hints: ['Contribution is struck before any fixed cost.'] }),
  tfTemplate({ id: 'C22.tf-profit-difference', conceptId: 'c5', difficulty: 'medium', facts: DIFFERENCE_FACTS, hints: ['Follow the fixed overhead held in stock.'] }),
];
