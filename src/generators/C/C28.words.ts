/** C28 word templates: which budget is meant and how the budgets hang together (c5), what a cash budget holds (c6), and what to do about a surplus or a shortfall (c8). */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c5

const which = classifyTemplate({
  id: 'C28.which-functional-budget',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    sales: { label: 'Sales budget', means: 'It plans the units to be sold and the money they bring, by product, area or month.' },
    production: { label: 'Production budget', means: 'It plans the units to be made, from sales and the change in finished stock.' },
    purchase: { label: 'Material purchase budget', means: 'It plans what to buy, from the usage and the change in stock of material.' },
    labour: { label: 'Labour budget', means: 'It plans the hours and people needed, and what they will cost.' },
    capital: { label: 'Capital expenditure budget', means: 'It plans spending on long-lasting assets.' },
    cash: { label: 'Cash budget', means: 'It plans receipts, payments and the balance left.' },
  },
  ask: 'Which budget answers this question?',
  hints: ['Is the question about selling, making, buying, people, assets or money?'],
  items: [
    item('How many geysers will the southern branches sell in November, and at what price?', 'sales', 'production', 'Units, areas and prices belong to the plan of sales.'),
    item('What share of the turnover should each of the four product lines bring in?', 'sales', 'cash', 'Turnover by product is planned here.'),
    item('Orders are 8,000 lamps and stock is to rise by 500. How many must the works turn out?', 'production', 'sales', 'It joins units to be sold with the change in finished stock.'),
    item('In which months must the shop make more than it sells, so as to be ready for Diwali?', 'production', 'labour', 'The spread of output over the months is decided here.'),
    item('How many tonnes of flour should be ordered, given the 6 tonnes in store and the bread to be baked?', 'purchase', 'production', 'Usage is adjusted for stock to find what to buy.'),
    item('By what date must the next lot of steel be bought, and what will it cost?', 'purchase', 'cash', 'Quantity, date and cost of buying are planned here.'),
    item('Will 40 fitters be enough for the work of June, or must some be hired?', 'labour', 'production', 'It compares the hours needed with the hours at hand.'),
    item('What will overtime in the packing hall cost if output rises by a fifth?', 'labour', 'purchase', 'The cost of hours worked is planned here.'),
    item('Should the new dyeing plant be built this year or next?', 'capital', 'cash', 'A plant serves for many years, so it is planned as capital spending.'),
    item('How much is to be spent on replacing six old lathes?', 'capital', 'purchase', 'Machines are long-lasting assets, not material for production.'),
    item('Will there be enough in the bank to pay the suppliers in the second week of May?', 'cash', 'purchase', 'It looks at the timing of receipts and payments.'),
    item('In which month will the firm need an overdraft?', 'cash', 'capital', 'The balance at the end of each month shows it.'),
  ],
});

const from = matchTemplate({
  id: 'C28.match-budgets-with-their-sources',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'Match each budget with what it is mainly worked out from.',
  heads: ['Budget', 'Worked out from'],
  pairs: [
    ['Sales budget', 'Past sales, market studies and the views of the sales force'],
    ['Production budget', 'Units to be sold and the change in finished stock'],
    ['Material usage budget', 'Units to be made × material for each unit'],
    ['Material purchase budget', 'Material needed and the change in its stock'],
    ['Labour budget', 'Units to be made × standard hours and wage rates'],
    ['Selling cost budget', 'Planned turnover, commission rates and fixed office costs'],
    ['Capital expenditure budget', 'Needs for new and replaced assets over several years'],
    ['Cash budget', 'Dates on which money will come in and go out'],
    ['Budgeted income statement', 'Planned turnover less the planned cost of it'],
  ],
  hints: ['Which figures must be ready before this budget can be drawn up?'],
});

