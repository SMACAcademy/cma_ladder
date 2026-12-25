/** F08 Money market and its instruments: the topic pack, a theory topic. */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F08';

const concepts: Concept[] = [
  { id: 'c1', title: 'What the money market is', oneLiner: 'Large sums for up to one year, between sound names, without a fixed place.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Call, notice and term money', oneLiner: 'Unsecured loans: overnight, up to 14 days, or up to one year.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Treasury bills', oneLiner: 'The Centre borrows for 91, 182 or 364 days, at a discount.', links: ['c8', 'c1'] },
  { id: 'c4', title: 'Commercial paper', oneLiner: 'An unsecured promise of a well-rated company, 7 days to one year.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'Certificates of deposit', oneLiner: 'A bank deposit that can be sold on, 7 days to one year.', links: ['c4', 'c2'] },
  { id: 'c6', title: 'Repo and reverse repo', oneLiner: 'Sell securities and buy them back: a loan with security.', links: ['c2', 'c8'] },
  { id: 'c7', title: 'Bills and promissory notes', oneLiner: 'A bill is an order to pay. A note is a promise to pay.', links: ['c4', 'c1'] },
  { id: 'c8', title: 'Government securities', oneLiner: 'Bills, dated bonds and State bonds, held through the Reserve Bank.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** A 91-day treasury bill for ₹ 100. */
export const BILL = { price: 98.6, days: 91 };
export const BILL_YIELD = ((100 - BILL.price) / BILL.price) * (365 / BILL.days) * 100;
/** A repo of seven days against Government bonds. */
export const REPO = { worth: 5_00_00_000, cut: 4, rate: 6, days: 7 };
export const LENT = (REPO.worth * (100 - REPO.cut)) / 100;
export const COST = Math.round((LENT * REPO.rate * REPO.days) / 36_500);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A treasury bill of 73 days is sold at ₹ 99 for each ₹ 100. What is its yearly yield, with a year of 365 days?',
    hints: ['Gain ÷ price × 365 ÷ days.'],
    working: '1 ÷ 99 × 365 ÷ 73 = 1 ÷ 99 × 5 = 5.05%.',
    explanation: '5.05%. The gain of ₹ 1 is earned on ₹ 99, and 73 days fit five times into the year.',
    choices: [
      ['5.00%', 'Set the gain against the face value.', 'The buyer has laid out ₹ 99 and not ₹ 100.', 'key'],
      '5.05%',
      ['1.01%', 'Gave the gain for 73 days.', 'It has to be brought to a year.'],
      ['5.15%', 'Compounded the gain.', 'The yield of a treasury bill is quoted as a simple rate.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A bank gives bonds worth ₹ 10 crore in a repo and gets ₹ 9.7 crore. Why does the lender not give the full ₹ 10 crore?',
    hints: ['What could happen to the bonds until they are given back?'],
    working: 'The difference of ₹ 0.3 crore is the haircut, 3% of the market value.',
    explanation: 'It is a safeguard. If the bank fails and the bonds have dropped in price, the lender can still get its money by selling them.',
    choices: [
      ['It takes its interest beforehand', 'Took the haircut for interest.', 'Interest is paid at the end, when the bonds are bought back.', 'key'],
      ['It pays the tax for the bank', 'Looked at tax.', 'Tax has no part in the haircut.'],
      ['The bonds have lost 3% already', 'Took a possible loss for a real one.', 'They are worth ₹ 10 crore today.'],
      'It keeps room for a fall in their price',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'A bank has ₹ 200 crore too much tonight. Another has ₹ 200 crore too little. The **money market** brings them together. It deals in funds for **up to one year**, in large sums, between banks, funds, companies and the Government. It has no fixed place.',
      '',
      '**Unsecured loans between institutions** (Directions of the Reserve Bank of 30 November 2026)',
      '- **Call money:** overnight.',
      '- **Notice money:** up to 14 days.',
      '- **Term money:** more than 14 days, up to one year.',
      'In call and notice money only banks and primary dealers deal with one another. In term money, large finance companies may take part as well, and companies may lend, but not borrow.',
      '',
      'Interest is counted by the day: **sum × rate × days ÷ 365**. For ₹ 100 crore at 6% from Friday to Monday it is 100 crore × 6% × 3 ÷ 365 = ₹ 4,93,151.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: price and yield of a treasury bill',
    md: [
      `A **treasury bill** is short-term debt of the Central Government. It pays no interest. It is sold below face value and repaid at face value. The usual terms are 91, 182 and 364 days.`,
      '',
      `A ${BILL.days}-day bill costs ₹ ${toDecimals(BILL.price, 2)} for each ₹ 100.`,
      '',
      '1. Gain: 100 − 98.60 = ₹ 1.40',
      '2. On the price: 1.40 ÷ 98.60 = 1.4199%',
      `3. For a year: 1.4199% × 365 ÷ 91 = **${toDecimals(BILL_YIELD, 2)}%**`,
      '',
      'The other way round, a buyer who wants 6% pays 100 ÷ (1 + 6% × 91 ÷ 365) = ₹ 98.53.',
      '',
      'If the bill is sold early, the return depends on the price of that day. For gaps of less than 91 days the Centre also sells **cash management bills**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two papers side by side (rules in force in December 2026)',
      head: ['Point', 'Commercial paper', 'Certificate of deposit'],
      rows: [
        ['Issuer', 'Companies, finance companies and other large bodies', 'Commercial, regional rural and small finance banks'],
        ['Term', '7 days to one year', '7 days to one year'],
        ['Amount of each', '₹ 5 lakh and multiples', '₹ 5 lakh and multiples'],
        ['Price', 'At a discount', 'At a discount, or with interest'],
        ['Security', 'None', 'None, but a bank stands behind it'],
        ['Rating', 'At least A3', 'No such limit in the rules'],
        ['Before the due date', 'Can be sold', 'Can be sold; the bank may buy back after 7 days'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: a repo',
    md: [
      'In a **repo** a holder sells securities and agrees to buy them back on a later day at a price fixed now. In substance this is a loan with security. For the lender, the same deal is a **reverse repo**. It may run from one day to one year.',
      '',
      `A bank gives Government bonds with a market value of ${r(REPO.worth)} for ${REPO.days} days. The **haircut** is ${REPO.cut}%, and the **repo rate** is ${REPO.rate}%.`,
      '',
      `1. Money lent: ${r(REPO.worth)} × 96% = ${r(LENT)}`,
      `2. Interest: ${r(LENT)} × 6% × 7 ÷ 365 = ${r(COST)}`,
      `3. Price for buying back: **${r(LENT + COST)}**`,
      '',
      'The coupon of the bonds plays no part in this. It stays with the bank that gave them.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Bills and notes from trade**',
      '- A **bill of exchange** is an **order**: the seller of goods (drawer) orders the buyer (drawee) to pay a sum on a date. When the buyer has signed, the bill is accepted.',
      '- A **promissory note** is a **promise**: the debtor (maker) promises to pay, without conditions.',
      'A holder in need of cash **discounts** the bill. The bank pays the sum less its interest until the due date. For ₹ 5,00,000 due in 73 days at 10%: 5,00,000 × 10% × 73 ÷ 365 = ₹ 10,000, so ₹ 4,90,000 are paid out.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Government securities**',
      '- **Treasury bills** and cash management bills: short, Centre only.',
      '- **Dated securities:** bonds of the Centre for some years up to several decades, mostly with a coupon each half-year.',
      '- **State Government securities:** bonds of the States. States issue no treasury bills.',
      '',
      'The Reserve Bank sells them by **auction**. Bids are sorted by yield, and the lowest are served first until the amount is placed. The last yield accepted is the **cut-off**. Small investors can bid without naming a yield.',
      '',
      '**Counting days:** treasury bills use the actual days and 365. Dated bonds use 30 days for each month and 360 for the year.',
      '',
      'In rupees the State is regarded as a sure payer. The **price** of its bonds still falls when market rates rise, and most so for long ones.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do overnight rates matter to people who never borrow overnight?**',
      'They are the first step of a ladder. If banks pay more for money tonight, they soon ask more from companies and households.',
      'So the Reserve Bank steers the shortest rate. It lends to banks by repo when money is tight, and takes money in when there is too much.',
      'The rest of the ladder follows, though not at once and not in full.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Money market', 'The market for funds of up to one year.', 'Banks, funds, companies, the Government.', 'Looking for a building.'),
  card('c1', 'Wholesale market', 'Few parties, very large sums.', '₹ 5 lakh is the smallest unit of many papers.', 'Thinking of coins and notes.'),
  card('c2', 'Call, notice, term', 'Overnight; up to 14 days; more than 14 days to one year.', 'Friday to Monday is still call money.', 'Counting only one day over a weekend.'),
  card('c2', 'Interest by the day', 'Sum × rate × days ÷ 365.', '₹ 100 crore, 6%, 3 days: ₹ 4,93,151.', 'Using 360 days.'),
  card('c3', 'Treasury bill', 'Debt of the Centre for 91, 182 or 364 days, sold at a discount.', '₹ 98.60 now, ₹ 100 later.', 'Expecting a coupon.'),
  card('c3', 'Yield of a bill', '(100 − price) ÷ price × 365 ÷ days.', '1.40 ÷ 98.60 × 365 ÷ 91 = 5.70%.', 'Dividing by the face value.'),
  card('c3', 'Price of a bill', '100 ÷ (1 + yield × days ÷ 365).', '6%, 91 days: ₹ 98.53.', 'Taking the yield off the face value.'),
  card('c4', 'Commercial paper', 'An unsecured short note of a company, sold at a discount.', '₹ 5 lakh and multiples, 7 days to one year, at least A3.', 'Expecting security or an underwriter.'),
  card('c4', 'Danger of commercial paper', 'It has to be renewed or repaid at each due date.', 'Buyers stay away in a crisis.', 'Paying for a factory with it.'),
  card('c5', 'Certificate of deposit', 'A deposit with a bank that can be sold on.', 'A fund sells it after 80 days.', 'Asking the bank to repay it on demand.'),
  card('c6', 'Repo', 'Sale of securities with a promise to buy them back.', '₹ 4.8 crore against bonds of ₹ 5 crore for a week.', 'Seeing a real sale in it.'),
  card('c6', 'Reverse repo', 'The same deal from the side of the lender.', 'Money out, securities in.', 'Taking it for a different deal.'),
  card('c6', 'Haircut', 'The part of the market value that is not lent.', '4% of ₹ 5 crore: ₹ 20 lakh.', 'Taking it for interest.'),
  card('c7', 'Bill of exchange', 'An order to pay, drawn by the creditor.', 'Seller draws, buyer accepts.', 'Calling it a promise.'),
  card('c7', 'Promissory note', 'A promise without conditions, made by the debtor.', '“I promise to pay ₹ 50,000 on 1 May.”', 'Adding “if I can”.'),
  card('c7', 'Discounting', 'Cash before the due date, less interest for the days left.', '₹ 5,00,000, 73 days, 10%: ₹ 4,90,000.', 'Counting the days that are over.'),
  card('c8', 'Dated security', 'A bond of the Centre for some years, mostly with a coupon each half-year.', '₹ 1,00,000 at 7%: ₹ 3,500 each half-year.', 'Working on the price in place of the face value.'),
  card('c8', 'Counting days', 'Treasury bills: actual days and 365. Dated bonds: 30 and 360.', '91 ÷ 365 against 30 × 3 ÷ 360.', 'Mixing the two.'),
  card('c8', 'Cut-off yield', 'The last yield accepted at an auction.', 'Lowest yields first, until the amount is placed.', 'Serving the highest yields first.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A 182-day bill was bought at ₹ 97.20 for each ₹ 100 and is sold after 73 days at ₹ 98.40. What did the seller earn a year, with a year of 365 days?',
    hints: ['Gain on the price paid, for the days held.'],
    working: '1.20 ÷ 97.20 = 1.2346%. × 365 ÷ 73 = × 5 = 6.17%.',
    explanation: '6.17%. Only the days held count, and not the term of the bill.',
    choices: [
      ['5.78%', 'Took the yield to the end of the term.', 'This is 2.80 ÷ 97.20 × 365 ÷ 182. The bill was sold earlier.', 'key'],
      ['2.48%', 'Spread the gain over 182 days.', 'It was earned in 73 days.'],
      '6.17%',
      ['1.23%', 'Gave the gain for 73 days.', 'It has to be brought to a year.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company wants to pay for a new plant with commercial paper of 90 days, which it means to renew for ten years. What is the main objection?',
    hints: ['What happens if nobody buys the new paper on one of the forty due dates?'],
    working: 'The plant brings its money back in many years, but the debt falls due every 90 days.',
    explanation: 'A long need is met with short money. If buyers stay away once, the company cannot repay.',
    choices: [
      ['Commercial paper costs more than shares', 'Turned the costs round.', 'Short debt of a sound company is mostly cheap.', 'key'],
      'Money for ten years hangs on each renewal',
      ['Commercial paper needs a charge on the plant', 'Took it for a secured loan.', 'It is without security.'],
      ['Commercial paper must run for a full year', 'Took the longest term for the only one.', '90 days are allowed.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'Asha writes: “I promise to pay Ben ₹ 80,000 on 1 June”, and signs. What is this?',
    hints: ['An order or a promise? Who has signed?'],
    working: 'The debtor promises to pay a certain sum on a certain date, without conditions.',
    explanation: 'A promissory note. Asha is the maker, and Ben is the payee.',
    choices: [
      ['A bill of exchange', 'Took a promise for an order.', 'In a bill the creditor orders the debtor to pay.', 'key'],
      ['A cheque', 'Overlooked the bank.', 'A cheque is an order to a bank.'],
      ['A certificate of deposit', 'Mixed it up with a paper of a bank.', 'Asha is no bank and has taken no deposit.'],
      'A promissory note',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A bank needs ₹ 50 crore from Friday to Tuesday, as Monday is a holiday. Call money costs 6.4%, and a repo against its bonds 5.9%. How much does the repo save, with a year of 365 days?',
    hints: ['Count the nights, and take the difference between the rates.'],
    working: 'Days: 4. ₹ 50 crore × (6.4% − 5.9%) × 4 ÷ 365 = ₹ 50,00,00,000 × 0.5% × 4 ÷ 365 = ₹ 27,397.',
    explanation: '₹ 27,397. The repo is cheaper because the lender holds security.',
    choices: [
      ['₹ 6,849', 'Counted one day.', 'The money is out until Tuesday, which is four days.', 'key'],
      ['₹ 25,00,000', 'Took the difference for a whole year.', 'The money is needed for four days.'],
      '₹ 27,397',
      ['₹ 3,23,288', 'Gave the interest of the repo.', 'The question asks for the difference between the two.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Bills of ₹ 1,000 crore are offered. Bids: A ₹ 500 crore at 5.60%, B ₹ 300 crore at 5.62%, C ₹ 400 crore at 5.64%, D ₹ 600 crore at 5.67%. The lowest yields are served first. What is the cut-off, and what does C get?',
    hints: ['How much is left after A and B?'],
    working: 'A and B: 500 + 300 = 800. Left: 1,000 − 800 = 200. C asked for 400 and gets 200. D gets nothing.',
    explanation: 'The cut-off is 5.64%, and C gets ₹ 200 crore.',
    choices: [
      ['5.67%, and C gets ₹ 400 crore', 'Went on to the last bid.', 'After C the amount has been placed.', 'key'],
      '5.64%, and C gets ₹ 200 crore',
      ['5.62%, and C gets nothing', 'Stopped too early.', 'After B only ₹ 800 crore have been placed.'],
      ['5.60%, and C gets ₹ 400 crore', 'Served the largest yields first.', 'The Government wants to pay as little as possible.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: money for a night, money for a year'),
  cardsLevel(T, 2, 'Cards: papers and rates'),
  questionLevel(T, 3, 'recognition', 'Name the instrument', 10, 0.8, {
    templateIds: ['F08.match-instrument-and-mark', 'F08.which-government-paper-is-this', 'F08.true-of-the-money-market', 'F08.tf-bills-and-notes'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 4, 'practice', 'Counting days', 8, 0.7, { templateIds: ['F08.interest-on-call-money', 'F08.yield-of-a-treasury-bill', 'F08.half-yearly-coupon-of-a-government-bond'] }),
  questionLevel(T, 5, 'guided', 'Prices and discounts', 8, 0.7, { templateIds: ['F08.price-of-a-treasury-bill', 'F08.cash-for-a-trade-bill', 'F08.repo-rate-from-the-two-prices', 'F08.price-of-a-certificate-sold-early'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Who may do what?', 8, 0.7, { templateIds: ['F08.which-unsecured-loan-is-allowed', 'F08.three-statements-on-paper-and-certificates', 'F08.may-this-paper-be-issued', 'F08.true-of-government-securities'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Repo and spare cash', 8, 0.7, { templateIds: ['F08.cases-of-repo', 'F08.where-to-put-or-find-cash', 'F08.repo-rate-from-the-two-prices', 'F08.sum-paid-back-in-a-repo'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Money market', definition: 'The market for funds of up to one year.' },
  { term: 'Call money', definition: 'Unsecured money lent overnight between banks and primary dealers.' },
  { term: 'Primary dealer', definition: 'A firm that takes part in auctions of Government securities and keeps a market in them.' },
  { term: 'Treasury bill', definition: 'Short-term debt of the Central Government, sold at a discount.' },
  { term: 'Cash management bill', definition: 'Debt of the Central Government for less than 91 days, for passing gaps.' },
  { term: 'Discount', definition: 'The gap between the face value and the lower price paid today.' },
  { term: 'Commercial paper', definition: 'An unsecured short-term promise of a company to pay.' },
  { term: 'Certificate of deposit', definition: 'A bank deposit in the form of a security that can be sold.' },
  { term: 'Repo', definition: 'A sale of securities with an agreement to buy them back at a price fixed now.' },
  { term: 'Haircut', definition: 'The part of the market value of a security that a lender does not lend.' },
  { term: 'Margin call', definition: 'A demand for more security after the security given has lost value.' },
  { term: 'Bill of exchange', definition: 'A written order of a creditor to a debtor to pay a sum.' },
  { term: 'Dated security', definition: 'A Government bond that runs for some years to a named date.' },
  { term: 'Cut-off yield', definition: 'The highest yield accepted at an auction of Government securities.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M2',
    unitTitle: 'Institutions and instruments in financial markets',
    title: 'Money market and its instruments',
    summary:
      'Funds for up to one year: call, notice and term money, treasury bills, commercial paper, certificates of deposit, repo, trade bills and Government securities, with prices and yields by the day.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
