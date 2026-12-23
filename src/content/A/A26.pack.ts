/**
 * A26 Bad debts and provision for doubtful debts: the topic pack. Writing off bad debts, the provision for doubtful
 * debts and its changes, the provision for discount on debtors, recoveries, and their place in the final accounts.
 */
import { formatRupees as r } from '@/engine/math/money';
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';
import { packKit } from '@/generators/A/A25.packkit';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A26';
const { card, mcq, rupees } = packKit(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'Good, bad and doubtful debts', oneLiner: 'A bad debt is a loss that is certain; a doubtful debt is a loss that may happen, so it is provided for and not written off.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Writing off a bad debt', oneLiner: 'Debit Bad Debts Account, credit the customer. Debtors fall and the year bears the loss.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Size of the provision', oneLiner: 'Take further bad debts off debtors first, then apply the percentage.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Raising and lowering the provision', oneLiner: 'Compare the provision needed with the opening one; only the change goes to profit.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Provisions for discount', oneLiner: 'On debtors: worked after bad debts and the provision for doubtful debts, and a loss. On creditors: a gain, deducted from what is owed.', links: ['c3', 'c7'] },
  { id: 'c6', title: 'Bad debts recovered', oneLiner: 'Money for a debt written off in an earlier year is a gain, credited to Bad Debts Recovered Account and not to the customer.', links: ['c2', 'c7'] },
  { id: 'c7', title: 'In the final accounts', oneLiner: 'Losses and changes in provisions go to the Profit and Loss Account; closing provisions are deducted from debtors.', links: ['c4', 'c5', 'c6'] },
];

