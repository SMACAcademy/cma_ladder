/**
 * C04 word templates: the headings and totals of a cost sheet (c1, c3, c5, c6), raw material
 * consumed (c2), overhead bases (c4) and the items left out (c7).
 */
import type { Template } from '../api';
import {
  classifyTemplate,
  fact,
  factTemplate,
  item,
  matchTemplate,
  pickTemplate,
  statementsTemplate,
  tfTemplate,
  type Category,
  type Fact,
} from './costing.shared';

type Stage = 'prime' | 'works' | 'admin' | 'sd' | 'out';

const STAGES: Record<Stage, Category> = {
  prime: { label: 'In prime cost', means: 'Prime cost holds direct material, direct wages and direct expenses.' },
  works: { label: 'In factory overheads', means: 'Factory overheads are the indirect costs of the factory.' },
  admin: { label: 'In administration overheads', means: 'Administration overheads are the indirect costs of managing the business.' },
  sd: { label: 'In selling and distribution overheads', means: 'Selling and distribution overheads are the costs of winning orders and delivering goods.' },
  out: { label: 'Nowhere: it is left out', means: 'Financial items and shares of profit are left out of a cost sheet.' },
};

export const stageTemplate = classifyTemplate({
  id: 'C04.where-in-the-cost-sheet',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: STAGES,
  ask: 'Where does this item enter the cost sheet of a factory?',
  hints: ['Is it direct, for the factory, for the office, for selling, or not a cost at all?'],
  items: [
    item('Leather used by a maker of school bags.', 'prime', 'works', 'It is direct material.'),
    item('Wages of the workers who stitch the bags.', 'prime', 'works', 'The work is done on the product, so it is direct.'),
    item('Hire of a special mould for one order.', 'prime', 'works', 'It is a direct expense of that order.'),
    item('Freight paid to bring leather to the factory.', 'prime', 'sd', 'Freight inward is part of the cost of the material.'),
    item('Salary of the works manager.', 'works', 'admin', 'It is an indirect cost of the factory.'),
    item('Depreciation of the stitching machines.', 'works', 'out', 'It is a cost of using the factory’s machines, although no cash is paid.'),
    item('Oil for the machines.', 'works', 'prime', 'It is indirect material used in the factory.'),
    item('Rent of the head office that plans and controls production.', 'admin', 'works', 'It is a cost of managing, not of the factory itself.'),
    item('Salary of the office staff who keep production records.', 'admin', 'works', 'It is a cost of managing production.'),
    item('Commission paid to agents on sales.', 'sd', 'admin', 'It is paid for winning orders.'),
    item('Running expenses of the delivery vans.', 'sd', 'works', 'They carry finished goods to customers.'),
    item('Dividend paid to shareholders.', 'out', 'admin', 'A dividend is a share of profit, not a cost.'),
    item('Income tax for the year.', 'out', 'admin', 'Tax is charged on profit; it is not a cost of making or selling.'),
    item('Interest on a bank loan.', 'out', 'admin', 'It is a financial item and is kept out of the cost sheet.'),
    item('Loss on the sale of an old machine.', 'out', 'works', 'It is a financial item and is kept out of the cost sheet.'),
  ],
});

type Total = 'prime' | 'works' | 'production' | 'sales' | 'conversion';

const TOTALS: Record<Total, Category> = {
  prime: { label: 'Prime cost', means: 'Prime cost is the total of direct material, direct wages and direct expenses.' },
  works: { label: 'Works cost', means: 'Works cost is prime cost and factory overheads, adjusted for work in progress.' },
  production: { label: 'Cost of production', means: 'Cost of production is works cost and administration overheads related to production.' },
  sales: { label: 'Cost of sales', means: 'Cost of sales is the cost of goods sold and selling and distribution overheads.' },
  conversion: { label: 'Conversion cost', means: 'Conversion cost is direct wages, direct expenses and factory overheads, without the material.' },
};

