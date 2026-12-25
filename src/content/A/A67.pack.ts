/**
 * A67 Employee stock options and stock purchase schemes: the topic pack. Terms and rules of a scheme, intrinsic and fair value,
 * the cost spread over the vesting period with lapses, exercise, expiry, vesting in lots, and purchase schemes.
 */
import { exerciseEntry, gradedCharges, spreadOptionCost } from '@/engine/accounting/employeeOptions';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A67';

const concepts: Concept[] = [
  { id: 'c1', title: 'Terms and rules of an option scheme', oneLiner: 'Grant, vesting, exercise. A special resolution, and at least a year before vesting.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Intrinsic value and fair value', oneLiner: 'Market price less exercise price, or the full worth of the option on the grant date.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Spreading the cost', oneLiner: 'Options are pay for the work of the vesting period.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Lapses and new estimates', oneLiner: 'Cost to date on the number now expected to vest, less what was charged before.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Exercise of options', oneLiner: 'Cash and the value of the options together pay for the shares.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Options outstanding and expiry', oneLiner: 'Vested options that expire go to General Reserve, not to profit.', links: ['c5'] },
  { id: 'c7', title: 'Vesting in lots', oneLiner: 'Each vesting date makes a grant of its own.', links: ['c3'] },
  { id: 'c8', title: 'Stock purchase schemes', oneLiner: 'Shares now, at a low price. The gap to fair value is a cost at once.', links: ['c5', 'c2'] },
];

// ---------------------------------------------------------------- the worked examples

