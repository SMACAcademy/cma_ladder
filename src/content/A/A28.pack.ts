/**
 * A28 Joint venture: the topic pack. What a joint venture is, how it differs from a partnership and a consignment, the
 * separate set of books, the two ways without separate books, and the settlement between co-venturers.
 */
import { formatRupees as r } from '@/engine/math/money';
import { settle } from '@/engine/accounting/jointVenture';
import { packKit } from '@/generators/A/A25.packkit';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A28';
const { card, mcq, rupees } = packKit(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'What a joint venture is', oneLiner: 'Two or more parties join for one piece of business and share its profit or loss.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Joint venture, partnership, consignment', oneLiner: 'A partnership goes on; a consignee earns commission. A co-venturer shares the result of one job.', links: ['c1'] },
  { id: 'c3', title: 'A separate set of books', oneLiner: 'Three kinds of account: Joint Bank, Joint Venture and one for each co-venturer.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Profit and its division', oneLiner: 'Sales and goods taken over, less every cost, divided in the agreed ratio.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Every dealing in one’s own books', oneLiner: 'Each co-venturer keeps a full Joint Venture Account and an account for the other.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Own dealings and the Memorandum Account', oneLiner: 'Each records only their own dealings; the profit is found in a working outside the books.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Settling between co-venturers', oneLiner: 'Money and goods put in, plus what was earned, less what was received.', links: ['c3', 'c6'] },
];