export const totalNameTemplate = classifyTemplate({
  id: 'C04.name-the-total',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: TOTALS,
  ask: 'Which total of the cost sheet is this? (There are no stocks of work in progress or finished goods.)',
  hints: ['Work up the cost sheet: direct costs, then factory, then administration, then selling and distribution.'],
  items: [
    item('The sum of the direct costs alone.', 'prime', 'works', 'Direct material, direct wages and direct expenses make up prime cost.'),
    item('Direct material + direct wages + direct expenses.', 'prime', 'conversion', 'These are the three direct costs.'),
    item('The first total in the cost sheet, before any overhead is added.', 'prime', 'works', 'Overheads are added only after prime cost.'),
    item('Prime cost + factory overheads.', 'works', 'production', 'This is the cost of making the goods inside the factory.'),
    item('All direct costs and all indirect costs of the factory, but no office or selling costs.', 'works', 'production', 'Office costs are added only at the next stage.'),
    item('Works cost + administration overheads related to production.', 'production', 'sales', 'The management of production is added to the cost of the factory.'),
    item('The total just before selling and distribution overheads are added.', 'production', 'works', 'Without stocks of finished goods, selling and distribution come straight after cost of production.'),
    item('Cost of production + selling and distribution overheads.', 'sales', 'production', 'This is the full cost of the goods sold and delivered.'),
    item('The total to which profit is added to reach the sales figure.', 'sales', 'production', 'Sales less cost of sales is profit.'),
    item('Direct wages + direct expenses + factory overheads.', 'conversion', 'prime', 'This is the cost of turning material into a product.'),
    item('Works cost less direct material.', 'conversion', 'prime', 'What is left is the cost of converting the material.'),
  ],
});

export const matchTotalTemplate = matchTemplate({
  id: 'C04.match-total-and-step',
  conceptId: 'c6',
  difficulty: 'complex',
  version: 2,
  intro: 'Match each figure of a cost sheet with the step that gives it.',
  heads: ['Figure', 'How it is found'],
  hints: ['Write the cost sheet in order first: material consumed, prime cost, works cost, cost of production, cost of goods sold, cost of sales.'],
  pairs: [
    ['Material consumed', 'Opening stock + purchases − closing stock'],
    ['Prime cost', 'Material consumed + direct wages + direct expenses'],
    ['Factory overheads', 'Indirect costs of the factory added together'],
    ['Works cost', 'Prime cost + factory overheads, adjusted for work in progress'],
    ['Cost of production', 'Works cost + administration overheads related to production'],
    ['Cost of goods sold', 'Cost of production adjusted for finished goods'],
    ['Cost of sales', 'Cost of goods sold + selling and distribution overheads'],
    ['Profit', 'Sales − cost of sales'],
    ['Conversion cost', 'Direct wages + direct expenses + factory overheads'],
  ],
});

const ORDER_FACTS: Fact[] = [
  fact('Factory overheads are added to prime cost to reach works cost.', 'Factory overheads are added to works cost to reach cost of production.', 'Works cost already includes them; administration overheads are added next.'),
  fact('Selling and distribution overheads are added after the cost of goods sold.', 'Selling and distribution overheads are added before works cost.', 'They arise only once the goods are ready to be sold.'),
  fact('Carriage on material brought in is a part of material cost.', 'Carriage on material brought in is a selling and distribution overhead.', 'It is paid to bring the material to the factory. Carriage outward is the distribution cost.'),
  fact('Royalty paid for each unit made is a direct expense.', 'Royalty paid for each unit made is an administration overhead.', 'It can be traced to the units made.'),
  fact('Administration overheads related to production come between works cost and cost of production.', 'Administration overheads related to production come between prime cost and works cost.', 'Only factory overheads come between prime cost and works cost.'),
  fact('Depreciation of factory machines is a factory overhead.', 'Depreciation of factory machines is left out, because no cash is paid.', 'The machines are used up in making the goods, so it is a cost.'),
  fact('Works cost is also called factory cost.', 'Works cost is also called cost of sales.', 'Cost of sales is the last total of cost, after selling and distribution overheads.'),
  fact('Cost of sales is the total cost of the goods sold, including selling and distribution overheads.', 'Cost of sales is the same as prime cost.', 'Prime cost holds the direct costs only.'),
  fact('Wages of a factory watchman are a factory overhead.', 'Wages of a factory watchman are a part of prime cost.', 'The watchman does not work on the product, so the wages are indirect.'),
];

