/**
 * A40 Incomplete records: profit from statements of affairs: the topic pack. Two capitals are compared; what makes
 * the topic hard is what lies between them: adjustments made twice, drawings and capital that nobody noted, interest,
 * commission, and partners whose capitals are known only together.
 */
import { profitByComparison } from '@/engine/accounting/incompleteRecords';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A40';

const concepts: Concept[] = [
  { id: 'c1', title: 'What incomplete records are', oneLiner: 'Some transactions have both effects entered, some one, some none, so there is no trial balance.', links: ['c2'] },
  { id: 'c2', title: 'Statement of affairs', oneLiner: 'A list of assets and debts on one day, with the capital as the difference.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Profit by comparing capitals', oneLiner: 'Closing capital + drawings − fresh capital − opening capital.', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'Adjustments, each made once', oneLiner: 'Depreciation, provisions, unpaid and prepaid items change the closing capital, unless the list contains them.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Drawings and capital nobody noted', oneLiner: 'Private bills, goods and money taken home are drawings; private money put in is fresh capital.', links: ['c3'] },
  { id: 'c6', title: 'Interest and commission', oneLiner: 'They divide the profit that the comparison has found.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Partners with combined capitals', oneLiner: 'One profit for the firm, then its division, and the capitals must add up again.', links: ['c6', 'c3'] },
];

/** The trader of the first worked example. The pack test works it again by hand. */
export const TRADER = (() => {
  const a = { stock: 60_000, debtors: 45_000, furniture: 40_000, bank: 12_000, creditors: 32_000 };
  const z = { stock: 72_000, debtors: 60_000, furniture: 40_000, van: 80_000, bank: 15_000, creditors: 38_000, loan: 30_000 };
  const note = { month: 5000, goods: 6000, fresh: 20_000, rent: 4000, dep: 10, pct: 5 };
  const opening = a.stock + a.debtors + a.furniture + a.bank - a.creditors;
  const draft = z.stock + z.debtors + z.furniture + z.van + z.bank - z.creditors - z.loan;
  const [wornF, wornV, reserve] = [(z.furniture * note.dep) / 100, (z.van * note.dep) / 200, (z.debtors * note.pct) / 100];
  const closing = draft - wornF - wornV - reserve - note.rent;
  const drawings = 12 * note.month + note.goods;
  return { a, z, note, opening, draft, wornF, wornV, reserve, closing, drawings, profit: profitByComparison({ opening, closing, drawings, fresh: note.fresh }), total: closing + z.creditors + z.loan + note.rent };
})();

