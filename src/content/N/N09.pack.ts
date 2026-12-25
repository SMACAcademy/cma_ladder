/**
 * N09 Simulation: the topic pack. It goes on where T18 of Paper 9 ends: how random numbers are made, two events that
 * work together, policies on the same numbers with work carried over, projects, cash with a loan, and enough runs.
 */
import { drawn, expectedValue } from '@/engine/operations/simulation';
import { carried, cashAtFloor, collections, residues } from '@/engine/operations/trials';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { profitPicture, type Bar } from './N09.drawing';

const T = 'N09';

const concepts: Concept[] = [
  { id: 'c1', title: 'Kinds of simulation', oneLiner: 'A model of things or of figures, with or without chance, for a moment or over time.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Making random numbers', oneLiner: 'A rule and a seed: the remainder of each division is the next number.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Two chances that work together', oneLiner: 'Each event has its own table and its own numbers. The result is a whole range of profits.', links: ['c2', 'c4', 'c7'] },
  { id: 'c4', title: 'Policies on the same numbers', oneLiner: 'Give each policy the same days, and carry over what waits.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Simulating a project', oneLiner: 'In each run the longest path counts. So the average end is later than the plan.', links: ['c3'] },
  { id: 'c6', title: 'Simulating a cash budget', oneLiner: 'Sales are drawn, but customers pay later. A loan fills the gap and costs interest.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'How many runs are enough?', oneLiner: 'Half the error needs four times the runs. No number of runs mends a wrong model.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- worked figures

/** Deepa Jams: jars sold in a week, and cost of a jar. */
export const JARS = { values: [100, 200, 300], chances: [25, 50, 25], numbers: [62, 18, 91, 45, 7] };
export const COST = { values: [40, 50], chances: [60, 40], numbers: [33, 85, 71, 12, 64] };
export const PRICE = 70;
export const FIXED = 3500;
export const WEEKS = drawn(JARS.values, JARS.chances, JARS.numbers).map((u, i) => {
  const c = drawn(COST.values, COST.chances, COST.numbers)[i] as number;
  return { u, c, profit: u * (PRICE - c) - FIXED };
});
export const LONG_RUN = expectedValue(JARS.values, JARS.chances) * (PRICE - expectedValue(COST.values, COST.chances)) - FIXED;
/** Every pair of values with its joint chance; equal profits are put together. */
export const BARS: Bar[] = [...JARS.values.flatMap((u, i) => COST.values.map((c, j) => ({ profit: u * (PRICE - c) - FIXED, chance: ((JARS.chances[i] as number) * (COST.chances[j] as number)) / 100 })))
  .reduce((m, b) => m.set(b.profit, (m.get(b.profit) ?? 0) + b.chance), new Map<number, number>())]
  .map(([profit, chance]) => ({ profit, chance })).sort((a, b) => a.profit - b.profit);
/** A garage: buses that come in, with five and with six places a day. */
export const BUSES = [4, 7, 5, 3, 6];
export const FIVE = carried([5, 5, 5, 5, 5], BUSES);
export const SIX = carried([6, 6, 6, 6, 6], BUSES);
/** Sales of 300, 150 and 250 after 200, in ₹ thousand; 60% are paid at once and 40% a month later. */
export const RECEIPTS = collections([300, 150, 250], [60, 40], [200]).map((x) => x * 1000);
export const PAYMENTS = [300000, 240000, 190000];
export const CASH = cashAtFloor(50000, RECEIPTS.map((r, i) => r - (PAYMENTS[i] as number)), 30000, 1);
export const STRING = residues({ a: 5, b: 3, m: 16 }, 7, 4);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const rs = (n: number) => formatRupees(n);
const money = (n: number) => (n < 0 ? `loss of ${rs(-n)}` : rs(n));
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In week 6 of Deepa Jams, the random number for the jars is 80 and the one for the cost of a jar 59. What is the profit of this week?',
    hints: ['80 lies in the range of 300 jars. Which cost does 59 stand for?'],
    working: '80 stands for 300 jars. 59 is the last number of ₹ 40. Profit: 300 × (₹ 70 − ₹ 40) − ₹ 3,500 = ₹ 5,500.',
    explanation: '₹ 5,500, the best week that is possible: many jars at the lower cost.',
    choices: [
      ['₹ 9,000', 'Forgot the fixed costs.', 'The fixed costs of ₹ 3,500 come up in each week.', 'key'],
      '₹ 5,500',
      ['₹ 2,500', 'Took ₹ 50 for the cost of a jar.', 'The numbers 00 to 59 belong to ₹ 40. The range of ₹ 50 begins with 60.'],
      ['₹ 1,700', 'Gave the average of the long run.', 'The question asks for one week with its own random numbers.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The stage builder of the example buys a better machine for the platform. Now B always takes 12 days, and C still takes 10 or 14 days with equal chances. How long does the job take on average?',
    hints: ['What is the longer of B and C if C takes 10 days? And if it takes 14?'],
    working: 'C = 10: 4 + 12 + 3 = 19 days. C = 14: 4 + 14 + 3 = 21 days. Average: 20 days.',
    explanation: '20 days, as before. The average duration of B is still 12 days, and C holds up the job in half of the runs.',
    choices: [
      ['19 days, as both take 12 days on average', 'Put the averages into the plan.', 'If C takes 14 days, the job ends later. If it takes 10, B still needs 12.', 'key'],
      ['21 days, as C may take 14 days', 'Took the worst case for the average.', 'In half of the runs, C takes only 10 days.'],
      '20 days, half of the runs 19 and half 21',
      ['31 days, with B and C added up', 'Put side-by-side work in a row.', 'B and C run at the same time.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What is simulated, and with what?**',
      'The simulation topic of Paper 9 played single plans through with given random numbers. Now several chances work together, and you must judge the result.',
      '',
      '**Kinds of simulation**',
      '- **Analogue:** a physical model, such as a traffic park for children or a model harbour in a water tank.',
      '- **Computer:** a model in figures. If chance plays a part, it is called **probabilistic** and uses the Monte Carlo method. Without chance, it is **deterministic**.',
      '- A **static** model looks at one moment. A **dynamic** one follows a system over time and carries stock, queues or cash forward.',
      '',
      '**The work:** define the problem, collect data, write the model, **validate** it against the real system, run it, read the results, report them.',
      '',
      '**Where random numbers come from**',
      `A computer uses a rule and a first number, the **seed**. In the **residue method** (congruence method), each new number is the remainder of a division. Take (5 × last number + 3) ÷ 16 and the seed 7. 5 × 7 + 3 = 38 = 2 × 16 + 6, so the first number is 6. The string goes on with ${STRING.slice(1).join(', ')}.`,
      'With a constant added, the rule is of the **mixed** type. Without it, the type is **multiplicative**. If the last number is not multiplied, the type is **additive**. Such numbers are called pseudo-random: they follow a rule but look like chance. A poor rule repeats itself early. (2 × last number) ÷ 10 with the seed 1 gives 2, 4, 8, 6 and then 2 again.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: jars and their cost',
    md: [
      `Deepa Jams sells jam at ${rs(PRICE)} a jar. Fixed costs are ${rs(FIXED)} a week. Two things are uncertain:`,
      '- Jars sold in a week: 100 (25%), 200 (50%) or 300 (25%). Ranges: 00 – 24, 25 – 74, 75 – 99.',
      '- Cost of a jar: ₹ 40 (60%) or ₹ 50 (40%). Ranges: 00 – 59, 60 – 99.',
      '',
      `Each event gets **its own** random numbers. Week 1: 62 stands for 200 jars and 33 for ₹ 40. Profit: 200 × (₹ 70 − ₹ 40) − ₹ 3,500 = ${rs(WEEKS[0]?.profit ?? 0)}.`,
      '',
      `The five weeks bring ${rs(add(WEEKS.map((w) => w.profit)))} in all, or **${rs(add(WEEKS.map((w) => w.profit)) / 5)}** a week. In the long run, 200 jars at an expected cost of ₹ 44 bring 200 × ₹ 26 − ₹ 3,500 = **${rs(LONG_RUN)}** a week. Five weeks are too few to come near it.`,
    ].join('\n'),
    table: {
      caption: 'Five simulated weeks',
      head: ['Week', 'Number', 'Jars', 'Number', 'Cost of a jar', 'Profit'],
      rows: WEEKS.map((w, i) => [String(i + 1), String(JARS.numbers[i]).padStart(2, '0'), String(w.u), String(COST.numbers[i]).padStart(2, '0'), rs(w.c), money(w.profit)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: profitPicture(BARS, LONG_RUN),
    alt: `Bars for the weekly profits of Deepa Jams: ${BARS.map((b) => `${money(b.profit)} with ${b.chance}%`).join(', ')}. The two bars of the losses are open and add up to 25%. A line marks the average of ${rs(LONG_RUN)}.`,
  },
  {
    type: 'steps',
    title: 'Comparing two policies on the same days',
    steps: [
      { title: 'The question', md: `A bus garage can keep 5 or 6 service places. A place costs ₹ 400 a day and serves one bus a day. A bus that must wait overnight costs ₹ 300. In five drawn days, ${BUSES.join(', ')} buses come in.` },
      { title: 'Carry over what waits', md: `With 5 places, ${FIVE.map((d) => d.left).join(', ')} buses wait in the evenings. On day 3, 5 new buses meet 2 that wait, so the day has 7 to do. If you look at each day alone, you miss this.` },
      { title: 'Cost of 5 places', md: `25 × ₹ 400 + ${add(FIVE.map((d) => d.left))} × ₹ 300 = **₹ 11,500**` },
      { title: 'Cost of 6 places', md: `${SIX.map((d) => d.left).join(', ')} buses wait. 30 × ₹ 400 + ${add(SIX.map((d) => d.left))} × ₹ 300 = **₹ 12,300**` },
      { title: 'Reading', md: 'In these days, 5 places are cheaper by ₹ 800. Both policies met the **same** buses, so the gap is not luck between two runs. Whether it holds, only many more days can tell. And nobody has tried 4 or 7 places: a simulation judges what it is given.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**A project: the longer path counts**',
      'A builder sets up a festival stage. A takes 4 days. Then B and C run side by side, each 10 or 14 days with equal chances. D takes 3 days and waits for both. With averages, the plan says 4 + 12 + 3 = **19 days**.',
      '',
      'Now simulate. D waits for the **longer** of B and C. Only if both take 10 days, in 25% of the runs, does the job end after 17 days. In the other 75% it takes 21. The average is 25% × 17 + 75% × 21 = **20 days**. A plan made of averages is too hopeful wherever paths meet.',
      'Count how often the contract date is missed, and take a penalty **run by run**. An early run does not pay for a late one.',
      '',
      '**How many runs?**',
      'The average of a few runs depends on luck. Its usual error is the spread of the single runs divided by the **square root** of their number:',
      '**standard error = standard deviation ÷ √runs**',
      'The weekly profit of Deepa Jams has a standard deviation of about ₹ 2,112. After 100 runs, the average is known to within about ₹ 211. After 400 runs, it is about ₹ 106. **Half the error needs four times the runs.**',
      'More runs do **not** make a single week safer: 25% of the weeks still end in a loss. And they do not mend a wrong model. If the chances are wrong, you only get a very exact wrong answer.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: sales are not receipts',
    md: [
      'Draw the sales, then ask when the customers pay. Say 60% pay in the same month and 40% a month later. Sales were ₹ 2,00,000, and the next three months are drawn as ₹ 3,00,000, ₹ 1,50,000 and ₹ 2,50,000.',
      'Receipts of month 1: 60% × ₹ 3,00,000 + 40% × ₹ 2,00,000 = ₹ 2,60,000. Months 2 and 3 bring ₹ 2,10,000 each.',
      '',
      'The firm keeps at least ₹ 30,000 in the bank. It borrows what is missing and pays back what is left over. Interest is 1% a month on the loan at the **start** of the month, rounded to whole rupees in the table.',
      'Month 1: ₹ 50,000 + ₹ 2,60,000 − ₹ 3,00,000 = ₹ 10,000, so ₹ 20,000 are borrowed.',
    ].join('\n'),
    table: {
      caption: 'Cash kept at ₹ 30,000 by a loan',
      head: ['Month', 'Start', 'Receipts', 'Payments', 'Interest', 'Loan taken or paid back', 'Loan'],
      rows: CASH.map((m, i) => [String(i + 1), rs(m.opening), rs(RECEIPTS[i] as number), rs(PAYMENTS[i] as number), rs(m.interest), m.borrowed > 0 ? `+ ${rs(m.borrowed)}` : `− ${rs(m.repaid)}`, rs(m.loan)]),
    },
  },
  {
    type: 'why',
    md: [
      '**Why simulate if the average can be worked out?**',
      'For Deepa Jams, a line of figures gave the average of ₹ 1,700. But the average does not say that one week in four ends in a loss.',
      'And once work waits, paths meet or a loan must be paid back, the average of the result is no longer the result of the averages. Then playing it through is the honest way.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Analogue simulation', 'A physical model takes the place of the real thing.', 'A model harbour in a water tank.', 'Calling a test in the real market an analogue simulation.'),
  card('c1', 'Computer simulation', 'A model in figures that a computer runs through.', 'Buses at a garage, drawn day by day.', 'Thinking that it must contain chance.'),
  card('c1', 'Deterministic and probabilistic models', 'Deterministic: fixed relations and no chance. Probabilistic: at least one figure is drawn by chance.', 'Loan balance by formula; jars sold by random number.', 'Mixing this up with static and dynamic.'),
  card('c1', 'Static and dynamic models', 'Static: one moment, without time. Dynamic: the system changes over time, and things are carried forward.', 'Profit of one tender; cash of twelve months.', 'Calling every computer model dynamic.'),
  card('c1', 'Validation of a simulation model', 'Comparing its results with what is known about the real system.', 'The model shows 3 waiting trucks, the yard has 9: look for the mistake.', 'Running it again with the same numbers.'),
  card('c2', 'Residue method for random numbers', 'Next number = remainder of (a × last number + b) ÷ m. It is also called the congruence method.', '(5 × 7 + 3) ÷ 16 leaves 6.', 'Taking the result of the division and not the remainder.'),
  card('c2', 'Seed', 'The number with which the string of random numbers starts. The same seed gives the same string.', 'Seed 7: 6, 1, 8, 11, …', 'Counting the seed as a drawn number.'),
  card('c2', 'Mixed, additive and multiplicative type', 'Mixed: multiply and add. Additive: only add. Multiplicative: only multiply. Then divide and take the remainder.', '5r + 3; r + 3; 5r.', 'Leaving out the division.'),
  card('c2', 'Pseudo-random numbers', 'Numbers made by a fixed rule that pass the tests for chance.', 'The random numbers of a spreadsheet.', 'Taking them for useless because they can be repeated.'),
  card('c2', 'When are random numbers with three digits needed?', 'When a chance is not a whole per cent. 000 to 999 give 1,000 numbers, and 1% is worth 10 of them.', '12.5%: 000 to 124.', 'Rounding 12.5% to 13 numbers.'),
  card('c3', 'Two events in one simulation', 'Each has its own table, its own ranges and its own random numbers.', '62 for the jars, 33 for the cost.', 'Using one number for both events.'),
  card('c3', 'Events that depend on each other in a simulation', 'They must not be drawn separately. The second table must follow from the first draw.', 'Rain: fewer guests and dearer tents on the same day.', 'Drawing them as if they were independent.'),
  card('c3', 'Profit distribution from many runs', 'The results sorted into classes. It shows the chance of a loss and not only the average.', 'Average ₹ 1,700, but a loss in 25% of the weeks.', 'Reporting only the average.'),
  card('c4', 'Why use the same random numbers for two policies?', 'Both then meet the same good and bad days. The gap comes from the policies and not from luck.', 'Five and six places for the same buses.', 'Drawing new numbers for the second policy.'),
  card('c4', 'Work that is carried over in a simulation', 'What waits + what comes in = work of the day. It uses capacity before anything is called unused.', '2 waiting + 5 new = 7 buses.', 'Adding up the shortages of single days.'),
  card('c5', 'Length of a project in one run', 'The longest path through the network with the drawn durations.', '4 + the longer of 10 and 14 + 3 = 21.', 'Adding up activities that run side by side.'),
  card('c5', 'Average end of a project against the plan with averages', 'The simulated average is later wherever paths meet, as the longer one counts each time.', 'Plan 19 days, simulated average 20.', 'Expecting delays and early ends to cancel out.'),
  card('c6', 'Drawn sales and cash receipts', 'Spread each month’s sales over the months in which customers pay.', '60% now + 40% of last month.', 'Entering the drawn sales as cash.'),
  card('c6', 'Loan in a simulated cash budget', 'Borrow if cash falls below the floor, pay back if it is above. Interest on the loan lowers the cash of the month.', 'Interest of ₹ 200 on ₹ 20,000 at 1%.', 'Adding up the loans and forgetting repayments.'),
  card('c7', 'Standard error of a simulated average', 'Standard deviation of the single runs ÷ square root of the number of runs.', '₹ 2,112 ÷ √100 = ₹ 211.', 'Dividing by the number of runs.'),
  card('c7', 'Runs needed for half the error', 'Four times as many. For a third of the error, nine times as many.', '100 runs → 400 runs.', 'Doubling the runs.'),
  card('c7', 'What more runs of a simulation cannot do', 'They cannot mend wrong chances, and they do not make a single result safer.', 'Still a loss in 25% of the weeks.', 'Taking a long run for a proof of the model.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A model of a railway canteen draws the guests of each quarter of an hour with random numbers and carries the queue forward. What kind of model is this?',
    hints: ['Two questions: is there chance, and does time run on?'],
    working: 'Random numbers: probabilistic. A queue carried forward: dynamic.',
    explanation: 'It is probabilistic, as chance decides about the guests, and dynamic, as the queue goes from one quarter of an hour to the next.',
    choices: [
      ['Probabilistic and static', 'Overlooked that time runs on.', 'The queue is carried forward, so the model follows the canteen over time.', 'key'],
      ['Deterministic and dynamic', 'Overlooked the random numbers.', 'A deterministic model gives the same guests each time, without any draw.'],
      'Probabilistic and dynamic',
      ['Analogue and static', 'Took a model in figures for a physical one.', 'Nothing is built. The guests exist in figures only.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A trainee uses the rule “remainder of (4 × last number) ÷ 12” with the seed 3 to draw the sales of 50 weeks. What will happen?',
    hints: ['Work out the first two numbers.'],
    working: '4 × 3 = 12, and 12 ÷ 12 leaves 0. Then 4 × 0 = 0, which leaves 0 again.',
    explanation: 'All numbers are 0, so all 50 weeks get the same sales. A rule must be tested before it is used.',
    choices: [
      ['The numbers run through 0 to 11 before they repeat', 'Took the modulus for the length of the string.', 'How long the string is depends on all parts of the rule and on the seed.', 'key'],
      ['The string becomes 12, 24, 36 and so on', 'Forgot the remainder.', 'After each multiplication, the number is divided by 12, and only the remainder counts.'],
      ['The numbers are fine, as the seed is not 0', 'Tested the seed only.', 'The first number is 0 already, and the rule never leaves it.'],
      'Every number is 0, so all weeks are alike',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A workshop can repair 10 pumps a day. In four simulated days, 13, 8, 9 and 12 pumps come in. A trainee adds up 3 + 2 and reports 5 pumps that could not be repaired. Unrepaired pumps wait for the next day. How many are waiting after day 4?',
    hints: ['On days 2 and 3, there is room for pumps that wait.'],
    working: 'Evenings: 3; 3 + 8 − 10 = 1; 1 + 9 − 10 = 0; 0 + 12 − 10 = 2.',
    explanation: 'Two pumps are waiting. The three of day 1 were repaired on days 2 and 3, where the trainee saw only unused room.',
    choices: [
      ['5 pumps, as the trainee says', 'Judged each day alone.', 'Days 2 and 3 have room for 2 and 1 more pumps, and the waiting ones fill it.', 'key'],
      '2 pumps',
      ['0 pumps, as 40 can be repaired in four days', 'Compared the wrong totals.', '42 pumps came in, so at least 2 must be left.'],
      ['3 pumps', 'Kept the pumps of day 1 to the end.', 'They were repaired on days 2 and 3.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a simulated cash budget, the average closing balance of month 6 is ₹ 90,000. In 180 of 1,000 runs, the balance falls below nil at some time before that. The firm has no bank limit. What should the treasurer report?',
    hints: ['Does an average pay the wages in a bad run?'],
    working: '180 ÷ 1,000 = 18% of the runs run out of cash.',
    explanation: 'The firm runs out of cash in about 18% of the cases. It should arrange a bank limit, although the average looks good.',
    choices: [
      ['Cash is safe, as ₹ 90,000 are left on average', 'Reported only the average.', 'Good runs lift the average. They do not help in the runs that end up without cash.', 'key'],
      ['The firm will lose ₹ 90,000 in 18% of the cases', 'Mixed the average with the share of bad runs.', 'The ₹ 90,000 are an average balance and not a loss.'],
      'There is a chance of about 18% of running out of cash',
      ['The model is wrong, as the balance cannot be below nil', 'Took a warning for a mistake.', 'A balance below nil shows how much credit would be needed.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A consultant offers to raise a simulation from 1,000 to 4,000 runs. The chances in the model come from a guess of the sales head. What do the extra runs bring?',
    hints: ['Which part of the uncertainty do more runs remove?'],
    working: 'Four times the runs halve the error that comes from luck. The guess stays as it is.',
    explanation: 'The average becomes twice as exact, but it is still the average of a guess. Better data would help more.',
    choices: [
      ['A result that is right, whatever the guess', 'Took many runs for good data.', 'The runs repeat what the model says. If the chances are wrong, so is the average.', 'key'],
      'Half the luck in the average, but no better chances',
      ['A fourth of the error in the average', 'Took error and runs for a simple proportion.', 'The error falls with the square root of the runs, so it is halved.'],
      ['Single results that lie closer together', 'Mixed up the average and the single run.', 'The spread of the single runs stays. Only the average is known better.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: jars, buses and a stage'),
  cardsLevel(T, 2, 'Cards: models, numbers and runs'),
  questionLevel(T, 3, 'recognition', 'Kinds of models and their numbers', 10, 0.8, {
    templateIds: ['N09.kind-of-trial', 'N09.true-about-models', 'N09.number-by-the-rule', 'N09.range-with-three-digits'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One run at a time', 10, 0.7, {
    templateIds: ['N09.profit-of-one-week', 'N09.days-of-one-project-run', 'N09.number-by-the-rule', 'N09.average-profit-of-five-weeks'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Waiting work and late money', 8, 0.7, {
    templateIds: ['N09.left-over-with-carry', 'N09.late-receipts-in-a-run', 'N09.chance-of-being-late', 'N09.tf-runs'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Reading results and the number of runs', 10, 0.7, {
    templateIds: ['N09.reading-the-results', 'N09.runs-for-a-smaller-error', 'N09.error-of-an-average', 'N09.chance-from-many-runs', 'N09.match-terms', 'N09.average-profit-of-five-weeks'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'complex', 'Policies, projects and loans', 10, 0.7, {
    templateIds: ['N09.string-that-repeats', 'N09.profit-in-the-long-run', 'N09.spare-capacity-with-carry', 'N09.cheapest-booking', 'N09.average-penalty-of-a-project', 'N09.loan-after-three-months', 'N09.three-statements-on-runs'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Analogue simulation', definition: 'A trial with a physical model of the real thing.' },
  { term: 'Deterministic model', definition: 'A model without chance: the same inputs always give the same result.' },
  { term: 'Probabilistic model', definition: 'A model in which at least one figure is drawn by chance.' },
  { term: 'Dynamic model', definition: 'A model that follows a system over time.' },
  { term: 'Residue method', definition: 'A way to make random numbers from the remainders of divisions. Also called the congruence method.' },
  { term: 'Seed', definition: 'The first number of the rule that makes random numbers.' },
  { term: 'Modulus', definition: 'The number by which the residue method divides.' },
  { term: 'Pseudo-random numbers', definition: 'Numbers from a fixed rule that behave like numbers of chance.' },
  { term: 'Run', definition: 'One pass through a model with its own random numbers. Also called a trial.' },
  { term: 'Profit distribution', definition: 'All simulated profits sorted by size, with the share of each class.' },
  { term: 'Carry-over', definition: 'Work that is not done on one day and waits for the next.' },
  { term: 'Standard error', definition: 'The usual error of an average, equal to the standard deviation divided by the square root of the number of runs.' },
  { term: 'Validation', definition: 'The test of a model against the real system.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M10',
    unitTitle: 'Simulation',
    title: 'Simulation',
    summary:
      'Kinds of simulation and how random numbers are made; two events that work together and the profits they bring; policies compared on the same numbers with work carried over; projects with paths that meet; cash budgets with late payers and a loan; and how many runs are enough.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
