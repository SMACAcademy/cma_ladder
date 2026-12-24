/**
 * A34 Bad debts and provisions, with discount on debtors and creditors: the topic pack. Provision accounts with a
 * balance brought forward, late facts, recoveries, provisions for discount on both sides, and missing figures.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A34';

const concepts: Concept[] = [
  { id: 'c1', title: 'The provision account from year to year', oneLiner: 'Bad debts use the provision up, and profit refills it to the level that is needed.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Discount on debtors', oneLiner: 'Expect a discount only from customers who will pay, and pay in time.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Recoveries and late news', oneLiner: 'Money for a debt already written off is income. News after the year end counts if its cause is older.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Discount on creditors', oneLiner: 'A mirror of the provisions on debtors: debit balance, and a credit to profit.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Working back to a missing figure', oneLiner: 'Write the account, enter what is known, and let the sides balance.', links: ['c1'] },
  { id: 'c6', title: 'Profit and Balance Sheet', oneLiner: 'Profit gets the change in a provision. The Balance Sheet gets its closing balance.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

export const EX = { debtors: 1_20_000, lost: 4000, named: 16_000, paise: 40, rate: 5, open: 7000, bad: 2600, disc: 2, creditors: 90_000, openCred: 1500 } as const;
export const left = EX.debtors - EX.lost;
export const specific = (EX.named * (100 - EX.paise)) / 100;
export const general = ((left - EX.named) * EX.rate) / 100;
export const need = specific + general;
export const charge = EX.bad + EX.lost + need - EX.open;
export const discCreditors = (EX.creditors * EX.disc) / 100;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The provision account began with ₹ 6,000. Bad debts of ₹ 8,000 were charged to it. A balance of ₹ 5,000 is needed. What does the Profit and Loss Account pay in?',
    hints: ['Debit side: bad debts and closing balance.'],
    working: '₹ 8,000 + ₹ 5,000 − ₹ 6,000 = ₹ 7,000.',
    explanation: 'The provision was too small for the bad debts, so profit makes up the shortage and builds the new balance.',
    choices: [
      ['₹ 5,000', 'Charged the new provision only.', 'The bad debts were ₹ 2,000 more than the old provision.', 'key'],
      ['₹ 13,000', 'Left out the old balance.', '₹ 6,000 is there already.'],
      '₹ 7,000',
      ['₹ 3,000', 'Deducted the bad debts from the new and the old balance.', 'Bad debts raise the charge.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The provision for discount on creditors was ₹ 1,800 last year and has to be ₹ 1,300 this year. Discounts received were credited straight to profit. What is the entry?',
    hints: ['On which side does this account have its balance?'],
    working: 'The debit balance falls by ₹ 500: credit the provision, debit the Profit and Loss Account.',
    explanation: 'Profit and Loss Dr. ₹ 500, To Provision for Discount on Creditors ₹ 500.',
    choices: [
      ['Provision Dr. ₹ 500, To Profit and Loss ₹ 500', 'Treated it like a provision on debtors.', 'This provision has a debit balance, and a credit reduces it.', 'key'],
      'Profit and Loss Dr. ₹ 500, To Provision ₹ 500',
      ['Provision Dr. ₹ 1,300, To Profit and Loss ₹ 1,300', 'Entered the new provision in full.', 'A balance of ₹ 1,800 is there already.'],
      ['Creditors Dr. ₹ 500, To Provision ₹ 500', 'Touched the accounts of the suppliers.', 'Nothing has been paid, so the suppliers’ balances stay.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know already**',
      'A **bad debt** is lost and leaves the books. A **doubtful debt** may be lost: the customer’s account stays, and a **provision** shows the doubt. Here the account runs on from year to year.',
      '',
      '**The provision as a tank**',
      '- It starts with the balance of last year (credit).',
      '- Bad debts of the year flow out (debit).',
      '- On 31 March it must stand at the level that the debtors of that day need (balance c/d).',
      '- The Profit and Loss Account pays in what is missing (credit), or takes out what is too much (debit).',
      '',
      '**Charge = bad debts + provision needed − provision brought forward.**',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'How much provision is needed?',
    steps: [
      { title: 'Correct the debtors', md: 'Write off further bad debts. If the debtors are given before the bad debts and discounts of the year, deduct these too. Bring back cheques that were returned. Take out returns and amounts set off.' },
      { title: 'Provide by name', md: 'If you know that one customer will pay only a part, provide for the expected loss on that debt.' },
      { title: 'Provide for the rest', md: 'Apply the general rate, or a rate for each age group, to all **other** debtors.' },
      { title: 'Then the discount', md: 'Work out the provision for discount on the good debtors that can still take a discount.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: a year end with one weak customer',
    md: [
      `Debtors are ${r(EX.debtors)}. ${r(EX.lost)} of them are lost and have still to be written off. One customer, who owes ${r(EX.named)}, will pay ${EX.paise} paise in the rupee. The general rate is ${EX.rate}%. The provision brought forward is ${r(EX.open)}, and bad debts of ${r(EX.bad)} were written off during the year. Bad debts are charged to the provision.`,
      '',
      `**Debtors:** ${n(EX.debtors)} − ${n(EX.lost)} = ${n(left)}.`,
      `**Provision needed:** ${n(EX.named)} × ${100 - EX.paise}% = ${n(specific)}, and (${n(left)} − ${n(EX.named)}) × ${EX.rate}% = ${n(general)}. Together **${r(need)}**.`,
      `**Charge:** ${n(EX.bad)} + ${n(EX.lost)} + ${n(need)} − ${n(EX.open)} = **${r(charge)}**.`,
    ].join('\n'),
    table: {
      caption: 'Provision for Doubtful Debts Account (₹)',
      head: ['Debit', '₹', 'Credit', '₹'],
      rows: [
        ['To Bad Debts A/c', n(EX.bad + EX.lost), 'By Balance b/d', n(EX.open)],
        ['To Balance c/d', n(need), 'By Profit and Loss A/c', n(charge)],
        ['**Total**', `**${n(EX.bad + EX.lost + need)}**`, '**Total**', `**${n(EX.open + charge)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Recoveries**',
      'A debt written off last year has left the books. If money comes in later, credit **Bad Debts Recovered**, not the customer. It is an income of the year in which it comes. Some firms credit it to the provision account; the charge is then smaller, and the profit is the same.',
      '',
      '**News after 31 March**',
      '- The customer was in trouble **before** 31 March, and is declared insolvent in April: the news confirms an old doubt. Provide for the loss.',
      '- The customer was sound on 31 March and is ruined by a flood in April: the cause is new. The provision stays, and a large loss is reported.',
      'For companies, **AS 4** states this rule. A change in the **rate** is a change of estimate under **AS 5**: the difference goes to the profit of this year, and last year’s accounts stay.',
      '',
      '**Ind AS in two lines.** Companies under Ind AS follow Ind AS 109. They provide for expected credit losses, and for trade receivables they may use a table of rates by age.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Discount on both sides**',
      '- **On debtors.** A customer who does not pay takes no discount, and one who is late has lost it. So the provision for doubtful debts comes first. The provision for discount on debtors has a credit balance.',
      `- **On creditors.** Everything is turned round. With creditors of ${r(EX.creditors)}, a discount of ${EX.disc}% and an old balance of ${r(EX.openCred)}, the new balance is ${r(discCreditors)}, and ${r(discCreditors - EX.openCred)} is **credited** to profit. The account has a debit balance.`,
      '- An advance to a supplier is an asset. Do not deduct it from what is owed to others.',
      '',
      'A provision for discount on creditors counts an income that is not yet earned. A prudent firm may leave it out.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the rate not change the total loss?**',
      'Add up the charges of many years. Every closing provision is charged once and taken back once, when it opens the next year. What remains is the sum of the debts that really failed, less what was recovered. So the rate does not decide how much a firm loses. It decides **when** the loss is shown. A fair rate shows it in the year of the sale. A rate that is too high hides profit now, and shows it later as if it had been earned then.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Finding a missing figure**',
      '- **Bad debts:** write the Total Debtors Account. Opening balance + sales + returned cheques − receipts − discount − returns − closing balance = bad debts.',
      '- **Rate:** provision ÷ debtors, both of the same day.',
      '- **Debtors:** closing provision ÷ rate.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Charge to profit when bad debts go through the provision', 'Bad debts + provision needed − provision brought forward.', '₹ 8,000 + ₹ 5,000 − ₹ 6,000 = ₹ 7,000.', 'Charging the new provision in full.'),
  card('c1', 'Provision for one named customer', 'Provide for the expected loss, and take the debt out before applying the general rate.', '₹ 16,000 at 40 paise: loss ₹ 9,600.', 'Applying the general rate to it as well.'),
  card('c1', 'Provision by age', 'Each age group has its own rate. Older debts have higher rates.', 'Up to 30 days 1%, more than 90 days 25%.', 'Using one average rate.'),
  card('c1', 'Charges of several years together', 'All bad debts + last provision − first provision.', '₹ 7,400 + ₹ 7,800 − ₹ 5,400 = ₹ 9,800.', 'Adding every closing provision.'),
  card('c2', 'Base for the provision for discount on debtors', 'Debtors after bad debts and after the provision for doubtful debts.', '(₹ 1,40,000 − 4%) × 3% = ₹ 4,032.', 'Taking all debtors.'),
  card('c2', 'Late debts and discount', 'No discount is expected on a debt whose last day for discount has passed.', 'Provide for discount on the other debts only.', 'Expecting it from every good debtor.'),
  card('c3', 'Bad debts recovered', 'Bank Dr. To Bad Debts Recovered. It is an income of the year of receipt.', 'Written off in 2024, received in 2026: income of 2025-26 or 2026-27, by date.', 'Crediting the customer.'),
  card('c3', 'Customer insolvent after 31 March', 'If the trouble existed on 31 March, provide. If the cause is new, leave the provision.', 'Insolvency in April after a bad winter: provide.', 'Looking only at the date of the news.'),
  card('c3', 'New rate of provision', 'A change of estimate. The difference goes to the profit of this year.', 'From 3% to 6%: no change in last year’s accounts.', 'Restating last year.'),
  card('c4', 'Provision for discount on creditors', 'Debit balance. An increase is credited to profit.', 'From ₹ 1,500 to ₹ 1,800: credit profit with ₹ 300.', 'Treating it like a provision on debtors.'),
  card('c4', 'Advance paid to a supplier', 'An asset. It does not reduce the amounts owed to others.', 'Net ledger ₹ 1,17,500 after an advance of ₹ 6,000: owed ₹ 1,23,500.', 'Showing the net total as creditors.'),
  card('c5', 'Bad debts without a list', 'Balancing figure on the credit side of the Total Debtors Account.', 'Opening + sales − receipts − discount − returns − closing.', 'Counting discounts and returns as bad debts.'),
  card('c5', 'Debtors from the provision', 'Closing provision ÷ rate.', '₹ 8,200 ÷ 5% = ₹ 1,64,000.', 'Dividing the charge by the rate.'),
  card('c6', 'Balance Sheet: debtors', 'Debtors − provision for doubtful debts − provision for discount on debtors.', '₹ 1,10,000 − ₹ 5,500 − ₹ 2,090 = ₹ 1,02,410.', 'Deducting the charge of the year.'),
  card('c6', 'Set-off', 'The smaller of the two balances leaves both debtors and creditors. Then provide for what remains.', 'Due ₹ 10,000, owed ₹ 4,500: ₹ 5,500 remains.', 'Providing for the amount set off.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'The provision brought forward was ₹ 9,000. Bad debts of the year were ₹ 3,000, and all other debtors have proved sound. On 31 March a provision of ₹ 4,500 is needed. What does the Profit and Loss Account show?',
    hints: ['Compare what is left of the old provision with what is needed.'],
    working: '₹ 9,000 − ₹ 3,000 = ₹ 6,000 is left. ₹ 4,500 is needed. The excess is ₹ 1,500.',
    explanation: 'The excess of ₹ 1,500 is credited to profit, although debts were lost during the year.',
    choices: [
      ['A debit of ₹ 7,500', 'Charged the bad debts and the new provision.', 'The old provision covers both, and more.', 'key'],
      ['A debit of ₹ 1,500', 'Found the amount, but not the side.', 'The provision is too large, so the excess goes back.'],
      'A credit of ₹ 1,500',
      ['A credit of ₹ 4,500', 'Compared the old and the new provision only.', 'Bad debts of ₹ 3,000 have used up a part of the old one.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The cheque of a customer for ₹ 5,000, received this year for a debt written off last year, comes back unpaid. The receipt was credited to Bad Debts Recovered. What is the entry now?',
    hints: ['What did the first entry record, and what is left of it?'],
    working: 'Bad Debts Recovered Dr. ₹ 5,000, To Bank ₹ 5,000.',
    explanation: 'The income has not come in, so the entry is reversed. The debt stays written off.',
    choices: [
      ['Customer Dr. ₹ 5,000, To Bank ₹ 5,000', 'Brought the old debt back.', 'It was written off, and nothing suggests that it is good again.', 'key'],
      ['Bad Debts Dr. ₹ 5,000, To Customer ₹ 5,000', 'Wrote the debt off a second time.', 'It is not in the books any more.'],
      ['Provision for Doubtful Debts Dr. ₹ 5,000, To Bank ₹ 5,000', 'Charged the provision.', 'The provision is meant for the present debtors.'],
      'Bad Debts Recovered Dr. ₹ 5,000, To Bank ₹ 5,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The accountant deducted a further bad debt of ₹ 6,000 from the debtors, but forgot to reduce the 5% provision that had been worked out before. No other change is needed. What is wrong now?',
    hints: ['On which debtors does the rate apply?'],
    working: 'The provision is too high by ₹ 6,000 × 5% = ₹ 300.',
    explanation: 'Net debtors and profit are both ₹ 300 too low.',
    choices: [
      ['Net debtors and profit are ₹ 6,000 too low', 'Counted the bad debt itself as wrong.', 'It was rightly written off.', 'key'],
      'Net debtors and profit are ₹ 300 too low',
      ['Net debtors and profit are ₹ 300 too high', 'Confused the direction.', 'A provision that is too high lowers both.'],
      ['Net debtors are ₹ 300 too low, and profit is right', 'Overlooked the other half of the entry.', 'Every provision is charged to profit.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Creditors of ₹ 80,000 include ₹ 20,000 that is overdue, so that the discount on it is lost. A provision for discount on creditors at 2% was made on the whole amount. What is the effect of the error?',
    hints: ['What discount can still be earned?'],
    working: 'Provision made ₹ 1,600. Right: ₹ 60,000 × 2% = ₹ 1,200. Too high by ₹ 400.',
    explanation: 'Too much income was taken in: profit is ₹ 400 too high, and creditors are shown ₹ 400 too low.',
    choices: [
      'Profit is ₹ 400 too high and creditors are ₹ 400 too low',
      ['Profit is ₹ 400 too low and creditors are ₹ 400 too high', 'Exchanged both directions.', 'The provision is an expected income, and it is deducted from creditors.', 'key'],
      ['Profit and creditors are both ₹ 400 too high', 'Saw one side only.', 'The provision is deducted from creditors.'],
      ['Profit is ₹ 1,200 too high and creditors are ₹ 1,200 too low', 'Took the right provision for the error.', 'Only the part on the overdue amount is wrong.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Debtors are ₹ 50,000 after all bad debts. The provision for doubtful debts is ₹ 5,000. A discount of 2% is expected. What is the provision for discount on debtors?',
    hints: ['Who will take the discount?'],
    working: '(₹ 50,000 − ₹ 5,000) × 2% = ₹ 900.',
    explanation: 'Only customers who pay can take the discount.',
    choices: [
      ['₹ 1,000', 'Used all debtors.', 'Doubtful debts bring no discount.', 'key'],
      ['₹ 100', 'Worked on the doubtful debts.', 'These are the debts that bring no discount.'],
      ['₹ 1,100', 'Added the provision to the debtors.', 'It is deducted.'],
      '₹ 900',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the provision that runs from year to year'),
  cardsLevel(T, 2, 'Cards: charge, base and side'),
  questionLevel(T, 3, 'recognition', 'What enters the account?', 10, 0.8, {
    templateIds: ['A34.what-enters-the-provision-account', 'A34.true-provisions-on-debtors', 'A34.tf-discount-on-creditors', 'A34.match-entries-for-the-provisions'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First provisions', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The charge, step by step', 8, 0.7, {
    templateIds: ['A34.provision-by-age', 'A34.one-customer-and-the-rest', 'A34.same-percentage-as-last-year', 'A34.transfer-to-the-discount-provision'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Names, rates and discounts', 10, 0.7, {
    templateIds: ['A34.one-customer-and-the-rest', 'A34.transfer-to-the-discount-provision', 'A34.credit-from-the-creditors-provision', 'A34.debtors-behind-the-transfer'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Recoveries and late facts', 10, 0.7, {
    templateIds: ['A34.final-payment-after-the-write-off', 'A34.recovery-credited-to-the-provision', 'A34.net-debtors-after-late-facts', 'A34.news-about-a-customer'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Bad debt', definition: 'A debt that will not be paid. It is taken out of the customer’s account and charged as a loss.' },
  { term: 'Doubtful debt', definition: 'A debt whose payment is uncertain. The customer’s account stays open.' },
  { term: 'Provision for doubtful debts', definition: 'An amount charged to profit for debts that may not be paid. It is deducted from debtors in the Balance Sheet.' },
  { term: 'Specific provision', definition: 'A provision made for one named debt, at the loss expected on it.' },
  { term: 'General provision', definition: 'A provision made at a rate on all debts that have no provision of their own.' },
  { term: 'Bad debts recovered', definition: 'Money received for a debt that was written off before.' },
  { term: 'Provision for discount on debtors', definition: 'An amount charged to profit for cash discounts that customers are expected to take after the year end.' },
  { term: 'Provision for discount on creditors', definition: 'An amount credited to profit for cash discounts that the firm expects to receive when it pays its suppliers.' },
  { term: 'Set-off', definition: 'The settlement of two debts between the same two persons against each other.' },
  { term: 'Total Debtors Account', definition: 'One account with the totals of all customers’ accounts. It helps to find a missing figure.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Bad debts and provisions, with discount on debtors and creditors',
    summary:
      'Provision accounts with a balance brought forward; provisions by age, by name and at a general rate; discount on debtors and on creditors; recoveries and news after the year end; missing figures from the debtors’ accounts; effect on profit and presentation in the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
