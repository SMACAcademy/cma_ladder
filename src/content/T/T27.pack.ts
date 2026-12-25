/**
 * T27 Kinds of maintenance and their costs: the topic pack. Breakdown, preventive, predictive, routine and total productive
 * maintenance and the standby machine; expected breakdowns and contracts; time between failures; services at fixed intervals; measures and organisation.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cheapest, costOneByOne, costsInGroups, failures, meanLife } from '@/engine/operations/replacement';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { balancePicture } from './T27.drawing';

const T = 'T27';

const concepts: Concept[] = [
  { id: 'c1', title: 'Kinds of maintenance', oneLiner: 'Repair after the failure, act before it on a plan, or give small care every day.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Costs that must be balanced', oneLiner: 'More prevention costs more and saves breakdowns. The lowest total is best.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Expected cost of breakdowns', oneLiner: 'Average number in a month × cost of one. Compare it with a contract and what remains.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Time between failures and to repair', oneLiner: 'Availability = running time ÷ (running time + repair time).', links: ['c3', 'c6'] },
  { id: 'c5', title: 'How often to service', oneLiner: 'One service and all breakdowns up to the next, divided by the months.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Measuring the department', oneLiner: 'Downtime, frequency of breakdowns, missed inspections and the share of planned work.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Running the department', oneLiner: 'Written requests, work orders, a card for each machine, and spare parts at hand.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** Breakdowns of a bottling line over 25 months: how many months had 0, 1, 2, 3 and 4. */
export const RECORD = [3, 7, 8, 5, 2] as const;
export const EXPECTED = RECORD.reduce((a, n, x) => a + n * x, 0) / RECORD.reduce((a: number, n) => a + n, 0);
export const CONTRACT = { each: 5000, fee: 3500, left: 0.6 } as const;

/** 100 looms: the share that fails in each month after a service, and the costs. */
export const LOOMS = { count: 100, chances: [0.1, 0.1, 0.2, 0.3, 0.3], repair: 1000, service: 150 } as const;
export const RUN = meanLife(LOOMS.chances);
export const BROKEN = failures(LOOMS.count, LOOMS.chances, { periods: 4 });
export const NOTHING = costOneByOne(LOOMS.count, LOOMS.chances, LOOMS.repair);
export const PLANS = costsInGroups(LOOMS.count, LOOMS.chances, LOOMS.repair, LOOMS.service, { periods: 4 });
export const BEST = cheapest(PLANS);

