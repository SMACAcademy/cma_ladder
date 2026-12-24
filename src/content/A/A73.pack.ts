/**
 * A73 Statement of Profit and Loss under Schedule III: the topic pack. The form of Division I, what each line holds, items shown apart,
 * tax and the use of profit, and the limits on managerial remuneration.
 */
import { profitAndLoss, remunerationLimits } from '@/engine/accounting/scheduleThree';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A73';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => (x < 0 ? `(${r(-x).replace('₹ ', '')})` : r(x).replace('₹ ', ''));

const concepts: Concept[] = [
  { id: 'c1', title: 'The form of the statement', oneLiner: 'Income first, then expenses by nature, then items shown apart, then tax.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Revenue and other income', oneLiner: 'What the company does for its living comes first. The rest is other income.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Materials and changes in inventories', oneLiner: 'Raw materials have one line. Unsold goods and unfinished work have another.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Staff, finance and other expenses', oneLiner: 'Each expense goes where its nature puts it, whichever department spent it.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Items shown apart, and the notes', oneLiner: 'Large or unusual items get their own line. The notes split the rest.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Tax and the use of profit', oneLiner: 'Tax is charged before profit for the year. Dividends and reserves come after it.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Managerial remuneration', oneLiner: 'A public company may pay its directors only a share of a profit worked out by law.', links: ['c6', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

export const LOOM = {
  sales: 84_00_000, scrap: 1_20_000, interest: 60_000, openRaw: 4_00_000, bought: 36_00_000, closeRaw: 3_60_000, openGoods: 5_00_000, closeGoods: 6_20_000,
  wages: 14_00_000, wagesDue: 1_00_000, fund: 1_50_000, debentures: 15_00_000, rate: 10, paid: 75_000, plant: 40_00_000, dep: 10, other: 8_30_000, closure: 3_45_000, tax: 6_00_000, short: 20_000,
};
const X = LOOM;
export const loomLines = {
  revenue: X.sales + X.scrap,
  otherIncome: X.interest,
  materials: X.openRaw + X.bought - X.closeRaw,
  change: X.openGoods - X.closeGoods,
  employees: X.wages + X.wagesDue + X.fund,
  finance: (X.debentures * X.rate) / 100,
  depreciation: (X.plant * X.dep) / 100,
  other: X.other,
  exceptional: X.closure,
  currentTax: X.tax,
  earlierTax: X.short,
};
export const loom = profitAndLoss(loomLines);
const L = loomLines;
export const LIMIT_PROFIT = 5_00_00_000;
const limits = remunerationLimits(LIMIT_PROFIT, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Stocks of finished goods rose by ₹ 80,000 in the year, and stocks of raw materials fell by ₹ 30,000. What does the line for changes in inventories show?',
    hints: ['One of the two kinds of stock belongs to another line.'],
    working: 'Finished goods rose by ₹ 80,000, which is deducted. Raw materials are a part of cost of materials consumed.',
    explanation: 'A rise in finished goods carries cost forward to next year, so it lowers this year’s expenses.',
    choices: [
      ['₹ 80,000 added to expenses', 'Took a rise in stock as an expense.', 'Opening less closing gives a minus figure when stock has risen.', 'key'],
      '₹ 80,000 deducted from expenses',
      ['₹ 50,000 deducted from expenses', 'Set the fall in raw materials against the rise.', 'Raw materials are not on this line.'],
      ['₹ 1,10,000 added to expenses', 'Added the two changes together.', 'Raw materials are not on this line, and a rise in finished goods is a deduction.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example the company also transferred ₹ 2,00,000 to General Reserve and paid an interim dividend of ₹ 1,50,000. What is its profit for the year now?',
    hints: ['Do these two change what was earned, or only what is done with it?'],
    working: `The profit stays at ${r(loom.profit)}. Surplus in the note on Reserves and Surplus falls by ₹ 3,50,000.`,
    explanation: 'Transfers and dividends use profit after it has been measured.',
    choices: [
      [r(loom.profit - 3_50_000), 'Deducted both from profit.', 'Neither is an expense.', 'key'],
      [r(loom.profit - 1_50_000), 'Deducted the dividend from profit.', 'A dividend is paid out of profit after it is found.'],
      r(loom.profit),
      [r(loom.profit - 2_00_000), 'Deducted the transfer from profit.', 'The transfer moves profit from Surplus to another reserve.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One form for every company**',
      'Section 129 asks for financial statements in the form of **Schedule III**. Companies that follow the notified Accounting Standards use **Division I**. Its Part II is the Statement of Profit and Loss.',
      '',
      'The form differs from a Trading and Profit and Loss Account in three ways:',
      '- expenses are grouped by **nature**, so there is no gross profit,',
      '- only main heads stand on the face, and the details are in numbered **notes**,',
      '- each figure has the figure of the year before beside it.',
      '',
      'Statements are rounded to one unit throughout. If **total income** is below ₹ 100 crore, the unit may be hundreds, thousands, lakhs or millions. From ₹ 100 crore upwards it may be lakhs, millions or crores.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The lines of the statement, and what goes into them',
      head: ['Line', 'What it holds'],
      rows: [
        ['I. Revenue from operations', 'Sales of products and services without GST, and other operating revenue such as sale of scrap'],
        ['II. Other income', 'Interest, dividends, net gain on investments, other non-operating income less its own expenses'],
        ['III. Total income', 'I + II'],
        ['IV. Expenses', 'Cost of materials consumed; purchases of stock-in-trade; changes in inventories; employee benefits expense; finance costs; depreciation and amortisation; other expenses'],
        ['V. Profit before exceptional and extraordinary items and tax', 'III − IV'],
        ['VI and VIII. Exceptional items, and extraordinary items', 'Each on a line of its own, with a sub-total between them'],
        ['IX. Profit before tax', 'After both'],
        ['X. Tax expense', 'Current tax and deferred tax'],
        ['XI to XV. Profit for the period', 'Continuing operations first, then operations being discontinued, less their tax'],
        ['XVI. Earnings per equity share', 'Basic and diluted'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the statement of Kaveri Looms Ltd',
    md: [
      'These are the balances of Kaveri Looms Ltd for the year ended 31 March 2027:',
      `- Sales without GST ${r(X.sales)}, sale of yarn waste ${r(X.scrap)}, interest on deposits ${r(X.interest)}.`,
      `- Raw materials: ${n(X.openRaw)} on 1 April, purchases ${n(X.bought)}, ${n(X.closeRaw)} on 31 March. Finished goods: ${n(X.openGoods)} on 1 April and ${n(X.closeGoods)} on 31 March.`,
      `- Wages and salaries paid ${n(X.wages)}, with ${n(X.wagesDue)} unpaid. Employer’s provident fund ${n(X.fund)}.`,
      `- ${X.rate}% debentures of ${n(X.debentures)}, out all year. Interest paid ${n(X.paid)}.`,
      `- Plant at cost ${n(X.plant)}, depreciated at ${X.dep}% on cost. Other expenses ${n(X.other)}.`,
      `- A very large sum of ${n(X.closure)} was paid to close a dye house.`,
      `- Tax for the year is put at ${n(X.tax)}. Last year’s tax was assessed at ${n(X.short)} more than its provision.`,
      '',
      `**Workings.** Materials: ${n(X.openRaw)} + ${n(X.bought)} − ${n(X.closeRaw)} = ${n(L.materials)}. Staff: ${n(X.wages)} + ${n(X.wagesDue)} + ${n(X.fund)} = ${n(L.employees)}. Finance costs: ${X.rate}% of ${n(X.debentures)} = ${n(L.finance)}, though only ${n(X.paid)} was paid.`,
    ].join('\n'),
    table: {
      caption: 'Statement of Profit and Loss of Kaveri Looms Ltd for the year ended 31 March 2027',
      head: ['Particulars', '₹'],
      rows: [
        ['Revenue from operations', n(L.revenue)],
        ['Other income', n(L.otherIncome)],
        ['**Total income**', `**${n(loom.totalIncome)}**`],
        ['Cost of materials consumed', n(L.materials)],
        ['Changes in inventories of finished goods', n(L.change)],
        ['Employee benefits expense', n(L.employees)],
        ['Finance costs', n(L.finance)],
        ['Depreciation and amortisation expense', n(L.depreciation)],
        ['Other expenses', n(L.other)],
        ['**Total expenses**', `**${n(loom.totalExpenses)}**`],
        ['Profit before exceptional and extraordinary items and tax', n(loom.beforeExceptional)],
        ['Exceptional items: cost of closing the dye house', n(L.exceptional)],
        ['**Profit before tax**', `**${n(loom.beforeTax)}**`],
        ['Current tax for the year', n(L.currentTax)],
        ['Tax of the earlier year', n(L.earlierTax)],
        ['**Profit for the year**', `**${n(loom.profit)}**`],
      ],
    },
  },
  {
    type: 'why',
    md: 'Why group expenses by nature? The figures can be taken straight from the ledger, without sharing wages or rent between factory, office and shop. Sharing needs judgement, and two companies would judge differently.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Items shown apart**',
      'Three kinds of item are kept away from the usual run:',
      '- An **exceptional item** comes from ordinary activities, but its size or nature is so unusual that readers must see it. Examples are a very large write-down of stock, or the cost of closing a plant.',
      '- An **extraordinary item** is clearly outside the ordinary activities and is not expected to recur often. An earthquake is the usual example.',
      '- A **prior period item** corrects an error or omission in earlier statements. It is included in this year’s profit and disclosed separately. A new estimate, such as a shorter life for a machine, is not a prior period item.',
      '',
      '**What the notes must show**',
      'Any item above 1% of revenue from operations or ₹ 1,00,000, whichever is higher, is shown separately. Some are shown whatever their size:',
      '- employee benefits split into salaries, contributions to funds, share options and welfare,',
      '- finance costs split into interest, other borrowing costs and exchange differences,',
      '- payments to the auditor, split by the kind of work,',
      '- for a company covered by section 135, the sum it had to spend on **social responsibility**, the sum spent, any shortfall and its reason,',
      '- income admitted in a tax search but never recorded in the books,',
      '- any dealings in crypto or other virtual currency.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Tax from provision to assessment, and what follows',
    steps: [
      { title: 'Provide', md: 'Charge the estimated tax of the year as **current tax**, and credit Provision for Tax.' },
      { title: 'Pay in advance', md: 'Advance tax and tax deducted by others are payments. They sit in the Balance Sheet, and are set against the provision.' },
      { title: 'Compare on assessment', md: 'When the year is assessed, compare the tax with the **provision**. A short provision is charged this year, and an excess is written back.' },
      { title: 'Settle', md: 'Compare the assessed tax with what has been **paid**. The difference is paid or refunded.' },
      { title: 'Add deferred tax', md: 'A rise in a deferred tax liability is a charge, and a fall is a credit.' },
      { title: 'Use the profit', md: 'Transfers to reserves and dividends come after profit for the year. They are shown under **Surplus** in the note on Reserves and Surplus. No fixed share has to go to reserves before a dividend. A final dividend proposed after the year-end is only given in a note, as on 31 March the shareholders had not yet declared it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**How much may directors be paid?**',
      'Section 197 limits what a **public** company pays its directors and manager. The limits are shares of the net profits worked out under **section 198**, and not of the profit in the statement.',
      '',
      '- All directors and the manager together: 11%.',
      '- One managing or whole-time director or manager: 5%. More than one: 10% for all of them together.',
      '- Other directors: 1% if there is a managing or whole-time director or manager, and 3% if there is none.',
      '',
      'More can be paid with the approval of the members. Crossing the limits for each group needs a special resolution. Sitting fees are outside the limits. If profits are absent or inadequate, Schedule V applies.',
      '',
      `So if the section 198 profit is ${r(LIMIT_PROFIT)} and there are two whole-time directors, they may share ${r(limits.managers)}, and the other directors ${r(limits.others)}.`,
      '',
      '**The section 198 profit**',
      'Start from profit before tax, as the law does not deduct income tax, and adjust it:',
      '- add back directors’ remuneration, voluntary payments and capital losses,',
      '- take out capital profits, such as the part of a sale price above the **original cost** of a fixed asset, and gains on revaluation.',
      '',
      'Profit on a fixed asset between written down value and original cost stays in. Interest, bad debts written off and damages that the law makes the company pay stay deducted.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Expenses in Division I are grouped by…', 'Nature: materials, purchases, changes in inventories, employee benefits, finance costs, depreciation and other expenses.', 'Factory wages and office salaries are one figure.', 'Looking for gross profit or selling expenses on the face.'),
  card('c1', 'Order from expenses to profit for the period', 'Profit before exceptional and extraordinary items and tax, exceptional items, extraordinary items, profit before tax, tax expense.', 'An earthquake loss comes after the cost of closing a plant.', 'Deducting tax before the exceptional items.'),
  card('c1', 'Units for rounding', 'Total income below ₹ 100 crore: hundreds, thousands, lakhs or millions. From ₹ 100 crore: lakhs, millions or crores. One unit throughout.', 'Total income of ₹ 103 crore: thousands are not allowed.', 'Testing revenue alone, without other income.'),
  card('c2', 'Other operating revenue', 'Income from the main activity that is not the price of its products or services.', 'Sale of factory scrap; export incentives.', 'Putting scrap under other income.'),
  card('c2', 'Four parts of other income', 'Interest, dividends, net gain on investments, and other non-operating income net of its own expenses.', 'Rent of a spare floor less its property tax.', 'Showing the rent in full and the tax under other expenses.'),
  card('c2', 'Revenue and GST', 'Revenue is stated without GST, which is collected for the government.', 'Sales of ₹ 11,80,000 with 18% GST: revenue ₹ 10,00,000.', 'Taking the invoice total as revenue.'),
  card('c3', 'Cost of materials consumed', 'Opening raw materials + net purchases + carriage inwards − closing raw materials.', '4,00,000 + 36,00,000 − 3,60,000 = 36,40,000.', 'Adding goods that were bought for resale.'),
  card('c3', 'Changes in inventories', 'Opening less closing stock of finished goods, work-in-progress and stock-in-trade. A fall is an expense and a rise a deduction.', '5,00,000 − 6,20,000 = (1,20,000).', 'Adding a rise in stock to expenses.'),
  card('c4', 'Employee benefits expense', 'Salaries and wages, employer’s contributions to funds, share options and staff welfare.', 'A whole-time director’s salary is here. Sitting fees are other expenses.', 'Leaving factory wages in the cost of materials.'),
  card('c4', 'Finance costs', 'Interest, other borrowing costs, and exchange differences treated as borrowing cost. Interest counts for the time the money was used.', 'Guarantee fee for debentures: a finance cost. Cheque collection charges: other expenses.', 'Taking only the interest that was paid.'),
  card('c5', 'Exceptional or extraordinary?', 'Exceptional: ordinary activities, but of unusual size or nature. Extraordinary: clearly outside them and rare.', 'Closing a plant is exceptional. An earthquake is extraordinary.', 'Calling every large loss extraordinary.'),
  card('c5', 'Prior period item', 'An error or omission in earlier statements, put right this year and shown separately.', 'Last year’s stock was added up wrongly.', 'Including a new estimate of an asset’s life.'),
  card('c5', 'Limit for a separate line in the notes', '1% of revenue from operations or ₹ 1,00,000, whichever is higher.', 'Revenue ₹ 3 crore: items above ₹ 3,00,000.', 'Taking whichever is lower.'),
  card('c6', 'Short provision for an earlier year’s tax', 'Assessed tax − provision made. It is charged to tax expense in the year of assessment.', 'Provision 8,00,000, assessed 8,60,000: charge 60,000.', 'Comparing the assessment with advance tax.'),
  card('c6', 'Transfer to reserve, and dividend', 'Uses of profit, shown under Surplus in the note on Reserves and Surplus.', 'Profit 9 lakh stays 9 lakh after a transfer of 2 lakh.', 'Deducting them before the profit for the period.'),
  card('c7', 'Limits on managerial remuneration', 'Overall 11%. One managing or whole-time director 5%, several 10%. Other directors 1%, or 3% where there is no managing or whole-time director or manager.', 'Profit 5 crore, two whole-time directors: 50 lakh between them.', 'Giving each of several whole-time directors 5% or 10%.'),
  card('c7', 'Section 198: profit on a fixed asset', 'The part up to original cost counts. The part above original cost does not.', 'Cost 30, book value 18, sold for 35: 12 counts and 5 does not.', 'Removing the whole profit.'),
  card('c7', 'Commission on profit after charging it', 'Profit before commission × rate ÷ (100 + rate).', '5% on 2,10,000: 10,000.', 'Taking 5% of 2,10,000.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company that makes bricks lets out its only spare shed for six months. It also sells broken bricks for road filling. Where do the two receipts go?',
    hints: ['Which of the two comes out of making bricks?'],
    working: 'Broken bricks come from the main activity: other operating revenue. The shed is let for the time being: other income.',
    explanation: 'The test is whether the receipt arises from the company’s operating activity.',
    choices: [
      ['Rent and broken bricks: other income', 'Took both as side income.', 'Broken bricks are a by-thing of brick making, so they belong to revenue from operations.', 'key'],
      ['Rent and broken bricks: other operating revenue', 'Took both as part of the business.', 'Letting a shed is not what the company does for its living.'],
      ['Rent: other operating revenue. Broken bricks: other income', 'Turned the two round.', 'The broken bricks come from operations and the rent does not.'],
      'Rent: other income. Broken bricks: other operating revenue',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company paid ₹ 6,00,000 to a whole-time director as salary, ₹ 40,000 as sitting fees to directors who only attend meetings, and ₹ 90,000 to a consultant who is not on its rolls. How much of this is employee benefits expense?',
    hints: ['Who among them works under a contract of service?'],
    working: 'Only the whole-time director is an employee: ₹ 6,00,000. The other ₹ 1,30,000 is other expenses.',
    explanation: 'A contract of service makes an employee. A contract for services does not.',
    choices: [
      ['₹ 6,40,000', 'Treated all directors as employees.', 'Directors who only attend meetings are not employees.', 'key'],
      ['₹ 7,30,000', 'Took everyone who was paid for work.', 'Neither the consultant nor the part-time directors are employees.'],
      '₹ 6,00,000',
      ['₹ 90,000', 'Thought that directors are never employees.', 'A whole-time director works under a contract of service.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company found that it had left depreciation of ₹ 70,000 out of last year’s statements by mistake. It also cut the remaining life of another machine, which raises this year’s depreciation by ₹ 45,000. What is disclosed as a prior period item under AS 5?',
    hints: ['One is a mistake. The other is a new judgement.'],
    working: 'The omission of ₹ 70,000 is an error of an earlier year. The shorter life is a change in estimate, charged in this and later years.',
    explanation: 'An estimate is revised because more is known now. It was not an error when it was made.',
    choices: [
      '₹ 70,000',
      ['₹ 1,15,000', 'Counted the change in estimate as well.', 'A change in the life of an asset acts on this year and the future.', 'key'],
      ['₹ 45,000', 'Turned the two round.', 'The new life is an estimate, and the omission is the error.'],
      ['Nothing', 'Thought that both are normal depreciation.', 'The omission belongs to last year’s statements and is disclosed separately.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company provided ₹ 9,00,000 for the tax of 2025-26 and had paid advance tax of ₹ 8,40,000. In 2026-27 the year was assessed at ₹ 8,70,000. How do the books of 2026-27 show this?',
    hints: ['Use two comparisons: with the provision, and with the payment.'],
    working: 'Assessed ₹ 8,70,000 − provision ₹ 9,00,000: excess of ₹ 30,000, written back. Assessed ₹ 8,70,000 − paid ₹ 8,40,000 = ₹ 30,000, still to be paid.',
    explanation: 'The charge follows the provision and the payment follows the advance tax. The two can go opposite ways.',
    choices: [
      ['A charge of ₹ 30,000, and ₹ 30,000 to pay', 'Took the sum to be paid as a new expense.', 'The provision was larger than the final tax, so tax expense falls.', 'key'],
      ['A credit of ₹ 30,000, and a refund of ₹ 30,000', 'Took the excess provision as money to come back.', 'The company has paid less than the assessed tax.'],
      'A credit of ₹ 30,000, and ₹ 30,000 to pay',
      ['No effect on profit, and ₹ 30,000 to pay', 'Left the excess provision in the books.', 'Once the year is assessed, the excess is no longer a liability.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A public company has one managing director and four other directors, none of them whole-time. Its section 198 profit is ₹ 2,00,00,000. It paid ₹ 9,00,000 to the managing director and ₹ 3,00,000 as commission to the others together. No special resolution was passed. Which payment is above its limit?',
    hints: ['Work out the two limits separately. The overall limit is not the only test.'],
    working: 'Managing director: 5% of ₹ 2,00,00,000 = ₹ 10,00,000, not crossed. Others: 1% = ₹ 2,00,000, crossed by ₹ 1,00,000. Total ₹ 12,00,000 is within 11%, or ₹ 22,00,000.',
    explanation: 'Each group has its own limit, even when the total is well within 11%.',
    choices: [
      ['Neither, as the total is within 11%', 'Tested only the overall limit.', 'The limits for each group apply as well, unless a special resolution allows more.', 'key'],
      ['The payment to the managing director', 'Applied a lower limit to the managing director.', 'One managing director may get up to 5%, which is ₹ 10,00,000.'],
      ['Both payments', 'Counted each against 1%.', 'The managing director has a limit of 5%.'],
      'The commission to the other directors',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from revenue to profit'),
  cardsLevel(T, 2, 'Cards: lines, limits and tax'),
  questionLevel(T, 3, 'recognition', 'Know the form', 10, 0.8, { templateIds: ['A73.true-the-form-of-the-statement', 'A73.kind-of-income', 'A73.head-of-an-expense', 'A73.tf-notes-and-form'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A73.revenue-from-operations', 'A73.cost-of-materials-consumed', 'A73.total-expenses', 'A73.limit-for-a-separate-line', 'A73.tax-of-an-earlier-year'] }),
  questionLevel(T, 5, 'guided', 'Lines of the statement, step by step', 8, 0.7, { templateIds: ['A73.changes-in-inventories', 'A73.other-income', 'A73.finance-costs', 'A73.profit-before-tax'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Items shown apart, and tax', 10, 0.7, { templateIds: ['A73.exceptional-extraordinary-or-prior', 'A73.units-and-layout', 'A73.match-line-and-content', 'A73.tax-expense-for-the-year', 'A73.statements-on-tax-and-reserves'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Directors, staff and finance', 10, 0.7, { templateIds: ['A73.true-managerial-remuneration', 'A73.most-that-may-be-paid-to-directors', 'A73.finance-costs', 'A73.other-income'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Schedule III', definition: 'The part of the Companies Act, 2013 that gives the form of the financial statements of companies.' },
  { term: 'Division I', definition: 'The forms for companies that follow the notified Accounting Standards, and not Ind AS.' },
  { term: 'Revenue from operations', definition: 'Income from what the company does for its living: products, services and other operating revenue.' },
  { term: 'Other operating revenue', definition: 'Income that arises from the main activity but is not the price of its products or services, such as sale of scrap.' },
  { term: 'Total income', definition: 'Revenue from operations and other income together. It decides the units for rounding.' },
  { term: 'Cost of materials consumed', definition: 'Raw materials used in the company’s own products during the year.' },
  { term: 'Changes in inventories', definition: 'Opening less closing stock of finished goods, work-in-progress and stock-in-trade.' },
  { term: 'Finance costs', definition: 'Interest and the other costs of borrowing.' },
  { term: 'Exceptional item', definition: 'An item from ordinary activities whose size or nature calls for a line of its own.' },
  { term: 'Extraordinary item', definition: 'An item clearly outside the ordinary activities and not expected to recur often.' },
  { term: 'Prior period item', definition: 'Income or expense that corrects an error or omission in earlier financial statements.' },
  { term: 'Managerial remuneration', definition: 'Pay of directors and the manager, limited by section 197 to shares of the section 198 profit.' },
  { term: 'Short provision', definition: 'The amount by which the final tax of a year is more than what was provided for it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M2',
    unitTitle: 'Statement of profit and loss and balance sheet (Schedule III)',
    title: 'Statement of Profit and Loss under Schedule III',
    summary:
      'The prescribed form for companies that follow the Accounting Standards: what belongs to each line, how materials, staff and finance costs are found, which items are shown apart, what the notes disclose, how tax is charged, and how much a public company may pay its directors.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