export const orderFactsTemplate = factTemplate({
  id: 'C04.true-about-the-order',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'the cost sheet',
  facts: ORDER_FACTS,
  hints: ['Prime cost, works cost, cost of production, cost of goods sold, cost of sales.'],
});

export const orderStatementsTemplate = statementsTemplate({
  id: 'C04.statements-the-order',
  conceptId: 'c3',
  difficulty: 'complex',
  about: 'the cost sheet',
  facts: ORDER_FACTS,
  hints: ['Write down the totals of a cost sheet in order.', 'Judge each statement by itself first.'],
});

const MATERIAL_FACTS: Fact[] = [
  fact('Closing stock of raw material is deducted to find the material consumed.', 'Closing stock of raw material is added to find the material consumed.', 'What is still in the store has not been used.'),
  fact('Opening stock of raw material is added to purchases.', 'Opening stock of raw material is deducted from purchases.', 'Material held at the start was also available for use.'),
  fact('Freight inward is added to the cost of purchases.', 'Freight inward is added to selling and distribution overheads.', 'It is paid to bring the material in.'),
  fact('Material returned to suppliers is deducted from purchases.', 'Material returned to suppliers is added to purchases.', 'It was sent back and never used.'),
  fact('If opening and closing stocks are equal, material consumed equals net purchases.', 'If opening and closing stocks are equal, no material has been consumed.', 'Everything bought in the period, or its equal, has been used.'),
  fact('Material consumed can be more than the purchases of the period.', 'Material consumed can never be more than the purchases of the period.', 'It is more when stock has been run down.'),
  fact('The cost sheet starts with the material consumed, not with the material bought.', 'The cost sheet starts with the material bought, whether or not it has been used.', 'Material still in the store is not a cost of this period’s output.'),
  fact('Unused material returned from the factory to the store lowers the material consumed.', 'Unused material returned from the factory to the store raises the material consumed.', 'It was not used after all.'),
];

export const materialTfTemplate = tfTemplate({
  id: 'C04.tf-material-consumed',
  conceptId: 'c2',
  difficulty: 'easy',
  version: 2,
  facts: MATERIAL_FACTS,
  hints: ['Material used = what was there + what came in − what is left.'],
});

const RATE_FACTS: Fact[] = [
  fact('Factory overheads may be charged as a percentage of direct wages.', 'Factory overheads must always be shared equally among the jobs.', 'A rate links the charge to the work done on each job.'),
  fact('A machine hour rate suits work that is done mostly by machines.', 'A machine hour rate suits work that is done entirely by hand.', 'Overheads such as power and depreciation then arise from machine time.'),
  fact('A labour hour rate suits work that is done mostly by hand.', 'A labour hour rate suits a plant that runs without workers.', 'The charge should follow what causes the cost.'),
  fact('An overhead rate is the overhead divided by its base.', 'An overhead rate is the base divided by the overhead.', 'It tells how much overhead goes with each unit of the base.'),
  fact('Administration overheads are often charged as a percentage of works cost.', 'Administration overheads are always charged as a percentage of the profit.', 'A cost cannot be based on the profit that is left after it.'),
  fact('An overhead rate lets a job be costed before the year’s actual overheads are known.', 'A job can be costed only after the year’s actual overheads are known.', 'A rate worked out from past or expected figures is used in the meantime.'),
  fact('With overheads at 80% of direct wages, a job with more direct wages bears more overhead.', 'With overheads at 80% of direct wages, every job bears the same overhead.', 'The charge rises and falls with the base.'),
  fact('With overheads at 50% of direct wages, a job with ₹ 4,000 of wages bears ₹ 2,000 of overhead.', 'With overheads at 50% of direct wages, a job with ₹ 4,000 of wages bears ₹ 8,000 of overhead.', '50% of ₹ 4,000 is ₹ 2,000; ₹ 8,000 comes from dividing by 50%.'),
];

