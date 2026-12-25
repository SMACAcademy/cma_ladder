/**
 * T16 Scheduling and sequencing of jobs: the topic pack. Who waits for whom at one machine and by which rule, then
 * the best order on two and on three machines, the idle time that is left, and what it costs.
 */
import { toDecimals } from '@/engine/math/round';
import { johnson, runOne, runShop, twoFromThree, type DueJob, type ShopJob } from '@/engine/operations/sequencing';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lanePicture } from './T16.drawing';

const T = 'T16';

const concepts: Concept[] = [
  { id: 'c1', title: 'Route, load, order and clock', oneLiner: 'Routing gives the way, loading the machine, sequencing the turn, scheduling the hours.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Priority rules for one machine', oneLiner: 'By arrival, by length of work, by promised date, or by both together.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Judging an order on one machine', oneLiner: 'The total time never changes. Finishing days, delays and jobs in the shop do.', links: ['c2'] },
  { id: 'c4', title: 'Johnson’s rule for two machines', oneLiner: 'Short on the first machine goes to the front, short on the second to the back.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Elapsed time and idle time', oneLiner: 'Write down in and out for each job. Total time less work is idle time.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Three machines', oneLiner: 'Two sums turn three machines into two, if the middle one is never the narrow point.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'What an order costs, and the limits', oneLiner: 'Fewer idle hours save wages and hire. Due dates and stocks are left out.', links: ['c5'] },
];

// ---------------------------------------------------------------- worked figures

/** Five orders for picture frames: hours for sawing and for varnishing. */
export const FRAMES: ShopJob[] = [
  { id: 'A', times: [6, 3] },
  { id: 'B', times: [4, 7] },
  { id: 'C', times: [8, 5] },
  { id: 'D', times: [2, 4] },
  { id: 'E', times: [9, 10] },
];
export const BEST = johnson(FRAMES);
export const PLAN = runShop(FRAMES, BEST);
export const LISTED = runShop(FRAMES, FRAMES.map((j) => j.id));

/** Four lots of shirts: hours for cutting, sewing and pressing. */
export const SHIRTS: ShopJob[] = [
  { id: 'A', times: [8, 3, 5] },
  { id: 'B', times: [10, 5, 4] },
  { id: 'C', times: [6, 2, 9] },
  { id: 'D', times: [9, 4, 7] },
];
export const SUMS = twoFromThree(SHIRTS);
export const THREE = runShop(SHIRTS, johnson(SUMS));

/** Four repairs at one bench, in days. */
export const REPAIRS: DueJob[] = [
  { id: 'A', time: 6, due: 8 },
  { id: 'B', time: 2, due: 15 },
  { id: 'C', time: 5, due: 6 },
  { id: 'D', time: 3, due: 12 },
];
const RULES: [string, string[]][] = [
  ['First come, first served', ['A', 'B', 'C', 'D']],
  ['Shortest work first', ['B', 'D', 'C', 'A']],
  ['Earliest due date', ['C', 'A', 'D', 'B']],
];
export const COMPARED = RULES.map(([name, order]) => ({ name, order, run: runOne(REPAIRS, order) }));

const SHORT = (COMPARED[1] as (typeof COMPARED)[number]).run;

const dash = (ids: readonly string[]) => ids.join(' – ');
const picture = lanePicture(
  ['Sawing', 'Varnish'].map((name, m) => ({ name, blocks: PLAN.rows.map((r) => ({ start: r.in[m] as number, end: r.out[m] as number, label: r.id })) })),
  PLAN.elapsed,
  5,
  'Hours',
);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The four repairs of the lesson (6, 2, 5 and 3 days) are done at one bench. The owner looks for an order in which all four are finished in fewer than 16 days. What do you say?',
    hints: ['Is the bench ever idle?'],
    working: 'The bench works without a break in every order: 6 + 2 + 5 + 3 = 16 days.',
    explanation: 'There is none. On one machine the order settles only who waits, not how long all the work takes.',
    choices: [
      ['Shortest work first does it', 'Took the lowest average for the lowest total.', 'The average finishing day falls, but the last repair still ends on day 16.', 'key'],
      ['Earliest due date does it', 'Took fewer delays for less work.', 'The promises are kept better, but the work is the same.'],
      'No order can do that',
      ['Longest work first does it', 'Thought that long work should be out of the way.', 'The last repair still ends on day 16, and the others wait longer.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the plan for the frames, the varnisher waits twice: from hour 0 to 2, and from hour 13 to 15. Could another order of the five jobs avoid both waits?',
    hints: ['What can be varnished at hour 0?'],
    working: 'At the start nothing has been sawn yet. The smallest wait possible is the shortest sawing time, 2 hours.',
    explanation: 'No. Some wait at the start is certain. Since Johnson’s rule gives the least total time, and the work takes 29 hours, no order has fewer than 4 idle hours at the varnish.',
    choices: [
      ['Yes, if the longest job is sawn first', 'Made the first wait longer.', 'The varnisher would then wait for 9 hours at the start.', 'key'],
      ['Yes, if both begin with different jobs', 'Let a job be varnished before it is sawn.', 'Every frame must be sawn first.'],
      ['Yes, but the total time would then be longer', 'Took a longer total for less idle time.', 'The hours of work are fixed, so a longer total means more idle time.'],
      'No, some wait is left in every order',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const inOut = PLAN.rows.map((r, i) => {
  const free = i === 0 ? 0 : (PLAN.rows[i - 1]?.out[1] as number);
  return [r.id, String(r.in[0]), String(r.out[0]), String(r.in[1]), String(r.out[1]), String((r.in[1] as number) - free)];
});

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four questions before work starts**',
      'Your mixer grinder is at the repair shop. “When will it be ready?” The answer depends on more than the repair itself. It depends on who is before you. A works manager answers four questions:',
      '',
      '- **Routing:** which operations, in which order, on which kind of machine?',
      '- **Loading:** which machine or person gets the job?',
      '- **Sequencing:** which of the waiting jobs comes first?',
      '- **Scheduling:** at what hour does each operation start and end?',
      '',
      'A schedule can run **forward**: start now, when is it ready? Or **backward**: it is promised for Friday, when must we start? It works best if tasks are small, machines are evenly loaded, and jobs flow the same way.',
      '',
      '**One machine: rules for the next job**',
      '- **First come, first served.** Fair, but blind to dates and to the length of the work.',
      '- **Shortest processing time.** The quickest job first.',
      '- **Earliest due date.** The nearest promise first.',
      '- **Least slack.** Slack = days left − days of work. The smallest goes first.',
      '- **Critical ratio.** Days left ÷ days of work. The smallest goes first. Below 1, the job is behind.',
      '',
      'Last come, first served and longest work first also occur, mostly by accident: the paper on top of the pile is taken.',
      'All these rules assume that no new job comes in, that times and dates are fixed, and that nothing breaks down.',
      '',
      '**How an order is judged**',
      '- **Flow time:** from the arrival of a job to its end. If all jobs are there at the start, it is the finishing day.',
      '- **Tardiness:** the days after the due date. A job in time has nil, never a negative figure.',
      `- **Average number of jobs in the shop:** total of the flow times ÷ total time. For the shortest work first in the table below, ${SHORT.flow} ÷ ${SHORT.elapsed} = ${toDecimals(SHORT.flow / SHORT.elapsed, 2)}. No other order has fewer.`,
      '- **Weighted average flow time,** if some jobs matter more: flow time × weight, added up, ÷ sum of the weights. It is lowest if the job with the lowest time ÷ weight goes first.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four repairs at one bench: A 6 days (due in 8), B 2 (due in 15), C 5 (due in 6), D 3 (due in 12)',
      head: ['Rule', 'Order', 'Finished on day', 'Average', 'Days late, total', 'Last job ends'],
      rows: COMPARED.map(({ name, order, run }) => [name, dash(order), run.rows.map((x) => x.finish).join(', '), String(run.flow / 4), String(run.late), String(run.elapsed)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: two machines and Johnson’s rule',
    md: [
      'Five orders for picture frames are first sawn, then varnished. Which order has all of them finished soonest?',
      '',
      '**The rule.** Look for the smallest time in the whole table.',
      '- It stands under the **first** machine: the job takes the first free place.',
      '- It stands under the **second** machine: the job takes the last free place.',
      '- Strike the job out and go on with the rest.',
      '',
      'The smallest time is 2, for sawing D: D goes first. Next 3, for varnishing A: A goes last. Then 4, for sawing B: B comes second. Then 5, for varnishing C: C comes last but one. E takes the place that is left.',
      '',
      `**Order: ${dash(BEST)}.** If two jobs tie for a place, either may go first, and the total time is the same.`,
    ].join('\n'),
    table: { caption: 'Hours for each order', head: ['Job', 'Sawing', 'Varnishing'], rows: FRAMES.map((j) => [j.id, ...j.times.map(String)]) },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: `Two lines of bars over ${PLAN.elapsed} hours. Sawing: ${PLAN.rows.map((r) => `${r.id} from ${r.in[0]} to ${r.out[0]}`).join(', ')}, then nothing. Varnishing: ${PLAN.rows.map((r) => `${r.id} from ${r.in[1]} to ${r.out[1]}`).join(', ')}, with gaps from 0 to 2 and from 13 to 15.`,
  },
  {
    type: 'steps',
    title: 'Total time and idle time',
    steps: [
      { title: 'Sawing', md: `One job after the other without a break: ${PLAN.rows.map((r) => `${r.id} ${r.in[0]} to ${r.out[0]}`).join(', ')}.` },
      { title: 'Varnishing', md: `A job starts when it has been sawn **and** the varnisher is free. Take the later hour. ${inOut.map((r) => `${r[0]} ${r[3]} to ${r[4]}`).join(', ')}.` },
      { title: 'Total elapsed time', md: `The last job ends at hour **${PLAN.elapsed}**. In the order A to E it would be hour ${LISTED.elapsed}.` },
      { title: 'Idle time', md: `Total time less hours of work. Sawing: ${PLAN.elapsed} − 29 = ${PLAN.idle[0]} hours, all at the end. Varnishing: ${PLAN.elapsed} − 29 = ${PLAN.idle[1]} hours: 2 at the start, 2 between B and E.` },
      { title: 'In money', md: `If both workers are paid until the last job is done, the best order saves ${LISTED.elapsed - PLAN.elapsed} hours of both wages. A machine on hire is saved for the same hours.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why short jobs in front, and short jobs at the back?**',
      'The second machine can do nothing until the first job arrives. So begin with a job that is over quickly on the first machine, and that then keeps the second one busy for long. A cushion of work builds up in front of it.',
      'At the end, the first machine has finished, and all still wait for the second. So the last job should be short there. The hours of work are the same in every order. Only the waiting can be made smaller.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Three machines**',
      'Now each lot of shirts is cut, sewn and pressed. Johnson’s rule can still be used if the middle machine is never the narrow point:',
      '- the shortest time on the first machine is at least the longest on the second, **or**',
      '- the shortest time on the third machine is at least the longest on the second.',
      '',
      `Times: ${SHIRTS.map((j) => `${j.id} ${j.times.join(', ')}`).join('; ')}. The shortest cutting time is 6 and the longest sewing time is 5. One condition holds, and one is enough.`,
      '',
      `Make two machines out of three: first + second, and second + third. ${SUMS.map((j) => `${j.id} ${j.times[0]} and ${j.times[1]}`).join('; ')}. The rule gives **${dash(johnson(SUMS))}**.`,
      '',
      `Then forget the sums and go back to the **real** times. Cutting: ${THREE.rows.map((r) => `${r.id} ${r.in[0]} to ${r.out[0]}`).join(', ')}. Sewing: ${THREE.rows.map((r) => `${r.id} ${r.in[1]} to ${r.out[1]}`).join(', ')}. Pressing: ${THREE.rows.map((r) => `${r.id} ${r.in[2]} to ${r.out[2]}`).join(', ')}. All is done at hour **${THREE.elapsed}**.`,
      '',
      '**What the method leaves out**',
      'It takes for granted that all jobs are there at the start, pass the machines in the same order, and take just the times planned. Set-up is part of the times. It knows no due dates, no weights and no cost of half-finished goods. If the condition for three machines fails, the order it gives may be good, but nothing assures that it is best.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Routing, loading, sequencing and scheduling', 'Routing: the way through the works. Loading: which machine. Sequencing: which job first. Scheduling: start and end by the clock.', '“Lathe 2, after job 14, from 9:00 to 11:30”: loading, sequencing, scheduling.', 'Calling the order of operations on one product “sequencing of jobs”.'),
  card('c1', 'Forward and backward scheduling', 'Forward: from the start to the earliest end. Backward: from the promised date to the latest start.', 'Promised for hour 60, 45 hours needed: start by hour 15.', 'Forgetting the time for moving goods between operations.'),
  card('c1', 'Flow shop and job shop', 'Flow shop: all jobs pass the machines in the same order. Job shop: each order has a route of its own.', 'A bottling line is a flow shop, a repair works a job shop.', 'Using Johnson’s rule where the jobs take different routes.'),
  card('c2', 'Slack of a job', 'Time left until the due date − work still to be done. The job with the least slack goes first.', '9 days left, 7 days of work: slack 2.', 'Looking at the due date alone.'),
  card('c2', 'Critical ratio of a job', 'Time left until the due date ÷ work still to be done. The lowest goes first. Below 1 the job is behind.', '12 days left, 8 days of work: 1.5, ahead of plan.', 'Dividing the work by the time.'),
  card('c2', 'Five priority rules for one machine', 'First come, first served; shortest processing time; earliest due date; least slack; critical ratio.', 'A tailor who sews in the order of arrival uses the first.', 'Reading arrival or due date into the shortest-time rule.'),
  card('c3', 'Which rule gives the lowest average finishing time on one machine?', 'Shortest processing time first. With weights: lowest time ÷ weight first.', '2, 3 and 7 days: ends on days 2, 5 and 12.', 'Thinking that it shortens the total time too.'),
  card('c3', 'Flow time and tardiness', 'Flow time: from arrival to the end of the job, waiting included. Tardiness: days after the due date, never below nil.', 'Ends on day 11, due on day 9: 2 days late.', 'Letting early jobs make up for late ones.'),
  card('c3', 'Average number of jobs in the shop', 'Total of the flow times ÷ total elapsed time.', '46 ÷ 25 = 1.84 jobs.', 'Dividing by the number of jobs, which gives the average days of a job.'),
  card('c4', 'Johnson’s rule for two machines', 'Find the smallest time left. On the first machine: job to the front. On the second: job to the back. Strike it out and go on.', 'Smallest time 3 on the second machine: the job goes last.', 'Filling the places at the back from the front.'),
  card('c4', 'A tie in Johnson’s rule', 'Two jobs with the same smallest time on the same machine: either may come first. The least total time is the same.', 'A and B both take 4 on the first machine: A – B or B – A.', 'Thinking that only one order can be best.'),
  card('c5', 'When does a job start on the second machine?', 'At the later of two moments: it has left the first machine, and the job before it has left the second.', 'Arrives at 15, machine free at 13: start at 15.', 'Starting it as soon as it arrives, though the machine is busy.'),
  card('c5', 'Total elapsed time', 'From the start of the first job on the first machine to the end of the last job on the last machine.', 'Last job leaves the varnisher at hour 33.', 'Adding up all times, as if only one machine worked at a time.'),
  card('c5', 'Idle time of a machine', 'Total elapsed time − the machine’s hours of work.', '33 − 29 = 4 hours.', 'Leaving out the wait before the first job.'),
  card('c6', 'When may three machines be treated as two?', 'If the shortest time on the first, or on the third, is at least the longest time on the second. One condition is enough.', 'First at least 6, second at most 5: allowed.', 'Asking for both conditions, or comparing the longest times.'),
  card('c6', 'Made-up machines in a three-machine problem', 'First + second, and second + third. They serve only to find the order. The elapsed time comes from the real times.', '8, 3 and 5 give 11 and 8.', 'Working out the elapsed time with the sums.'),
  card('c7', 'What does a better order save?', 'The hours by which the total elapsed time falls, for every worker and machine paid by the hour until the end.', '6 hours × (₹ 150 + ₹ 200) = ₹ 2,100.', 'Counting only one of the two workers.'),
  card('c7', 'What does Johnson’s method leave out?', 'Due dates, weights of jobs, cost of half-finished goods, jobs that come later, and times that turn out longer.', 'A late penalty may matter more than two idle hours.', 'Taking the least elapsed time for the lowest cost in every case.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Order X is due in 6 days and needs 2 more days of work. Order Y is due in 9 days and needs 8. Only one of them can be worked on at a time. Which order do the rules put first?',
    hints: ['Work out the slack of both.'],
    working: 'Slack: X 6 − 2 = 4 days, Y 9 − 8 = 1 day. Critical ratio: X 3.0, Y 1.125. Due date: X 6, Y 9.',
    explanation: 'The due date puts X first, but slack and critical ratio put Y first. If X went first, Y would end on day 10, one day late. With Y first, X ends on day 10, four days late. So a rule helps to choose, but it does not settle what matters more.',
    choices: [
      ['All of them put X first, as it is due sooner', 'Looked only at the due dates.', 'Slack and critical ratio also look at the work that is left, and Y has little time to spare.', 'key'],
      'The due date puts X first, slack puts Y first',
      ['The due date puts Y first, slack puts X first', 'Exchanged the two rules.', 'X is due sooner. Y has less slack.'],
      ['All of them put Y first, as it needs more work', 'Looked only at the work.', 'Under the earliest due date, X with 6 days comes before Y with 9.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A photo studio has one printer and takes the shortest job first. New small jobs come in all day. What is the likely complaint?',
    hints: ['Who never gets to the front?'],
    working: 'Each new small job is placed before the big one.',
    explanation: 'Customers with a big job wait very long. Firms often bring in a limit: after so many days, a job goes to the front whatever its length.',
    choices: [
      ['Customers with small jobs wait longest', 'Turned the rule round.', 'Small jobs go to the front.', 'key'],
      ['The printer stands idle between the jobs', 'Took the order for a cause of idle time.', 'As long as jobs are waiting, the printer works in any order.'],
      ['Customers who came first are always served last', 'Took the rule for “last come, first served”.', 'A small job that came first is still done early.'],
      'Customers with a big job wait very long',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Four jobs go first to machine M and then to machine N. The hours on M are A 5, B 9, C 3 and D 7. On N they are A 8, B 4, C 6 and D 7. Which jobs may stand in the second place under Johnson’s rule?',
    hints: ['Place C, B and A first. What is left?'],
    working: 'C (3 on M) goes first, B (4 on N) goes last, A (5 on M) goes second. D has 7 on both machines and takes the third place, the only one left.',
    explanation: 'Only A. D has the same time on both machines, and that would leave a choice, but by then only one place is free.',
    choices: [
      'Only A',
      ['A or D, since D has equal times', 'Let the tie in D open a second order.', 'When D’s turn comes, only the third place is free.', 'key'],
      ['Only D', 'Put D before A.', 'A has 5 hours on M, and this is smaller than 7.'],
      ['Only C', 'Counted the places from the back.', 'C has the smallest time of all, on M, so it goes first.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'On three machines the shortest and longest times are 4 to 9 hours, 3 to 6 hours and 5 to 12 hours. A planner adds up the times in pairs and finds an order with Johnson’s rule. What can be said about this order?',
    hints: ['Compare 4 and 5 with the longest time on the second machine.'],
    working: 'The longest time on the second machine is 6. The shortest are 4 on the first and 5 on the third. Neither is 6 or more.',
    explanation: 'It may be a good order, but it is not certain to be the best. The condition fails, so other orders should be tried.',
    choices: [
      ['It is the best, as the second machine has the shortest times', 'Compared the machines as a whole.', 'The shortest time on the first or on the third machine must be at least 6.', 'key'],
      ['It is the best, as the rule works for any three machines', 'Forgot the condition.', 'With three machines the rule is safe only if the middle one is never the narrow point.'],
      'It may be good, but it need not be the best',
      ['It cannot be the best, as the condition fails', 'Took “not certain” for “impossible”.', 'The order may still happen to be the best one.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Johnson’s rule puts a hospital’s urgent order last, one day after its due date. The penalty is ₹ 40,000. Another order of the jobs delivers it in time but takes 3 hours more in all. Workers and machines cost ₹ 5,000 an hour until the last job is done. What should the firm do?',
    hints: ['Compare what each plan costs more than the other.'],
    working: 'Extra hours: 3 × ₹ 5,000 = ₹ 15,000. Penalty saved: ₹ 40,000. Gain: ₹ 25,000.',
    explanation: 'Leave the shortest plan. It costs ₹ 15,000 more in hours and saves ₹ 40,000. Johnson’s rule sees only the total time and knows no due dates.',
    choices: [
      ['Keep the rule’s order, as it is the cheapest', 'Took the shortest time for the lowest cost.', 'The rule does not know of the penalty of ₹ 40,000.', 'key'],
      'Use the longer plan and be ₹ 25,000 better off',
      ['Use the longer plan and be ₹ 40,000 better off', 'Left out the cost of the extra hours.', 'Three more hours cost ₹ 15,000.'],
      ['Use the longer plan and be ₹ 55,000 better off', 'Added the extra cost to the penalty saved.', 'The extra hours are a cost: 40,000 − 15,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: which job comes first?'),
  cardsLevel(T, 2, 'Cards: rules, orders and idle time'),
  questionLevel(T, 3, 'recognition', 'Stages and rules', 10, 0.8, {
    templateIds: ['T16.name-the-stage', 'T16.name-the-priority-rule', 'T16.true-about-scheduling', 'T16.order-under-a-rule'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'One machine', 10, 0.7, {
    templateIds: ['T16.order-under-a-rule', 'T16.average-finishing-time', 'T16.critical-ratio-of-a-job', 'T16.average-delay-under-a-rule', 'T16.average-number-of-jobs-in-the-shop', 'T16.schedule-forward-or-backward'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Two machines', 8, 0.7, {
    templateIds: ['T16.first-or-last-place', 'T16.order-by-johnsons-rule', 'T16.elapsed-time-of-an-order', 'T16.tf-johnsons-rule'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Idle time and three machines', 10, 0.7, {
    templateIds: ['T16.idle-time-of-the-second-machine', 'T16.elapsed-time-of-an-order', 'T16.when-three-become-two', 'T16.true-about-priority-rules'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'The best order and its cost', 10, 0.7, {
    templateIds: ['T16.least-elapsed-time', 'T16.order-on-three-machines', 'T16.least-elapsed-time-on-three-machines', 'T16.wages-saved-by-the-best-order', 'T16.cost-of-idle-machines'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Routing', definition: 'Fixing the operations of a product, their order and the kind of machine for each.' },
  { term: 'Loading', definition: 'Giving jobs to machines, work centres or people.' },
  { term: 'Sequencing', definition: 'Settling the order in which waiting jobs are done.' },
  { term: 'Scheduling', definition: 'Fixing when each operation starts and ends.' },
  { term: 'Priority rule', definition: 'A simple rule that says which waiting job is taken next.' },
  { term: 'Slack', definition: 'Time left until the due date less the work still to be done on a job.' },
  { term: 'Critical ratio', definition: 'Time left until the due date divided by the work still to be done; below 1 the job is behind.' },
  { term: 'Flow time', definition: 'The time from the arrival of a job to its end, waiting included.' },
  { term: 'Tardiness', definition: 'The time by which a job ends after its due date; nil for a job in time.' },
  { term: 'Johnson’s rule', definition: 'A rule that finds the order of jobs with the least total time on two machines passed in the same order.' },
  { term: 'Total elapsed time (makespan)', definition: 'The time from the start of the first job to the end of the last one.' },
  { term: 'Idle time', definition: 'Time in which a machine does not work while the set of jobs is being done.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Scheduling and sequencing of jobs',
    summary:
      'Routing, loading, sequencing and scheduling; priority rules for one machine and how to judge them; the best order on two machines and on three; total elapsed time, idle time and their cost.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
