/**
 * C16 word templates: why the two profits differ (c1), items of one set of books only (c2, c3),
 * overheads (c4), stock and depreciation (c5), the direction of an adjustment (c6), and the
 * memorandum account and losses (c7). Every bank is our own.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact, type Item } from './costing.shared';

const SEPARATE = 'Cost books and financial books are kept apart.';

// ---------------------------------------------------------------- c1: where an item is found

const where = classifyTemplate({
  id: 'C16.where-the-item-is-found',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    expense: { label: 'An expense in the financial books only', means: 'The financial books alone hold finance costs, losses on assets and investments, and income tax.' },
    income: { label: 'An income in the financial books only', means: 'The financial books alone hold income that does not come from making and selling the goods.' },
    notional: { label: 'A charge in the cost books only', means: 'The cost books alone may hold costs that are assumed and not paid.' },
    both: { label: 'An item in both sets of books', means: 'Costs of making and selling the goods, and sales, are in both sets of books.' },
  },
  ask: 'For a maker of furniture, what is this?',
  conventions: [SEPARATE],
  hints: ['Does it come from making and selling furniture? Was it really paid or received?'],
  items: [
    item('Interest paid on a bank loan.', 'expense', 'both', 'It is a cost of finance.'),
    item('Loss on the sale of an old van.', 'expense', 'both', 'Selling an asset is not part of making furniture.'),
    item('Fine paid to a local authority.', 'expense', 'both', 'Fines are not a cost of the goods.'),
    item('Income tax for the year.', 'expense', 'both', 'It depends on profit and is not a cost.'),
    item('Costs of issuing debentures, written off.', 'expense', 'both', 'They are a cost of raising money.'),
    item('Dividend received on shares held.', 'income', 'expense', 'It is earned by an investment, not by the factory.'),
    item('Profit on the sale of land.', 'income', 'both', 'Land is not what the firm makes and sells.'),
    item('Interest received on a bank deposit.', 'income', 'both', 'It is a purely financial income.'),
    item('Rent received for a part of the building that is let.', 'income', 'both', 'It does not come from making furniture.'),
    item('Rent assumed for the firm’s own workshop.', 'notional', 'expense', 'Nobody is paid, so it is not in the financial books.'),
    item('Interest assumed on the owners’ capital in the stocks.', 'notional', 'expense', 'Nothing is paid; the cost books include it for comparison.'),
    item('Wood used for the furniture.', 'both', 'notional', 'It is a cost of the goods in both.'),
    item('Wages of the carpenters.', 'both', 'notional', 'It is a cost of the goods in both.'),
    item('Salary of the sales staff.', 'both', 'expense', 'It is a selling cost, and both sets of books hold it.'),
  ],
});

const WHY_FACTS: Fact[] = [
  fact('A reconciliation shows whether the figures of the two sets of books can be trusted.', 'A reconciliation changes both sets of books until they agree.', 'It explains the gap; neither set of books is altered by it.'),
  fact('A firm with one integrated set of books needs no reconciliation.', 'A firm with one integrated set of books needs a reconciliation every month.', 'There is only one profit.'),
  fact('Both sets of books can be right though their profits differ.', 'If the profits differ, one set of books must be wrong.', 'Each follows its own purpose and holds some items that the other leaves out.'),
  fact('Cost books charge overheads at rates; financial books show what was spent.', 'Cost books show what was spent; financial books charge overheads at rates.', 'That alone makes the two profits differ in most years.'),
  fact('Stocks may be valued differently in the two sets of books.', 'Stocks must have the same value in both sets of books.', 'The financial books use cost or net realisable value, the lower of the two; a firm’s own cost books often keep cost, with overheads at a rate in it.'),
  fact('Depreciation may be charged by different methods in the two sets of books.', 'Depreciation is never charged in the cost books.', 'The cost books may charge it on the hours a machine has run.'),
  fact('The reconciliation starts from one profit and arrives at the other.', 'The reconciliation starts from sales and arrives at the cost of sales.', 'Every line between the two profits is one cause of the difference.'),
  fact('An item with the same amount in both sets of books needs no line.', 'An item with the same amount in both sets of books is added and then deducted.', 'It has had the same effect on both profits.'),
];

const trueWhy = factTemplate({
  id: 'C16.true-why-profits-differ', conceptId: 'c1', difficulty: 'easy', about: 'reconciling costing and financial profit', facts: WHY_FACTS,
  hints: ['Two honest reports on the same year can differ. Why?'],
});

// ---------------------------------------------------------------- c2 and c3

const FIN_FACTS: Fact[] = [
  fact('Interest on debentures lowers the financial profit only.', 'Interest on debentures lowers the costing profit only.', 'It is a finance cost, which the cost books leave out.'),
  fact('Interest received on deposits raises the financial profit only.', 'Interest received on deposits raises both profits.', 'It is not earned by making and selling goods.'),
  fact('A loss on the sale of a machine is left out of the cost books.', 'A loss on the sale of a machine is a production overhead in the cost books.', 'It is a loss on an asset, not a cost of the output.'),
  fact('Income tax is not a cost of the product.', 'Income tax is a selling overhead of the product.', 'It arises on profit, after all costs.'),
  fact('Goodwill written off is found in the financial books only.', 'Goodwill written off is found in the cost books only.', 'It is a book entry on an asset that the cost books do not hold.'),
  fact('A transfer to reserve is a use of profit, not a cost.', 'A transfer to reserve is a cost of the year’s output.', 'Profit has been earned already when a part of it is set aside.'),
  fact('Dividend received on investments is left out of the cost books.', 'Dividend received on investments lowers the overheads in the cost books.', 'It is an income of the owner of the shares, not of the factory.'),
  fact('A donation to a flood relief fund is left out of the cost books.', 'A donation to a flood relief fund is charged to the jobs of the month.', 'It has nothing to do with the goods made.'),
];

const trueFinancial = factTemplate({
  id: 'C16.true-financial-items', conceptId: 'c2', difficulty: 'medium', about: 'items that only one set of books holds', facts: FIN_FACTS,
  hints: ['Would the item exist if the firm made nothing, but still had investments and loans?'],
});

const NOTIONAL_FACTS: Fact[] = [
  fact('A notional rent makes the costing profit lower than the financial profit.', 'A notional rent makes the financial profit lower than the costing profit.', 'Only the cost books charge it.'),
  fact('Starting from costing profit, a notional charge is added back.', 'Starting from costing profit, a notional charge is deducted again.', 'The financial books never charged it.'),
  fact('A notional cost lets an owned factory be compared with a rented one.', 'A notional cost is charged so that the owners can be paid rent.', 'Nothing is paid to anyone.'),
  fact('Interest on own capital may be a notional charge in the cost books.', 'Interest on own capital must be paid before it enters the cost books.', 'It is assumed, to show what the capital could have earned.'),
  fact('CAS cost statements leave imputed costs out.', 'CAS cost statements must include imputed costs.', 'The standards measure cost by what was really incurred; notional charges are for the firm’s own comparisons.'),
  fact('Starting from financial profit, a notional charge is deducted.', 'Starting from financial profit, a notional charge is added.', 'The costing profit has borne it, so it is the lower one.'),
];

const trueNotional = factTemplate({
  id: 'C16.true-notional-charges', conceptId: 'c3', difficulty: 'easy', about: 'notional charges in cost books', facts: NOTIONAL_FACTS,
  hints: ['Which of the two profits has borne the charge?'],
});

// ---------------------------------------------------------------- c5: stock and depreciation

const stockEffect = classifyTemplate({
  id: 'C16.effect-of-stock-and-depreciation',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    cost: { label: 'The costing profit is higher', means: 'The costing profit is higher when the cost books charge less, or value closing stock higher.' },
    fin: { label: 'The financial profit is higher', means: 'The financial profit is higher when the financial books charge less, or value closing stock higher.' },
    same: { label: 'The two profits are equal', means: 'The profits are equal when both sets of books show the same figures.' },
    unknown: { label: 'It depends on the amounts', means: 'When two differences pull in opposite directions, the amounts decide.' },
  },
  ask: 'What is the effect if everything else is the same in both sets of books?',
  conventions: [SEPARATE],
  hints: ['A higher closing stock raises profit. A higher opening stock lowers it.'],
  items: [
    item('Closing stock is valued higher in the cost books.', 'cost', 'fin', 'A higher closing stock leaves a lower cost of sales.'),
    item('Opening stock is valued higher in the financial books.', 'cost', 'fin', 'The financial books charge more for the stock used.'),
    item('Depreciation is higher in the financial books.', 'cost', 'fin', 'The financial profit bears the larger charge.'),
    item('A fall in the value of stock is written off in the financial books only.', 'cost', 'fin', 'Only the financial profit bears the loss.'),
    item('Closing stock is valued lower in the cost books.', 'fin', 'cost', 'The cost books are left with a higher cost of sales.'),
    item('Opening stock is valued higher in the cost books.', 'fin', 'cost', 'The cost books charge more for the stock used.'),
    item('The cost books charge more depreciation than the financial books.', 'fin', 'cost', 'The costing profit bears the larger charge.'),
    item('Opening stock is valued lower in the financial books.', 'fin', 'cost', 'The financial books charge less for the stock used.'),
    item('Both sets of books use the same stock values and the same depreciation.', 'same', 'unknown', 'Nothing is left to make a difference.'),
    item('Opening and closing stock are both valued higher in the cost books.', 'unknown', 'cost', 'One lowers the costing profit and the other raises it.'),
    item('Depreciation and closing stock are both higher in the cost books.', 'unknown', 'cost', 'One lowers the costing profit and the other raises it.'),
  ],
});

// ---------------------------------------------------------------- c6: direction of the adjustment

type Way = 'add' | 'less' | 'none' | 'unknown';
const WAYS = (from: string, to: string) => ({
  add: { label: 'Add it', means: `It is added when it made the ${from} profit lower than the ${to} profit.` },
  less: { label: 'Deduct it', means: `It is deducted when it made the ${from} profit higher than the ${to} profit.` },
  none: { label: 'Leave it out', means: 'It is left out when it had the same effect on both profits.' },
  unknown: { label: 'It cannot be decided without amounts', means: 'Amounts are needed only when the item does not say which books show more.' },
});

/** Items with their treatment from the costing profit; the other direction exchanges add and deduct. */
const CAUSES: Item<Way>[] = [
  item('Interest on a bank loan, in the financial books only.', 'less', 'add', 'Only the financial profit has borne it.'),
  item('Income tax, in the financial books only.', 'less', 'none', 'Only the financial profit has borne it.'),
  item('Dividend received, in the financial books only.', 'add', 'less', 'Only the financial profit has gained from it.'),
  item('Profit on the sale of an investment, in the financial books only.', 'add', 'less', 'Only the financial profit has gained from it.'),
  item('Production overheads under-absorbed in the cost books, and not adjusted there.', 'less', 'add', 'The cost books charged less than was spent, so the costing profit is the higher one.'),
  item('Office overheads over-absorbed in the cost books, and not adjusted there.', 'add', 'less', 'The cost books charged more than was spent, so the costing profit is the lower one.'),
  item('Assumed rent, charged in the cost books only.', 'add', 'less', 'Only the costing profit has borne it.'),
  item('Closing stock valued higher in the cost books.', 'less', 'add', 'It made the costing profit the higher one.'),
  item('Opening stock valued higher in the cost books.', 'add', 'less', 'It made the costing profit the lower one.'),
  item('Depreciation, higher in the cost books.', 'add', 'less', 'The costing profit has borne more of it.'),
  item('Direct wages, with the same amount in both sets of books.', 'none', 'less', 'Both profits have borne the same amount.'),
  item('Sales, with the same amount in both sets of books.', 'none', 'add', 'Both profits have gained the same amount.'),
  item('Selling overheads, with different amounts in the two sets of books.', 'unknown', 'less', 'It is not said which books charged more.'),
  item('Closing stock, with different values in the two sets of books.', 'unknown', 'add', 'It is not said which value is the higher one.'),
];
const swap = (w: Way): Way => (w === 'add' ? 'less' : w === 'less' ? 'add' : w);

