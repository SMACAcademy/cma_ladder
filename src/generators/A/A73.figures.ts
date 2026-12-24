/**
 * A73 figure templates: revenue, other income, materials, changes in inventories, staff cost, finance costs, other expenses, the
 * running totals, tax, and the limits on managerial remuneration. Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { commissionAfterItself, profitAndLoss, remunerationLimits, section198Profit, separateItemLimit, settleTax } from '@/engine/accounting/scheduleThree';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, err, figureTemplate, percents, rupees as r, val } from '../C/costing.shared';
import { after, either, line, listTemplate, pickCompany, rows, twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: the running totals

const totalExpenses = listTemplate({
  id: 'A73.total-expenses',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: (who) => `These figures of ${who} are for the year. What is the total of the head “Expenses” in its Statement of Profit and Loss?`,
  show: 7,
  pool: [
    line('Cost of materials consumed', [20_00_000, 40_00_000, 1_00_000], 1, 'Left out the materials.', 'Cost of materials consumed is the first line under Expenses.', { always: true }),
    line('Rise in inventories of finished goods', [1_00_000, 4_00_000, 20_000], -1, 'Ignored the rise in finished goods.', 'A rise in finished goods is deducted under changes in inventories, because the cost of goods still in stock is no cost of this year’s sales.', { always: true, key: true }),
    line('Employee benefits expense', [8_00_000, 15_00_000, 50_000], 1, 'Left out employee benefits.', 'Employee benefits expense is a line under Expenses.', { always: true }),
    line('Finance costs', [1_50_000, 5_00_000, 25_000], 1, 'Left out finance costs, as if they were shared out of profit.', 'Finance costs are one of the lines under Expenses, above profit before tax.', { key: true }),
    line('Depreciation and amortisation expense', [2_20_000, 6_00_000, 30_000], 1, 'Left out depreciation.', 'Depreciation and amortisation expense is a line under Expenses.'),
    line('Other expenses', [5_10_000, 9_00_000, 30_000], 1, 'Left out other expenses.', 'Other expenses is the last line under Expenses.'),
    line('Current tax', [3_30_000, 7_00_000, 40_000], 0, 'Counted the tax on income as an expense line.', 'Tax expense has its own place, below profit before tax.', { key: true }),
    line('Dividend paid during the year', [1_80_000, 5_00_000, 40_000], 0, 'Counted the dividend as an expense.', 'A dividend is a share-out of profit. It is deducted from Surplus in the note on Reserves and Surplus.', { key: true }),
    line('Loss on settling a very large court case, shown as an exceptional item', [4_30_000, 9_00_000, 50_000], 0, 'Added the exceptional item to Expenses.', 'Exceptional items come after the total of expenses, on a line of their own.', { key: true }),
  ],
  result: 'Total expenses',
  hints: ['Which of these lines stand above “Profit before exceptional and extraordinary items and tax”?'],
  explanation: 'The total takes in every line from materials to other expenses. Changes in inventories can be a deduction.',
});

const beforeTax = twoMarks(
  figureTemplate({
    id: 'A73.profit-before-tax',
    conceptId: 'c1',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const revenue = rng.step(80_00_000, 1_50_00_000, 5_00_000);
      const otherIncome = rng.step(1_00_000, 4_00_000, 10_000);
      const expenses = revenue * rng.pick([0.7, 0.72, 0.75, 0.78]);
      const gain = rng.bool();
      const exceptional = rng.step(3_00_000, 7_00_000, 20_000);
      const flood = rng.step(1_10_000, 2_80_000, 10_000);
      const reserve = rng.step(1_50_000, 4_50_000, 30_000);
      const x = profitAndLoss({ revenue, otherIncome, other: expenses, exceptional: gain ? -exceptional : exceptional, extraordinary: flood });
      const word = gain ? 'Exceptional item: profit on sale of a factory building' : 'Exceptional item: cost of closing a depot and paying off its staff';
      return {
        text: `${pickCompany(rng)} has these figures for the year. What is its profit before tax?`,
        tables: rows('Particulars', [['Revenue from operations', revenue], ['Other income', otherIncome], ['Total expenses', expenses], [word, exceptional], ['Extraordinary item: loss in an earthquake', flood], ['Transfer to General Reserve', reserve]]),
        hints: ['Take the lines in the order of the form: total income, expenses, exceptional items, extraordinary items.'],
        working: [
          { title: 'Before exceptional and extraordinary items', text: `${r(revenue)} + ${r(otherIncome)} - ${r(expenses)} = ${r(x.beforeExceptional)}` },
          { title: 'Before extraordinary items', text: `${r(x.beforeExceptional)} ${gain ? '+' : '-'} ${r(exceptional)} = ${r(x.beforeExtraordinary)}` },
          { title: 'Profit before tax', text: `${r(x.beforeExtraordinary)} - ${r(flood)} = ${r(x.beforeTax)}` },
        ],
        explanation: 'Both kinds of item are taken in before tax. A transfer to reserve is a use of profit, and is shown in the note on Reserves and Surplus.',
        answer: x.beforeTax,
        errors: [
          err(x.beforeTax - reserve, 'Deducted the transfer to General Reserve.', 'The transfer changes no profit. It moves a part of Surplus to another reserve.', true),
          err(x.beforeExtraordinary, 'Left out the extraordinary item.', 'It is taken in just before profit before tax.'),
          err(x.beforeExceptional - flood, 'Left out the exceptional item.', 'It is a part of the profit before tax, on a line of its own.'),
          err(x.beforeTax + 2 * (gain ? -exceptional : exceptional), 'Took the exceptional item with the wrong sign.', 'A gain is added and a loss is deducted.'),
          err(x.beforeTax - otherIncome, 'Left out other income.', 'Total income is revenue from operations and other income together.'),
        ],
      };
    },
    check(q) {
      const t = q.prompt.tables?.[0]?.rows ?? [];
      const [gain, loss] = ['Exceptional item: profit on sale of a factory building', 'Exceptional item: cost of closing a depot and paying off its staff'];
      const e = t.some((x) => x[0] === gain) ? val(q, gain as string) : -val(q, loss as string);
      return val(q, 'Revenue from operations') + val(q, 'Other income') - val(q, 'Total expenses') + e - val(q, 'Extraordinary item: loss in an earthquake');
    },
  }),
);

// ---------------------------------------------------------------- c2: revenue and other income

const revenue = listTemplate({
  id: 'A73.revenue-from-operations',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: (who) => `${who} makes and sells kitchen tools. What is its revenue from operations for the year?`,
  show: 6,
  pool: [
    line('Sale of goods, GST included', [40_00_000, 70_00_000, 1_00_000], 1, 'Left out the sale of goods.', 'Sale of products is the first part of revenue from operations.', { always: true }),
    line('GST included in the sales above', [4_10_000, 7_00_000, 30_000], -1, 'Left the GST in revenue.', 'GST is collected for the government, so revenue is stated without it.', { always: true, key: true }),
    line('Repair services to customers, without GST', [2_20_000, 5_00_000, 20_000], 1, 'Left out the repair services.', 'Sale of services is a part of revenue from operations.', { key: true }),
    line('Sale of metal scrap from the factory', [60_000, 1_80_000, 10_000], 1, 'Took the sale of scrap as other income.', 'Scrap arises from the main activity of a manufacturer, so it is other operating revenue.', { key: true }),
    line('Interest on bank deposits', [50_000, 1_50_000, 9000], 0, 'Added interest on deposits.', 'For a company that is not a finance company, interest is other income.', { key: true }),
    line('Profit on sale of an old delivery van', [70_000, 1_90_000, 11_000], 0, 'Added the profit on a van.', 'Selling its vans is not the company’s business. The profit is other income.'),
    line('Dividend on shares held', [40_000, 1_30_000, 7000], 0, 'Added the dividend.', 'A dividend is other income of a manufacturer.'),
  ],
  result: 'Revenue from operations',
  hints: ['Which sums come from what the company does for its living?'],
  explanation: 'Revenue from operations has three parts here: products, services and other operating revenue. It leaves out GST.',
});

const otherIncome = listTemplate({
  id: 'A73.other-income',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: (who) => `${who} makes paper and is not a finance company. What is its “Other income” for the year?`,
  show: 7,
  pool: [
    line('Interest on fixed deposits with a bank', [90_000, 2_40_000, 10_000], 1, 'Left out the interest.', 'Interest is other income of a company that is not a finance company.', { always: true }),
    line('Rent from a floor that is spare for the time being', [1_80_000, 3_60_000, 15_000], 1, 'Left out the rent.', 'Letting a spare floor is not the company’s business, so the rent is other income.', { always: true }),
    line('Property tax and upkeep of that floor', [40_000, 1_10_000, 7000], -1, 'Took the rent in full.', 'Other non-operating income is shown net of the expenses directly due to it.', { always: true, key: true }),
    line('Dividend on shares held', [30_000, 1_20_000, 8000], 1, 'Left out the dividend.', 'Dividend income is a line of other income.'),
    line('Net gain on sale of investments', [45_000, 1_70_000, 9000], 1, 'Left out the gain on investments.', 'The net gain on sale of investments is a line of other income.'),
    line('Sale of waste paper from the mill', [55_000, 1_60_000, 13_000], 0, 'Added the sale of mill waste.', 'It comes out of the main activity, so it is other operating revenue.', { key: true }),
    line('Fees for cutting paper to size for customers', [60_000, 2_00_000, 12_000], 0, 'Added fees for services.', 'Sale of services is a part of revenue from operations.', { key: true }),
    line('Interest charged by suppliers for late payment', [25_000, 80_000, 11_000], 0, 'Deducted interest that the company has to pay.', 'Interest payable is a finance cost. It is not set against income.', { wrongly: -1 }),
  ],
  result: 'Other income',
  hints: ['Take what does not come from making and selling paper, and look for expenses that belong to one of the incomes.'],
  explanation: 'Other income holds interest, dividends, the net gain on investments and other non-operating income, which is shown net of its own expenses.',
});

// ---------------------------------------------------------------- c3: materials and inventories

const materials = listTemplate({
  id: 'A73.cost-of-materials-consumed',
  conceptId: 'c3',
  difficulty: 'easy',
  ask: (who) => `${who} is a manufacturer that also trades in ready-made goods. What is its cost of materials consumed for the year?`,
  show: 7,
  pool: [
    line('Raw materials on 1 April', [2_00_000, 5_00_000, 20_000], 1, 'Left out the opening stock of raw materials.', 'What was in the store on 1 April was available for use.', { always: true }),
    line('Purchases of raw materials', [18_00_000, 32_00_000, 50_000], 1, 'Left out the purchases.', 'Purchases are the main part of what was available.', { always: true }),
    line('Raw materials on 31 March', [1_90_000, 5_20_000, 30_000], -1, 'Did not take off the closing stock.', 'What is still in the store has not been consumed.', { always: true }),
    line('Carriage inwards on raw materials', [30_000, 1_00_000, 7000], 1, 'Left out carriage inwards.', 'Bringing the materials in is a part of their cost.', { key: true, always: true }),
    line('Raw materials returned to suppliers', [25_000, 95_000, 6000], -1, 'Did not take off the returns to suppliers.', 'Goods sent back are no longer purchases.', { key: true }),
    line('Purchases of goods for resale', [3_10_000, 7_00_000, 30_000], 0, 'Added goods bought for resale.', 'They have a line of their own: Purchases of Stock-in-Trade.', { key: true, always: true }),
    line('Carriage outwards', [40_000, 1_20_000, 11_000], 0, 'Added carriage outwards.', 'Carriage on sales is one of the other expenses.', { key: true }),
    line('Factory wages', [4_40_000, 8_00_000, 40_000], 0, 'Added the wages.', 'Wages are employee benefits expense, even for factory work.'),
  ],
  result: 'Cost of materials consumed',
  hints: ['Think only of raw materials: what was there, what came in, what went back, and what is left.'],
  explanation: 'The line covers materials that went into the company’s own products. Wages are not in it, because expenses are grouped by nature.',
});

const STOCKS = ['Raw materials', 'Work-in-progress', 'Finished goods', 'Stock-in-trade'] as const;
const changes = twoMarks(
  computedTextTemplate({
    id: 'A73.changes-in-inventories',
    conceptId: 'c3',
    difficulty: 'medium',
    build(rng) {
      const open = STOCKS.map(() => rng.step(1_00_000, 6_00_000, 10_000));
      const close = open.map((x) => x + rng.pick([-1, 1]) * rng.step(20_000, 90_000, 10_000));
      const d = open.map((x, i) => x - (close[i] as number)) as [number, number, number, number];
      const say = (n: number) => either(n, 'Added to expenses:', 'Deducted from expenses:');
      const answer = d[1] + d[2] + d[3];
      const all = answer + d[0];
      const usable = [answer, all, d[1] + d[2]];
      if (usable.some((x) => x === 0) || new Set(usable.map(Math.abs)).size < 3) return null;
      return {
        text: `The inventories of ${pickCompany(rng)} are given below. What figure stands on the line “Changes in inventories of finished goods, work-in-progress and Stock-in-Trade”, and how does it act on total expenses?`,
        tables: [table(['Inventory', '1 April', '31 March'], STOCKS.map((s, i) => [s, r(open[i] as number), r(close[i] as number)]))],
        hints: ['Three of the four kinds belong to this line. Take opening less closing.'],
        working: [
          { title: 'Opening, three kinds', text: `${open.slice(1).map(r).join(' + ')} = ${r(open[1]! + open[2]! + open[3]!)}` },
          { title: 'Closing, three kinds', text: `${close.slice(1).map(r).join(' + ')} = ${r(close[1]! + close[2]! + close[3]!)}` },
          { title: 'Change', text: answer > 0 ? `Stocks fell by ${r(answer)}, so more cost is met by this year’s sales.` : `Stocks rose by ${r(-answer)}, so that much cost is carried forward.` },
        ],
        explanation: 'Opening less closing. A fall in these stocks is an expense and a rise is a deduction. Raw materials are dealt with in cost of materials consumed.',
        correct: say(answer),
        errors: [
          err(say(-answer), 'Took the change the wrong way round.', 'The line is opening less closing, because the cost of goods used from stock is an expense.', true),
          err(say(all), 'Counted raw materials as well.', 'Raw materials are already in cost of materials consumed.'),
          err(say(-all), 'Counted raw materials, and took the change the wrong way round.', 'Raw materials are already in cost of materials consumed, and the line is opening less closing.'),
        ],
      };
    },
    check(q) {
      const [o, c] = [1, 2].map((col) => STOCKS.slice(1).reduce((s, l) => s + val(q, l, col), 0)) as [number, number];
      return either(o - c, 'Added to expenses:', 'Deducted from expenses:');
    },
  }),
);

// ---------------------------------------------------------------- c4: staff, finance and other expenses

const staff = twoMarks(
  figureTemplate({
    id: 'A73.employee-benefits-expense',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const net = rng.step(18_00_000, 30_00_000, 50_000);
      const own = rng.step(1_60_000, 2_80_000, 10_000);
      const firm = own;
      const [o, c] = [rng.step(60_000, 1_40_000, 10_000), rng.step(1_50_000, 2_30_000, 10_000)];
      const welfare = rng.step(40_000, 1_20_000, 4000);
      const fees = rng.step(45_000, 1_35_000, 6000);
      const salaries = net + own + c - o;
      const answer = salaries + firm + welfare;
      if (fees === welfare) return null;
      return {
        text: `Find the employee benefits expense of ${pickCompany(rng)} for the year.`,
        tables: rows('Particulars', [
          ['Salaries paid, after deducting the employees’ own share of provident fund', net],
          ['Employees’ own share of provident fund, deducted from salaries', own],
          ['Employer’s share of provident fund', firm],
          ['Salaries outstanding on 1 April', o],
          ['Salaries outstanding on 31 March', c],
          ['Running a canteen for the staff', welfare],
          ['Sitting fees of part-time directors for board meetings', fees],
        ]),
        conventions: ['Salaries paid include those outstanding on 1 April.'],
        hints: ['First find the full salaries of the year, before any deduction.', 'Whose money is each share of the provident fund?'],
        working: [
          { title: 'Salaries earned in the year', text: `${r(net)} + ${r(own)} + ${r(c)} - ${r(o)} = ${r(salaries)}` },
          { title: 'Employer’s provident fund and staff welfare', text: `${r(firm)} + ${r(welfare)} = ${r(firm + welfare)}` },
          { title: 'Employee benefits expense', text: `${r(salaries)} + ${r(firm + welfare)} = ${r(answer)}` },
        ],
        explanation: 'The employees’ share comes out of their own salaries, so it is added back to the net payment. Sitting fees go to directors who are not employees, and are other expenses.',
        answer,
        errors: [
          err(answer - own, 'Took the net payment as the salaries.', 'The share deducted from salaries has been earned by the staff and is a cost.', true),
          err(answer + fees, 'Added the sitting fees.', 'Directors who only attend board meetings are not employees. Their fees are other expenses.'),
          err(answer + 2 * (o - c), 'Turned the two outstanding sums round.', 'What is owed at the end is added, and what was owed at the start is taken off.'),
          err(answer - welfare, 'Left out the canteen.', 'Staff welfare is one of the parts of this line.'),
          err(answer + o, 'Did not take off last year’s salaries.', 'They were paid this year, but they are a cost of last year.'),
        ],
      };
    },
    check: (q) => {
      const v = (l: string) => val(q, l);
      return v('Salaries paid, after deducting the employees’ own share of provident fund') + v('Employees’ own share of provident fund, deducted from salaries') + v('Employer’s share of provident fund') + v('Salaries outstanding on 31 March') - v('Salaries outstanding on 1 April') + v('Running a canteen for the staff');
    },
  }),
);

const STARTS = [['1 July 2026', 9], ['1 August 2026', 8], ['1 October 2026', 6], ['1 December 2026', 4]] as const;
const finance = twoMarks(
  figureTemplate({
    id: 'A73.finance-costs',
    conceptId: 'c4',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const [day, months] = rng.pick(STARTS);
      const rate = rng.pick([9, 10, 12]);
      const debentures = rng.step(20_00_000, 60_00_000, 2_00_000);
      const accrued = (debentures * rate * months) / 1200;
      const loan = rng.step(1_10_000, 3_20_000, 10_000);
      const fee = rng.step(20_000, 75_000, 5000);
      const charges = rng.step(12_000, 40_000, 3000);
      const answer = accrued + loan + fee;
      return {
        text: `${pickCompany(rng)} issued ${rate}% debentures of ${r(debentures)} at par on ${day}. The first interest is payable a year later, and nothing has been recorded for it. The books also show the sums below. What are the finance costs for the year ended 31 March 2027?`,
        tables: rows('Paid during the year', [['Interest on a bank loan', loan], ['Commitment and guarantee charges on that loan', fee], ['Bank’s charges for collecting cheques', charges]]),
        hints: ['Interest is a cost of the months for which the money was used, paid or not.'],
        working: [
          { title: 'Interest on debentures', text: `${r(debentures)} × ${rate}% × ${months} ÷ 12 = ${r(accrued)}` },
          { title: 'Other borrowing costs', text: `Commitment and guarantee charges of ${r(fee)}` },
          { title: 'Finance costs', text: `${r(accrued)} + ${r(loan)} + ${r(fee)} = ${r(answer)}` },
        ],
        explanation: 'Finance costs are interest and the other costs of borrowing. Charges for collecting cheques are a cost of banking and not of borrowing, so they are other expenses.',
        answer,
        errors: [
          err(loan + fee, 'Left out interest that is not yet payable.', 'The debentures were in use for a part of the year, so their interest for those months is a cost.', true),
          err((debentures * rate) / 100 + loan + fee, 'Took interest for a whole year.', `The debentures were issued on ${day}.`),
          err(answer + charges, 'Added the charges for collecting cheques.', 'They have nothing to do with borrowing.'),
          err(accrued + loan, 'Left out the commitment and guarantee charges.', 'They are other borrowing costs, the second part of finance costs.'),
        ],
      };
    },
    check(q) {
      const months = STARTS.find(([d]) => q.prompt.text.includes(d))?.[1] ?? NaN;
      return (after(q, 'debentures of') * (percents(q)[0] as number) * months) / 1200 + val(q, 'Interest on a bank loan') + val(q, 'Commitment and guarantee charges on that loan');
    },
  }),
);

const otherExpenses = twoMarks(
  figureTemplate({
    id: 'A73.other-expenses',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const month = rng.step(20_000, 45_000, 1000);
      const rent = month * 11;
      const premium = rng.step(36_000, 96_000, 12_000);
      const start = rng.pick([['1 July 2026', 9], ['1 October 2026', 6], ['1 January 2027', 3]] as const);
      const ahead = (premium * (12 - start[1])) / 12;
      const audit = rng.step(60_000, 1_40_000, 10_000);
      const power = rng.step(1_50_000, 3_50_000, 13_000);
      const loss = rng.step(20_000, 80_000, 7000);
      const interest = rng.step(50_000, 1_60_000, 11_000);
      const answer = month * 12 + premium - ahead + audit + power + loss;
      return {
        text: `The trial balance of ${pickCompany(rng)} on 31 March 2027 has the debits below. Rent for March 2027 is unpaid. The insurance premium is for a year from ${start[0]}. What is the amount of “Other expenses”?`,
        tables: rows('Debit balances', [['Rent, for eleven months', rent], ['Insurance premium', premium], ['Payment to the auditor', audit], ['Power and fuel', power], ['Loss on sale of an old machine', loss], ['Interest on overdraft', interest]]),
        hints: ['Bring rent and insurance to the cost of twelve months to 31 March 2027.', 'One of the six has a line of its own on the face of the statement.'],
        working: [
          { title: 'Rent', text: `${r(rent)} ÷ 11 = ${r(month)} a month. For twelve months: ${r(month * 12)}` },
          { title: 'Insurance', text: `${r(premium)} × ${start[1]} ÷ 12 = ${r(premium - ahead)}. The rest is prepaid.` },
          { title: 'Other expenses', text: `${r(month * 12)} + ${r(premium - ahead)} + ${r(audit)} + ${r(power)} + ${r(loss)} = ${r(answer)}` },
        ],
        explanation: 'Interest on overdraft is a finance cost. What is left, with rent and insurance brought to the year’s cost, is other expenses.',
        answer,
        errors: [
          err(answer + ahead, 'Charged the whole premium.', 'The part for the months after 31 March 2027 is prepaid.', true),
          err(answer - month, 'Left out the unpaid rent of March.', 'The company used the premises in March, so that month’s rent is a cost.'),
          err(answer + interest, 'Added the interest on overdraft.', 'It is a finance cost, which has its own line.'),
          err(answer - loss, 'Left out the loss on the machine.', 'A loss of an ordinary size on selling an asset is one of the other expenses.'),
          err(answer - audit, 'Left out the payment to the auditor.', 'It is one of the other expenses, with a note that splits it.'),
        ],
      };
    },
    check(q) {
      const months = q.prompt.text.includes('from 1 July 2026') ? 9 : q.prompt.text.includes('from 1 October 2026') ? 6 : 3;
      return (val(q, 'Rent, for eleven months') * 12) / 11 + (val(q, 'Insurance premium') * months) / 12 + val(q, 'Payment to the auditor') + val(q, 'Power and fuel') + val(q, 'Loss on sale of an old machine');
    },
  }),
);

// ---------------------------------------------------------------- c5: the limit for a separate line

const limit = twoMarks(
  figureTemplate({
    id: 'A73.limit-for-a-separate-line',
    conceptId: 'c5',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const small = rng.bool();
      const revenue = small ? rng.step(40_00_000, 90_00_000, 1_00_000) : rng.step(1_20_00_000, 6_00_00_000, 5_00_000);
      const extra = revenue * rng.pick([0.05, 0.08, 0.1]);
      const one = revenue / 100;
      const answer = separateItemLimit(revenue);
      return {
        text: `${pickCompany(rng)} has revenue from operations of ${r(revenue)} and other income of ${r(extra)}. Above what amount must an item of expense be shown separately in the notes?`,
        hints: ['There are two tests. Which of the two amounts is higher?'],
        working: [
          { title: '1% of revenue from operations', text: `${r(revenue)} × 1% = ${r(one)}` },
          { title: 'The fixed amount', text: r(1_00_000) },
          { title: 'Whichever is higher', text: r(answer) },
        ],
        explanation: 'An item above 1% of revenue from operations or ₹ 1,00,000, whichever is higher, is shown separately. Other income does not count in the 1%.',
        answer,
        errors: [
          err(Math.min(one, 1_00_000), 'Took the lower of the two amounts.', 'The rule says whichever is higher.', true),
          err(one + 1_00_000, 'Added the two amounts.', 'Each is a test by itself, and the higher one counts.'),
          err((revenue + extra) / 100, 'Took 1% of total income.', 'The 1% is of revenue from operations.'),
          err(one / 2, 'Took half of 1% of revenue.', 'The rule speaks of one per cent of revenue from operations.'),
          err(5 * one, 'Took 5% of revenue.', 'The rule speaks of one per cent. The figure of 5% belongs to the list of large shareholders.'),
        ],
      };
    },
    check: (q) => Math.max(after(q, 'operations of') / 100, 1_00_000),
  }),
);

// ---------------------------------------------------------------- c6: tax

const YEARS = [['2025-26', '2026-27'], ['2024-25', '2026-27']] as const;
const provisionResult = twoMarks(
  computedTextTemplate({
    id: 'A73.tax-of-an-earlier-year',
    conceptId: 'c6',
    difficulty: 'easy',
    build(rng) {
      const [old, now] = rng.pick(YEARS);
      const provision = rng.step(6_00_000, 15_00_000, 25_000);
      const gap = rng.pick([-1, 1]) * rng.step(20_000, 80_000, 5000);
      const assessed = provision + gap;
      const paid = assessed + rng.pick([-1, 1]) * rng.step(90_000, 1_60_000, 10_000);
      const say = (n: number) => either(n, 'A further charge of', 'A credit of');
      const other = assessed - paid;
      const { short } = settleTax({ provision, assessed, paid });
      return {
        text: `For ${old}, ${pickCompany(rng)} made a provision for tax of ${r(provision)} and paid advance tax of ${r(paid)}. In ${now} the assessment for ${old} was completed at ${r(assessed)}, and the company accepts it. What does this bring to the tax expense of ${now}?`,
        hints: ['How much was charged against profit for that year, and how much should it have been?'],
        working: [
          { title: 'Tax assessed less provision', text: `${r(assessed)} and ${r(provision)} differ by ${r(Math.abs(short))}.` },
          { title: 'Direction', text: short > 0 ? 'The provision was too small, so the rest is charged now.' : 'The provision was too large, so the excess is written back now.' },
        ],
        explanation: 'Advance tax is a payment. It decides what is still to be paid or refunded, and not what is charged to profit.',
        correct: say(short),
        errors: [
          err(say(-short), 'Took the difference the wrong way round.', 'Too small a provision leads to a charge, and too large a one to a credit.', true),
          err(say(other), 'Compared the assessment with the advance tax.', `That gives what is still ${other > 0 ? 'to be paid' : 'to be refunded'}.`),
          err(say(provision - paid), 'Compared the provision with the advance tax.', 'Neither of the two is the final tax of the year.'),
          err(say(assessed), 'Charged the whole assessed tax again.', 'The provision was charged in the earlier year. Only the difference is left.'),
        ],
      };
    },
    check: (q) => either(after(q, 'completed at') - after(q, 'provision for tax of'), 'A further charge of', 'A credit of'),
  }),
);

const taxExpense = twoMarks(
  figureTemplate({
    id: 'A73.tax-expense-for-the-year',
    conceptId: 'c6',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const current = rng.step(8_00_000, 20_00_000, 50_000);
      const old = rng.step(5_00_000, 12_00_000, 50_000);
      const gap = rng.pick([-1, 1]) * rng.step(30_000, 90_000, 10_000);
      const [dtl0, move] = [rng.step(2_00_000, 5_00_000, 20_000), rng.pick([-1, 1]) * rng.step(40_000, 1_30_000, 15_000)];
      const advance = current - rng.step(1_10_000, 2_50_000, 20_000);
      const answer = current + gap + move;
      if (gap === move || gap === -move) return null;
      return {
        text: `${pickCompany(rng)} gives these figures. What is the total tax expense in the Statement of Profit and Loss for 2026-27?`,
        tables: rows('Particulars', [
          ['Current tax for 2026-27', current],
          ['Advance tax paid for 2026-27', advance],
          ['Provision made in 2025-26 for the tax of that year', old],
          ['Tax for 2025-26 as assessed in 2026-27', old + gap],
          ['Deferred tax liability on 1 April 2026', dtl0],
          ['Deferred tax liability on 31 March 2027', dtl0 + move],
        ]),
        hints: ['Tax expense has three parts here: this year’s tax, the correction of last year’s, and the change in deferred tax.'],
        working: [
          { title: 'Tax of the earlier year', text: `${r(old + gap)} against a provision of ${r(old)}: ${gap > 0 ? `${r(gap)} more to charge` : `${r(-gap)} to write back`}` },
          { title: 'Deferred tax', text: `The liability ${move > 0 ? `rose by ${r(move)}, a charge` : `fell by ${r(-move)}, a credit`}` },
          { title: 'Tax expense', text: `${r(current)} ${gap > 0 ? '+' : '-'} ${r(Math.abs(gap))} ${move > 0 ? '+' : '-'} ${r(Math.abs(move))} = ${r(answer)}` },
        ],
        explanation: 'Advance tax is set against the liability in the Balance Sheet. It does not change the expense.',
        answer,
        errors: [
          err(answer - 2 * move, 'Took the change in deferred tax with the wrong sign.', 'A rise in a deferred tax liability is a charge, and a fall is a credit.', true),
          err(answer - 2 * gap, 'Took the correction of last year with the wrong sign.', 'A short provision is charged and an excess is written back.'),
          err(current, 'Stopped at current tax.', 'The correction of last year’s tax and deferred tax are parts of tax expense.'),
          err(answer + dtl0, 'Charged the opening deferred tax liability again.', 'It was built up by charges in earlier years. Only the change is of this year.'),
          err(answer - gap, 'Left out the tax of the earlier year.', 'The difference comes to light this year, so it is a part of this year’s tax expense.'),
        ],
      };
    },
    check: (q) =>
      val(q, 'Current tax for 2026-27') + val(q, 'Tax for 2025-26 as assessed in 2026-27') - val(q, 'Provision made in 2025-26 for the tax of that year') + val(q, 'Deferred tax liability on 31 March 2027') - val(q, 'Deferred tax liability on 1 April 2026'),
  }),
);

const periodProfit = twoMarks(
  figureTemplate({
    id: 'A73.profit-after-both-taxes',
    conceptId: 'c6',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const rate = rng.pick([25, 30]);
      const before = rng.step(30_00_000, 70_00_000, 1_00_000);
      const penalty = rng.step(1_00_000, 4_00_000, 20_000);
      const books = rng.step(6_00_000, 9_00_000, 20_000);
      const law = books + rng.step(2_00_000, 5_00_000, 20_000);
      const taxable = before + penalty + books - law;
      const current = (taxable * rate) / 100;
      const deferred = ((law - books) * rate) / 100;
      const answer = before - current - deferred;
      return {
        text: `${pickCompany(rng)} has a profit before tax of ${r(before)} for the year, after charging a penalty of ${r(penalty)} that is not allowed for tax. Depreciation is ${r(books)} in the books and ${r(law)} for tax. What is the profit for the year after current and deferred tax?`,
        conventions: [`The tax rate is ${rate}%. The difference in depreciation is a timing difference, and there are no others.`],
        hints: ['Find taxable profit first.', 'The larger deduction for tax now means more tax later.'],
        working: [
          { title: 'Taxable profit', text: `${r(before)} + ${r(penalty)} + ${r(books)} - ${r(law)} = ${r(taxable)}` },
          { title: `Current tax at ${rate}%`, text: r(current) },
          { title: 'Deferred tax', text: `(${r(law)} - ${r(books)}) × ${rate}% = ${r(deferred)}, a charge` },
          { title: 'Profit for the year', text: `${r(before)} - ${r(current)} - ${r(deferred)} = ${r(answer)}` },
        ],
        explanation: 'The penalty never becomes a deduction, so it raises the tax for good. The difference in depreciation only moves tax from this year to later years.',
        answer,
        errors: [
          err(before - current, 'Stopped at current tax.', 'The tax put off by the larger deduction is charged as deferred tax.', true),
          err(before - current + deferred, 'Took deferred tax as a credit.', 'More depreciation for tax than in the books gives a deferred tax liability, and so a charge.'),
          err((before * (100 - rate)) / 100, 'Applied the rate to the profit in the books.', 'The penalty is not allowed, so more than that is taxed.'),
          err(answer - penalty, 'Deducted the penalty again.', 'It has already been charged in arriving at the profit given.'),
          err((before * (100 - rate)) / 100 - deferred, 'Charged deferred tax on top of tax on the whole book profit.', 'Current tax is worked on taxable profit, which is already lower by the extra depreciation.'),
        ],
      };
    },
    check(q) {
      const [before, penalty] = [after(q, 'before tax of'), after(q, 'penalty of')];
      const rate = Number(/tax rate is (\d+)%/.exec(q.conventions.join(' '))?.[1]) / 100;
      return before - (before + penalty) * rate;
    },
  }),
);

// ---------------------------------------------------------------- c7: managerial remuneration

const BOARDS = [
  { text: 'It has one managing director and no other whole-time director or manager. Without a special resolution, what is the most it may pay to the managing director for the year?', pick: 'managers', managers: 1 },
  { text: 'It has a managing director and two whole-time directors. Without a special resolution, what is the most it may pay to these three together for the year?', pick: 'managers', managers: 3 },
  { text: 'It has a managing director. Its other directors are neither managing nor whole-time directors. Without a special resolution, what is the most it may pay to these others together for the year?', pick: 'others', managers: 1 },
  { text: 'It has no managing director, whole-time director or manager. Without a special resolution, what is the most it may pay to its directors together for the year?', pick: 'others', managers: 0 },
] as const;
const mostPaid = twoMarks(
  figureTemplate({
    id: 'A73.most-that-may-be-paid-to-directors',
    conceptId: 'c7',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const board = rng.pick(BOARDS);
      const profit = rng.step(4_00_00_000, 12_00_00_000, 10_00_000);
      const answer = remunerationLimits(profit, board.managers)[board.pick];
      const rate = Math.round((answer / profit) * 100);
      const reasons: Record<number, string> = {
        1: 'The limit of 1% is for other directors of a company that has a managing or whole-time director or a manager.',
        3: 'The limit of 3% is for the directors of a company that has no managing or whole-time director or manager.',
        5: 'The limit of 5% is for one managing or whole-time director or manager.',
        10: 'The limit of 10% is for two or more managing or whole-time directors and a manager together.',
        11: 'The limit of 11% is for all directors and the manager together.',
      };
      const near = { 1: 3, 3: 1, 5: 10, 10: 5 }[rate] as number;
      return {
        text: `The net profits of ${pickCompany(rng)}, a public company, are ${r(profit)} as computed for managerial remuneration. ${board.text}`,
        conventions: ['Sitting fees are left out of the question. The profits are adequate, and the articles set no lower limit.'],
        hints: ['The limit depends on who is on the board as well as on who is paid.'],
        working: [
          { title: 'The limit that applies', text: `${reasons[rate]}` },
          { title: 'Amount', text: `${r(profit)} × ${rate}% = ${r(answer)}` },
        ],
        explanation: `${rate}% applies here. More than that needs a special resolution, and the overall limit for all directors and the manager is 11%.`,
        answer,
        errors: [1, 3, 5, 10, 11].filter((x) => x !== rate).map((x) => err((profit * x) / 100, `Applied the limit of ${x}%.`, reasons[x] as string, x === near ? true : undefined)),
      };
    },
    check(q) {
      const rate = q.prompt.text.includes('two whole-time directors') ? 10 : q.prompt.text.includes('one managing director') ? 5 : q.prompt.text.includes('no managing director') ? 3 : 1;
      return (after(q, 'a public company, are') * rate) / 100;
    },
  }),
);

const profit198 = twoMarks(
  figureTemplate({
    id: 'A73.net-profit-for-managerial-remuneration',
    conceptId: 'c7',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const afterTax = rng.step(1_20_00_000, 3_00_00_000, 5_00_000);
      const tax = rng.step(40_00_000, 90_00_000, 2_00_000);
      const remuneration = rng.step(12_00_000, 24_00_000, 1_00_000);
      const voluntary = rng.step(5_00_000, 9_50_000, 50_000);
      const cost = rng.step(30_00_000, 50_00_000, 1_00_000);
      const wdv = cost - rng.step(10_00_000, 18_00_000, 1_00_000);
      const above = rng.step(3_00_000, 8_00_000, 1_00_000) + 20_000;
      const sold = cost + above;
      const answer = section198Profit({ afterTax, tax, remuneration, voluntary, aboveCost: above });
      return {
        text: `${pickCompany(rng)}, a public company, has a profit after tax of ${r(afterTax)}. It was arrived at after the items below. The profit on the building was credited in full. What is the net profit for working out the limits on managerial remuneration?`,
        tables: rows('Item', [['Income tax charged', tax], ['Directors’ remuneration charged', remuneration], ['Compensation paid by choice, with no legal duty, and charged', voluntary], ['Office building sold for', sold], ['Its original cost', cost], ['Its written down value on the day of sale', wdv]]),
        hints: ['Start from profit after tax, and add back what this calculation does not deduct.', 'Of the profit on the building, only the part up to original cost counts.'],
        working: [
          { title: 'Add back', text: `${r(tax)} + ${r(remuneration)} + ${r(voluntary)} = ${r(tax + remuneration + voluntary)}` },
          { title: 'Profit on the building that does not count', text: `${r(sold)} - ${r(cost)} = ${r(above)}` },
          { title: 'Net profit', text: `${r(afterTax)} + ${r(tax + remuneration + voluntary)} - ${r(above)} = ${r(answer)}` },
        ],
        explanation: 'Income tax, voluntary payments and directors’ remuneration are not deducted. The excess of the sale price over original cost is a capital profit, for which no credit is given.',
        answer,
        errors: [
          err(answer + above - (sold - wdv), 'Took out the whole profit on the building.', 'Credit is given for the part between written down value and original cost, which only gives back past depreciation.', true),
          err(answer + above, 'Left the whole profit on the building in.', 'The sale price above original cost is a capital profit.'),
          err(answer - tax, 'Did not add back income tax.', 'The limits are worked on profit before income tax.'),
          err(answer - remuneration, 'Did not add back directors’ remuneration.', 'The profit is taken before the remuneration that it limits.'),
          err(answer - voluntary, 'Left the voluntary compensation deducted.', 'Only compensation due under a legal liability is deducted.'),
        ],
      };
    },
    check: (q) =>
      after(q, 'profit after tax of') + val(q, 'Income tax charged') + val(q, 'Directors’ remuneration charged') + val(q, 'Compensation paid by choice, with no legal duty, and charged') - (val(q, 'Office building sold for') - val(q, 'Its original cost')),
  }),
);

const commission = twoMarks(
  figureTemplate({
    id: 'A73.commission-after-charging-it',
    conceptId: 'c7',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const rate = rng.pick([4, 5]);
      const answer0 = rate * rng.step(1_00_000, 3_00_000, 5000);
      const profit = (answer0 / rate) * (100 + rate);
      const paid = Math.round(answer0 * rng.pick([0.3, 0.4, 0.45])) - (Math.round(answer0 * 0.1) % 1000);
      const advance = Math.round(paid / 1000) * 1000;
      const due = commissionAfterItself(profit, rate);
      const answer = due - advance;
      return {
        text: `The managing director of ${pickCompany(rng)} is paid only a commission, which is ${rate}% of the net profits left after charging the commission. The net profits before charging it are ${r(profit)}. A sum of ${r(advance)} was paid during the year on account. How much is still payable on 31 March?`,
        conventions: ['The net profits are those computed for managerial remuneration.'],
        hints: ['If the profit after the commission is 100, what is it before the commission?'],
        working: [
          { title: 'Commission', text: `${r(profit)} × ${rate} ÷ ${100 + rate} = ${r(due)}` },
          { title: 'Still payable', text: `${r(due)} - ${r(advance)} = ${r(answer)}` },
        ],
        explanation: `The commission is ${rate} parts for every 100 parts of what is left, so it is ${rate} out of ${100 + rate} of the profit before it.`,
        answer,
        errors: [
          err((profit * rate) / 100 - advance, `Took ${rate}% of the profit before the commission.`, 'The rate applies to what is left after the commission.', true),
          err(((profit - advance) * rate) / (100 + rate) - advance, 'Took the sum paid on account off the profit first.', 'A payment on account is not an expense. It is set against the commission due.'),
          err(due, 'Did not take off what was paid on account.', 'Only the rest is payable.'),
          err((profit * rate) / (100 - rate) - advance, `Divided by ${100 - rate}.`, `The profit before the commission is ${100 + rate} parts, and not ${100 - rate}.`),
        ],
      };
    },
    check(q) {
      const rate = percents(q)[0] as number;
      return (after(q, 'before charging it are') * rate) / (100 + rate) - after(q, 'A sum of');
    },
  }),
);

export const figureTemplates: Template[] = [totalExpenses, beforeTax, revenue, otherIncome, materials, changes, staff, finance, otherExpenses, limit, provisionResult, taxExpense, periodProfit, mostPaid, profit198, commission];