export const rateFactsTemplate = factTemplate({
  id: 'C04.true-about-overhead-rates',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'charging overheads by a rate',
  facts: RATE_FACTS,
  hints: ['A good base rises and falls with the overhead that it is meant to charge.'],
});

export const leftOutTemplate = pickTemplate<'in' | 'out'>({
  id: 'C04.item-left-out',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    in: { label: 'Included in the cost sheet', means: 'It is a cost of making, managing or selling.' },
    out: { label: 'Left out of the cost sheet', means: 'It is a financial item or a share of profit.' },
  },
  asks: {
    out: 'Three of these items enter a cost sheet. Which one is left out?',
    in: 'Three of these items are left out of a cost sheet. Which one is included?',
  },
  hints: ['Is it paid for making, managing or selling, or does it come from finance and profit?'],
  items: [
    item('Income tax', 'out', 'in', 'It is charged on profit.'),
    item('Dividend paid', 'out', 'in', 'It is a share of profit given to the owners.'),
    item('Interest on a loan', 'out', 'in', 'It is a financial item.'),
    item('Loss on sale of an old machine', 'out', 'in', 'It is a financial item, not a cost of this year’s output.'),
    item('Transfer to the general reserve', 'out', 'in', 'It only sets aside a part of the profit.'),
    item('Loss on sale of investments', 'out', 'in', 'It is a financial item.'),
    item('Depreciation of factory machines', 'in', 'out', 'It is a factory overhead, although no cash is paid.'),
    item('Royalty on each unit made', 'in', 'out', 'It is a direct expense.'),
    item('Rent of the showroom', 'in', 'out', 'It is a selling overhead.'),
    item('Salary of the works manager', 'in', 'out', 'It is a factory overhead.'),
    item('Insurance of the factory', 'in', 'out', 'It is a factory overhead.'),
    item('Freight on raw material', 'in', 'out', 'It is a part of material cost.'),
  ],
});

const OUT_FACTS: Fact[] = [
  fact('Dividend paid is left out of the cost sheet, because it is a share of profit.', 'Dividend paid is an administration overhead.', 'It is given out of the profit that remains after all costs.'),
  fact('Income tax is left out of the cost sheet, because it depends on profit.', 'Income tax is a part of the cost of production.', 'It is worked out only after the profit is known.'),
  fact('Interest on borrowed money is shown apart from the cost of production.', 'Interest on borrowed money is a factory overhead.', 'It depends on how the business is financed, not on how the goods are made.'),
  fact('A loss on the sale of a machine is left out of the cost sheet.', 'A loss on the sale of a machine is added to works cost.', 'It is a financial item and would distort the cost of this period’s output.'),
  fact('Depreciation of factory machines is included in the cost sheet.', 'Depreciation of factory machines is left out of the cost sheet.', 'It is the cost of using the machines, even though no cash is paid.'),
  fact('Rent received from a tenant is not deducted from prime cost.', 'Rent received from a tenant is deducted from prime cost.', 'It is other income and has nothing to do with making the goods.'),
  fact('A loss of material in a fire is not a part of the cost of production.', 'A loss of material in a fire is a part of direct material.', 'It is abnormal, so it would mislead if it were charged to the product.'),
  fact('Leaving financial items out makes the costs of two years easier to compare.', 'Leaving financial items out makes the costs of two years harder to compare.', 'The way the business is financed may change even when its work does not.'),
];

export const outStatementsTemplate = statementsTemplate({
  id: 'C04.statements-items-left-out',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'items included in and left out of a cost sheet',
  facts: OUT_FACTS,
  hints: ['A cost sheet holds the cost of making, managing and selling.', 'Judge each statement by itself first.'],
});

export const wordTemplates: Template[] = [
  stageTemplate,
  totalNameTemplate,
  matchTotalTemplate,
  orderFactsTemplate,
  orderStatementsTemplate,
  materialTfTemplate,
  rateFactsTemplate,
  leftOutTemplate,
  outStatementsTemplate,
] as Template[];
