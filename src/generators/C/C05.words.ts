/**
 * C05 word templates: where each stock enters the cost sheet (c1, c2), how stocks are valued (c3),
 * profit on cost and on sales (c5), and estimates and tenders (c7).
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Category, type Fact } from './costing.shared';

type Move = 'addW' | 'lessW' | 'addF' | 'lessF';

const MOVES: Record<Move, Category> = {
  addW: { label: 'Added in reaching works cost', means: 'Opening work in progress is added in reaching works cost.' },
  lessW: { label: 'Deducted in reaching works cost', means: 'Closing work in progress is deducted in reaching works cost.' },
  addF: { label: 'Added in reaching cost of goods sold', means: 'Opening finished goods are added in reaching cost of goods sold.' },
  lessF: { label: 'Deducted in reaching cost of goods sold', means: 'Closing finished goods are deducted in reaching cost of goods sold.' },
};

export const stockMoveTemplate = classifyTemplate({
  id: 'C05.where-a-stock-enters',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: MOVES,
  ask: 'What is done with this stock in the cost sheet for the year ended 31 March 2027?',
  hints: ['Is it finished or only partly made? Is it the stock at the start or at the end?'],
  items: [
    item('Chairs only half assembled on 1 April 2026.', 'addW', 'addF', 'They are partly made and were there at the start.'),
    item('Shirts cut but not yet stitched when the year began.', 'addW', 'lessW', 'They are partly made and were there at the start.'),
    item('Pumps waiting for their last parts on the first day of the year.', 'addW', 'addF', 'They are not complete, so they are work in progress at the start.'),
    item('Chairs only half assembled on 31 March 2027.', 'lessW', 'lessF', 'They are partly made and will be completed next year.'),
    item('Shirts cut but not yet stitched when the year ended.', 'lessW', 'addW', 'Their cost belongs to next year’s output.'),
    item('Clay pots shaped but not yet fired on the last day of the year.', 'lessW', 'lessF', 'They are not complete, so they are work in progress at the end.'),
    item('Packed soap in the godown on 1 April 2026.', 'addF', 'addW', 'It is complete and was there at the start, ready to be sold this year.'),
    item('Finished fans left unsold when the last year closed.', 'addF', 'lessF', 'Last year’s closing stock is this year’s opening stock.'),
    item('Complete bags ready for sale on the first day of the year.', 'addF', 'lessF', 'They are finished goods held at the start.'),
    item('Packed soap in the godown on 31 March 2027.', 'lessF', 'lessW', 'It is complete but has not been sold.'),
    item('Finished fans left unsold when this year closed.', 'lessF', 'addF', 'They were made but not sold, so they are not a cost of the goods sold.'),
    item('Complete bags ready for sale on the last day of the year.', 'lessF', 'lessW', 'They are finished goods held at the end.'),
  ],
});

const VALUE_FACTS: Fact[] = [
  fact('In a cost sheet, closing finished goods are valued at the cost of production.', 'In a cost sheet, closing finished goods are valued at the cost of sales.', 'The unsold goods have not yet been sold and delivered, so they bear no selling and distribution overheads.'),
  fact('Unsold goods bear no commission on sales.', 'Unsold goods bear their share of the commission on sales.', 'The commission is paid only on what has been sold.'),
  fact('The cost of production is divided by the units produced to value the closing stock.', 'The cost of production is divided by the units sold to value the closing stock.', 'The cost was incurred on every unit made, sold or not.'),
  fact('Closing stock of finished goods must not include any profit.', 'Closing stock of finished goods is valued at the selling price.', 'Profit is earned only when the goods are sold.'),
  fact('Closing units are opening units plus units produced less units sold.', 'Closing units are units sold less units produced, whatever the opening units were.', 'What was there and what was made has either been sold or is still in stock.'),
  fact('Opening finished goods may have a different cost per unit from the goods made this year.', 'Opening finished goods must always be valued at this year’s cost per unit.', 'They were made in an earlier period, at the costs of that period.'),
  fact('If more units are produced than sold, the stock of finished goods rises.', 'If more units are produced than sold, the stock of finished goods falls.', 'The units that are not sold are added to the stock.'),
  fact('Selling overheads are charged on the units sold.', 'Selling overheads are charged on the units produced, whether sold or not.', 'They are incurred for selling the goods.'),
];

export const valuationFactsTemplate = factTemplate({
  id: 'C05.true-about-valuing-stock',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'valuing finished goods in a cost sheet',
  facts: VALUE_FACTS,
  hints: ['Which costs have already been incurred on goods that are still in the godown?'],
});

const STOCK_FACTS: Fact[] = [
  fact('Closing work in progress is deducted in reaching works cost.', 'Closing work in progress is deducted in reaching prime cost.', 'It is valued at works cost here, so it is adjusted after the factory overheads.'),
  fact('Opening finished goods are added after the cost of production.', 'Opening finished goods are added before the works cost.', 'They are complete goods, valued at the cost of production.'),
  fact('If both stocks of finished goods are equal in value, the cost of goods sold equals the cost of production.', 'If both stocks of finished goods are equal in value, the cost of goods sold is nil.', 'The two adjustments cancel each other.'),
  fact('A fall in finished goods makes the cost of goods sold more than the cost of production.', 'A fall in finished goods makes the cost of goods sold less than the cost of production.', 'Some goods made earlier were sold as well.'),
  fact('An overstated closing stock of finished goods overstates the profit.', 'An overstated closing stock of finished goods understates the profit.', 'The cost of goods sold becomes too low, so the profit becomes too high.'),
  fact('Unsold finished goods are left out of the cost of goods sold.', 'The cost of goods sold includes the goods still unsold.', 'It is the cost of the goods that have left the business.'),
  fact('The closing stock of one year is the opening stock of the next.', 'The opening stock of every year is nil.', 'What is left on the last day is there on the first day of the next year.'),
  fact('Closing raw material is deducted before prime cost is reached.', 'Closing raw material is deducted after the works cost.', 'It is taken out when the material consumed is found.'),
];

export const stockStatementsTemplate = statementsTemplate({
  id: 'C05.statements-stock-adjustments',
  conceptId: 'c2',
  difficulty: 'complex',
  about: 'stocks in a cost sheet, where work in progress is valued at works cost and finished goods at cost of production',
  facts: STOCK_FACTS,
  hints: ['Opening stocks are added and closing stocks deducted, each at its own stage.', 'Judge each statement by itself first.'],
});

const PROFIT_FACTS: Fact[] = [
  fact('A profit of 25% on cost is the same as 20% on sales.', 'A profit of 25% on cost is the same as 25% on sales.', 'On a cost of ₹ 100 the profit is ₹ 25 and the price ₹ 125; ₹ 25 is 20% of ₹ 125.'),
  fact('When there is a profit, its percentage on cost is higher than its percentage on sales.', 'When there is a profit, its percentage on cost is lower than its percentage on sales.', 'The same profit is compared with a smaller figure, the cost.'),
  fact('If profit is 20% on sales, the cost is 80% of the sales.', 'If profit is 20% on sales, the cost is 120% of the sales.', 'Sales are 100, profit is 20 and the rest is cost.'),
  fact('If profit is 20% on cost, the sales are 120% of the cost.', 'If profit is 20% on cost, the sales are 125% of the cost.', 'Cost is 100 and profit is 20. A price of 125 goes with a profit of 20% on sales.'),
  fact('Profit is sales less the cost of sales.', 'Profit is sales less the cost of production, whatever was spent on selling.', 'Selling and distribution overheads must be recovered as well.'),
  fact('If the cost of sales is more than the sales, there is a loss.', 'If the cost of sales is more than the sales, there is a profit.', 'More was spent than was earned.'),
  fact('A profit of one-third on cost is the same as one-fourth on sales.', 'A profit of one-third on cost is the same as one-half on sales.', 'On a cost of 3 the profit is 1 and the price 4; 1 is one-fourth of 4.'),
  fact('A profit of ₹ 30 on a cost of ₹ 120 is 25% on cost.', 'A profit of ₹ 30 on a cost of ₹ 120 is 20% on cost.', '30 ÷ 120 is 25%. On the price of ₹ 150 it is 20%.'),
];

export const profitTfTemplate = tfTemplate({
  id: 'C05.tf-profit-on-cost-and-sales',
  conceptId: 'c5',
  difficulty: 'easy',
  facts: PROFIT_FACTS,
  hints: ['Try a cost of ₹ 100 and work out the price.'],
});

const TENDER_FACTS: Fact[] = [
  fact('An estimate for a tender is prepared before the work is done.', 'An estimate for a tender is prepared only after the work is finished.', 'The price must be quoted before the customer places the order.'),
  fact('Overheads in an estimate are usually charged at rates found from past or expected figures.', 'Overheads are left out of an estimate, because they are not yet known.', 'A price that ignored overheads would not recover the full cost.'),
  fact('Last year’s material cost should be changed for known changes in price before it is used in an estimate.', 'Last year’s material cost must be used in an estimate without any change.', 'The work will be done at the new prices.'),
  fact('An estimate must say whether the profit wanted is on cost or on price.', 'It makes no difference to the price whether a 20% profit is on cost or on price.', 'On a cost of ₹ 100, 20% on cost gives ₹ 120 and 20% on price gives ₹ 125.'),
  fact('A price quoted too low may win the order but leave a loss.', 'A price that wins the order always leaves a profit.', 'The cost has to be met whatever price was quoted.'),
  fact('Selling and distribution overheads are recovered in the price quoted.', 'Selling and distribution overheads are left out of the price quoted.', 'The price must cover the full cost and a profit.'),
  fact('An estimated cost sheet follows the same order as a cost sheet of past costs.', 'An estimated cost sheet starts with the profit and leaves out prime cost.', 'Only the figures are expected ones; the steps are the same.'),
  fact('After the work is done, the actual cost can be compared with the estimate.', 'After the work is done, the estimate must be altered to agree with the actual cost.', 'The comparison shows where the estimate went wrong and helps with the next one.'),
];

export const tenderFactsTemplate = factTemplate({
  id: 'C05.true-about-estimates',
  conceptId: 'c7',
  difficulty: 'medium',
  about: 'estimates and tenders',
  facts: TENDER_FACTS,
  hints: ['A quotation is a cost sheet made in advance, with a profit added.'],
});

export const wordTemplates: Template[] = [stockMoveTemplate, valuationFactsTemplate, stockStatementsTemplate, profitTfTemplate, tenderFactsTemplate] as Template[];
