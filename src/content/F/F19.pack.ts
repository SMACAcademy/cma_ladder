/**
 * F19 Payback and accounting rate of return: the topic pack. One oven is measured first by the time that it takes to
 * give its cost back, and then by its average profit on each base.
 */
import { toDecimals } from '@/engine/math/round';
import { accountingReturn, averageInvestment, flowAfterTax, internalRate, payback, straightLine } from '@/engine/finance/investment';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F19';

const concepts: Concept[] = [
  { id: 'c1', title: 'Payback with equal inflows', oneLiner: 'Outlay divided by one year’s cash after tax gives the years to recover it.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Payback with uneven inflows', oneLiner: 'Add up the inflows until the outlay is back, with a part of the last year.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'The payback reciprocal', oneLiner: 'Yearly cash over outlay: a rough IRR if inflows are equal and the life is long.', links: ['c1'] },
  { id: 'c4', title: 'What payback shows and misses', oneLiner: 'It shows how soon cash is free, and it misses timing and all later cash.', links: ['c2', 'c7'] },
  { id: 'c5', title: 'Average yearly profit', oneLiner: 'Profit after depreciation, averaged over the whole life of the project.', links: ['c6'] },
  { id: 'c6', title: 'The base: first or average investment', oneLiner: 'The same profit gives two rates, so the base must always be named.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Judging by the accounting rate', oneLiner: 'It is easy to link to the accounts, but it is blind to cash, time and size.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- one oven, followed throughout

export const OVEN = { cost: 600_000, scrap: 100_000, tax: 30, cash: [200_000, 240_000, 260_000, 240_000, 160_000] } as const;
const { cost, scrap, tax, cash } = OVEN;
const dep = straightLine(cost, scrap, 5);
const flows = cash.map((x) => flowAfterTax(x, dep, tax));
const profits = flows.map((x) => x - dep);
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const running = flows.map((_, i) => add(flows.slice(0, i + 1)));
export const FIGURES = {
  dep, flows, profits, running,
  payback: payback(cost, flows) as number,
  after: add(flows) + scrap - cost,
  mean: add(profits) / 5,
  first: accountingReturn(profits, cost),
  base: averageInvestment(cost, scrap),
  average: accountingReturn(profits, averageInvestment(cost, scrap)),
} as const;
const F = FIGURES;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
/** IRR of ₹ 1 a year against an outlay of 4 times that, for a number of years. */
export const irrOfFour = (years: number): number => internalRate(4, Array.from({ length: years }, () => 1)) as number;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Vaigai Bakers finds that the oven can be used for two more years, with cash flows of ₹ 1,20,000 in each of them. What does this do to the payback period?',
    conventions: ['Nothing changes in years 1 to 5.'],
    hints: ['When is the outlay recovered?'],
    working: 'The outlay is recovered after 3.10 years. Years 6 and 7 come later.',
    explanation: 'Nothing. The new cash comes after the outlay has been recovered, and payback does not see it.',
    choices: [
      ['It gets shorter, as more cash comes in', 'Counted cash that comes after payback.', 'Only the cash up to the recovery matters.', 'key'],
      'It stays the same, at 3.10 years',
      ['It gets longer, as the life is longer', 'Mixed up life and payback.', 'The machine lasts longer, but its cost comes back at the same time.'],
      ['It rises to 5.10 years, as two years are added', 'Added the extra life to the payback.', 'The extra years come after the recovery.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Suppose the oven could be sold for ₹ 2,00,000 after 5 years, not ₹ 1,00,000. Its average profit after tax would then be ₹ 98,000. What is its accounting rate of return on the average investment?',
    hints: ['Which way does a higher end value move the average investment?'],
    working: '(₹ 6,00,000 + ₹ 2,00,000) ÷ 2 = ₹ 4,00,000. ₹ 98,000 ÷ ₹ 4,00,000 = 24.5%.',
    explanation: '24.5%. Profit goes up, as less is written off. The average investment goes up too, so the rate rises only a little from 24%.',
    choices: [
      ['28.0%', 'Kept the old average investment.', 'It rises to ₹ 4,00,000, as more money is tied up to the end.', 'key'],
      ['49.0%', 'Took the end value off to find the average.', 'Half of ₹ 4,00,000 is not the middle of the two values. Their sum has to be halved.'],
      '24.5%',
      ['16.3%', 'Used the first cost as the base.', 'The question asks for the rate on the average investment.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two measures without discounting**',
      'Long before computers, managers asked two plain questions about a project. How soon do we get our money back? And what profit does it make on the money put in? The first leads to the **payback period**, the second to the **accounting rate of return**, or **ARR**. Neither discounts, so neither sees that early money is worth more. Both are still in daily use, because they are quick and easy to explain.',
      '',
      '**Payback rests on cash after tax**',
      '- **Equal inflows**: payback = outlay ÷ yearly cash flow.',
      '- **Uneven inflows**: add them up year by year. When the next year would pass the outlay, take a part of it: missing sum ÷ that year’s flow. This assumes that cash comes in evenly within the year.',
      '',
      'If you are given a profit after depreciation, add the depreciation back first. A project passes if its payback is within the limit that management has set. Between two rivals, the shorter one ranks higher.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an oven for Vaigai Bakers Ltd',
    md: [
      `The oven costs ${r(cost)} and will be sold for ${r(scrap)} after 5 years. Depreciation is by equal amounts: (${n(cost)} − ${n(scrap)}) ÷ 5 = ${r(dep)} a year, for tax as well. Tax is ${tax}%.`,
      '',
      `**Payback:** after 3 years, ${r(F.running[2] as number)} is back, and ${r(cost - (F.running[2] as number))} is missing. Year 4 brings ${r(F.flows[3] as number)}. So payback is 3 + ${n(cost - (F.running[2] as number))} ÷ ${n(F.flows[3] as number)} = **${toDecimals(F.payback, 2)} years**.`,
      `**Cash after payback:** all inflows of ${r(add(F.flows))}, plus ${r(scrap)} from the sale, less ${r(cost)} = **${r(F.after)}**. This is sometimes called payback profitability.`,
      `**Average profit:** ${r(add(F.profits))} ÷ 5 = ${r(F.mean)}.`,
      `**ARR on the first investment:** ${n(F.mean)} ÷ ${n(cost)} = **${toDecimals(F.first, 1)}%**.`,
      `**ARR on the average investment:** (${n(cost)} + ${n(scrap)}) ÷ 2 = ${r(F.base)}, and ${n(F.mean)} ÷ ${n(F.base)} = **${toDecimals(F.average, 1)}%**.`,
    ].join('\n'),
    table: {
      caption: 'The oven, year by year (₹)',
      head: ['Year', 'Cash profit', 'Profit after depreciation and tax', 'Cash flow after tax', 'Cash flow, running total'],
      rows: cash.map((x, i) => [String(i + 1), n(x), n(F.profits[i] as number), n(F.flows[i] as number), n(F.running[i] as number)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Finding the accounting rate of return',
    steps: [
      { title: 'Average the profit', md: 'Take the profit of every year, after depreciation, and divide the total by the life. Say whether it is before or after tax. Here, after tax is meant unless the question says otherwise.' },
      { title: 'Choose the base, and name it', md: 'The **initial investment** is all the money put in at the start, working capital included. The **average investment** is the middle of the first and the last value: (cost + end value) ÷ 2. The end value is **added**, because that money stays tied up until the last day.' },
      { title: 'Add working capital in full', md: 'A machine wears down, but stock and debtors do not. All the working capital is tied up until the end, so the average counts it in full.' },
      { title: 'Compare like with like', md: `The oven earns ${toDecimals(F.first, 0)}% or ${toDecimals(F.average, 0)}% on the same profit. Set the rate against a target on the same base. With no end value and no working capital, the rate on the average is exactly twice the rate on the first cost.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The payback reciprocal**',
      'Turn the payback over: yearly cash ÷ outlay. If a machine costs ₹ 4,00,000 and brings in ₹ 1,00,000 a year for ever, it earns exactly 25% a year. So for **equal inflows and a long life**, the reciprocal is close to the IRR. As a rule of thumb, the life should be at least twice the payback.',
      `Real machines stop one day, so the true rate is lower. With a payback of 4 years, the IRR is ${toDecimals(irrOfFour(20), 1)}% over 20 years, ${toDecimals(irrOfFour(8), 1)}% over 8 years and only ${toDecimals(irrOfFour(5), 1)}% over 5 years. In each case the reciprocal says 25%.`,
      '',
      '**What to trust them for**',
      '- **Payback** is a test of risk and cash. It helps where machines soon go out of date, or where a firm is short of money. It misses all later cash and, inside the payback time, the order of the inflows. Its limit is a matter of judgement.',
      '- **ARR** counts every year and fits the published accounts. But it uses profit and not cash, and an average hides the timing. It says nothing of size, and it depends on the base and on the end value.',
      'Neither shows what a project adds to the owners’ wealth. Use them beside NPV, and not in its place.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is depreciation in one measure and not in the other?**',
      `Payback asks when the ${r(cost)} comes back. Depreciation is that same cost, spread over the years. If you take depreciation off the inflows and then wait for the outlay to come back, you recover it twice.`,
      `ARR asks what is left over as profit. A profit exists only after the cost has been covered, so depreciation has to come off. In the end the two agree on one thing. The cash after payback, ${r(F.after)}, is the same as the total profit after tax: 5 × ${n(F.mean)}.`,
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Payback period', 'The time in which a project’s cash inflows recover its outlay.', '₹ 6,00,000 ÷ ₹ 2,00,000 a year = 3 years.', 'Dividing the outlay by the profit after depreciation.'),
  card('c1', 'From profit to the cash flow for payback', 'Profit after tax + depreciation.', 'Profit ₹ 1,00,000 + depreciation ₹ 1,50,000 = ₹ 2,50,000.', 'Taking depreciation off once more.'),
  card('c1', 'When does payback accept a project?', 'When its payback is within the limit set by management.', 'Limit 4 years, payback 3.1 years: it passes.', 'Thinking that the limit follows from a formula.'),
  card('c2', 'Payback with uneven inflows', 'Full years + missing sum ÷ inflow of the next year.', `3 + ${n(cost - (F.running[2] as number))} ÷ ${n(F.flows[3] as number)} = ${toDecimals(F.payback, 2)} years.`, 'Dividing the outlay by the average inflow.'),
  card('c2', 'Payback in months', 'The part of a year × 12.', '0.25 of a year = 3 months.', 'Reading 3.25 years as 3 years and 25 days or 2.5 months.'),
  card('c3', 'Payback reciprocal', 'Yearly cash inflow ÷ outlay, as a percentage.', '₹ 1,00,000 ÷ ₹ 4,00,000 = 25%.', 'Using it when the inflows are uneven.'),
  card('c3', 'When is the reciprocal close to the IRR?', 'When inflows are equal and the life is at least twice the payback. The IRR is a little lower.', `Payback 4 years, life 20 years: IRR ${toDecimals(irrOfFour(20), 1)}%, reciprocal 25%.`, 'Trusting it for a short life.'),
  card('c4', 'What payback leaves out', 'Cash after the payback date, and the time value of money.', 'Two projects with one payback may differ widely in later cash.', 'Taking the shortest payback for the best project.'),
  card('c4', 'Cash after payback', 'Total inflows, end value included, less the outlay. Also called payback profitability.', `${n(add(F.flows))} + ${n(scrap)} − ${n(cost)} = ${r(F.after)}.`, 'Counting only the full years after the payback year.'),
  card('c4', 'Where payback is useful', 'Where cash is short, or where machines soon go out of date.', 'A small firm whose loan falls due in two years.', 'Using it alone for long projects.'),
  card('c5', 'Average yearly profit', 'Total profit after depreciation ÷ years of life.', `${n(add(F.profits))} ÷ 5 = ${r(F.mean)}.`, 'Averaging cash flows and calling the result profit.'),
  card('c5', 'From cash flow after tax to profit after tax', 'Take off depreciation.', `${n(F.flows[0] as number)} − ${n(dep)} = ${r(F.profits[0] as number)}.`, 'Taking tax off a second time.'),
  card('c6', 'Average investment', '(Cost + end value) ÷ 2, plus all the working capital.', `(${n(cost)} + ${n(scrap)}) ÷ 2 = ${r(F.base)}.`, 'Taking the end value off the cost before halving.'),
  card('c6', 'ARR on two bases', 'Average profit ÷ initial investment, or average profit ÷ average investment.', `${toDecimals(F.first, 0)}% and ${toDecimals(F.average, 0)}% for one oven.`, 'Quoting a rate without its base.'),
  card('c6', 'Working capital in the average investment', 'It counts in full, as it stays in the project to the end.', '₹ 80,000 adds ₹ 80,000, not ₹ 40,000.', 'Halving it along with the machine.'),
  card('c7', 'Good points of ARR', 'It counts every year of the life and links to the published accounts.', 'A return on capital can be compared with it.', 'Taking this for proof that the project adds value.'),
  card('c7', 'Weak points of ARR', 'It uses profit and not cash, ignores timing, and depends on the base.', 'Equal averages, with early profits in one project and late ones in the other.', 'Comparing it with an IRR as if the two were alike.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A water filter costs ₹ 45,000 and saves ₹ 1,500 a month in bottled water. What is its payback period?',
    conventions: ['Ignore tax. The saving is the same every month.'],
    hints: ['Mind the unit: the saving is for a month.'],
    working: '₹ 45,000 ÷ ₹ 1,500 = 30 months, or 2.5 years.',
    explanation: '2.5 years. The sum gives 30 months, which then have to be turned into years.',
    choices: [
      ['30 years', 'Read months as years.', 'The saving is ₹ 1,500 a month, so the answer first comes out in months.', 'key'],
      ['3 years', 'Took 10 months for a year.', '30 months ÷ 12 is 2.5 years.'],
      '2.5 years',
      ['1.25 years', 'Counted the saving twice.', 'One year saves ₹ 18,000, and ₹ 45,000 is 2.5 times that.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A project costs ₹ 5,00,000. It brings in ₹ 3,00,000 in year 1 and ₹ 2,00,000 in year 2. In year 3 a repair is due, and the net cash flow is −₹ 60,000. Years 4 and 5 bring in ₹ 1,50,000 each. What should be said about its payback?',
    hints: ['What is the running total at the end of year 3?'],
    working: 'Running totals: ₹ 3,00,000, ₹ 5,00,000, ₹ 4,40,000, ₹ 5,90,000. The outlay is back at the end of year 2, short again in year 3, and back for good in year 4.',
    explanation: 'The outlay is recovered after 2 years, but the repair takes some of it out again. It is back for good only in year 4, after 3.4 years.',
    choices: [
      ['2 years, and no more needs to be said', 'Stopped at the first recovery.', 'Cash goes out again in year 3, so the money is not safe yet.', 'key'],
      '2 years at first, and 3.4 years for good',
      ['3 years, as the repair must be counted first', 'Took the year of the repair as the payback.', 'At the end of year 3, ₹ 60,000 is missing.'],
      ['5 years, as only then all the cash is in', 'Mixed up payback and life.', 'The outlay is back in the course of year 4.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The total profit of a 4-year project, after depreciation and tax, is ₹ 2,40,000. A fifth year could be added. It would bring a profit of ₹ 20,000, with no further investment. What happens to the average yearly profit, and to the owners’ gain?',
    conventions: ['The end value of the machine is nil in both cases, and its cost is written off by the end of year 4.'],
    hints: ['Average over 4 years, and then over 5.'],
    working: '4 years: ₹ 2,40,000 ÷ 4 = ₹ 60,000. 5 years: ₹ 2,60,000 ÷ 5 = ₹ 52,000.',
    explanation: 'The average falls, though the owners gain ₹ 20,000 more. An average can punish a good extra year.',
    choices: [
      ['Both rise, as there is more profit', 'Took a higher total for a higher average.', 'The extra year is below the average, so it pulls the average down.', 'key'],
      ['Both fall, as year 5 is a weak year', 'Took a lower average for a loss.', 'A profit of ₹ 20,000 without new investment is a gain.'],
      ['The average rises, and the gain falls', 'Turned both effects round.', 'The average goes from ₹ 60,000 to ₹ 52,000, and total profit goes up.'],
      'The average falls, and the gain rises',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company accepts projects with an accounting rate of return of 15% or more on the initial investment. A 10-year project has equal cash flows after tax of ₹ 2,50,000 a year. It costs ₹ 10,00,000 and has no end value. At the cost of capital of 14%, the annuity factor is 5.216. What do the rule and NPV say?',
    conventions: ['Depreciation is by equal amounts.'],
    hints: ['Take depreciation off the cash flow to reach the profit.'],
    working: 'Profit: ₹ 2,50,000 − ₹ 1,00,000 = ₹ 1,50,000, or 15% of ₹ 10,00,000. NPV: ₹ 2,50,000 × 5.216 − ₹ 10,00,000 = ₹ 3,04,000.',
    explanation: 'Both accept it. The rate is just 15%, and the NPV is ₹ 3,04,000.',
    choices: [
      ['The rule rejects it at 10%, and NPV accepts it', 'Took the depreciation for the profit.', 'Depreciation is ₹ 1,00,000. The profit is what is left: ₹ 1,50,000.', 'key'],
      ['The rule accepts it at 25%, and NPV rejects it', 'Used the cash flow as the profit.', 'Also, the inflows are worth ₹ 13,04,000 today, which is more than the outlay.'],
      'The rule accepts it at 15%, and so does NPV',
      ['The rule rejects it at 7.5%, and so does NPV', 'Halved the profit and not the investment.', 'On the initial investment, ₹ 1,50,000 is 15%.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Two machines each have equal yearly inflows and a payback of 5 years. Machine X lasts 25 years and machine Y lasts 6 years. The cost of capital is 12%. A trainee says that both have an IRR of about 20%, so both are good. What is the best reply?',
    hints: ['For which of the two is the reciprocal a fair guide?', 'How much more than its cost does Y bring in?'],
    working: 'X: the life is five times the payback, so 20% is close (the IRR is 19.8%). Y: the inflows are only 1.2 times the outlay (the IRR is 5.5%).',
    explanation: 'It holds for X only. Y recovers its cost and little more, and its IRR is below the cost of capital.',
    choices: [
      ['It holds for both, as the inflows are equal', 'Used one of the two conditions.', 'The life must also be at least twice the payback.', 'key'],
      'It holds for X, and Y falls short of 12%',
      ['It holds for Y, and X falls short of 12%', 'Took the short life as the better case.', 'The reciprocal is near the IRR when the inflows go on for long.'],
      ['It holds for neither, as payback does not discount', 'Rejected a useful shortcut.', 'For a long life and equal inflows the estimate is close.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: money back, and profit on the money'),
  cardsLevel(T, 2, 'Cards: payback, reciprocal and ARR'),
  questionLevel(T, 3, 'recognition', 'Which measure, and what moves it?', 10, 0.8, {
    templateIds: ['F19.which-measure-answers', 'F19.what-a-change-does-to-payback', 'F19.match-terms', 'F19.true-payback', 'F19.tf-average-profit'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F19.payback-with-equal-flows', 'F19.payback-in-years-and-months', 'F19.average-yearly-profit', 'F19.return-on-the-first-investment', 'F19.payback-reciprocal'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Later cash and the average investment', 8, 0.7, {
    templateIds: ['F19.cash-after-payback', 'F19.return-on-the-average-investment', 'F19.cash-needed-for-a-payback-limit'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Reading payback', 10, 0.7, {
    templateIds: ['F19.reading-payback', 'F19.how-far-the-reciprocal-is-out', 'F19.cash-after-payback', 'F19.cash-needed-for-a-payback-limit'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Reading the accounting rate', 8, 0.7, {
    templateIds: ['F19.three-statements-return', 'F19.what-a-change-does-to-the-return', 'F19.return-on-the-average-investment'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Payback period', definition: 'The time that a project’s cash inflows take to add up to its outlay.' },
  { term: 'Cut-off period', definition: 'The longest payback that a company accepts, set by its management.' },
  { term: 'Payback reciprocal', definition: 'One year’s cash inflow as a percentage of the outlay.' },
  { term: 'Payback profitability', definition: 'The cash that a project brings in after its outlay has been recovered.' },
  { term: 'Accounting rate of return', definition: 'The average yearly profit of a project as a percentage of the money invested in it; also called the average rate of return.' },
  { term: 'Initial investment', definition: 'All the money put into a project at its start, with installation and working capital.' },
  { term: 'Average investment', definition: 'The middle of the first and the last value of the assets, plus the working capital in the project.' },
  { term: 'End value', definition: 'What an asset is expected to fetch when the project is over; also called salvage or scrap value.' },
  { term: 'Traditional methods', definition: 'Ways of judging projects that leave out the time value of money, such as payback and the accounting rate of return.' },
  { term: 'Obsolescence', definition: 'The loss of usefulness of an asset because something better has come on the market.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M5',
    unitTitle: 'Capital budgeting',
    title: 'Payback and accounting rate of return',
    summary:
      'The two measures that do not discount. Payback with equal and with uneven inflows, its reciprocal, and the cash that comes after it. The accounting rate of return on the initial and on the average investment, with its bases stated, and what each measure can and cannot tell.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
