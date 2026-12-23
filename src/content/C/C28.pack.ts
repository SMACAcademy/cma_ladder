/**
 * C28 Functional budgets and the cash budget: the topic pack. From sales to production, material, labour and
 * overheads, on to the master budget, and the cash budget with its delays, its closing balances and what to do about them.
 */
import { cashBalances, productionPlan, spread, toSupply } from '@/engine/costing/budget';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C28';

const concepts: Concept[] = [
  { id: 'c1', title: 'Sales budget', oneLiner: 'Units and prices planned for each product, area and month; in most firms every other budget starts from it.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Production budget', oneLiner: 'Units to make = units to sell + closing stock − opening stock, with rejects allowed for.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'Material usage and purchases', oneLiner: 'First the material needed for the units to be made, then what to buy after the change in stock.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Labour and machine hours', oneLiner: 'Standard hours of the output, set against the hours that a worker or a machine can really give.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Other budgets and the master budget', oneLiner: 'Overhead, selling and capital budgets complete the set, and the master budget sums it up.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'What belongs in a cash budget', oneLiner: 'Every receipt and payment of the period, capital or revenue, and nothing that moves no money.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Credit periods and delays', oneLiner: 'Sales, purchases, wages and overheads go into the month in which the money moves.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Closing cash and what to do', oneLiner: 'Each closing balance opens the next month, and a surplus or shortfall is planned for in time.', links: ['c7', 'c6'] },
];

// ---------------------------------------------------------------- worked example

const MONTHS = ['April', 'May', 'June'];
/** Steel lunch boxes to be sold, April to July. */
const SALES = [4000, 6000, 10_000, 5000];
const [PRICE, KG, STEEL, WAGE, OVERHEADS, DEPRECIATION, MACHINE, OPENING] = [120, 0.5, 100, 40, 1_20_000, 20_000, 1_00_000, 80_000];
const STEEL_STOCK = [1000, 1200, 1600, 700];
export const MADE = productionPlan(SALES, 20);
export const USED = MADE.map((x) => x * KG);
export const BOUGHT = USED.map((x, i) => toSupply(x, STEEL_STOCK[i] as number, STEEL_STOCK[i + 1] as number));
/** March to June: 40% cash, the rest one month later. */
const BILLED = [3500, ...SALES.slice(0, 3)].map((x) => x * PRICE);
export const RECEIVED = spread(BILLED, [40, 60]).slice(1);
/** March to June, paid one month later. */
const PAID_STEEL = [2_10_000, ...BOUGHT.map((x) => x * STEEL)].slice(0, 3);
const PAID_WAGES = MADE.map((x) => x * WAGE);
const PAID_MACHINE = [0, MACHINE, 0];
export const PAID = MONTHS.map((_, i) => (PAID_STEEL[i] as number) + (PAID_WAGES[i] as number) + OVERHEADS - DEPRECIATION + (PAID_MACHINE[i] as number));
export const CASH = cashBalances(OPENING, RECEIVED.map((x, i) => ({ receipts: x, payments: PAID[i] as number })));
const SOLD = SALES.slice(0, 3).reduce((a, b) => a + b, 0);
export const PROFIT = SOLD * (PRICE - KG * STEEL - WAGE) - 3 * OVERHEADS;
const LEAST = 20_000;
const [LOW, LAST] = [CASH[1] as number, CASH[2] as number];

