/**
 * E26 The central bank and the money market: the topic pack. The money market is taken as funds for up to one year:
 * call money overnight, notice money for 2 to 14 days, term money beyond that. How the instruments of
 * credit control work is E18's subject and is only named here. Prices and rates are examples.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E26';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card.${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

/** The right option is a bare text; a wrong one carries its mistake and the reason. */
type Option = string | readonly [text: string, mistake: string, why: string, key?: 'key'];

function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, options: readonly Option[], hint: string, working: string, explanation: string, conventions: string[] = []): McqQuestion {
  const letters: OptionId[] = ['a', 'b', 'c', 'd'];
  const right = options.findIndex((o) => typeof o === 'string');
  return {
    id,
    templateId: id.startsWith('hw') ? 'hw' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions,
    hints: [hint],
    working: [{ title: 'Working', text: working }],
    explanation,
    options: options.map((o, i) => ({ id: letters[i] as OptionId, text: typeof o === 'string' ? o : o[0] })),
    answer: letters[right] as OptionId,
    errors: options.flatMap((o, i) =>
      typeof o === 'string' ? [] : [{ value: letters[i] as OptionId, mistake: o[1], why: o[2], ...(o[3] === 'key' ? { key: true as const } : {}) }],
    ),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const concepts: Concept[] = [
  { id: 'c1', title: 'What a central bank is', oneLiner: 'The bank at the head of the system: owned by the State, run in the public interest, serving the Government and banks.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Note issue; banker to the Government', oneLiner: 'It issues all currency notes except the one-rupee note, and it keeps the Government’s accounts, manages its debt and advises it.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Bankers’ bank; lender of last resort', oneLiner: 'It keeps the reserves of banks, settles their dues, and lends to a sound bank that can find cash nowhere else.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Credit and foreign exchange', oneLiner: 'It influences how much banks lend, holds the nation’s foreign reserves and steadies the rupee.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'What the money market is', oneLiner: 'A network, not a place, that deals in safe and liquid claims for up to one year.', links: ['c6', 'c7', 'c8'] },
  { id: 'c6', title: 'Money market instruments', oneLiner: 'Call and notice money, treasury bills, commercial paper, certificates of deposit and trade bills: know each by its borrower.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Who takes part', oneLiner: 'The RBI, banks, mutual funds, companies and Governments in the organised sector; moneylenders and indigenous bankers outside it.', links: ['c5'] },
  { id: 'c8', title: 'Money market and capital market', oneLiner: 'Up to one year, liquid and low risk on one side; long-term funds and shares on the other.', links: ['c5', 'c6'] },
];

const lessonChecks = [
  mcq(
    'lesson:E26:01', 'c3', 'easy',
    'Pamba Bank has sound assets but no cash left after a rush of withdrawals. No other bank will lend to it. The central bank gives it a short loan against Government securities. Which function is this?',
    [
      ['Banker to the Government', 'Took Government securities for the Government.', 'The securities are only the cover. The one that is helped is a bank.', 'key'],
      'Lender of last resort',
      ['Issue of currency notes', 'Looked at the cash and not at the purpose.', 'The purpose here is to help a bank that is short of cash.'],
      ['Custodian of foreign exchange reserves', 'Named a function about foreign currency.', 'No foreign currency is involved.'],
    ],
    'Had Pamba Bank tried everyone else?', 'Sound bank + no cash + no other lender = last resort.', 'The central bank is the final source of cash for a sound bank.',
  ),
  mcq(
    'lesson:E26:02', 'c6', 'easy',
    'A company sells its own unsecured promise to pay ₹ 25 crore after four months. What is this paper called?',
    [
      ['A certificate of deposit', 'Gave a company the paper of a bank.', 'A certificate of deposit is issued by a bank.', 'key'],
      ['A treasury bill', 'Gave a company the paper of the Government.', 'Only the Government of India issues treasury bills.'],
      ['A debenture', 'Chose a long-term instrument.', 'Debentures are long-term; this runs for four months.'],
      'Commercial paper',
    ],
    'Who is the borrower?', 'Borrower: a company. Period: under one year. Security: none.', 'A company’s short-term unsecured promissory note is commercial paper.',
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The bank behind the banks**',
      'Lakshmi in Thanjavur banks with a commercial bank. Where does that bank keep its own money? With the **Reserve Bank of India**, the central bank. The RBI does not open savings accounts for people like Lakshmi. Its customers are the Government and the banks.',
      '',
      'The RBI began work in 1935, with private shareholders, and has been owned by the Government since 1949. It does not work for profit. Its aims are stable prices, a stable rupee and a sound banking system that helps the economy to grow.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The functions of the RBI and whom each one serves',
      head: ['Function', 'What it does', 'Served'],
      rows: [
        ['Issue of currency', 'Issues all currency notes except the one-rupee note, which the Government issues along with coins', 'The whole economy'],
        ['Banker to the Government', 'Keeps accounts, receives and pays, gives short (ways and means) advances, manages the public debt, advises', 'The Government'],
        ['Banker to the banks', 'Holds their cash reserves and settles what they owe one another', 'Banks'],
        ['Lender of last resort', 'Lends to a sound bank that can find cash nowhere else', 'A bank in need'],
        ['Controller of credit', 'Influences how much banks lend, to keep prices stable', 'The whole economy'],
        ['Custodian of foreign exchange', 'Holds the foreign reserves and steadies the exchange rate', 'The whole economy'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why lend to a bank that everyone else has refused?**',
      'A sound bank can still run out of cash, because its money is out on loan. If it fails to pay, depositors of other banks take fright as well, and good banks fall with it. The central bank can stop this, since it issues the currency and cannot run out of rupees. So it lends for a short time, against good security, to a bank whose assets exceed its debts. A bank whose debts exceed its assets has a different illness: it needs new capital, and a loan will not cure it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'table',
    table: {
      caption: 'The money market: who borrows on what',
      head: ['Instrument', 'Borrower', 'Mark to know it by'],
      rows: [
        ['Call and notice money', 'A bank, from another bank', 'No security; overnight (call) or 2 to 14 days (notice)'],
        ['Treasury bill', 'The Government of India', 'Sold below face value, no interest; 91, 182 or 364 days'],
        ['Commercial paper', 'A company of good standing', 'Its own unsecured promise to pay'],
        ['Certificate of deposit', 'A bank, from depositors', 'A deposit receipt that can be sold'],
        ['Commercial bill', 'A buyer of goods on credit', 'Drawn by the seller, accepted by the buyer, discounted by a bank'],
        ['Collateral loan', 'A bank or dealer', 'Backed by Government securities or bonds'],
      ],
    },
  },
  {
    type: 'example',
    title: 'What a treasury bill earns',
    md: 'A school trust buys treasury bills with a face value of ₹ 6,00,000 at ₹ 97.50 for each ₹ 100. It pays ₹ 6,00,000 × 97.50 ÷ 100 = ₹ 5,85,000 today. On the due date it receives ₹ 6,00,000. No interest is paid; the gain is the discount, ₹ 15,000. Suppose the trust needs cash earlier and sells the bills at ₹ 99.00. It then receives ₹ 5,94,000 and gains ₹ 9,000, and the buyer earns the remaining ₹ 6,000. (The prices are examples.)',
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
  {
    type: 'text',
    md: [
      '**One year is the line**',
      'The **money market** deals in funds for up to a year. The **capital market** deals in long-term funds: shares, debentures and long bonds. Money market paper is short and issued by strong borrowers, so it is easily sold and carries little risk. Shares can earn more but may fall in value.',
      '',
      '**Two sectors.** In India the organised sector (the RBI, commercial and cooperative banks, mutual funds, companies) works under rules and in touch with the RBI. The unorganised sector (moneylenders, indigenous bankers) does not. The two have little contact, so interest rates differ widely and the RBI’s policy does not reach everyone. Bringing banking to every area and developing the bill market are ways to narrow the gap.',
    ].join('\n'),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Central bank', 'The bank at the head of a country’s banking system. It issues currency, serves the Government and the banks, controls credit, and works in the public interest. In India it is the RBI.', 'A family cannot open a savings account with the RBI; a commercial bank keeps its reserves there.', 'Calling it the largest commercial bank.'),
  card(2, 'c1', 'The Reserve Bank of India: beginning and ownership', 'Set up under the RBI Act, 1934; began in 1935 with private shareholders; owned by the Government since 1949.', 'The name is from 1935; the change in 1949 was in who owned it.', 'Thinking that it was founded or named in 1949.'),
  card(3, 'c1', 'Central bank and commercial bank compared', 'Central: one, State-owned, no profit aim, issues notes, serves Government and banks. Commercial: many, profit-seeking, takes public deposits, creates credit by lending.', 'The RBI licenses a bank; the bank gives a home loan.', 'Thinking that the two compete for the same customers.'),
  card(4, 'c2', 'Sole right of note issue', 'No bank but the central bank may issue currency notes. This gives one uniform currency that people trust, and lets it regulate the supply. In India coins and the one-rupee note are issued by the Government.', 'A ₹ 500 note carries a promise signed by the Governor of the RBI.', 'Thinking that large commercial banks may issue notes with permission.'),
  card(5, 'c2', 'Central bank as banker to the Government', 'Keeps Government accounts, receives and makes payments, gives ways and means advances, manages the public debt, deals with bodies such as the IMF, and advises on money matters.', 'Taxes of ₹ 100 crore are credited to the Government’s account with it.', 'Treating a ways and means advance as a loan to a bank.'),
  card(6, 'c2', 'Ways and means advances', 'Short advances from the central bank to a Government to cover a gap between its receipts and its payments.', 'Salaries are due on the 1st, taxes come in on the 15th; the advance covers the fortnight.', 'Using the term for loans to the public.'),
  card(7, 'c3', 'Banker to the banks', 'The central bank keeps the cash reserves of banks and settles what they owe one another through these accounts.', 'Bank A owes B ₹ 70 crore and B owes A ₹ 50 crore: ₹ 20 crore moves from A’s account to B’s.', 'Thinking that cash is carried from bank to bank.'),
  card(8, 'c3', 'Lender of last resort', 'The central bank lends for a short time, against good security, to a sound bank that is short of cash and can get it nowhere else.', 'Assets ₹ 800 crore, debts ₹ 700 crore, no cash: a proper case.', 'Applying it to a firm, or to a bank whose debts exceed its assets.'),
  card(9, 'c4', 'Controller of credit', 'The central bank influences the volume of bank lending through monetary policy: less when prices rise too fast, more when trade is slack.', 'In a time of fast-rising prices it leaves banks with less to lend.', 'Thinking that it approves each loan a bank gives.'),
  card(10, 'c4', 'Custodian of foreign exchange reserves', 'The central bank holds the nation’s foreign currency and gold and uses them to steady the exchange rate of the rupee.', 'When the rupee falls sharply, it may sell dollars from its stock.', 'Mixing it up with a bank that sells dollars to travellers.'),
  card(11, 'c5', 'Money market', 'The network through which short-term funds, for up to one year, are lent and borrowed. It has no fixed place; its instruments are close to money.', 'A mill borrows for 90 days; a bank lends overnight.', 'Taking it for the market in foreign currencies.'),
  card(12, 'c5', 'What the money market does', 'Evens out short surpluses and shortages, supplies working capital, gives idle cash a safe return, helps the Government borrow for short periods and carries the central bank’s policy to banks.', 'A company with cash idle for eight weeks earns a return on it.', 'Expecting it to pay for factories.'),
  card(13, 'c6', 'Call, notice and term money', 'Unsecured loans, mainly between banks. Call: overnight. Notice: 2 to 14 days. Term: more than 14 days, up to one year.', 'A 1-day loan is call, a 10-day loan notice, a 45-day loan term.', 'Calling every loan between banks call money.'),
  card(14, 'c6', 'Treasury bill', 'A short-term borrowing of the Government of India, sold below face value and repaid at face value. It pays no interest. Usual terms: 91, 182 and 364 days.', 'Bought at ₹ 98 and repaid at ₹ 100: the gain is ₹ 2.', 'Adding interest to the face value.'),
  card(15, 'c6', 'Commercial paper and certificate of deposit', 'Commercial paper: unsecured promise of a company. Certificate of deposit: receipt of a bank for a deposit, which can be sold. Both usually run for up to one year.', 'A tyre company issues the first; its bank issues the second.', 'Swapping the issuers.'),
  card(16, 'c6', 'Discounting a commercial bill', 'The seller draws a bill on the buyer; a bank pays the seller at once, less discount, and collects the face value when due.', '₹ 1,00,000 due in 3 months at 8% a year: discount ₹ 2,000, received ₹ 98,000.', 'Taking a full year’s discount on a 3-month bill.'),
  card(17, 'c7', 'Organised and unorganised money market', 'Organised: the RBI, banks, mutual funds and other institutions, coordinated or regulated. Unorganised: moneylenders and indigenous bankers, with little or no link to the RBI.', 'Two farmers in one village may pay very different rates to two lenders.', 'Placing cooperative banks among the moneylenders.'),
  card(18, 'c8', 'Money market and capital market compared', 'Money market: up to one year, working capital, liquid, low risk. Capital market: long-term funds, shares and debentures, fixed assets, higher risk and possibly higher return.', '₹ 40 crore for five months: money market. ₹ 40 crore for a plant: capital market.', 'Deciding by the amount and not by the period.'),
];

const handwritten = [
  mcq(
    hw(1), 'c2', 'easy', 'Who issues currency notes of ₹ 2 and above in India?',
    [
      ['The Ministry of Finance', 'Extended the Government’s role from coins to notes.', 'The Government issues coins and the one-rupee note; other notes are issued by the RBI.', 'key'],
      ['The State Bank of India', 'Took the largest commercial bank for the central bank.', 'No commercial bank may issue notes.'],
      ['Any scheduled bank', 'Shared out a sole right.', 'Note issue belongs to the RBI alone.'],
      'The Reserve Bank of India',
    ],
    'Whose promise is printed on the note?', 'The right of note issue belongs to the RBI.', 'The RBI has the sole right to issue these notes. The Government issues coins and the one-rupee note.',
  ),
  mcq(
    hw(2), 'c6', 'medium', 'A trust buys treasury bills of face value ₹ 8,00,000 at ₹ 97 for each ₹ 100. Later it sells them at ₹ 98.50 for each ₹ 100. How much does the trust gain?',
    [
      '₹ 12,000',
      ['₹ 24,000', 'Gave the gain of holding to the end.', 'The trust sold at ₹ 98.50 and did not receive the full ₹ 100.', 'key'],
      ['₹ 36,000', 'Added the two discounts of ₹ 3 and ₹ 1.50.', 'The gain is the difference between the two prices.'],
      ['₹ 18,000', 'Averaged the two discounts.', 'The gain is the selling price less the buying price.'],
    ],
    'What did it pay for each ₹ 100, and what did it get?', '₹ 98.50 − ₹ 97.00 = ₹ 1.50 for each ₹ 100; ₹ 8,00,000 ÷ 100 × 1.50 = ₹ 12,000', 'The trust earns only the rise in price while it holds the bills: ₹ 1.50 for each ₹ 100 of face value.',
    ['Ignore charges. A treasury bill pays no interest. The prices are examples.'],
  ),
  mcq(
    hw(3), 'c4', 'medium', 'The rupee is rising and falling wildly against the dollar, and importers cannot plan. Which function lets the central bank calm the market by buying and selling dollars?',
    [
      ['Lender of last resort', 'Took any help in trouble for last-resort lending.', 'That function is about cash for banks, not the price of the dollar.', 'key'],
      'Custodian of foreign exchange reserves',
      ['Banker to the Government', 'Took a step for the nation for a service to the Government.', 'The aim here is a steady exchange rate, not the Government’s receipts and payments.'],
      ['Issue of currency notes', 'Named the source of rupees.', 'What matters here is its stock of dollars.'],
    ],
    'What must it own before it can sell dollars?', 'It sells from, and buys into, the reserves it holds.', 'Because it holds the foreign reserves, the central bank can supply or buy dollars and smooth the exchange rate.',
  ),
  mcq(
    hw(4), 'c8', 'complex', 'Kosi Textiles plans two things: to buy cotton that it will turn into cash in four months, and to put up a spinning mill that will earn its cost in twelve years. Which way of raising funds matches both needs?',
    [
      ['Shares for the cotton, commercial paper for the mill', 'Swapped the two markets.', 'Permanent funds are not needed for cotton, and a mill cannot repay in a few months.', 'key'],
      ['Commercial paper for both', 'Used short-term funds for a long-term asset.', 'The mill would have to be refinanced again and again for twelve years.'],
      'Commercial paper for the cotton, debentures for the mill',
      ['Treasury bills for the cotton, shares for the mill', 'Gave a company the paper of the Government.', 'Only the Government of India issues treasury bills.'],
    ],
    'Match the life of the funds with the time each use takes to bring in cash.', 'Four months → money market. Twelve years → capital market.', 'Working capital is matched with short-term paper and a fixed asset with long-term funds.',
  ),
  mcq(
    hw(5), 'c3', 'complex', 'Indravati Bank must receive ₹ 140 crore from other banks and pay them ₹ 165 crore at today’s clearing. Its account with the central bank holds ₹ 90 crore, and it must keep at least ₹ 80 crore there. What must it do before the day ends?',
    [
      ['Borrow ₹ 25 crore', 'Borrowed the whole net payment.', 'It has ₹ 10 crore more than it must keep, and can use that first.', 'key'],
      ['Borrow ₹ 75 crore', 'Set the gross payment against the balance.', 'The receipts of ₹ 140 crore count as well: only the net ₹ 25 crore leaves.'],
      ['Nothing, as ₹ 65 crore is left', 'Overlooked the minimum balance.', '₹ 65 crore is below the ₹ 80 crore it must keep.'],
      'Borrow ₹ 15 crore',
    ],
    'Work out the balance after clearing, then compare it with the minimum.', 'Net payment = ₹ 165 crore − ₹ 140 crore = ₹ 25 crore. Balance = ₹ 90 crore − ₹ 25 crore = ₹ 65 crore. Short by ₹ 80 crore − ₹ 65 crore = ₹ 15 crore.', 'Clearing leaves ₹ 65 crore, which is ₹ 15 crore below the minimum. The bank can borrow this overnight in the call money market.',
    ['Only the net amount moves at clearing.'],
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: the bank behind the banks'),
  cardsLevel(T, 2, 'Cards: functions and instruments'),
  questionLevel(T, 3, 'recognition', 'Name the function or paper', 8, 0.8, { templateIds: ['E26.rbi-facts', 'E26.function', 'E26.features', 'E26.instrument', 'E26.market'], handwrittenIds: [hw(1)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Bills and clearing with hints', 8, 0.7, { templateIds: ['E26.tbill-gain', 'E26.tbill-resale', 'E26.bill-discount', 'E26.clearing', 'E26.length'], handwrittenIds: [hw(2)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The RBI and the market', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(3)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(4), hw(5)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Central bank', definition: 'The bank at the head of a country’s banking system; in India, the Reserve Bank of India.' },
  { term: 'Ways and means advance', definition: 'A short advance by the central bank to a Government to cover a gap in its receipts.' },
  { term: 'Public debt', definition: 'The total of what the Government has borrowed.' },
  { term: 'Clearing', definition: 'Setting what banks owe one another against each other so that only net amounts are paid.' },
  { term: 'Lender of last resort', definition: 'The central bank in its role of lending to a sound bank that can find cash nowhere else.' },
  { term: 'Near money', definition: 'A claim that is not money but can be turned into it quickly with little loss, such as a treasury bill.' },
  { term: 'Call money', definition: 'Money lent overnight without security, usually by one bank to another.' },
  { term: 'Call rate', definition: 'The rate of interest on call money, set by demand and supply.' },
  { term: 'Treasury bill', definition: 'A short-term borrowing of the Government of India, sold below face value.' },
  { term: 'Commercial paper', definition: 'A short-term unsecured promissory note of a company of good standing.' },
  { term: 'Certificate of deposit', definition: 'A marketable receipt issued by a bank for a deposit placed for a fixed short period.' },
  { term: 'Indigenous banker', definition: 'A private family banker who takes deposits or lends by custom, outside the organised banking system.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M3',
    unitTitle: 'Money and banking',
    title: 'The central bank and the money market',
    summary: 'What the Reserve Bank of India does for the Government, the banks and the economy, when it acts as lender of last resort, and how the money market works: its instruments, its participants and how it differs from the capital market.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
