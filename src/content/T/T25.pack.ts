/**
 * T25 Floats, and shortening a project: the topic pack. Total, free, independent and interfering float, float used to
 * even out the need for people, the cost slope, what to cut first, and the duration with the lowest total cost.
 */
import { crashByDays, type CrashJob } from '@/engine/operations/crashing';
import { arrowFloats, eventTimes, schedule, toJobs, type Arrow } from '@/engine/operations/network';
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { networkPicture, type DrawnArrow, type DrawnEvent } from './T24.drawing';

const T = 'T25';
const rs = formatRupees;

const concepts: Concept[] = [
  { id: 'c1', title: 'Total float', oneLiner: 'The delay that leaves the end of the project where it is.', links: ['c2', 'c3', 'c6'] },
  { id: 'c2', title: 'Free float', oneLiner: 'The delay that leaves the next activities where they are.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Independent and interfering float', oneLiner: 'What is left in the worst case, and what disturbs later work.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Using float to even out people', oneLiner: 'Move work with float from busy days to quiet ones.', links: ['c1', 'c2'] },
  { id: 'c5', title: 'Crashing and the cost slope', oneLiner: 'Extra cost divided by the days saved: the price of one day.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'What to cut first', oneLiner: 'Only critical work, the cheapest first, and every critical path at once.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The duration that costs least', oneLiner: 'Stop when a day costs more than it saves.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example: a playground

export const PLAYGROUND: Arrow[] = [
  { id: 'A', from: 1, to: 2, time: 5 },
  { id: 'B', from: 1, to: 3, time: 4 },
  { id: 'C', from: 2, to: 4, time: 6 },
  { id: 'D', from: 3, to: 4, time: 2 },
  { id: 'E', from: 3, to: 5, time: 4 },
  { id: 'F', from: 4, to: 6, time: 5 },
  { id: 'G', from: 5, to: 6, time: 4 },
];
const FASTER: Record<string, { most: number; slope: number }> = {
  A: { most: 2, slope: 600 }, B: { most: 1, slope: 300 }, C: { most: 2, slope: 400 }, D: { most: 0, slope: 0 },
  E: { most: 1, slope: 500 }, F: { most: 1, slope: 1500 }, G: { most: 2, slope: 700 },
};
export const WORKERS: Record<string, number> = { A: 4, B: 3, C: 5, D: 4, E: 4, F: 6, G: 2 };
export const DIRECT = 60000;
export const PER_DAY = 1000;
export const JOBS: CrashJob[] = toJobs(PLAYGROUND).map((j) => ({ ...j, ...(FASTER[j.id] as { most: number; slope: number }) }));
export const PLAN = schedule(JOBS);
export const FLOATS = arrowFloats(PLAYGROUND);
export const STEPS = crashByDays(JOBS).steps;
/** Total cost after so many days saved. */
export const totalAfter = (saved: number): number => DIRECT + STEPS.slice(0, saved).reduce((s, x) => s + x.cost, 0) + PER_DAY * (PLAN.duration - saved);

const PLACES: Record<number, [number, number]> = { 1: [22, 95], 2: [115, 40], 3: [115, 150], 4: [240, 40], 5: [240, 150], 6: [340, 95] };
const TIMES = eventTimes(PLAYGROUND);
const events: DrawnEvent[] = TIMES.map((e) => ({ event: e.event, x: (PLACES[e.event] as [number, number])[0], y: (PLACES[e.event] as [number, number])[1], earliest: e.earliest, latest: e.latest }));
const LOW = ['B', 'E', 'G', 'D'];
const arrows: DrawnArrow[] = PLAYGROUND.map((a) => ({ from: a.from, to: a.to, label: `${a.id} ${a.time}`, critical: 'ACF'.includes(a.id), side: LOW.includes(a.id) ? -1 : 1 }));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In the playground project, activity E has a total float of 4 days and a free float of 0. The team of E starts two days late. What happens?',
    hints: ['Which activity comes right after E, and does it wait for anything else?'],
    working: 'G waits for E alone. E ends on day 10 and not on day 8, so G starts two days later. G then ends on day 14, before day 16.',
    explanation: 'G has to start two days later, but the project still ends on day 16. That is just what the two floats say.',
    choices: [
      ['Nothing, since two days are less than the total float', 'Looked only at the end of the project.', 'The free float is 0, so the next activity has to move.', 'key'],
      ['The project ends two days late, since the free float is 0', 'Took free float for total float.', 'The end is safe for a delay of up to 4 days.'],
      'G starts two days later, and the project ends on time',
      ['F starts two days later, and the project ends two days late', 'Followed the wrong arrow.', 'F waits for C and D, and not for E.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'After C and A have been cut by two days each, the playground takes 12 days. Why is it not enough to cut F alone for the next day?',
    hints: ['List the lengths of all three paths at this point.'],
    working: 'A – C – F: 3 + 4 + 5 = 12. B – E – G: 4 + 4 + 4 = 12. B – D – F: 11.',
    explanation: 'B – E – G takes 12 days as well by now. F does not lie on it, so that path must be cut too.',
    choices: [
      'The path B – E – G has become critical too',
      ['F has been cut as far as it can go', 'Did not check the limit of F.', 'F can still be cut from 5 days to 4.', 'key'],
      ['F is no longer on a critical path', 'Took a new critical path as a replacement.', 'A – C – F is still critical. There are two critical paths now.'],
      ['F costs more a day than any other activity', 'Gave a reason of cost for a question of time.', 'The cost matters for the choice. But even for free, cutting F alone would not help.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const floatOf = (id: string) => FLOATS.find((f) => f.id === id) as (typeof FLOATS)[number];
const stepLine = (i: number) => STEPS[i] as (typeof STEPS)[number];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Time to spare**',
      'You have to catch a train at six, and packing takes one hour. If you can start at two, there are three hours to spare. In a project, this spare time of an activity is called **float**. A manager needs it to know which delay hurts, and whom.',
      '',
      'There are several floats, because there are several answers to “whom does it hurt?”',
      '- **Total float:** the end of the project stays where it is. Latest start − earliest start.',
      '- **Free float:** the next activity can still start at its earliest time. Earliest start of the next activity − earliest finish of this one.',
      '- **Independent float:** even if the work before is as late as it may be, the next activity can still start at its earliest time. Earliest time of the end event − latest time of the start event − time of the activity. Below zero it counts as zero.',
      '- **Interfering float:** total float − free float. Using it disturbs later work, but not the end.',
      '',
      '**Slack** is the same idea for an event: latest time − earliest time.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a playground',
    md: [
      `A town builds a playground in ${PLAN.duration} days. Times of the events are in the drawing below. For D, from event 3 to event 4:`,
      '- Total float: 11 − 4 − 2 = **5**. Latest time at the end, earliest time at the start.',
      '- Free float: 11 − 4 − 2 = **5**. Event 4 is critical, so its two times are the same.',
      '- Independent float: 11 − 8 − 2 = **1**. If B is as late as it may be, D has one day left.',
      '',
      'Now look at B, E and G. Each has a total float of 4 days. But these are the same four days. If B uses them, E and G have none left. **Total float belongs to a path, not to one activity.**',
    ].join('\n'),
    table: {
      caption: 'Floats in the playground project (days)',
      head: ['Activity', 'Events', 'Time', 'Total float', 'Free float', 'Independent float', 'Interfering float'],
      rows: PLAYGROUND.map((a) => {
        const f = floatOf(a.id);
        return [a.id, `${a.from}–${a.to}`, String(a.time), String(f.total), String(f.free), String(f.independent), String(f.total - f.free)];
      }),
    },
  },
  {
    type: 'diagram',
    svg: networkPicture(364, 190, events, arrows),
    alt: `The network of the playground, from left to right, with six events. Each circle shows its number above, and below it the earliest time on the left and the latest time on the right: ${TIMES.map((e) => `event ${e.event}, ${e.earliest} and ${e.latest}`).join('; ')}. The arrows are ${PLAYGROUND.map((a) => `${a.id} from ${a.from} to ${a.to} with ${a.time} days`).join(', ')}. The critical path A, C, F is drawn with thick arrows.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Float evens out the need for people**',
      'Say A needs 4 workers a day, B 3, C 5, D 4, E 4, F 6 and G 2. If all work starts as early as it can, day 6 has C, D and E side by side: 13 workers. On day 11 only 7 are needed.',
      '',
      'Critical work must stay where it is. But D may move by up to 5 days and G by up to 4. Let D start after day 8 and G after day 12. Then no day needs more than **9** workers, and the project still ends on day 16.',
      '',
      'To find the need for each day, draw a bar for each activity and add up what stands above each other.',
      '',
      'There are two cases, and an answer should say which one it is about.',
      '- **The end is fixed.** Only work with float is moved, from busy days to quiet ones. Here we call this **levelling**. Many planners call it **smoothing**, and keep the word levelling for the second case.',
      '- **The number of people is fixed.** If float does not suffice, work has to wait even if it is critical, and the project ends later. With only 8 workers, the playground takes 19 days: C then waits until D and E are over, after day 8.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'The same playground, but sooner',
    md: [
      'Most work can be done faster for more money: overtime, a second machine, dearer material. This is called **crashing**. The price of one day is the **cost slope**:',
      '',
      '**cost slope = (crash cost − normal cost) ÷ (normal time − crash time)**',
      '',
      `C costs ₹ 9,000 in 6 days or ₹ 9,800 in 4. So a day saved costs ₹ 800 ÷ 2 = ${rs(400)}. The table shows this for all activities. Working normally, they cost ${rs(DIRECT)} together. This is the **direct cost**. Rent, supervision and the like come to ${rs(PER_DAY)} for each day of the project. This is the **indirect cost**.`,
      '',
      'Each day saved makes the direct cost rise and the indirect cost fall. How far should the town go?',
    ].join('\n'),
    table: {
      caption: 'Normal time, shortest time and cost of a day saved',
      head: ['Activity', 'Normal time', 'Shortest time', 'Cost slope'],
      rows: JOBS.map((j) => [j.id, String(j.time), String(j.time - j.most), j.most === 0 ? 'Cannot be cut' : rs(j.slope)]),
    },
  },
  {
    type: 'steps',
    title: 'Saving one day after another',
    steps: [
      { title: 'Start', md: `A – C – F takes 16 days, B – E – G 12 and B – D – F 11. Total cost: ${rs(DIRECT)} + 16 × ${rs(PER_DAY)} = ${rs(totalAfter(0))}.` },
      { title: 'From 16 to 14 days', md: `Only A – C – F is critical. The cheapest activity on it is C, with ${rs(stepLine(0).cost)}. B would be cheaper, but it is not critical. C can be cut by two days. Total cost: ${rs(totalAfter(2))}.` },
      { title: 'From 14 to 12 days', md: `C is at its limit. Next comes A, with ${rs(stepLine(2).cost)} a day, for two days. Total cost: ${rs(totalAfter(4))}.` },
      { title: 'From 12 to 11 days', md: `Now B – E – G takes 12 days too. Both paths need a cut: F for ₹ 1,500, and B for ₹ 300. That is ${rs(stepLine(4).cost)} for a day which saves only ${rs(PER_DAY)}. Total cost: ${rs(totalAfter(5))}, more than before.` },
      { title: 'Result', md: `The best duration is **12 days**, with ${rs(totalAfter(4))}. The shortest is 11 days. The two are not the same.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not cut everything at once?**',
      'If all activities were crashed, the playground would also take 11 days. But the town would pay for hurry that brings nothing: E, for example, would be done fast only to wait. So go a day at a time. Ask which paths are critical now, what the cheapest way is to cut all of them, and whether a day is worth that much.',
      'There may be more to gain from a day than indirect cost: a bonus, a penalty avoided, or income from opening sooner. Add these to what a day saves.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Total float', 'Latest start − earliest start. It is the delay that does not delay the project.', 'Window of 9 days, work of 4: float 5.', 'Forgetting to take off the time of the work.'),
  card('c1', 'Who owns total float?', 'The path. Activities that follow each other share it, and what one uses is lost for the others.', 'B, E and G share four days.', 'Letting each of them use all of it.'),
  card('c1', 'Negative float', 'The project is to end sooner than the critical path allows. That many days must be saved.', 'Wanted 40, needed 46: float −6.', 'Taking it for a mistake.'),
  card('c1', 'Slack and float', 'Slack: latest − earliest time of an event. Float: time to spare of an activity. Many people use the two words alike.', 'Event at 4 or at 8: slack 4.', 'Giving the slack of an event as the float of an activity.'),
  card('c2', 'Free float', 'Earliest start of the next activity − earliest finish of this one. The delay that disturbs nobody after it.', 'Finish 6, next start 11: free float 5.', 'Using the latest start of the next activity.'),
  card('c2', 'Free float with two activities to follow', 'Take the one that can start sooner.', 'Next starts 34 and 35, finish 25: free float 9.', 'Taking the later one.'),
  card('c3', 'Independent float', 'Earliest time of the end event − latest time of the start event − time. Below zero it counts as 0.', '11 − 8 − 2 = 1.', 'Starting from the earliest time.'),
  card('c3', 'Interfering float', 'Total float − free float. Using it moves later work, but not the end.', 'Total 4, free 0: interfering 4.', 'Adding the two.'),
  card('c3', 'Order of the floats', 'Total float ≥ free float ≥ independent float.', '5, 5 and 1 for D.', 'A free float above the total float: check the sums again.'),
  card('c4', 'Levelling', 'Moving activities within their float, so that the need for people varies less from day to day.', 'Peak down from 13 workers to 9.', 'Moving critical work.'),
  card('c4', 'What if there are too few people even after levelling?', 'Then some work waits, critical or not, and the project ends later.', 'Playground with 8 workers: 19 days, not 16.', 'Taking the critical path as the last word when people are short.'),
  card('c4', 'Need for each day', 'Add the workers of all activities that go on that day. Work that ends on day 4 does not count on day 5.', 'Bars under each other help.', 'Adding all activities of the plan.'),
  card('c5', 'Cost slope', '(Crash cost − normal cost) ÷ (normal time − crash time).', '₹ 800 more for two days saved: ₹ 400 a day.', 'Dividing by the crash time.'),
  card('c5', 'Crash time', 'The shortest time in which the work can be done. More money does not help beyond it.', 'Normal 6 days, crash 4: cut by two at most.', 'Cutting the cheapest activity without limit.'),
  card('c6', 'What to cut first', 'The critical activity with the lowest cost slope.', 'B is cheaper than C, but not critical: cut C.', 'Taking the cheapest one of all.'),
  card('c6', 'Two critical paths', 'Each must be cut for every day saved: one activity on both, or one on each. Choose the cheaper way.', 'F and B together: ₹ 1,800.', 'Going on along the first path only.'),
  card('c7', 'Direct and indirect cost when time is cut', 'Direct cost rises, since speed costs money. Indirect cost falls, since it is paid by the day.', 'Overtime up, site rent down.', 'Leaving out one of them.'),
  card('c7', 'Best duration', 'The one with the lowest total cost. Save a day only while it costs less than it brings.', 'Day for ₹ 600 saves ₹ 1,000: do it. For ₹ 1,800: stop.', 'Taking the shortest duration.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The work on a roof can start on Monday morning at the earliest. It takes two days. It must be finished by Friday evening, or the opening is delayed. The firm works from Monday to Friday. How many days of total float are there?',
    hints: ['How many working days are there from Monday morning to Friday evening?'],
    working: 'There are five working days, and the work needs two: 5 − 2 = 3.',
    explanation: 'Three days. The work can start on Monday, Tuesday, Wednesday or Thursday.',
    choices: [
      ['Five', 'Counted the whole window.', 'Two of the five days are needed for the work itself.', 'key'],
      ['Four', 'Counted the possible days for the start.', 'Four starting days mean three days of delay at most.'],
      'Three',
      ['Two', 'Gave the time of the work.', 'Float is what is left beside the work.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'An activity has a total float of 9 days, a free float of 4 and an independent float of 0. It starts 3 days late, though all work before it was on time. Who is affected?',
    hints: ['Compare the three days with the free float.'],
    working: 'A delay of 3 is within the free float of 4.',
    explanation: 'Nobody. As the work before was on time, the free float counts, and three days are less than four.',
    choices: [
      ['The next activity, since the independent float is 0', 'Used the float for the worst case.', 'Independent float matters when the work before is late too. Here it was on time.', 'key'],
      ['The end of the project, since three days are lost', 'Took each delay as a delay of the project.', 'The end is safe for up to nine days.'],
      'Nobody, neither the next activity nor the end',
      ['The work before it, since the float is shared with it', 'Looked back in time.', 'That work is finished already.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'On days 5 to 8 a plan needs 15 workers, and on days 9 to 12 only 6. The firm has 11. On days 5 to 8 activity K takes place. It needs 5 workers for all four days and has a float of 4 days. The other work of those days is critical. What is the best step?',
    hints: ['What does each group of days need if K is moved?'],
    working: 'K on days 9 to 12: days 5 to 8 need 15 − 5 = 10, and days 9 to 12 need 6 + 5 = 11.',
    explanation: 'Move K by its whole float of four days. Then 11 workers are enough throughout, and the end does not move.',
    choices: [
      ['Move K by two days', 'Moved the work only half way.', 'On days 7 and 8, K would still stand beside the critical work.', 'key'],
      ['Hire four workers for days 5 to 8', 'Paid for what float gives for nothing.', 'By moving K, the 11 workers suffice.'],
      ['Stretch the critical work over more days', 'Moved work without float.', 'The project would take longer.'],
      'Move K by four days',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'An activity costs ₹ 24,000 in 10 days, or ₹ 30,000 in 7 days. Any time between is possible at the same rate. What does it cost to do it in 8 days?',
    hints: ['What does one day saved cost? How many days are saved?'],
    working: 'Cost slope: ₹ 6,000 ÷ 3 = ₹ 2,000. Two days saved: ₹ 24,000 + 2 × ₹ 2,000 = ₹ 28,000.',
    explanation: '₹ 28,000. Two of the three possible days are saved.',
    choices: [
      ['₹ 26,000', 'Charged one day only.', 'From 10 days to 8, two days are saved.', 'key'],
      ['₹ 19,200', 'Took eight tenths of the normal cost.', 'Faster work does not cost less, but more.'],
      '₹ 28,000',
      ['₹ 30,000', 'Took the cost of the fastest way.', 'That buys three days. Here two are enough.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The next day saved on a project costs ₹ 7,500. A day less saves ₹ 4,000 of indirect cost and ₹ 1,500 of penalty. The new hall can also be let from the first day after completion, which brings the firm ₹ 2,500 a day. Is the day worth saving?',
    hints: ['Add up everything that a day less brings.'],
    working: '₹ 4,000 + ₹ 1,500 + ₹ 2,500 = ₹ 8,000, against ₹ 7,500.',
    explanation: 'Yes, by ₹ 500. Not only indirect cost counts, but all that changes when the project ends a day sooner.',
    choices: [
      ['No, since it costs ₹ 3,500 more than the indirect cost saved', 'Counted indirect cost only.', 'The penalty and the rent belong to the gain of the day too.', 'key'],
      'Yes, since it brings ₹ 500 more than it costs',
      ['No, since rent earned is no cost of the project', 'Left out income.', 'The day brings the income only if it is saved, so it counts.'],
      ['Yes, since a shorter project is always cheaper', 'Gave a rule that does not hold.', 'Without the rent, the day would cost ₹ 2,000 more than it brings.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: time to spare, and time for money'),
  cardsLevel(T, 2, 'Cards: floats, slopes and costs'),
  questionLevel(T, 3, 'recognition', 'Which float, which cost?', 10, 0.8, {
    templateIds: ['T25.which-float-is-it', 'T25.cost-when-a-project-gets-shorter', 'T25.terms-and-meanings', 'T25.true-floats'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['T25.total-float-from-times', 'T25.free-float-before-two-others', 'T25.cost-of-one-day-saved'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 5, 'guided', 'Floats in a network', 8, 0.7, {
    templateIds: ['T25.total-float-in-a-network', 'T25.free-float-in-a-network', 'T25.independent-float-from-event-times'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'People and floats', 10, 0.7, {
    templateIds: ['T25.most-workers-on-one-day', 'T25.true-levelling', 'T25.free-float-in-a-network', 'T25.total-float-in-a-network'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'What a day costs', 10, 0.7, {
    templateIds: ['T25.activity-to-shorten-first', 'T25.cost-of-some-days-on-one-path', 'T25.least-total-cost-from-a-table', 'T25.true-crashing', 'T25.tf-crashing'],
  }),
  questionLevel(T, 8, 'complex', 'Shared floats, shared paths', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Total float', definition: 'The time by which an activity can be late without delaying the project.' },
  { term: 'Free float', definition: 'The time by which an activity can be late without moving the earliest start of any later activity.' },
  { term: 'Independent float', definition: 'The time to spare that remains if earlier work ends as late as it may and later work starts as early as it can.' },
  { term: 'Interfering float', definition: 'Total float less free float; using it moves later activities.' },
  { term: 'Slack', definition: 'The latest time of an event less its earliest time; often used for float as well.' },
  { term: 'Levelling', definition: 'Moving activities within their float so that the need for people and machines varies less; also called smoothing while the end stays fixed.' },
  { term: 'Crashing', definition: 'Shortening a project by paying more to do critical activities faster.' },
  { term: 'Normal time', definition: 'The time that an activity takes at its lowest direct cost.' },
  { term: 'Crash time', definition: 'The shortest time in which an activity can be done.' },
  { term: 'Cost slope', definition: 'The extra direct cost of saving one day on an activity.' },
  { term: 'Indirect cost of a project', definition: 'Cost that runs for each day of the project, such as site rent and supervision.' },
  { term: 'Best duration', definition: 'The duration at which direct and indirect cost together are lowest; also called the optimum duration.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M6',
    unitTitle: 'Project management',
    title: 'Floats, and shortening a project',
    summary:
      'Total, free, independent and interfering float, moving work within its float so that fewer people are needed at once, the cost of saving a day on an activity, which activities to cut first, and the duration at which a project costs least.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