const n = (x: number) => r(x).replace('₹ ', '');
const cell = (x: number) => (x < 0 ? `(${n(-x)})` : x === 0 ? '—' : n(x));
const row = (label: string, xs: readonly number[]) => [label, ...xs.map(cell)];
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the worked example, suppose that only 8,000 boxes are to be sold in June, not 10,000. How many should be made in May?',
    hints: ['Only the stock at the end of May changes.'],
    working: '6,000 + 20% × 8,000 − 1,200 = 6,400.',
    explanation: '6,400. The sales of June reach the plan for May only through the closing stock, which falls from 2,000 to 1,600.',
    choices: [
      ['4,800', 'Took the whole fall in June’s sales off May.', 'Only 20% of June’s sales is made in May. The rest of the change falls on June.', 'key'],
      ['6,800', 'Kept the old plan.', 'The stock to be held at the end of May depends on June’s sales.'],
      ['7,600', 'Forgot the stock at the start of May.', '1,200 boxes are in stock already.'],
      '6,400',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Suppose that the maker of the press lets the firm pay in June instead of May. What will the cash balances be, before any borrowing?',
    hints: ['The payment moves. It does not go away.'],
    working: `End of May: ${r(-LOW)} short, less the ${r(MACHINE)} not paid = ${r(LOW + MACHINE)} in hand. End of June: ${r(LOW + MACHINE)} + ${r(RECEIVED[2] as number)} − ${r(PAID[2] as number)} − ${r(MACHINE)} = ${r(-LAST)} short.`,
    explanation: `May ends with ${r(LOW + MACHINE)} in hand. By the end of June the same payments have been made, so the balance of June does not change.`,
    choices: [
      [`${r(LOW + MACHINE)} in hand, then ${r(-(LAST - MACHINE))} short`, 'Took the payment off the old balance of June.', 'That balance already carried the payment made in May.', 'key'],
      [`${r(LOW + MACHINE)} in hand, then ${r(LAST + MACHINE)} in hand`, 'Left the payment out altogether.', 'It still has to be made in June.'],
      [`${r(-LOW)} short, then ${r(-LAST)} short`, 'Changed nothing.', 'The balance of May no longer carries the payment.'],
      `${r(LOW + MACHINE)} in hand, then ${r(-LAST)} short`,
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One plan leads to the next**',
      'Rewa Lunch Boxes sells most of its steel boxes in June, when schools open again. How many must it make in May? How much steel must it buy, and when must it pay? Each answer needs the one before it. So the **functional budgets** are drawn up in a chain, and most firms begin with sales.',
      '',
      'The **sales budget** shows units × price for each product, area, customer group or month. It rests on past sales, the views of the sales staff, market studies, orders in hand, prices, seasons, what rivals do and what the works can make. Watch what a percentage applies to. If the price falls by 10% and turnover is to rise by 8%, units must grow by 108 ÷ 90, which is 20%.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From sales to the other budgets',
    steps: [
      { title: 'Production', md: 'Units to make = units to sell + closing stock − opening stock. If 10% of the units made are rejected, divide the good units by 90%. In a seasonal trade a firm may make the same number each month and let stock take up the difference.' },
      { title: 'Material', md: 'Usage = units to **make** × material for each, divided by the share left after normal waste. Purchases = usage + closing stock − opening stock of material. If orders are planned, treat goods ordered but not yet received as one more stock.' },
      { title: 'Labour and machines', md: 'Hours needed = units to make × standard hours ÷ efficiency. Workers needed = hours needed ÷ the hours that one worker is really present. For machines, take off the time for repairs and setting up, and count a part of a machine as a whole one.' },
      { title: 'Overheads and selling costs', md: 'Fixed costs stay in total, and variable ones follow output or sales. Check the base of each commission: agents earn on their own sales only. The **production cost budget** puts a value on the units to be made: material, wages and factory overheads, but no selling costs.' },
      { title: 'Capital expenditure', md: 'Buildings and machines are planned apart, over several years, because they tie up money for a long time.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: boxes to make and steel to buy',
    md: `At each month’s end Rewa keeps boxes for 20% of the next month’s sales. July’s sales are planned at ${n(SALES[3] as number)}. A box takes half a kilogram of steel, at ${r(STEEL)} a kg. The steel store holds ${n(STEEL_STOCK[0] as number)} kg on 1 April. May shows both rules: ${n(SALES[1] as number)} + 2,000 − 1,200 = ${n(MADE[1] as number)} boxes, and ${n(USED[1] as number)} + 1,600 − 1,200 = ${n(BOUGHT[1] as number)} kg.`,
    table: {
      caption: 'Production and purchase budgets',
      head: ['Particulars', ...MONTHS],
      rows: [
        row('Boxes to be sold', SALES.slice(0, 3)),
        row('Add: boxes in stock at the end', SALES.slice(1).map((x) => x / 5)),
        row('Less: boxes in stock at the start', SALES.slice(0, 3).map((x) => x / 5)),
        row('Boxes to be made', MADE),
        row('Steel to be used (kg)', USED),
        row('Add: steel in store at the end (kg)', STEEL_STOCK.slice(1)),
        row('Less: steel in store at the start (kg)', STEEL_STOCK.slice(0, 3)),
        row('Steel to be bought (kg)', BOUGHT),
        row('Cost of steel to be bought (₹)', BOUGHT.map((x) => x * STEEL)),
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The cash budget: follow the money**',
      'A **cash budget** plans receipts, payments and the balance left, month by month or week by week. In the usual form, the **receipts and payments method**, each month runs like this: opening balance + receipts − payments = closing balance, and the closing balance opens the next month. Ask two questions about every item.',
      '',
      '**Does money move at all?** Leave out depreciation, provisions, amounts written off, bonus shares and profits or losses on the sale of assets. Put in every real receipt and payment, also the capital ones: a machine bought, a loan taken or repaid, shares issued, tax, dividends, and the price received for an old asset.',
      '',
      '**In which month?** Cash sales come in at once. Credit sales come in when customers pay, less any cash discount, and bad debts never come in. Suppliers are paid at the end of their credit period. Wages and overheads may be paid partly in the next month: if a quarter is paid late, June pays three quarters of its own and one quarter of May’s.',
      '',
      '**Two other ways.** The **adjusted profit and loss method** starts from the planned profit. It adds back what moved no cash, such as depreciation, and then allows for changes in debtors, stock and creditors and for capital items. The **balance sheet method** draws up the balance sheet for the end of the period without the cash; cash is the figure that makes the two sides agree. Both give one balance for a long period. Only receipts and payments show every month, so this is the form to learn first.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a good season, and yet no money',
    md: [
      `Rewa sells each box at ${r(PRICE)}: 40% for cash and the rest on one month’s credit. March’s sales were ${r(BILLED[0] as number)}. Steel is paid for one month after purchase; March’s purchases were ${r(PAID_STEEL[0] as number)}. Wages of ${r(WAGE)} a box are paid at once. Overheads are ${r(OVERHEADS)} a month, with ${r(DEPRECIATION)} of depreciation in them. A press for ${r(MACHINE)} is paid for in May. Cash on 1 April is ${r(OPENING)}.`,
      '',
      `Rewa is ${r(-LOW)} short at the end of May. To keep ${r(LEAST)} in hand as well, it needs an overdraft of **${r(LEAST - LOW)}**, and it should ask the bank in April, not in May.`,
    ].join('\n'),
    table: {
      caption: 'Cash budget, April to June (₹); brackets mean a shortfall',
      head: ['Particulars', ...MONTHS],
      rows: [
        row('Opening balance', [OPENING, ...CASH.slice(0, 2)]),
        row('Cash sales', BILLED.slice(1).map((x) => x * 0.4)),
        row('Collected from last month’s sales', BILLED.slice(0, 3).map((x) => x * 0.6)),
        row('Total receipts', RECEIVED),
        row('Payment for steel', PAID_STEEL),
        row('Wages', PAID_WAGES),
        row('Overheads without depreciation', MONTHS.map(() => OVERHEADS - DEPRECIATION)),
        row('Press', PAID_MACHINE),
        row('Total payments', PAID),
        row('Closing balance', CASH),
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can a firm that makes a profit run out of cash?**',
      `Rewa earns ${r(PROFIT)} in these three months, with its stock valued at the ₹ 90 of steel and wages in each box. Yet its cash falls from ${r(OPENING)} to a shortfall of ${r(-LAST)}. Boxes are made and paid for before they are sold. ${r((BILLED[3] as number) * 0.6)} of June’s sales will come in only in July. And the press took ${r(MACHINE)} at once, though it will serve for years. Profit counts what is earned. A cash budget counts what is in the bank.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What to do about the balance**',
      '- **Surplus for a short time:** place it for a few weeks, pay suppliers early for a discount, or give customers a little more time.',
      '- **Surplus for a long time:** expand, buy assets, or invest for years.',
      '- **Shortfall for a short time:** arrange an overdraft, collect faster, use the full credit of suppliers, or put off a payment that can wait.',
      '- **Shortfall for a long time:** raise share capital or a long loan, or give up what keeps losing money. An overdraft is no cure here.',
      '',
      '**The master budget**',
      'When all functional budgets agree with each other, they are summed up in the **master budget**: the budgeted income statement, the budgeted balance sheet and the cash budget. The balance sheet takes its figures from the same plans. On 30 June, Rewa’s debtors will be 60% of June’s sales, and its creditors will be June’s purchases of steel. Once the top management approves it, the master budget is the target for the period.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sales budget', 'Units × price for each product, area, customer group or month.', '4,000 boxes × ₹ 120 = ₹ 4,80,000 in April.', 'Raising last year’s figure without looking at prices and rivals.'),
  card('c1', 'Units for a turnover target', 'Turnover wanted ÷ new price.', 'Price down 10%, turnover up 8%: units × 108 ÷ 90.', 'Raising the units by 8% only.'),
  card('c2', 'Units to make', 'Units to sell + closing stock − opening stock.', '6,000 + 2,000 − 1,200 = 6,800.', 'Adding the opening stock.'),
  card('c2', 'Allowing for rejects', 'Units to start = good units needed ÷ share that passes.', '9,000 good units with 10% rejects: 9,000 ÷ 90% = 10,000.', 'Adding 10% to the good units.'),
  card('c3', 'Material usage budget', 'Units to make × material for each, ÷ share left after normal waste.', '4,500 kg in the product, 10% waste: 5,000 kg.', 'Using the units to be sold.'),
  card('c3', 'Material purchase budget', 'Usage + closing stock − opening stock, then × price.', '3,400 + 1,600 − 1,200 = 3,800 kg.', 'Buying just what will be used.'),
  card('c3', 'Goods on order', 'To be ordered = to be received + on order at the end − on order at the start.', '3,800 + 500 − 300 = 4,000 kg.', 'Forgetting that old orders arrive in this period.'),
  card('c4', 'Workers needed', 'Standard hours ÷ efficiency ÷ hours that one worker is present.', '9,000 ÷ 90% ÷ 200 = 50 workers.', 'Multiplying by an efficiency below 100%.'),
  card('c4', 'Machines needed', 'Hours needed ÷ useful hours of one machine, rounded up.', '27,900 ÷ 2,040 = 13.68, so 14.', 'Treating the hours lost in repairs as useful.'),
  card('c5', 'Production cost budget', 'Units to make × variable factory cost of a unit + fixed factory overheads.', '6,800 boxes × ₹ 90 + ₹ 1,20,000 = ₹ 7,32,000.', 'Costing the units to be sold, or adding carriage to customers.'),
  card('c5', 'Selling cost budget', 'Fixed costs + each percentage × its own base.', 'Agents: 8% of the sales made through agents.', 'Paying two commissions on the same sale.'),
  card('c5', 'Master budget', 'Sums up the functional budgets in a budgeted income statement, balance sheet and cash budget.', 'June’s unpaid purchases appear as creditors.', 'Drawing it up first.'),
  card('c6', 'Items without cash', 'Depreciation, provisions, write-offs, bonus shares, and profit or loss on sale of assets.', 'Van sold for ₹ 80,000 at a loss of ₹ 15,000: show ₹ 80,000.', 'Showing depreciation as a payment.'),
  card('c6', 'Capital items in a cash budget', 'They are shown in full in the month of payment.', 'A press for ₹ 1,00,000 paid in May.', 'Leaving them out because they are not expenses.'),
  card('c6', 'Cash from planned profit', 'Opening cash + profit + items without cash − rise in debtors and stock + rise in creditors ± capital items.', '₹ 90,000 profit after ₹ 30,000 depreciation: start from ₹ 1,20,000.', 'Taking the depreciation off once more.'),
  card('c7', 'Receipts from credit sales', 'Go into the month of payment: % collected × credit sales of the earlier month.', '60% of April’s ₹ 4,80,000 comes in May.', 'Applying the rate to all sales, cash sales included.'),
  card('c7', 'Discount and bad debts', 'Discount lowers the receipt. A bad debt never comes in. Neither is a payment.', '₹ 1,00,000 less 2% = ₹ 98,000 received.', 'Listing them among the payments.'),
  card('c7', 'Wages and overheads paid late', 'Share paid at once × this month + share paid late × last month.', 'One quarter late: 75% of June + 25% of May.', 'Forgetting last month’s part.'),
  card('c8', 'Closing balance', 'Opening balance + receipts − payments. It opens the next month.', '₹ 80,000 + ₹ 4,44,000 − ₹ 4,86,000 = ₹ 38,000.', 'Starting every month afresh.'),
  card('c8', 'Overdraft needed', 'Least balance to be kept − lowest balance before borrowing. A shortfall is added to the least balance.', '₹ 98,000 short, ₹ 20,000 to be kept: ₹ 1,18,000.', 'Looking only at the last month.'),
  card('c8', 'Match the action to the time', 'Short gap: overdraft, faster collection. Long gap: capital or long loans. The same goes for a surplus.', 'Festival stock: overdraft. New plant: long loan.', 'Buying a building with money needed next month.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A works can make at most 5,000 fans a month. Sales are planned at 4,000 in April, 4,500 in May and 6,400 in June. There is no stock on 1 April. What is the least number it must make in April to meet all these sales?',
    hints: ['How many must be in stock when June begins?', 'How many of them can May still make?'],
    working: 'June needs 6,400 − 5,000 = 1,400 from stock. May can make 5,000 − 4,500 = 500 of them. April must make 4,000 + 900 = 4,900.',
    explanation: '4,900. Work backwards from the month in which sales are above capacity.',
    choices: [
      ['4,000', 'Made only what April sells.', 'May could then add just 500, and June would be 900 fans short.', 'key'],
      ['5,400', 'Put the whole 1,400 on April.', 'The works can make only 5,000, and May has room for 500.'],
      ['5,000', 'Took full capacity.', 'It would do, but 100 fewer are enough.'],
      '4,900',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A clerk planned purchases for 5,000 units because 5,000 are to be sold. Finished stock is to rise from 400 to 600 units. Each unit needs 2 kg of material at ₹ 50 a kg. By how much is the purchase budget too low?',
    conventions: ['The stock of material does not change.'],
    hints: ['How many units more must be made?'],
    working: 'Units to make: 5,000 + 600 − 400 = 5,200, which is 200 more. 200 × 2 kg × ₹ 50 = ₹ 20,000.',
    explanation: '₹ 20,000. Material is needed for the units made, and 200 more must be made than are sold.',
    choices: [
      ['₹ 60,000', 'Took the whole closing stock as extra.', '400 of the 600 units are in stock already.', 'key'],
      ['₹ 10,000', 'Forgot that a unit needs 2 kg.', '200 units need 400 kg.'],
      ['Nothing', 'Took sales as the base for purchases.', 'Purchases follow production, which is higher here.'],
      '₹ 20,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm plans a profit of ₹ 90,000 for a quarter, after depreciation of ₹ 30,000 and a loss of ₹ 5,000 on an old machine that will be sold for ₹ 40,000 cash. It will repay a loan of ₹ 60,000. Debtors will rise by ₹ 25,000. By how much will its cash rise?',
    conventions: ['Stock, creditors and all other balances stay the same.'],
    hints: ['Start from the profit and undo what moved no cash.'],
    working: '90,000 + 30,000 + 5,000 = ₹ 1,25,000; + 40,000 from the machine − 60,000 for the loan − 25,000 not yet collected = ₹ 80,000.',
    explanation: '₹ 80,000. Depreciation and the loss took no cash, while the sale of the machine and the loan never passed through profit.',
    choices: [
      ['₹ 50,000', 'Left the depreciation as if it had been paid.', 'It lowered the profit but took no cash, so it is added back.', 'key'],
      ['₹ 70,000', 'Took the loss on the machine off a second time.', 'It is already in the profit and moved no cash, so it is added back.'],
      ['₹ 1,05,000', 'Took all sales as collected.', 'The rise in debtors is money still to come.'],
      '₹ 80,000',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A toy maker’s cash budget shows a shortfall of ₹ 3,00,000 in October, when festival stock is built up, and surpluses from December on. The owner thinks of issuing new shares for ₹ 3,00,000. What is the best advice?',
    hints: ['How long will the money be missing?'],
    working: 'The gap lasts about two months and closes by itself as the toys are sold. A loan for that time is enough.',
    explanation: 'Arrange an overdraft for October and November. Shares bring in lasting capital, which would lie idle from December.',
    choices: [
      ['Issue the shares, as any shortfall needs new capital', 'Took a short gap for a lasting one.', 'From December the firm has more cash than it needs.', 'key'],
      ['Build up no stock for the festival', 'Avoided the gap by giving up the sales.', 'The stock is what brings in the surplus.'],
      ['Do nothing, as the year as a whole ends with a surplus', 'Looked only at the total of the year.', 'Bills of October cannot be paid with the money of December.'],
      'Arrange an overdraft for these two months',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The sales staff of a firm earn a bonus for every unit sold above the budget. Their own estimates for next year add up to 9,000 units. This year 10,500 were sold, and the market is growing. What should the sales manager suspect first?',
    hints: ['What do the staff gain from a low budget?'],
    working: 'A low budget makes the bonus easy to earn. The estimate is below this year’s sales although the market grows.',
    explanation: 'The estimates are probably too low on purpose. The views of the sales staff are useful, but they are checked against past sales and market studies.',
    choices: [
      ['The market study must be wrong', 'Trusted the estimate against other evidence.', 'This year’s sales of 10,500 also speak against 9,000.', 'key'],
      'The staff have set themselves an easy target',
      ['The works cannot make more than 9,000 units', 'Brought in a limit that nothing points to.', 'It made enough for sales of 10,500 this year.'],
      ['The price must have been raised', 'Guessed a cause that is not given.', 'Nothing is said about prices, but much about the bonus.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const id = (...names: string[]) => names.map((x) => `${T}.${x}`);
const ladder = [
  lessonLevel(T, 1, 'Lesson: a good season and an empty bank'),
  cardsLevel(T, 2, 'Cards: functional and cash budgets'),
  questionLevel(T, 3, 'recognition', 'Which budget, and is it cash?', 10, 0.8, {
    templateIds: id('which-functional-budget', 'does-it-belong-in-the-cash-budget', 'action-for-a-cash-position', 'tf-functional-budgets'),
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From sales to purchases, step by step', 8, 0.7, {
    templateIds: id('units-to-make-in-a-month', 'material-to-issue-with-waste', 'purchases-for-two-products', 'workers-needed', 'match-budgets-with-their-sources'),
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Functional budgets', 10, 0.7, {
    templateIds: id('purchases-for-two-products', 'workers-needed', 'production-cost-budget', 'selling-cost-budget', 'three-statements-functional-and-master', 'units-for-a-turnover-target'),
  }),
  questionLevel(T, 7, 'medium', 'Money in, money out', 10, 0.7, {
    templateIds: id('receipts-from-customers', 'wages-paid-in-a-month', 'overheads-paid-in-a-month', 'closing-cash-of-a-month', 'true-cash-budget', 'tf-cash-budget'),
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Sales budget', definition: 'The plan of units to be sold and the turnover they bring.' },
  { term: 'Production budget', definition: 'The plan of units to be made: sales adjusted for the change in finished stock.' },
  { term: 'Material usage budget', definition: 'The quantity of material needed for the planned output, with normal waste.' },
  { term: 'Material purchase budget', definition: 'The quantity and cost of material to be bought: usage adjusted for the change in stock.' },
  { term: 'Production cost budget', definition: 'The planned factory cost of the units to be made.' },
  { term: 'Labour budget', definition: 'The hours and people needed for the planned output, and their cost.' },
  { term: 'Capital expenditure budget', definition: 'The plan of spending on long-lasting assets.' },
  { term: 'Master budget', definition: 'The summary of all functional budgets as a budgeted income statement, balance sheet and cash budget.' },
  { term: 'Cash budget', definition: 'The plan of receipts, payments and cash balances for each part of a period.' },
  { term: 'Receipts and payments method', definition: 'A cash budget that lists all money coming in and going out, month by month.' },
  { term: 'Adjusted profit and loss method', definition: 'A cash forecast that starts from the planned profit and corrects it for items without cash, changes in balances and capital items.' },
  { term: 'Item without cash', definition: 'An entry in the books, such as depreciation, that neither brings nor takes money.' },
  { term: 'Time lag', definition: 'The time between a sale, purchase or cost and the movement of the money for it.' },
  { term: 'Overdraft', definition: 'Leave from a bank to draw more than the balance, up to a limit, usually for a short time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M6',
    unitTitle: 'Cost accounting techniques',
    title: 'Functional budgets and the cash budget',
    summary:
      'Sales, production, material usage and purchase, labour and machine, overhead, selling and capital budgets, each worked out from the one before; the master budget; and the cash budget by receipts and payments, with credit periods, late payments, items without cash, the least balance to be kept, and what to do about a surplus or a shortfall.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