const d = (x: number) => String(Math.round(x * 100) / 100);
const n = (x: number) => r(Math.round(x)).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A manager says: “Last year we had nine breakdowns. The aim for this year is none, whatever it takes.” What is the weak point of this aim?',
    hints: ['Look at the three curves of the picture.'],
    working: 'Preventing the last breakdowns takes more and more inspections. Beyond the lowest point of the total, each rupee spent saves less than a rupee.',
    explanation: 'The last breakdowns can cost more to prevent than they do harm. The aim is the lowest total cost. Where a failure puts people in danger, however, safety comes before cost.',
    choices: [
      ['Breakdowns cannot be influenced, as they come by chance', 'Took chance for fate.', 'Single failures come by chance, but care lowers their number.', 'key'],
      'Preventing the last few may cost more than it saves',
      ['Nine breakdowns a year are too few to do any harm', 'Judged by the number and not by the cost.', 'Nine stops of a key machine may cost very much.'],
      ['An aim should be set for costs only, never for numbers', 'Rejected a useful measure.', 'Numbers of breakdowns are a good measure, but zero is not always the best value.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the example of the looms, why does the number of breakdowns in two months come to ${d((BROKEN[0] as number) + (BROKEN[1] as number))} and not to 20?`,
    hints: ['What happens to the 10 looms that were repaired after the first month?'],
    working: '100 × 0.1 = 10 in month 1. 100 × 0.1 + 10 × 0.1 = 11 in month 2.',
    explanation: 'Of the 10 looms that failed and were repaired after month 1, one is expected to fail again in month 2.',
    choices: [
      ['One loom is added to be on the safe side', 'Took a result for a reserve.', 'The figure is worked out, not rounded up for safety.', 'key'],
      ['One loom fails during the service itself', 'Invented a failure.', 'Nothing of this kind is stated.'],
      'One of the 10 repaired looms fails again',
      ['One loom was not serviced on the first day', 'Invented an exception.', 'All 100 looms are serviced on the same day.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Repair it when it breaks, or act before?**',
      '**Maintenance** is all the work that keeps machines and buildings fit for use, or makes them fit again. There are three basic kinds:',
      '- **Breakdown maintenance.** The machine runs until it fails, and is then repaired. This suits cheap things whose stop harms nobody.',
      '- **Preventive maintenance.** On planned dates, machines are inspected, and parts are exchanged before they fail. Records of past failures show when.',
      '- **Routine maintenance.** Cleaning, oiling and tightening are done every day or week. If this is done while the machine works, it is called **running maintenance**.',
      '',
      'Two further names build on these:',
      '- **Predictive maintenance** is a sharper form of preventive maintenance. The **state** of the machine is measured: its shaking, its heat, the wear in its oil. The part is changed when the figures show that a failure is near, not because a date has come.',
      '- **Total productive maintenance** makes the care of machines a task of **all**. Operators clean, oil and check their own machines, fitters do the harder work, and the whole firm aims at no breakdowns, no faults and no accidents.',
      '',
      'Some firms also keep a **standby machine** that takes over at once, or they move the work to a machine with free hours. This avoids the standstill, but not the repair.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: balancePicture(),
    alt: 'Three curves against the amount of preventive maintenance. The cost of prevention rises in a straight line. The cost of breakdowns falls steeply at first and then slowly. The total falls to a lowest point about a third of the way and rises after it.',
  },
  {
    type: 'example',
    title: 'Worked example: is the contract worth its fee?',
    md: [
      `A bottling line broke down 46 times in 25 months. A breakdown costs ${r(CONTRACT.each)}: ₹ 1,400 for the repair and ₹ 3,600 of lost contribution. A service firm asks ${r(CONTRACT.fee)} a month and expects that only ${CONTRACT.left} breakdowns a month will remain.`,
      '',
      `**Expected number.** (1 × 7 + 2 × 8 + 3 × 5 + 4 × 2) ÷ 25 = 46 ÷ 25 = **${EXPECTED} a month**.`,
      '',
      `**Without the contract:** ${EXPECTED} × ${r(CONTRACT.each)} = ${r(EXPECTED * CONTRACT.each)} a month.`,
      `**With the contract:** ${r(CONTRACT.fee)} + ${CONTRACT.left} × ${r(CONTRACT.each)} = ${r(CONTRACT.fee + CONTRACT.left * CONTRACT.each)} a month.`,
      '',
      `The contract saves **${r(EXPECTED * CONTRACT.each - CONTRACT.fee - CONTRACT.left * CONTRACT.each)} a month**. It would pay up to a fee of (${EXPECTED} − ${CONTRACT.left}) × ${r(CONTRACT.each)} = ${r((EXPECTED - CONTRACT.left) * CONTRACT.each)}.`,
    ].join('\n'),
    table: { head: ['Breakdowns in a month', 'Number of months'], rows: RECORD.map((m, x) => [x === 0 ? 'None' : String(x), String(m)]) },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: how often to service 100 looms',
    md: [
      `After a service or a repair, 10% of the looms fail in the first month, 10% in the second, 20% in the third, 30% in the fourth and 30% in the fifth. Attending to a breakdown costs ${r(LOOMS.repair)}, a service ${r(LOOMS.service)} for each loom. A repaired loom is as good as one after a service. Looms that fail in the last month before a service are repaired as well.`,
      '',
      `**With no service at all.** Average run: 1 × 0.1 + 2 × 0.1 + 3 × 0.2 + 4 × 0.3 + 5 × 0.3 = ${d(RUN)} months. Cost of a month: 100 ÷ ${d(RUN)} × ${r(LOOMS.repair)} = **${r(Math.round(NOTHING))}**.`,
      '',
      '**Breakdowns after a service of all looms:**',
      '- Month 1: 100 × 0.1 = 10',
      '- Month 2: 100 × 0.1 + 10 × 0.1 = 11',
      '- Month 3: 100 × 0.2 + 10 × 0.1 + 11 × 0.1 = 22.1',
      '- Month 4: 100 × 0.3 + 10 × 0.2 + 11 × 0.1 + 22.1 × 0.1 = 35.31',
      '',
      `One service costs ${r(LOOMS.count * LOOMS.service)}. **Every ${BEST.every} months** is best. It saves ${r(Math.round(NOTHING - BEST.average))} a month against waiting for breakdowns.`,
    ].join('\n'),
    table: {
      caption: 'Service of all looms at fixed intervals (₹)',
      head: ['Every … months', 'Breakdowns up to the next service', 'Their cost', 'With the service', 'For a month'],
      rows: PLANS.map((p) => [String(p.every), d(p.failed), n(p.failed * LOOMS.repair), n(p.total), p === BEST ? `**${n(p.average)}**` : n(p.average)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a service not always help?**',
      'A service makes a machine as good as new. This is worth something only if a machine gets **worse with time**. If its risk is the same in every month, a serviced machine is no safer than the one next to it, and the service is wasted.',
      'So look at the record first. Failures that become more frequent with the months speak for a service. If they come by pure chance, a **spare part at hand** or a **standby** does more, as it makes the standstill short.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Measures that show how the department is doing',
    steps: [
      { title: 'How long does it run, how long is it down?', md: '**Mean time between failures** = hours of running ÷ failures. **Mean time to repair** = hours of repair ÷ repairs. A machine that was needed for 800 hours, failed 5 times and was under repair for 50 hours: 750 ÷ 5 = 150 hours, and 50 ÷ 5 = 10 hours.' },
      { title: 'For what share of the time can we use it?', md: '**Availability** = 150 ÷ (150 + 10) = **93.75%**. Fewer failures raise it, and so do faster repairs.' },
      { title: 'How much time is lost in the whole works?', md: '**Downtime rate** = hours of standstill ÷ (machines × days × hours). 20 machines on 25 days of 8 hours make 4,000 hours. With 200 lost: 5%.' },
      { title: 'How often do machines fail?', md: '**Frequency** = breakdowns ÷ hours of running. 19 breakdowns in 3,800 hours are 5 for each 1,000 hours.' },
      { title: 'Is the work planned?', md: '**Share of planned work** = labour hours on planned maintenance ÷ all labour hours on maintenance: 360 ÷ 600 = 60%. **Missed inspections** = those not done ÷ those planned: 6 ÷ 80 = 7.5%. A common rule of thumb wants less than 10%.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**How the work is run**',
      '- **Requests** go in writing to one place. Nobody sends a fitter off without the head of maintenance.',
      '- **Work orders** name the fault, the tools and the parts.',
      '- A **history card** for each machine shows its repairs, parts and hours. From such cards come the figures used above.',
      '- **Spare parts** for important machines are kept in store.',
      '- **One central department** uses fitters evenly and has experts. **Fitters in each shop** are near and know the machines. Large firms often mix both.',
      '- Planned stops are **agreed with production** and laid on quiet hours.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Breakdown maintenance', 'The machine runs until it fails and is then repaired.', 'A cheap hand drill goes to the workshop only when it stops.', 'Using it for a machine on which a whole line depends.'),
  card('c1', 'Preventive maintenance', 'Inspections and exchanges of parts on planned dates, before a failure.', 'A bearing that seldom fails before 4,000 hours is exchanged after 3,600.', 'Thinking that it ends all breakdowns.'),
  card('c1', 'Predictive maintenance', 'The state of the machine is measured, and a part is changed when the figures show that a failure is near.', 'A motor shakes a little more each week. It is repaired before it fails.', 'Mixing it up with an exchange on a fixed date.'),
  card('c1', 'Total productive maintenance', 'Everybody shares in the care of machines: operators clean, oil and check, and the firm aims at no breakdowns.', 'The operator of a press finds a loose bolt and tightens it at once.', 'Leaving all care to the fitters.'),
  card('c1', 'Routine maintenance', 'Small care of every day or week: cleaning, oiling, tightening screws.', 'The operator wipes and oils the machine at the start of the shift.', 'Leaving it out because nothing seems to be wrong.'),
  card('c1', 'Running maintenance', 'Maintenance that is done while the machine goes on working.', 'Greasing the bearings of a conveyor from outside.', 'Confusing it with repairs in a planned stop.'),
  card('c2', 'What does a breakdown cost?', 'The repair, the lost contribution or idle pay, and harm to goods and customers.', 'Repair ₹ 1,400 and three lost hours at ₹ 1,200: ₹ 5,000.', 'Counting only the fitters and the part.'),
  card('c2', 'The best amount of preventive maintenance', 'The amount at which prevention and breakdowns together cost least.', '₹ 90,000 + ₹ 70,000 is better than ₹ 40,000 + ₹ 1,60,000.', 'Aiming at no breakdowns at any price.'),
  card('c2', 'Yearly cost of a standby machine', 'Fall in value, interest on its full price, space, and care with test runs.', '₹ 40,000 + ₹ 32,000 + ₹ 18,000 = ₹ 90,000 a year.', 'Taking a reserve that already stands there as free.'),
  card('c3', 'Expected number of breakdowns in a month', 'All breakdowns of the record ÷ all months, those without any included.', '46 in 25 months: 1.84 a month.', 'Leaving out the months with no breakdown.'),
  card('c3', 'When does a maintenance contract pay?', 'If fee + cost of the breakdowns that remain is less than the cost of breakdowns now.', '₹ 3,500 + 0.6 × ₹ 5,000 = ₹ 6,500, against ₹ 9,200.', 'Comparing the fee alone.'),
  card('c4', 'Mean time between failures', 'Hours of running ÷ number of failures.', '(800 − 50) ÷ 5 = 150 hours.', 'Counting the hours of repair as running.'),
  card('c4', 'Mean time to repair', 'Hours of repair ÷ number of repairs. The shorter it is, the easier a machine is to maintain.', '50 ÷ 5 = 10 hours.', 'Forgetting the hours of waiting for a part.'),
  card('c4', 'Availability of a machine', 'Time between failures ÷ (time between failures + time to repair).', '150 ÷ 160 = 93.75%.', 'Dividing the repair time by the running time.'),
  card('c5', 'Monthly cost of a service plan', '(One service of all machines + all breakdowns up to the next) ÷ months.', '(₹ 15,000 + 21 × ₹ 1,000) ÷ 2 = ₹ 18,000.', 'Leaving out the breakdowns between two services.'),
  card('c5', 'When is a service on fixed dates useless?', 'When a machine is no more likely to fail later than right after a service.', 'A part that fails by pure chance.', 'Changing parts “to be on the safe side” without a look at the record.'),
  card('c6', 'Downtime rate', 'Hours of standstill ÷ (machines × working days × hours a day).', '200 ÷ (20 × 25 × 8) = 5%.', 'Dividing by calendar hours.'),
  card('c6', 'Share of planned work', 'Labour hours on planned maintenance ÷ all labour hours on maintenance.', '360 ÷ 600 = 60%.', 'Leaving out inspections, which are planned too.'),
  card('c7', 'History card', 'A record of one machine: its repairs, parts, hours and costs.', 'The card shows that one pump was repaired seven times in a year.', 'Keeping only one total for the whole works.'),
  card('c7', 'Central maintenance or fitters in each shop?', 'Central: even use of fitters, and experts. In each shop: near, and the machines are known.', 'Six far-apart works: fitters in each, experts at the centre.', 'Thinking that one way is always better.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A dairy oils its pumps every morning, opens them for inspection every half year, and has one pump in reserve. Last night a pump failed and was repaired. Which of these four is preventive maintenance in the narrow sense?',
    hints: ['Which one is planned and looks for faults before a failure?'],
    working: 'Oiling: routine. Inspection every half year: preventive. Reserve pump: standby. Repair: breakdown maintenance.',
    explanation: 'The inspection every half year. It is planned and finds weak parts before they fail.',
    choices: [
      ['The oiling of the pumps every morning', 'Took daily care for a planned inspection.', 'Oiling is routine maintenance.', 'key'],
      'The opening of the pumps every half year',
      ['The keeping of one pump in reserve', 'Took a reserve for care.', 'The standby pump takes over after a failure. It does not prevent one.'],
      ['The repair of the pump last night', 'Took a repair for prevention.', 'The pump had already failed.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In 40 months, a crane had no breakdown in 10 months, one in 18, two in 8 and three in 4. A breakdown costs ₹ 7,000. What do breakdowns cost in a month on average?',
    hints: ['Add up all breakdowns of the 40 months.'],
    working: '18 × 1 + 8 × 2 + 4 × 3 = 46. 46 ÷ 40 = 1.15. 1.15 × ₹ 7,000 = ₹ 8,050.',
    explanation: '₹ 8,050. There were 46 breakdowns in 40 months, which is 1.15 a month.',
    choices: [
      ['₹ 10,500', 'Averaged 0, 1, 2 and 3 without their months.', 'One breakdown came up far more often than three.', 'key'],
      ['₹ 10,733', 'Left out the ten months without a breakdown.', '46 must be divided by 40 months, not by 30.'],
      '₹ 8,050',
      ['₹ 7,000', 'Took the most frequent number, which is one.', 'Months with two and three breakdowns count as well.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Pump A runs 30 hours between failures and takes 5 hours to repair. Pump B runs 90 hours and takes 15 hours to repair. Which statement is right?',
    hints: ['Work out the availability of both.'],
    working: 'A: 30 ÷ 35 = 85.7%. B: 90 ÷ 105 = 85.7%.',
    explanation: 'Both can be used for 85.7% of the time. B fails less often, but each repair of A is shorter.',
    choices: [
      ['B is available for more of the time, as it fails less often', 'Looked at the failures alone.', 'B also needs three times as long for each repair.', 'key'],
      ['A is available for more of the time, as it is repaired faster', 'Looked at the repairs alone.', 'A also fails three times as often.'],
      ['B is available for more of the time, by 60 hours', 'Compared hours of runs.', 'Availability is a share of the time, not the length of one run.'],
      'Both are available for the same share of the time',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: '60 machines are serviced every 3 months for ₹ 500 each. From one service to the next, 15 fail, at ₹ 4,000 each. With a service every 2 months, 6 would fail. How do the monthly costs compare?',
    hints: ['Find the cost of a whole interval, then of a month.'],
    working: '3 months: (₹ 30,000 + ₹ 60,000) ÷ 3 = ₹ 30,000. 2 months: (₹ 30,000 + ₹ 24,000) ÷ 2 = ₹ 27,000.',
    explanation: 'Every 2 months is cheaper by ₹ 3,000 a month. The services cost ₹ 5,000 more a month, but breakdowns cost ₹ 8,000 less.',
    choices: [
      ['Every 2 months is cheaper by ₹ 36,000 a month', 'Compared the totals of unequal intervals.', '₹ 90,000 is for three months and ₹ 54,000 for two.', 'key'],
      'Every 2 months is cheaper by ₹ 3,000 a month',
      ['Every 3 months is cheaper by ₹ 5,000 a month', 'Compared only the services.', 'The breakdowns must be paid for too.'],
      ['Every 2 months is cheaper by ₹ 8,000 a month', 'Compared only the breakdowns.', 'The service is also paid for more often.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In May, a department spent 300 of its 750 labour hours on planned work. In June it spent 300 of 500 hours on it, and in both months the downtime rate was 4%. Which reading of these figures is sound?',
    hints: ['What do you know about the hours spent on breakdowns?'],
    working: 'Planned share: May 40%, June 60%. Hours on breakdowns: May 450, June 200.',
    explanation: 'Less work went into breakdowns in June, but the machines stood still for as long. Perhaps there were fewer, longer stops. The history cards can show it.',
    choices: [
      ['More planned work was done in June, so all is well', 'Took a higher share for more hours.', 'The planned hours are 300 in both months. The share rose because the rest fell.', 'key'],
      ['Nothing has changed, as the downtime rate is the same', 'Looked at one measure only.', 'The hours spent on breakdowns fell from 450 to 200.'],
      ['June was worse, as the department worked fewer hours', 'Took hours for results.', 'Fewer hours on breakdowns are welcome.'],
      'Breakdowns took fewer hours of work, but as much machine time',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Four works use the same pump. Works A changes its bearing after every 3,000 hours. Works B measures how much the pump shakes and changes the bearing when the figures rise. Works C changes it after it has failed. In works D, the operators oil and check the pump, and all departments share the aim of no breakdowns. Which works uses predictive maintenance?',
    hints: ['In which works do measured figures decide when the bearing is changed?'],
    working: 'A: preventive, by hours. B: predictive, by the measured state. C: breakdown maintenance. D: total productive maintenance.',
    explanation: 'Works B. The measured state of the pump shows that a failure is near, and the bearing is changed before it comes.',
    choices: [
      ['Works A, as the hours of the next change are known', 'Took a fixed interval for a look at the state.', 'A changes the bearing after 3,000 hours, whether it is worn or not. This is preventive maintenance by hours.', 'key'],
      'Works B, as the state of the pump sets the date',
      ['Works C, as the failure shows that a change is due', 'Took a failure for a warning.', 'This is breakdown maintenance. Nothing is done before the failure.'],
      ['Works D, as the operators look at the pump each day', 'Took shared care for measuring.', 'Care by all, with the aim of no breakdowns, is total productive maintenance.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: repair it, or act before?'),
  cardsLevel(T, 2, 'Cards: kinds, costs and measures'),
  questionLevel(T, 3, 'recognition', 'Kinds of maintenance and of costs', 10, 0.8, {
    templateIds: ['T27.name-the-way', 'T27.name-the-cost', 'T27.true-about-kinds'],
    handwrittenIds: hwIds(T, 1, 6),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, {
    templateIds: ['T27.expected-breakdowns', 'T27.mean-time-between-failures', 'T27.downtime-rate', 'T27.share-of-planned-work'],
  }),
  questionLevel(T, 5, 'guided', 'What breakdowns cost', 8, 0.7, {
    templateIds: ['T27.monthly-cost-of-breakdowns', 'T27.saving-by-a-contract', 'T27.yearly-cost-of-repairs', 'T27.tf-costs'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Services and measures', 10, 0.7, {
    templateIds: ['T27.breakdowns-between-services', 'T27.monthly-cost-of-a-service-plan', 'T27.availability', 'T27.frequency-of-breakdowns', 'T27.match-the-measures'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Running the department', 8, 0.7, {
    templateIds: ['T27.true-about-the-department', 'T27.what-should-change'],
  }),
  questionLevel(T, 8, 'complex', 'What is worth its cost?', 10, 0.7, {
    templateIds: ['T27.highest-fee-for-a-contract', 'T27.best-service-interval', 'T27.does-a-standby-pay', 'T27.gain-from-faster-repairs', 'T27.failures-expected-from-a-test', 'T27.advice-on-maintenance', 'T27.three-statements-on-costs'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Maintenance', definition: 'All work that keeps machines and buildings fit for use, or makes them fit again.' },
  { term: 'Breakdown', definition: 'A stop of a machine that nobody has planned.' },
  { term: 'Downtime', definition: 'The time in which a machine cannot be used, because of a planned stop or a breakdown.' },
  { term: 'Predictive maintenance', definition: 'Repair at the moment when the measured state of a machine shows that a failure is near.' },
  { term: 'Total productive maintenance', definition: 'Care of machines as a task of everybody in the firm, with the operators in front and the aim of no breakdowns.' },
  { term: 'Standby machine', definition: 'A machine kept ready to take over if another one fails.' },
  { term: 'Expected number', definition: 'The average number of an event over many periods, found from a record.' },
  { term: 'Mean time between failures', definition: 'The average number of hours that a machine runs from one failure to the next.' },
  { term: 'Mean time to repair', definition: 'The average time from a failure until the machine runs again.' },
  { term: 'Availability', definition: 'The share of the time in which a machine can be used.' },
  { term: 'Service interval', definition: 'The time from one planned service to the next.' },
  { term: 'Maintenance contract', definition: 'An agreement by which an outside firm inspects and services machines for a fixed fee.' },
  { term: 'Work order', definition: 'A written task for the fitters, with the fault, the machine, the tools and the parts.' },
  { term: 'History card', definition: 'The record of one machine with its repairs, parts, hours and costs.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M7',
    unitTitle: 'Economics of maintenance and spares management',
    title: 'Kinds of maintenance and their costs',
    theory: true,
    summary:
      'Breakdown, preventive, predictive, routine and total productive maintenance and the use of a standby machine; the balance between the cost of prevention and of breakdowns; expected breakdowns and service contracts; time between failures, repair time and availability; how often to service; measures and organisation of a maintenance department.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
