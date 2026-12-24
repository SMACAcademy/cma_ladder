/**
 * C45 Flexible, functional and master budgets: the topic pack. Budgets with steps, a change in profit split between
 * activity and the rest, functional budgets as a chain, the master budget, and activity-based, rolling, zero-based,
 * programme and outcome budgets. One firm carries the figures from the sales budget to the balance sheet.
 */
import { toSupply } from '@/engine/costing/budget';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C45';

const concepts: Concept[] = [
  { id: 'c1', title: 'Flexible budgets with steps', oneLiner: 'Some costs neither stay nor follow output: they jump when a limit is passed.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Budget, flexed budget and result', oneLiner: 'The first step shows the effect of activity, the second the effect of prices and costs.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Sales and selling cost budgets', oneLiner: 'Units and prices by product, area and month, with the costs that follow sales.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'From production to purchases', oneLiner: 'Each stock on the way moves the figure that is passed down the chain.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Labour, plant and overhead budgets', oneLiner: 'Hours needed against hours that can be had, and what the gap costs.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The master budget', oneLiner: 'A budgeted income statement and balance sheet, built from all the other budgets.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Activity-based budgets', oneLiner: 'Overheads are planned by the work that causes them.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Other ways of budgeting', oneLiner: 'Rolling, zero-based, performance, programme and outcome budgets each answer a different problem.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Palash Lamps, a quarter. */
export const Q = {
  sales: 5000, price: 400, openGoods: 600, closeGoods: 1000, kg: 2, kgPrice: 50, openKg: 1800, closeKg: 2000,
  hours: 2, wage: 60, voHour: 15, fixed: 270_000, selling: 200_000, dep: 40_000,
} as const;
/** The balance sheet at the start: finished goods stand at the same budgeted cost. */
export const START = { assets: 900_000, debtors: 250_000, creditors: 100_000, cash: 158_000, capital: 1_000_000 } as const;
export const END = { debtors: 400_000, creditors: 150_000 } as const;
export const MADE = toSupply(Q.sales, Q.openGoods, Q.closeGoods);
export const BUY = toSupply(MADE * Q.kg, Q.openKg, Q.closeKg);
export const UNIT = Q.kg * Q.kgPrice + Q.hours * Q.wage + Q.hours * Q.voHour + Q.fixed / MADE;
export const PROFIT = Q.sales * (Q.price - UNIT) - Q.selling;
export const RESERVES = START.assets + START.debtors + START.cash + Q.openGoods * UNIT + Q.openKg * Q.kgPrice - START.creditors - START.capital;
export const CASH =
  START.cash + START.debtors + Q.sales * Q.price - END.debtors - (START.creditors + BUY * Q.kgPrice - END.creditors) - MADE * Q.hours * (Q.wage + Q.voHour) - (Q.fixed - Q.dep) - Q.selling;
/** One month of a flexible budget: 1,800 lamps planned, 2,000 made and sold. */
export const M = { planned: 1800, made: 2000, contribution: 150, fixed: 156_000, actual: 132_000 } as const;
const plan = M.planned * M.contribution - M.fixed;
const flexed = M.made * M.contribution - M.fixed;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The works manager of Palash Lamps says: “We planned a profit of ₹ 1,14,000 and made ₹ 1,32,000. My costs must have been ₹ 18,000 better than planned.” The flexed budget shows ₹ 1,44,000. What is the right reply?',
    hints: ['What did the 200 extra lamps add?', 'What should 2,000 lamps have earned?'],
    working: 'Activity: 1,44,000 − 1,14,000 = 30,000 favourable. Prices and costs: 1,32,000 − 1,44,000 = 12,000 adverse. Together 18,000 favourable.',
    explanation: 'The 200 extra lamps added ₹ 30,000. Prices and costs then took ₹ 12,000 away.',
    choices: [
      ['The manager is right, as the profit is above the plan', 'Compared budget and result for different numbers of lamps.', 'More lamps were sold. That alone should have added ₹ 30,000.', 'key'],
      ['Costs were ₹ 30,000 better than planned', 'Took the effect of activity for a saving.', 'It comes from 200 more lamps at a contribution of ₹ 150.'],
      'Prices and costs were ₹ 12,000 worse than they should have been',
      ['Nothing can be said before the fixed costs are known', 'Overlooked the flexed budget.', 'It holds the fixed costs already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The cash budget of Palash Lamps ends at ₹ 2,28,000, but the budgeted balance sheet needs ₹ 2,68,000 of cash to make both sides equal. The difference is ₹ 40,000. Which slip in the cash budget explains it?',
    hints: ['Which cost of ₹ 40,000 never leaves the bank?'],
    working: 'The fixed works overheads of ₹ 2,70,000 hold ₹ 40,000 of depreciation. Only ₹ 2,30,000 is paid.',
    explanation: 'Depreciation was treated as a payment. It lowers the profit and the machines, and not the cash.',
    choices: [
      ['The sales of the quarter were left out', 'Did not look at the size.', 'That would make a difference of many lakhs.'],
      'Depreciation was treated as a payment',
      ['The closing stock of lamps was left out', 'Took a stock for a flow of cash.', 'Stock does not stand in a cash budget at all.'],
      ['The profit was not added to the cash', 'Mixed profit with cash.', 'A cash budget lists receipts and payments and not the profit.', 'key'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three columns instead of two**',
      `Palash Lamps planned to make and sell ${n(M.planned)} lamps in June, with a contribution of ${r(M.contribution)} each and fixed costs of ${r(M.fixed)}: a profit of ${r(plan)}. It made and sold ${n(M.made)} and earned ${r(M.actual)}. Is that good?`,
      '',
      `Put a **flexed budget** between the two. For ${n(M.made)} lamps the budget allows ${n(M.made)} × ${r(M.contribution)} − ${r(M.fixed)} = ${r(flexed)}. The way from plan to result now has two steps: ${r(flexed - plan)} favourable through **activity**, and ${r(flexed - M.actual)} adverse through **prices and costs**. The two concern different people.`,
      '',
      '**Costs that jump**',
      'You know fixed, variable and semi-variable costs from Paper 8. Many real costs are **steps**: one supervisor for each shift, one more shed beyond a certain output. A question may say “constant from 40% to 70% of capacity, 10% more up to 85%”. Find the range first and then use its figure for the whole range. Do not spread the step over the units.',
      '',
      'Watch the words of the second step. “15% above the figure at 50%” is clear. “A **further** increase of 5% beyond 85%” usually means 5% of the same first figure, so the cost stands 10% + 5% = 15% above it, and not 110% × 105%. If the question does not say it, write it down as your assumption.',
      '',
      'Steps have a sting. If a shed for ₹ 60,000 is needed beyond 6,000 lamps, the first 400 lamps above that limit (₹ 60,000 ÷ ₹ 150) only pay the rent. A budget of 6,200 lamps earns **less** than one of 6,000.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The chain of functional budgets',
    steps: [
      { title: 'Sales', md: `Units × price, by product, area and month. For the quarter: ${n(Q.sales)} × ${r(Q.price)} = ${r(Q.sales * Q.price)}. Apply growth to units and changes to prices one after the other. Commission, carriage and campaigns follow in the selling cost budget.` },
      { title: 'Production', md: `Sales + closing stock − opening stock = ${n(Q.sales)} + ${n(Q.closeGoods)} − ${n(Q.openGoods)} = ${n(MADE)} lamps.` },
      { title: 'Material', md: `Usage ${n(MADE)} × ${Q.kg} kg = ${n(MADE * Q.kg)} kg. Purchases ${n(MADE * Q.kg)} + ${n(Q.closeKg)} − ${n(Q.openKg)} = ${n(BUY)} kg at ${r(Q.kgPrice)}: ${r(BUY * Q.kgPrice)}. If material is lost on the way, divide by the part that is left. If two products share a material, add their needs first.` },
      { title: 'Labour and plant', md: `${n(MADE)} × ${Q.hours} = ${n(MADE * Q.hours)} hours at ${r(Q.wage)}: ${r(MADE * Q.hours * Q.wage)}. Compare the hours with those that people and machines can give. A gap means overtime, a second shift, buying in, or a smaller sales budget.` },
      { title: 'Works overheads', md: `Variable ${n(MADE * Q.hours)} × ${r(Q.voHour)} = ${r(MADE * Q.hours * Q.voHour)}, fixed ${r(Q.fixed)}, of which ${r(Q.dep)} is depreciation.` },
      { title: 'Unit cost', md: `${r(Q.kg * Q.kgPrice)} + ${r(Q.hours * Q.wage)} + ${r(Q.hours * Q.voHour)} + ${r(Q.fixed)} ÷ ${n(MADE)} = **${r(UNIT)}** a lamp. Finished stock is valued with it.` },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: the master budget of Palash Lamps',
    md: [
      `**Budgeted income statement.** Sales ${r(Q.sales * Q.price)} − cost of sales ${n(Q.sales)} × ${r(UNIT)} = ${r(Q.sales * UNIT)} − selling and office costs ${r(Q.selling)} = profit **${r(PROFIT)}**.`,
      `**Cash.** The quarter starts with ${r(START.cash)}. Debtors move from ${r(START.debtors)} to ${r(END.debtors)}, so ${r(START.debtors + Q.sales * Q.price - END.debtors)} is received. Creditors for material move from ${r(START.creditors)} to ${r(END.creditors)}, so ${r(START.creditors + BUY * Q.kgPrice - END.creditors)} is paid. Wages, overheads **without depreciation**, and selling costs are paid at once. The quarter ends with ${r(CASH)}.`,
      'The table puts everything together. If its two sides did not agree, one of the budgets would have a slip.',
    ].join('\n\n'),
    table: {
      caption: 'Budgeted balance sheet at the end of the quarter (₹)',
      head: ['Item', 'From which budget?', '₹'],
      rows: [
        ['Fixed assets, net', `${n(START.assets)} − depreciation ${n(Q.dep)}`, n(START.assets - Q.dep)],
        ['Finished lamps', `Production: ${n(Q.closeGoods)} × ${r(UNIT)}`, n(Q.closeGoods * UNIT)],
        ['Material', `Purchases: ${n(Q.closeKg)} kg × ${r(Q.kgPrice)}`, n(Q.closeKg * Q.kgPrice)],
        ['Debtors', 'Sales and credit terms', n(END.debtors)],
        ['Cash', 'Cash budget', n(CASH)],
        ['**Total assets**', 'All of them', `**${n(START.assets - Q.dep + Q.closeGoods * UNIT + Q.closeKg * Q.kgPrice + END.debtors + CASH)}**`],
        ['Share capital', 'No change', n(START.capital)],
        ['Reserves', `${n(RESERVES)} + profit ${n(PROFIT)}`, n(RESERVES + PROFIT)],
        ['Creditors for material', 'Purchases and credit terms', n(END.creditors)],
        ['**Total capital and liabilities**', 'All of them', `**${n(START.capital + RESERVES + PROFIT + END.creditors)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The cash budget, month by month**',
      'A quarter that ends with money in the bank may still have a month without any. So the cash budget is drawn up by months, and each figure of the other budgets is moved to the month in which money really flows.',
      '',
      'Take lamps that are **sold in June** and made one month before.',
      '- **Customers.** If 40% pay in the month of sale and the rest one month later, June brings 40% of the sales of June and 60% of those of May.',
      '- **Material.** It is bought in May, when the lamps are made, and paid for in June if the supplier gives one month.',
      '- **Wages.** They are paid in May. The wages of **June** belong to the lamps of **July**.',
      '- **Never in the cash budget:** depreciation. **Easily forgotten:** machines, tax and dividends, which are not in the cost of a unit.',
      '',
      'Write the closing balance of each month **before any loan**. The lowest of them, and not the last, shows how much the firm must be able to borrow. If it wants to keep a least balance, add that.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ways of budgeting and the problem that each one answers',
      head: ['Way', 'Starts from', 'Good when', 'Weak side'],
      rows: [
        ['Incremental', 'Last year’s figures', 'Little changes, or the base has just been tested', 'Carries old waste along'],
        ['Zero-based', 'Nothing: every activity is justified, ranked and then given money', 'Money is short, or old habits need a test', 'Takes much time and paper'],
        ['Activity-based', 'The work: orders, set-ups, visits', 'Overheads are large and do not follow units', 'Drivers have to be found and counted'],
        ['Rolling', 'The latest result; a new period is added each time', 'Prices and markets change fast', 'More work, and targets that keep moving'],
        ['Performance', 'The work to be done for the money, in units', 'Work can be counted, as in public offices', 'What is counted may not be what matters'],
        ['Programme', 'Long-range aims', 'Several departments serve one aim', 'Gains are hard to measure'],
        ['Outcome', 'The change that people should feel', 'Public money is spent', 'Effects show late and have many causes'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Planning overheads by activity**',
      'A usual budget says “stores: ₹ 6,00,000”. An **activity-based budget** says “300 deliveries to receive at ₹ 800, and 1,800 issues at ₹ 200”. Now the manager can ask why there are 300 deliveries, and see what 200 would save.',
      '',
      'Count the driver first: units ÷ batch size gives the set-ups. Then use the cost of each. Some of the cost may come in steps. If a team can do 20 set-ups and 54 are needed, three teams have to be paid.',
      '',
      '**Outlay, output, outcome**',
      'A **performance budget** joins money with work: so many wells for so much money, checked at the end of the year. An **outcome budget** goes one step further and follows public money through three stages. The **outlay** is the sum given (₹ 12 crore for wells). The **output** is what is directly delivered (400 wells). The **outcome** is the change for people (fewer children fall ill). A scheme may spend its outlay and reach its output, and still miss the outcome.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why build a whole balance sheet for a year that has not begun?**',
      'Because a plan can look good in one budget and fail in another. Palash Lamps plans a profit of ₹ 3,00,000, and yet its cash grows by only ₹ 1,10,000, because stock and debtors grow and take the rest. The master budget shows that before a rupee has been spent, when the plan can still be changed at the price of a sheet of paper.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Step cost in a flexible budget', 'Find the range in which the output lies and use the figure of that range for all of it.', 'Base ₹ 1,00,000, 10% more from 70% to 85%: at 80% it is ₹ 1,10,000.', 'Raising it in proportion to output.'),
  card('c1', 'Units that pay for a step', 'Extra fixed cost ÷ contribution a unit. So many units above the limit earn nothing.', '₹ 60,000 ÷ ₹ 150 = 400 lamps.', 'Dividing by the price.'),
  card('c1', 'Flexed profit', 'Actual units × budgeted contribution − budgeted fixed costs.', '2,000 × ₹ 150 − ₹ 1,56,000 = ₹ 1,44,000.', 'Moving the whole profit in proportion.'),
  card('c2', 'Effect of activity', 'Flexed profit − first budget = change in units × budgeted contribution.', '200 × ₹ 150 = ₹ 30,000 favourable.', 'Using the profit a unit.'),
  card('c2', 'Flexible budget variance', 'Actual profit − flexed profit. It comes from prices and costs.', '1,32,000 − 1,44,000 = ₹ 12,000 adverse.', 'Comparing the result with the first budget.'),
  card('c3', 'Sales budget', 'Units × price for each product, area and month. Growth changes units, and price changes come after that.', '4,000 × 110% × ₹ 48.', 'Using the old price for the new units.'),
  card('c3', 'A campaign in the budget', 'Its further units belong in the sales budget, and its cost in the selling cost budget. Take both or neither.', '950 units × ₹ 35 against a cost of ₹ 27,000.', 'Counting the units and forgetting the cost.'),
  card('c4', 'The chain to purchases', 'Sales → production (stock of goods) → usage (losses) → purchases (stock of material).', '5,000 → 5,400 lamps → 10,800 kg → 11,000 kg.', 'Going from sales straight to material.'),
  card('c4', 'Two products, one material', 'Work out the need of each product, with its own mix and loss, and add. Then allow once for the change in stock.', 'Q: 3/10 of mix X and 1/5 of mix Y.', 'Using one mix for both.'),
  card('c5', 'Wages with overtime', 'Normal hours × wage + further hours × overtime wage.', '6,880 × ₹ 50 + 1,720 × ₹ 100 = ₹ 5,16,000.', 'Paying the higher wage for all the hours.'),
  card('c5', 'Plant utilisation budget', 'Hours needed ÷ hours that can really be used, for each department.', '8,000 ÷ (12,500 − 20%) = 80%.', 'Forgetting repairs and setting up.'),
  card('c6', 'Master budget', 'The budgeted income statement and balance sheet that sum up all functional budgets. The board approves it.', 'Palash Lamps: a profit of ₹ 3,00,000 in the quarter.', 'Calling every large budget a master budget.'),
  card('c6', 'Cash as the balancing figure', 'Capital + reserves + creditors − all other assets. It must agree with the cash budget.', 'If it does not, look for depreciation among the payments.', 'Forgetting that a dividend lowers the reserves.'),
  card('c6', 'Whose wages are paid this month?', 'Those of the units made this month, whoever buys them later. Material follows with the credit of the supplier.', 'Made in May, sold in June: wages in May, material paid in June.', 'Taking the wages of the units sold.'),
  card('c6', 'How much must the firm be able to borrow?', 'Least balance wanted − lowest closing balance of any month, before a loan.', 'Lowest − ₹ 30,000, wanted ₹ 20,000: ₹ 50,000.', 'Looking only at the end of the quarter.'),
  card('c6', 'Finished stock in the budget', 'Units left × budgeted works cost.', '1,000 × ₹ 300 = ₹ 3,00,000.', 'Adding selling costs or profit.'),
  card('c7', 'Activity-based budget', 'Number of the driver × cost of each, plus steps such as whole teams.', '33 set-ups, 8 for a team: 5 teams.', 'Budgeting for a part of a team.'),
  card('c8', 'Zero-based or incremental?', 'Zero-based when money is short or old work needs a test. Incremental when little changes and the base is sound.', 'After a full review last year: adjust it.', 'Doing a zero-based review of everything every year.'),
  card('c8', 'Option budget', 'Managers say what they would change if their money were cut, for example, by 5% or 10%.', 'A library: shorter hours, or fewer new books?', 'Taking it for a budget that may be left out.'),
  card('c8', 'Performance budget', 'Joins the money for an activity with the work to be done, in units, and compares both with the result.', '₹ 40 lakh for 25 km of road mended.', 'Listing salaries and stores without the work.'),
  card('c8', 'Outlay, output, outcome', 'Money given, things delivered, life changed.', '₹ 12 crore, 400 wells, fewer sick children.', 'Taking wells for the outcome.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A firm budgets ₹ 9,00,000 for its purchase office, as last year. An activity-based budget shows 1,500 orders at ₹ 600 each, and 900 of them are for less than ₹ 1,000 of goods. What can the manager see now that the old budget did not show?',
    hints: ['Which number could be changed, and what would follow?'],
    working: 'Both budgets add up to ₹ 9,00,000. Only the second names the driver: 900 small orders × ₹ 600 = ₹ 5,40,000.',
    explanation: 'Most of the cost comes from small orders. Fewer and larger ones would save money.',
    choices: [
      ['That the office costs more than last year', 'Looked for a change in the total.', 'The total is ₹ 9,00,000 in both.', 'key'],
      ['That goods should be bought at lower prices', 'Mixed the price of goods with the cost of ordering.', 'The ₹ 600 is spent on each order, whatever the goods cost.'],
      'That small orders cause most of the cost',
      ['Nothing, as the total is the same', 'Read the total only.', 'The number of orders tells what to change.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'At 6,000 units a firm earns a contribution of ₹ 9,00,000 and pays fixed costs of ₹ 7,00,000. For more than 6,000 units it needs a second supervisor at ₹ 45,000. The sales manager can sell 6,200 units at the usual price. What should the budget be?',
    hints: ['What do the 200 units bring, and what do they cause?'],
    working: 'Contribution a unit: 9,00,000 ÷ 6,000 = ₹ 150. 200 × 150 = 30,000, less 45,000 = − 15,000.',
    explanation: '6,000 units. The last 200 would bring ₹ 30,000 and cost ₹ 45,000.',
    choices: [
      ['6,200 units, as every unit earns a contribution', 'Forgot the step in fixed costs.', 'The second supervisor costs more than the 200 units bring.', 'key'],
      '6,000 units, as the step costs more than 200 units bring',
      ['6,200 units, as fixed costs do not matter', 'Took the step for an old fixed cost.', 'It arises only if the limit is passed, so it matters.'],
      ['Fewer than 6,000 units, to save fixed costs', 'Thought that fixed costs fall with output.', 'Below the limit they stay at ₹ 7,00,000, and contribution is lost.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The production budget shows 8,000 units, and the works can make only 7,000. The sales budget is 7,600, with opening stock of 400 and closing stock of 800. What should the committee look at first?',
    hints: ['Where do the 1,000 units come from?'],
    working: '7,600 + 800 − 400 = 8,000. With 7,000 made and no units left at the end, 7,400 could be sold.',
    explanation: 'The closing stock. Without it 7,400 units could be sold, and only 200 more would have to come from overtime or from outside.',
    choices: [
      ['Cutting the sales budget to 7,000 units', 'Set sales equal to output.', 'The 400 units in stock can be sold as well.', 'key'],
      ['Buying a machine for 1,000 more units', 'Went for the dearest cure first.', 'Much of the gap comes from a stock that is only planned.'],
      ['Leaving the plan as it is, since stock will make up for it', 'Counted on a stock that is not there.', 'Opening stock has been taken off already.'],
      'Whether the closing stock of 800 is really needed',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A hospital did a full zero-based review last year. For next year it expects 2% more patients and the same services. At the same time a new unit for the care of old people is planned, for which there are no past figures. How should the two be budgeted?',
    hints: ['For which of them is there a base that has been tested?'],
    working: 'The old services have a fresh and tested base, and activity hardly changes. The new unit has no base.',
    explanation: 'The old services by a small adjustment, and the new unit from zero. The ways of budgeting can be used side by side.',
    choices: [
      ['Both from zero, as this is the better method', 'Took one method for the best everywhere.', 'A second full review after one year costs time and finds little.', 'key'],
      ['Both by adding 2% to last year', 'Used a base that does not exist.', 'The new unit has no last year.'],
      'The old services by adjustment, the new unit from zero',
      ['The old services from zero, the new unit by adjustment', 'Exchanged the two.', 'Only the old services have figures that can be adjusted.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The master budget of a growing firm shows a profit of ₹ 6,00,000, and cash that falls from ₹ 2,00,000 to an overdraft of ₹ 1,50,000. Stocks rise by ₹ 4,00,000, debtors by ₹ 5,00,000 and creditors by ₹ 1,00,000. Depreciation is ₹ 50,000. How much is spent on new machines, if there are no other changes?',
    hints: ['Start from the profit and turn it into cash.'],
    working: '6,00,000 + 50,000 − 4,00,000 − 5,00,000 + 1,00,000 = − 1,50,000 from trading. Cash falls by 3,50,000, so 2,00,000 goes into machines.',
    explanation: '₹ 2,00,000. The firm earns a profit and still needs an overdraft, because stocks and debtors take the money.',
    choices: [
      ['₹ 3,50,000', 'Gave the whole fall in cash.', 'Trading itself uses ₹ 1,50,000 of it.', 'key'],
      ['₹ 1,00,000', 'Took depreciation off the profit instead of adding it back.', 'It is a cost without a payment, so it is added: trading uses ₹ 1,50,000 and not ₹ 2,50,000.'],
      '₹ 2,00,000',
      ['₹ 10,00,000', 'Left out the rise in stocks, debtors and creditors.', 'Together they take ₹ 8,00,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from sales to the balance sheet'),
  cardsLevel(T, 2, 'Cards: flexible, functional, master'),
  questionLevel(T, 3, 'recognition', 'Name it', 10, 0.8, {
    templateIds: ['C45.system-that-would-help', 'C45.outlay-output-or-outcome', 'C45.true-functional-and-master', 'C45.tf-flexible-budget'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First sums', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Down the chain', 8, 0.7, {
    templateIds: ['C45.contribution-with-a-campaign', 'C45.shared-ingredient-of-two-mixes', 'C45.wages-with-overtime', 'C45.use-of-a-department', 'C45.closing-stock-in-the-balance-sheet'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Three columns and steps', 10, 0.7, {
    templateIds: ['C45.profit-change-from-activity', 'C45.profit-change-from-prices-and-costs', 'C45.total-cost-with-steps', 'C45.tf-flexible-budget'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Budgets that hang together', 10, 0.7, {
    templateIds: ['C45.match-what-each-budget-supplies', 'C45.true-ways-of-budgeting', 'C45.next-four-quarters', 'C45.closing-stock-in-the-balance-sheet'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Fixed budget', definition: 'A budget for one level of activity, which is not changed when another level is reached.' },
  { term: 'Flexible budget', definition: 'A budget that shows costs and profit for different levels of activity; for control it is worked out for the level really reached.' },
  { term: 'Step cost', definition: 'A cost that is constant within a range of activity and jumps at its end.' },
  { term: 'Flexible budget variance', definition: 'The result less the budget flexed to actual output; it comes from prices and costs.' },
  { term: 'Functional budget', definition: 'The budget of one function, such as sales, production, purchases, labour or plant.' },
  { term: 'Plant utilisation budget', definition: 'A comparison of the machine hours needed with those that can be used, department by department.' },
  { term: 'Capital expenditure budget', definition: 'The plan of spending on buildings and machines, usually over several years.' },
  { term: 'Master budget', definition: 'The budgeted income statement and balance sheet that sum up all functional budgets.' },
  { term: 'Activity-based budget', definition: 'A budget that plans overheads by activities and by what drives them.' },
  { term: 'Incremental budgeting', definition: 'Budgeting by adjusting the figures of last year.' },
  { term: 'Zero-based budgeting', definition: 'Budgeting in which every activity has to justify its whole cost afresh.' },
  { term: 'Performance budget', definition: 'A budget that joins the money for an activity with the work to be done for it, in units.' },
  { term: 'Cash budget', definition: 'The plan of receipts, payments and balances, by the months in which money really flows.' },
  { term: 'Programme budget', definition: 'A budget arranged by aims and the programmes that serve them, across departments and often over several years.' },
  { term: 'Outcome budget', definition: 'A budget of public bodies that joins the money given with things delivered and with the effect on people.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M7',
    unitTitle: 'Forecasting, budgeting and budgetary control',
    title: 'Flexible, functional and master budgets',
    summary:
      'Flexible budgets with costs that jump, a change in profit split between activity and the rest, the chain from sales to production, purchases, labour and plant, the cash budget by months, the master budget with its balance sheet, and activity-based, rolling, zero-based, performance, programme and outcome budgets.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