/** The partners of the second worked example, who share profits 3:2. */
export const PAIR = (() => {
  const v = { capA: 1_40_000, capB: 1_00_000, closing: 3_00_000, dA: 40_000, dB: 30_000, rate: 5, month: 1500 };
  const profit = profitByComparison({ opening: v.capA + v.capB, closing: v.closing, drawings: v.dA + v.dB, fresh: 0 });
  const [iA, iB, salary] = [(v.capA * v.rate) / 100, (v.capB * v.rate) / 100, 12 * v.month];
  const rest = profit - iA - iB - salary;
  const [sA, sB] = [(rest * 3) / 5, (rest * 2) / 5];
  return { v, profit, iA, iB, salary, rest, sA, sB, endA: v.capA + iA + sA - v.dA, endB: v.capB + iB + salary + sB - v.dB };
})();

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const { a, z, note } = TRADER;
const P = PAIR;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `In the first worked example it turns out that the bank loan of ${r(z.loan)} had carried interest of ${r(1500)}, which is unpaid and was not mentioned. What is the net profit then?`,
    hints: ['Which capital changes, and which way?'],
    working: `The unpaid interest is a debt on 31 March 2026. The closing capital falls to ${r(TRADER.closing - 1500)}, and the profit to ${r(TRADER.profit)} − ${r(1500)} = ${r(TRADER.profit - 1500)}.`,
    explanation: `The net profit is ${r(TRADER.profit - 1500)}.`,
    choices: [
      [r(TRADER.profit), 'Thought that an unpaid amount changes nothing.', 'It is owed on the last day, so the closing capital is smaller.', 'key'],
      [r(TRADER.profit + 1500), 'Added the interest.', 'It is a debt, and a debt lowers the capital.'],
      [r(TRADER.profit - 3000), 'Deducted it from the capital and from the profit.', 'One deduction is enough. The profit is found from the capital.'],
      r(TRADER.profit - 1500),
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the second worked example Bimal has in fact received the salary in cash every month, on top of the drawings shown. What changes?',
    hints: ['Money that has left the firm is added back.'],
    working: `The salary paid, ${r(P.salary)}, is added back like drawings, so the profit of the firm is ${r(P.profit)} + ${r(P.salary)} = ${r(P.profit + P.salary)}. After interest and salary, ${r(P.rest + P.salary)} is left to be shared.`,
    explanation: `The profit of the firm is ${r(P.salary)} higher, and so is the amount to be shared.`,
    choices: [
      `The profit of the firm rises by ${r(P.salary)}`,
      [`The profit of the firm falls by ${r(P.salary)}`, 'Treated the salary as an expense that was forgotten.', 'The closing capital is lower for it already. Without the payment it would have been higher.', 'key'],
      ['Nothing changes, as the salary was credited already', 'Looked at the credit only.', 'A salary taken in cash is a drawing, and drawings are added back.'],
      ['Only the capital of Bimal changes', 'Forgot that both partners share the higher profit.', 'The amount left after interest and salary is larger, and both have a share in it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A profit without a Profit and Loss Account**',
      'Many small traders write down money and debts, and nothing else. This is often called single entry, but it is really a mixture: some transactions have both effects entered, some one, and some none. No trial balance can be drawn up, and sales and expenses are not known.',
      '',
      'The profit can still be found. What a business earns stays in it, unless it is taken out. So compare the capital on two days:',
      '',
      '**Profit = closing capital + drawings − fresh capital − opening capital**',
      '',
      'If the result is negative, there was a loss.',
      '',
      '**Capital on a day** comes from a **statement of affairs:** a list of assets and liabilities, with the capital as the difference. It looks like a balance sheet, but nothing in it proves anything. An asset that was forgotten simply makes the capital smaller, and both sides still agree.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What lies between the two capitals',
      head: ['Found in the notes', 'What to do', 'Why'],
      rows: [
        ['Depreciation, bad debts, provision, unpaid expenses, not in the list', 'Deduct from the closing capital', 'The list shows too much'],
        ['Prepaid expenses, income due, not in the list', 'Add to the closing capital', 'The list shows too little'],
        ['An unpaid expense that the list contains', 'Nothing', 'It has been deducted once'],
        ['Household cash, private bills, goods taken home', 'Add as drawings', 'They left the business'],
        ['A customer’s money kept by the owner', 'Add as drawings', 'It belonged to the business'],
        ['Private money put in, private payment of a business debt', 'Deduct as fresh capital', 'The business did not earn it'],
        ['Loan from a relative', 'A liability, not capital', 'It has to be paid back'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: two lists and five notes',
    md: [
      `**1 April 2025:** stock ${n(a.stock)}, debtors ${n(a.debtors)}, furniture ${n(a.furniture)}, bank ${n(a.bank)}, creditors ${n(a.creditors)}. **Opening capital: ${r(TRADER.opening)}.**`,
      `**31 March 2026:** stock ${n(z.stock)}, debtors ${n(z.debtors)}, furniture ${n(z.furniture)} (not yet depreciated), van bought on 1 October ${n(z.van)}, bank ${n(z.bank)}, creditors ${n(z.creditors)}, bank loan ${n(z.loan)}. **Capital in the list: ${r(TRADER.draft)}.**`,
      '',
      `**Notes.** The owner drew ${n(note.month)} a month and took goods costing ${n(note.goods)}. A life policy of ${n(note.fresh)} was paid into the business. Rent of ${n(note.rent)} is unpaid and not in the list. Furniture and van lose ${note.dep}% a year. ${note.pct}% of debtors are doubtful.`,
      '',
      `**Closing capital:** ${n(TRADER.draft)} − furniture ${n(TRADER.wornF)} − van, six months, ${n(TRADER.wornV)} − provision ${n(TRADER.reserve)} − rent ${n(note.rent)} = ${r(TRADER.closing)}.`,
      `**Drawings:** 12 × ${n(note.month)} + ${n(note.goods)} = ${r(TRADER.drawings)}.`,
      `**Net profit:** ${n(TRADER.closing)} + ${n(TRADER.drawings)} − ${n(note.fresh)} − ${n(TRADER.opening)} = **${r(TRADER.profit)}**.`,
      '',
      'The **final statement of affairs** shows the adjusted figures, and its capital must be the closing capital you used.',
    ].join('\n'),
    table: {
      caption: 'Final statement of affairs on 31 March 2026 (₹)',
      head: ['Liabilities', '₹', 'Assets', '₹'],
      rows: [
        ['Creditors', n(z.creditors), 'Stock', n(z.stock)],
        ['Bank loan', n(z.loan), 'Debtors, less provision', n(z.debtors - TRADER.reserve)],
        ['Rent unpaid', n(note.rent), 'Furniture', n(z.furniture - TRADER.wornF)],
        ['Capital', n(TRADER.closing), 'Van', n(z.van - TRADER.wornV)],
        ['—', '—', 'Bank', n(z.bank)],
        ['Total', n(TRADER.total), 'Total', n(z.stock + z.debtors - TRADER.reserve + z.furniture - TRADER.wornF + z.van - TRADER.wornV + z.bank)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Interest, salary and commission**',
      'The comparison gives the profit before anything is credited to the owner for capital or work. Interest on capital and a partner’s salary are taken out of that profit afterwards, and interest on drawings is added to it. They only move amounts inside the capital, so the closing capital does not change.',
      '',
      'A commission to a manager is different. The manager is an outsider, so an unpaid commission is a debt and makes both the profit and the closing capital smaller.',
      '',
      '**Partners.** You do not need the closing capital of each partner. Take the combined capital at both ends and the drawings of all partners, and find **one** profit for the firm. Then divide it: salary, interest, and the rest in the ratio. The closing capitals that come out must add up to the combined closing capital. That is a check the sole trader does not have.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two partners',
    md: [
      `Asha and Bimal share profits 3:2. Capitals on 1 April 2025: Asha ${n(P.v.capA)}, Bimal ${n(P.v.capB)}. On 31 March 2026 the assets less the liabilities are ${n(P.v.closing)}. Drawings: Asha ${n(P.v.dA)}, Bimal ${n(P.v.dB)}. Interest on opening capitals at ${P.v.rate}%, and a salary of ${n(P.v.month)} a month to Bimal, not yet paid.`,
      '',
      `**Profit of the firm:** ${n(P.v.closing)} + ${n(P.v.dA + P.v.dB)} − ${n(P.v.capA + P.v.capB)} = ${r(P.profit)}.`,
      `**Left to be shared:** ${n(P.profit)} − salary ${n(P.salary)} − interest ${n(P.iA)} and ${n(P.iB)} = ${r(P.rest)}: Asha ${n(P.sA)}, Bimal ${n(P.sB)}.`,
      `**Asha:** ${n(P.v.capA)} + ${n(P.iA)} + ${n(P.sA)} − ${n(P.v.dA)} = ${r(P.endA)}.`,
      `**Bimal:** ${n(P.v.capB)} + ${n(P.iB)} + ${n(P.salary)} + ${n(P.sB)} − ${n(P.v.dB)} = ${r(P.endB)}.`,
      `**Check:** ${n(P.endA)} + ${n(P.endB)} = ${r(P.v.closing)}.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Order of work',
    steps: [
      { title: 'Opening statement of affairs', md: 'Take values as they were on the first day. Money that moved later may show what was due then.' },
      { title: 'Closing statement of affairs', md: 'Use the list as it stands. Mark which adjustments it contains.' },
      { title: 'Adjust the closing capital', md: 'Only for what the list does not contain, and only here.' },
      { title: 'Collect drawings and fresh capital', md: 'Follow the money in both directions between the owner and the business.' },
      { title: 'Compare, and divide if asked', md: 'Profit first. Then interest, salary and shares, and at the end the final statement of affairs.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why are drawings added back, when they are not income?**',
      'Think of a water tank. You know the level in the morning and in the evening, and you want to know how much rain fell in. If somebody took out buckets of water during the day, the evening level is too low by those buckets, so you add them. If somebody poured water in, you deduct it, since it was not rain.',
      '',
      'Drawings are the buckets taken out, and fresh capital is the water poured in. The rain is the profit. Nobody says that a bucket is rain. It is only needed to read the level rightly.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Single entry', 'A usual name for incomplete records. Some transactions have both effects entered, some one, some none.', 'Cash sales in the cash book only; rent owed nowhere.', 'Taking it for a system with rules of its own.'),
  card('c1', 'What a comparison of capitals cannot tell', 'Sales, purchases, expenses and the rate of gross profit. It gives one figure: the profit.', 'Profit ₹ 1,05,000, but from how much of sales nobody knows.', 'Expecting to find where the profit came from.'),
  card('c2', 'Statement of affairs', 'Assets and liabilities on one day, from lists and estimates. The capital is the balancing figure.', 'Assets ₹ 1,57,000, creditors ₹ 32,000: capital ₹ 1,25,000.', 'Believing that agreement of the sides proves it right.'),
  card('c2', 'Opening balances from later facts', 'What was collected later for old sales was due on the opening day. What was paid later for old bills was owed.', 'March electricity paid in April: a debt on 31 March.', 'Leaving out debts because nobody listed them.'),
  card('c3', 'Profit by comparison', 'Closing capital + drawings − fresh capital − opening capital.', '₹ 1,84,000 + ₹ 66,000 − ₹ 20,000 − ₹ 1,25,000 = ₹ 1,05,000.', 'Deducting the drawings.'),
  card('c3', 'Profit from changes only', 'Add the rises of assets and the falls of debts, deduct the opposite. That is the growth of the capital.', 'Loan repaid ₹ 10,000: the capital is higher by ₹ 10,000, and the bank is lower by as much.', 'Treating a repaid loan as a loss.'),
  card('c3', 'Income found from property', 'Growth of net property + living costs − gifts and other money that was not earned.', 'Growth ₹ 2,00,000 + living ₹ 3,00,000 − gift ₹ 50,000 = ₹ 4,50,000.', 'Forgetting that the family lived on something.'),
  card('c4', 'An adjustment that the list contains', 'Leave it alone. It has reduced or raised the capital already.', 'Wages unpaid ₹ 6,500 among the debts: no further entry.', 'Deducting it a second time from the profit.'),
  card('c4', 'Depreciation in a comparison', 'Bring the asset to its value of the closing day. For an asset bought in the year, count the months.', 'Van ₹ 80,000 from 1 October at 10%: ₹ 4,000.', 'Leaving the asset at the value of the opening day.'),
  card('c5', 'Drawings that hide', 'Goods at cost, private bills paid by the business, the private part of the rent, customers’ money kept by the owner.', 'Life premium by business cheque: drawings.', 'Counting only the cash taken each month.'),
  card('c5', 'Fresh capital that hides', 'Private savings, legacies and policies paid in, private things moved to the business, business debts paid privately.', 'A supplier paid from private savings: fresh capital.', 'Counting a loan from a relative.'),
  card('c6', 'Interest on capital and on drawings', 'Interest on capital is taken out of the profit, interest on drawings added to it. The closing capital stays the same.', 'Even monthly drawings: six months on average.', 'Changing the closing capital as well.'),
  card('c6', 'Commission to a manager', 'It is a debt to an outsider. The closing capital and the profit both fall by what is unpaid.', '10% after charging: profit before × 10 ÷ 110.', 'Treating it like interest on capital.'),
  card('c7', 'Profit of partners with incomplete records', 'Combined closing capital + all drawings − fresh capital − combined opening capital. Then divide.', '₹ 3,00,000 + ₹ 70,000 − ₹ 2,40,000 = ₹ 1,30,000.', 'Looking for a separate profit of each partner.'),
  card('c7', 'Check for partners', 'The closing capitals after the division add up to the combined closing capital.', '₹ 1,67,000 + ₹ 1,33,000 = ₹ 3,00,000.', 'Stopping before the check.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A tailor writes down cash received and paid, and keeps a page for each customer who buys on credit. Nothing else is written. Which figure of the year can be read from these records without any further work?',
    hints: ['Which of the four has a page of its own?'],
    working: 'The cash book shows money received and paid, so its balance is there. Sales on credit are spread over many pages, the cost of cloth used depends on stocks that were never counted, and the capital needs all assets and debts.',
    explanation: 'The cash balance can be read straight from the records.',
    choices: [
      ['The net profit', 'Took money received less money paid for the profit.', 'Unpaid bills, stocks and the wear of the machines are missing.', 'key'],
      'The cash balance on the last day',
      ['The cost of the cloth used', 'Took the payments for cloth as its use.', 'Stocks at both ends and unpaid bills are not known.'],
      ['The capital of the business', 'Forgot the assets and debts that were never written down.', 'The capital needs a list of everything owned and owed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The capital of Neha Bhat was ₹ 2,10,000 at both ends of the year. In July a business debt of ₹ 18,000 was paid out of the owner’s salary from another job. From October the owner took ₹ 7,000 a month from the shop. What is the result of the year?',
    hints: ['How many months are there from October to March?'],
    working: 'Drawings: 6 × ₹ 7,000 = ₹ 42,000. Fresh capital: ₹ 18,000. Profit: ₹ 2,10,000 + ₹ 42,000 − ₹ 18,000 − ₹ 2,10,000 = ₹ 24,000.',
    explanation: 'The shop made a profit of ₹ 24,000.',
    choices: [
      ['A profit of ₹ 42,000', 'Left out the business debt that was paid privately.', 'It raised the capital of the shop without being earned.', 'key'],
      ['Neither a profit nor a loss', 'Looked at the two capitals only.', 'They are equal, but money went out and came in between them.'],
      'A profit of ₹ 24,000',
      ['A loss of ₹ 24,000', 'Turned drawings and fresh capital the wrong way round.', 'More was taken out than was put in, and still the capital did not fall.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The profit of a trader was found as ₹ 96,000 by comparing two statements of affairs. Later two mistakes are found. The opening stock was listed ₹ 12,000 too high, and a debt of ₹ 5,000 to a supplier was left out of both statements. What is the right profit?',
    hints: ['Take the mistakes one at a time. Which capital does each one change?'],
    working: 'The opening capital falls by ₹ 12,000 for the stock, so the profit rises by ₹ 12,000. The debt lowers both capitals by ₹ 5,000, and the profit does not change. ₹ 96,000 + ₹ 12,000 = ₹ 1,08,000.',
    explanation: 'The right profit is ₹ 1,08,000.',
    choices: [
      ['₹ 84,000', 'Lowered the profit for the opening stock.', 'A smaller opening capital means that more was added in the year.', 'key'],
      ['₹ 1,03,000', 'Deducted the forgotten debt as well.', 'It was forgotten in both statements, so the difference between them is right.'],
      ['₹ 1,13,000', 'Added the forgotten debt.', 'It lowers both capitals by the same amount.'],
      '₹ 1,08,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'On 31 March 2026 a trader’s list shows debtors of ₹ 80,000. One of them, who owes ₹ 6,000, paid on 30 March straight into the trader’s private account. This is not noted anywhere. No other correction is needed. What happens to the closing capital and to the profit when this is put right?',
    hints: ['Does the customer still owe anything?', 'Who has the money now?'],
    working: 'Debtors fall to ₹ 74,000, so the closing capital falls by ₹ 6,000. The trader has taken ₹ 6,000 of business money, so drawings rise by ₹ 6,000. Closing capital + drawings is unchanged, and so is the profit.',
    explanation: 'The closing capital falls by ₹ 6,000, and the profit stays the same.',
    choices: [
      'The closing capital falls by ₹ 6,000, and the profit stays the same',
      ['Both fall by ₹ 6,000', 'Treated the money as lost.', 'The trader received it. It is a drawing, which is added back.', 'key'],
      ['Both stay the same', 'Left the customer among the debtors.', 'The customer has paid and owes nothing more.'],
      ['The closing capital stays the same, and the profit rises by ₹ 6,000', 'Added the drawings and forgot the debtors.', 'The debt has gone from the assets of the business at the same time.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A comparison of capitals gives a profit of ₹ 90,000. The capital at the start was ₹ 3,00,000, and interest on it at 6% has to be credited to the owner. What is the closing capital after this entry, if it was ₹ 3,40,000 before?',
    hints: ['Whose income is the interest, and out of whose profit does it come?'],
    working: 'Interest: ₹ 3,00,000 × 6% = ₹ 18,000. It is credited to the capital, and the profit credited to the same capital is lower by the same amount: ₹ 72,000 in place of ₹ 90,000.',
    explanation: 'The closing capital stays at ₹ 3,40,000.',
    choices: [
      ['₹ 3,58,000', 'Added the interest to the capital.', 'The profit that goes to the capital is lower by the same amount.', 'key'],
      ['₹ 3,22,000', 'Deducted the interest from the capital.', 'The interest is a charge on the profit, and goes to the owner.'],
      '₹ 3,40,000',
      ['₹ 4,12,000', 'Added the profit left after interest once more.', 'The closing capital contains the whole profit already.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a profit from two lists'),
  cardsLevel(T, 2, 'Cards: comparison and adjustments'),
  questionLevel(T, 3, 'recognition', 'What do the records tell?', 10, 0.8, {
    templateIds: ['A40.true-incomplete-records', 'A40.tf-incomplete-records', 'A40.statement-of-affairs-or-balance-sheet', 'A40.drawings-or-fresh-capital'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: adjust, collect, compare', 8, 0.7, {
    templateIds: ['A40.adjust-the-closing-capital', 'A40.closing-capital-put-right', 'A40.all-kinds-of-drawings', 'A40.profit-from-changes-only'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Missing figures, interest and partners', 10, 0.7, {
    templateIds: ['A40.match-missing-figure', 'A40.opening-capital-from-later-facts', 'A40.private-money-put-in', 'A40.profit-left-after-interest', 'A40.salary-and-share-of-a-partner', 'A40.true-partners-profit'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'complex', 'Hidden steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Incomplete records', definition: 'Books in which not every transaction has both of its effects entered.' },
  { term: 'Single entry', definition: 'A usual but loose name for incomplete records.' },
  { term: 'Statement of affairs', definition: 'A list of assets and liabilities on one day, drawn up without a full ledger. The capital is the balancing figure.' },
  { term: 'Final statement of affairs', definition: 'The closing statement of affairs after all adjustments. Also called the revised statement.' },
  { term: 'Comparison of capitals', definition: 'A way to find a profit from the capitals at two dates, the drawings and the fresh capital.' },
  { term: 'Fresh capital', definition: 'Private money or property that the owner puts into the business during the year.' },
  { term: 'Drawings', definition: 'Money, goods or services of the business that the owner uses for private purposes.' },
  { term: 'Net property', definition: 'All that a person owns, less all debts. Its growth helps to find an income that was not declared.' },
  { term: 'Combined capital', definition: 'The capitals of all partners taken together: the assets of the firm less its liabilities.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M3',
    unitTitle: 'Final accounts: commercial, not-for-profit and incomplete records',
    title: 'Incomplete records: profit from statements of affairs',
    summary:
      'What incomplete records are, and how a profit is found without sales or expenses: statements of affairs at both ends of the year, adjustments made once only, drawings and fresh capital that nobody noted, interest, commission, partners with combined capitals, the final statement of affairs, and income that was not declared.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
