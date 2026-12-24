/**
 * T19 Line balancing: the topic pack. The order of tasks, cycle time, the lowest number of stations, placing tasks by
 * the longest-task rule, efficiency and balance delay, the cost of idle time, and what makes a line faster.
 */
import { toDecimals } from '@/engine/math/round';
import { assignTasks, efficiency, leastStations, workContent, type LineTask, type Station } from '@/engine/operations/balancing';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lanePicture } from './T16.drawing';
import { networkPicture } from './T19.drawing';

const T = 'T19';

const concepts: Concept[] = [
  { id: 'c1', title: 'A line and the order of its tasks', oneLiner: 'Each station repeats its few tasks on every unit. Some tasks must wait for others.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Cycle time', oneLiner: 'Working time ÷ units wanted. A finished unit leaves the line once in every cycle.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Lowest number of stations', oneLiner: 'All task times ÷ cycle time, rounded up. The real plan may need more.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Placing tasks by a rule', oneLiner: 'Of the tasks that may come now and still fit, take the longest. If none fits, open a new station.', links: ['c1', 'c3', 'c5'] },
  { id: 'c5', title: 'Efficiency and balance delay', oneLiner: 'The share of the paid station time that is used, and the share that is lost.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Idle time and what it costs', oneLiner: 'Workers are paid for the whole cycle, also for the seconds without work.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Making the line faster', oneLiner: 'Only a change at the slowest station raises the output.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- worked figures

/** A solar lamp: seven tasks with their seconds. */
const NAMES = ['Set the battery in the base', 'Connect the switch', 'Fit the arm', 'Solder and test the circuit', 'Clip in the reflector', 'Close the case', 'Pack the lamp'];
export const LAMP: LineTask[] = [
  { id: 'A', time: 30, after: [] },
  { id: 'B', time: 25, after: ['A'] },
  { id: 'C', time: 20, after: ['A'] },
  { id: 'D', time: 35, after: ['B'] },
  { id: 'E', time: 15, after: ['C'] },
  { id: 'F', time: 25, after: ['D', 'E'] },
  { id: 'G', time: 10, after: ['F'] },
];
export const WORK = workContent(LAMP);
export const SLOW = { cycle: 60, plan: assignTasks(LAMP, 60) };
export const FAST = { cycle: 50, plan: assignTasks(LAMP, 50) };
const pct = (n: number) => `${toDecimals(100 * n, 1)}%`;
const share = (p: { cycle: number; plan: Station[] }) => pct(efficiency(WORK, p.plan.length, p.cycle));
const lost = (p: { cycle: number; plan: Station[] }) => pct(1 - efficiency(WORK, p.plan.length, p.cycle));
const say = (plan: readonly Station[]) => plan.map((s) => `${s.tasks.join(', ')} (${s.work})`).join('; ');
const timeOf = (id: string) => LAMP.find((t) => t.id === id)?.time ?? 0;
const PLACES = [[28, 72], [110, 30], [110, 114], [194, 30], [194, 114], [272, 72], [342, 72]] as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Station 1 has the tasks A and B, with 55 seconds of work. Station 2 is still empty. Which tasks may be placed there now, and which one is taken?',
    hints: ['Which tasks wait only for A or B?'],
    working: 'C waits for A, and D waits for B. Both are free now. E still waits for C. D has 35 seconds, C has 20.',
    explanation: 'C and D may be placed, and both fit. D is taken, as it is longer. C follows, since 25 seconds are left and it needs 20.',
    choices: [
      ['Only C is free, so C is taken', 'Followed the letters of the table.', 'D waits for B only, and B is placed.', 'key'],
      ['C, D and E are free, and D is taken', 'Placed E before the task that it waits for.', 'E must wait for C, which has no place yet.'],
      'C and D are free, and D is taken',
      ['C and D are free, and C is taken', 'Took the shorter task.', 'The rule takes the longest task that fits.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `With a cycle of 60 seconds, the plan has three stations with ${SLOW.plan.map((s) => s.work).join(', ')} seconds of work. What happens if the belt is set to 55 seconds, with the same tasks at each station?`,
    hints: ['Does any station have more than 55 seconds of work?'],
    working: `${WORK} ÷ (3 × 55) = ${pct(WORK / 165)}. Output in 27,000 seconds: 490 whole lamps in place of 450.`,
    explanation: `It works, since no station has more than 55 seconds of work. More lamps are made in the same time, and the efficiency rises from ${share(SLOW)} to ${pct(WORK / 165)}.`,
    choices: [
      ['A fourth station is needed', 'Took each shorter cycle for a reason to add a station.', 'All three stations finish their tasks within 55 seconds.', 'key'],
      'The efficiency and the output rise',
      ['The efficiency falls, as the workers have less time', 'Mixed up time and use of time.', 'The work stays the same, and less time is paid for each lamp.'],
      ['Nothing changes, as the tasks are the same', 'Forgot the pace of the belt.', 'A lamp now leaves the line every 55 seconds, not every 60.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Passing plates along**',
      'Three friends wash up. One washes, one dries, one puts the plates away. If washing takes twice as long as the rest, two of them stand and wait. Shift a part of the washing to a friend who waits, and all are done sooner.',
      '',
      'An assembly line works in the same way. A product passes several **stations**, and each one repeats its own few tasks on every unit. **Line balancing** shares out the tasks so that all stations have nearly the same amount of work.',
      '',
      'Two things limit the choice:',
      '- **Precedence:** some tasks must wait for others. The case cannot be closed before the battery is in.',
      '- **Cycle time:** the time from one finished unit to the next. No station may need longer than this.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a solar lamp',
    md: [
      'A workshop wants 450 lamps in a shift of 8 hours, with 30 minutes for breaks. How many stations does the line need?',
      '',
      '**Cycle time** = working time ÷ units wanted. The line runs for 7.5 hours, or 27,000 seconds: 27,000 ÷ 450 = **60 seconds**.',
      '',
      `**Lowest number of stations** = all task times ÷ cycle time, rounded up. The tasks take ${WORK} seconds: ${WORK} ÷ 60 = ${toDecimals(WORK / 60, 2)}, so at least **${leastStations(WORK, 60)} stations**. Two would offer only 120 seconds in a cycle.`,
    ].join('\n'),
    table: {
      caption: 'Tasks on one lamp',
      head: ['Task', 'Seconds', 'Comes after'],
      rows: LAMP.map((t, i) => [`${t.id}  ${NAMES[i]}`.replace('  ', ': '), String(t.time), t.after.join(', ') || '–']),
    },
  },
  {
    type: 'diagram',
    svg: networkPicture(LAMP.map((t, i) => ({ ...t, x: PLACES[i]?.[0] ?? 0, y: PLACES[i]?.[1] ?? 0 }))),
    alt: 'A network of seven circles with letters and seconds. Arrows run from A to B and C, from B to D, from C to E, from D and E to F, and from F to G.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Placing the tasks',
    steps: [
      { title: 'The rule', md: 'Look at the tasks that **may come now**, as all tasks before them are placed. Of those that still **fit** into the station, take the **longest**. If two are equally long, take the one with more followers. If they are still equal, either will do. If none fits, open the next station.' },
      { title: 'Station 1', md: 'Only A may begin: 30 seconds, 30 are left. Now B (25) and C (20) are free. B is longer and fits. 5 seconds are left, too few for C or D.' },
      { title: 'Station 2', md: 'D (35) and C (20) are free. D comes first, then C. 5 seconds are left, and E needs 15.' },
      { title: 'Station 3', md: 'E, then F, then G: 15 + 25 + 10 = 50 seconds. All tasks have a place.' },
      { title: 'Efficiency', md: `Three stations are paid for 60 seconds each on every lamp. ${WORK} ÷ (3 × 60) = **${share(SLOW)}**. The rest, **${lost(SLOW)}**, is the **balance delay**: 5 + 5 + 10 = 20 seconds of idle time out of 180. The same efficiency comes from the lowest number **before** rounding: ${toDecimals(WORK / 60, 2)} ÷ 3.` },
    ],
  },
  {
    type: 'diagram',
    svg: lanePicture(SLOW.plan.map((s, i) => {
      let start = 0;
      return { name: `Station ${i + 1}`, blocks: s.tasks.map((id) => ({ start, end: (start += timeOf(id)), label: id })) };
    }), 60, 10, 'Seconds of one cycle'),
    alt: 'Three rows for three stations over one cycle of 60 seconds. Station 1 has A and B up to 55 seconds, station 2 has D and C up to 55, station 3 has E, F and G up to 50. The ends of the rows are empty.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**If more lamps are wanted**',
      `For 540 lamps in the shift, the cycle must fall to 27,000 ÷ 540 = 50 seconds. The rule now gives ${say(FAST.plan)}: **${FAST.plan.length} stations**, with an efficiency of only ${share(FAST)}. The fourth worker brings a lot of idle time along.`,
      '',
      '**The slowest station sets the pace**',
      '- If the belt is not timed, the cycle is as long as the work of the slowest station. Speeding up another station only adds idle time there.',
      '- Take work off the slowest station: move a task to a station with idle time, use a better tool, or add a second place beside it.',
      '- A task longer than the cycle fits nowhere. It needs places side by side, a split, or a faster method.',
      '',
      '**Rules are only aids**',
      'Other rules exist, such as “the task with the most followers first”. Different rules can give different plans. None of them assures the lowest number of stations.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not give every worker a whole lamp to build?**',
      `Then there would be no idle time from an uneven line. But each worker would need all tools and all skills, and ${WORK} seconds for a lamp. On a line, short tasks are learnt quickly, and each tool is bought once.`,
      'The price is that all stations hang together: the line loses the seconds in which some wait for others. Balancing keeps this loss small.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Line balancing', 'Sharing out the tasks among the stations so that each has nearly the same amount of work, no more than the cycle time, and the order is kept.', 'Stations with 55, 55 and 50 seconds.', 'Giving each station the same number of tasks.'),
  card('c1', 'Precedence', 'The order that the work itself demands: a task may begin only when certain others are done.', 'The case is closed after the battery is in.', 'Taking the order of the table for the order of the work.'),
  card('c1', 'Followers of a task', 'All tasks that must wait for it, directly or through others.', 'C comes before E, and E before F and G: C has three followers.', 'Counting only the next task.'),
  card('c2', 'Cycle time for a wanted output', 'Working time ÷ units wanted. Breaks are taken off the shift first.', '27,000 seconds ÷ 450 units = 60 seconds.', 'Dividing the units by the time.'),
  card('c2', 'Output of a line', 'Working time ÷ cycle time.', '28,800 seconds ÷ 60 = 480 units.', 'Dividing by the time of all tasks together.'),
  card('c2', 'Which station sets the cycle, if the belt is not timed?', 'The slowest one, with the most work on a unit.', 'With 40, 52 and 45 seconds, the cycle is 52.', 'Taking the average of the stations.'),
  card('c3', 'Lowest number of stations', 'Sum of all task times ÷ cycle time, rounded up.', '160 ÷ 60 = 2.67: three stations.', 'Rounding 2.3 down to 2.'),
  card('c3', 'Why may a real plan need more than the lowest number?', 'Tasks are whole and tied to an order, so gaps stay that nothing fits into.', '160 ÷ 50 = 3.2 gives four, but another line might need five.', 'Promising the lowest number before the tasks are placed.'),
  card('c4', 'Rule of the longest task', 'Of the tasks that may come now and still fit, place the longest. If none fits, open the next station.', 'Free: C (20) and D (35), room for 60: D goes first.', 'Taking the longest of all tasks, free or not.'),
  card('c4', 'Rule of the most followers', 'Of the tasks that may come now and fit, place the one with the most tasks waiting for it.', 'B has three followers and C has one: B goes first.', 'Expecting the same plan from every rule.'),
  card('c5', 'Efficiency of a line', 'Work on one unit ÷ (stations × cycle time).', '160 ÷ (3 × 60) = 88.9%.', 'Dividing by the number of tasks.'),
  card('c5', 'Efficiency from the number of stations', 'Lowest number before rounding ÷ stations of the plan. It gives the same figure as work ÷ (stations × cycle time).', '160 ÷ 60 = 2.67, and 2.67 ÷ 3 = 88.9%.', 'Rounding 2.67 up to 3 first. This would give 100%.'),
  card('c5', 'Balance delay', 'The share of the paid station time that is idle: 100% − efficiency.', '20 of 180 seconds: 11.1%.', 'Dividing the idle time by the work.'),
  card('c5', 'How does the efficiency change if a station is added and the cycle stays?', 'It falls, since more time is paid for the same work.', '160 ÷ (4 × 60) = 66.7%.', 'Thinking that more stations always help.'),
  card('c6', 'Idle time of a line for one unit', 'Stations × cycle time − work on one unit.', '3 × 60 − 160 = 20 seconds.', 'Counting only one station.'),
  card('c6', 'Wages for one unit on a line', 'Wages of all stations in an hour ÷ units in an hour.', '4 workers at ₹ 150, 60 units: ₹ 10.', 'Paying only for the seconds with work.'),
  card('c7', 'A task longer than the cycle time', 'Set up places side by side, split the task, or find a faster method.', '100 seconds, cycle 60: two places, one free every 50 seconds.', 'Moving it to a station with idle time.'),
  card('c7', 'Where must time be saved to raise the output?', 'At the slowest station. The next slowest is then the new limit.', '52, 45, 40: saving 10 at the first makes 45 the new cycle.', 'Expecting the full saving of 10 seconds.'),
  card('c7', 'Drawbacks of very short tasks', 'They are dull and tiring, and mistakes creep in. Changing places helps.', 'One turn of a screw, 600 times a day.', 'Looking only at the efficiency.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A line has two stations. Station 1 has one task of 48 seconds. Station 2 has five tasks of 46 seconds together. The worker at station 2 says the line is badly balanced: “I have five tasks, and my neighbour has one.” What do you answer?',
    hints: ['What is shared out on a line: tasks or time?'],
    working: 'Station 1: 48 seconds. Station 2: 46 seconds. They differ by 2 seconds in a cycle.',
    explanation: 'The line is well balanced. What counts is the time of the tasks. The two stations have 48 and 46 seconds of work.',
    choices: [
      ['Station 1 should take over two tasks', 'Balanced the number of tasks.', 'Station 1 would then have far more than 48 seconds, and the line would become slower.', 'key'],
      ['Two tasks should be dropped', 'Left out work that the product needs.', 'Balancing moves tasks. It does not strike them out.'],
      'The line is well balanced, as the times are nearly equal',
      ['A third station is needed', 'Added a station without need.', 'It would add wages, and station 1 would still need 48 seconds.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The tasks on a unit take 200 seconds and the cycle time is 50 seconds. One task alone takes 62 seconds. A trainee plans four stations, as 200 ÷ 50 = 4. What is wrong?',
    hints: ['Where would the long task go?'],
    working: 'No station may have more than 50 seconds. The task of 62 seconds fits into none.',
    explanation: 'The long task does not fit into any station. It must be split, speeded up, or done at two places side by side before the plan can work.',
    choices: [
      ['Nothing: 200 ÷ 50 has no rest', 'Relied on the division alone.', 'The division treats the work like water that can be poured. Tasks are whole.', 'key'],
      ['The number must be rounded up to five', 'Rounded a whole number.', 'A fifth station does not help either, as the task needs 62 seconds at one place.'],
      ['The cycle time must fall to 40 seconds', 'Shortened the cycle.', 'Then the long task fits even less.'],
      'The task of 62 seconds fits into no station',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Line X has an efficiency of 95% and makes 300 units a day. Line Y has an efficiency of 80% and makes 400 of the same units a day. The market takes 400. The manager wants line X “because it is better balanced”. What do you say?',
    hints: ['What does efficiency measure, and what does it leave out?'],
    working: 'Efficiency is the share of the paid station time that is used. It does not say how many units are made.',
    explanation: 'Efficiency alone does not decide. Line X leaves 100 units of demand unserved. The gain from these units must be set against the higher idle time of line Y.',
    choices: [
      ['Line X, as a higher efficiency always means a higher profit', 'Took efficiency for profit.', 'A well-filled line may still make too little for the market.', 'key'],
      'Compare the gain on 100 more units with the cost of the idle time',
      ['Line Y, as efficiency does not matter', 'Left out the cost of idle time.', 'Idle time is paid. It has to be weighed, not ignored.'],
      ['Neither, as a good line reaches 100%', 'Expected a perfect line.', 'With whole tasks in a fixed order, some idle time nearly always stays.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Three stations need 60, 45 and 58 seconds. A new tool cuts the work of the first station from 60 to 40 seconds. The seller of the tool promises “one third less time, so half as many units again”. By how much does the output really rise?',
    hints: ['Which station is the slowest after the change?'],
    working: 'New cycle: the largest of 40, 45 and 58, which is 58. Output: 60 ÷ 58 = 1.034 times the old one.',
    explanation: 'By about 3.4%. The third station now sets the pace with 58 seconds. The cycle falls by 2 seconds only.',
    choices: [
      ['By 50%, since 60 ÷ 40 = 1.5', 'Let the changed station set the pace.', 'The third station still needs 58 seconds for each unit.', 'key'],
      ['Not at all, as the other stations are the same', 'Left out that the first station was the slowest.', 'The cycle falls from 60 to 58 seconds.'],
      ['By about 14%, since 163 ÷ 143 = 1.14', 'Compared the work on one unit.', 'The output follows the slowest station, not the sum of the work.'],
      'By about 3.4%, since 60 ÷ 58 = 1.034',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A line has four stations and a cycle of 60 seconds. The work on a unit takes 204 seconds. Demand falls, and the belt is slowed down to 75 seconds. The tasks stay where they are. What happens to the wages for one unit?',
    hints: ['For how many seconds are the four workers paid on each unit?'],
    working: 'Before: 4 × 60 = 240 paid seconds. After: 4 × 75 = 300. The work of 204 seconds would now fit into three stations of 75, at best: 225.',
    explanation: 'They rise by a quarter, as 300 seconds are paid in place of 240. The line should be balanced anew. If the tasks allow it, three stations are enough.',
    choices: [
      ['They stay the same, as the work is still 204 seconds', 'Counted only the time with work.', 'The workers are paid for the whole cycle, also for the longer waits.', 'key'],
      'They rise by 25%, and the line should be balanced anew',
      ['They fall, as fewer units are made', 'Took the wages of the day for those of a unit.', 'The wages of a day are the same, and they are spread over fewer units.'],
      ['They rise by 25%, and nothing can be done', 'Stopped too early.', '204 ÷ 75 = 2.72. Perhaps three stations are enough.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a lamp every minute'),
  cardsLevel(T, 2, 'Cards: cycles, stations and gaps'),
  questionLevel(T, 3, 'recognition', 'Words and first sums', 10, 0.8, {
    templateIds: ['T19.name-the-term', 'T19.true-about-a-line', 'T19.cycle-time-for-an-output', 'T19.output-of-a-line'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Order, cycle and stations', 10, 0.7, {
    templateIds: ['T19.followers-of-a-task', 'T19.cycle-time-for-an-output', 'T19.lowest-number-of-stations', 'T19.efficiency-of-a-line'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'One task after the other', 8, 0.7, {
    templateIds: ['T19.order-that-is-allowed', 'T19.task-placed-next', 'T19.places-side-by-side', 'T19.tf-measures'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Idle time and balance delay', 10, 0.7, {
    templateIds: ['T19.balance-delay', 'T19.idle-seconds-for-a-unit', 'T19.labour-cost-of-a-unit', 'T19.true-about-the-measures'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Whole plans', 10, 0.7, {
    templateIds: ['T19.tasks-of-a-station', 'T19.stations-in-the-plan', 'T19.efficiency-of-the-plan', 'T19.wages-for-idle-time', 'T19.output-gained-by-a-move'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Assembly line', definition: 'A row of stations through which every unit passes in the same order.' },
  { term: 'Station', definition: 'A place on the line where one worker, or a team, does a fixed set of tasks.' },
  { term: 'Task', definition: 'A piece of work that is not divided further.' },
  { term: 'Precedence', definition: 'The rule that a task may begin only when certain other tasks are done.' },
  { term: 'Follower', definition: 'A task that must wait for a given task, directly or through others.' },
  { term: 'Cycle time', definition: 'The time from one finished unit to the next, and the most work that a station may have.' },
  { term: 'Work content', definition: 'The sum of the times of all tasks on one unit.' },
  { term: 'Lowest number of stations', definition: 'Work content divided by cycle time, rounded up.' },
  { term: 'Line balancing', definition: 'Sharing out tasks among stations so that they have nearly equal work.' },
  { term: 'Efficiency of a line', definition: 'Work content as a share of stations × cycle time.' },
  { term: 'Balance delay', definition: 'The share of the paid station time that is idle.' },
  { term: 'Idle time', definition: 'The part of a cycle in which a station has no work.' },
  { term: 'Bottleneck', definition: 'The slowest station, which limits the output of the whole line.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Line balancing',
    summary:
      'Sharing out the tasks of an assembly line: cycle time from the output wanted, the lowest number of stations, placing tasks by a rule without breaking their order, efficiency and balance delay, the cost of idle time, and how to make the line faster.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