/** Leela Stationers, 31 March 2026; checked in the pack test. */
export const EXAMPLE = { debtors: 126000, badInBooks: 5000, furtherBad: 6000, ratePct: 5, opening: 3500, discountPct: 2 };
export const RESULT = debtorsAtYearEnd(EXAMPLE);
const E = EXAMPLE;
const X = RESULT;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Not everybody pays**',
      'Leela Stationers sells notebooks and pens to schools and small shops on credit. At the end of March the list of customers who owe money is long.',
      '',
      'One shop has closed and its owner has nothing left. That money is gone: it is a **bad debt**. Three others are late and give excuses. They may pay or may not: these are **doubtful debts**. The rest pay on time: **good debts**.',
      '',
      'The first is written off now. For the second, the shop keeps the customers in its books but sets aside part of its profit in case they fail. That amount is the **provision for doubtful debts**.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why charge a loss that has not happened?**',
      'The credit sale has already raised this year’s profit. If some of that money may never come, the profit is overstated. Prudence asks for the likely loss to be counted now, in the same year as the sale.',
      'The customer’s account is not touched, because the customer still owes the money. The provision sits in its own account with a credit balance.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The entries',
      head: ['Event', 'Debit', 'Credit'],
      rows: [
        ['A debt is written off', 'Bad Debts A/c', 'Customer’s A/c'],
        ['Bad debts are charged to profit', 'Profit and Loss A/c', 'Bad Debts A/c'],
        ['Or bad debts are met from the provision', 'Provision for Doubtful Debts A/c', 'Bad Debts A/c'],
        ['A provision is made or raised', 'Profit and Loss A/c', 'Provision for Doubtful Debts A/c'],
        ['A provision is lowered', 'Provision for Doubtful Debts A/c', 'Profit and Loss A/c'],
        ['A debt written off earlier is recovered', 'Bank A/c', 'Bad Debts Recovered A/c'],
        ['A provision for discount on debtors is made', 'Profit and Loss A/c', 'Provision for Discount on Debtors A/c'],
        ['A provision for discount on creditors is made', 'Provision for Discount on Creditors A/c', 'Profit and Loss A/c'],
      ],
    },
  },
  {
    type: 'check',
    question: rupees('lesson', 1, {
      concept: 'c3', difficulty: 'easy',
      prompt: `Debtors in the trial balance are ${r(54000)}. A further ${r(4000)} is to be written off, and a provision of 10% is to be made on the remaining debtors. What is the provision?`,
      hints: ['Which debts are left to be doubtful?'],
      working: [['Remaining debtors', `${r(54000)} − ${r(4000)} = ${r(50000)}`], ['Provision', `${r(50000)} × 10% = ${r(5000)}`]],
      explanation: `The ${r(4000)} is already lost, so the 10% is taken on ${r(50000)}.`,
      answer: 5000,
      wrong: [
        [5400, 'Took 10% of debtors before the write-off.', 'A debt written off cannot also be doubtful.'],
        [9000, 'Added the bad debt to the provision.', 'They are separate: one is certain and the other is likely.'],
        [5800, 'Added the bad debt to the debtors.', 'Writing off a debt makes debtors smaller.'],
      ],
    }),
  },
  {
    type: 'example',
    title: 'Worked example: Leela Stationers, 31 March 2026',
    md: [
      `The trial balance shows sundry debtors ${r(E.debtors)}, bad debts ${r(E.badInBooks)} and a provision for doubtful debts of ${r(E.opening)} from last year. A further ${r(E.furtherBad)} must be written off. The provision for doubtful debts is to be ${E.ratePct}% and the provision for discount ${E.discountPct}%.`,
      '',
      `**Remaining debtors:** ${r(E.debtors)} − ${r(E.furtherBad)} = ${r(X.remaining)}. The ${r(E.badInBooks)} is not taken off again, because debtors in the trial balance are already net of it.`,
      `**Provision for doubtful debts:** ${r(X.remaining)} × ${E.ratePct}% = ${r(X.provision)}.`,
      `**Provision for discount:** (${r(X.remaining)} − ${r(X.provision)}) × ${E.discountPct}% = ${r(X.discountProvision)}.`,
      `**Net charge for bad and doubtful debts:** ${r(E.badInBooks)} + ${r(E.furtherBad)} + ${r(X.provision)} − ${r(E.opening)} = ${r(X.charge)}.`,
      '',
      'The Balance Sheet shows debtors like this:',
    ].join('\n'),
    table: {
      head: ['Sundry debtors', 'Amount'],
      rows: [
        ['As in the trial balance', r(E.debtors)],
        ['Less: further bad debts', r(E.furtherBad)],
        ['Less: provision for doubtful debts', r(X.provision)],
        ['Less: provision for discount', r(X.discountProvision)],
        ['Net debtors', r(X.net)],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The order that never fails',
    steps: [
      { title: 'Further bad debts', md: 'Take them off debtors. Leave alone the bad debts already in the trial balance.' },
      { title: 'Provision for doubtful debts', md: 'Apply the percentage to what remains.' },
      { title: 'Provision for discount', md: 'Take off the provision for doubtful debts, then apply the discount percentage.' },
      { title: 'Compare with the opening provision', md: 'A rise is charged to profit; a fall is credited to profit.' },
      { title: 'Add a recovery', md: 'Money for a debt written off in an earlier year is a gain. It does not touch present debtors.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**The other direction: discount from suppliers**',
      'A business that pays its own suppliers in time may earn cash discount from them. Some firms count that discount at the year end through a **provision for discount on creditors**.',
      `It works the opposite way to the provision on debtors. It is a **gain**, credited to the Profit and Loss Account, and it is **deducted from sundry creditors**, because less will be paid than is owed. With creditors of ${r(80000)} and a 2% provision, profit gains ${r(1600)} and the Balance Sheet shows creditors at ${r(78400)}. Doubtful debts play no part in it.`,
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do both ways of recording give the same charge?**',
      `Some firms charge bad debts straight to profit and then adjust the provision. Others let the provision meet the bad debts and then refill it. In the example the first way charges ${r(E.badInBooks + E.furtherBad)} and ${r(X.change)}; the second charges one figure of ${r(X.charge)}. The total is the same.`,
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson', 2, {
      concept: 'c6', difficulty: 'easy',
      prompt: 'Suresh pays Leela Stationers a balance that was written off two years ago. Which account is credited?',
      hints: ['Is Suresh still among the debtors?'],
      working: [['Reasoning', 'The account of Suresh was closed when the debt was written off.']],
      explanation: 'The receipt is a gain of this year, so Bad Debts Recovered Account is credited.',
      right: 'Bad Debts Recovered A/c', at: 2,
      wrong: [
        ['Suresh A/c', 'Credited the customer.', 'The account has no balance, so a credit would show money owed to Suresh.'],
        ['Provision for Doubtful Debts A/c', 'Credited the provision.', 'The provision changes with the need at the year end, not with a receipt.'],
        ['Sales A/c', 'Took the receipt for a new sale.', 'The sale was recorded long ago.'],
      ],
    }),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'How does a bad debt differ from a doubtful debt?', 'A bad debt is certain to be lost and is written off. A doubtful debt may be lost and is provided for.', 'A customer whose insolvency case has closed with nothing left is a bad debt; one who is late but trading is doubtful.', 'Writing off a customer who is only late.'),
  card(2, 'c1', 'What is a provision for doubtful debts?', 'A charge against profit for debts that may not be paid. It has a credit balance and is made even in a year of loss.', `A provision of ${r(4000)} charges profit; no cash moves.`, 'Thinking it is money put aside in the bank.'),
  card(3, 'c2', 'Entry for writing off a bad debt', 'Debit Bad Debts Account; credit the customer.', `A customer’s ${r(7000)} is lost: debtors fall by ${r(7000)} and the year bears the loss.`, 'Debiting the customer.'),
  card(4, 'c2', 'A customer pays 40 paise in the rupee as a final payment. What is the bad debt?', 'The 60 paise in the rupee that is not received.', `On a balance of ${r(20000)}: received ${r(8000)}, bad debt ${r(12000)}.`, 'Writing off the 40 paise.'),
  card(5, 'c2', 'Bad debts in the trial balance or given as an adjustment: what is the difference?', 'In the trial balance: already taken out of debtors. As an adjustment: take them off debtors now.', `Debtors ${r(80000)}, bad debts ${r(2000)} in the trial balance: debtors stay ${r(80000)}.`, 'Deducting bad debts of the trial balance from debtors a second time.'),
  card(6, 'c3', 'On what amount is the provision for doubtful debts worked?', 'On debtors after all bad debts, including further bad debts.', `Debtors ${r(63000)}, further bad debts ${r(3000)}, rate 5%: ${r(60000)} × 5% = ${r(3000)}.`, 'Applying the rate before the further bad debts are taken off.'),
  card(7, 'c4', 'A provision exists already. What is charged to profit?', 'Only the increase: provision needed less opening provision.', `Needed ${r(6000)}, opening ${r(4500)}: charge ${r(1500)}.`, 'Charging the whole new provision.'),
  card(8, 'c4', 'The opening provision is more than is needed. What happens?', 'The excess is debited to the provision and credited to profit.', `Opening ${r(5000)}, needed ${r(3500)}: profit is credited with ${r(1500)}.`, 'Charging the difference to profit.'),
  card(9, 'c4', 'Net charge for bad and doubtful debts', 'Bad debts + further bad debts + closing provision − opening provision.', `${r(2000)} + ${r(3000)} + ${r(6000)} − ${r(4000)} = ${r(7000)}.`, 'Leaving out the opening provision.'),
  card(10, 'c5', 'On what amount is the provision for discount on debtors worked?', 'On debtors after bad debts and after the provision for doubtful debts.', `Debtors ${r(50000)}, doubtful 10%, discount 2%: ${r(45000)} × 2% = ${r(900)}.`, 'Using the same amount for both percentages.'),
  card(11, 'c5', 'Why does the doubtful provision come off before discount is worked?', 'Only a customer who pays, and pays in time, can earn a cash discount.', 'A shop that may close will not be paying early.', 'Expecting a discount on every debt.'),
  card(12, 'c6', 'Entry for a bad debt recovered', 'Debit Bank or Cash Account; credit Bad Debts Recovered Account.', `${r(5000)} is received from a customer written off last year: a gain of ${r(5000)}.`, 'Crediting the customer, whose account is closed.'),
  card(13, 'c6', 'Does a bad debt recovered change sundry debtors?', 'No. The customer left the debtors when the debt was written off.', `Debtors ${r(90000)}; recovery ${r(5000)}: debtors remain ${r(90000)}.`, 'Taking the recovery off debtors before working the provision.'),
  card(14, 'c7', 'Where do further bad debts appear in the final accounts?', 'In two places: debited to the Profit and Loss Account and deducted from sundry debtors.', `Further bad debts ${r(2000)}: profit and debtors each fall by ${r(2000)}.`, 'Showing them in the Profit and Loss Account alone.'),
  card(15, 'c7', 'How are the closing provisions shown in the Balance Sheet?', 'Deducted from sundry debtors: the one for doubtful debts first, then the one for discount.', `${r(50000)} − ${r(5000)} − ${r(900)} = ${r(44100)}.`, 'Deducting the opening provision, or both the opening and the closing.'),
  card(16, 'c5', 'Provision for discount on creditors: which way does it work?', 'It is a gain: debit Provision for Discount on Creditors, credit Profit and Loss. In the Balance Sheet it is deducted from sundry creditors.', `Creditors ${r(80000)}, provision 2%: profit gains ${r(1600)}; creditors are shown at ${r(78400)}.`, 'Charging it to profit like the provision for discount on debtors, which is a loss.'),
];

const BEFORE = 'Sundry debtors are shown before the further bad debts are written off.';
const ALREADY = 'Bad debts in the trial balance have already been taken out of sundry debtors.';

const handwritten: Question[] = [
  mcq('hw', 1, {
    concept: 'c1', difficulty: 'medium',
    prompt: 'The owner of Chinar Lamps says, “We made a loss this year, so we need no provision for doubtful debts.” What is the right reply?',
    hints: ['Is a provision a way of sharing out profit?'],
    working: [['Nature of a provision', 'It is a charge for a likely loss, not an appropriation of profit.']],
    explanation: 'A provision covers a likely loss on debts that exist now. It is needed whatever the result of the year.',
    right: 'A provision is a charge, so it is needed even in a year of loss', at: 1,
    wrong: [
      ['Right: a provision can be made only out of profit', 'Mixed up a provision with a reserve.', 'A reserve is set aside from profit; a provision is a charge before profit is found.'],
      ['A provision is needed only if the bank asks for it', 'Thought an outsider decides it.', 'The doubt about the debts decides it, not a request.'],
      ['The provision can wait until a customer fails to pay', 'Waited for the loss to be certain.', 'Prudence asks for a likely loss to be counted now.'],
    ],
  }),
  rupees('hw', 2, {
    concept: 'c4', difficulty: 'medium',
    prompt: { text: 'Find the net amount charged to the Profit and Loss Account of Chinar Lamps for bad debts and the provision for doubtful debts.', tables: [{ head: ['Particulars', 'Amount'], rows: [['Sundry debtors', r(92000)], ['Bad debts', r(3500)], ['Provision for doubtful debts (opening)', r(6000)], ['Further bad debts to be written off', r(2000)], ['Provision for doubtful debts to be kept', '5% of debtors']] }] },
    conventions: [BEFORE, ALREADY, 'The provision is a percentage of the debtors that remain after bad debts.'],
    hints: ['The provision needed is less than the opening one here.'],
    working: [['Provision needed', `(${r(92000)} − ${r(2000)}) × 5% = ${r(4500)}`], ['Net charge', `${r(3500)} + ${r(2000)} + ${r(4500)} − ${r(6000)} = ${r(4000)}`]],
    explanation: `Bad debts of ${r(5500)} less the ${r(1500)} released from the provision leave a charge of ${r(4000)}.`,
    answer: 4000,
    wrong: [
      [7000, 'Added the fall in the provision to the bad debts.', 'The opening provision is more than is needed, so the difference reduces the charge.'],
      [10000, 'Left out the opening provision.', 'It was charged in earlier years and meets part of this year’s need.'],
      [4100, 'Took 5% of debtors before the further bad debts.', 'The rate applies to the remaining debtors.'],
      [500, 'Left out the bad debts in the trial balance.', 'They too are a loss of this year.'],
    ],
  }),
  mcq('hw', 3, {
    concept: 'c6', difficulty: 'medium',
    prompt: `The cashier of Chinar Lamps received ${r(4000)} from a customer written off last year, and credited the customer’s account. What is the effect if this is not corrected?`,
    hints: ['What should have been credited?', 'What does a credit do to an account with no balance?'],
    working: [['Right entry', 'Bank A/c is debited and Bad Debts Recovered A/c is credited.'], ['Effect', 'The gain is missing from profit, and a false credit balance cuts total debtors.']],
    explanation: `Profit leaves out a gain of ${r(4000)}, and sundry debtors are ${r(4000)} too low because of the credit in a closed account.`,
    right: 'Profit and sundry debtors are both too low', at: 3,
    wrong: [
      ['Profit is right and sundry debtors are too low', 'Forgot that a recovery is a gain.', 'The gain should have been credited to Bad Debts Recovered Account and taken to profit.'],
      ['Profit is too low and sundry debtors are right', 'Forgot the credit in the customer’s account.', 'That credit has no debt to cancel, so it cuts the total of debtors.'],
      ['Profit and sundry debtors are both too high', 'Reversed both effects.', 'A gain is left out and a false credit is put in, so both are too low.'],
    ],
  }),
  mcq('hw', 4, {
    concept: 'c5', difficulty: 'complex',
    prompt: `Debtors after all bad debts are ${r(200000)}. The provision for doubtful debts is 10% and the provision for discount is 5%. At what figure do debtors appear in the Balance Sheet?`,
    conventions: ['The provision for discount is worked on debtors after the provision for doubtful debts.'],
    hints: ['Take the provisions one after the other.'],
    working: [['After doubtful debts', `${r(200000)} − ${r(20000)} = ${r(180000)}`], ['After discount', `${r(180000)} − ${r(9000)} = ${r(171000)}`]],
    explanation: `The discount of 5% is expected on ${r(180000)} and not on ${r(200000)}, so net debtors are ${r(171000)}.`,
    right: r(171000), at: 2,
    wrong: [
      [r(170000), 'Took 15% of the whole amount.', 'The two percentages are on different amounts.'],
      [r(180000), 'Left out the provision for discount.', 'Both provisions are deducted.'],
      [r(190000), 'Deducted the discount and forgot the doubtful debts.', 'The provision for doubtful debts is deducted as well.'],
    ],
  }),
  mcq('hw', 5, {
    concept: 'c7', difficulty: 'complex',
    prompt: `Net debtors of Chinar Lamps were ${r(95000)}: debtors ${r(100000)} less a provision of ${r(5000)} made for the balance of one customer, Bhaskar. In April, Bhaskar’s ${r(5000)} is written off against that provision. What happens to profit and to net debtors in April?`,
    conventions: ['No other provision is needed.'],
    hints: ['When was the loss charged to profit?'],
    working: [['After the entry', `Debtors ${r(95000)}, provision nil: net ${r(95000)}`]],
    explanation: `Debtors and the provision both fall by ${r(5000)}. The loss was charged when the provision was made, so profit is not touched now.`,
    right: 'Neither of them changes', at: 0,
    wrong: [
      [`Profit falls by ${r(5000)}; net debtors do not change`, 'Charged the same loss twice.', 'Profit bore this loss when the provision was made.'],
      [`Both fall by ${r(5000)}`, 'Wrote off the debt and left the provision in place.', 'The provision is used up by the write-off.'],
      [`Net debtors fall by ${r(5000)}; profit does not change`, 'Forgot that the provision goes as well.', `Debtors of ${r(95000)} now have no provision against them.`],
    ],
  }),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:0${n}`);
const ids = (...names: string[]) => names.map((n) => `${T}.${n}`);

const ladder = [
  lessonLevel(T, 1, 'When customers do not pay'),
  cardsLevel(T, 2, 'Key ideas'),
  questionLevel(T, 3, 'recognition', 'Bad, doubtful or recovered', 10, 0.8, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hw(1) }),
  questionLevel(T, 4, 'practice', 'First calculations', 8, 0.7, { templateIds: ids('insolvent-customer', 'first-provision', 'provision-increase', 'net-debtors', 'entry-recovery') }),
  questionLevel(T, 5, 'guided', 'Raising and lowering the provision', 6, 0.7, { conceptIds: ['c3', 'c4'], difficulty: ['easy', 'medium'], handwrittenIds: hw(2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Entries and the provision account', 6, 0.7, { templateIds: ids('which-entry', 'entry-final-payment', 'entry-provision-change', 'format-provision-account', 'effect-on-accounts') }),
  questionLevel(T, 7, 'medium', 'Discount and recoveries', 6, 0.7, { conceptIds: ['c5', 'c6'], difficulty: ['medium'], handwrittenIds: hw(3) }),
  questionLevel(T, 8, 'complex', 'Harder figures', 8, 0.7, { difficulty: ['complex'], handwrittenIds: hw(4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, { difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, { kinds: ['mcq', 'numeric'], difficulty: ['medium', 'complex'] }),
];

const glossary = [
  { term: 'Sundry debtors', definition: 'The total of what customers owe for goods sold on credit.' },
  { term: 'Bad debt', definition: 'A debt that is certain not to be paid.' },
  { term: 'Doubtful debt', definition: 'A debt that may not be paid, though this is not yet certain.' },
  { term: 'Write off', definition: 'To remove a customer’s balance from the books and record it as a loss.' },
  { term: 'Further bad debts', definition: 'Bad debts found after the trial balance is drawn up, given as an adjustment.' },
  { term: 'Provision for doubtful debts', definition: 'An amount charged to profit for debts that may not be paid; deducted from debtors in the Balance Sheet.' },
  { term: 'Provision for discount on debtors', definition: 'An amount charged to profit for cash discount that present debtors may take when they pay.' },
  { term: 'Provision for discount on creditors', definition: 'An amount credited to profit for cash discount that suppliers are expected to allow; deducted from creditors in the Balance Sheet.' },
  { term: 'Opening provision', definition: 'The provision brought forward from last year, seen in the trial balance.' },
  { term: 'Bad debts recovered', definition: 'Money received for a debt written off in an earlier year.' },
  { term: 'Paise in the rupee', definition: 'How much of each rupee of a debt is paid. 40 paise in the rupee means 40% is paid.' },
  { term: 'Net debtors', definition: 'Debtors less the provisions on them: what the business expects to receive.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Bad debts and provision for doubtful debts',
    summary:
      'What to do when customers may not pay: writing off bad debts, making, raising and lowering a provision for doubtful debts, providing for cash discount, recording a debt recovered, and showing all of these in the Profit and Loss Account and the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