const MASTER: Fact[] = [
  fact('The master budget sums up the functional budgets.', 'The master budget is prepared before the functional budgets.', 'It can be put together only when the parts are ready.'),
  fact('A master budget normally holds a budgeted income statement, balance sheet and cash budget.', 'A master budget normally holds actual accounts of last year beside the plan.', 'It shows the planned results, position and cash of the coming period.'),
  fact('A budgeted balance sheet needs the closing stocks, debtors and creditors planned for the period.', 'A budgeted balance sheet can be drawn up from the sales budget alone.', 'These balances come from the stock plans and from the credit terms.'),
  fact('The production budget is stated in units and has no selling price in it.', 'The production budget is stated at selling price.', 'It tells the works how many units to make. Its cost is worked out next.'),
  fact('Material purchases differ from material usage when stock of material is to change.', 'Material purchases are always the same as material usage.', 'Buying also builds up stock, or stock is used up instead of buying.'),
  fact('A sales budget may be split by product, area, customer or month.', 'A sales budget must show one total only, for the whole firm.', 'Split in this way, it shows each manager what to achieve.'),
  fact('If finished stock is to fall, fewer units are made than sold.', 'If finished stock is to fall, more units are made than sold.', 'Part of the sales is met from stock.'),
  fact('Normal waste of material is allowed for in the usage budget.', 'Normal waste of material is left out of the usage budget and reported later.', 'It cannot be avoided, so enough material must be planned for it.'),
  fact('The labour budget shows whether workers must be hired or overtime worked.', 'The labour budget shows only the wages paid in the past year.', 'It sets the hours needed against the hours available.'),
];
const master = statementsTemplate({ id: 'C28.three-statements-functional-and-master', conceptId: 'c5', difficulty: 'medium', about: 'functional budgets and the master budget', facts: MASTER, hints: ['Think of the order in which the budgets are drawn up.'] });
const masterTf = tfTemplate({ id: 'C28.tf-functional-budgets', conceptId: 'c2', difficulty: 'easy', facts: MASTER.slice(3).concat([
  fact('Units to make = units to sell + closing stock − opening stock.', 'Units to make = units to sell + opening stock − closing stock.', 'Stock wanted at the end has to be made, and stock at the start is already there.'),
  fact('When opening and closing finished stock are equal, output equals sales in units.', 'When opening and closing finished stock are equal, there is no need for output.', 'The two stocks cancel, and all units sold must be made.'),
]), hints: ['What does a change in stock do to the units to be made or bought?'] });

// ---------------------------------------------------------------- c6

const inOrOut = classifyTemplate({
  id: 'C28.does-it-belong-in-the-cash-budget',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    receipt: { label: 'Yes, as a receipt', means: 'Money comes in during the quarter.' },
    payment: { label: 'Yes, as a payment', means: 'Money goes out during the quarter.' },
    never: { label: 'No, because no cash moves at all', means: 'It is an entry in the books and never brings or takes money.' },
    later: { label: 'No, because the cash moves in another period', means: 'The money comes or goes before or after the quarter.' },
  },
  ask: 'Does this belong in the cash budget for April to June 2026?',
  hints: ['Will money move? If so, which way, and in which month?'],
  items: [
    item('Goods sold on credit in March 2026, to be paid for in May.', 'receipt', 'later', 'The date of the money counts, not the date of the sale, and May is in the quarter.'),
    item('An old van is sold for ₹ 80,000 cash in June. In the books it stood at ₹ 95,000.', 'receipt', 'never', 'The ₹ 80,000 is received. The loss of ₹ 15,000 is only an entry in the books.'),
    item('Money from an issue of shares is received in April.', 'receipt', 'never', 'Capital receipts belong in a cash budget as much as income does.'),
    item('Wages of March 2026 are paid in the first week of April.', 'payment', 'later', 'The payment falls in April, whichever month the work was done in.'),
    item('A new oven is bought and paid for in May.', 'payment', 'never', 'The whole price goes out in May, though its cost is spread over years.'),
    item('Income tax for last year is paid in June.', 'payment', 'later', 'It is paid in the quarter, although it belongs to an earlier year.'),
    item('A bank loan is repaid in April.', 'payment', 'never', 'It is not an expense, but money goes out.'),
    item('Depreciation of ₹ 45,000 on machines for the quarter.', 'never', 'payment', 'Depreciation spreads an old payment. Nothing is paid now.'),
    item('A provision for doubtful debts is raised by ₹ 6,000 in June.', 'never', 'payment', 'It is an entry in the books. Nobody is paid.'),
    item('Goodwill of ₹ 30,000 is written off in the quarter.', 'never', 'payment', 'Writing off is an entry without any money.'),
    item('Bonus shares are issued to members in May out of reserves.', 'never', 'receipt', 'Reserves become capital, and nobody pays for the shares.'),
    item('Goods bought in June 2026 on two months’ credit.', 'later', 'payment', 'They will be paid for in August.'),
    item('Rent for July 2026, due and paid on 1 July.', 'later', 'payment', 'The payment falls just after the quarter.'),
    item('Credit sales of June 2026. Customers take one month to pay.', 'later', 'receipt', 'The money will come in July.'),
  ],
});