const fromCosting = classifyTemplate<Way>({
  id: 'C16.from-costing-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: WAYS('costing', 'financial'),
  ask: 'A statement starts from the **costing** profit and ends with the financial profit. What is done with this item?',
  hints: ['Which profit is higher because of the item? Move from the costing profit towards the financial one.'],
  items: CAUSES,
});

const fromFinancial = classifyTemplate<Way>({
  id: 'C16.from-financial-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: WAYS('financial', 'costing'),
  ask: 'A statement starts from the **financial** profit and ends with the costing profit. What is done with this item?',
  hints: ['Which profit is higher because of the item? Move from the financial profit towards the costing one.'],
  items: CAUSES.map((i) => ({ ...i, is: swap(i.is), near: swap(i.near) })),
});

// ---------------------------------------------------------------- c7: memorandum account and losses

const memoSide = classifyTemplate<'debit' | 'credit' | 'out' | 'either'>({
  id: 'C16.side-of-the-memorandum-account',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    debit: { label: 'On the debit side', means: 'The debit side holds a costing loss, the items that are deducted, and the financial profit as the last line.' },
    credit: { label: 'On the credit side', means: 'The credit side holds the costing profit and the items that are added.' },
    out: { label: 'It is not entered', means: 'An item that had the same effect on both profits is not entered.' },
    either: { label: 'On either side, as one likes', means: 'Each item has one right side, as in any ledger account.' },
  },
  ask: 'Where does this go in a Memorandum Reconciliation Account that starts from the costing result?',
  hints: ['The account works like a profit and loss account: what raises the result is a credit.'],
  items: [
    item('The costing profit with which the account opens.', 'credit', 'debit', 'A profit stands on the credit side, as in a profit and loss account.'),
    item('Overheads over-absorbed in the cost books.', 'credit', 'debit', 'They are added to the costing profit.'),
    item('Interest received, found only in the financial books.', 'credit', 'debit', 'It is added to the costing profit.'),
    item('Notional rent charged in the cost books.', 'credit', 'debit', 'It is added back to the costing profit.'),
    item('A costing loss with which the account opens.', 'debit', 'credit', 'A loss stands on the debit side.'),
    item('Overheads under-absorbed in the cost books.', 'debit', 'credit', 'They are deducted from the costing profit.'),
    item('Interest on debentures, found only in the financial books.', 'debit', 'credit', 'It is deducted from the costing profit.'),
    item('Loss on the sale of a machine, found only in the financial books.', 'debit', 'credit', 'It is deducted from the costing profit.'),
    item('The financial profit that is found at the end.', 'debit', 'credit', 'It is the balance that makes the two sides agree.'),
    item('Direct material of ₹ 80,000, the same in both sets of books.', 'out', 'debit', 'It causes no difference.'),
    item('Sales of ₹ 6,00,000, the same in both sets of books.', 'out', 'credit', 'They cause no difference.'),
  ],
});

