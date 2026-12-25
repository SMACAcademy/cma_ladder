/**
 * N12 Crashing a project: the topic pack. A project shortened a day at a time with a second critical path on the way,
 * a penalty that moves the cheapest length, the shortest length, and the way back from full speed.
 */
import { formatRupees } from '@/engine/math/money';
import { giveBack, leastCosts } from '@/engine/operations/crashPlans';
import { crashByDays, type CrashJob } from '@/engine/operations/crashing';
import { eventTimes, jobPaths, pathTime, toJobs, type Arrow } from '@/engine/operations/network';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { networkPicture, type DrawnArrow, type DrawnEvent } from '../T/T24.drawing';
import { dayBars } from './N12.drawing';

const T = 'N12';
const rs = formatRupees;

const concepts: Concept[] = [
  { id: 'c1', title: 'What a day costs, and its limits', oneLiner: 'Cost slope, crash time, and where the extra money goes.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Several critical paths', oneLiner: 'Each needs a cut. A shared step cuts them all at once.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The cheapest length', oneLiner: 'Buy days while they bring more than they cost.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The shortest length', oneLiner: 'The longest path that is left at full speed, without waste.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Working backwards', oneLiner: 'Start at full speed and give days back, the dearest first.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'Dates, budgets and lump sums', oneLiner: 'What a wish of the client costs, and which offer is worth its price.', links: ['c3', 'c1'] },
  { id: 'c7', title: 'How costs behave', oneLiner: 'Direct cost rises with speed. Indirect cost falls with time.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example: a solar roof over a bus station

export const ROOF: Arrow[] = [
  { id: 'A', from: 1, to: 2, time: 7 },
  { id: 'B', from: 2, to: 3, time: 7 },
  { id: 'C', from: 2, to: 4, time: 11 },
  { id: 'Dummy', from: 3, to: 4, time: 0, dummy: true },
  { id: 'D', from: 3, to: 5, time: 8 },
  { id: 'E', from: 4, to: 5, time: 7 },
  { id: 'F', from: 5, to: 6, time: 6 },
];
const WORK: Record<string, string> = { A: 'Draw the plans', B: 'Set the pillars', C: 'Make the panels', D: 'Build the frame', E: 'Lay the cables', F: 'Mount the panels' };
const FASTER: Record<string, { most: number; slope: number }> = {
  A: { most: 1, slope: 13000 }, B: { most: 2, slope: 4000 }, C: { most: 3, slope: 2000 }, D: { most: 2, slope: 6000 }, E: { most: 1, slope: 7000 }, F: { most: 2, slope: 10000 },
};
export const JOBS: CrashJob[] = toJobs(ROOF).map((j) => ({ ...j, ...(FASTER[j.id] as { most: number; slope: number }) }));
export const PATHS = jobPaths(JOBS).map((p) => ({ p, t: pathTime(JOBS, p) })).sort((a, b) => b.t - a.t);
export const { steps: STEPS, tie: TIE } = crashByDays(JOBS);
export const PLANS = leastCosts(JOBS);
export const BACK = giveBack(JOBS);
export const [NORMAL, AGREED, DIRECT, INDIRECT, FINE] = [31, 26, 400000, 9000, 3000];
/** Total cost after so many days saved. */
export const totalAfter = (k: number): number => DIRECT + STEPS.slice(0, k).reduce((s, x) => s + x.cost, 0) + INDIRECT * (NORMAL - k) + FINE * Math.max(0, NORMAL - k - AGREED);

const TIMES = eventTimes(ROOF);
const PLACES: Record<number, [number, number]> = { 1: [22, 100], 2: [98, 100], 3: [180, 54], 4: [180, 146], 5: [262, 100], 6: [342, 100] };
const events: DrawnEvent[] = TIMES.map((e) => ({ event: e.event, x: (PLACES[e.event] as [number, number])[0], y: (PLACES[e.event] as [number, number])[1], earliest: e.earliest, latest: e.latest }));
const arrows: DrawnArrow[] = ROOF.map((a) => ({ from: a.from, to: a.to, label: a.dummy ? '' : `${a.id} ${a.time}`, critical: 'ACEF'.includes(a.id), dummy: a.dummy === true, side: 'CE'.includes(a.id) ? -1 : 1 }));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'At 28 days, two paths of the solar roof are critical: A – C – E – F and A – B – D – F. A day on B costs ₹ 4,000, on D ₹ 6,000, on E ₹ 7,000, on F ₹ 10,000 and on A ₹ 13,000. C cannot be cut any more. Which cut takes the project to 27 days at the least cost?',
    hints: ['Compare the cheapest pair with each step that both paths share.'],
    working: 'Pair: B and E, ₹ 4,000 + ₹ 7,000 = ₹ 11,000. Shared: F ₹ 10,000, A ₹ 13,000.',
    explanation: 'F alone, for ₹ 10,000. Both paths go through it, so one cut is enough.',
    choices: [
      ['B and E, for ₹ 11,000', 'Took the cheapest activity on each path.', 'It works, but F does the same for ₹ 1,000 less.', 'key'],
      'F, for ₹ 10,000',
      ['B, for ₹ 4,000', 'Took the cheapest activity of all.', 'A – C – E – F does not hold B and would still take 28 days.'],
      ['A, for ₹ 13,000', 'Took the first step that both paths share.', 'F lies on both paths as well and costs less.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The next day of a project costs ₹ 11,000. Indirect costs are ₹ 9,000 a day, and the penalty is ₹ 3,000 for each late day. Should this day be saved?',
    hints: ['Is the project still late at this point?'],
    working: 'Late: ₹ 9,000 + ₹ 3,000 = ₹ 12,000, more than ₹ 11,000. In time: ₹ 9,000, less than ₹ 11,000.',
    explanation: 'Only while the project is late. Then the day brings ₹ 12,000. Once the date is met, it brings ₹ 9,000 and costs more.',
    choices: [
      ['Yes, at any length of the project', 'Added the penalty at any length.', 'No penalty is saved once the agreed date is met.', 'key'],
      ['No, at no length of the project', 'Left out the penalty.', 'While the project is late, the day brings ₹ 12,000.'],
      ['Only if one path is critical', 'Mixed up cost and paths.', 'The ₹ 11,000 is the cost of the whole day, for all critical paths.'],
      'Only while the project is late',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Days for sale**',
      '“Floats, and shortening a project” at Intermediate level gave you the basic rules:',
      '- The **cost slope** is the price of one day: what full speed costs on top, divided by the days that it saves.',
      '- Cut only critical activities, and the cheapest first.',
      '- Stop when a day costs more than it saves.',
      '',
      'The Final asks for more. Two or three paths can be critical at once. A penalty or a bonus changes what a day is worth. And you should find the shortest length without waste, even if someone has already put all work on full speed.',
      '',
      '**Two kinds of cost.** The **direct cost** of the activities rises with speed: overtime, extra machines, goods by air. The **indirect cost** falls with time: site office, guards, interest. Their sum, drawn against the length, has the shape of a U. Its lowest point is the **optimum duration**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a solar roof over a bus station',
    md: [
      `At normal speed, the direct cost is ${rs(DIRECT)}. Indirect costs are ${rs(INDIRECT)} a day. The roof is promised for day ${AGREED}. Each later day costs a penalty of ${rs(FINE)}.`,
      '',
      ...PATHS.map((x, i) => `- **${x.p.join(' – ')}:** ${x.t} days${i === 0 ? '. This path is critical.' : ''}`),
    ].join('\n'),
    table: {
      caption: 'Activities of the solar roof',
      head: ['Activity', 'Comes right after', 'Normal time (days)', 'Crash time (days)', 'Cost of a day saved'],
      rows: JOBS.map((j) => [`${j.id} ${WORK[j.id]}`, j.after.length === 0 ? 'None' : j.after.join(', '), String(j.time), String(j.time - j.most), rs(j.slope)]),
    },
  },
  {
    type: 'diagram',
    svg: networkPicture(364, 200, events, arrows),
    alt: `The network of the solar roof with six events, from left to right. Each circle shows its number above, and below it the earliest time on the left and the latest time on the right: ${TIMES.map((e) => `event ${e.event}, ${e.earliest} and ${e.latest}`).join('; ')}. The arrows are ${ROOF.filter((a) => !a.dummy).map((a) => `${a.id} from ${a.from} to ${a.to} with ${a.time} days`).join(', ')}. A dashed dummy leads from 3 to 4. The critical path A, C, E, F is drawn with thick arrows.`,
  },
  {
    type: 'steps',
    title: 'Down a day at a time',
    steps: [
      { title: 'From 31 to 28 days: one critical path', md: 'On A – C – E – F, C is the cheapest: ₹ 2,000 a day. It can be cut by 3 days, and this is just the distance to A – B – D – F. So C goes down by 3 days, to its crash time. Now **two paths** take 28 days.' },
      { title: 'From 28 to 26 days: a shared step', md: 'Each critical path must lose a day. The cheapest pair is B and E: ₹ 4,000 + ₹ 7,000 = ₹ 11,000. But F lies on both paths and costs ₹ 10,000. **F** goes down by 2 days.' },
      { title: 'From 26 to 24 days', md: 'F is at its limit. Next comes the pair **B and E** for ₹ 11,000, and then **A** for ₹ 13,000. At 24 days, A, C, E and F are all at their crash times. This critical path is stuck, so 24 days is the **shortest length**.' },
      { title: 'The cheapest length', md: `Down to day ${AGREED}, a day brings ₹ 9,000 + ₹ 3,000 = ₹ 12,000. Before it, only ₹ 9,000. The cuts of ₹ 2,000 and ₹ 10,000 pay, and the one of ₹ 11,000 comes too late to pay. The cheapest length is **26 days**, for ${rs(totalAfter(5))}. Without the penalty, the firm would have stopped at 28 days.` },
      { title: 'What the other lengths cost', md: `${[0, 3, 4, 5, 6, 7].map((k) => `- ${NORMAL - k} days: ${k === 5 ? '**' : ''}${rs(totalAfter(k))}${k === 5 ? '**' : ''}`).join('\n')}\n\nThe shortest length costs ${rs(totalAfter(7) - totalAfter(5))} more than the cheapest one. If the town wants the roof on day 24, this is the least that it should pay on top.` },
    ],
  },
  {
    type: 'diagram',
    svg: dayBars(STEPS.map((s, i) => ({ to: NORMAL - i - 1, cost: s.cost / 1000, worth: (INDIRECT + (NORMAL - i > AGREED ? FINE : 0)) / 1000 }))),
    alt: `Seven columns for the days saved, from day 30 down to day 24. Their heights are the costs of these days in thousands of rupees: ${STEPS.map((s) => s.cost / 1000).join(', ')}. A dashed line shows what each day brings: 12 for the first five days, and 9 for the last two. The first five columns are filled and stay below the line. The last two are empty and rise above it.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Backwards from full speed, and three traps',
    steps: [
      { title: 'Everything at full speed', md: `If all six activities run at crash time, the project takes 24 days. The extra cost is ${rs(66000)}. But A – B – D – F takes only 21 days, so it has 3 days to spare.` },
      { title: 'Give days back, the dearest first', md: 'B and D have float. D costs ₹ 6,000 a day and B ₹ 4,000. **D** takes back its 2 days, which saves ₹ 12,000. After that, only 1 day of float is left. **B** takes back 1 day, which saves ₹ 4,000.' },
      { title: 'The same plan from the other side', md: `₹ 66,000 − ₹ 16,000 = **${rs(BACK.extra)}**. This is what the seven steps down cost as well: 3 × ₹ 2,000 + 2 × ₹ 10,000 + ₹ 11,000 + ₹ 13,000. If you only need the shortest length, the way back is quicker.` },
      { title: 'On to a longer project', md: 'From 24 days, give up the dearest cut first: A for ₹ 13,000. A day of the project costs only ₹ 9,000, so this is a gain. The next is the pair B and E for ₹ 11,000. Then 26 days are reached. F for ₹ 10,000 stays, as each day after day 26 costs ₹ 12,000.' },
      { title: 'Trap 1: a day that can be taken back', md: 'Going down a day at a time is safe only if you also look for days that can go back. Another project has three critical paths: P – Q, P – R – S and T – S. A day costs ₹ 5,000 on P, ₹ 8,000 on Q, ₹ 2,000 on R, ₹ 6,000 on S and ₹ 5,000 on T. R was cut by a day some time ago. The cheapest set for the next day seems to be P and T, for ₹ 10,000. But look at P and S, for ₹ 11,000. Both lie on P – R – S, which then loses two days, and one is enough. So **R takes its day back**, which saves ₹ 2,000. The day costs only **₹ 9,000**.' },
      { title: 'Trap 2: a dear step that uses the float of two paths', md: 'On the way back, the dearest activity is a good start, but not always the best one. Say two paths have 2 days of float each. E, for ₹ 7,000 a day, lies on both. B, for ₹ 4,000, lies on one of them, and C, for ₹ 5,000, on the other. A day back on E uses up a day of float on both paths and saves ₹ 7,000. A day back on B **and** C uses the same float and saves **₹ 9,000**.' },
      { title: 'Trap 3: money that comes only at a date', md: 'Do not stop at the first dear day if a bonus begins later, or if a fixed penalty ends at a date. Weigh all days down to this date together against what the date brings. The same holds for a machine at a lump sum: work out the whole plan with it, and the whole plan without it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not just put everyone on overtime?**',
      'Think of a family that wants to leave the house by eight. One child is still in the bath. It does not help if the others brush their teeth faster. They only wait in the hall, out of breath.',
      'A project is the same. Speed off the critical path buys waiting time. In the solar roof, ₹ 16,000 of the ₹ 66,000 for full speed would buy nothing at all.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Cost slope', '(Crash cost − normal cost) ÷ (normal time − crash time): the extra cost of one day saved.', '(₹ 62,000 − ₹ 50,000) ÷ (9 − 6) = ₹ 4,000 a day.', 'Dividing the crash cost by the crash time.'),
  card('c1', 'Cost at a time between normal and crash', 'Normal cost + days saved × cost slope.', '₹ 50,000 + 2 × ₹ 4,000 = ₹ 58,000 for 7 days.', 'Counting the days up from the crash time.'),
  card('c1', 'Overtime: what is the extra cost?', 'Only the higher rate for the overtime hours. The hours of work stay the same.', '640 hours at ₹ 100, of which 128 at ₹ 150: ₹ 6,400 extra.', 'Taking the whole overtime pay as extra.'),
  card('c1', 'Two limits for a cut', 'The crash time of the activity, and the distance to the next longest path.', 'X can lose 6 days, but another path is only 2 days shorter: 2 days count.', 'Cutting down to the crash time at once.'),
  card('c2', 'Two critical paths', 'Each must lose a day: one cut on each, or one cut on a step that both share.', 'B ₹ 4,000 + E ₹ 7,000 = ₹ 11,000. F, on both: ₹ 10,000.', 'Paying for a shared step once for each path.'),
  card('c2', 'Which cut comes next?', 'List all sets that take a day off every critical path. The set with the lowest sum wins.', 'Three paths: D and E ₹ 12,000, A ₹ 16,000, F ₹ 19,000.', 'Taking the cheapest activity in the table.'),
  card('c2', 'After each cut', 'Work out all paths again. A path that was not cut may have become critical.', '31, 28 and 27 days: after 3 days saved, two paths are critical.', 'Staying with the critical path of the start.'),
  card('c2', 'A day to take back after a cut', 'If two cuts lie on one critical path, it loses two days. An activity on it that was cut before may then take a day back.', 'P ₹ 5,000 + S ₹ 6,000 − R ₹ 2,000 = ₹ 9,000 for the day.', 'Looking at new cuts only.'),
  card('c3', 'What a day saved brings', 'Indirect cost of a day, plus the penalty while the project is late, or the bonus while it is early.', '₹ 9,000 + ₹ 3,000 = ₹ 12,000 down to the agreed date.', 'Adding the penalty after the date is met.'),
  card('c3', 'When to stop', 'At the first day that costs more than it brings. If a bonus or a fixed penalty lies further on, weigh all days down to that date together.', '₹ 10,000 against ₹ 12,000: go on. ₹ 11,000 against ₹ 9,000: stop.', 'Going on until nothing can be cut.'),
  card('c3', 'Indirect cost behind an optimum', 'It lies between the cost of the last day saved and that of the next one.', 'Last step ₹ 7,000, next ₹ 9,500: between these two.', 'Using the sums of all steps.'),
  card('c3', 'A fixed penalty', 'It falls away only when the date is met. Weigh all days up to the date together.', '₹ 20,000 + ₹ 25,000 + ₹ 30,000 against ₹ 80,000: save all three.', 'Weighing each day alone.'),
  card('c4', 'Shortest length', 'Longest path with all activities at their crash times.', '24, 21 and 21 days at full speed: 24.', 'Adding up all crash times.'),
  card('c4', 'When does crashing end?', 'When one critical path has no activity left that can be cut.', 'A, C, E and F are at their limits. B and D could still go faster, without effect.', 'Going on with the other paths.'),
  card('c4', 'Waste of crashing everything', 'Extra cost of full speed for all − least extra cost for the shortest length.', '₹ 66,000 − ₹ 50,000 = ₹ 16,000.', 'Counting all days on activities with float. Only the float can go back.'),
  card('c5', 'Working backwards', 'Start with all crash times. Give days back to activities with float, the dearest first, until no float is left that can be used.', 'D 2 days at ₹ 6,000, then B 1 day at ₹ 4,000.', 'Giving back the cheapest day first.'),
  card('c5', 'How many days can go back?', 'The smaller of two figures: the float, and the days bought.', 'Float 3, bought 2: 2 days.', 'Looking at one of the two only.'),
  card('c5', 'After days are given back', 'Work out the floats again. Activities on the same path share them.', 'B and D had 3 days each. After D took 2, B has 1.', 'Letting both use the whole float.'),
  card('c5', 'A step on two paths with float', 'Compare it with the sum of the separate steps. A day back on it uses up the float of both paths.', 'E ₹ 7,000 against B ₹ 4,000 + C ₹ 5,000: give B and C a day back.', 'Taking the dearest activity without a look at the paths.'),
  card('c5', 'Is the last day worth it?', 'Give it up if it costs more than a day of the project does.', 'Last day ₹ 13,000, a day of the project ₹ 9,000: give it up.', 'Keeping it because it has been planned.'),
  card('c6', 'Least price for an earlier date', 'Total cost at the wanted length − total cost at the cheapest length.', `${rs(666000)} − ${rs(660000)} = ₹ 6,000 for day 24.`, 'Asking for the cost of the last day only.'),
  card('c6', 'Lump sum for speed', 'Days that the project gains × worth of a day − lump sum.', '7 days faster, 4 count: 4 × ₹ 11,500 − ₹ 40,000 = ₹ 6,000.', 'Counting the days that the activity gains.'),
  card('c6', 'Length for a budget', 'Take the cheapest steps in order until the next day is dearer than what is left.', '₹ 31,000: 2 days at ₹ 3,500, 2 at ₹ 9,500, ₹ 5,000 left.', 'Dividing the budget by an average price.'),
  card('c7', 'Direct and indirect cost', 'Direct cost belongs to activities and rises with speed. Indirect cost belongs to the whole project and falls with its length.', 'Overtime of masons is direct. The site office is indirect.', 'Counting fixed fees as indirect cost that falls.'),
  card('c7', 'Total cost against length', 'The curve has the shape of a U. Its lowest point is the optimum duration.', '28 days ₹ 6,64,000, 26 days ₹ 6,60,000, 24 days ₹ 6,66,000.', 'Taking the shortest length for the cheapest.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A site has these costs: overtime for welders, rent of the site hut for each day, and a fee for the fire inspection that is paid once. The project is crashed by a week. Which of the three costs fall?',
    hints: ['Which cost is paid for each day that the project lasts?'],
    working: 'Overtime rises. The rent of the hut falls by a week. The fee stays.',
    explanation: 'Only the rent of the hut. Speed makes the welders dearer, and the inspection costs the same at any length.',
    choices: [
      ['The rent of the hut and the inspection fee', 'Took every cost that is not direct for one that falls.', 'The fee does not depend on time. It is paid once.', 'key'],
      ['The overtime and the rent of the hut', 'Let the overtime fall with the days.', 'Overtime is what the shorter project is bought with.'],
      ['All three', 'Took a shorter project for a cheaper one in all parts.', 'Only costs that are paid for each day fall.'],
      'The rent of the hut',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'P – Q – S and P – R – S are both critical. A day costs ₹ 9,000 on P, ₹ 3,000 on Q, ₹ 5,000 on R and ₹ 12,000 on S. Q can lose 1 day more, and all others 3. What do the next two days cost at the least?',
    hints: ['What can still be cut after the first day?'],
    working: 'First day: Q and R ₹ 8,000, P ₹ 9,000, S ₹ 12,000. Second day: Q is at its limit, so P ₹ 9,000. Together ₹ 17,000.',
    explanation: '₹ 17,000. The pair Q and R is cheapest, but Q allows it only once. Then P is next.',
    choices: [
      ['₹ 16,000', 'Cut the pair Q and R twice.', 'Q can lose only 1 day more.', 'key'],
      '₹ 17,000',
      ['₹ 18,000', 'Cut P twice.', 'For the first day, the pair Q and R is ₹ 1,000 cheaper.'],
      ['₹ 8,000', 'Gave the cost of the first day.', 'Two days are asked for.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'At full speed, three paths of a project take 20, 18 and 15 days. At normal speed, they take 24, 27 and 19 days. What is the shortest length of the project?',
    hints: ['Which path is the last to end when everything runs at full speed?'],
    working: 'Full speed: the longest of 20, 18 and 15 is 20.',
    explanation: '20 days. The path that is critical at normal speed can be cut down to 18 days, but then another path holds up the end.',
    choices: [
      ['18 days', 'Followed the path that is critical at normal speed.', 'The first path still takes 20 days at full speed.', 'key'],
      ['15 days', 'Took the shortest of the paths.', 'The project ends with its longest path.'],
      ['24 days', 'Mixed normal and full speed.', 'The first path can also be shortened, to 20 days.'],
      '20 days',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A project was crashed in full. Activity K has 4 days of float now. It was cut by 3 days at ₹ 5,000 each. Activity L lies on the same path and has the same float. It was cut by 2 days at ₹ 8,000 each. How much can be saved without a longer project?',
    conventions: ['K and L have no float apart from these 4 days, which they share.'],
    hints: ['Which of the two takes its days back first, and how much float is left then?'],
    working: 'L first: 2 × ₹ 8,000 = ₹ 16,000. Float left: 4 − 2 = 2. K: 2 × ₹ 5,000 = ₹ 10,000. Together ₹ 26,000.',
    explanation: '₹ 26,000. The two share 4 days of float, although 5 days were bought. The day that stays is one of the cheaper K.',
    choices: [
      ['₹ 31,000', 'Gave both activities all their days back.', 'That needs 5 days, and the path has only 4 to spare.', 'key'],
      '₹ 26,000',
      ['₹ 23,000', 'Began with the cheaper activity.', 'K would use 3 days of float, and L could take back only 1.'],
      ['₹ 16,000', 'Stopped after the dearer activity.', 'After L, 2 days of float are left for K.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A hall is planned for its cheapest length of 50 days. The next days would cost ₹ 14,000, ₹ 17,000 and ₹ 21,000. Indirect cost is ₹ 10,000 a day. The client wants the hall on day 47. What is the least that the builder should ask for this?',
    hints: ['What do the three days cost, and what do they save?'],
    working: '₹ 14,000 + ₹ 17,000 + ₹ 21,000 = ₹ 52,000. Saved: 3 × ₹ 10,000 = ₹ 30,000. Difference: ₹ 22,000.',
    explanation: '₹ 22,000. The builder pays ₹ 52,000 for speed and saves three days of indirect cost.',
    choices: [
      ['₹ 52,000', 'Left out the indirect cost.', 'Three days less save ₹ 30,000.', 'key'],
      ['₹ 11,000', 'Looked at the last day only.', 'The first two days also cost more than they save.'],
      '₹ 22,000',
      ['Nothing, as the hall is ready sooner', 'Took a shorter project for a cheaper one.', '50 days are the cheapest length. Any other costs the builder more.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A – D, A – C – E and B – E are all critical. C was cut by 2 days before, for ₹ 3,000 each. A further day costs ₹ 6,000 on A, ₹ 7,000 on B, ₹ 9,000 on D and ₹ 8,000 on E. What does the next day of the project cost at the least?',
    conventions: ['C can be cut by further days at the same price. A day taken back saves what it has cost.'],
    hints: ['If A and E are both cut, how many days does A – C – E lose?'],
    working: 'A and B: ₹ 13,000. D and E: ₹ 17,000. B, C and D: ₹ 19,000. A and E: ₹ 14,000, but A – C – E loses 2 days, so C takes back 1 day: ₹ 14,000 − ₹ 3,000 = ₹ 11,000.',
    explanation: '₹ 11,000. A and E are cut, and C gets one of its days back. Every path is then just one day shorter.',
    choices: [
      ['₹ 13,000', 'Cut A and B, and looked at new cuts only.', 'With A and E, a day on C can be taken back. That is ₹ 2,000 cheaper.', 'key'],
      ['₹ 14,000', 'Cut A and E, and left C as it was.', 'A – C – E then loses 2 days, and 1 is enough. C can take a day back.'],
      ['₹ 17,000', 'Cut D and E.', 'It works, but it is the dearest of the pairs.'],
      '₹ 11,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a solar roof in a hurry'),
  cardsLevel(T, 2, 'Cards: days, paths and prices'),
  questionLevel(T, 3, 'recognition', 'Costs, terms and facts', 10, 0.8, {
    templateIds: ['N12.cost-when-a-project-ends-sooner', 'N12.true-about-several-critical-paths', 'N12.true-about-cheapest-and-shortest', 'N12.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'What a day costs and brings', 10, 0.7, {
    templateIds: ['N12.cost-at-a-given-time', 'N12.days-that-really-count', 'N12.gain-from-one-day-less', 'N12.day-saved-by-overtime'],
  }),
  questionLevel(T, 5, 'guided', 'The best length and the way back', 8, 0.7, {
    templateIds: ['N12.best-length-with-a-date', 'N12.day-to-give-back-first', 'N12.shortest-length-for-a-budget', 'N12.indirect-cost-behind-a-length'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Offers, budgets and days given back', 10, 0.7, {
    templateIds: ['N12.machine-for-a-lump-sum', 'N12.most-saved-on-one-activity', 'N12.indirect-cost-behind-a-length', 'N12.tf-time-and-money', 'N12.day-saved-by-overtime'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Several paths at once', 10, 0.7, {
    templateIds: ['N12.cheapest-cut-through-all-paths', 'N12.least-cost-for-a-deadline', 'N12.most-saved-by-crashing', 'N12.waste-of-crashing-everything', 'N12.advice-to-a-hurried-manager'],
    handwrittenIds: hwIds(T, 4, 5, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 300 }),
];

const glossary = [
  { term: 'Crashing', definition: 'Making a project shorter by paying more for some of its activities.' },
  { term: 'Cost slope', definition: 'The extra cost of one day saved on an activity.' },
  { term: 'Normal time', definition: 'The time that an activity takes at its lowest cost.' },
  { term: 'Crash time', definition: 'The shortest time in which an activity can be done, whatever is paid.' },
  { term: 'Crash cost', definition: 'The cost of an activity in its crash time.' },
  { term: 'Direct cost', definition: 'Cost that belongs to single activities, such as wages and material. It rises with speed.' },
  { term: 'Indirect cost', definition: 'Cost of the project as a whole for each day that it lasts, such as the site office.' },
  { term: 'Optimum duration', definition: 'The length of a project with the lowest total cost.' },
  { term: 'Shortest length', definition: 'The longest path when all activities take their crash times.' },
  { term: 'Parallel crashing', definition: 'Cutting several critical paths by a day at the same time.' },
  { term: 'Penalty', definition: 'What the firm pays to the client for a late end.' },
  { term: 'Bonus', definition: 'What the client pays to the firm for an early end.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M11',
    unitTitle: 'Network analysis: PERT and CPM',
    title: 'Crashing a project',
    summary:
      'A project made shorter for money: the price of a day and its limits, several critical paths cut at once, the cheapest length with indirect cost, penalty and bonus, the shortest length without waste, the way back from full speed, and offers for speed weighed against what the days bring.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