const CASH: Fact[] = [
  fact('A cash budget includes both capital and revenue items.', 'A cash budget includes revenue items only.', 'The bank balance changes whether money goes on wages or on a machine.'),
  fact('Depreciation is left out of a cash budget.', 'Depreciation is shown as a payment in a cash budget.', 'No money is paid when depreciation is charged.'),
  fact('A firm may show a profit and still run short of cash.', 'A firm that shows a profit cannot run short of cash.', 'Customers may not have paid yet, or money may have gone into stock and machines.'),
  fact('Credit sales are shown in the month in which customers pay.', 'Credit sales are shown in the month in which goods are sent.', 'A cash budget follows the money.'),
  fact('Debts that will never be paid are left out of the receipts.', 'Debts that will never be paid are shown as a payment.', 'The money simply does not come in. Nobody is paid.'),
  fact('The closing balance of one month is the opening balance of the next.', 'Every month begins with the opening balance of the first month.', 'The months are linked like the pages of a cash book.'),
  fact('A cash budget is usually broken up into months or weeks.', 'A cash budget is usually made as one total for a year.', 'A shortfall in one month would be hidden in a total for the year.'),
  fact('A cash discount allowed to customers lowers the receipts.', 'A cash discount allowed to customers is shown among the payments.', 'Less money comes in. The discount itself is never paid out.'),
  fact('Wages paid a week in arrears fall partly in the next month.', 'Wages are always shown wholly in the month in which the work is done.', 'The date of payment decides.'),
];
const cashFacts = factTemplate({ id: 'C28.true-cash-budget', conceptId: 'c6', difficulty: 'medium', about: 'the cash budget', facts: CASH, hints: ['Follow the money, not the entry in the books.'] });
const cashTf = tfTemplate({ id: 'C28.tf-cash-budget', conceptId: 'c6', difficulty: 'medium', facts: CASH, hints: ['Does money move, and when?'] });

// ---------------------------------------------------------------- c8

const action = classifyTemplate({
  id: 'C28.action-for-a-cash-position',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    shortPlus: { label: 'A surplus for a short time', means: 'Spare cash is needed again soon, so it is put to use for weeks only.' },
    shortMinus: { label: 'A shortfall for a short time', means: 'The gap closes by itself soon, so it is bridged for a few weeks.' },
    longPlus: { label: 'A surplus for a long time', means: 'Cash that will not be needed can be tied up for years.' },
    longMinus: { label: 'A shortfall for a long time', means: 'The gap will not close by itself, so the firm needs lasting funds or must change its plans.' },
  },
  ask: 'For which forecast in the cash budget does this action fit best?',
  hints: ['Does the action use spare cash or find missing cash?', 'Does it work for weeks or for years?'],
  items: [
    item('Put the money into deposits that fall due after 60 days.', 'shortPlus', 'longPlus', 'Spare cash earns a little and is back before it is needed.'),
    item('Pay the suppliers early so as to earn their cash discount.', 'shortPlus', 'shortMinus', 'Cash that lies idle for some weeks earns the discount.'),
    item('Give customers a little more time to pay, so as to raise sales for the season.', 'shortPlus', 'longPlus', 'Spare cash can wait in debtors for some weeks.'),
    item('Ask the bank for an overdraft until the festival receipts arrive.', 'shortMinus', 'longMinus', 'The gap closes within weeks, so a short loan is enough.'),
    item('Press customers to pay their bills on time.', 'shortMinus', 'longMinus', 'Receipts come in sooner and bridge the gap.'),
    item('Use the full credit period of suppliers, without losing any discount.', 'shortMinus', 'shortPlus', 'Paying as late as the terms allow keeps cash in hand for some weeks.'),
    item('Plan a second factory and a new range of products.', 'longPlus', 'shortPlus', 'Growth ties up money for years.'),
    item('Buy land and machines that will be used for ten years.', 'longPlus', 'shortMinus', 'Only cash that will not be missed should go into fixed assets.'),
    item('Take a lasting share in another company.', 'longPlus', 'shortPlus', 'The money is not needed for a long time.'),
    item('Issue new shares to raise funds that need not be repaid soon.', 'longMinus', 'shortMinus', 'A lasting gap needs lasting money.'),
    item('Close a branch that takes more cash than it earns, year after year.', 'longMinus', 'shortMinus', 'The drain will not stop by itself.'),
    item('Sell a division that keeps losing money.', 'longMinus', 'longPlus', 'Giving up the division ends the drain on cash and brings in funds.'),
  ],
});

export const wordTemplates: Template[] = [...[which, from, master, inOrOut, cashFacts, action].map(twoMarks), twoMarks(masterTf), twoMarks(cashTf)];
