/**
 * C15 word templates: what separate cost books hold (c1), ledgers and control accounts (c2), the
 * general ledger adjustment account (c3), entries for material (c4), wages and overheads (c5), finished
 * goods to profit (c6), and closing balances with the trial balance (c7). Every bank is our own.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

const SEPARATE = 'The firm keeps cost books that are separate from its financial books (non-integrated system).';

// ---------------------------------------------------------------- c1: what separate cost books hold

const whichBooks = classifyTemplate({
  id: 'C15.which-set-of-books',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    fin: { label: 'Only in the financial books', means: 'Only the financial books hold finance, investments, taxes on income and dealings with owners.' },
    cost: { label: 'Only in the cost books', means: 'Only the cost books hold movements inside the factory and costs that are assumed.' },
    both: { label: 'In both sets of books', means: 'Both sets of books hold purchases, wages, expenses of running the business, and sales.' },
    none: { label: 'In neither set of books', means: 'Something that changes no cost, asset or debt is entered nowhere.' },
  },
  ask: 'Where is it recorded?',
  conventions: [SEPARATE],
  hints: ['Is money or value moving? Does it have to do with making and selling the product?'],
  items: [
    item('Dividend paid to the shareholders.', 'fin', 'both', 'Sharing out profit is no part of the cost of any product.'),
    item('Profit on the sale of an old building.', 'fin', 'both', 'It has nothing to do with making or selling the products.'),
    item('Interest on debentures.', 'fin', 'both', 'It is a cost of finance, not of production.'),
    item('Income tax for the year.', 'fin', 'both', 'It is charged on profit and is no part of cost.'),
    item('Issue of steel from the store to Job 12.', 'cost', 'both', 'Nothing enters or leaves the business; only the cost books follow the move.'),
    item('Overheads charged to jobs at a rate per machine hour.', 'cost', 'both', 'The financial books show the overheads incurred, not those absorbed.'),
    item('Rent assumed for a factory that the firm owns.', 'cost', 'none', 'No rent is paid, so the financial books show nothing; the cost books may include it for comparison.'),
    item('Transfer of finished work to the finished goods store at cost.', 'cost', 'none', 'It is a move inside the factory.'),
    item('Material bought on credit for the store.', 'both', 'fin', 'The financial books show the supplier; the cost books show the stores.'),
    item('Wages paid to the workers for the month.', 'both', 'cost', 'Wages are paid in cash and are also part of cost.'),
    item('Sale of goods to a dealer.', 'both', 'fin', 'Both need it to find their profit.'),
    item('Depreciation of the factory machines.', 'both', 'fin', 'It is an expense in one set of books and a production overhead in the other.'),
    item('An offer to supply cloth, received from a mill but not accepted.', 'none', 'both', 'Nothing has been bought yet.'),
    item('The transfer of a fitter to another shift at the same pay.', 'none', 'cost', 'No cost has changed.'),
  ],
});

const BOOK_FACTS: Fact[] = [
  fact('Separate cost books follow the double entry system.', 'Separate cost books are kept by single entry.', 'Every debit in the cost ledger has a credit in it.'),
  fact('Cost books hold no accounts of customers or suppliers.', 'Cost books hold the account of each customer and supplier.', 'Dealings with outsiders are left to the financial books.'),
  fact('Stocks are the only assets that cost books show.', 'Cost books show land, machines and stocks as assets.', 'Material, work in progress and finished goods matter for cost; other assets do not.'),
  fact('With separate books, the two profits usually have to be reconciled.', 'With separate books, the two profits always agree by themselves.', 'Each set of books holds some items that the other leaves out.'),
  fact('Cost books may include rent assumed for a building that is owned.', 'Cost books may include only what was paid in cash.', 'It lets an owned factory be compared with a rented one.'),
  fact('Cost and financial books are written from the same vouchers.', 'Cost and financial books are written from different vouchers.', 'An invoice serves both; each set of books groups it in its own way.'),
  fact('Some companies have to keep cost records by law.', 'No company has to keep cost records by law.', 'The Companies Act, 2013 lets the government name classes of companies that must.'),
  fact('Cost books group expenses by function, department and product.', 'Cost books group expenses by the date on which they are paid.', 'That is how the cost of a product can be found.'),
];

const trueBooks = factTemplate({
  id: 'C15.true-separate-cost-books', conceptId: 'c1', difficulty: 'easy', about: 'separate cost books', facts: BOOK_FACTS,
  hints: ['Cost books look inward, at making and selling. What do they need for that?'],
});

// ---------------------------------------------------------------- c2: ledgers

const whichLedger = classifyTemplate({
  id: 'C15.which-ledger',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    cost: { label: 'Cost ledger', means: 'The cost ledger is the main ledger, with the control accounts and all other accounts in total.' },
    stores: { label: 'Stores ledger', means: 'The stores ledger has one account for each kind of material.' },
    wip: { label: 'Work-in-progress ledger', means: 'The work-in-progress ledger has one account for each job in hand.' },
    finished: { label: 'Finished goods ledger', means: 'The finished goods ledger has one account for each finished product.' },
  },
  ask: 'In which ledger of the cost department is it found?',
  conventions: [SEPARATE],
  hints: ['Is it a total, a kind of material, a job, or a finished product?'],
  items: [
    item('The account of 12 mm steel rods, with quantity and value.', 'stores', 'finished', 'It is one kind of material.'),
    item('The account of copper wire.', 'stores', 'wip', 'Copper wire is a material in the store.'),
    item('The balance of grease and cotton waste in hand.', 'stores', 'cost', 'Each indirect material has its account there too.'),
    item('The account of Job 305, which is half done.', 'wip', 'finished', 'Each job in hand has its own account.'),
    item('Material, wages and overheads charged so far to a boiler under construction.', 'wip', 'cost', 'The cost of one unfinished job is built up there.'),
    item('The cost to date of a batch of shirts still being sewn.', 'wip', 'finished', 'The batch is not complete yet.'),
    item('The number and cost of ready table fans in the godown.', 'finished', 'stores', 'They are complete and wait to be sold.'),
    item('The account of a finished model of pump, with receipts and issues.', 'finished', 'wip', 'Each finished product has its own account.'),
    item('The Wages Control Account.', 'cost', 'wip', 'Control accounts stand in the main ledger.'),
    item('The General Ledger Adjustment Account.', 'cost', 'stores', 'It makes the main ledger complete in itself.'),
    item('The Costing Profit and Loss Account.', 'cost', 'finished', 'It gathers the results in total.'),
    item('The total of all stores in one account.', 'cost', 'stores', 'That is the Stores Ledger Control Account, a total account in the main ledger.'),
  ],
});

const controls = matchTemplate({
  id: 'C15.match-account-and-balance',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each account of the cost ledger with what its closing balance shows.',
  heads: ['Account', 'Closing balance'],
  hints: ['Which subsidiary ledger stands behind the account?'],
  pairs: [
    ['Stores Ledger Control', 'Material in the store at cost'],
    ['Work-in-Progress Control', 'Cost of jobs still in hand'],
    ['Finished Goods Control', 'Cost of completed goods not yet sold'],
    ['General Ledger Adjustment', 'Total of all the other balances'],
    ['Overheads Suspense', 'Overheads carried to later months'],
    ['Wages Control', 'No balance once wages are analysed'],
  ],
});

// ---------------------------------------------------------------- c3: general ledger adjustment

const GLA_FACTS: Fact[] = [
  fact('The General Ledger Adjustment Account stands in for all accounts outside the cost books.', 'The General Ledger Adjustment Account stands in for all jobs in hand.', 'Cash, suppliers, customers and owners have no accounts in the cost ledger, so one account takes their place.'),
  fact('The General Ledger Adjustment Account is also called the Cost Ledger Control Account.', 'The General Ledger Adjustment Account is also called the Costing Profit and Loss Account.', 'Both names are used for the account that completes the double entry.'),
  fact('Purchases of material are credited to the General Ledger Adjustment Account.', 'Purchases of material are debited to the General Ledger Adjustment Account.', 'The value comes into the cost books from outside.'),
  fact('Sales are debited to the General Ledger Adjustment Account.', 'Sales are credited to the General Ledger Adjustment Account.', 'The value of sales leaves the cost books for the outside world.'),
  fact('A costing profit is credited to the General Ledger Adjustment Account.', 'A costing profit is debited to the General Ledger Adjustment Account.', 'The Costing Profit and Loss Account is debited to close it, so this account is credited.'),
  fact('A return of material to a supplier is debited to the General Ledger Adjustment Account.', 'A return of material to a supplier is debited to the Stores Ledger Control Account.', 'The value goes back outside, and the store is credited.'),
  fact('The balance of General Ledger Adjustment equals the net total of all the other balances.', 'The balance of General Ledger Adjustment equals the cash in hand of the business.', 'That is what makes the cost ledger balance by itself.'),
  fact('An issue of material to a job does not touch the General Ledger Adjustment Account.', 'An issue of material to a job is credited to the General Ledger Adjustment Account.', 'The value only moves from one account inside the cost ledger to another.'),
];

const trueAdjustment = factTemplate({
  id: 'C15.true-general-ledger-adjustment', conceptId: 'c3', difficulty: 'medium', about: 'the General Ledger Adjustment Account', facts: GLA_FACTS,
  hints: ['Think of it as “the world outside the cost books”. Does value come in from it or go out to it?'],
});

// ---------------------------------------------------------------- c4 and c5: entries

const debited = classifyTemplate({
  id: 'C15.account-debited-for-material',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    stores: { label: 'Stores Ledger Control', means: 'The Stores Ledger Control Account is debited when material comes into the store.' },
    wip: { label: 'Work-in-Progress Control', means: 'The Work-in-Progress Control Account is debited with costs that go straight to jobs.' },
    overhead: { label: 'Production Overhead Control', means: 'The Production Overhead Control Account is debited with indirect costs of the factory.' },
    outside: { label: 'General Ledger Adjustment', means: 'The General Ledger Adjustment Account is debited when value leaves the cost books.' },
  },
  ask: 'Which account is debited in the cost books?',
  conventions: [SEPARATE],
  hints: ['Where does the material go?'],
  items: [
    item('Material is bought and taken into the store.', 'stores', 'outside', 'The store receives it.'),
    item('Unused material comes back to the store from a job.', 'stores', 'wip', 'The store receives it, and the job is credited.'),
    item('A purchase of paint on credit arrives at the store.', 'stores', 'outside', 'The store receives it; the supplier appears only in the financial books.'),
    item('Cloth is issued from the store for a customer’s order.', 'wip', 'stores', 'Direct material goes to the job.'),
    item('A special casting is bought and sent straight to Job 41, without passing through the store.', 'wip', 'stores', 'The job receives it at once.'),
    item('Wood is issued for a batch of chairs.', 'wip', 'overhead', 'It can be traced to the batch, so it is direct material.'),
    item('Lubricants are issued to the machine shop for general use.', 'overhead', 'wip', 'They serve all jobs, so they are an overhead.'),
    item('Cleaning material is issued to the factory.', 'overhead', 'stores', 'It is indirect material.'),
    item('A small normal shortage is found when the stores are counted.', 'overhead', 'outside', 'A normal loss of stores is borne by all the production.'),
    item('Faulty material goes back to the supplier.', 'outside', 'stores', 'It leaves the cost books, and the store is credited.'),
    item('A lot of wrong bolts is returned to the dealer who sold them.', 'outside', 'stores', 'Value goes to the outside world.'),
  ],
});

const credited = classifyTemplate({
  id: 'C15.account-credited-for-wages-and-overheads',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    outside: { label: 'General Ledger Adjustment', means: 'The General Ledger Adjustment Account is credited when value comes in from outside.' },
    wages: { label: 'Wages Control', means: 'The Wages Control Account is credited when wages are analysed over jobs and overheads.' },
    overhead: { label: 'Production Overhead Control', means: 'The Production Overhead Control Account is credited with overheads charged to jobs.' },
    stores: { label: 'Stores Ledger Control', means: 'The Stores Ledger Control Account is credited when material leaves the store.' },
  },
  ask: 'Which account is credited in the cost books?',
  conventions: [SEPARATE, 'All wages pass through the Wages Control Account.'],
  hints: ['Where does the value come from: outside, the wages, the overheads or the store?'],
  items: [
    item('Wages of the month are paid to the workers.', 'outside', 'wages', 'Cash is not in the cost books, so the outside account is credited.'),
    item('The electricity bill of the factory is booked.', 'outside', 'overhead', 'The bill comes from outside; the overhead account is debited.'),
    item('Depreciation of factory machines is booked.', 'outside', 'overhead', 'The machines are not in the cost books.'),
    item('Employer’s share of provident fund is booked with the wages.', 'outside', 'wages', 'The amount is owed outside the cost books.'),
    item('Direct wages are charged to the jobs.', 'wages', 'outside', 'They move from the wages account to work in progress.'),
    item('Wages of the factory cleaners are charged to overheads.', 'wages', 'overhead', 'They move from the wages account to the overhead account.'),
    item('Normal idle time wages are charged to overheads.', 'wages', 'overhead', 'They are taken out of the wages account.'),
    item('Overheads are charged to jobs at the predetermined rate.', 'overhead', 'outside', 'Work in progress takes them over from the overhead account.'),
    item('Under-absorbed overheads are transferred to the Costing Profit and Loss Account.', 'overhead', 'wages', 'The debit balance of the overhead account is closed by a credit.'),
    item('Fuel is drawn from the store for the boiler.', 'stores', 'outside', 'The store gives it out, and the overhead account is debited.'),
    item('Spare parts are issued for routine repairs.', 'stores', 'overhead', 'The store gives them out, and the overhead account is debited.'),
  ],
});

// ---------------------------------------------------------------- c6: finished goods to profit

const entries = matchTemplate({
  id: 'C15.match-event-and-entry',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each event with its entry in the separate cost books. WIP stands for Work-in-Progress Control.',
  heads: ['Event', 'Entry'],
  hints: ['First find the account that receives the value.'],
  pairs: [
    ['A job is completed', 'Finished Goods Control Dr. To WIP'],
    ['Finished goods are sold: their cost', 'Cost of Sales Dr. To Finished Goods Control'],
    ['Finished goods are sold: their selling value', 'General Ledger Adjustment Dr. To Costing Profit and Loss'],
    ['Cost of sales is closed at the month end', 'Costing Profit and Loss Dr. To Cost of Sales'],
    ['The costing profit is transferred', 'Costing Profit and Loss Dr. To General Ledger Adjustment'],
    ['Selling overheads are absorbed', 'Cost of Sales Dr. To Selling Overhead Control'],
    ['Units are lost through an accident in the shop', 'Costing Profit and Loss Dr. To WIP'],
    ['Office overheads are charged to finished goods', 'Finished Goods Control Dr. To Administrative Overhead Control'],
    ['Production overheads are absorbed', 'WIP Dr. To Production Overhead Control'],
  ],
});

const FLOW_FACTS: Fact[] = [
  fact('The cost of completed jobs is credited to the Work-in-Progress Control Account.', 'The cost of completed jobs is debited to the Work-in-Progress Control Account.', 'The jobs leave the shop for the finished goods store.'),
  fact('Sales are credited to the Costing Profit and Loss Account at selling value.', 'Sales are credited to the Finished Goods Control Account at selling value.', 'Finished goods leave the store at cost; the selling value belongs to the profit account.'),
  fact('The Cost of Sales Account is closed to the Costing Profit and Loss Account.', 'The Cost of Sales Account is closed to the Finished Goods Control Account.', 'Cost of sales is set against sales to find the profit.'),
  fact('An abnormal loss of material goes to the Costing Profit and Loss Account.', 'An abnormal loss of material goes to the Work-in-Progress Control Account.', 'Jobs should not bear the cost of an accident.'),
  fact('Wages Control has no balance after all the wages are analysed.', 'Wages Control always carries a debit balance to the next month.', 'Direct wages go to jobs and indirect wages to overheads.'),
  fact('A debit balance left in the overhead account means under-absorption.', 'A debit balance left in the overhead account means over-absorption.', 'More was incurred, on the debit side, than was absorbed, on the credit side.'),
  fact('A transfer of material from one job to another changes no control account.', 'A transfer of material from one job to another is credited to Stores Ledger Control.', 'Both jobs are inside work in progress; only their own accounts change.'),
  fact('Goods returned by a customer are debited to the Costing Profit and Loss Account at selling value.', 'Goods returned by a customer are credited to the Costing Profit and Loss Account at selling value.', 'The return takes back a part of the sales, so General Ledger Adjustment is credited.'),
  fact('Direct expenses of a job are debited to the Work-in-Progress Control Account.', 'Direct expenses of a job are debited to the Production Overhead Control Account.', 'They belong to one job, as direct material and wages do.'),
];

const trueFlow = factTemplate({
  id: 'C15.true-flow-of-cost', conceptId: 'c5', difficulty: 'medium', about: 'the flow of cost through the cost ledger', facts: FLOW_FACTS,
  hints: ['Follow the goods: store, shop, finished store, customer.'],
});

// ---------------------------------------------------------------- c7 and mixed statements

const CLOSE_FACTS: Fact[] = [
  fact('The trial balance of the cost ledger balances without the financial books.', 'The trial balance of the cost ledger balances only when joined with the financial books.', 'The General Ledger Adjustment Account completes it.'),
  fact('Stores, work in progress and finished goods have debit balances.', 'Stores, work in progress and finished goods have credit balances.', 'They are assets.'),
  fact('The General Ledger Adjustment Account normally has a credit balance.', 'The General Ledger Adjustment Account normally has a debit balance.', 'It stands against the stocks, which are debit balances.'),
  fact('The balance of Stores Ledger Control equals the total of the stores ledger.', 'The balance of Stores Ledger Control equals the largest account of the stores ledger.', 'The control account holds in total what the ledger holds item by item.'),
  fact('Overheads carried forward appear in the trial balance of the cost ledger.', 'Overheads carried forward disappear from the trial balance of the cost ledger.', 'They remain as a balance until later months absorb them.'),
  fact('A trial balance that agrees can still hide a wrong account.', 'A trial balance that agrees proves that every entry is right.', 'A debit to jobs in place of overheads leaves both totals equal.'),
];

const threeClosing = statementsTemplate({
  id: 'C15.three-statements-closing', conceptId: 'c7', difficulty: 'complex', about: 'control accounts and the trial balance of the cost ledger', facts: [...CLOSE_FACTS, ...GLA_FACTS],
  hints: ['Take each alone. Which side of the account does the value go to?'],
});

const threeFlow = statementsTemplate({
  id: 'C15.three-statements-entries', conceptId: 'c6', difficulty: 'complex', about: 'entries in separate cost books', facts: [...FLOW_FACTS, ...BOOK_FACTS],
  hints: ['Follow the value from one account to the next.'],
});

const tfClosing = tfTemplate({
  id: 'C15.tf-closing-the-books', conceptId: 'c7', difficulty: 'easy', facts: [...CLOSE_FACTS, ...BOOK_FACTS.slice(0, 5)],
  hints: ['Think of the cost ledger as complete in itself.'],
});

export const wordTemplates: Template[] = [
  ...[whichBooks, trueBooks, whichLedger, controls, trueAdjustment, debited, credited, entries, trueFlow, threeClosing, threeFlow].map((t) => twoMarks(t)),
  tfClosing,
];
