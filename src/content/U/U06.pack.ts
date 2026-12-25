/**
 * U06 Sampling, techniques and analytical procedures: the topic pack, a theory topic with small sums. How a part
 * can stand for the whole, which technique shows what, and how an expected figure tests the books.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U06';

const concepts: Concept[] = [
  { id: 'c1', title: 'Audit sampling and its methods', oneLiner: 'Random, stratified, systematic, by value, in stages, or by judgement.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Sampling and non-sampling risk', oneLiner: 'One comes from testing a part, the other from people and unsuitable tests.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Sampling in figures', oneLiner: 'The interval, the projected misstatement, and the amount that can be tolerated.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Audit techniques', oneLiner: 'Routine and test checking, audit in depth, cut-off, surprise checks, walk-through.', links: ['c1', 'c7'] },
  { id: 'c5', title: 'Analytical procedures', oneLiner: 'Judging a figure by what could be expected from other facts.', links: ['c6', 'c4'] },
  { id: 'c6', title: 'Expected figures against the books', oneLiner: 'Interest, sales and wages worked out from facts, and the gap followed up.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Trial balance and grouping', oneLiner: 'What agreement proves, what it hides, and how balances reach the right heading.', links: ['c4', 'c5'] },
];

/** The worked example: a hostel with 80 rooms. */
export const HOSTEL = { rooms: 80, fee: 6_000, months: 12, empty: 20, emptyMonths: 2, ledger: 4_800_000 };
export const EXPECTED_FEES = HOSTEL.rooms * HOSTEL.fee * HOSTEL.months - HOSTEL.empty * HOSTEL.fee * HOSTEL.emptyMonths;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An assistant tests a false voucher and does not notice that its date was changed. Which risk has come true?',
    hints: ['Would a larger sample have helped?'],
    working: 'The voucher was in the sample. The assistant missed the error. This could also happen in a test of all vouchers, so it is not a matter of the sample.',
    explanation: 'Non-sampling risk, since the error lies in the work and not in the choice of items.',
    choices: [
      ['Sampling risk', 'Blamed the sample.', 'The false voucher had been drawn.', 'key'],
      ['Inherent risk', 'Named a risk that lies in the item.', 'The question is about the auditor’s test.'],
      ['Control risk', 'Named a risk that lies with the client.', 'The question is about the auditor’s test.'],
      'Non-sampling risk',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A bus company drove 20% more kilometres this year. The price of diesel and the buses are the same. Diesel cost in the ledger is the same as last year. What should the auditor think?',
    hints: ['What should the diesel cost have done?'],
    working: 'More kilometres need more diesel. At the same price the cost should have gone up by about 20%. That it did not change is the warning sign.',
    explanation: 'Diesel cost should be about 20% higher, so bills may be missing.',
    choices: [
      ['The figure is safe, since it has not changed since last year', 'Took no change for no problem.', 'A change was to be expected here.', 'key'],
      ['Diesel cost should be about 20% lower, so bills were entered twice', 'Turned the relation round.', 'More kilometres need more diesel.'],
      'Diesel cost should be about 20% higher, so bills may be missing',
      ['Kilometres are not in the accounts, so they do not matter', 'Left out facts that are not in money.', 'They often give the best yardstick.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A spoonful of soup**',
      'To know whether a pot of soup is salted, a cook tastes one spoonful. This works if the soup has been stirred. An auditor does the same: **audit sampling** means testing less than all the items, in such a way that each has a chance of being chosen, in order to judge them all (SA 530).',
      '',
      '**Two kinds of mistake are possible.**',
      '- **Sampling risk**: the spoon came from a part that was not like the rest. If the sample looks **better** than the whole, the auditor may miss a misstatement, and the **opinion** is in danger. If it looks **worse**, there is needless **extra work**. A larger sample lowers this risk.',
      '- **Non-sampling risk**: the cook has a cold. The assistant overlooks an error or uses the wrong test. A larger sample does not help. Training, care and review do.',
      '',
      '**How large?** Larger when the risk is high, when controls are weak and when little error can be tolerated. Smaller when controls are good. Few, large or unusual items are not sampled at all: they are tested one by one.',
      '',
      '**And the result?** The error in the sample is **projected** to the whole. If a sample worth one tenth of the total is wrong by ₹ 30,000, the whole may be wrong by ₹ 3,00,000. This figure is compared with what can be tolerated.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Methods of choosing the items',
      head: ['Method', 'How it works', 'Good for'],
      rows: [
        ['Simple random', 'Chance alone picks each item', 'Many items that are much alike'],
        ['Stratified', 'Groups of like items first, then a sample from each', 'Large and small items in one list'],
        ['Systematic (interval)', 'A random start, then every 50th item, for example', 'Numbered lists without a pattern'],
        ['Monetary unit', 'Each rupee has the same chance, so large items come up more often', 'Balances that may be overstated'],
        ['Multi-stage', 'First places, then items in these places', 'Stock in many shops'],
        ['Judgement', 'Experience decides, not chance', 'Odd or risky items; the risk cannot be measured'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Audit techniques',
      head: ['Technique', 'What is done', 'Remember'],
      rows: [
        ['Routine checking', 'Totals, postings and balances are gone over', 'Right sums do not prove true entries'],
        ['Test checking', 'A few of many like items are examined', 'Not for few, unusual or legal items'],
        ['Audit in depth', 'A few transactions are followed through all stages and papers', 'Shows controls and entries together'],
        ['Cut-off examination', 'Entries just before and after the year end are put in the right year', 'Goods in transit and on approval'],
        ['Surprise check', 'Cash or stock is counted without notice', 'Shows an ordinary day'],
        ['Walk-through', 'One or a few transactions are followed to understand the system', 'Done before relying on controls'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the fees of a hostel',
    md: [
      'Shanti Hostel has 80 rooms at ₹ 6,000 a month. In May and June, 20 rooms stood empty. The ledger shows fees of ₹ 48,00,000 for the year. Is this figure to be believed?',
      '',
      '**Step 1: expect.** All rooms for a year: 80 × ₹ 6,000 × 12 = ₹ 57,60,000. Less empty rooms: 20 × ₹ 6,000 × 2 = ₹ 2,40,000. Expected fees = **₹ 55,20,000**.',
      '',
      '**Step 2: compare.** ₹ 55,20,000 − ₹ 48,00,000 = **₹ 7,20,000** too little in the ledger.',
      '',
      '**Step 3: decide.** The auditor had fixed ₹ 1,00,000 as the gap that needs no questions. This gap is far larger.',
      '',
      '**Step 4: ask, and test the answer.** The manager says, “Ten rooms were under repair.” Ten rooms for a year would be ₹ 7,20,000. That fits. But the auditor now wants to see the repair bills and the room register. An answer is not yet evidence.',
      '',
      'No receipt was needed to find this gap. A test of receipts could not have found it, because fees that were never written down have no receipt.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Analytical procedures** (SA 520)',
      'They judge a figure by **relationships that may be expected**: between this year and earlier years (**trend**), between two items of the accounts (**ratio**), between a figure and facts that are not in money (**reasonableness**), and against the budget or other firms.',
      '',
      '**When?** In **planning**, to see where the risks are. During the **testing**, as evidence on an amount. At the **end**, to see whether the accounts make sense as a whole.',
      '',
      'Three warnings:',
      '- A figure that fits is not proved. Two errors may hide each other.',
      '- **No change** can be a warning sign as well, if something should have changed.',
      '- The yardstick must come from reliable data, and not from the person who is being tested.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Trial balance and grouping**',
      'A trial balance that agrees shows that debits and credits are **equal**. It does not show that they are **right**. An entry left out, an entry in the wrong account and two errors that cancel each other all stay hidden. But reading the list is worth the time: a credit balance on an expense account, a new account or a sudden jump tells the auditor where to look.',
      '',
      'Then the balances are put under the headings of the accounts. This is done in **grouping schedules**. The ledger may be right and the heading wrong. A loan due after five years under current liabilities, for example, makes the company look weaker than it is. So the auditor checks that the grouping follows the law (for companies, Schedule III to the Companies Act) and that nobody changed it without approval.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply test everything?**',
      'It sounds safest. But a full test of two lakh vouchers is long and dull, and tired eyes miss more. The time is taken away from questions that matter: is this estimate fair, does this customer exist? And a full test of the vouchers would still not find a sale that was never written down.',
      '',
      'A well-chosen sample and one good comparison can show more than a thousand ticks. The art is to ask first: **what could be wrong here, and which test would show it?**',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Audit sampling', 'Testing less than all the items, each with a chance of being chosen, in order to judge the whole.', '90 of 7,000 invoices.', 'Calling any small test a sample from which all can be judged.'),
  card('c1', 'Random or systematic?', 'Random: chance picks every item. Systematic: a random start, then a fixed interval.', 'No. 17, then 67, 117 and so on.', 'Using an interval that fits a pattern, such as every seventh day.'),
  card('c1', 'Stratified or multi-stage?', 'Stratified: all groups are sampled. Multi-stage: some places are drawn, then items within them.', 'Large, medium and small debts; six of 80 shops.', 'Mixing up groups of like items with places.'),
  card('c1', 'What makes a sample larger?', 'High risk, weak controls, and a small error that can be tolerated.', 'Controls failed in August: more invoices are tested.', 'Letting the fee decide.'),
  card('c1', 'Steps of audit sampling', 'Design the sample for its aim, fix the size, draw the items, test them, project the errors and conclude.', 'Aim: are the debts real? 60 of 900, drawn by chance.', 'Drawing first and asking for the aim later.'),
  card('c1', 'What is gained by sampling?', 'Less time and cost, more time for difficult questions, and a risk that can be measured if chance picks the items.', 'Three days saved on vouchers go into the estimates.', 'Thinking that a sample gives certainty.'),
  card('c2', 'Sampling risk', 'The risk that the sample leads to another conclusion than a test of all items.', 'None of the false debts was drawn.', 'Thinking that it can be nil while only a part is tested.'),
  card('c2', 'Non-sampling risk', 'The risk of a wrong conclusion for reasons that do not depend on the sample: human error, an unsuitable test.', 'A changed date is overlooked.', 'Trying to lower it by a larger sample.'),
  card('c2', 'Better or worse than the truth?', 'Sample too good: the opinion is in danger. Sample too bad: extra work.', 'Controls taken for better than they are lead to too few tests.', 'Taking both for equally dangerous.'),
  card('c3', 'Interval', 'Number of items ÷ size of the sample.', '1,600 ÷ 40 = 40: after no. 14 comes no. 54.', 'Using the size of the sample as the interval.'),
  card('c3', 'Projected misstatement', 'Misstatement in the sample × value of the whole ÷ value of the sample.', '₹ 30,000 × 10 = ₹ 3,00,000.', 'Taking the error of the sample for that of the whole.'),
  card('c4', 'Routine or test checking?', 'Routine: totals and postings are gone over. Test: a few of many like items are examined.', 'Adding up the cash book; 80 of 4,000 bills.', 'Taking right sums for true entries.'),
  card('c4', 'Audit in depth', 'A few transactions are followed from beginning to end with all their papers.', 'Request, order, receipt, invoice, entry, payment.', 'Looking at one paper of many transactions.'),
  card('c4', 'Cut-off examination', 'Transactions around the year end are placed in the right year.', 'Goods left on 3 April but were entered in March.', 'Forgetting goods on approval and in transit.'),
  card('c4', 'Walk-through', 'One or a few transactions are followed to understand how the system works.', 'One purchase from request to payment.', 'Taking it for proof of the amounts.'),
  card('c5', 'Analytical procedures', 'Judging figures by relationships that can be expected, and following up what does not fit.', 'Freight against goods sent.', 'Stopping at the explanation of the management.'),
  card('c5', 'When are they used?', 'In planning, as a substantive test, and in the overall review at the end.', 'Planning: where did the ratio jump?', 'Using them only at the end.'),
  card('c6', 'Expected interest', 'Loan × rate × months ÷ 12, for each loan.', '₹ 15,00,000 at 10% for 3 months = ₹ 37,500.', 'Charging a full year on a loan taken in January.'),
  card('c6', 'Expected sales from the cost', 'Cost ÷ (1 − gross profit ratio).', '₹ 67,90,000 ÷ 70% = ₹ 97,00,000.', 'Adding the ratio to the cost.'),
  card('c7', 'What does an agreed trial balance prove?', 'That debits and credits are equal in total, and no more.', 'A sale left out does not show.', 'Taking it for proof that the books are right.'),
  card('c7', 'Grouping schedule', 'It brings ledger balances under the headings of the published accounts.', 'Trade receivables of 400 customers in one line.', 'Overlooking a right balance under a wrong heading.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Which technique shows best whether the cash box is in order on an ordinary working day?',
    hints: ['What do people do when they know that the auditor is coming?'],
    working: 'If the date is known, a gap can be filled for one day. A count without notice shows the usual state.',
    explanation: 'A surprise check, because nobody can prepare for it.',
    choices: [
      'A surprise check',
      ['Routine checking', 'Chose a test of sums.', 'The sums in the cash book can be right while money is missing.', 'key'],
      ['A cut-off examination', 'Chose a test for the year end.', 'It separates two years.'],
      ['A grouping schedule', 'Chose a paper that is no test of cash.', 'It sorts balances under headings.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A company has 60 depots all over India with 3,000 stock items in each. The auditor can visit eight depots. Which method fits?',
    hints: ['How many draws are needed: one or two?'],
    working: 'First the eight depots are drawn, then items within each of them. These are two stages. A single draw from all 1,80,000 items would lead to all 60 depots.',
    explanation: 'Multi-stage sampling: first depots, then items in the depots.',
    choices: [
      ['Simple random sampling from all 1,80,000 items', 'Forgot the travel.', 'The items drawn would lie in all 60 depots.', 'key'],
      'Multi-stage sampling: first depots, then items in them',
      ['Every 100th item, from the first depot to the last one', 'Forgot the travel.', 'This, too, leads to each of the depots.'],
      ['Judgement alone: the eight depots nearest to the office', 'Chose by convenience.', 'Far depots would have no chance, so nothing could be said about them.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Debts of ₹ 90 lakh are tested by a sample worth ₹ 15 lakh, which is overstated by ₹ 24,000. The whole may be wrong by ₹ 1,00,000 at most. Which conclusion is right?',
    conventions: ['The misstatement in the sample is projected in the ratio of value.'],
    hints: ['How many samples of this value fit into the whole?'],
    working: '₹ 90 lakh ÷ ₹ 15 lakh = 6. Projected misstatement = 6 × ₹ 24,000 = ₹ 1,44,000. This is above ₹ 1,00,000.',
    explanation: 'The projected ₹ 1,44,000 is more than can be tolerated, so more work or a correction is needed.',
    choices: [
      ['Accept the debts, since ₹ 24,000 is far below ₹ 1,00,000', 'Looked at the sample alone.', 'The accounts not tested may be wrong too.', 'key'],
      ['Accept the debts, since the projection gives ₹ 96,000', 'Used 4 in place of 6.', '₹ 90 lakh is six times ₹ 15 lakh.'],
      'Do more work, since the projection gives ₹ 1,44,000',
      ['Do more work, since any error in a sample is too much', 'Allowed no error at all.', 'The projection is compared with the amount that can be tolerated.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A cinema has 400 seats at ₹ 150. In 30 days it ran 3 shows a day, on average half full. The books show ticket sales of ₹ 19 lakh for these days. What is the most useful conclusion?',
    hints: ['Seats × price × shows × days × part filled.'],
    working: '400 × ₹ 150 × 3 × 30 × ½ = ₹ 27,00,000. The books show ₹ 19,00,000, which is ₹ 8,00,000 less.',
    explanation: 'About ₹ 8 lakh seem to be missing, so ticket numbers and the source of “half full” are tested.',
    choices: [
      ['The books agree with the expected figure, so nothing need be done', 'Did not work out the figure.', 'It is ₹ 27 lakh and not ₹ 19 lakh.', 'key'],
      ['About ₹ 35 lakh seem to be missing, so all seats were sold', 'Took full halls.', 'On average the halls were half full.'],
      ['A fraud of ₹ 8 lakh is proved, so the cashier must be dismissed', 'Took a gap for a proof.', 'The gap calls for an explanation and for tests.'],
      'About ₹ 8 lakh seem to be missing, so ticket numbers are tested next',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The trial balance of a company agrees. Which error could still be in the books?',
    hints: ['Which error touches both sides alike?'],
    working: 'If a purchase was never entered, both its debit and its credit are missing. The two totals stay equal.',
    explanation: 'A purchase that was left out altogether.',
    choices: [
      ['A receipt that was posted only to the debit side', 'Chose an error on one side.', 'Then the totals would differ.', 'key'],
      ['A total of the sales book that was added up wrongly', 'Chose an error on one side.', 'The customers’ accounts would not fit it.'],
      'A purchase that was left out of the books altogether',
      ['A payment posted as ₹ 540 on one side and ₹ 450 on the other', 'Chose two unequal amounts.', 'Then the totals would differ.'],
    ],
  },
];

const glossary = [
  { term: 'Audit sampling', definition: 'Testing less than all the items of a whole so that conclusions can be drawn about all of them.' },
  { term: 'Population', definition: 'All the items from which a sample is drawn and about which something is to be said.' },
  { term: 'Sampling risk', definition: 'The risk that the conclusion from a sample differs from that of a test of all items.' },
  { term: 'Non-sampling risk', definition: 'The risk of a wrong conclusion for reasons that do not depend on the sample.' },
  { term: 'Tolerable misstatement', definition: 'The largest misstatement in a balance that the auditor is ready to accept.' },
  { term: 'Projected misstatement', definition: 'The misstatement of the whole as estimated from the sample.' },
  { term: 'Audit in depth', definition: 'Following a few transactions through every stage and paper.' },
  { term: 'Walk-through', definition: 'Following one or a few transactions through the system in order to understand it.' },
  { term: 'Analytical procedures', definition: 'Judging financial information by plausible relationships among financial and other data.' },
  { term: 'Test of reasonableness', definition: 'Working out an expected amount from known facts and comparing it with the books.' },
  { term: 'Trial balance', definition: 'A list of all ledger balances, debits and credits, at one date.' },
  { term: 'Grouping schedule', definition: 'A schedule that brings ledger balances under the headings of the financial statements.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Sampling, techniques and analytical procedures',
    summary: 'Methods of audit sampling and the risks that go with it, projecting an error to the whole, the common audit techniques, analytical procedures with expected figures set against the books, and the trial balance with its groupings.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: a spoonful of soup',
    cards: 'Cards: samples, techniques, expected figures',
    know: ['Methods and techniques', ['which-method', 'which-technique', 'tf-risk-of-sampling'], [1]],
    practise: ['Risks, comparisons, balances', ['which-sampling-risk', 'true-of-analytical-procedures', 'true-of-trial-balance-and-groups']],
    guided: ['Sampling and techniques at work', ['sampling-in-practice', 'right-technique', 'item-by-interval'], [2]],
    medium: ['Small sums: expected figures', ['expected-interest', 'expected-sales-from-margin', 'projected-misstatement']],
    more: ['Which comparison, which error?', ['which-comparison', 'what-the-trial-balance-shows', 'right-technique'], [5]],
    complexWritten: [3, 4],
  }),
  glossary,
});
