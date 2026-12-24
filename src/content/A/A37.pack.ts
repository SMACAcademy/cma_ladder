/**
 * A37 Joint venture, every method of keeping the accounts: the topic pack. One deal written in three ways, bills,
 * credit customers, interest between the parties, unsold goods at a year end, a selling agent, and a consignment that
 * becomes a joint venture.
 */
import { settle } from '@/engine/accounting/jointVenture';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A37';

const concepts: Concept[] = [
  { id: 'c1', title: 'Choosing and knowing the method', oneLiner: 'Separate books, own books with every dealing, or own books with own dealings: one profit, three records.', links: ['c2', 'c3', 'c4'] },
  { id: 'c2', title: 'Separate books in harder cases', oneLiner: 'The co-venturers are outsiders to the books: credit what each provides, debit what each takes.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Every dealing in one’s own books', oneLiner: 'A full Joint Venture Account, and one personal account for the other party.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Own dealings, debtors and bills', oneLiner: '“Joint Venture with X” takes sales when made, bills in full, and the losses on customers.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Interest, commission and discount', oneLiner: 'Charges and incomes of the venture itself: they come before the profit is shared.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Unsold goods and a year end', oneLiner: 'Taken over at an agreed value, or carried forward at cost with a share charged to each party.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Agents, and a consignment that changes', oneLiner: 'An agent settles with the co-venturers. Unsold consigned goods may start a venture.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Meera and Vikram share 3 : 2. All sums are checked in the pack test. */
export const MEERA = { goods: 1_20_000, freight: 4000, discount: 1000, interest: 3000, bill: 50_000, keeps: 10_000 } as const;
export const VIKRAM = { rent: 5000, bad: 2000, commission: 8000, cash: 1_20_000, credit: 40_000 } as const;
export const RATIO = [3, 2] as const;
const SALES = VIKRAM.cash + VIKRAM.credit;
const paidM = MEERA.goods + MEERA.freight + MEERA.discount;
export const RESULT = settle(
  [
    { paid: paidM, received: MEERA.bill, takenOver: MEERA.keeps, earned: MEERA.interest },
    { paid: VIKRAM.rent + VIKRAM.bad + MEERA.bill, received: SALES, earned: VIKRAM.commission },
  ],
  RATIO,
);
const [shareM = 0, shareV = 0] = RESULT.shares;
export const DUE = RESULT.balances[0] ?? 0;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Vikram pays godown rent for the venture. Each party records only their own dealings. How does this rent reach the account “Joint Venture with Vikram” in the books of Meera?',
    hints: ['Meera makes no entry for the rent itself.'],
    working: 'The rent is a cost in the Memorandum Account. It lowers the profit, and with it the share that Meera enters.',
    explanation: 'It arrives only as a part of the result: Meera’s share of the profit is smaller because of the rent.',
    choices: [
      ['As a credit to Vikram for the rent paid', 'Used the method in which every dealing is recorded.', 'Here Meera leaves the dealings of Vikram out.', 'key'],
      ['As a debit for Meera’s part of the rent', 'Split each expense between the parties.', 'Expenses are not divided one by one. Only the result is shared.'],
      'Only through a smaller share of the profit',
      ['Not at all, since Vikram has to bear it', 'Left the rent out of the venture.', 'It was paid for the venture, so both bear it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the worked example, suppose the parties had agreed on no interest. By how much would the final payment of Vikram to Meera change? The interest was ${r(MEERA.interest)}, and they share 3 : 2.`,
    hints: ['Without interest the profit is larger. Who gets the larger profit?'],
    working: `Meera loses interest of ${r(3000)} and gains 3/5 of a profit that is ${r(3000)} larger, which is ${r(1800)}. The payment falls by ${r(1200)}.`,
    explanation: `It would fall by ${r(1200)}, which is the part of the interest that Vikram bears.`,
    choices: [
      `It would fall by ${r(1200)}`,
      [`It would fall by ${r(3000)}`, 'Forgot that the profit would rise.', `Meera would get back 3/5 of the ${r(3000)} as profit.`, 'key'],
      [`It would fall by ${r(1800)}`, 'Took Meera’s own part of the interest.', 'Meera bears that part in any case. Only the part borne by Vikram is real income.'],
      ['It would not change at all', 'Thought that interest only moves within the profit.', 'Interest goes to one party but is borne by both.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know already**',
      'Co-venturers join for one job and share its result. The accounts can be kept in a separate set of books, or in the books of the parties. If no ratio is agreed, they share equally.',
      '',
      '**What this topic adds**',
      'One deal, written in three ways, so that you can move from one method to another. Then the points that make problems longer: credit customers, bills, interest, unsold goods, a year end in the middle, an agent who sells, and a consignment that turns into a joint venture.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The same event under each method (Meera’s side)',
      head: ['Event', 'Separate books', 'Meera’s books, every dealing', 'Meera’s books, own dealings only'],
      rows: [
        ['Meera buys goods', 'Joint Venture Dr. To Meera', 'Joint Venture Dr. To Bank', 'Joint Venture with Vikram Dr. To Bank'],
        ['Vikram pays rent', 'Joint Venture Dr. To Vikram', 'Joint Venture Dr. To Vikram', 'No entry'],
        ['Vikram sells and keeps the money', 'Vikram Dr. To Joint Venture', 'Vikram Dr. To Joint Venture', 'No entry'],
        ['Meera takes over goods', 'Meera Dr. To Joint Venture', 'Purchases Dr. To Joint Venture', 'Purchases Dr. To Joint Venture with Vikram'],
        ['Meera’s share of profit', 'Joint Venture Dr. To Meera', 'Joint Venture Dr. To Profit and Loss', 'Joint Venture with Vikram Dr. To Profit and Loss'],
        ['Where the profit is found', 'Joint Venture Account', 'Joint Venture Account', 'Memorandum Joint Venture Account'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: one deal, own dealings only',
    md: [
      `Meera and Vikram share 3 : 2. Meera buys goods for ${r(MEERA.goods)} and pays freight of ${r(MEERA.freight)}. Meera draws a bill for ${r(MEERA.bill)} on Vikram and discounts it, losing ${r(MEERA.discount)}. Vikram pays rent of ${r(VIKRAM.rent)}, sells goods for ${r(VIKRAM.cash)} in cash and ${r(VIKRAM.credit)} on credit, and loses ${r(VIKRAM.bad)} in bad debts. The other customers pay. Meera takes over the last goods at ${r(MEERA.keeps)}. The venture allows Vikram a commission of 5% on sales, and Meera interest of ${r(MEERA.interest)}. It bears the discount and the bad debts.`,
      '',
      `**Income in the memorandum account:** sales ${n(SALES)} + goods taken over ${n(MEERA.keeps)} = ${r(SALES + MEERA.keeps)}.`,
      `**Costs:** Meera ${n(MEERA.goods)} + ${n(MEERA.freight)} + ${n(MEERA.discount)} + ${n(MEERA.interest)}; Vikram ${n(VIKRAM.rent)} + ${n(VIKRAM.bad)} + ${n(VIKRAM.commission)}. Together ${r(SALES + MEERA.keeps - RESULT.profit)}.`,
      `**Profit:** ${r(RESULT.profit)}. Meera gets ${r(shareM)} and Vikram ${r(shareV)}.`,
      '',
      `The account in the books of Meera is shown below. The bill counts in full, because Vikram will pay the whole ${r(MEERA.bill)} to the bank.`,
      '',
      `**Check from the books of Vikram:** sales ${n(SALES)} − rent ${n(VIKRAM.rent)} − bad debts ${n(VIKRAM.bad)} − commission ${n(VIKRAM.commission)} − bill ${n(MEERA.bill)} − profit ${n(shareV)} = **${r(DUE)}**. The two sides agree.`,
    ].join('\n'),
    table: {
      caption: '“Joint Venture with Vikram Account” in the books of Meera',
      head: ['Particulars', 'Dr ₹', 'Cr ₹'],
      rows: [
        ['To Bank (goods and freight)', n(MEERA.goods + MEERA.freight), '—'],
        ['To Discount on Bills', n(MEERA.discount), '—'],
        ['To Interest', n(MEERA.interest), '—'],
        ['To Profit and Loss (share of profit)', n(shareM), '—'],
        ['By Bills Receivable', '—', n(MEERA.bill)],
        ['By Purchases (goods taken over)', '—', n(MEERA.keeps)],
        ['By Bank (settlement)', '—', n(DUE)],
        ['Total', n(DUE + MEERA.bill + MEERA.keeps), n(DUE + MEERA.bill + MEERA.keeps)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The same deal under the other two methods**',
      `**Every dealing, in the books of Meera.** Joint Venture Account is a copy of the memorandum account, but it is now a real ledger account and gives ${r(RESULT.profit)}. Vikram’s account is debited with the sales of ${r(SALES)}, and credited with the rent, bad debts, commission, share of profit and the bill. Its debit balance is again ${r(DUE)}.`,
      '**Separate books.** Money of the venture would pass through a Joint Bank Account. Meera and Vikram would each have an account, credited with what they provide and earn, and debited with what they take. The Joint Bank Account would pay both at the end.',
      '',
      '**Points that problems like to hide**',
      '- **Contributions as the ratio.** If the profit is shared by contribution, count goods supplied and expenses paid privately, not only money.',
      '- **A debt taken over.** If Vikram will pay a supplier of the venture, the venture is debited and Vikram credited.',
      '- **Commission for a guarantee.** A venture may promise to buy the shares that the public does not take. The shares bought are a cost. Shares received as a fee cost nothing, and their sale is income.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Interest, unsold goods and a year end',
    steps: [
      { title: 'Interest between the parties', md: 'Money put in earns interest from the day it came in. Money held for the venture is charged from the day it was received. Allowed interest is a cost of the venture; charged interest is an income.' },
      { title: 'Unsold goods, taken over', md: 'The one who takes them is charged the agreed value, and the venture is credited. If the value is above cost, the venture gains.' },
      { title: 'Unsold goods, carried forward', md: 'At the year end credit them in the Memorandum Account at cost with a share of freight and similar expenses paid once. Next year they are the first debit.' },
      { title: 'Interim settlement', md: 'Goods of ₹ 20,000 are left and the parties share 3 : 2. Meera’s venture account is credited with ₹ 12,000, because this much of Meera’s money is still in goods. Only the rest is paid. The ₹ 12,000 is carried down as a debit for the next year.' },
      { title: 'An agent who sells', md: 'If a third person sells for the venture, open an account for that agent. Debit sales; credit expenses, commission, and the money or bills sent to each co-venturer.' },
      { title: 'A consignment becomes a venture', md: 'Close the Consignment Account as usual, but pass the unsold goods to the venture instead of carrying them down. Profit earned before that day belongs to the consignor alone.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does each party not simply keep the whole of the profit from their own dealings?**',
      'Look at the example. Meera only spent money, and Vikram did nearly all the selling. From own dealings, Meera seems to have a large loss and Vikram a large profit. Neither is true.',
      '',
      'The result belongs to the job, and it appears only when both sides are put together. That is the whole work of the Memorandum Account. Afterwards the money has to follow the result, and this is why the last line of every joint venture is a payment between the parties.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Name three ways to keep the accounts of a joint venture.', 'A separate set of books; own books with every dealing; own books with own dealings only and a memorandum account.', 'All three give the same profit.', 'Thinking that the profit depends on the method.'),
  card('c1', 'Joint Venture Account and “Joint Venture with X Account”: what is the difference?', 'The first is nominal and shows the profit. The second is personal and shows what X owes or is owed.', 'A debit balance of ₹ 84,200 in the second: X must pay it.', 'Reading the balance of the second as a profit.'),
  card('c2', 'Profit is shared by contribution. What counts?', 'Money, goods and expenses paid privately, all at their full value.', 'Money ₹ 60,000 and goods ₹ 30,000 against money ₹ 40,000 and expenses ₹ 20,000: 3 : 2.', 'Taking only the money paid into the joint bank.'),
  card('c2', 'A co-venturer takes over an unpaid bill of a supplier. Entry in separate books?', 'If the cost was not recorded: Joint Venture Dr. To that co-venturer.', 'Cement of ₹ 20,000, unpaid, taken over by Vikram: credit Vikram.', 'Leaving out the cost because no money was paid.'),
  card('c2', 'A venture guarantees an issue of shares. What are its costs and incomes?', 'Costs: shares it had to buy, and expenses. Incomes: commission, and the sale of all its shares.', 'Shares received as a fee are sold for ₹ 24,000: all of it is income.', 'Charging a cost for shares received as a fee.'),
  card('c3', 'Every dealing is recorded. How do you find what the other party owes?', 'Debit that party with money and goods received; credit costs paid, commission, interest and share of profit.', 'Sales ₹ 90,000, credits ₹ 31,000: owes ₹ 59,000.', 'Leaving the share of profit out of the account.'),
  card('c3', 'You supply goods from your own shop. Entry in your books?', 'Joint Venture Dr. To Purchases, at cost or the agreed value.', 'Goods of ₹ 15,000 leave the shop for the venture.', 'Crediting Sales, as if a customer had bought them.'),
  card('c4', 'Own dealings only: when is a credit sale entered in the venture account?', 'When the sale is made. The customer’s later payment touches only the customer’s account and the bank.', 'Credit sale of ₹ 40,000: credit it at once, and debit bad debts later.', 'Waiting for the money.'),
  card('c4', 'You draw a bill on the other party and discount it. Entries in the venture account?', 'Credit the full bill when it is accepted. Debit the discount if the venture bears it.', 'Bill ₹ 50,000, discount ₹ 1,000: credit 50,000, debit 1,000.', 'Crediting only the money received from the bank.'),
  card('c4', 'What is never entered in “Joint Venture with X”?', 'The dealings that X has with outsiders. They reach you only through your share of the profit.', 'X pays rent of ₹ 5,000: no entry in your books.', 'Crediting X with the rent.'),
  card('c5', 'Interest allowed to a co-venturer: effect on the profit?', 'It is a cost of the venture, so the profit to be shared falls. The party who gets it is credited.', 'Interest ₹ 3,000 to Meera, sharing 3 : 2: Meera gains only ₹ 1,200 on the whole.', 'Taking it out of the share of the other party alone.'),
  card('c5', 'Interest charged to a co-venturer who holds money of the venture', 'It is an income of the venture, and is debited to the one who holds the money.', '₹ 1,00,000 held for 3 months at 12% a year: ₹ 3,000.', 'Treating it as an income of the other party.'),
  card('c6', 'Unsold goods at a year end: at what value?', 'Cost with a share of expenses paid once to bring them in, or net realisable value if lower.', '₹ 30,000 of goods with ₹ 1,000 of freight: ₹ 31,000.', 'Adding advertising or rent.'),
  card('c6', 'Interim settlement with unsold goods', 'Each party’s venture account is credited with a share of the goods, and that share is carried down as a debit.', 'Goods ₹ 20,000, sharing 3 : 2: ₹ 12,000 and ₹ 8,000.', 'Paying out money for goods that are still unsold.'),
  card('c6', 'Goods taken over below cost', 'The taker is charged the agreed value. The venture bears the difference as a loss.', 'Cost ₹ 9,000, agreed value ₹ 7,500: ₹ 1,500 less profit for all.', 'Charging the taker with the cost.'),
  card('c7', 'A third person sells for the venture as an agent. What does the account of the agent show?', 'Debit: sales. Credit: expenses, commission, and money or bills sent to the co-venturers.', 'Sales 3,00,000 − costs 27,000 − cheque 1,50,000 = bill 1,23,000.', 'Giving the agent a share of the profit.'),
  card('c7', 'A consignment becomes a joint venture. What passes over?', 'The unsold goods, at cost with a share of the expenses that brought them in.', 'Joint Venture Dr. To Consignment.', 'Passing the earlier profit to the venture as well.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Nisha and Farhan will build two hundred benches for schools over eight months. They expect hundreds of payments and want one bank account for the job. Which way of keeping accounts suits them best?',
    hints: ['Where can a joint bank account be recorded?'],
    working: 'Many dealings and a joint bank account call for a ledger of the venture itself.',
    explanation: 'A separate set of books. One ledger then holds all dealings, and either party can see the position at any time.',
    choices: [
      ['Own books, each with own dealings only', 'Chose the shortest record.', 'It suits a few dealings. Here both would have to exchange long statements.', 'key'],
      ['A memorandum account and nothing else', 'Took a working for a set of books.', 'It is outside the double entry and controls no money.'],
      ['Consignment books kept by one of the two', 'Mixed up a venture with an agency.', 'Both share the result, so neither is the agent of the other.'],
      'A separate set of books for the venture',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Farhan draws a bill for ₹ 40,000 on Nisha, a co-venturer, and discounts it for ₹ 39,000. The venture bears the discount. Each records only their own dealings. What does Farhan enter in “Joint Venture with Nisha”?',
    hints: ['How much will Nisha pay on the due date?'],
    working: 'Credit the bill, ₹ 40,000. Debit the discount, ₹ 1,000, a cost of the venture that Farhan has borne so far.',
    explanation: 'A credit of ₹ 40,000 and a debit of ₹ 1,000. The full bill counts, since Nisha pays all of it.',
    choices: [
      'A credit of ₹ 40,000 and a debit of ₹ 1,000',
      ['A credit of ₹ 39,000 and nothing on the debit side', 'Entered only the money received.', 'The balance would be right, but the discount would be missing from the costs of the venture.', 'key'],
      ['A credit of ₹ 40,000 and nothing on the debit side', 'Forgot the discount.', 'Farhan has borne ₹ 1,000 for the venture and must be repaid.'],
      ['A debit of ₹ 40,000 and a credit of ₹ 1,000', 'Turned the sides round.', 'Farhan has received something from Nisha, which is a credit.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two co-venturers share equally. Each is allowed interest of ₹ 4,000 on money put in. What do the two interests change in the final settlement?',
    hints: ['Take off ₹ 8,000 from the profit first.'],
    working: 'Each gets ₹ 4,000 of interest. The profit falls by ₹ 8,000, so each share falls by ₹ 4,000.',
    explanation: 'Nothing. Interest matters only when the sums or the times differ, or the profit is not shared in the same ratio.',
    choices: [
      ['Each party receives ₹ 4,000 more', 'Left the interest out of the costs.', 'The profit to be shared is ₹ 8,000 smaller.', 'key'],
      ['Each party receives ₹ 4,000 less', 'Took the cost and forgot the credit.', 'Each is also credited with ₹ 4,000.'],
      'Nothing, for each gains and loses ₹ 4,000',
      ['Nothing, for interest is never entered', 'Reached the right result by a wrong road.', 'Agreed interest is entered. Here the two effects happen to cancel.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a venture of Nisha and Farhan, who share equally, goods that cost ₹ 60,000 with freight are sold in part for ₹ 70,000 by Farhan. Nisha takes over the rest, which cost ₹ 12,000, at ₹ 9,000. Nisha had paid for everything. How much does Farhan pay to Nisha?',
    hints: ['The venture bears the fall in the value of the goods taken over.'],
    working: 'Profit: 70,000 + 9,000 − 60,000 = ₹ 19,000. Each gets ₹ 9,500. Due to Nisha: 60,000 + 9,500 − 9,000 = ₹ 60,500.',
    explanation: 'Farhan pays ₹ 60,500 and keeps ₹ 9,500 of the ₹ 70,000.',
    choices: [
      ['₹ 59,000', 'Charged Nisha with the cost of the goods taken over.', 'The agreed value of ₹ 9,000 counts, for the venture and for Nisha.', 'key'],
      '₹ 60,500',
      ['₹ 69,500', 'Did not charge Nisha for the goods.', 'Nisha has already received ₹ 9,000 in goods.'],
      ['₹ 56,000', 'Left the goods taken over out of the income of the venture.', 'Taking them over is like a sale by the venture.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Farhan sold goods for Nisha on consignment. With some goods unsold, they changed to a joint venture. A customer who had bought on credit during the consignment now fails to pay. No del credere commission had been agreed. Who bears the loss?',
    hints: ['When was the sale made?'],
    working: 'The sale belongs to the consignment. Without a del credere commission the consignor bears its bad debts.',
    explanation: 'Nisha alone. The goods had been sold while Nisha was still the owner of all of them.',
    choices: [
      ['Nisha and Farhan, in their profit ratio', 'Took the loss into the venture.', 'Only the unsold goods passed to the venture.', 'key'],
      ['Farhan, who had chosen the customer', 'Made the agent answer for the customer.', 'A consignee does so only for a del credere commission.'],
      ['Nobody, until the venture has been closed', 'Thought that the loss waits.', 'It is recorded when it is known.'],
      'Nisha, who was the consignor at that time',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one deal, three records'),
  cardsLevel(T, 2, 'Cards: methods and entries'),
  questionLevel(T, 3, 'recognition', 'Know the methods', 10, 0.8, {
    templateIds: ['A37.true-methods-of-recording', 'A37.which-method-is-in-use', 'A37.tf-dealings-between-co-venturers'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Entries, step by step', 8, 0.7, {
    templateIds: ['A37.match-event-and-entry-in-separate-books', 'A37.debit-when-every-dealing-is-recorded', 'A37.where-an-own-dealing-goes'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Own dealings, interest and commission', 10, 0.7, {
    templateIds: ['A37.credit-from-own-sales-and-debtors', 'A37.credited-for-interest-commission-and-profit', 'A37.interest-on-money-put-in', 'A37.where-an-own-dealing-goes'],
  }),
  questionLevel(T, 7, 'medium', 'Unsold goods, agents and changes', 10, 0.7, {
    templateIds: ['A37.stock-when-a-consignment-becomes-a-venture', 'A37.unsold-goods-at-the-year-end', 'A37.bill-from-the-selling-agent', 'A37.debit-when-every-dealing-is-recorded'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Whole ventures', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Co-venturer', definition: 'A party to a joint venture, who shares its profit or loss.' },
  { term: 'Joint Bank Account', definition: 'The bank account of a venture that has its own set of books.' },
  { term: 'Joint Venture Account', definition: 'A nominal account with all costs and income of a venture. Its balance is the profit or loss.' },
  { term: 'Joint Venture with X Account', definition: 'A personal account in the books of one party, with that party’s own dealings only. Its balance is due from or to X.' },
  { term: 'Memorandum Joint Venture Account', definition: 'A working outside the double entry that brings the dealings of all parties together to find the profit.' },
  { term: 'Contribution', definition: 'All that a co-venturer provides for a venture: money, goods, or expenses paid privately.' },
  { term: 'Interim settlement', definition: 'A payment between co-venturers at a year end, before the venture is complete.' },
  { term: 'Taking over', definition: 'Keeping goods, tools or a debt of the venture at an agreed value.' },
  { term: 'Underwriting', definition: 'A promise to buy the shares that the public does not apply for, in return for a commission.' },
  { term: 'Conversion of a consignment', definition: 'A change by which consignor and consignee go on as co-venturers. The unsold goods pass to the venture.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M2',
    unitTitle: 'Bills of exchange, consignment and joint venture',
    title: 'Joint venture: every method of keeping the accounts',
    summary:
      'Joint venture accounts in a separate set of books, in the books of each party with every dealing, and with own dealings only and a memorandum account; credit customers and bills, interest between the parties, commission, goods taken over, unsold goods at a year end and interim settlement, a selling agent, an underwriting venture, and a consignment that becomes a joint venture.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