/** Tapti Ltd: 200 employees with 100 options each, three years, fair value ₹ 30, exercise price ₹ 60. */
export const TAPTI = { people: 200, each: 100, value: 30, price: 60, stay: [180, 176, 182], used: 170 } as const;
export const years = spreadOptionCost(TAPTI.value, 3, TAPTI.stay.map((x) => x * TAPTI.each));
export const used = exerciseEntry({ options: TAPTI.used * TAPTI.each, price: TAPTI.price, value: TAPTI.value, face: 10 });
export const expired = (TAPTI.stay[2] - TAPTI.used) * TAPTI.each * TAPTI.value;
export const LOTS = [
  { options: 600, years: 1, value: 20 },
  { options: 600, years: 2, value: 24 },
  { options: 600, years: 3, value: 27 },
] as const;
export const lots = gradedCharges(LOTS);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const [y1, y2, y3] = years as [(typeof years)[0], (typeof years)[0], (typeof years)[0]];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose that at the end of the second year Tapti Ltd had expected only 171 employees to stay to the end. What would the cost of the second year have been?',
    hints: ['Work the cost to date first.'],
    working: 'Cost to date: 171 × 100 × ₹ 30 × 2 ÷ 3 = ₹ 3,42,000. Less ₹ 1,80,000 charged in the first year: ₹ 1,62,000.',
    explanation: 'The change for the first year is made good in the second.',
    choices: [
      ['₹ 1,71,000', 'Took a third of the new total cost.', 'The first year was charged on 180 employees, and this has to be put right now.', 'key'],
      '₹ 1,62,000',
      ['₹ 3,42,000', 'Did not take off the first year.', '₹ 1,80,000 has been charged already.'],
      ['₹ 1,80,000', 'Repeated the cost of the first year.', 'The company now expects fewer employees to stay.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'One employee of Tapti Ltd uses 100 options. How much is credited to Securities Premium for these shares of ₹ 10?',
    hints: ['Add up what pays for a share.'],
    working: '100 × (₹ 60 + ₹ 30 − ₹ 10) = ₹ 8,000.',
    explanation: 'Each share is paid for with ₹ 60 in cash and ₹ 30 in work. ₹ 10 of this is share capital.',
    choices: [
      ['₹ 5,000', 'Counted the cash only.', 'The value of the options, ₹ 30 each, becomes premium too.', 'key'],
      ['₹ 9,000', 'Did not take out the face value.', '₹ 10 a share goes to Equity Share Capital.'],
      ['₹ 3,000', 'Counted the options only.', 'The cash above the face value is premium too.'],
      '₹ 8,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What an option is**',
      'An employee stock option is a right to buy a share of the company later, at a price fixed today. If the share price rises, the employee gains the difference. If it falls, the employee need not buy.',
      '',
      '- **Grant date:** the company gives the options.',
      '- **Vesting period:** the employee earns them by staying, or by reaching a target.',
      '- **Vesting date:** from now on they may be used.',
      '- **Exercise:** the employee pays the exercise price and gets shares.',
      '- **Lapse:** an option ends because it was not earned, or not used in time.',
      '',
      '**Rules under the Companies Act**',
      'The members pass a special resolution. At least one year lies between grant and vesting. Independent directors get no options. Promoters, and directors who hold more than 10% of the equity shares, get none either, with an exception for start-ups in their first years. Options cannot be transferred, and they carry no vote and no dividend until shares are issued. Listed companies follow the rules of SEBI as well.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What is the option worth on the grant date?',
      head: ['Basis', 'How it is worked', 'Who uses it'],
      rows: [
        ['Fair value', 'By an option pricing model. It counts the chance of a further rise in the share price.', 'Companies under Ind AS 102. For others the guidance note recommends it.'],
        ['Intrinsic value', 'Market price − exercise price on the grant date', 'Companies outside Ind AS may choose it. They then disclose what fair value would have given.'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The cost and its years**',
      'Options are pay. The employees work for them during the vesting period, so the cost is spread over it. The value of one option is fixed on the grant date. The **number** is looked at again each year:',
      '',
      'Cost to date = options now expected to vest × value × years passed ÷ vesting period',
      'Cost of the year = cost to date − cost charged before',
      '',
      'If the grant is made in the middle of a year, count **months**. For options granted on 1 October that vest after 30 months, the first year bears 6/30 of the cost and each full year 12/30. If many people leave, the cost to date can fall below what was charged. The difference is then taken back: debit Share Options Outstanding, credit Employee Compensation Expense.',
      '',
      'Entry: debit Employee Compensation Expense, credit Share Options Outstanding. The second account is a part of equity, as the company will settle with shares and not with cash. The expense goes to the Statement of Profit and Loss.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three years, then exercise',
    md: [
      'On 1 April 2023 Tapti Ltd grants 100 options to each of its 200 employees. They vest on 31 March 2026. The fair value is ₹ 30 an option, and the exercise price is ₹ 60 for a share of ₹ 10. The company expects 180 employees to stay to the end, then 176, and in fact 182 stay.',
      '',
      `- **2023-24:** 180 × 100 × 30 × 1/3 = ${r(y1.charge)}.`,
      `- **2024-25:** 176 × 100 × 30 × 2/3 = ${n(y2.cumulative)}, less ${n(y1.charge)} = ${r(y2.charge)}.`,
      `- **2025-26:** 182 × 100 × 30 = ${n(y3.cumulative)}, less ${n(y2.cumulative)} = ${r(y3.charge)}.`,
      '',
      `In 2026-27, 170 employees use their options and 12 let them expire. Cash is 17,000 × 60 = ${n(used.bank)}. The options used stand in the books at 17,000 × 30 = ${n(used.outstanding)}, and those that expired at 1,200 × 30 = ${n(expired)}. Together this is the ${n(y3.cumulative)} charged before, so the account is closed.`,
    ].join('\n'),
    table: {
      caption: 'Journal of Tapti Ltd for 2026-27',
      head: ['Particulars', 'Dr. ₹', 'Cr. ₹'],
      rows: [
        ['Bank A/c Dr.', n(used.bank), '—'],
        ['Share Options Outstanding A/c Dr.', n(used.outstanding), '—'],
        ['To Equity Share Capital A/c (17,000 × 10)', '—', n(used.capital)],
        ['To Securities Premium A/c', '—', n(used.premium)],
        ['Share Options Outstanding A/c Dr.', n(expired), '—'],
        ['To General Reserve A/c', '—', n(expired)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Two ways to lose an option**',
      '- **Before vesting:** the employee leaves and has not earned it. The number falls, and so does the cost.',
      '- **After vesting:** the employee earned it but does not use it. The cost stays, and the balance moves to General Reserve.',
      '',
      '**Vesting in lots**',
      `Suppose 1,800 options vest in three equal lots after one, two and three years, with fair values of ₹ 20, ₹ 24 and ₹ 27. Each lot is a grant of its own. First year: 600 × 20 + 600 × 24 ÷ 2 + 600 × 27 ÷ 3 = ${r(lots[0]!)}. Second year: ${r(lots[1]!)}. Third year: ${r(lots[2]!)}. The cost is highest at the start, when all three lots are being earned.`,
      '',
      '**Stock purchase schemes**',
      'Here employees buy shares at once, below their value. The gap between fair value and price is employee cost in that year, as no more service is asked for. If the shares may not be sold for some years, their fair value is a little below the market price.',
      'Entry: debit Bank with the cash and Employee Compensation Expense with the gap. Credit Equity Share Capital with the face value and Securities Premium with the rest.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is there a cost when no cash leaves the company?**',
      'Suppose an engineer would work for ₹ 12,00,000 a year in cash, or for ₹ 11,00,000 and options worth ₹ 1,00,000. The work is the same. If the options were left out, the second contract would show a higher profit for the same work.',
      'Somebody does pay: the present shareholders, who will share the company with a new holder at a low price. So the books show both sides. The expense lowers the surplus, and Share Options Outstanding rises by the same sum. Total equity does not change, but profit now shows what the work cost.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Employee stock option', 'A right to buy a share of the company later at a price fixed today.', '100 options at ₹ 60 a share.', 'Thinking that the employee has to buy.'),
  card('c1', 'Vesting', 'The point at which the employee has earned the option and may use it.', 'After three years of service.', 'Mixing it up with exercise, when the employee pays.'),
  card('c1', 'Least time between grant and vesting', 'One year.', 'Granted on 1 June 2026: vesting in December 2026 is too early.', 'Thinking that the members can agree to less.'),
  card('c1', 'Who may not get options', 'Independent directors. Also promoters and directors with more than 10% of the equity shares, start-ups apart.', 'A manager who is no promoter may get them.', 'Counting independent directors as employees.'),
  card('c2', 'Intrinsic value of an option', 'Market price − exercise price, both on the grant date.', '₹ 150 − ₹ 90 = ₹ 60.', 'Using the market price on the day of exercise.'),
  card('c2', 'Fair value of an option', 'Its full worth on the grant date, by a pricing model. As a rule it is above the intrinsic value.', 'Intrinsic ₹ 60, fair ₹ 72.', 'Measuring it again each year.'),
  card('c2', 'Who may choose intrinsic value', 'Companies outside Ind AS, with a note on what fair value would have given.', 'Under Ind AS 102 fair value is the rule.', 'Giving a company under Ind AS the same choice.'),
  card('c3', 'Entry for the yearly cost of options', 'Debit Employee Compensation Expense, credit Share Options Outstanding.', '₹ 1,80,000 for the first of three years.', 'Crediting a liability.'),
  card('c3', 'Share Options Outstanding', 'A part of equity, shown under Reserves and Surplus. It holds the value of options not yet used.', 'After three years: ₹ 5,46,000.', 'Showing it as a current liability.'),
  card('c4', 'Cost of a year after a new estimate', 'Cost to date on the new number, less what was charged before.', '3,52,000 − 1,80,000 = ₹ 1,72,000.', 'Taking one third of the new total.'),
  card('c3', 'Options granted in the middle of a year', 'Spread the cost by months: months of the year since the grant ÷ months from grant to vesting.', 'Granted 1 October, vesting after 30 months: first year 6/30.', 'Charging the first year like a full one.'),
  card('c4', 'Cost to date below what was charged', 'The difference is credited to Employee Compensation Expense and debited to Share Options Outstanding.', 'Charged 90,000, now 80,000: take back ₹ 10,000.', 'Moving the difference to General Reserve.'),
  card('c4', 'Options lost before vesting', 'They leave no cost in the end. The number expected to vest falls.', '18 of 200 employees left: cost on 182.', 'Moving their value to General Reserve.'),
  card('c5', 'Entry on exercise', 'Debit Bank and Share Options Outstanding. Credit Equity Share Capital and Securities Premium.', '60 + 30 = 10 + 80 for each share.', 'Leaving the value of the option out of the premium.'),
  card('c5', 'Market price on the day of exercise', 'It has no part in the entries.', 'Cash ₹ 60 and option ₹ 30, whatever the market says.', 'Charging the gain of the employee as a cost.'),
  card('c6', 'Vested options that expire', 'Debit Share Options Outstanding, credit General Reserve.', '1,200 × ₹ 30 = ₹ 36,000.', 'Crediting it to the profit of the year.'),
  card('c7', 'Vesting in lots', 'Each vesting date is a grant of its own, with its own value and period.', 'First year: all of lot 1, half of lot 2, a third of lot 3.', 'Spreading the total evenly.'),
  card('c8', 'Cost of a stock purchase scheme', '(Fair value − price paid) × shares bought, charged at once.', '(120 − 85) × 1,000 = ₹ 35,000.', 'Spreading it over the time in which the shares may not be sold.'),
  card('c8', 'Premium in a stock purchase scheme', '(Fair value − face value) × shares.', '(120 − 10) × 1,000 = ₹ 1,10,000.', 'Using the price paid in cash.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company outside Ind AS uses intrinsic value. It grants 2,000 options that vest after 4 years. On the grant date the share sells at ₹ 150, and the exercise price is ₹ 90. All options are expected to vest. What is the cost of each year?',
    hints: ['What would a holder gain on the grant date?'],
    working: '2,000 × (₹ 150 − ₹ 90) = ₹ 1,20,000. Over 4 years: ₹ 30,000 a year.',
    explanation: 'The intrinsic value of ₹ 60 is fixed on the grant date and spread over the vesting period.',
    choices: [
      ['₹ 1,20,000', 'Charged all of it in one year.', 'The options are earned over 4 years.', 'key'],
      ['₹ 75,000', 'Used the market price.', 'The holder still pays ₹ 90.'],
      '₹ 30,000',
      ['₹ 45,000', 'Used the exercise price.', 'That is what the holder pays.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company grants 6,000 options with a fair value of ₹ 24 each. They vest after 4 years. It expects 5,400 to vest at the end of the first year and 5,000 at the end of the second. What is the cost of the second year?',
    hints: ['Two of the four years have passed.'],
    working: 'First year: 5,400 × ₹ 24 ÷ 4 = ₹ 32,400. Cost to date: 5,000 × ₹ 24 × 2 ÷ 4 = ₹ 60,000. Second year: ₹ 27,600.',
    explanation: 'The second year also takes back what the first year charged for 400 options that will not vest.',
    choices: [
      ['₹ 30,000', 'Took a fourth of the new total cost.', 'The first year was charged on 5,400 options. ₹ 2,400 of that has to come off now.', 'key'],
      ['₹ 60,000', 'Gave the cost to date.', '₹ 32,400 was charged in the first year.'],
      ['₹ 36,000', 'Counted all the options granted.', 'Only those expected to vest are a cost.'],
      '₹ 27,600',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Employees use 1,500 options at an exercise price of ₹ 80. The options had been measured at ₹ 25 each. The shares have a face value of ₹ 10. By how much does total equity rise on that day?',
    hints: ['One part of equity only turns into another.'],
    working: 'Cash received: 1,500 × ₹ 80 = ₹ 1,20,000. The ₹ 37,500 in Share Options Outstanding moves to Securities Premium, inside equity.',
    explanation: 'Share capital rises by ₹ 15,000 and premium by ₹ 1,42,500, and Share Options Outstanding falls by ₹ 37,500.',
    choices: [
      ['₹ 1,57,500', 'Counted the value of the options as new equity.', 'It was in equity already, in Share Options Outstanding.', 'key'],
      '₹ 1,20,000',
      ['₹ 1,05,000', 'Counted the premium paid in cash only.', 'Share capital is a part of equity too.'],
      ['₹ 82,500', 'Deducted the value of the options from the cash.', 'It leaves one account of equity and enters another.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company grants 900 options. 300 vest after one year, 300 after two and 300 after three. Their fair values are ₹ 20, ₹ 22 and ₹ 24. Nobody is expected to leave. What is the cost of the first year?',
    hints: ['Treat each lot as a grant of its own.'],
    working: '300 × ₹ 20 = ₹ 6,000. 300 × ₹ 22 ÷ 2 = ₹ 3,300. 300 × ₹ 24 ÷ 3 = ₹ 2,400. Total ₹ 11,700.',
    explanation: 'In the first year the employees earn the whole of the first lot and a part of the other two.',
    choices: [
      ['₹ 6,600', 'Spread the total evenly over three years.', 'The first lot is earned in one year, the second in two.', 'key'],
      ['₹ 6,000', 'Counted the first lot only.', 'Work for the other lots has begun as well.'],
      ['₹ 19,800', 'Charged all three lots.', 'The second and third lots are only partly earned.'],
      '₹ 11,700',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company granted 5,000 options with a fair value of ₹ 30 each. 400 lapsed before vesting, 4,000 were used, and 600 expired after vesting. What was the total cost charged to profit over the whole life of the scheme?',
    hints: ['Which options did the employees earn?'],
    working: 'Vested: 5,000 − 400 = 4,600. Cost: 4,600 × ₹ 30 = ₹ 1,38,000.',
    explanation: 'The 600 options were earned, so their cost stays. Their ₹ 18,000 moves from Share Options Outstanding to General Reserve.',
    choices: [
      ['₹ 1,20,000', 'Counted only the options used.', 'The 600 that expired had been earned.', 'key'],
      ['₹ 1,50,000', 'Counted all the options granted.', '400 were lost before they were earned.'],
      '₹ 1,38,000',
      ['₹ 1,32,000', 'Left out the options that expired and kept those lost before vesting.', 'It is the other way round.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'Employees buy 800 shares of ₹ 10 each at ₹ 140 under a purchase scheme. The market price is ₹ 180. As the shares may not be sold for two years, their fair value is ₹ 165. What is the employee cost?',
    hints: ['What did the employees get, and what did they pay?'],
    working: '800 × (₹ 165 − ₹ 140) = ₹ 20,000.',
    explanation: 'The cost is the gap between fair value and price, charged in the year of the issue.',
    choices: [
      '₹ 20,000',
      ['₹ 32,000', 'Used the market price.', 'Shares that may not be sold for two years are worth less.', 'key'],
      ['₹ 10,000', 'Spread the cost over two years.', 'No service is asked for after the purchase.'],
      ['₹ 1,04,000', 'Took the premium paid in cash.', 'That is money received, not a cost.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: options as pay'),
  cardsLevel(T, 2, 'Cards: terms, values and entries'),
  questionLevel(T, 3, 'recognition', 'Know the terms and entries', 10, 0.8, { templateIds: ['A67.match-the-terms', 'A67.entry-for-an-event', 'A67.tf-cost'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A67.cost-by-intrinsic-value', 'A67.yearly-cost-without-changes', 'A67.options-that-expire-unused', 'A67.cost-of-a-purchase-scheme'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 5, 'guided', 'Lapses, exercise and lots, step by step', 8, 0.7, { templateIds: ['A67.first-year-cost-with-expected-lapses', 'A67.second-year-cost-after-a-new-estimate', 'A67.premium-on-exercise', 'A67.graded-vesting-first-year'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules and the cost of each year', 10, 0.7, { templateIds: ['A67.statements-on-the-rules', 'A67.true-on-the-cost', 'A67.first-year-cost-of-a-grant-within-the-year', 'A67.first-year-cost-with-expected-lapses', 'A67.second-year-cost-after-a-new-estimate'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Exercise, balances and purchase schemes', 10, 0.7, { templateIds: ['A67.premium-on-exercise', 'A67.balance-of-options-outstanding', 'A67.graded-vesting-first-year', 'A67.premium-in-a-purchase-scheme'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Employee stock option', definition: 'A right of an employee to buy shares of the company later at a price fixed in advance.' },
  { term: 'Grant date', definition: 'The day on which company and employee agree on the options. Their value is fixed on this day.' },
  { term: 'Vesting period', definition: 'The time in which the employee earns the options by service or by reaching a target.' },
  { term: 'Exercise price', definition: 'The price that the employee pays for a share when an option is used.' },
  { term: 'Exercise period', definition: 'The time after vesting in which an option may be used.' },
  { term: 'Intrinsic value', definition: 'Market price of the share less the exercise price.' },
  { term: 'Fair value of an option', definition: 'What the option is worth on the grant date, the chance of a rising share price included.' },
  { term: 'Share Options Outstanding Account', definition: 'A part of equity that holds the value of options earned but not yet used. Some books call it Employee Stock Options Outstanding Account.' },
  { term: 'Vesting in lots', definition: 'Also called graded vesting: parts of a grant vest on different dates, and each part is spread over its own period.' },
  { term: 'Stock purchase scheme', definition: 'An offer to employees to buy shares at once at a price below fair value.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Employee stock options and stock purchase schemes',
    summary:
      'How a company pays employees with rights to its shares. What an option is worth on the day it is given, and how the cost is spread when people leave. The entries when options are used, expire or vest in lots, and when employees buy shares at a low price.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
