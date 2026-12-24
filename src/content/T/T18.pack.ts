/**
 * T18 Simulation: the topic pack. What a simulation is, how random numbers stand for chances, a run for goods that
 * spoil, stock from day to day, two uncertain figures at once, and a counter by the clock.
 */
import { counterRun, drawn, expectedValue, freshRun, rangesOf } from '@/engine/operations/simulation';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { sharePicture } from './T18.drawing';

const T = 'T18';

const concepts: Concept[] = [
  { id: 'c1', title: 'A trial on paper', oneLiner: 'A model imitates a real process. It shows what a plan leads to, not which plan is best.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Random numbers for chances', oneLiner: 'A value with a chance of 15% gets 15 of the numbers from 00 to 99.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'A run and its average', oneLiner: 'A short run wanders. A long one comes near the expected value.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Goods that spoil', oneLiner: 'Sales are the smaller of demand and stock. All goods bought must be paid for.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Stock from day to day', oneLiner: 'What is left tonight opens tomorrow. Orders come after their lead time.', links: ['c4'] },
  { id: 'c6', title: 'Two uncertain figures at once', oneLiner: 'Two tables and two rows of random numbers, as for receipts and payments.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'A counter by the clock', oneLiner: 'Arrives, starts, ends. The start is the later of two times.', links: ['c6'] },
];

// ---------------------------------------------------------------- worked figures

/** A flower seller: garlands asked for in a day. */
export const DEMAND = [20, 30, 40, 50];
export const CHANCES = [15, 40, 30, 15];
export const NUMBERS = [43, 7, 91, 62, 28, 75];
export const RUN = drawn(DEMAND, CHANCES, NUMBERS);
export const AVERAGE = expectedValue(DEMAND, CHANCES);
const MONEY = { price: 10, cost: 6, scrap: 1 };
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const plan = (quantity: number) => {
  const days = freshRun(quantity, RUN, MONEY);
  return { quantity, sold: days.map((d) => d.sold), left: add(days.map((d) => d.left)), profit: add(days.map((d) => d.profit)) };
};
export const THIRTY = plan(30);
export const FORTY = plan(40);
/** Five callers at an enquiry desk: minutes since the one before, and minutes of service. */
export const GAPS = [4, 2, 9, 1, 3];
export const SERVICES = [5, 4, 3, 6, 2];
export const DESK = counterRun(GAPS, SERVICES);

const two = (n: number) => String(n).padStart(2, '0');
const ranges = rangesOf(CHANCES);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In another table, the chances from top to bottom are 10%, 25%, 30% and 35%. The first value gets the numbers 00 to 09. Which numbers does the third value get?',
    hints: ['How many numbers have the first two used up?'],
    working: '10 + 25 = 35 numbers are used up: 00 to 34. The next 30 numbers are 35 to 64.',
    explanation: '35 to 64. The range begins with the sum of the chances before it, and it ends one below the new sum of 65.',
    choices: [
      ['35 to 65', 'Let the range end with the new sum of the chances.', 'These would be 31 numbers. 65 belongs to the fourth value.', 'key'],
      ['00 to 29', 'Began every range with 00.', 'The numbers 00 to 34 are already given away.'],
      '35 to 64',
      ['36 to 65', 'Began the first range with 01.', 'The first range begins with 00.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `In the six days of the example, ${add(RUN)} garlands are asked for. A trainee says: “With 30 a day we buy 180, and more than that are asked for. So we sell all 180.” What is right?`,
    hints: ['Look at day 2.'],
    working: `Sold: ${THIRTY.sold.join(' + ')} = ${add(THIRTY.sold)}.`,
    explanation: `Only ${add(THIRTY.sold)} are sold. On day 2 just 20 are asked for, and the 10 left over are faded on day 3. Each day must be worked out alone.`,
    choices: [
      ['180, as demand is higher than supply', 'Compared the totals of the six days.', 'Garlands do not keep. A good day cannot make up for a bad one.', 'key'],
      [`${add(RUN)}, as many as are asked for`, 'Sold more than was there.', 'On no day can more than 30 be sold.'],
      `${add(THIRTY.sold)}, as 10 are left over on day 2`,
      ['207, six times the expected demand of 34.5', 'Took the long-run average for this run.', 'The six days are given by their random numbers.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const rupee = (n: number) => `₹ ${n}`;
const profitLine = (p: ReturnType<typeof plan>) =>
  `Sold ${p.sold.join(' + ')} = ${add(p.sold)}, left ${p.left}. Profit: ${add(p.sold)} × ₹ 10 + ${p.left} × ₹ 1 − ${6 * p.quantity} × ₹ 6 = **${rupee(p.profit)}**.`;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A trial that costs nothing**',
      'A pilot learns to land in a simulator. A mistake there breaks nothing. A manager can do the same with a plan: play it through on paper, day after day, and see what comes of it. This is a **simulation**.',
      '',
      'It is useful if a real trial would be costly or slow, or if a process is too involved for a formula. It has four steps:',
      '- **State the problem:** what is to be found out, and which plans are compared?',
      '- **Build the model:** the rules, the chances, the random numbers.',
      '- **Run it** for many days.',
      '- **Read and test the results:** do they fit what is known?',
      '',
      'A simulation **describes**. It shows what a plan leads to. It does not find the best plan by itself, and wrong chances give wrong results.',
      '',
      'If outcomes depend on chance, they are drawn with random numbers. This is the **Monte Carlo method**, named after a town with a casino.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: garlands',
    md: [
      'A flower seller has counted the garlands asked for in a day. How might the next six days go?',
      '',
      'There are 100 two-digit numbers, 00 to 99. Each stands for 1%. So a demand with a chance of 15% gets 15 of them. Add up the chances: each range begins with the sum **before** the row and ends **one below** the new sum.',
      '',
      `Now take six random numbers from a list: **${NUMBERS.map(two).join(', ')}**. 43 lies between 15 and 54, so day 1 has a demand of 30. In the same way: **${RUN.join(', ')}**.`,
      '',
      `The average of these six days is ${add(RUN)} ÷ 6 = ${add(RUN) / 6}. The **expected demand** is 20 × 15% + 30 × 40% + 40 × 30% + 50 × 15% = ${AVERAGE}. A short run wanders around this figure, and a long run comes near it.`,
    ].join('\n'),
    table: {
      caption: 'From chances to ranges',
      head: ['Demand', 'Chance', 'Added up', 'Random numbers'],
      rows: DEMAND.map((d, i) => [String(d), `${CHANCES[i]}%`, `${add(CHANCES.slice(0, i + 1))}%`, `${two(ranges[i]?.from ?? 0)} – ${two(ranges[i]?.to ?? 0)}`]),
    },
  },
  {
    type: 'diagram',
    svg: sharePicture(DEMAND, CHANCES, NUMBERS.slice(0, 3)),
    alt: `A bar of the numbers 00 to 99, cut into four parts: ${DEMAND.map((d, i) => `${two(ranges[i]?.from ?? 0)} to ${two(ranges[i]?.to ?? 0)} for a demand of ${d}`).join(', ')}. Arrows show the first three draws: 43 falls on 30, 07 on 20 and 91 on 50.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Comparing two plans over the same six days',
    steps: [
      { title: 'The rules', md: 'A garland costs ₹ 6 and is sold at ₹ 10. In the evening, what is left goes at ₹ 1. The seller buys the same number each morning.' },
      { title: 'Plan A: 30 a day', md: profitLine(THIRTY) },
      { title: 'Plan B: 40 a day', md: profitLine(FORTY) },
      { title: 'Reading', md: `Plan A is better by ${rupee(THIRTY.profit - FORTY.profit)} in these days. Both plans were given the **same** random numbers, so the difference is not luck between two runs. Still, six days are few. A real study would run for hundreds.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: `A counter by the clock: minutes between arrivals ${GAPS.join(', ')}, minutes of service ${SERVICES.join(', ')}`,
      head: ['Caller', 'Arrives', 'Starts', 'Ends', 'Waits', 'Desk idle before'],
      rows: DESK.map((v, i) => [String(i + 1), ...[v.arrive, v.start, v.end, v.wait, v.idle].map(String)]),
    },
  },
  {
    type: 'text',
    md: [
      '**Reading the table of the counter**',
      `A service starts at the **later** of two times: the caller has come, and the one before has gone. The five wait for ${add(DESK.map((v) => v.wait))} minutes in all, ${add(DESK.map((v) => v.wait)) / 5} on average. The run lasts ${DESK.at(-1)?.end} minutes, so ${add(DESK.map((v) => v.wait))} ÷ ${DESK.at(-1)?.end} = ${Math.round((add(DESK.map((v) => v.wait)) / (DESK.at(-1)?.end ?? 1)) * 100) / 100} callers are waiting on average. The desk is idle for ${add(DESK.map((v) => v.idle))} minutes. Check: the last service ends at ${DESK.at(-1)?.end}, and the services take ${add(SERVICES)}.`,
      '',
      '**Stock that keeps**',
      '- Opening stock = closing stock of the day before + delivery.',
      '- Sales = the smaller of opening stock and demand. The rest is a shortage. The stock never falls below nil.',
      '- An order counts when it is given, and the goods come after the **lead time**. Read the rule closely: does it allow a second order while one is on its way? Some rules add the goods on their way to the stock before they compare it with the level.',
      '',
      '**Two uncertain figures**',
      'Receipts and payments, supply and demand, arrivals and services: each has its own table and its own row of random numbers. For cash, carry the balance from week to week. The lowest balance shows the credit that is needed, not the last one.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply use the average demand?**',
      `With 34.5 garlands asked for on average, one could buy 34 or 35 every day and expect to sell nearly all. But on days with a demand of 20, many are left, and on days with 50 people are sent away. The two do not cancel out.`,
      'Averages hide the ups and downs, and it is the ups and downs that cost money. A simulation keeps them.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Simulation', 'Imitating a real process with a model and watching what happens. It describes the effect of a plan and does not find the best one by itself.', 'Playing 200 days of a shop through with 30 and with 40 loaves.', 'Expecting it to name the best of all plans.'),
  card('c1', 'Four steps of a simulation', 'State the problem, build the model, run it, read and test the results.', 'Question, rules and chances, 500 days, averages.', 'Running the model before the rules are fixed.'),
  card('c1', 'Monte Carlo simulation', 'A simulation in which outcomes that depend on chance are drawn with random numbers, in line with their chances.', 'The number 43 stands for a demand of 30.', 'Choosing numbers that “look typical”.'),
  card('c1', 'When is simulation a good tool?', 'If a real trial is costly, slow or dangerous, or if no formula fits the process.', 'A third runway, or a hospital with several departments.', 'Using it where a simple formula gives the exact answer.'),
  card('c2', 'How are two-digit random numbers shared out?', 'A chance of p% gets p of the numbers 00 to 99. Each range begins with the sum of the chances before it and ends one below the new sum.', '15% and then 40%: 00 – 14 and 15 – 54.', 'Letting the first range end with 15.'),
  card('c2', 'How are random numbers drawn for a record of 50 days?', 'Divide the days of each value by 50 to get its chance. Then share out the numbers.', '10 of 50 days are 20%: 20 numbers.', 'Giving a value 10 numbers because it came up on 10 days.'),
  card('c3', 'Expected value of a demand', 'The sum of each value times its chance.', '20 × 15% + 30 × 40% + 40 × 30% + 50 × 15% = 34.5.', 'Taking the plain average of the values.'),
  card('c3', 'Why does the average of a run differ from the expected value?', 'A run is a sample. The shorter it is, the more it can wander.', 'Six days average 35, the expected value is 34.5.', 'Looking for a mistake where there is only chance.'),
  card('c4', 'Sales on a day in a simulation', 'The smaller of demand and goods on hand.', 'Stock 30, demand 50: 30 sold, 20 not supplied.', 'Letting sales equal demand.'),
  card('c4', 'Profit of a day with goods that spoil', 'Sold × price + left over × scrap price − all goods bought × cost, less loss of goodwill if it is counted.', '20 × ₹ 10 + 10 × ₹ 1 − 30 × ₹ 6 = ₹ 30.', 'Taking off only the cost of what was sold.'),
  card('c5', 'Opening stock of a day', 'Closing stock of the day before plus what is delivered in the morning.', '7 left, 25 delivered: 32.', 'Beginning each day with the same stock.'),
  card('c5', 'Lead time in a stock simulation', 'The time between order and delivery. Until the delivery comes, the shop lives on what it has.', 'Ordered on the evening of day 2, delivered on the morning of day 4.', 'Adding the goods on the day of the order.'),
  card('c5', 'What does a stock rule cost?', 'Keeping the stock, giving orders, and shortages. Add all three over the run.', '₹ 56 + ₹ 120 + ₹ 20 = ₹ 196.', 'Leaving out the shortages, as no bill comes for them.'),
  card('c5', 'Stock on hand and on order', 'Some rules compare the level with the stock plus the goods on their way. Then a second order can follow before the first has come.', 'Level 15, stock 6, on its way 8: together 14, so order.', 'Looking at the stock alone and ordering too often.'),
  card('c6', 'Two uncertain figures in one simulation', 'Each has its own table of ranges and its own random numbers.', 'Receipts: 43. Payments: 07.', 'Using one number for both.'),
  card('c6', 'What does the lowest cash balance of a run show?', 'If it is below nil, the credit that the firm needs.', 'Balances 20, −30, 10: a credit of 30.', 'Looking only at the balance at the end.'),
  card('c7', 'When does a service start in a simulated queue?', 'At the later of two times: the arrival, and the end of the service before.', 'Arrives at 6, the desk is free at 9: starts at 9.', 'Starting each service at the arrival.'),
  card('c7', 'Waiting time and idle time in a simulated queue', 'Wait = start − arrival. Idle time = start − end of the service before.', 'Arrives 15, the one before ended at 13: wait 0, idle 2.', 'Taking the wait of one for the idle time of the other.'),
  card('c7', 'Average number waiting in a run', 'All minutes of waiting ÷ length of the run in minutes.', '10 ÷ 26 = 0.38.', 'Dividing by the number of people. This gives the average wait.'),
  card('c7', 'Check on the idle time of a server', 'End of the last service − sum of all services.', '26 − 20 = 6 minutes.', 'Leaving out the wait for the first arrival.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'For which of these questions is a simulation the best tool?',
    hints: ['Where does chance play a part, and where is there no simple formula?'],
    working: 'Three of the questions have an exact answer by a sum or a known rule. Only one has chance in it, and several steps.',
    explanation: 'How long patients wait if they come at irregular times and pass three rooms. No simple formula fits this, and a trial in the real clinic would be slow and costly.',
    choices: [
      ['Which order of five jobs on two machines takes the least time', 'Took a problem with a known rule.', 'Johnson’s rule finds the best order exactly. A simulation would only try some orders.', 'key'],
      ['What 40 loaves cost at ₹ 6 each', 'Took a plain sum.', 'Nothing is uncertain here: 40 × ₹ 6.'],
      'How long patients wait who come at irregular times and pass three rooms',
      ['How many days 600 units last if just 50 are used every day', 'Took a division.', 'Use is the same every day, so the answer is certain: 12 days.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Three outcomes have chances of 12.5%, 37.5% and 50%. A trainee uses two-digit numbers: 00 to 12, 13 to 49 and 50 to 99. What do you advise?',
    hints: ['How many numbers does the first outcome get?'],
    working: '00 to 12 are 13 numbers, so 13% in place of 12.5%. With three digits: 125, 375 and 500 of 1,000 numbers.',
    explanation: 'Use three-digit numbers: 000 to 124, 125 to 499 and 500 to 999. Then each outcome gets just its share.',
    choices: [
      ['Leave it, as the ranges are free of gaps', 'Checked the gaps but not the shares.', 'The first outcome comes up in 13% of the cases, not in 12.5%.', 'key'],
      ['Let the first range end with 13', 'Moved further away from the right share.', '00 to 13 would be 14 numbers.'],
      ['Give each outcome a third of the numbers', 'Forgot the chances.', 'The share of the numbers must equal the chance.'],
      'Use three-digit numbers, 000 to 124 for the first outcome',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Two trainees simulate the same demand for ten days, each with random numbers of their own. The expected demand is 35. One finds an average of 31, the other 38. Who has made a mistake?',
    hints: ['What would you expect from ten throws of a die?'],
    working: 'A run of ten days is a small sample. Averages of 31 and 38 can both come from a correct run.',
    explanation: 'Perhaps neither. In so short a run the average can lie well away from 35. Longer runs would bring both nearer to it.',
    choices: [
      ['Both, as a correct run gives 35', 'Took the expected value for a sure result.', 'Only a very long run comes near the expected value.', 'key'],
      ['The first, as 31 is further away from 35', 'Judged by the distance.', 'The distance alone proves nothing after ten days.'],
      'Perhaps neither, as ten days are few',
      ['The second, as an average cannot be above the expected value', 'Took the expected value for an upper limit.', 'Runs can lie on both sides of it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A shop tests two stock rules. It simulates rule A for ten days with one set of random numbers and rule B for ten other days with another set. Rule B is cheaper by ₹ 200. What should the shop do?',
    hints: ['Could the days have been easier for rule B?'],
    working: 'The difference may come from the rule or from the days. With the same demand for both, only the rule differs.',
    explanation: 'Repeat both over the same random numbers and for more days. As it stands, rule B may only have had the easier days.',
    choices: [
      ['Choose rule B, as the numbers were random for both', 'Took random numbers for equal days.', 'Random days are not equal days. In a short run, one rule may have had more busy days than the other.', 'key'],
      ['Choose rule A, as the first test is the safer one', 'Judged by the order of the tests.', 'The order of the tests says nothing about the rules.'],
      ['Give up, as simulation cannot compare rules', 'Expected too little of the method.', 'To compare plans is what simulation is made for.'],
      'Repeat both with the same numbers and more days',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Three people come to a counter at 9:00, 9:04 and 9:05. Their services take 6, 5 and 3 minutes. The counter opens at 9:00 and serves one after the other. When does the third service begin?',
    hints: ['When does the second one begin?'],
    working: 'First: 9:00 to 9:06. Second: comes at 9:04, starts at 9:06, ends at 9:11. Third: comes at 9:05, starts at 9:11.',
    explanation: 'At 9:11. The second service begins two minutes late, and this delay is passed on to the third.',
    choices: [
      ['At 9:09, when the second has had 5 minutes', 'Let the second service begin at the arrival.', 'At 9:04 the counter was still busy with the first one, until 9:06.', 'key'],
      'At 9:11, when the second service ends',
      ['At 9:05, when the third person comes', 'Started the service at the arrival.', 'Two others come before, and the counter is busy.'],
      ['At 9:14, after three services', 'Counted the third service too.', '9:14 is the time at which the third service ends.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: six days in six numbers'),
  cardsLevel(T, 2, 'Cards: ranges, runs and clocks'),
  questionLevel(T, 3, 'recognition', 'Steps and ranges', 10, 0.8, {
    templateIds: ['T18.name-the-step', 'T18.true-about-simulation', 'T18.range-of-a-value', 'T18.value-of-a-random-number'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'From numbers to demand', 10, 0.7, {
    templateIds: ['T18.value-of-a-random-number', 'T18.expected-demand', 'T18.average-of-a-run', 'T18.range-from-past-records'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Day by day', 8, 0.7, {
    templateIds: ['T18.customers-sent-away', 'T18.stock-after-a-run', 'T18.waiting-time-in-a-run', 'T18.tf-random-numbers'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Cash, stock and queues', 10, 0.7, {
    templateIds: ['T18.cash-after-a-run', 'T18.average-balance-in-a-run', 'T18.stock-after-a-run', 'T18.waiting-time-in-a-run', 'T18.true-about-random-numbers'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'What does the plan bring?', 10, 0.7, {
    templateIds: ['T18.profit-of-a-run', 'T18.best-quantity-in-a-run', 'T18.cost-of-a-stock-rule', 'T18.rule-that-counts-goods-on-order', 'T18.average-queue-in-a-run', 'T18.credit-needed-in-a-run', 'T18.idle-server-in-a-run'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Simulation', definition: 'Imitating a real process with a model in order to see how it behaves.' },
  { term: 'Model', definition: 'The rules and chances by which the process is imitated.' },
  { term: 'Monte Carlo method', definition: 'Simulation in which chance outcomes are drawn with random numbers.' },
  { term: 'Random number', definition: 'A number drawn so that each of 00 to 99 is equally likely, whatever came before.' },
  { term: 'Cumulative chance', definition: 'The chance of a value added to the chances of all values before it.' },
  { term: 'Range of random numbers', definition: 'The numbers that stand for one value.' },
  { term: 'Run', definition: 'One series of simulated days, weeks or customers.' },
  { term: 'Expected value', definition: 'The average in the long run: each value times its chance, added up.' },
  { term: 'Lead time', definition: 'The time between giving an order and receiving the goods.' },
  { term: 'Reorder level', definition: 'The stock at which a new order is given.' },
  { term: 'Loss of goodwill', definition: 'The cost put on customers who are sent away and may not return.' },
  { term: 'Scrap price', definition: 'What unsold goods still bring at the end of the day.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Simulation',
    summary:
      'What simulation can and cannot do; random numbers shared out by chance; demand, sales and profit for goods that spoil; stock with reorder rules; cash with uncertain receipts and payments; and a counter worked by the clock.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