/** Leela and Arjun sell lamps for a festival; checked in the pack test. */
export const LEELA = { goods: 80000, expenses: 3000, keeps: 5000 };
export const ARJUN = { expenses: 2000, sales: 110000 };
export const RATIO = [3, 2] as const;
export const RESULT = settle(
  [{ paid: LEELA.goods + LEELA.expenses, received: 0, takenOver: LEELA.keeps }, { paid: ARJUN.expenses, received: ARJUN.sales }],
  RATIO,
);
const [shareL = 0, shareA = 0] = RESULT.shares;
const due = RESULT.balances[0] ?? 0;
const income = ARJUN.sales + LEELA.keeps;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One festival, one job, two people**',
      'Before a festival, Leela finds a lot of brass lamps at a good price but has no stall. Arjun has a stall but not enough money. They agree to do this one job together and to share the profit 3 : 2.',
      '',
      'This is a **joint venture**, and Leela and Arjun are **co-venturers**. When the lamps are sold and the money is divided, the venture is over. Each has another business, which goes on as before.',
      '',
      'A joint venture usually has no firm name. The parties may put in money, goods or work, in any amounts. They share a loss as well as a profit. If they have not agreed on a ratio, they share equally.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Three relations that are easy to mix up',
      head: ['Point', 'Joint venture', 'Partnership', 'Consignment'],
      rows: [
        ['Purpose', 'One job', 'A business that goes on', 'Selling goods for their owner'],
        ['Parties', 'Co-venturers', 'Partners', 'Consignor and consignee'],
        ['Reward', 'Share of profit or loss', 'Share of profit or loss', 'Consignee: commission. Consignor: profit or loss'],
        ['Firm name', 'Not needed', 'Usual', 'Not needed'],
        ['Result found', 'At the end of the job', 'Every year', 'For each consignment'],
      ],
    },
  },
  {
    type: 'check',
    question: mcq('lesson', 1, {
      concept: 'c2', difficulty: 'easy',
      prompt: 'Arjun sells lamps that belong to Leela and gets 8% of the sales, with no share in the profit or loss. What is this?',
      hints: ['Who bears a loss?'],
      working: [['Reasoning', 'An agent who sells the goods of an owner for a commission is a consignee.']],
      explanation: 'Arjun does not share the result, so it is not a joint venture. It is a consignment.',
      right: 'A consignment', at: 1,
      wrong: [
        ['A joint venture', 'Took any joint effort for a joint venture.', 'Co-venturers share the profit or loss, and Arjun does not.'],
        ['A partnership', 'Took a commission for a share of profit.', 'Partners carry on a business and share its profit.'],
        ['A credit sale to Arjun', 'Took the seller of the goods for their buyer.', 'The lamps still belong to Leela.'],
      ],
    }),
  },
  {
    type: 'text',
    md: [
      '**Three ways to keep the books**',
      '**1. A separate set of books.** The venture gets its own books and a bank account. **Joint Bank Account** holds its money. **Joint Venture Account** collects costs on the debit side and income on the credit side. Each **co-venturer’s account** shows what that person put in, earned and took out.',
      '',
      '**2. No separate books, each records every dealing.** Each co-venturer keeps a Joint Venture Account and an account for the other person. If Arjun pays an expense, Leela debits Joint Venture and credits Arjun.',
      '',
      '**3. No separate books, each records only their own dealings.** Leela keeps one account, “Joint Venture with Arjun”, and enters only what Leela paid and received. To find the profit, the dealings of both are put together in a **Memorandum Joint Venture Account**, which is a working outside the double entry.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the third way need a memorandum account?**',
      'Leela’s account does not show Arjun’s sales, and Arjun’s does not show what the lamps cost. Neither can find the profit alone. The memorandum account brings both lists together, once, and gives a profit to divide.',
      'It is not posted anywhere, because each dealing is already in the ledger of the person who made it.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: each records only their own dealings',
    md: [
      `Leela buys lamps for ${r(LEELA.goods)} and pays ${r(LEELA.expenses)} for packing. Arjun pays ${r(ARJUN.expenses)} for the stall and sells lamps for ${r(ARJUN.sales)}. Leela keeps the few left at an agreed value of ${r(LEELA.keeps)}. They share 3 : 2.`,
      '',
      `**Memorandum account.** Income: ${r(ARJUN.sales)} + ${r(LEELA.keeps)} = ${r(income)}. Costs: ${r(LEELA.goods)} + ${r(LEELA.expenses)} + ${r(ARJUN.expenses)} = ${r(income - RESULT.profit)}. Profit: **${r(RESULT.profit)}**, of which Leela gets ${r(shareL)} and Arjun ${r(shareA)}.`,
      '',
      'Leela’s account “Joint Venture with Arjun”:',
    ].join('\n'),
    table: {
      head: ['Particulars', 'Dr ₹', 'Cr ₹'],
      rows: [
        ['To Bank (lamps)', r(LEELA.goods), '—'],
        ['To Bank (packing)', r(LEELA.expenses), '—'],
        ['To Profit and Loss (share of profit)', r(shareL), '—'],
        ['By Purchases (lamps kept)', '—', r(LEELA.keeps)],
        ['By Bank (balance from Arjun)', '—', r(due)],
        ['Total', r(due + LEELA.keeps), r(due + LEELA.keeps)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Check it from the other side**',
      `Arjun holds ${r(ARJUN.sales)}. Out of this Arjun keeps ${r(ARJUN.expenses)} for the stall and ${r(shareA)} of profit, and sends Leela ${r(ARJUN.sales)} − ${r(ARJUN.expenses)} − ${r(shareA)} = **${r(due)}**. The two answers agree, as they must.`,
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Settling any joint venture',
    steps: [
      { title: 'Find the profit', md: 'Sales, goods taken over and other receipts, less goods, expenses and any commission or salary allowed.' },
      { title: 'Divide it', md: 'Use the agreed ratio, or equal shares if there is none.' },
      { title: 'Add for each person', md: 'Money, goods and expenses put in, commission, and the share of profit.' },
      { title: 'Take off for each person', md: 'Sales money held, goods taken over, advances received, and the share of a loss.' },
      { title: 'Pay the balance', md: 'With a Joint Bank Account the venture pays each person. Without it, the one who holds more money pays the other.' },
    ],
  },
  {
    type: 'check',
    question: rupees('lesson', 2, {
      concept: 'c7', difficulty: 'medium',
      prompt: `Zoya buys goods for ${r(50000)} for a venture. Manoj sells them all for ${r(64000)} and pays expenses of ${r(4000)}. They share the profit equally. How much does Manoj send to Zoya?`,
      hints: ['Find the profit, and then see what Manoj may keep.'],
      working: [['Profit', `${r(64000)} − ${r(50000)} − ${r(4000)} = ${r(10000)}`], ['To send', `${r(64000)} − ${r(4000)} − ${r(5000)} = ${r(55000)}`]],
      explanation: `Zoya gets back ${r(50000)} and half of the profit, ${r(5000)}.`,
      answer: 55000,
      wrong: [
        [60000, 'Gave Zoya the whole profit.', 'Half of it belongs to Manoj.'],
        [50000, 'Returned only the cost of the goods.', 'Zoya has a share in the profit.'],
        [59000, 'Forgot the expenses that Manoj paid.', 'They are taken back from the sale money.'],
      ],
    }),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'What is a joint venture?', 'An agreement of two or more parties to do one piece of business and share its profit or loss.', 'Two traders buy and sell one shipload of onions together.', 'Calling any two people who work together co-venturers.'),
  card(2, 'c1', 'When does a joint venture end?', 'When the job is done and the accounts between the co-venturers are settled.', 'A venture to build one hall ends after the hall is paid for.', 'Thinking it goes on from year to year like a firm.'),
  card(3, 'c1', 'No ratio has been agreed. How is the profit shared?', 'Equally.', `Profit ${r(18000)}, two co-venturers: ${r(9000)} each, even if one put in more money.`, 'Sharing it in the ratio of the money put in.'),
  card(4, 'c2', 'Joint venture or partnership?', 'A venture is for one job and needs no firm name. A partnership carries on a business.', 'One exhibition: joint venture. A shop run for years: partnership.', 'Looking only at the sharing of profit, which both have.'),
  card(5, 'c2', 'Joint venture or consignment?', 'Co-venturers share the result. A consignee is an agent who earns a commission.', 'Paid 6% of sales and bears no loss: consignee.', 'Taking a commission for a share of profit.'),
  card(6, 'c3', 'Which accounts are kept in a separate set of books?', 'Joint Bank, Joint Venture and one account for each co-venturer.', 'Two co-venturers: four accounts in all.', 'Adding a Memorandum Account, which belongs to another method.'),
  card(7, 'c3', 'A co-venturer supplies goods from own stock. Entry in the separate books?', 'Debit Joint Venture; credit that co-venturer.', `Goods of ${r(15000)} from Fatima: Fatima is credited with ${r(15000)}.`, 'Crediting Joint Bank, though no money was paid.'),
  card(8, 'c3', 'A co-venturer takes over unsold goods. Entry in the separate books?', 'Debit that co-venturer; credit Joint Venture.', `Goods worth ${r(6000)} go to Fatima: the venture earns ${r(6000)}.`, 'Leaving the goods out because nobody paid cash.'),
  card(9, 'c4', 'How is a commission to a co-venturer treated?', 'As a cost of the venture, taken off before the profit is divided.', `Profit before it ${r(20000)}, commission ${r(5000)}: ${r(15000)} is divided.`, 'Dividing the profit first and then paying the commission.'),
  card(10, 'c4', 'The price is paid partly in shares. At what value do the shares count?', 'At what they bring when sold or taken over.', `Shares of ${r(50000)} taken over at ${r(42000)}: income ${r(42000)}, and a loss of ${r(8000)} is borne by the venture.`, 'Counting them at face value.'),
  card(11, 'c5', 'Each records every dealing. The other co-venturer pays an expense. Entry?', 'Debit Joint Venture; credit the co-venturer who paid.', `Harish pays freight of ${r(3000)}: in Pooja’s books Harish is credited.`, 'Crediting one’s own bank account.'),
  card(12, 'c5', 'How is the profit divided in one’s own books?', 'Debit Joint Venture with the whole; credit Profit and Loss with one’s own share and the other person with the rest.', `Profit ${r(20000)} shared equally: ${r(10000)} to one’s own profit, ${r(10000)} to the other person.`, 'Taking the whole profit to one’s own Profit and Loss Account.'),
  card(13, 'c6', 'What is a Memorandum Joint Venture Account?', 'A working that brings the dealings of all co-venturers together to find the profit. It is not part of the double entry.', 'It is needed when each person records only their own dealings.', 'Posting its figures to the ledger a second time.'),
  card(14, 'c6', 'What goes into “Joint Venture with X Account”?', 'Only one’s own payments, receipts and share of the profit.', 'Sales made by X are left out, though they count in the memorandum account.', 'Entering the expenses paid by X.'),
  card(15, 'c7', 'What is due to a co-venturer?', 'Money, goods and expenses put in + commission + share of profit − money and goods received.', `${r(40000)} + ${r(8000)} − ${r(3000)} = ${r(45000)}.`, 'Forgetting to take off goods taken over.'),
  card(16, 'c7', 'One buys and the other sells. What does the seller send?', 'Sales − own expenses − own commission − own share of profit.', `${r(70000)} − ${r(2000)} − ${r(6000)} = ${r(62000)}.`, 'Sending only what the buyer had spent.'),
];

const handwritten: Question[] = [
  mcq('hw', 1, {
    concept: 'c1', difficulty: 'medium',
    prompt: 'Ritika put in 70% of the money for a joint venture with Imran, and Imran did most of the selling. They agreed on nothing about profit. How is the profit of the venture shared?',
    hints: ['What is the rule when there is no agreement?'],
    working: [['Reasoning', 'Without an agreement, neither money nor work changes the shares.']],
    explanation: 'When co-venturers have agreed on no ratio, the profit is shared equally.',
    right: 'Equally, half to each of them', at: 2,
    wrong: [
      ['In the ratio 7 : 3, by the money put in', 'Used capital as the basis.', 'Money put in decides the shares only if the parties agree to it.'],
      ['More to Imran, who did the selling', 'Used work as the basis.', 'Extra pay for work needs an agreement, such as a commission.'],
      ['All to Ritika, after a commission to Imran', 'Treated the venture as a consignment.', 'Imran is a co-venturer and not an agent.'],
    ],
  }),
  rupees('hw', 2, {
    concept: 'c4', difficulty: 'medium',
    prompt: { text: 'Joseph and Kavya run a joint venture. What is the share of Kavya in the profit?', tables: [{ head: ['Particulars', 'Amount'], rows: [['Goods bought', r(90000)], ['Expenses', r(8000)], ['Sales', r(106000)], ['Goods taken over by Joseph', r(6000)], ['Commission to Joseph', '5% of sales'], ['Profit ratio, Joseph : Kavya', '1 : 1']] }] },
    conventions: ['The commission is allowed before the profit is divided.', 'No goods are left with the venture.'],
    hints: ['Goods taken over are income of the venture.', 'The commission is a cost.'],
    working: [['Commission', `${r(106000)} × 5% = ${r(5300)}`], ['Profit', `${r(106000)} + ${r(6000)} − ${r(90000)} − ${r(8000)} − ${r(5300)} = ${r(8700)}`], ['Share of Kavya', `${r(8700)} ÷ 2 = ${r(4350)}`]],
    explanation: `After the commission the venture makes ${r(8700)}, and Kavya gets half of it.`,
    answer: 4350,
    wrong: [
      [7000, 'Left out the commission.', 'It is a cost of the venture, so Kavya bears half of it.'],
      [1350, 'Left out the goods taken over.', 'Joseph owes the venture their agreed value.'],
      [8700, 'Gave the whole profit.', 'Half of it belongs to Joseph.'],
      [8350, 'Left out the expenses.', 'They are a cost of the venture.'],
    ],
  }),
  mcq('hw', 3, {
    concept: 'c6', difficulty: 'medium',
    prompt: 'In a venture where each records only their own dealings, the books of Joseph show the account “Joint Venture with Kavya” with a debit balance after the profit is entered. What does this balance mean?',
    hints: ['Is it a personal account or a profit account?'],
    working: [['Reasoning', 'Joseph has paid and earned more than Joseph has received, so the other side owes the difference.']],
    explanation: 'The debits are what Joseph spent and earned; the credits are what Joseph received. A debit balance is due from Kavya.',
    right: 'Kavya has to pay this amount to Joseph', at: 0,
    wrong: [
      ['Joseph has to pay this amount to Kavya', 'Read the debit balance the wrong way.', 'A debit balance on a personal account is money to be received.'],
      ['The venture has made a loss of this amount', 'Took the account for a profit account.', 'The result is found in the Memorandum Joint Venture Account.'],
      ['Joseph’s share of the profit is this amount', 'Took the balance for a share.', 'The share is only one of the entries in the account.'],
    ],
  }),
  rupees('hw', 4, {
    concept: 'c7', difficulty: 'complex',
    prompt: { text: 'A joint venture of Sneha and Bhaskar ends in a loss. Bhaskar did the selling and holds the money. How much must Bhaskar send to Sneha?', tables: [{ head: ['Particulars', 'Amount'], rows: [['Goods bought by Sneha', r(75000)], ['Expenses paid by Bhaskar', r(5000)], ['Sales made by Bhaskar', r(65000)], ['Profit or loss ratio, Sneha : Bhaskar', '2 : 1']] }] },
    conventions: ['All the goods were sold.', 'Nothing has been sent so far.'],
    hints: ['Bhaskar has to bear a part of the loss.'],
    working: [['Loss', `${r(75000)} + ${r(5000)} − ${r(65000)} = ${r(15000)}`], ['Share of Bhaskar', `${r(15000)} × 1/3 = ${r(5000)}`], ['To send', `${r(65000)} − ${r(5000)} + ${r(5000)} = ${r(65000)}`]],
    explanation: `Bhaskar takes back ${r(5000)} of expenses but adds ${r(5000)} as a share of the loss. Sneha gets ${r(75000)} less a loss of ${r(10000)}, which is ${r(65000)}.`,
    answer: 65000,
    wrong: [
      [60000, 'Left Bhaskar’s share of the loss with Sneha.', 'Each co-venturer bears a share of the loss.'],
      [55000, 'Treated the loss like a profit.', 'A share of a loss is added to what is sent, not kept back.'],
      [70000, 'Used the ratio the wrong way round.', 'Bhaskar bears one part of the three.'],
      [75000, 'Returned everything that Sneha had spent.', 'Sneha has to bear a share of the loss too.'],
    ],
  }),
  mcq('hw', 5, {
    concept: 'c3', difficulty: 'complex',
    prompt: `Sneha and Bhaskar each pay ${r(50000)} into a Joint Bank Account. All goods and expenses are paid from it and all sales are banked. The venture ends with a profit of ${r(20000)}, shared equally, and Bhaskar takes over the last goods at ${r(4000)}. What is paid to Bhaskar at the end?`,
    conventions: ['The profit is after counting the goods taken over.'],
    hints: ['Write up the account of Bhaskar.'],
    working: [['Credits', `${r(50000)} + ${r(10000)} = ${r(60000)}`], ['Less goods taken over', `${r(60000)} − ${r(4000)} = ${r(56000)}`]],
    explanation: `Bhaskar put in ${r(50000)}, earned ${r(10000)} and has had goods worth ${r(4000)}, so ${r(56000)} is paid.`,
    right: r(56000), at: 3,
    wrong: [
      [r(60000), 'Forgot the goods taken over.', 'Bhaskar has already received this value in goods.'],
      [r(64000), 'Added the goods taken over.', 'They were received by Bhaskar, so they reduce what is due.'],
      [r(58000), 'Charged Bhaskar with only half of the goods.', 'The whole agreed value is debited to the one who took them.'],
    ],
  }),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:0${n}`);
const ids = (...names: string[]) => names.map((n) => `${T}.${n}`);

const ladder = [
  lessonLevel(T, 1, 'One job, two people'),
  cardsLevel(T, 2, 'Key ideas'),
  questionLevel(T, 3, 'recognition', 'Know a joint venture', 10, 0.8, { templateIds: ids('feature-points', 'which-relationship', 'which-account', 'settlement-points'), handwrittenIds: hw(1) }),
  questionLevel(T, 4, 'practice', 'First calculations', 8, 0.7, { templateIds: ids('venture-profit', 'share-of-profit', 'joint-bank-balance', 'entry-goods-from-joint-bank') }),
  questionLevel(T, 5, 'guided', 'Profit and settlement', 6, 0.7, { templateIds: ids('venture-cases', 'share-after-commission', 'due-to-venturer', 'memorandum-profit', 'settlement'), handwrittenIds: hw(2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Entries in every method', 6, 0.7, { templateIds: ids('separate-books-entry', 'own-books-entry', 'entry-goods-taken-over', 'entry-paid-by-the-other', 'entry-profit-divided', 'format-joint-venture-account') }),
  questionLevel(T, 7, 'medium', 'Without separate books', 6, 0.7, { conceptIds: ['c5', 'c6', 'c7'], difficulty: ['medium'], handwrittenIds: hw(3) }),
  questionLevel(T, 8, 'complex', 'Harder figures', 8, 0.7, { difficulty: ['complex'], handwrittenIds: hw(4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, { difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, { kinds: ['mcq', 'numeric'], difficulty: ['medium', 'complex'] }),
];

const glossary = [
  { term: 'Joint venture', definition: 'An agreement of two or more parties to do one piece of business and share its result. Large companies also use the name for a business they control together.' },
  { term: 'Co-venturer', definition: 'A party to a joint venture.' },
  { term: 'Joint Bank Account', definition: 'The bank account of a venture that has its own set of books.' },
  { term: 'Joint Venture Account', definition: 'A nominal account with the costs and income of the venture. Its balance is the profit or loss.' },
  { term: 'Co-venturer’s account', definition: 'A personal account that shows what a co-venturer put in, earned and received.' },
  { term: 'Memorandum Joint Venture Account', definition: 'A working outside the double entry that finds the profit when each person records only their own dealings.' },
  { term: 'Taken over', definition: 'Kept by a co-venturer at an agreed value instead of being sold.' },
  { term: 'Agreed value', definition: 'The amount the co-venturers accept as the worth of goods or shares.' },
  { term: 'Own stock', definition: 'Goods from the separate business of a co-venturer.' },
  { term: 'Settlement', definition: 'The final payment that clears what the co-venturers owe each other.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M2',
    unitTitle: 'Accounting for special transactions',
    title: 'Joint venture',
    summary:
      'Two or more parties join for one piece of business: how this differs from a partnership and a consignment, the accounts in a separate set of books, the two ways of recording without one, the Memorandum Joint Venture Account, and what each co-venturer finally pays or receives.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
