/**
 * A56 Insurance claim for loss of profit: the topic pack. What the policy covers, the rate of gross profit, standard turnover
 * and its trend, the indemnity period, extra running cost and its three tests, savings, and the average clause.
 */
import { claimWithAverage, costOfWorkingAllowed } from '@/engine/accounting/insuranceClaim';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A56';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a loss of profit policy covers', oneLiner: 'Net profit and standing charges that sales no longer earn, and extra cost of keeping sales going.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'The rate of gross profit', oneLiner: '(Net profit + insured standing charges) ÷ turnover, from the last completed year.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Standard turnover and short sales', oneLiner: 'Sales of the same months last year, moved by the trend, less sales after the fire.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The indemnity period', oneLiner: 'From the fire until sales recover, but no longer than the policy allows.', links: ['c3'] },
  { id: 'c5', title: 'Increased cost of working', oneLiner: 'Allowed up to the least of three figures: spent, profit saved, insured share.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Savings and the claim before average', oneLiner: 'Profit lost + extra cost allowed − savings in insured charges.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Annual turnover and average', oneLiner: 'The policy is compared with gross profit on the adjusted sales of twelve months.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Meera Stores: a fire on 1 August 2026, with sales low until 30 November 2026. */
export const YEAR = { turnover: 23_00_000, net: 2_15_000, insured: 3_60_000, uninsured: 50_000 } as const;
export const SALES = { before25: 5_00_000, before26: 6_00_000, last: 8_00_000, actual: 5_20_000 } as const;
export const EXTRA = { spent: 50_000, saved: 1_92_000, saving: 6000, policy: 6_00_000 } as const;
export const covered = YEAR.net + YEAR.insured;
export const rate = (covered / YEAR.turnover) * 100;
export const trend = ((SALES.before26 - SALES.before25) / SALES.before25) * 100;
export const standard = (SALES.last * (100 + trend)) / 100;
export const short = standard - SALES.actual;
export const lost = (short * rate) / 100;
export const { tests, allowed } = costOfWorkingAllowed({ spent: EXTRA.spent, saved: EXTRA.saved, rate, netProfit: YEAR.net, insuredCharges: YEAR.insured, uninsuredCharges: YEAR.uninsured });
export const grossClaim = lost + allowed - EXTRA.saving;
export const annual = YEAR.turnover - SALES.before25 + SALES.before26;
export const needed = (annual * (100 + trend) * rate) / 10_000;
export const claim = claimWithAverage(grossClaim, needed, EXTRA.policy);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Suppose the policy of Meera Stores had an indemnity period of three months. Sales are low from August to November. For which months could short sales be claimed?',
    hints: ['The period starts on the day of the fire, 1 August.'],
    working: 'Three months from 1 August end on 31 October.',
    explanation: 'The insurer pays for August to October. The loss of November would stay with the owner.',
    choices: [
      ['August to November', 'Counted all the months with low sales.', 'The policy sets a limit of three months.', 'key'],
      'August to October',
      ['September to November', 'Started one month after the fire.', 'The period starts with the fire.'],
      ['May to July', 'Took the months before the fire.', 'Nothing was lost before the fire.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose the hired hall had saved sales of only ₹ 1,60,000 for Meera Stores, all else as in the example. How much of the ₹ 50,000 spent would be allowed?',
    hints: ['Work the second test again, and take the least of the three.'],
    working: 'Test 1: ₹ 50,000. Test 2: ₹ 1,60,000 × 25% = ₹ 40,000. Test 3: ₹ 46,000. Least: ₹ 40,000.',
    explanation: 'The second test now gives the least figure, ₹ 40,000.',
    choices: [
      ['₹ 46,000', 'Kept the answer of the example.', 'With fewer sales saved, the second test falls below the third.', 'key'],
      ['₹ 50,000', 'Allowed all that was spent.', 'The sum spent is only the first of three limits.'],
      '₹ 40,000',
      ['₹ 36,800', 'Took the insured share of the profit saved.', 'Each test stands alone: 92% belongs to the sum spent.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The goods are paid for, but the shop is shut**',
      'A fire policy pays for goods and buildings. It does not pay for what comes next. While Meera Stores is being repaired it sells less, but the rent, the salaries and the interest go on. A **loss of profit policy**, also called a consequential loss policy, covers this second loss. It pays for:',
      '- the **net profit** that lost sales would have earned,',
      '- the **standing charges** that lost sales would have paid for, as far as they are insured,',
      '- the **increased cost of working**, which is extra money spent to keep sales going.',
      '',
      '**Standing charges** go on although sales fall: rent, permanent salaries, interest. Costs that move with sales, such as packing or commission, fall by themselves and are not covered.',
      '',
      'In this policy **gross profit** has a meaning of its own: net profit + insured standing charges. It is not the gross profit of the Trading Account.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example, first part: the profit lost on short sales',
    md: [
      `A fire on 1 August 2026 damages Meera Stores, and sales stay low until 30 November 2026. The policy has an indemnity period of six months. In the year ended 31 March 2026 turnover was ${r(YEAR.turnover)}, net profit ${r(YEAR.net)}, insured standing charges ${r(YEAR.insured)} and other standing charges ${r(YEAR.uninsured)}.`,
      '',
      `**Rate.** (${n(YEAR.net)} + ${n(YEAR.insured)}) ÷ ${n(YEAR.turnover)} = ${rate}%.`,
      '',
      `**Trend.** Sales from April to July were ${r(SALES.before25)} in 2025 and ${r(SALES.before26)} in 2026, which is ${trend}% more. Without the fire, the later months would have grown as well.`,
      '',
      `**Standard turnover.** Sales from August to November 2025 were ${r(SALES.last)}. Raised by ${trend}%, that is ${r(standard)}.`,
      '',
      `The **short sales** are ${r(short)}, and the profit lost on them is ${r(short)} × ${rate}% = **${r(lost)}**.`,
    ].join('\n'),
    table: {
      caption: 'Profit lost on short sales, August to November 2026',
      head: ['Particulars', '₹'],
      rows: [
        ['Sales, August to November 2025', n(SALES.last)],
        [`Add: Upward trend of ${trend}%`, n(standard - SALES.last)],
        ['Standard turnover, adjusted', n(standard)],
        ['Less: Sales, August to November 2026', `(${n(SALES.actual)})`],
        ['Short sales', n(short)],
        [`**Gross profit lost, at ${rate}%**`, `**${n(lost)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Extra cost, savings and average',
    steps: [
      { title: 'Three tests for the extra cost', md: `Meera Stores hired a hall for ${r(EXTRA.spent)}. That kept sales of ${r(EXTRA.saved)}, which are part of the ${r(SALES.actual)} sold after the fire. The insurer allows the **least** of:\n- the sum spent: ${r(tests[0])},\n- the gross profit on the sales saved: ${n(EXTRA.saved)} × ${rate}% = ${r(tests[1])},\n- the insured share: sum spent × (net profit + insured charges) ÷ (net profit + all standing charges) = ${n(EXTRA.spent)} × ${n(covered)} ÷ ${n(covered + YEAR.uninsured)} = ${r(tests[2])}.\n\nSo ${r(allowed)} is allowed.` },
      { title: 'Savings', md: `Lighting, an insured charge, cost ${r(EXTRA.saving)} less while the shop was half shut. The insurer need not pay for that, so it is deducted. A saving in a charge that is not insured is left alone.` },
      { title: 'The claim before average', md: `${n(lost)} + ${n(allowed)} − ${n(EXTRA.saving)} = ${r(grossClaim)}.` },
      { title: 'How much should have been insured?', md: `Take the sales of the **twelve months just before the fire**, not of the accounting year. They are ${n(YEAR.turnover)} − ${n(SALES.before25)} + ${n(SALES.before26)} = ${r(annual)}. Raise them by the trend of ${trend}% and apply the rate: ${n((annual * (100 + trend)) / 100)} × ${rate}% = ${r(needed)}.` },
      { title: 'Average', md: `The policy is for ${r(EXTRA.policy)} only. The claim is ${n(grossClaim)} × ${n(EXTRA.policy)} ÷ ${n(needed)} = **${r(claim)}**. With a policy of ${r(needed)} or more, all ${r(grossClaim)} would be paid.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two figures of turnover, with two uses',
      head: ['Point', 'Standard turnover', 'Annual turnover'],
      rows: [
        ['Which months', 'The months affected, one year earlier', 'The twelve months just before the fire'],
        ['Used for', 'Short sales, and so the loss', 'The average clause'],
        ['Trend', 'Applied', 'Applied'],
        ['In the example', `${n(SALES.last)}, raised to ${n(standard)}`, `${n(annual)}, raised to ${n((annual * (100 + trend)) / 100)}`],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Points that change the working**',
      '- **A net loss last year.** Sales did not earn all the standing charges. Insured gross profit = insured charges − net loss × insured charges ÷ all standing charges. Say the charges are ₹ 2,00,000, of which ₹ 1,50,000 are insured, and the net loss is ₹ 40,000. Then it is 1,50,000 − 30,000 = ₹ 1,20,000.',
      '- **A rate that has changed.** If the margin has gone up or down since last year, the rate is adjusted too. A rise of 3 percentage points takes 25% to 28%.',
      '- **The indemnity period.** Count from the day of the fire. Stop when sales are normal again or when the period of the policy ends, whichever comes first.',
      '- **Months that are cut in two.** If the fire falls inside a quarter, take only the matching days of last year’s quarter.',
      '- **Something is not stated.** If a question names no uninsured charges, take all of them as insured. If it does not say how much was sold because of the extra cost, the usual assumption is that all the sales after the fire are due to it. Write the assumption down.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is extra spending tested three times?**',
      'The insurer pays for the hall because it makes the loss smaller. That reason sets the limits. No one can claim more than was spent. If the hall cost more than the profit it saved, it would have been cheaper to let the sales go, so the insurer stops at the profit saved. And if some standing charges are not insured, a part of the profit saved belongs to the owner alone. The owner then has to share the cost of saving it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Loss of profit policy', 'Covers the net profit and insured standing charges that lost sales would have earned, and extra running cost within limits.', 'Rent still due while a burnt shop is shut.', 'Claiming the cost of the goods burnt under it.'),
  card('c1', 'Standing charges', 'Costs that go on although sales fall.', 'Rent, permanent salaries, interest on loans.', 'Including commission on sales.'),
  card('c2', 'Gross profit under a loss of profit policy', 'Net profit + insured standing charges.', '₹ 2,15,000 + ₹ 3,60,000 = ₹ 5,75,000.', 'Taking the gross profit of the Trading Account.'),
  card('c2', 'Rate of gross profit for a loss of profit claim', '(Net profit + insured standing charges) ÷ turnover × 100, last completed year.', '₹ 5,75,000 on ₹ 23,00,000 is 25%.', 'Adding charges that are not insured.'),
  card('c2', 'Insured gross profit after a net loss', 'Insured charges − net loss × insured charges ÷ all standing charges.', '1,50,000 − 40,000 × 1,50,000 ÷ 2,00,000 = 1,20,000.', 'Deducting the whole loss when only some charges are insured.'),
  card('c3', 'Standard turnover', 'Sales of the same months of the year before, adjusted for the trend.', '₹ 8,00,000 raised by 20% = ₹ 9,60,000.', 'Taking the months just before the fire.'),
  card('c3', 'Short sales', 'Adjusted standard turnover less sales after the fire.', '9,60,000 − 5,20,000 = 4,40,000.', 'Adjusting the sales after the fire.'),
  card('c3', 'Finding the trend of sales', 'Compare the months before the fire with the same months of the year before, as a percentage.', '₹ 5,00,000 to ₹ 6,00,000: up by 20%.', 'Adding the rise in rupees to a longer period.'),
  card('c4', 'Indemnity period', 'Starts with the fire. Ends when sales are normal again or when the limit in the policy is reached, whichever is earlier.', 'Low sales for 8 months, limit of 6: six months count.', 'Counting every month of low sales.'),
  card('c5', 'Three limits on increased cost of working', 'Sum spent; gross profit on sales saved; sum spent × (net profit + insured charges) ÷ (net profit + all charges). Allow the least.', '₹ 50,000, ₹ 48,000, ₹ 46,000: allow ₹ 46,000.', 'Taking the largest or the average.'),
  card('c5', 'Insured share when all charges are insured', 'The whole sum spent, so the third test makes no difference.', '₹ 30,000 spent: the third test gives ₹ 30,000.', 'Skipping the second test as well.'),
  card('c6', 'Savings in a loss of profit claim', 'Deduct savings in insured charges only.', 'Lighting lower by ₹ 6,000: deduct ₹ 6,000.', 'Deducting a saving in a charge that is not insured.'),
  card('c6', 'Claim for loss of profit before average', 'Gross profit on short sales + extra cost allowed − savings in insured charges.', '1,10,000 + 46,000 − 6,000 = 1,50,000.', 'Applying average before the savings.'),
  card('c7', 'Annual turnover for average', 'Sales of the twelve months just before the fire, adjusted for the trend.', '23,00,000 − 5,00,000 + 6,00,000 = 24,00,000, then + 20%.', 'Using the last accounting year.'),
  card('c7', 'Average in a loss of profit policy', 'Claim × sum insured ÷ gross profit on adjusted annual turnover, if the sum insured is less.', '1,50,000 × 6,00,000 ÷ 7,20,000 = 1,25,000.', 'Comparing the policy with the claim.'),
  card('c7', 'Insurable gross profit', 'Rate of gross profit × adjusted annual turnover.', '25% of ₹ 28,80,000 = ₹ 7,20,000.', 'Applying the rate to the months of the claim.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'After a fire, which of these can a trader claim under a loss of profit policy but not under a fire policy for stock?',
    hints: ['Which loss grows with time while the shop is shut?'],
    working: 'The fire policy pays for things burnt. Rent that sales no longer earn is a loss of income.',
    explanation: 'Rent goes on while sales do not. That loss needs the loss of profit policy.',
    choices: [
      ['The cost of goods burnt in the godown', 'Took a loss of goods as a loss of profit.', 'The stock policy pays for the goods.', 'key'],
      ['The fall in value of goods damaged by water', 'Took damage to goods as a loss of profit.', 'That is part of the loss of stock.'],
      'Insured rent for the months in which the shop was shut',
      ['Packing material that was not used as sales fell', 'Took a cost that falls with sales as a loss.', 'Material not used costs nothing.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Turnover is ₹ 20,00,000. The net loss is ₹ 50,000. Standing charges are ₹ 5,00,000, and four-fifths of them are insured. What is the rate of gross profit for a loss of profit claim?',
    hints: ['Only a share of the net loss belongs to the insured charges.'],
    working: 'Insured charges ₹ 4,00,000. Share of loss: ₹ 50,000 × 4/5 = ₹ 40,000. Gross profit ₹ 3,60,000 ÷ ₹ 20,00,000 = 18%.',
    explanation: 'Insured gross profit is ₹ 4,00,000 − ₹ 40,000 = ₹ 3,60,000, or 18% of turnover.',
    choices: [
      ['17.5%', 'Deducted the whole net loss from the insured charges.', 'A fifth of the loss belongs to the charges that are not insured.', 'key'],
      ['20%', 'Left out the net loss.', 'Sales did not earn all the charges.'],
      '18%',
      ['22.5%', 'Used all the standing charges.', 'One-fifth of them is not insured.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A policy runs from 1 April 2026 to 31 March 2027 with an indemnity period of nine months. A fire takes place on 1 February 2027, and sales stay low until 31 August 2027. For how many months can short sales be claimed?',
    hints: ['The fire has to fall within the policy year. Must the loss do so too?'],
    working: 'Low sales from 1 February to 31 August 2027 are seven months, within the nine months allowed.',
    explanation: 'All seven months count. The fire took place while the policy was in force, and the indemnity period may run past its end.',
    choices: [
      ['Two', 'Stopped at the end of the policy year.', 'The policy year fixes when the fire must take place, not when the loss must end.', 'key'],
      ['Nine', 'Took the longest period allowed.', 'After August there is no loss to claim for.'],
      'Seven',
      ['Five', 'Counted only the months after the policy year.', 'The loss of February and March counts too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Net profit is ₹ 1,20,000, insured charges are ₹ 1,80,000 and other standing charges ₹ 1,00,000. The insured rate of gross profit is 20%. After a fire ₹ 32,000 is spent and saves sales of ₹ 1,10,000. How much of the spending is refused?',
    conventions: ['The three tests are worked on last year’s figures.'],
    hints: ['Find the least of the three limits first.'],
    working: 'Test 1: ₹ 32,000. Test 2: ₹ 1,10,000 × 20% = ₹ 22,000. Test 3: ₹ 32,000 × 3,00,000 ÷ 4,00,000 = ₹ 24,000. Allowed ₹ 22,000, refused ₹ 10,000.',
    explanation: 'The least limit is the profit on the sales saved, ₹ 22,000. So ₹ 10,000 stays with the business.',
    choices: [
      ['₹ 8,000', 'Used the third test only.', 'The second test gives a lower figure.', 'key'],
      '₹ 10,000',
      ['₹ 22,000', 'Gave the sum allowed.', 'The question asks for the part refused.'],
      ['Nothing', 'Stopped at the first test.', 'What was spent is only the first of three limits.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A claim before average is ₹ 90,000, and ₹ 72,000 is paid under the average clause. The policy is for ₹ 4,00,000 and the rate of gross profit is 20%. What is the adjusted annual turnover?',
    hints: ['The claim was cut to 80%. What does that say of the sum that should have been insured?'],
    working: '₹ 4,00,000 ÷ (72,000 ÷ 90,000) = ₹ 5,00,000. ₹ 5,00,000 ÷ 20% = ₹ 25,00,000.',
    explanation: 'The policy covered 80% of a year’s gross profit, which was ₹ 5,00,000. At 20% that needs turnover of ₹ 25,00,000.',
    choices: [
      ['₹ 20,00,000', 'Divided the policy by the rate.', 'The policy was for only 80% of the gross profit of the year.', 'key'],
      ['₹ 16,00,000', 'Multiplied by 80% instead of dividing.', 'The sum that should be insured is larger than the policy.'],
      ['₹ 5,00,000', 'Gave the gross profit of the year.', 'Turnover is that figure divided by 20%.'],
      '₹ 25,00,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the shop is shut, the rent goes on'),
  cardsLevel(T, 2, 'Cards: terms and formulas'),
  questionLevel(T, 3, 'recognition', 'What is covered?', 10, 0.8, { templateIds: ['A56.true-what-is-covered', 'A56.match-term-and-meaning', 'A56.what-kind-of-cost', 'A56.tf-savings-and-average'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'Rate, short sales and loss', 10, 0.7, { templateIds: ['A56.rate-under-the-policy', 'A56.short-sales', 'A56.profit-lost-on-short-sales', 'A56.profit-on-turnover-saved'] }),
  questionLevel(T, 5, 'guided', 'Trend, net loss and period', 8, 0.7, { templateIds: ['A56.standard-turnover-from-the-trend', 'A56.gross-profit-in-a-year-of-loss', 'A56.short-sales-in-the-indemnity-period', 'A56.insured-share-of-the-extra-cost'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Which months count?', 10, 0.7, { templateIds: ['A56.true-indemnity-period', 'A56.short-sales-in-the-indemnity-period', 'A56.profit-lost-in-the-indemnity-period', 'A56.loss-with-agreed-changes', 'A56.gross-profit-in-a-year-of-loss'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'Extra cost, savings and average', 10, 0.7, { templateIds: ['A56.statements-on-extra-cost', 'A56.insured-share-of-the-extra-cost', 'A56.claim-before-average', 'A56.sum-that-should-be-insured', 'A56.claim-after-average'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Loss of profit policy', definition: 'A policy that covers the profit and standing charges not earned because a fire has cut sales. Also called a consequential loss policy.' },
  { term: 'Standing charges', definition: 'Costs that go on although sales fall, such as rent and permanent salaries.' },
  { term: 'Insured gross profit', definition: 'Net profit plus the standing charges named in the policy.' },
  { term: 'Standard turnover', definition: 'Sales of the same months of the year before the fire, adjusted for the trend.' },
  { term: 'Annual turnover', definition: 'Sales of the twelve months just before the fire, adjusted for the trend. Used for the average clause.' },
  { term: 'Trend', definition: 'The percentage by which sales were rising or falling before the fire.' },
  { term: 'Short sales', definition: 'Adjusted standard turnover less the sales made after the fire.' },
  { term: 'Indemnity period', definition: 'The time from the fire for which loss of profit is paid. It ends when sales recover, or at the limit in the policy.' },
  { term: 'Increased cost of working', definition: 'Extra money spent after a fire to keep sales from falling.' },
  { term: 'Saving in standing charges', definition: 'An insured charge that stopped or fell because of the fire. It is deducted from the claim.' },
  { term: 'Average clause', definition: 'A term of a policy that cuts the claim in the ratio of the sum insured to the sum that should have been insured.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M7',
    unitTitle: 'Insurance claim for loss of stock and loss of profit',
    title: 'Insurance claim for loss of profit',
    summary:
      'What a business loses while a fire keeps it from selling: the rate of gross profit from net profit and insured standing charges, standard turnover with its trend, short sales within the indemnity period, the three tests of extra running cost, savings, and the average clause.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
