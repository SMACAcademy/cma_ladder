/**
 * E25 Commercial banks and credit creation: the topic pack. Conventions: total deposits = first cash deposit ÷ the
 * share held as reserves, when every loan is deposited again and the public holds no extra cash; credit
 * created leaves out the first deposit. Reserve ratios are examples only, never today's rates. The wider money
 * multiplier with a currency leak is beyond the paper.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E25';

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
  { id: 'c1', title: 'What a commercial bank does', oneLiner: 'It takes deposits, lends at a higher rate for profit, and must balance liquidity, safety and earnings.', links: ['c2', 'c3', 'c6'] },
  { id: 'c2', title: 'Accepting deposits', oneLiner: 'Current and savings deposits are payable on demand; fixed and recurring deposits run for an agreed period.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Loans and advances', oneLiner: 'Demand loans, short-term loans, cash credit, overdraft, discounting of bills and credit cards.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Agency and utility services', oneLiner: 'As agent the bank acts for a customer; utility services are conveniences open to customers in general.', links: ['c1'] },
  { id: 'c5', title: 'Types of banks', oneLiner: 'By ownership: public, private, foreign, regional rural and cooperative. By permission: some, like payments banks, may not lend.', links: ['c1'] },
  { id: 'c6', title: 'The balance sheet of a bank', oneLiner: 'Deposits are a liability and loans an asset: a bank’s balance sheet is the mirror of its customers’.', links: ['c2', 'c3', 'c7'] },
  { id: 'c7', title: 'Credit creation', oneLiner: 'Each loan returns as a new deposit, so a cash deposit can grow to first deposit ÷ reserve ratio.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Limits to credit creation', oneLiner: 'Reserves, cash held by the public, idle reserves, few borrowers and weak security all cut the chain short.', links: ['c7'] },
];

const lessonChecks = [
  mcq(
    'lesson:E25:01', 'c7', 'easy',
    'Banks keep 10% of deposits as reserves. A cash deposit of ₹ 30,000 is made. To what total can deposits in all banks rise?',
    [
      ['₹ 57,000', 'Stopped after the first loan of ₹ 27,000.', 'The loan is deposited again and lent again, many times over.', 'key'],
      ['₹ 2,70,000', 'Left out the first deposit.', 'That is the credit created. The total includes the ₹ 30,000 brought in.'],
      '₹ 3,00,000',
      ['₹ 27,000', 'Gave the first loan only.', 'The question is about total deposits in all banks.'],
    ],
    'Divide by the reserve ratio.', '₹ 30,000 ÷ 0.10 = ₹ 3,00,000', 'With one-tenth kept each time, deposits can grow to ten times the first deposit.',
    ['Every loan is deposited again, no extra reserves are held and the public holds no extra cash.'],
  ),
  mcq(
    'lesson:E25:02', 'c6', 'easy',
    'Meera has ₹ 80,000 in a savings account. How does this ₹ 80,000 appear in the balance sheet of the bank?',
    [
      'As a liability, because the bank has to repay it',
      ['As an asset, because the bank holds the money', 'Looked at the cash and not at the claim on it.', 'Whatever cash the bank holds is an asset, but the deposit itself is a debt to Meera.', 'key'],
      ['As income, because the bank received it', 'Took a debt for income.', 'Money that has to be repaid is not income.'],
      ['As capital, because it is used to give loans', 'Took a depositor for an owner.', 'Capital comes from the shareholders.'],
    ],
    'Who can ask whom for this money?', 'Meera can ask for ₹ 80,000 → the bank owes it → liability.', 'A deposit is the depositor’s asset and the bank’s liability.',
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A shop that deals in money**',
      'Meera, a nurse in Nagpur, has ₹ 80,000 to spare. Irfan, a carpenter in the same town, needs ₹ 80,000 for a machine. They have never met. A **commercial bank** stands between them: it borrows from Meera at a lower rate and lends to Irfan at a higher one. The gap pays its costs and leaves a profit.',
      '',
      'This makes a bank careful in three ways. Meera may want the money back at any time, so some must stay in cash (**liquidity**). Irfan must be able to repay (**safety**). And the bank must earn (**profitability**). Cash is safe and liquid but earns nothing, so the three aims pull against one another. A bank must also have enough capital for its assets to exceed its debts even after losses (**solvency**).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What a commercial bank does',
      head: ['Function', 'Forms', 'How to know it'],
      rows: [
        ['Accepts deposits', 'Current, savings, fixed, recurring', 'Money comes in and has to be repaid'],
        ['Lends', 'Demand loan, short-term loan, cash credit, overdraft, discounting of bills, credit card', 'The bank’s funds go to a borrower'],
        ['Creates credit', 'Loans credited to deposit accounts', 'Deposits grow beyond the cash brought in'],
        ['Acts as agent', 'Collects cheques and dividends, pays premiums and taxes, buys and sells securities, acts as trustee', 'The bank does something in the customer’s place'],
        ['Gives general services', 'Lockers, letters of credit, foreign exchange, cash machines, online transfer', 'A convenience for customers in general'],
      ],
    },
  },
  {
    type: 'example',
    title: 'The balance sheet of a small bank (₹ crore)',
    md: 'Read it from the bank’s side. Deposits are what the bank **owes**, so they are liabilities. Loans are what others owe **to** the bank, so they are assets. Suppose it now lends ₹ 50 crore by crediting the borrowers’ accounts: loans become 650, deposits 950, and both sides rise to 1,150.',
    table: {
      head: ['Capital and liabilities', 'Amount', 'Assets', 'Amount'],
      rows: [
        ['Capital and reserves', '80', 'Cash and balances with the RBI', '120'],
        ['Deposits', '900', 'Investments', '350'],
        ['Borrowings', '120', 'Loans and advances', '600'],
        ['—', '—', 'Fixed assets', '30'],
        ['Total', '1,100', 'Total', '1,100'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
  {
    type: 'steps',
    title: 'Worked example: how ₹ 1,00,000 in cash becomes ₹ 5,00,000 of deposits',
    steps: [
      { title: 'The facts', md: 'Banks keep 20% of every deposit as reserves and lend the rest. Each loan is deposited again in some bank. The 20% is an example, not the current ratio.' },
      { title: 'First bank', md: 'It receives ₹ 1,00,000, keeps ₹ 20,000 and lends ₹ 80,000.' },
      { title: 'Second bank', md: 'The ₹ 80,000 is deposited here. It keeps ₹ 16,000 and lends ₹ 64,000.' },
      { title: 'Third bank', md: 'It receives ₹ 64,000, keeps ₹ 12,800 and lends ₹ 51,200. Each round is four-fifths of the one before, so the rounds fade away.' },
      { title: 'The total', md: 'Total deposits = ₹ 1,00,000 ÷ 0.20 = ₹ 5,00,000. The credit multiplier is 1 ÷ 0.20 = 5. Credit created = ₹ 5,00,000 − ₹ 1,00,000 = ₹ 4,00,000.' },
      { title: 'The slips', md: 'Stopping after one loan gives ₹ 1,80,000. Forgetting to take out the first deposit gives ₹ 5,00,000 as credit created.' },
    ],
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'why',
    md: [
      '**Why can all banks together do what one bank cannot?**',
      'A single bank dares not lend more than its spare reserves. Its borrowers will pay people who bank elsewhere, and it must then hand over cash to those other banks. But for the banking system as a whole the money does not leave: what one bank loses, another receives. So each bank lends only what it has to spare, and yet together they build deposits several times as large as the first cash deposit.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What stops the chain**',
      'The multiplier gives the most that can happen. In practice less does, because:',
      '• the reserve ratio is high, so little of each deposit is lent;',
      '• people keep cash at home, so loans do not come back as deposits;',
      '• banks hold idle reserves above the required share;',
      '• good borrowers are few, or cannot offer acceptable security;',
      '• the central bank acts to restrain credit.',
      '',
      '**Kinds of bank in India.** Public sector banks have the Government as majority owner; private sector banks have private owners; foreign banks are set up abroad. Regional rural banks are owned jointly by the Central Government, a State Government and a sponsor bank. Cooperative banks belong to their members. Small finance banks take deposits and lend mainly to small borrowers. Payments banks may take small deposits and move money, but not lend. A **scheduled** bank is one listed in the Second Schedule to the Reserve Bank of India Act, 1934.',
    ].join('\n'),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Commercial bank', 'A business that takes deposits from the public, repayable on demand or after a period, and lends or invests the money for profit.', 'It pays 4 rupees of interest on ₹ 100 of deposits, earns 9 on ₹ 100 of loans, and lives on the gap.', 'Thinking that it lends only its shareholders’ money.'),
  card(2, 'c1', 'Liquidity, safety and profitability of a bank', 'Liquidity: cash ready for withdrawals. Safety: lending that will be repaid. Profitability: earning more than it pays out. More of one often means less of another.', 'Cash of ₹ 10 crore in the vault is liquid and safe but earns nothing.', 'Judging a loan only by its rate of interest.'),
  card(3, 'c1', 'Solvency and liquidity of a bank', 'Solvent: assets exceed debts. Liquid: cash is at hand when asked for. A bank can be solvent and still be short of cash.', 'Assets of ₹ 500 crore against debts of ₹ 450 crore, but only ₹ 2 crore in cash on a day when ₹ 5 crore is demanded.', 'Using the two words as if they meant the same.'),
  card(4, 'c2', 'Demand deposits', 'Deposits that the bank must pay when asked: current accounts (business use, usually no interest, no limit on withdrawals) and savings accounts (for savers, low interest).', 'A trader’s current account; a teacher’s savings account.', 'Expecting interest on a current account.'),
  card(5, 'c2', 'Time deposits', 'Deposits for an agreed period: a fixed deposit is one lump sum; a recurring deposit is built by equal regular instalments.', '₹ 1,00,000 placed for two years is fixed; ₹ 3,000 a month for two years is recurring.', 'Calling a monthly instalment scheme a fixed deposit.'),
  card(6, 'c3', 'Cash credit', 'A separate loan account with a limit, usually secured by stock. The borrower draws in parts and pays interest on what is drawn.', 'A rice mill with a limit of ₹ 20 lakh draws ₹ 6 lakh and pays interest on ₹ 6 lakh.', 'Mixing it up with an overdraft, which is part of a current account.'),
  card(7, 'c3', 'Overdraft', 'Permission to draw more than the balance in a current account, up to a limit. Interest is charged only on the amount overdrawn.', 'With ₹ 40,000 in the account and a cheque paid for ₹ 60,000, the overdraft is ₹ 20,000.', 'Working out interest on the whole limit.'),
  card(8, 'c3', 'Discounting a bill of exchange', 'The bank pays the holder of a bill before its due date, less a charge, and collects the full amount on the due date.', 'A bill for ₹ 1,00,000 due in 90 days is exchanged for ₹ 98,000 today.', 'Thinking that the seller has to wait until the due date.'),
  card(9, 'c3', 'Demand loan (call loan)', 'A loan with no fixed date of repayment: the bank can ask for it back at any time.', 'One bank lends another ₹ 5 crore, returnable whenever asked for.', 'Thinking that “demand” refers to the borrower’s request.'),
  card(10, 'c4', 'Agency services of a bank', 'The bank acts in the customer’s place: collecting cheques and dividends, paying premiums and taxes, buying and selling securities, acting as trustee or executor.', 'The bank pays a life insurance premium every quarter on a standing instruction.', 'Listing lockers as an agency service.'),
  card(11, 'c4', 'General utility services of a bank', 'Conveniences for customers in general: lockers, letters of credit, foreign exchange, cash machines and online transfers.', 'A letter of credit assures a foreign seller that an Indian importer’s bank will pay.', 'Listing the collection of dividends as a utility service.'),
  card(12, 'c5', 'Public, private and foreign banks', 'Public sector: the Government owns more than half. Private sector: private owners, set up in India. Foreign: set up under the law of another country.', 'A bank set up in Mumbai with a branch in Dubai is still an Indian bank.', 'Calling a bank foreign because it has branches abroad.'),
  card(13, 'c5', 'Regional rural, cooperative and payments banks', 'Regional rural: owned by the Central Government, a State Government and a sponsor bank. Cooperative: owned by members, one member one vote. Payments: may not lend.', 'A weavers’ bank run by its own members is cooperative.', 'Thinking that villagers own a regional rural bank.'),
  card(14, 'c6', 'Balance sheet of a commercial bank', 'Liabilities side: capital, reserves, deposits, borrowings. Assets side: cash and balances with the RBI, investments, loans and advances, fixed assets.', 'Deposits of ₹ 900 crore are owed; loans of ₹ 600 crore are to be received.', 'Putting deposits among the assets because the bank has the cash.'),
  card(15, 'c6', 'What a loan does to a bank’s balance sheet', 'When the borrower’s account is credited, loans (asset) and deposits (liability) rise together, so the total rises.', 'A loan of ₹ 50 crore takes the total from ₹ 1,100 crore to ₹ 1,150 crore.', 'Thinking that cash falls at the moment the loan is made.'),
  card(16, 'c7', 'Primary and derivative deposits', 'A primary deposit is cash brought to the bank. A derivative deposit is created when the bank lends and credits the borrower.', 'Cash of ₹ 10,000 paid in is primary; a loan of ₹ 8,000 credited to an account is derivative.', 'Swapping the two names.'),
  card(17, 'c7', 'Credit multiplier', '1 ÷ reserve ratio. Total deposits = first cash deposit × multiplier. Credit created = total deposits − first deposit.', 'Ratio 20%: multiplier 5. A deposit of ₹ 10,000 supports ₹ 50,000 of deposits, of which ₹ 40,000 is created.', 'Reporting ₹ 50,000 as the credit created.'),
  card(18, 'c8', 'Limits to credit creation by banks', 'A high reserve ratio, cash kept by the public, idle reserves, few willing or sound borrowers, weak security, and restraint by the central bank.', 'If banks hold 10% where 5% is required, the multiplier drops from 20 to 10.', 'Treating the multiplier as what always happens and not as the most that can happen.'),
];

const handwritten = [
  mcq(
    hw(1), 'c4', 'easy', 'Ramesh asks the bank to pay the school fees of a child on the tenth of each month from the savings account. What is the bank acting as when it does so?',
    [
      ['A lender', 'Saw money going out and took it for a loan.', 'The money paid is Ramesh’s own.'],
      ['A banker to the Government', 'Named a function of the central bank.', 'A commercial bank is serving a private customer here.'],
      'An agent of the customer',
      ['A provider of a general utility service', 'Took a payment for one customer for a general convenience.', 'The bank carries out this customer’s own instruction in the customer’s place.', 'key'],
    ],
    'In whose place is the bank paying?', 'The bank follows Ramesh’s standing instruction and uses Ramesh’s money.', 'Making regular payments on a standing instruction is an agency service.',
  ),
  mcq(
    hw(2), 'c7', 'medium', 'The reserve ratio is 25%. A cash deposit of ₹ 40,000 is made in a bank. How much credit can the banking system create beyond this deposit?',
    [
      '₹ 1,20,000',
      ['₹ 1,60,000', 'Gave total deposits.', 'The first ₹ 40,000 was brought in cash, so it is not created by lending.', 'key'],
      ['₹ 30,000', 'Gave the first loan only.', 'The later banks lend as well.'],
      ['₹ 2,00,000', 'Added the first deposit to total deposits.', 'The first deposit is taken away to find the credit created.'],
    ],
    'Total deposits first; then take out the cash that was brought in.', '₹ 40,000 ÷ 0.25 = ₹ 1,60,000; ₹ 1,60,000 − ₹ 40,000 = ₹ 1,20,000', 'Deposits can rise to ₹ 1,60,000, and ₹ 1,20,000 of that comes from lending.',
    ['Every loan is deposited again, no extra reserves are held and the public holds no extra cash.'],
  ),
  mcq(
    hw(3), 'c1', 'medium', 'A bank has lent nearly all its funds for ten to twenty years at good rates to sound borrowers. Many depositors come on one day for their money. Which principle has the bank neglected?',
    [
      ['Profitability', 'Picked the aim the bank has met.', 'The loans earn good rates.'],
      'Liquidity',
      ['Safety', 'Doubted the borrowers.', 'The borrowers are said to be sound, so the loans will be repaid in time.', 'key'],
      ['Secrecy', 'Picked an unrelated principle.', 'Nothing has been disclosed about any customer.'],
    ],
    'The loans will be repaid. Will they be repaid today?', 'Good loans, but long ones: the money cannot be had today.', 'The loans are safe and earn well but cannot be turned into cash quickly, so the bank is not liquid enough.',
  ),
  mcq(
    hw(4), 'c6', 'complex', 'A bank grants a loan of ₹ 10 lakh to a printer by crediting the printer’s account. The printer then pays the whole ₹ 10 lakh by cheque to a supplier who banks with **another** bank. After the cheque is settled, how does the lending bank’s balance sheet differ from what it was before the loan?',
    [
      ['Loans and deposits are both higher by ₹ 10 lakh', 'Stopped at the granting of the loan.', 'The deposit was used up when the cheque was paid to a customer of the other bank.', 'key'],
      ['Loans and cash are both lower by ₹ 10 lakh', 'Took the loan for an asset lost.', 'The printer still owes ₹ 10 lakh, so loans are higher.'],
      ['Nothing has changed', 'Cancelled the loan against the cheque.', 'The bank now holds a loan in place of reserves.'],
      'Loans are higher and reserves are lower by ₹ 10 lakh',
    ],
    'Take two steps: the loan, then the settlement with the other bank.', 'Loan: loans +10, deposits +10. Cheque settled: deposits −10, reserves −10. Net: loans +10, reserves −10.', 'The new deposit has gone to the other bank along with an equal amount of reserves. What remains is a loan in place of reserves, which is why one bank can lend only what it can spare.',
  ),
  mcq(
    hw(5), 'c8', 'complex', 'The required reserve ratio is 10%. By simple arithmetic a cash deposit of ₹ 1,00,000 should lead to total deposits of ₹ 10,00,000, but only ₹ 5,00,000 is seen. Which explanation fits?',
    [
      ['Banks lent out all they could and every loan was deposited again', 'Described the case in which the full multiplier works.', 'Then deposits would have reached ₹ 10,00,000.', 'key'],
      ['People moved their savings from cash into bank accounts', 'Moved the effect the wrong way.', 'That would add to deposits.'],
      'Banks in fact held 20% of deposits, half of it as idle reserves',
      ['The required ratio was in fact 5%', 'Moved the ratio the wrong way.', 'A ratio of 5% would allow ₹ 20,00,000.'],
    ],
    '₹ 1,00,000 ÷ what share = ₹ 5,00,000?', '₹ 1,00,000 ÷ ₹ 5,00,000 = 20%, twice the required 10%.', 'Total deposits of five times the first deposit mean that 20% was held back. Banks must have kept another 10% idle.',
    ['Every loan is deposited again, except where the option says otherwise.'],
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: a shop that deals in money'),
  cardsLevel(T, 2, 'Cards: deposits, loans and the multiplier'),
  questionLevel(T, 3, 'recognition', 'Know the function', 8, 0.8, { templateIds: ['E25.principle', 'E25.deposit', 'E25.service', 'E25.side'], handwrittenIds: [hw(1)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Credit creation with hints', 8, 0.7, { templateIds: ['E25.total-deposits', 'E25.credit-created', 'E25.round', 'E25.overdraft-interest', 'E25.missing-loans'], handwrittenIds: [hw(2)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Banks at work', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(3)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(4), hw(5)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Deposit', definition: 'Money placed with a bank, which the bank has to repay.' },
  { term: 'Demand deposit', definition: 'A deposit payable whenever the depositor asks, such as a current or savings account.' },
  { term: 'Time deposit', definition: 'A deposit repayable after an agreed period, such as a fixed or recurring deposit.' },
  { term: 'Standing instruction', definition: 'A customer’s order to the bank to make the same payment at regular intervals.' },
  { term: 'Letter of credit', definition: 'A bank’s written promise to pay a seller if the seller meets the stated conditions.' },
  { term: 'Reserve ratio', definition: 'The share of deposits that banks keep and do not lend.' },
  { term: 'Primary deposit', definition: 'A deposit made by bringing cash to the bank.' },
  { term: 'Derivative deposit', definition: 'A deposit created when a bank lends and credits the borrower’s account.' },
  { term: 'Credit multiplier', definition: '1 ÷ reserve ratio: the most that total deposits can be, as a multiple of the first cash deposit.' },
  { term: 'Idle (excess) reserves', definition: 'Reserves that banks hold above the required share.' },
  { term: 'Scheduled bank', definition: 'A bank listed in the Second Schedule to the Reserve Bank of India Act, 1934.' },
  { term: 'Sponsor bank', definition: 'The bank that joins the Central and a State Government in setting up a regional rural bank.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M3',
    unitTitle: 'Money and banking',
    title: 'Commercial banks and credit creation',
    summary: 'What commercial banks do and the principles they follow, kinds of deposits, loans, services and banks, how to read a bank’s balance sheet, and how lending multiplies deposits and what limits it.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