const LOSS_FACTS: Fact[] = [
  fact('An item that is added to a costing profit reduces a costing loss.', 'An item that is added to a costing profit increases a costing loss.', 'Adding moves the result upwards, whether it is a profit or a loss.'),
  fact('A costing loss can become a financial profit after reconciliation.', 'A costing loss always leads to a financial loss.', 'Income found only in the financial books may be larger than the loss.'),
  fact('The Memorandum Reconciliation Account is not part of the double entry.', 'The Memorandum Reconciliation Account is posted to the general ledger.', 'It is a statement in the form of an account.'),
  fact('The statement and the memorandum account give the same final figure.', 'The memorandum account gives a higher figure than the statement.', 'They show the same items in two forms.'),
  fact('With a costing loss, the memorandum account opens on the debit side.', 'With a costing loss, the memorandum account opens on the credit side.', 'Losses are debits.'),
  fact('Changing the starting profit reverses every addition and deduction.', 'Changing the starting profit leaves every addition and deduction as it was.', 'The road is the same, walked the other way.'),
];

const OH_FACTS: Fact[] = [
  fact('Under-absorbed overheads make the costing profit too high.', 'Under-absorbed overheads make the financial profit too high.', 'The cost books charged less than was spent.'),
  fact('Over-absorbed overheads are added to the costing profit.', 'Over-absorbed overheads are deducted from the costing profit.', 'The financial books charged only what was spent, which is less.'),
  fact('Overheads already transferred to Costing Profit and Loss need no line.', 'Overheads already transferred to Costing Profit and Loss are adjusted once more.', 'The costing profit then stands on the overheads really incurred.'),
  fact('Overheads under-absorbed in one function and over-absorbed in another are shown separately.', 'Overheads under-absorbed in one function and over-absorbed in another are ignored.', 'Each has its own effect, and the reader should see both.'),
  fact('Output above normal leads to over-absorption of fixed overheads.', 'Output above normal leads to under-absorption of fixed overheads.', 'More units carry the rate, while the fixed cost stays the same.'),
];

const threeOverheads = statementsTemplate({
  id: 'C16.three-statements-overheads-and-stock', conceptId: 'c4', difficulty: 'complex', about: 'differences between the two profits', facts: [...OH_FACTS, ...WHY_FACTS.slice(0, 5)],
  hints: ['For each, ask which set of books charged more.'],
});

const threeLosses = statementsTemplate({
  id: 'C16.three-statements-statement-and-account', conceptId: 'c7', difficulty: 'complex', about: 'the reconciliation statement and the memorandum account', facts: [...LOSS_FACTS, ...NOTIONAL_FACTS.slice(0, 2), ...OH_FACTS.slice(0, 2)],
  hints: ['Think of the results on a number line, with losses below zero.'],
});

const tfReconcile = tfTemplate({
  id: 'C16.tf-reconciliation', conceptId: 'c4', difficulty: 'easy', facts: [...OH_FACTS, ...WHY_FACTS.slice(2, 8)],
  hints: ['Which of the two sets of books charged more?'],
});

export const wordTemplates: Template[] = [
  ...[where, trueWhy, trueFinancial, trueNotional, stockEffect, fromCosting, fromFinancial, memoSide, threeOverheads, threeLosses].map((t) => twoMarks(t)),
  tfReconcile,
];
