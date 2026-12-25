/**
 * F26 Managing cash: motives and models: the topic pack. Why cash is held, float, the Baumol and Miller-Orr models,
 * borrowing and repaying in a cash budget, and what to do with too much or too little cash.
 */
import { baumolLot, cashPlanCost, millerOrr } from '@/engine/finance/workingCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F26';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why hold cash?', oneLiner: 'For known payments, for surprises, for chances, and because a bank asks for it.', links: ['c6', 'c5'] },
  { id: 'c2', title: 'Float and speed', oneLiner: 'Money on its way is float. Collect fast, bank daily, and pay on the last agreed day.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Baumol’s model', oneLiner: 'With an even use of cash, sell securities in lots of √(2 × need × cost of a sale ÷ rate).', links: ['c4', 'c6'] },
  { id: 'c4', title: 'The Miller-Orr model', oneLiner: 'With random flows, let cash move between two limits, and act only when it touches one.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Cash budget and its finance', oneLiner: 'Find each month’s gap against the minimum balance, borrow for it, and repay from the first surplus.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Too little or too much', oneLiner: 'Shortage costs penalties and lost chances. Idle cash costs the return it could earn.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

export const NEED = 36_00_000;
export const SALE = 180;
export const RATE = 9;
export const NOW = 3_00_000;
export const LOT = baumolLot(NEED, SALE, RATE);
export const COSTS = [cashPlanCost(NEED, SALE, RATE, NOW), cashPlanCost(NEED, SALE, RATE, LOT)] as const;
export const BAND = millerOrr(200, 6000 ** 2, 0.0002, 40_000);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The rate on the securities of Lohit Ltd rises from 9% to 16%. Everything else in the example stays the same. What happens to the economic lot of ₹ 1,20,000?',
    hints: ['Idle cash now costs more.', '√(9 ÷ 16) = 0.75.'],
    working: 'The lot changes with the square root of the rate: ₹ 1,20,000 × √(9 ÷ 16) = ₹ 1,20,000 × 0.75 = ₹ 90,000.',
    explanation: 'Cash in hand is dearer, so smaller lots are sold more often. The lot falls to ₹ 90,000.',
    choices: [
      '₹ 90,000',
      ['₹ 1,60,000', 'Moved the lot the same way as the rate.', 'When idle cash costs more, less of it should be held.', 'key'],
      ['₹ 67,500', 'Left out the square root.', 'The rate stands under a square root in the formula.'],
      ['₹ 1,20,000', 'Took the lot to depend on the need alone.', 'The rate is one of the three figures in the formula.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The balance in the Miller-Orr example has moved from ₹ 70,000 to ₹ 1,05,000. The upper limit is ₹ 1,30,000. What should the company do?',
    hints: ['When does the model act?'],
    working: '₹ 1,05,000 lies between ₹ 40,000 and ₹ 1,30,000, so neither limit has been reached.',
    explanation: 'Nothing. The balance may wander between the limits, as each transaction has a cost.',
    choices: [
      ['Buy securities worth ₹ 35,000', 'Went back to the return point at once.', 'The model waits until a limit is reached.', 'key'],
      'Nothing, as no limit has been reached',
      ['Sell securities worth ₹ 25,000', 'Filled the balance up to the upper limit.', 'The upper limit is a signal, not a target.'],
      ['Buy securities worth ₹ 65,000', 'Went down to the lower limit.', 'Even at a limit, the balance goes back to the return point.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Money that waits**',
      'Lohit Ltd runs a chain of repair shops. It keeps money in its bank account for four reasons:',
      '- **Transactions**: wages, rent and suppliers have to be paid on known dates.',
      '- **Precaution**: a customer may pay late, or a machine may break.',
      '- **Speculation**: a bargain may turn up, and only those with cash can take it.',
      '- **Compensation**: the bank may ask for a minimum balance in return for its services or a loan.',
      '',
      'Money in a current account earns little or nothing. **Too much cash** costs the return that it could earn elsewhere. **Too little** costs penalties, lost discounts, and trust. Managing cash is a search for the balance between the two.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Float: money on its way**',
      'When Lohit Ltd gives a supplier a cheque for ₹ 50,000, its cash book falls today, but the bank pays days later. That is **payment float**, and it leaves the bank’s balance higher. When a customer’s cheque is paid in, the cash book rises at once and the bank’s balance only after clearing. That is **collection float**. **Net float** is the first less the second.',
      'Good habits are simple: send invoices at once, take electronic payments, bank takings daily, collect in branch accounts near the customers and sweep the money to one main account, and pay on the last day that the terms allow. Electronic payment has cut float to very little, and writing cheques against money that has not arrived is risky.',
      'To judge a faster way of collecting: **cash freed = daily collections × days saved**. The gain each year is the interest on that sum, less the yearly cost.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how much to draw at a time?',
    md: [
      `Lohit Ltd needs ${r(NEED)} in cash over a year, at an even rate. The money sits in securities that earn ${RATE}% a year, and each sale costs ₹ ${SALE}. Now it sells ${r(NOW)} at the start of each month.`,
      'Selling rarely leaves much cash idle. Selling often costs fees. This is the economic order quantity once more, with cash in place of stock. **Baumol’s model** gives the lot:',
      `**√(2 × need × cost of a sale ÷ rate) = √(2 × ${n(NEED)} × ${SALE} ÷ 0.09) = ${r(LOT)}**`,
      'Need and rate must be for the **same period**. With a yearly rate, use the yearly need.',
    ].join('\n'),
    table: {
      caption: 'Yearly cost of two ways (₹)',
      head: ['Particulars', `Lots of ${n(NOW)}`, `Lots of ${n(LOT)}`],
      rows: [
        ['Sales in a year', String(NEED / NOW), String(NEED / LOT)],
        [`Cost of sales at ₹ ${SALE}`, n(COSTS[0].selling), n(COSTS[1].selling)],
        ['Average cash: half a lot', n(NOW / 2), n(LOT / 2)],
        [`Interest given up at ${RATE}%`, n(COSTS[0].interest), n(COSTS[1].interest)],
        ['Total cost', n(COSTS[0].total), n(COSTS[1].total)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The Miller-Orr model: when cash moves at random',
    steps: [
      { title: 'Set the lower limit', md: 'Managers choose it, for safety or because the bank asks for it. Say ₹ 40,000.' },
      { title: 'Work out the distance', md: 'Cube root of (**3 × cost of a transaction × variance of daily cash flow ÷ (4 × daily rate)**). With a cost of ₹ 200, a standard deviation of ₹ 6,000 a day and a rate of 0.02% a day: 3 × 200 × 3,60,00,000 ÷ (4 × 0.0002), and its cube root is **₹ 30,000**. Variance is the square of the standard deviation. The rate must be **for a day**.' },
      { title: 'Return point', md: `Lower limit + the distance = ₹ 40,000 + ₹ 30,000 = **${r(BAND.back)}**.` },
      { title: 'Upper limit', md: `Lower limit + 3 × the distance = **${r(BAND.upper)}**. The average balance is the lower limit + 4 ÷ 3 of the distance, or ${r(Math.round(BAND.average))}.` },
      { title: 'Act only at a limit', md: `At ${r(BAND.upper)}, buy securities for ₹ 60,000 and return to ${r(BAND.back)}. At ₹ 40,000, sell securities for ₹ 30,000 and return to ${r(BAND.back)}. In between, do nothing.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is the return point not half way up?**',
      'Every rupee in the bank costs interest each day, but a transaction costs money only when it happens. So the model lets the balance rest low. The price is that the lower limit is touched more often than the upper one.',
      'And why two models? Baumol’s suits a firm whose cash runs down evenly, like a fund that pays pensions each month. Miller-Orr suits a firm whose receipts and payments jump about.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The cash budget, with its finance**',
      'You know the cash budget: opening balance + receipts − payments. Finance adds four steps for each month:',
      '- Compare the balance with the **minimum** to be kept.',
      '- If it is short, borrow the gap, rounded **up** to the bank’s multiple.',
      '- If there is a surplus, repay the loan with its interest, rounded **down** to the multiple, so that the minimum stays.',
      '- If there is still a surplus, invest it until it is needed.',
      '',
      '**Where to put spare cash?** Look for safety first, then for quick access and a date that fits the need, and only then for yield. Treasury bills, short deposits, certificates of deposit, sound commercial paper and liquid funds are usual homes. Check that the income covers the cost of buying and selling. A long or risky security may earn more, but its price can be down on the day the money is needed.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Four motives for holding cash', 'Transaction, precaution, speculation, compensation.', 'Cash for Friday’s wages: transaction.', 'Calling cash for a known tax payment precautionary.'),
  card('c1', 'Speculative motive for cash', 'Cash kept ready to gain from a chance, such as a sudden low price.', 'Money kept to buy gold if it falls.', 'Mixing it up with cover for bad luck, which is precaution.'),
  card('c1', 'What does idle cash cost?', 'The return it could have earned: an opportunity cost that no bill shows.', '₹ 10 lakh idle at 9% costs ₹ 90,000 a year.', 'Taking cash as free to hold.'),
  card('c2', 'Payment float and collection float', 'Payment: cheques given out that the bank has not yet paid. Collection: cheques paid in that are not yet cleared.', 'Bank’s balance = cash book + payment float − collection float.', 'Exchanging the signs.'),
  card('c2', 'Cash freed by faster collection', 'Daily collections × days saved. It is freed once; the interest on it is saved each year.', '₹ 4 lakh × 2 days = ₹ 8 lakh.', 'Counting the ₹ 8 lakh as a yearly gain.'),
  card('c2', 'Ways to speed receipts and slow payments', 'Receipts: collection centres, a lock box emptied by the bank, daily banking. Payments: one paying office, and the last agreed day.', 'A lock box: customers post cheques straight to the bank.', 'Slowing payments beyond the agreed terms.'),
  card('c3', 'Baumol’s economic lot of cash', '√(2 × need × cost of a sale ÷ rate), with need and rate for the same period.', '√(2 × 36,00,000 × 180 ÷ 0.09) = ₹ 1,20,000.', 'Using a month’s need with a year’s rate.'),
  card('c3', 'Yearly cost of a cash plan', 'Sales in a year × cost of a sale + half a lot × rate.', '30 × ₹ 180 + ₹ 60,000 × 9% = ₹ 10,800.', 'Taking interest on the full lot.'),
  card('c3', 'How do the need and the rate move the Baumol lot?', 'By square roots. Four times the need doubles the lot. Four times the rate halves it.', 'Rate from 9% to 16%: the lot falls by a quarter.', 'Expecting it to move in proportion.'),
  card('c4', 'Miller-Orr: distance to the return point', 'Cube root of (3 × cost of a transaction × variance of daily flow ÷ (4 × daily rate)).', '₹ 30,000 in the example of the lesson.', 'Using the yearly rate, or the standard deviation in place of the variance.'),
  card('c4', 'Miller-Orr: the three levels', 'Lower limit L, return point L + distance, upper limit L + 3 × distance.', '₹ 40,000, ₹ 70,000 and ₹ 1,30,000.', 'Setting the return point half way.'),
  card('c4', 'Baumol or Miller-Orr?', 'Baumol: cash is used evenly and is known. Miller-Orr: cash moves at random.', 'A pension fund, and a trader with uneven sales.', 'Using Baumol where receipts jump about.'),
  card('c5', 'Loan to keep a minimum balance', 'Minimum − (opening + receipts − payments), rounded up to the bank’s multiple.', 'A gap of ₹ 3,92,000 with multiples of ₹ 50,000: borrow ₹ 4,00,000.', 'Rounding down, or forgetting the minimum.'),
  card('c5', 'Repaying a loan from a surplus', 'Cash above the minimum has to cover the part repaid and the interest due with it.', '₹ 1,14,500 to spare: repay ₹ 1,00,000 and interest of ₹ 4,500.', 'Using all the spare cash for the loan itself.'),
  card('c6', 'Choosing a home for spare cash', 'Safety first, then quick access and a matching date, then yield.', 'Bills that mature just before the tax is due.', 'Picking the highest yield.'),
  card('c6', 'Probability model of cash', 'Managers put chances on the net cash flow of the coming period, and invest cash as long as one more rupee invested is expected to earn more than the shortage it risks.', 'A 5% chance of a shortage may be worth taking, a 40% chance not.', 'Taking the expected flow as certain.'),
  card('c6', 'Best level of cash', 'Where the return given up and the expected cost of shortage together are lowest.', 'Add both costs for each level.', 'Setting a month’s shortage cost against a year’s interest.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company has a bank limit that it can draw on at any hour. How does this change the cash that it holds for precaution?',
    hints: ['What is the reserve there for?'],
    working: 'The reserve covers surprises. If money can be drawn at once, part of that cover is already there.',
    explanation: 'It can hold less. The unused limit does the work of part of the reserve.',
    choices: [
      ['It must hold more, to be able to repay the bank', 'Took a limit for a loan already drawn.', 'An unused limit has nothing to repay.', 'key'],
      ['Nothing changes, as a limit is not cash', 'Looked at the form and not at the use.', 'In an emergency, a limit that can be drawn at once serves like cash.'],
      'It can hold less, as the limit stands ready',
      ['It should hold none, as the bank will always lend', 'Went too far.', 'Limits can be cut or run out, so some cash of its own is wise.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company’s yearly need for cash grows to four times its size. The cost of a sale of securities and the rate stay the same. By Baumol’s model, how do the lot and the number of sales in a year change?',
    hints: ['√4 = 2.'],
    working: 'The lot grows with the square root of the need: it doubles. Four times the need, met in lots twice as large, takes twice as many sales.',
    explanation: 'Both double. So the average balance grows more slowly than the business.',
    choices: [
      ['The lot is four times as large, and the number of sales stays', 'Left out the square root.', 'The need stands under a square root.', 'key'],
      ['The lot stays, and there are four times as many sales', 'Kept the lot fixed.', 'A larger need calls for a larger lot too.'],
      ['The lot doubles, and the number of sales stays', 'Stopped half way.', 'Lots of twice the size meet only half of a need that is four times as large.'],
      'Both the lot and the number of sales double',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The daily cash flow of a trader becomes much more uncertain. The trader uses the Miller-Orr model, and keeps the same lower limit. What happens to the return point and the upper limit?',
    hints: ['Where does the variance stand in the formula?'],
    working: 'A larger variance makes the cube root larger. The return point is one distance above the lower limit, and the upper limit three.',
    explanation: 'Both rise, and the upper limit rises three times as much, so the band is wider.',
    choices: [
      ['Both fall, to keep less cash at risk', 'Took uncertainty as a reason to hold less.', 'With wilder swings, a narrow band would call for too many transactions.', 'key'],
      ['The return point rises, and the upper limit falls', 'Moved the two against each other.', 'Both depend on the same distance.'],
      'Both rise, and the band between the limits is wider',
      ['Neither moves, as the lower limit is the same', 'Tied all levels to the lower limit alone.', 'The distance depends on the variance.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A cash budget shows closing balances of ₹ 40,000, −₹ 60,000 and ₹ 90,000 for three months, before any loan. The company must keep at least ₹ 25,000. Interest is to be ignored. What does it need?',
    hints: ['By how much does the worst month fall short of the minimum?', 'Can the loan be repaid in the third month?'],
    working: 'Month 2: ₹ 25,000 + ₹ 60,000 = ₹ 85,000 short. Month 3: ₹ 90,000 without the loan, so the loan can be repaid and ₹ 90,000 is left.',
    explanation: 'It needs a loan of ₹ 85,000 for the second month only, and can repay it in the third.',
    choices: [
      ['A loan of ₹ 60,000 in month 2, repaid in month 3', 'Left out the minimum balance.', 'The balance has to reach ₹ 25,000, not just nil.', 'key'],
      ['A loan of ₹ 85,000 from month 1 on, never repaid', 'Took a short need for a lasting one.', 'Month 1 has enough, and month 3 has a surplus.'],
      'A loan of ₹ 85,000 in month 2, repaid in month 3',
      ['No loan, as the three balances add up to ₹ 70,000', 'Added balances of different months.', 'Money of the third month cannot pay the bills of the second.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A treasurer keeps ₹ 1 crore, needed in 30 days for wages and tax, in shares that have risen by 3% in the last month. The bank would pay 0.5% for the month. The treasurer says that this earns six times as much. What is the best comment?',
    hints: ['What if the shares fall by 6% next week?'],
    working: 'The 3% is past. The money has a fixed use in 30 days, and a fall in price would leave the wages short.',
    explanation: 'Past gain is no promise. Money with a fixed date needs safety and quick access before yield.',
    choices: [
      ['A sound plan, if the shares are sold just in time', 'Counted on choosing the right day.', 'Nobody knows on which day the price will be high enough.', 'key'],
      ['A sound plan, as 3% is well above 0.5%', 'Compared a past gain with a sure income.', 'The two differ in risk, not only in size.'],
      ['A poor plan, as cash should never be invested', 'Went too far the other way.', 'Spare cash can earn, if it is safe and ready in time.'],
      'A poor plan, as the money has a fixed and near use',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: money that waits'),
  cardsLevel(T, 2, 'Cards: motives, float and models'),
  questionLevel(T, 3, 'recognition', 'Motives and habits', 10, 0.8, { templateIds: ['F26.which-motive', 'F26.true-managing-cash', 'F26.tf-cash'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Baumol, step by step', 8, 0.7, { templateIds: ['F26.economic-lot-of-securities', 'F26.days-between-sales', 'F26.yearly-cost-of-a-cash-plan', 'F26.lot-when-periods-differ'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Limits, and what to do at them', 10, 0.7, {
    templateIds: ['F26.upper-limit-by-miller-orr', 'F26.what-to-do-today', 'F26.return-point-by-miller-orr', 'F26.saving-from-the-economic-lot'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Budget, float and spare cash', 10, 0.7, {
    templateIds: ['F26.loan-to-keep-a-minimum-balance', 'F26.gain-from-faster-collection', 'F26.days-that-cover-the-cost', 'F26.gain-on-spare-cash', 'F26.short-or-spare'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Transaction motive', definition: 'Holding cash for payments that are known and expected.' },
  { term: 'Precautionary motive', definition: 'Holding cash against needs that may or may not arise.' },
  { term: 'Speculative motive', definition: 'Holding cash to be ready for a chance of gain.' },
  { term: 'Float', definition: 'The difference between the balance in the cash book and at the bank that comes from money on its way.' },
  { term: 'Lock box', definition: 'A post box to which customers send cheques, emptied by the bank, which credits the company at once.' },
  { term: 'Concentration banking', definition: 'Collecting money in accounts near the customers and moving it to one main account.' },
  { term: 'Baumol’s model', definition: 'A model for the cheapest sum to turn into cash at a time, when cash is used at an even rate.' },
  { term: 'Miller-Orr model', definition: 'A model that lets cash move at random between two limits, with a point to which it is brought back.' },
  { term: 'Return point', definition: 'The balance to which cash is brought back when it reaches a limit.' },
  { term: 'Near-cash asset', definition: 'A safe, short-term holding that can be turned into cash quickly without much loss.' },
  { term: 'Minimum cash balance', definition: 'The balance below which a company does not want its cash to fall.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Managing cash: motives and models',
    summary:
      'The four motives for holding cash, float and faster collection, the economic lot of Baumol’s model, the limits and return point of the Miller-Orr model, loans and repayments in a cash budget with a minimum balance, and safe homes for spare cash.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
