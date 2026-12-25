/**
 * F02 Time value of money, and growth rates: the topic pack. Foundation has taught level annuities; this topic goes on
 * to uneven, delayed and growing streams, loan schedules, saving with money in hand, and rates found from figures.
 */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor } from '@/engine/finance/investment';
import { loanSchedule } from '@/engine/finance/timeValue';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F02';

const concepts: Concept[] = [
  { id: 'c1', title: 'One date, one rate', oneLiner: 'Move every sum to one date before you add or compare. Know which rate you are using.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Uneven streams', oneLiner: 'Each sum takes the factor of its own year. The order of the sums matters.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Payments that start late', oneLiner: 'Factor for all the years less the factor for the empty years.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Inside a loan', oneLiner: 'Interest on the balance first; the rest of the instalment repays the loan.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Payments that grow', oneLiner: 'For ever: next payment ÷ (rate − growth). For n years: take away the years after n.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Saving towards a sum', oneLiner: 'Let money in hand grow first. The deposits supply only the gap.', links: ['c2', 'c4'] },
  { id: 'c7', title: 'Growth rates', oneLiner: 'The steady yearly rate that leads from the first figure to the last.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Finding the time or the rate', oneLiner: 'Thumb rules for doubling; tables and interpolation for the rest.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked figures

/** Kaveri Dairy: rent for a cold store that starts late, a grant that grows, and a loan. */
export const STORE = { rent: 100_000, empty: 3, paid: 5, rate: 10 };
export const GRANT = { next: 60_000, growth: 4, rate: 10, years: 10, ratio: 0.571 };
export const LOAN = { sum: 331_000, rate: 10, years: 3 };
const factor = (n: number) => annuityFactor(STORE.rate, n, 3);
const store = Number(toDecimals(factor(STORE.empty + STORE.paid) - factor(STORE.empty), 3));
const schedule = loanSchedule(LOAN.sum, LOAN.rate, LOAN.years);
const forEver = GRANT.next / ((GRANT.rate - GRANT.growth) / 100);
export const FIGURES = { storeFactor: store, storeValue: STORE.rent * store, forEver, tenYears: Math.round(forEver * (1 - GRANT.ratio)), schedule };
const F = FIGURES;
const instalment = schedule[0]?.payment ?? 0;
const totalInterest = schedule.reduce((s, x) => s + x.interest, 0);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A pension pays the same sum at the end of each year. The first payment comes at the end of year 5. You multiply the payment by the annuity factor for the years in which it is paid. At what date does the result stand?',
    hints: ['Where does an ordinary annuity stand when its first payment comes at the end of year 1?'],
    working: 'An annuity factor gives the value one year before the first payment. One year before the end of year 5 is the end of year 4.',
    explanation: 'It stands at the end of year 4. So it has to be discounted for four more years to reach today.',
    choices: [
      ['Today', 'Forgot the wait.', 'It would stand at today only if the first payment came after one year.', 'key'],
      ['The end of year 5', 'Took the date of the first payment.', 'The factor discounts the first payment by one year.'],
      'The end of year 4',
      ['The end of the last year', 'Mixed up present and future value.', 'That is where the future value factor takes the payments.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `Kaveri Dairy has paid the first instalment of its loan of ${r(LOAN.sum)}. How much of the second instalment of ${r(instalment)} is interest?`,
    conventions: ['The loan carries 10% a year. Instalments are paid at the end of each year.'],
    hints: ['Interest runs on what is still owed.'],
    working: `Year 1: interest ${r(schedule[0]?.interest ?? 0)}, so ${r(schedule[0]?.principal ?? 0)} of the loan is repaid. Balance ${r(schedule[0]?.closing ?? 0)}. Interest of year 2: ${r(schedule[1]?.interest ?? 0)}.`,
    explanation: `${r(schedule[1]?.interest ?? 0)}, which is 10% of the balance of ${r(schedule[0]?.closing ?? 0)}.`,
    choices: [
      [r(33_100), 'Charged interest on the whole loan again.', 'A part of the loan was repaid by the first instalment.', 'key'],
      r(23_100),
      [r(19_790), 'Took the whole first instalment off the loan.', 'Some of that instalment went on interest.'],
      [r(13_310), 'Charged interest on the instalment.', 'Interest runs on the balance of the loan.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, in five lines**',
      'A rupee today can earn a return, so it is worth more than a rupee next year. Moving a sum forward is **compounding**: multiply by (1 + r) for each year. Moving it back is **discounting**: divide. An **annuity** is a row of equal payments, and a **perpetuity** never ends. A level perpetuity is worth payment ÷ r.',
      '',
      '**What is new here**',
      'In business, sums are rarely equal and rarely start at once. Rent rises, a mine takes years to open, and a bank gives a holiday before the first instalment. The rule stays the same:',
      '- Draw a time line and put each sum on its date.',
      '- Choose **one date** and move every sum to it.',
      '- Only then add or compare.',
      '',
      'For an **uneven stream**, give each sum the factor of its own year. Two streams with the same total are not worth the same if one pays earlier.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a late start and a steady rise',
    md: [
      `Kaveri Dairy builds a cold store. It stands empty for ${STORE.empty} years, and then brings rent of ${r(STORE.rent)} at the end of each of ${STORE.paid} years. Money is worth ${STORE.rate}%.`,
      '',
      `**Late start.** Pretend that rent came in all ${STORE.empty + STORE.paid} years: factor ${toDecimals(factor(STORE.empty + STORE.paid), 3)}. Take away the ${STORE.empty} empty years: factor ${toDecimals(factor(STORE.empty), 3)}. The rest is ${toDecimals(store, 3)}, so the rent is worth **${r(F.storeValue)}** today.`,
      'You can also value the five payments with their own factor and discount the result for **3** years, not 4. The factor for a stream always gives its value one year before the first payment.',
      '',
      `**Steady rise.** The dairy also promises a school ${r(GRANT.next)} next year, and ${GRANT.growth}% more every year after that, for ever. It needs ${r(GRANT.next)} ÷ (${GRANT.rate}% − ${GRANT.growth}%) = **${r(F.forEver)}** today.`,
      `**A rise that stops.** If the grants end after ${GRANT.years} years, take away what lies beyond. (1.04 ÷ 1.10)^${GRANT.years} is ${GRANT.ratio}, so ${GRANT.ratio} of the value belongs to later years. The first ${GRANT.years} grants are worth ${r(F.forEver)} × ${toDecimals(1 - GRANT.ratio, 3)} = **${r(F.tenYears)}**.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: inside a loan',
    md: [
      `The dairy borrows ${r(LOAN.sum)} at ${LOAN.rate}%, to be repaid in ${LOAN.years} equal instalments at the end of each year. Loan ÷ annuity factor gives an instalment of **${r(instalment)}**.`,
      '',
      'Each instalment pays the interest of the year first. The rest reduces the loan. So interest falls every year, and the part that repays the loan grows.',
      '',
      `The instalments come to ${r(instalment * LOAN.years)}, and the interest in them to ${r(totalInterest)}. To find the balance at any date without a schedule, take the **present value of the instalments still to come**.`,
      'If equal parts of the loan were repaid each year, the first payment would be the largest, and the total interest would be lower.',
    ].join('\n'),
    table: {
      caption: 'Repayment schedule (₹)',
      head: ['Year', 'Loan at the start', 'Instalment', 'Interest', 'Loan repaid', 'Loan at the end'],
      rows: schedule.map((x, i) => [String(i + 1), ...[x.opening, x.payment, x.interest, x.principal].map((n) => r(n).slice(2)), x.closing === 0 ? 'Nil' : r(x.closing).slice(2)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Which tool for which stream? (r is the rate and g the growth, for one year)',
      head: ['Stream', 'Value today', 'Watch out for'],
      rows: [
        ['Uneven sums', 'Each sum × the factor of its year, added up', 'Never use an average sum'],
        ['Equal sums after k empty years', 'Sum × (factor for all the years − factor for k years)', 'The first payment comes in year k + 1'],
        ['Growing for ever', 'Next payment ÷ (r − g)', 'Only if r is above g'],
        ['Growing for n years', 'Next payment ÷ (r − g) × [1 − ((1 + g) ÷ (1 + r))^n]', 'If r equals g: n × next payment ÷ (1 + r)'],
        ['Equal sums from today', 'Sum × ordinary annuity factor × (1 + r)', 'The same step works for future values'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Rates of many kinds**',
      '- The **effective rate** is what a year really brings. With interest added m times a year it is (1 + r ÷ m)^m − 1. So 12% added every quarter is 1.03^4 − 1 = 12.55%.',
      '- If interest is added and deposits are made **every quarter**, count in quarters. Five years at 12% are 20 periods at 3%.',
      '- The **real rate** is the gain in buying power: (1 + rate) ÷ (1 + inflation) − 1. Plain subtraction is only close to it.',
      '- A **fee** kept back from a loan raises its true cost. Set all you pay against the money you really receive.',
      '',
      '**Growth.** The **compound annual growth rate** (CAGR) is (last ÷ first)^(1 ÷ years) − 1. Count the **steps** between the years, not the years themselves: from 2020-21 to 2025-26 there are five. It says nothing about the ups and downs on the way.',
      '',
      '**How long, and at what rate?** Money doubles in about 72 ÷ rate years. The **rule of 69**, 0.35 + 69 ÷ rate, is usually closer. Near 8% both are about right. For a loan or a pension, divide the single sum by the yearly payment. This is the annuity factor you need. Look for it in the table, and **interpolate** if it lies between two rates.',
      '',
      '**In a spreadsheet**, PV and FV do the work. They ask for the rate for one period, the number of periods, the level payment, the single sum, and the type: 0 for payments at the end of a period and 1 for the start. For uneven sums use NPV, which takes the first sum as one period away. Money paid out carries a minus sign.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is the growth taken off the rate?**',
      `Look at the grant of ${r(GRANT.next)} that rises by 4% a year. A fund of ${r(F.forEver)} earns ${r(F.forEver * 0.1)} in the first year. The dairy pays out ${r(GRANT.next)}, and ${r(F.forEver * 0.04)} stays in. So the fund has grown by 4%, just as the next grant has. It can go on for ever.`,
      'Out of the 10% that the fund earns, 4% must stay behind to keep pace. Only 6% may be spent. That is why the first grant is divided by 6%.',
      'It also shows why growth can never reach the rate. Then nothing could be paid out at all.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'First rule for money of different dates', 'Move every sum to one date at the same rate. Then add or compare.', '₹ 1,100 in a year and ₹ 1,000 today are equal at 10%.', 'Adding rupees of different years as they stand.'),
  card('c1', 'Interest added several times a year', 'Rate ÷ m for each period, and years × m periods. Effective rate: (1 + rate ÷ m)^m − 1.', '12% added every quarter for 5 years: 3% for 20 periods. Effective rate 12.55%.', 'Dividing the rate, but still counting years.'),
  card('c1', 'Real rate of return', '(1 + rate in money terms) ÷ (1 + inflation) − 1.', '12% with inflation of 5%: 1.12 ÷ 1.05 − 1 = 6.67%.', 'Answering 7%, the plain difference, when the exact rate is asked.'),
  card('c1', 'True cost of a loan with a fee kept back', '(Interest + fee) ÷ money really received, for a loan of one year.', '₹ 100 at 12% with a fee of ₹ 4: 16 ÷ 96 = 16.67%.', 'Dividing by the full loan.'),
  card('c2', 'Present value of an uneven stream', 'Each sum × the present value factor of its own year, all added up.', '₹ 1,100 and ₹ 2,420 at 10%: 1,000 + 2,000 = ₹ 3,000.', 'Using an annuity factor on the average sum.'),
  card('c2', 'Same total, different order: which stream is worth more?', 'The one that pays the larger sums earlier, at any rate above nil.', '₹ 80 then ₹ 20 beats ₹ 20 then ₹ 80.', 'Calling them equal because the totals are equal.'),
  card('c3', 'Deferred annuity', 'Payment × (annuity factor for all the years − factor for the empty years).', 'Paid in years 4 to 8 at 10%: 5.335 − 2.487 = 2.848.', 'Discounting the block of payments for one year too many.'),
  card('c3', 'Loan with a repayment holiday', 'Let the loan grow through the years without payment, then divide by the annuity factor.', '₹ 1,00,000 with 2 free years at 10% is ₹ 1,21,000 before the instalments start.', 'Leaving out the interest of the free years.'),
  card('c4', 'What does an instalment pay first?', 'The interest of the year on the balance. The rest repays the loan.', '10% on ₹ 3,31,000 is ₹ 33,100 of the first ₹ 1,33,100.', 'Taking the whole instalment off the loan.'),
  card('c4', 'Balance of a loan at any date', 'Present value of the instalments still to come, at the rate of the loan.', 'One instalment of ₹ 1,33,100 left at 10%: ₹ 1,21,000 owed.', 'Adding up the instalments that are left.'),
  card('c5', 'Growing perpetuity', 'Next payment ÷ (rate − growth), if the rate is above the growth.', '₹ 60,000 ÷ (10% − 4%) = ₹ 10,00,000.', 'Using the last payment without raising it by the growth.'),
  card('c5', 'Growing annuity', 'Value for ever × [1 − ((1 + g) ÷ (1 + r))^n].', '₹ 10,00,000 × (1 − 0.571) = ₹ 4,29,000 for 10 years.', 'Leaving out the bracket, as if the payments never ended.'),
  card('c6', 'Yearly deposit when some money is in hand', '(Target − money in hand grown to the target date) ÷ future value factor of the annuity.', 'Need ₹ 10 lakh, and ₹ 2 lakh will grow to ₹ 3 lakh: save for ₹ 7 lakh.', 'Taking the money in hand off the target without its interest.'),
  card('c6', 'Deposits at the start of each year', 'Multiply the annuity factor by (1 + r). The deposit needed becomes smaller.', 'At 8% the factor for 5 years rises from 5.867 to 6.336.', 'Raising the deposit in place of the factor.'),
  card('c7', 'Compound annual growth rate', '(Last figure ÷ first figure)^(1 ÷ number of steps) − 1.', '₹ 100 to ₹ 144 in two years: √1.44 − 1 = 20%.', 'Dividing the total growth of 44% by two.'),
  card('c7', 'What does the compound growth rate hide?', 'The ups and downs between the first and the last year.', '+50% and then −4% gives 20%, just like two years of 20%.', 'Reading a steady climb into it.'),
  card('c8', 'Rules of 72 and 69', 'Years to double: 72 ÷ rate, or 0.35 + 69 ÷ rate, which is usually closer.', 'At 12%: 6 years, or 6.1 years.', 'Dividing 100 by the rate, which fits simple interest.'),
  card('c8', 'Finding the return of a level stream', 'Price ÷ yearly payment = factor needed. Find it in the annuity table, and interpolate between two rates.', '₹ 5,000 for ₹ 1,000 a year: look for a factor of 5.', 'Adding the distance to the wrong end.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Farida may take ₹ 5,00,000 today or ₹ 5,80,000 after two years. Money earns 8% a year, compounded once a year. Which is worth more, and by how much at the end of two years?',
    hints: ['What would ₹ 5,00,000 grow to in the same time?'],
    working: '₹ 5,00,000 × 1.08 × 1.08 = ₹ 5,83,200. This is ₹ 3,200 more than ₹ 5,80,000.',
    explanation: 'The sum today is worth more, by ₹ 3,200 at the end of two years.',
    choices: [
      ['The later sum, by ₹ 80,000', 'Compared rupees of different dates.', 'The sum today can earn interest for two years.', 'key'],
      ['Both are worth the same', 'Took simple interest of 8% a year on ₹ 5,00,000 as exactly right.', 'Simple interest would give ₹ 5,80,000. Compound interest adds ₹ 3,200.'],
      'The sum today, by ₹ 3,200',
      ['The sum today, by ₹ 83,200', 'Gave the interest on the sum today.', 'Set the grown sum against ₹ 5,80,000.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A loan is repaid in 20 equal yearly instalments. After ten of them a clerk writes that half of the loan is gone. The rate is 12%. The annuity factors at 12% are 5.650 for 10 years and 7.469 for 20 years. What part of the loan is really still owed?',
    conventions: ['Instalments are paid at the end of each year. Round to the nearest whole percent.'],
    hints: ['Put both the loan and the balance in terms of one instalment.'],
    working: 'Loan = instalment × 7.469. Balance after 10 years = instalment × 5.650. 5.650 ÷ 7.469 = 76%.',
    explanation: 'About 76% is still owed. For ten years most of each instalment has gone on interest.',
    choices: [
      ['50%, as half of the instalments are paid', 'Took the loan as falling evenly.', 'The part that repays the loan is small at first and grows.', 'key'],
      ['24%, as 76% has been repaid', 'Exchanged the part owed and the part repaid.', 'The ratio of the factors gives the part still owed.'],
      '76%, as early instalments are mostly interest',
      ['100%, as only interest was paid so far', 'Took the instalments for interest alone.', 'Each instalment is larger than the interest, or the loan would never end.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A royalty for ever is valued at a rate of 10% and a growth of 5% a year. New figures put the growth at 4%. The next payment is unchanged. What happens to the value of the royalty?',
    hints: ['Take the next payment as ₹ 1 and work out both values.'],
    working: '1 ÷ (10% − 5%) = 20. 1 ÷ (10% − 4%) = 16.67. The fall is 3.33 out of 20, or one sixth.',
    explanation: 'It falls by about one sixth. The divisor is a small difference, so one point of growth weighs heavily.',
    choices: [
      ['It falls by about 1%', 'Took a change of one point in growth as a change of 1% in value.', 'The growth sits in the divisor.', 'key'],
      ['It falls by about one fifth', 'Set the fall in growth against the old growth.', 'Work out both values: 20 and 16.67.'],
      'It falls by about one sixth',
      ['It rises by about one fifth', 'Turned the effect round.', 'Slower growth means smaller payments, so the stream is worth less.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Fund X rose by 40% in the first year and fell by 10% in the second. Fund Y rose by 12% in each year. Which grew faster over the two years?',
    hints: ['What does ₹ 100 become in each fund?'],
    working: 'X: 100 × 1.40 × 0.90 = 126. Y: 100 × 1.12 × 1.12 = 125.44. Yearly rate of X: √1.26 − 1 = 12.25%.',
    explanation: 'Fund X, but only just: 12.25% a year against 12%. The plain average of 15% makes its lead look much larger.',
    choices: [
      ['Fund X, at 15% a year against 12%', 'Took the plain average of 40% and −10%.', 'The fall works on a larger base than the rise did.', 'key'],
      'Fund X, at 12.25% a year against 12%',
      ['Fund Y, as it never fell', 'Took steadiness for speed.', 'A steady path is safer, but the question is where each fund ends.'],
      ['Both grew alike, at 12% a year', 'Rounded the difference away.', '₹ 126 is more than ₹ 125.44.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm saves for a machine by equal deposits at the end of each year. After two years the fund starts to earn a higher rate than planned. What can the firm do, if it still wants the same sum on the same date?',
    hints: ['Who will supply more of the sum now: the firm or the interest?'],
    working: 'The money already in the fund and the later deposits will both earn more. So smaller deposits reach the same sum.',
    explanation: 'It can lower the deposits that are still to come, because interest will supply more.',
    choices: [
      ['Raise the later deposits, as the rate has gone up', 'Thought of the rate as a cost.', 'For a saver a higher rate is income.', 'key'],
      ['Nothing, as the deposit was fixed at the start', 'Took a plan for a rule.', 'The deposit rests on the rate, and can be worked out again.'],
      ['Leave out the first two deposits', 'Changed what is already past.', 'Those deposits are in the fund and are earning interest.'],
      'Lower the later deposits, as interest supplies more',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: streams that are not level'),
  cardsLevel(T, 2, 'Cards: streams, loans and rates'),
  questionLevel(T, 3, 'recognition', 'Which stream, which tool?', 10, 0.8, {
    templateIds: ['F02.true-of-money-over-time', 'F02.what-kind-of-stream-is-it', 'F02.true-of-equal-instalments', 'F02.match-need-and-factor'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F02.value-today-of-an-uneven-stream', 'F02.loan-repaid-by-the-first-instalment', 'F02.compound-growth-read-from-a-table', 'F02.years-to-double-by-a-thumb-rule'],
  }),
  questionLevel(T, 5, 'guided', 'Late starts and growing sums', 8, 0.7, {
    templateIds: ['F02.value-of-payments-that-start-late', 'F02.value-of-a-fund-that-pays-more-each-year', 'F02.two-streams-with-the-same-total', 'F02.fund-built-by-uneven-deposits'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Loans and savings', 10, 0.7, {
    templateIds: ['F02.loan-still-owed-part-of-the-way', 'F02.deposit-when-saving-starts-today', 'F02.fund-with-deposits-within-the-year', 'F02.years-needed-to-clear-a-loan', 'F02.true-yearly-cost-of-a-loan-with-a-fee'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'medium', 'Rates and growth', 8, 0.7, {
    templateIds: ['F02.real-rate-after-inflation', 'F02.average-growth-over-two-unlike-years', 'F02.tf-growth-rates', 'F02.next-figure-if-the-growth-goes-on'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Time value of money', definition: 'The fact that a sum is worth more the earlier it is received, because it can earn a return.' },
  { term: 'Uneven stream', definition: 'Payments that differ from year to year without a steady rate.' },
  { term: 'Deferred annuity', definition: 'Equal payments that begin only after some periods without a payment.' },
  { term: 'Growing annuity', definition: 'Payments that rise or fall at a steady rate and end at a set date.' },
  { term: 'Growing perpetuity', definition: 'Payments that rise at a steady rate and never end.' },
  { term: 'Amortisation schedule', definition: 'A table that splits each instalment of a loan into interest and repayment, and shows the balance.' },
  { term: 'Sinking fund', definition: 'A fund built by regular deposits to pay a known sum at a known date.' },
  { term: 'Effective rate', definition: 'The rate that a full year really brings after interest on interest within the year.' },
  { term: 'Real rate', definition: 'The rate at which buying power grows, after inflation.' },
  { term: 'Compound annual growth rate', definition: 'The steady yearly rate that leads from the first figure to the last; CAGR for short.' },
  { term: 'Interpolation', definition: 'Reading a value between two lines of a table, as if the change between them were even.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M1',
    unitTitle: 'Fundamentals of financial management',
    title: 'Time value of money, and growth rates',
    summary:
      'Money at different dates, beyond the level annuity: uneven, delayed and growing streams, repayment schedules and the balance of a loan, sinking funds with money in hand, effective and real rates, compound annual growth, the rules of 72 and 69, and rates found by interpolation.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
