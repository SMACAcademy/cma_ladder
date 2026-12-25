/**
 * K08 Six Sigma: the topic pack. Defects per million opportunities, spread and limits, the level read from a table,
 * yield through all steps, DMAIC and DMADV, the roles, and what a project is worth. Tools of quality belong to T22.
 */
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K08';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Defects per million opportunities', oneLiner: 'Set defects against all points at which something could go wrong.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Spread, limits and the sigma level', oneLiner: 'The more standard deviations fit between mean and limit, the fewer defects.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Right the first time, in every step', oneLiner: 'Multiply the shares of all steps. Rework hides in the final count.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'DMAIC: improve what exists', oneLiner: 'Define, measure, analyse, improve, control. Causes are proved before they are cured.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'DMADV: design what is new', oneLiner: 'Define, measure, analyse, design, verify: faults are kept out on paper.', links: ['c4'] },
  { id: 'c6', title: 'Who does what', oneLiner: 'Leaders, champions, coaches, black, green and yellow belts share the work.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'What a project is worth', oneLiner: 'Count real money, the months that remain and the cost of the people.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Vayulok Couriers, one month. */
export const CASE = { parcels: 40_000, points: 5, defects: 1_080, each: 120, money: 0.6, to: 1_400, cost: 6_00_000 } as const;
export const OPPS = CASE.parcels * CASE.points;
export const RATE = (CASE.defects * 1_000_000) / OPPS;
export const ROOM = Math.floor((OPPS * 233) / 1_000_000);
export const GONE = (OPPS * (RATE - CASE.to)) / 1_000_000;
export const SAVED = GONE * CASE.each * CASE.money;
/** Shares right the first time in four steps of a uniform. */
export const YIELDS = [0.98, 0.95, 0.96, 0.99] as const;
export const THROUGH = 100 * YIELDS.reduce((a: number, b) => a * b, 1);
const n = (x: number) => x.toLocaleString('en-IN');

const bell = (sd: number, height: number) =>
  Array.from({ length: 129 }, (_, i) => 20 + i * 2.5).map((x) => `${toDecimals(x, 1)},${toDecimals(180 - height * Math.exp(-0.5 * ((x - 180) / sd) ** 2), 1)}`).join(' ');
const picture =
  `<svg viewBox="0 0 360 210" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M16 180H344" stroke-width="1.5"/><polyline points="${bell(18, 145)}" stroke-width="3"/><polyline points="${bell(70, 37.3)}" stroke-width="1.5"/><path d="M66 20V184M294 20V184" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M180 180V186" stroke-width="1.5"/></g><g fill="currentColor" font-size="11"><text x="200" y="62" font-weight="bold">Little spread</text><text x="74" y="134">Much spread</text><text x="66" y="201" text-anchor="middle">Lower limit</text><text x="180" y="201" text-anchor="middle">Mean</text><text x="294" y="201" text-anchor="middle">Upper limit</text></g></svg>`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Office A checks 6,000 forms with 10 fields each and finds 240 defects. Office B checks 3,000 forms with 40 fields each and finds 300 defects. A manager says: “B makes 100 mistakes on 1,000 forms and A only 40. B must learn from A.” What do defects per million opportunities say?',
    hints: ['How many fields did each office fill in?'],
    working: 'A: 240 ÷ 60,000 = 4,000 per million. B: 300 ÷ 1,20,000 = 2,500 per million.',
    explanation: 'B works better: 2,500 against 4,000. Its forms are four times as long, so more can go wrong on each.',
    choices: [
      ['A works better: 4,000 against 10,000 per million', 'Used the fields of A for both offices.', 'A form of B has 40 fields, not 10.', 'key'],
      'B works better: 2,500 against 4,000 per million',
      ['Both work equally well, as each has below 1% defects', 'Rounded the difference away.', '4,000 is 60% more than 2,500.'],
      ['A works better: 40,000 against 1,00,000 per million', 'Counted forms and not opportunities.', 'The fields must be counted.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The team of Vayulok Couriers knows its rate: 5,400 per million. Its leader says: “Let us give all riders a new bag, as wet parcels are the worst defect.” What should the team do first, in the order of DMAIC?',
    hints: ['Measure is done. Which letter comes before I?'],
    working: 'D and M are done. A: which causes make parcels wet? Bags, open carts, the yard? I comes after that.',
    explanation: 'Find out with data where parcels get wet. If it happens in the yard, new bags change nothing.',
    choices: [
      ['Buy the bags and watch whether the rate falls', 'Went straight to a change.', 'The cause has not been proved, and all bags would be paid for.', 'key'],
      ['Measure the rate for another year to be sure', 'Stayed with measuring.', 'The starting value is known. Now the cause is needed.'],
      ['Write an instruction on how to use the bags', 'Named a task of the last step.', 'Control follows a change that works.'],
      'Show with data where and when parcels get wet',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**99% is good, is it not?**',
      'A town gets 2,00,000 letters a week. If 99% arrive, 2,000 are lost, week after week. Where much is done again and again, a small share is a large number. So Six Sigma counts in millions.',
      '',
      '- A **defect** is a failure to meet a requirement that matters to the customer.',
      '- An **opportunity** is a point at which a unit can go wrong. A form with ten fields has ten.',
      '- **DPMO**, defects per million opportunities = defects ÷ (units × opportunities in each) × 10,00,000.',
      '',
      'This makes simple and complex work comparable. But the list of opportunities must be fixed first. Whoever adds trivial points gets a better figure without better work.',
      '',
      'Six Sigma became known in the 1980s as a programme of an American maker of radios and phones. It took over much that was known before: statistical control, plan-do-check-act, zero defects. New were fixed roles, projects with figures, and the goal per million.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a courier and its table',
    md: [
      `Vayulok Couriers carried ${n(CASE.parcels)} parcels in a month. Each can go wrong at ${CASE.points} points: late, wet, crushed, wrong door, wrong bill. There were ${n(CASE.defects)} defects.`,
      '',
      `**Rate:** ${n(CASE.defects)} ÷ (${n(CASE.parcels)} × ${CASE.points}) × 10,00,000 = **${n(RATE)} per million**.`,
      `**Level:** ${n(RATE)} is not above 6,210, but above 233. So level 4 is reached.`,
      `**To reach level 5:** ${n(OPPS)} opportunities × 233 ÷ 10,00,000 leave room for ${ROOM} defects a month. ${n(CASE.defects - ROOM)} must disappear.`,
      '',
      `**What would a smaller step be worth?** A project could bring the rate to ${n(CASE.to)}. That is ${n(GONE)} defects a month fewer. Each costs ₹ ${CASE.each}, but only 60% of it is money that is no longer paid. Saving: ${n(GONE)} × 120 × 60% = **₹ ${n(SAVED)} a month**. If the project costs ₹ ${n(CASE.cost)}, it has paid for itself after about ${toDecimals(CASE.cost / SAVED, 1)} months.`,
    ].join('\n'),
    table: {
      caption: 'The usual table of sigma levels',
      head: ['Level', 'Defects per million, at most', 'Free of defects'],
      rows: [['1', '6,91,462', '30.9%'], ['2', '3,08,538', '69.1%'], ['3', '66,807', '93.3%'], ['4', '6,210', '99.38%'], ['5', '233', '99.977%'], ['6', '3.4', '99.99966%']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: picture,
    alt: 'Two bell curves with the same mean between a lower and an upper limit. The high, narrow curve ends well inside the limits. The low, wide curve runs beyond both limits, and what lies outside is defective.',
  },
  {
    type: 'why',
    md: [
      '**What has sigma to do with it?**',
      'Sigma is the sign for the **standard deviation**, a measure of spread. No two pieces are quite alike. If they vary much, some fall outside the limits. If they vary little, hardly any do. So a good process is one in which many standard deviations fit between its mean and the **nearest** limit. A mean that is off centre uses up this room on one side.',
      '',
      'If six fit on each side and the mean never moved, almost nothing would lie outside: about 0.002 in a million. The table says 3.4, as it assumes that the mean **drifts by 1.5 standard deviations** in the long run. This is a rule of thumb, not a law. In a question, use the table that is given.',
      '',
      'Must every process reach level 6? No. Going from 233 to 3.4 can cost more than it saves. For the brakes of a train it is needed, for the fold of a napkin it is not.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**A chain of good steps can be a poor chain**',
      `A uniform passes cutting, sewing, buttons and pressing. Of the units that come in, 98%, 95%, 96% and 99% are right the first time. All four steps are right for only 98% × 95% × 96% × 99% = **${toDecimals(THROUGH, 1)}%**. This is the **rolled yield**.`,
      '',
      'The final count may still say “99% good”, as faulty pieces were put right on the way. This rework is called the **hidden factory**: people, machines and hours that make nothing new. There are two ways out: better steps, or fewer of them.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Two ways to work: DMAIC and DMADV',
    steps: [
      { title: 'Define', md: 'Both: which customer, which requirement, which goal, which limits, who is in the team?' },
      { title: 'Measure', md: 'DMAIC: how good is the process today, and can the gauge be trusted? DMADV: what is critical to quality for the customer?' },
      { title: 'Analyse', md: 'DMAIC: which causes are proved by data? DMADV: which of several designs is best?' },
      { title: 'Improve or design', md: 'DMAIC: test a change on a small scale, then introduce it. DMADV: work out the details of the chosen design.' },
      { title: 'Control or verify', md: 'DMAIC: standard, chart and owner keep the gain. DMADV: pilot runs prove the design before the handover.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Who does what**',
      '- **Executive leadership** sets the aim and gives freedom and money.',
      '- **Champions** are upper managers. They choose projects and clear the way.',
      '- **Master black belts** coach full time. Some groups also have **experts** who work across firms, for example with suppliers.',
      '- **Black belts** lead projects full time.',
      '- **Green belts** work on projects beside their normal job.',
      '- **Yellow belts** know the basics and have not yet completed a project.',
      '',
      'The accountant asks what a project really brings. Is less money paid, or are hours only free? From which month? What do black belt, tests and training cost? And did another measure get worse?',
      '',
      '**Neighbours:** total quality gives the culture, Six Sigma the projects and figures, and lean work takes out waste and waiting. Many firms join them. None of them tells a firm **what** to make.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'DPMO', 'Defects ÷ (units × opportunities in each) × 10,00,000.', '1,080 ÷ 2,00,000 × 10,00,000 = 5,400.', 'Dividing by the units alone.'),
  card('c1', 'Defect and defective', 'A defect is one failure. A defective unit has at least one.', 'Two mistakes on one form: two defects, one defective form.', 'Counting forms where defects are asked for.'),
  card('c1', 'Opportunity', 'A point at which a unit can go wrong in a way that matters.', 'Ten fields of a form.', 'Adding trivial points to improve the figure.'),
  card('c2', 'Reading a sigma table', 'Work out the rate, then take the highest level whose limit is still kept.', '5,400 keeps 6,210 but not 233: level 4.', 'Taking the closest figure.'),
  card('c2', 'Standard deviation in Six Sigma', 'A measure of spread. The more of them fit between the mean and the nearest limit, the better.', 'Room of 0.12 mm, spread of 0.02 mm: 6 fit.', 'Measuring to the far limit.'),
  card('c2', '3.4 per million', 'The rate at level 6, if the mean drifts by 1.5 standard deviations.', 'With six on each side and no drift, it would be about 0.002.', 'Taking the drift for a law of nature.'),
  card('c2', 'Common and special causes', 'Common: the steady noise of the process. Special: a single event.', 'Uneven wire; a broken tool.', 'Changing the setting after each single value.'),
  card('c3', 'Rolled yield', 'Shares right the first time, multiplied over all steps.', '98% × 95% × 96% × 99% = 88.5%.', 'Taking the average of the steps.'),
  card('c3', 'Hidden factory', 'All the work that puts faults right on the way and shows in no final count.', 'The line reports 99%, but only 88.5% needed no rework.', 'Trusting the final count.'),
  card('c4', 'DMAIC', 'Define, measure, analyse, improve, control. For a process that exists.', 'Late parcels: goal, rate, causes, change, chart.', 'Going from D straight to I.'),
  card('c4', 'What control is for', 'It keeps the gain: written standard, measure, owner.', 'A chart at the machine, a trained night shift.', 'Dissolving the team on the day of success.'),
  card('c5', 'DMADV', 'Define, measure, analyse, design, verify. For new products and processes, or if the old design is at its limit.', 'Blood tests at home, never offered before.', 'Looking for defects of a process that does not exist.'),
  card('c5', 'DMIADV', 'DMADV with “identify what is critical to quality” as a step of its own: six letters.', 'Define, measure, identify, analyse, design, verify.', 'Counting five steps.'),
  card('c6', 'Champion and master black belt', 'The champion is an upper manager who clears the way. The master black belt is a full-time coach.', 'One gets people released, the other helps with a hard test.', 'Mixing up power and method.'),
  card('c6', 'Black, green, yellow', 'Leads projects full time; works on them beside the job; knows the basics.', 'A shift head with two project afternoons is a green belt.', 'Reading the colours as years of service.'),
  card('c7', 'Real saving of a project', 'Defects avoided × the part of their cost that is money × months in use, less the cost of the project.', '800 × ₹ 120 × 60% = ₹ 57,600 a month.', 'Counting hours that nobody uses.'),
  card('c7', 'Six Sigma, lean, total quality', 'Spread and defects; waste and waiting; culture for the whole firm.', 'Lean Six Sigma joins the first two.', 'Thinking that a firm must choose one.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Two machines fill bottles. The limits are 490 ml and 510 ml. Machine P has a mean of 500 ml and a standard deviation of 4 ml. Machine Q has a mean of 501 ml and a standard deviation of 1.5 ml. Which machine is better, and why?',
    hints: ['How many standard deviations fit up to the nearest limit?'],
    working: 'P: 10 ÷ 4 = 2.5. Q: nearest limit 510, 9 ÷ 1.5 = 6.',
    explanation: 'Q. Six standard deviations fit up to its nearest limit, against 2.5 for P. That its mean is 1 ml off matters little.',
    choices: [
      ['P, as its mean lies just in the middle', 'Looked at the mean only.', 'Its bottles vary so much that some fall outside.', 'key'],
      'Q, as 6 standard deviations fit on its near side',
      ['Q, as its mean of 501 ml gives buyers more', 'Took more content for better quality.', 'What counts is how many bottles keep the limits.'],
      ['Neither, as both means lie within the limits', 'Stopped at the means.', 'Single bottles must keep the limits as well.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A loan passes 8 desks. At each desk, 97% of the files are handled right the first time. The bank can train the clerks, so that each desk reaches 98.5%, or join the work of the 8 desks at 4 desks with 97% each. Which way lets more files pass without any mistake?',
    hints: ['0.97 to the power 8 is 0.784.'],
    working: 'Training: 0.985 to the power 8 = 0.886. Fewer desks: 0.97 to the power 4 = 0.885.',
    explanation: 'They come out almost equal, at 88.6% and 88.5%. To halve the number of steps does as much as to halve the mistakes at each step, and it also saves handing over.',
    choices: [
      ['Training, by far: 98.5% against 97%', 'Looked at one desk.', 'A file passes eight desks in one case and four in the other.', 'key'],
      ['Fewer desks, by far: 88.5% against 78.4%', 'Compared with the present state.', 'With training, 88.6% would pass.'],
      ['Neither: in both cases 78.4% would pass', 'Used the figure of today.', 'Both ways change it.'],
      'They are about equal: 88.6% and 88.5%',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A clinic has worked for years at its paper appointment book. Three projects have cut mistakes from 9% to 5% to 4.6% to 4.5%. Patients now ask to book at night by phone. What is the best next step?',
    hints: ['What did the last project still gain, and can the old process do what is asked?'],
    working: 'Gains: 4, 0.4 and 0.1 points. A paper book cannot be reached at night.',
    explanation: 'Design a new way of booking with DMADV. The old design is at its limit and cannot meet the new wish at all.',
    choices: [
      ['A fourth DMAIC project on the paper book', 'Went on with what gives hardly anything.', 'The last project gained 0.1 points, and nobody can use the book at night.', 'key'],
      'A DMADV project for a new way of booking',
      ['A stricter check of the book each evening', 'Added inspection.', 'This finds mistakes and offers no booking at night.'],
      ['No step, as 4.5% is half of what it once was', 'Was content with the past.', 'Patients ask for something that is missing.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A project saves 500 hours of rework a month. The hourly pay is ₹ 200. The people are on fixed pay. For 200 of the hours there are orders that had been turned away; each hour brings a contribution of ₹ 350 before pay. For the other 300 hours there is no work. What does the firm gain in a month?',
    hints: ['The pay is the same with and without the project.'],
    working: '200 hours × ₹ 350 = ₹ 70,000. 300 free hours bring nothing. Pay does not change.',
    explanation: '₹ 70,000. Saved hours are worth what is done with them. The team’s own report would probably say ₹ 1,00,000: 500 × ₹ 200.',
    choices: [
      ['₹ 1,00,000', 'Valued all hours at their pay.', 'The pay is fixed and goes on.', 'key'],
      ['₹ 30,000', 'Took the pay off the contribution.', 'The pay is paid in any case. It is no extra cost of the orders.'],
      '₹ 70,000',
      ['₹ 1,30,000', 'Added the pay of the idle hours.', 'Hours without work bring no money.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A project is stuck: the head of the store refuses to release two people for a test, although the project leader has asked three times. The statistics of the test are clear to all. Who should help first?',
    hints: ['Is it a question of method or of power?'],
    working: 'Method is clear, so no coach is needed. An obstacle between departments is the matter of an upper manager.',
    explanation: 'The champion. It is this upper manager’s task to clear the way between departments.',
    choices: [
      ['The master black belt, who knows most about tests', 'Took a question of power for one of method.', 'The test is clear. What is missing is a decision about people.', 'key'],
      ['The green belts, who could do the test at night', 'Went round the obstacle.', 'They have a normal job, and the next project would meet the same wall.'],
      ['The yellow belts, who have time as they lead nothing', 'Mixed up training and free time.', 'They have their own work, and no power over the store.'],
      'The champion, who has a say over both departments',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: when 99% is not enough'),
  cardsLevel(T, 2, 'Cards: rates, levels, steps and belts'),
  questionLevel(T, 3, 'recognition', 'Name the step, the role, the term', 10, 0.8, { templateIds: ['K08.step-of-dmaic', 'K08.who-does-what', 'K08.match-the-words-of-variation', 'K08.true-of-defects-and-opportunities'] }),
  questionLevel(T, 4, 'practice', 'First rates per million', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Levels and yields', 8, 0.7, { templateIds: ['K08.level-read-from-the-table', 'K08.right-first-time-through-all-steps', 'K08.defects-to-lose-for-a-level'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Projects, tools and people', 10, 0.7, { templateIds: ['K08.improve-design-or-leave', 'K08.match-tool-and-step', 'K08.true-of-the-belts', 'K08.tf-worth-and-limits'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 7, 'medium', 'Medium mix', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Spread, layouts and real money', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Six Sigma', definition: 'A programme of projects with data that lowers variation and defects in processes.' },
  { term: 'Defect', definition: 'A failure to meet a requirement that matters to the customer.' },
  { term: 'Opportunity', definition: 'A point at which a unit can go wrong.' },
  { term: 'Sigma level', definition: 'A grade for a process, read from a table of defects per million opportunities.' },
  { term: 'Specification limits', definition: 'The lowest and the highest value that the customer or designer accepts.' },
  { term: 'Rolled yield', definition: 'The share of units that pass all steps right the first time. Also called rolled throughput yield.' },
  { term: 'Hidden factory', definition: 'Rework and repeated checks that make nothing new and do not show in the final count.' },
  { term: 'Critical to quality (CTQ)', definition: 'A feature on which the customer’s judgement hangs.' },
  { term: 'Design of experiments', definition: 'Tests in which several factors are varied by plan, so that the effect of each can be seen.' },
  { term: 'Project charter', definition: 'One sheet with goal, limits, team, date and money of a project.' },
  { term: 'Process owner', definition: 'The person who answers for a process and keeps the gain after a project.' },
  { term: 'Process capability', definition: 'How well the spread of a process fits between its limits.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M2',
    unitTitle: 'Quality cost management',
    title: 'Six Sigma',
    theory: true,
    summary: 'Defects per million opportunities; spread, limits and the sigma level read from a table; the share of units right the first time through all steps; DMAIC for what exists and DMADV for what is new; leaders, champions and belts; and what a project is worth in real money.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
