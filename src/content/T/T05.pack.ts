/**
 * T05 Aggregate planning: the topic pack. Totals for the months of a year, ways to meet a peak, level output and
 * following demand, the costs that differ, working days and demand that waits.
 */
import { closingStocks, dailyRate, levelRate, openingNeeded, planCost, type Rates } from '@/engine/operations/aggregate';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T05';

const concepts: Concept[] = [
  { id: 'c1', title: 'What an aggregate plan settles', oneLiner: 'Output, staff and stock in total, month by month, for about a year.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Pure and mixed plans', oneLiner: 'One way to meet the swings of demand, or several together.', links: ['c4', 'c5'] },
  { id: 'c3', title: 'Ways to meet a peak', oneLiner: 'Hours, people, stock, other firms, waiting, or demand itself.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Level output', oneLiner: 'The same output in each period, while stock swings.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'Output that follows demand', oneLiner: 'Little stock, but each change of the rate costs money.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Costs that differ between plans', oneLiner: 'Changes, stock, shortages and extra prices. Equal costs drop out.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Working days and waiting customers', oneLiner: 'Think in days, and count units owed as a cost.', links: ['c4'] },
];

// ---------------------------------------------------------------- worked figures: a maker of raincoats

const n = (x: number) => x.toLocaleString('en-IN');
const rs = (x: number) => formatRupees(x);

export const DEMAND = [500, 700, 1300, 700];
export const BEFORE = 700;
export const RATES: Rates = { up: 20, down: 15, hold: 10 };
export const EVEN = levelRate(DEMAND);
const four = (x: number) => [x, x, x, x];
export const STOCKS = closingStocks(four(EVEN), DEMAND);
export const OPENING = openingNeeded(four(EVEN), DEMAND);
export const STOCKS2 = closingStocks(four(EVEN), DEMAND, OPENING);
export const LEVEL = planCost(four(EVEN), DEMAND, RATES, BEFORE, OPENING);
export const FOLLOW = planCost(DEMAND, DEMAND, RATES, BEFORE);
/** The mixed plan: 700 a quarter, and the 400 units of the peak beyond stock from a subcontractor. */
export const OWN = 700;
export const EXTRA = 12;
export const MIXED_STOCKS = [200, 200, 0, 0];
export const BOUGHT = 400;
export const MIXED = 400 * RATES.hold + BOUGHT * EXTRA;

export const DAYS = [16, 20, 24];
export const MONTHLY = [1000, 1250, 1350];
export const DAILY = dailyRate(MONTHLY, DAYS);

const steps = DEMAND.flatMap((d, i): [number, number][] => [[i, d], [i + 1, d]]);
const picture = lineChart({
  x: { from: 0, to: 4, ticks: [[0.5, 'Q1'], [1.5, 'Q2'], [2.5, 'Q3'], [3.5, 'Q4']], title: 'Quarter' },
  y: { from: 0, to: 1500, ticks: [[0, '0'], [500, '500'], [1000, '1,000'], [1500, '1,500']], title: 'Raincoats a quarter' },
  curves: [
    { points: steps, thick: true, name: { text: 'demand', at: [3.05, 1230] } },
    { points: [[0, EVEN], [4, EVEN]], dashed: true, name: { text: 'level output', at: [0.06, 850] } },
    { points: [[0, 0], [0, 0]], name: { text: 'stock grows', at: [0.12, 600] } },
    { points: [[0, 0], [0, 0]], name: { text: 'stock is used', at: [2.12, 1080] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The raincoat maker of the lesson now expects demand of 700, 500, 1,300 and 700 units: the same numbers, with the first two quarters exchanged. Output stays at 800. Is an opening stock still needed?',
    hints: ['Add up output less demand, quarter by quarter.'],
    working: 'After Q1: +100. After Q2: +400. After Q3: 400 + 800 − 1,300 = −100. After Q4: 0.',
    explanation: 'Yes, 100 units, just as before. Up to the end of Q3, 2,500 units are asked for and 2,400 are made. The order of the first two quarters does not matter for that.',
    choices: [
      ['No, as the first quarter now needs less than it makes', 'Looked at the first quarter only.', 'The gap opens in the third quarter.', 'key'],
      'Yes, of 100 units, as before',
      ['Yes, of 500 units', 'Took the third quarter by itself: 1,300 − 800.', 'Stock of 400 from the first half helps to cover it.'],
      ['Yes, of 300 units', 'Added the surplus of the second quarter.', 'A surplus lowers the need. The shortage at the deepest point is 100.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the lesson, holding a unit costs ₹ 10 a quarter. The rent for the store doubles this to ₹ 20. Which of the three plans suffers least?',
    hints: ['Which plan holds no stock?'],
    working: `Level: ${rs(2000)} + 1,000 × ₹ 20 = ${rs(22_000)}. Mixed: 400 × ₹ 20 + ${rs(4800)} = ${rs(12_800)}. Following demand: still ${rs(FOLLOW.total)}.`,
    explanation: 'Following demand costs the same as before, as it holds no stock. The mixed plan is still the cheapest of the three.',
    choices: [
      ['The level plan, as its output is even', 'Mixed up even output and even stock.', 'This plan holds the most stock, so it suffers most.', 'key'],
      ['The mixed plan, as it is the cheapest', 'Mixed up “cheapest” with “not touched”.', 'Its cost goes up by ₹ 4,000.'],
      'The plan that follows demand',
      ['None, as rent is a fixed cost', 'Went by a word.', 'The question says that holding a unit costs twice as much now.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const signed = (xs: readonly number[]) => xs.map((x) => (x < 0 ? `−${n(-x)}` : n(x))).join(', ');

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One year, many months, one plan**',
      'Think of a household that cooks for a wedding. The guests come on one day, but the cooking can start earlier. Some food keeps, some does not. Helpers can come for a day, or a caterer can take over a part. A works with a season asks the same questions.',
      '',
      '**What the plan settles**',
      '- It looks about **3 to 12 months** ahead.',
      '- It speaks of **totals**: all pumps together, or hours of work, if the products are too different to be added.',
      '- It takes buildings and large machines as given.',
      '- It says for each month or quarter: how much output, how many people, how much stock.',
      '',
      '**Steps:** forecast the demand; choose the common unit; list the ways of meeting demand and what they cost; draw up a few plans; compare them; choose one. Later, the totals are split into products and weeks. This is the **master production schedule**.',
      '',
      '**Ways to meet a peak**',
      '- overtime in busy months, idle hours in quiet ones,',
      '- more or fewer people, part-time staff,',
      '- stock from quiet months,',
      '- work given to a **subcontractor**,',
      '- customers who wait,',
      '- or a change in demand itself: lower prices out of season, or a second product with the opposite season.',
      '',
      'A plan that leans on one of these ways alone is a **pure plan**. With two or more ways together, it is a **mixed plan**.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Level output for a maker of raincoats',
    steps: [
      { title: 'Demand', md: `The four quarters need ${DEMAND.map(n).join(', ')} units, together **${n(EVEN * 4)}**. Output is ${n(BEFORE)} a quarter now.` },
      { title: 'Even output', md: `${n(EVEN * 4)} ÷ 4 = **${n(EVEN)} units** in each quarter. The staff follows from it: units × hours a unit ÷ hours that a worker gives in a quarter.` },
      { title: 'Follow the stock', md: `Without an opening stock, the quarters would end with ${signed(STOCKS)}. At the end of Q3, 100 customers would stand before an empty shelf.` },
      { title: 'Opening stock', md: `So **${n(OPENING)} units** must be there at the start. The quarters then end with ${signed(STOCKS2)} units.` },
      { title: 'Check the peak, not the average', md: 'Over the year, output equals demand. That is not enough. A plan has to work at the end of each quarter.' },
    ],
  },
  {
    type: 'diagram',
    svg: picture,
    alt: `Demand of the four quarters as steps: ${DEMAND.map(n).join(', ')}. A dashed line shows level output of ${n(EVEN)}. In Q1 and Q2 demand lies below the line, and stock grows. In Q3 it lies far above, and stock is used. In Q4 it lies a little below.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: three plans and their costs',
    md: [
      `Raising output costs ${rs(RATES.up)} for each unit more than in the quarter before, and cutting it ${rs(RATES.down)} for each unit less. Holding a unit costs ${rs(RATES.hold)} a quarter, on the stock at the end. All plans deliver the same goods, so only the costs that **differ** are counted.`,
      '',
      `**1. Level output.** One change, from ${n(BEFORE)} to ${n(EVEN)}: 100 × ${rs(RATES.up)} = ${rs(LEVEL.change)}. Stock: (${STOCKS2.map(n).join(' + ')}) × ${rs(RATES.hold)} = ${rs(LEVEL.hold)}. Together **${rs(LEVEL.total)}**.`,
      `**2. Following demand.** Output goes from 700 to 500, 700, 1,300 and 700. Up: 200 + 600 = 800 × ${rs(RATES.up)} = ${rs(16_000)}. Down: 200 + 600 = 800 × ${rs(RATES.down)} = ${rs(12_000)}. Together **${rs(FOLLOW.total)}**.`,
      `**3. A mixed plan.** Output stays at ${n(OWN)}. The 200 units left from Q1 are kept for the peak. In Q3, the works has 700 + 200 = 900 units, and a subcontractor delivers ${n(BOUGHT)} for ${rs(EXTRA)} more a unit. Stock: (200 + 200) × ${rs(RATES.hold)} = ${rs(4000)}. Extra price: ${rs(BOUGHT * EXTRA)}. Together **${rs(MIXED)}**.`,
      '',
      `The mixed plan wins by ${rs(LEVEL.total - MIXED)}. It uses each way only as far as it is cheap. This is often so, but not always. With dear subcontractors, it may turn round.`,
    ].join('\n'),
    table: {
      head: ['Quarter', 'Demand', 'Level output', 'Stock at the end', 'Mixed: own output', 'Mixed: bought'],
      rows: DEMAND.map((d, i) => [`Q${i + 1}`, n(d), n(EVEN), n(STOCKS2[i] as number), n(OWN), i === 2 ? n(BOUGHT) : '0']),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Two refinements**',
      `**Months are not equally long.** Say that three months have ${DAYS.join(', ')} working days and a demand of ${MONTHLY.map(n).join(', ')} units. An even rate means the same output **each day**: ${n(3600)} ÷ 60 = **${DAILY} units**. The first month then makes ${DAYS[0]} × ${DAILY} = ${n(960)}, and the last one ${n(1440)}.`,
      '**Some customers wait.** Then the stock may fall below nil for a time. Units owed are counted as well, at the cost of waiting: discounts, letters, lost goodwill. This rate is mostly higher than that of holding stock.',
      '',
      '**What stays out of the comparison?** Rent of the building, material at the same price, and wages that are paid under every plan. They make all totals larger by the same sum and cannot change the choice.',
      '',
      '**What the figures do not show:** people who are hired and sent away twice a year lose skill and trust. If two plans cost nearly the same, choose the steadier one.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is a mixture so often the cheapest?**',
      'You walk to a friend with a heavy bag. The first kilometre is easy, the third one is hard. So you walk one and take the bus for the rest. Each way of meeting demand is like that. The first units in stock wait a short time, the last ones for half a year. The first hours of overtime are easy, later ones are dear and tiring. A mixture takes the easy part of each.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Aggregate planning', 'Settling output, staff and stock in total for each month or quarter, about 3 to 12 months ahead.', '3,000 coolers of all models in March.', 'Listing single models. That is the master production schedule.'),
  card('c1', 'Common unit of an aggregate plan', 'One measure for all products: tonnes, litres, or hours of work if the products are very different.', 'Tables at 6 hours, chairs at 2 hours.', 'Adding tables and chairs as pieces.'),
  card('c1', 'From aggregate plan to master schedule', 'The total of a month is split into products and weeks. This is called disaggregation.', '9,000 heaters into models A, B and C for weeks 44 to 47.', 'Making the master schedule first.'),
  card('c2', 'Pure plan', 'Only one way takes up the swings of demand: stock alone, changes of staff alone, overtime alone or a subcontractor alone.', 'Even output, with stock for the peak and nothing else.', 'Calling a plan mixed because own output and bought units meet in it. The own output is even, so one way does all the work.'),
  card('c2', 'Mixed plan', 'Two or more ways together, each as far as it is cheap.', 'Some stock, some overtime, a subcontractor for the top of the peak.', 'Expecting it to be the cheapest in every case.'),
  card('c3', 'Ways on the side of supply', 'Overtime and idle time, hiring and lay-off, part-time staff, stock, subcontractors.', 'Lamp works: two hours more each day in October.', 'Forgetting that each way has a limit.'),
  card('c3', 'Ways on the side of demand', 'Prices and advertising that shift demand, products with opposite seasons, customers who wait.', 'Hotel rooms at half price in the rains.', 'Taking demand as something that cannot be moved.'),
  card('c3', 'How long may a unit wait before overtime is cheaper?', 'Extra cost of overtime ÷ cost of holding a unit for a month.', '₹ 40 ÷ ₹ 15 = 2.7, so up to 2 full months.', 'Comparing overtime with the cost of a single month of storing.'),
  card('c4', 'Even output of a quarter', '(Demand of the year + closing stock − opening stock) ÷ 4.', '(3,200 + 0 − 0) ÷ 4 = 800.', 'Leaving out the opening and closing stock.'),
  card('c4', 'Closing stock of a period', 'Opening stock + output − demand. It is the opening stock of the next period.', '100 + 800 − 500 = 400.', 'Starting each quarter with the opening stock of the year.'),
  card('c4', 'Smallest opening stock for level output', 'The largest shortage of the running total: demand so far less output so far.', '2,500 − 2,400 = 100 after Q3.', 'Taking the quarter with the highest demand by itself.'),
  card('c5', 'Following demand', 'Output of each period equals its demand. Little stock, but each rise and each cut costs money.', '700, then 500, 700, 1,300, 700.', 'Forgetting the change from the old rate into the first period.'),
  card('c5', 'Workers needed in a month', 'Units × hours a unit ÷ (working days × hours a day).', '1,840 × 4 ÷ (23 × 8) = 40.', 'Counting all days of the calendar.'),
  card('c6', 'Which costs count when plans are compared?', 'Those that differ: changes of output or staff, stock, shortages, extra price of overtime or bought units.', 'Material at ₹ 60 a unit is the same in all plans.', 'Filling the table with costs that cancel out.'),
  card('c6', 'Holding cost of a year', 'Closing stocks of all periods added up × cost for one period.', '(400 + 500 + 0 + 100) × ₹ 10 = ₹ 10,000 for the four quarters.', 'Counting a unit once although it waits for three quarters.'),
  card('c7', 'Even output for each working day', 'Total demand ÷ total working days. Longer months then make more.', '3,600 ÷ 60 = 60 a day; 16 days make 960.', 'Taking the average of the daily figures of the months.'),
  card('c7', 'Units owed to customers', 'A stock below nil. Each unit owed costs the waiting rate for each period.', '−200 at ₹ 25 = ₹ 5,000.', 'Setting units owed against units in stock of another period.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A maker of ice cream sells 40 flavours in 3 sizes. What should its plan for the coming twelve months be drawn up in?',
    hints: ['What do all the flavours have in common?'],
    working: 'One common measure for all kinds: litres.',
    explanation: 'Litres for each month. The choice of flavours and sizes follows some weeks ahead, when more is known.',
    choices: [
      ['Cups and tubs of each flavour, month by month', 'Went down to single products.', 'Nobody knows in January how much mango is asked for in October.', 'key'],
      'Litres of all flavours together, month by month',
      ['Rupees of profit for each flavour', 'Took a measure that says nothing about output.', 'Freezers and staff are planned by the quantity made.'],
      ['Litres for the year, in a single figure', 'Left out the months.', 'The swings within the year are what the plan is about.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Demand is 200 units above regular output in June. In each month from January to May, enough regular hours are free for all of them. Storing a unit costs ₹ 12 a month, and overtime ₹ 50 more a unit. When should the 200 units be made?',
    hints: ['Why pay for more months of storing than needed?'],
    working: 'Made in May, a unit waits for one month: ₹ 12. In January, five months: ₹ 60.',
    explanation: 'In May. The latest month with free hours costs least. If May were full, April would follow, and so on back to February at ₹ 48. January would cost more than overtime.',
    choices: [
      'In May, in regular hours',
      ['In June, in overtime', 'Did not compare ₹ 12 with ₹ 50.', 'One month of storing is far cheaper.', 'key'],
      ['In January, to be on the safe side', 'Stored for as long as possible.', 'Five months cost ₹ 60, more than overtime.'],
      ['40 in each of the five months', 'Spread the work evenly.', 'The units from January to April wait longer than needed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A works follows demand. It makes 1,000 units now. Demand will be 1,000, 1,400, 1,400 and 1,000. Each unit of change costs ₹ 10, up or down. What do the changes cost?',
    hints: ['In which quarters does output move?'],
    working: 'Up by 400 in Q2, down by 400 in Q4: 800 × ₹ 10.',
    explanation: '₹ 8,000. Between Q2 and Q3, and into Q1, nothing changes. Only steps cost money, and not a high level.',
    choices: [
      ['₹ 12,000', 'Charged Q2, Q3 and Q4.', 'From Q2 to Q3, output stays at 1,400.', 'key'],
      ['Nothing, as output ends where it began', 'Compared the end with the beginning.', 'The way up and the way down both cost money.'],
      '₹ 8,000',
      ['₹ 4,000', 'Counted only one of the two steps.', 'Output goes up once and down once.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Plan 1 and plan 2 differ by ₹ 9,000 a year in favour of plan 1. Plan 1 ends the year with a stock of 50 units, plan 2 with 350. A unit costs ₹ 100 to make. What is wrong with the comparison?',
    hints: ['Have both plans made the same number of units?'],
    working: 'Plan 2 has made 300 units more: 300 × ₹ 100 = ₹ 30,000, which it need not make next year.',
    explanation: 'The plans do not leave the firm in the same position. Plan 2 hands 300 units more to the next year. This must be put right first, by planning for the same closing stock or by giving the extra units a value.',
    choices: [
      ['Nothing, as costs of this year are what counts', 'Cut the year off from the next one.', 'The extra units save output next year.', 'key'],
      ['The rent of the building is missing', 'Missed a cost that is equal in both plans.', 'Equal costs cannot change the choice.'],
      ['A plan with a closing stock is not allowed', 'Set up a rule that does not exist.', 'Many firms want some stock at the end.'],
      'Plan 2 has made 300 units more, and that is not counted',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A level plan makes 60 units on each working day. In a month of 18 days, 1,150 units are asked for; in the next, of 24 days, 1,370. There is no stock at the start. What happens?',
    hints: ['Output of a month = days × 60.'],
    working: 'Month 1: 1,080 − 1,150 = −70. Month 2: −70 + 1,440 − 1,370 = 0.',
    explanation: 'The two months together are in balance, but at the end of the first one, 70 units are missing. An opening stock of 70, or customers who wait, would be needed.',
    choices: [
      ['All goes well, as 42 days × 60 = 2,520 units are asked for', 'Looked at the total only.', 'The short month comes first and cannot meet its demand.', 'key'],
      '70 units are missing after the first month, none after the second',
      ['70 units are missing after the first month and 140 after the second', 'Went on taking off.', 'The second month makes 70 units more than it needs.'],
      ['110 units are left after the first month', 'Used the average of 21 days.', 'The first month has only 18 days.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a plan for the seasons'),
  cardsLevel(T, 2, 'Cards: plans, costs and formulas'),
  questionLevel(T, 3, 'recognition', 'Levels of planning, ways and costs', 10, 0.8, {
    templateIds: ['T05.which-level-of-planning', 'T05.which-way-to-meet-a-peak', 'T05.which-cost-of-a-plan'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One step at a time', 10, 0.7, {
    templateIds: ['T05.level-output', 'T05.workers-for-a-month', 'T05.output-of-a-working-day', 'T05.stock-under-level-output'],
  }),
  questionLevel(T, 5, 'guided', 'Stocks, changes and gaps', 8, 0.7, {
    templateIds: ['T05.holding-cost-of-level-output', 'T05.cost-of-following-demand', 'T05.cheapest-way-to-fill-a-gap', 'T05.stock-with-working-days', 'T05.true-aggregate-plan'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Plans over four quarters', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'complex', 'Which plan is cheaper?', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Aggregate planning', definition: 'Settling total output, staff and stock for each period of about a year.' },
  { term: 'Level output', definition: 'A plan with the same output in each period, in which stock takes up the swings of demand.' },
  { term: 'Following demand', definition: 'A plan in which the output of each period equals its demand; also called a chase plan.' },
  { term: 'Pure plan', definition: 'A plan in which only one way, such as stock or a subcontractor, takes up the swings of demand.' },
  { term: 'Mixed plan', definition: 'A plan that uses two or more ways of meeting demand together.' },
  { term: 'Subcontractor', definition: 'Another firm that makes a part of the goods for the firm.' },
  { term: 'Units owed', definition: 'Units that customers have ordered and wait for; also called backorders.' },
  { term: 'Master production schedule', definition: 'The list of each product with the numbers and weeks in which it is to be ready.' },
  { term: 'Disaggregation', definition: 'Splitting the total of an aggregate plan into single products.' },
  { term: 'Planning horizon', definition: 'The time that a plan covers.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M2',
    unitTitle: 'Operations planning',
    title: 'Aggregate planning',
    summary:
      'Planning total output, staff and stock over the months of a year: ways to meet a peak, level output and output that follows demand, pure and mixed plans, and the costs that decide between them.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
