/**
 * N10 Networks and the critical path: the topic pack. A list of conditions that needs three dummies, four floats and what
 * they allow, a project at a review, one crane for two activities, and people moved to quieter days.
 */
import { dailyNeed, eventTimes, jobPaths, pathTime, schedule, toJobs, type Arrow } from '@/engine/operations/network';
import { endFrom, fourFloats, machineOrders, whatIsLeft } from '@/engine/operations/projectPlan';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import { networkPicture, type DrawnArrow, type DrawnEvent } from '../T/T24.drawing';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'N10';

const concepts: Concept[] = [
  { id: 'c1', title: 'From conditions to a drawing', oneLiner: 'As many dummies as the conditions need, and not one more.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Times, and paths nearly as long', oneLiner: 'The longest path sets the end. The next one waits to take over.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Four floats', oneLiner: 'Total, free, independent and interfering: four windows round one activity.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Who feels a delay', oneLiner: 'Nobody, the next team, or the client: the floats tell.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'A project half done', oneLiner: 'Today + the longest way through what is left.', links: ['c2', 'c4', 'c6'] },
  { id: 'c6', title: 'One crane, few people', oneLiner: 'Conditions that the network does not know.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Faults and terms', oneLiner: 'Dangling, looping and redundancy; CPM and PERT.', links: ['c1'] },
];

// ---------------------------------------------------------------- the worked example: a ropeway

export const ROPEWAY: Arrow[] = [
  { id: 'A', from: 1, to: 2, time: 6 },
  { id: 'B', from: 1, to: 3, time: 8 },
  { id: 'Dummy', from: 2, to: 3, time: 0, dummy: true },
  { id: 'C', from: 2, to: 4, time: 9 },
  { id: 'D', from: 3, to: 5, time: 5 },
  { id: 'Dummy', from: 4, to: 5, time: 0, dummy: true },
  { id: 'E', from: 4, to: 6, time: 4 },
  { id: 'F', from: 5, to: 7, time: 10 },
  { id: 'Dummy', from: 6, to: 7, time: 0, dummy: true },
  { id: 'G', from: 6, to: 8, time: 7 },
  { id: 'H', from: 7, to: 8, time: 8 },
];
const WORK: Record<string, readonly [string, string]> = {
  A: ['Lay the power line', 'Can start at once'],
  B: ['Level the ground', 'Can start at once'],
  C: ['Assemble the motor', 'Needs power'],
  D: ['Pour the bases', 'Needs power for the pump, and level ground'],
  E: ['Test the motor', 'Needs the assembled motor'],
  F: ['Raise the masts', 'Needs the bases, and the motor to pull'],
  G: ['Train the crew', 'Needs the tested motor'],
  H: ['Hang the cable', 'Needs the masts and the tested motor'],
};
export const NEED: Record<string, number> = { A: 4, B: 5, C: 4, D: 5, E: 1, F: 9, G: 4, H: 3 };
export const JOBS = toJobs(ROPEWAY);
export const PLAN = schedule(JOBS);
export const TIMES = eventTimes(ROPEWAY);
const isReal = ROPEWAY.map((a) => a.dummy !== true);
export const FLOATS = fourFloats(ROPEWAY).filter((_, i) => isReal[i]);
export const PATHS = jobPaths(JOBS).map((p) => ({ p, t: pathTime(JOBS, p) })).sort((a, b) => b.t - a.t);
/** At the end of day 19: E needs 1 day more, and F 12. */
export const LATER = endFrom(19, whatIsLeft(JOBS, ['A', 'B', 'C', 'D'], { E: 1, F: 12 }));
export const CRANE = machineOrders(JOBS, ['C', 'D']);
const starts = Object.fromEntries(PLAN.rows.map((r) => [r.id, r.es]));
const teams = JOBS.map((j) => ({ id: j.id, time: j.time, need: NEED[j.id] as number }));
export const EARLY = dailyNeed(teams, starts);
export const MOVED = dailyNeed(teams, { ...starts, G: 25 });

const PLACES: Record<number, [number, number]> = { 1: [22, 115], 2: [96, 48], 3: [96, 182], 4: [184, 48], 5: [184, 182], 6: [272, 48], 7: [272, 182], 8: [346, 115] };
const events: DrawnEvent[] = TIMES.map((e) => ({ event: e.event, x: (PLACES[e.event] as [number, number])[0], y: (PLACES[e.event] as [number, number])[1], earliest: e.earliest, latest: e.latest }));
const arrows: DrawnArrow[] = ROPEWAY.map((a) => ({ from: a.from, to: a.to, label: a.dummy ? '' : `${a.id} ${a.time}`, critical: 'ACFH'.includes(a.id) || (a.dummy === true && a.from === 4), dummy: a.dummy === true, side: 'BDFH'.includes(a.id) ? -1 : 1 }));
export const PICTURE = networkPicture(368, 215, events, arrows);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const days = (n: number) => `${n} days`;
const floatOf = (id: string) => FLOATS.find((f) => f.id === id) as (typeof FLOATS)[number];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'The ropeway firm rents a truck that raises the masts. So F no longer needs the motor (C), but only the bases (D). All else stays. What happens to the drawing and to the end of the project?',
    conventions: ['Times in days: A 6, B 8, C 9, D 5, E 4, F 10, G 7, H 8.'],
    hints: ['Which dummy brings the motor to the masts? Which path is the longest without it?'],
    working: 'The dummy from event 4 to event 5 goes. A – C – F – H is no longer a path. The longest is now B – D – F – H: 8 + 5 + 10 + 8 = 31.',
    explanation: 'One dummy less, and 31 days instead of 33. The critical path ran through that dummy, so with it goes the longest path.',
    choices: [
      ['One dummy less, and still 33 days', 'Took a dummy for something that cannot matter to the time.', 'It has no time, but it joined C to F. Without it, the path A – C – F – H is gone.', 'key'],
      'One dummy less, and 31 days',
      ['One dummy less, and 27 days', 'Looked only at the paths through the motor.', 'A – C – E – H takes 27 days, but B – D – F – H takes 31.'],
      ['One dummy more, and 33 days', 'Added a dummy for the truck.', 'A condition has gone, and none has come.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the ropeway project, testing the motor (E) has a total float of 6 days, a free float of 0 and an interfering float of 6 days. The testers want to come 4 days later. What does the manager have to do?',
    hints: ['Which work begins when E ends, and how much time does it have to spare?'],
    working: 'G starts when E ends. Its total float of 7 days takes up the 4 days. H waits for the masts until day 25, and E would end on day 23.',
    explanation: 'Tell the crew of G to start 4 days later. The whole float of E is interfering float: each day used moves later work, but not the end.',
    choices: [
      ['Nothing, as 4 days are less than 6', 'Looked at the total float alone.', 'The end is safe, but the training was to start on day 19 and now starts on day 23.', 'key'],
      ['Move the end of the project by 4 days', 'Took a missing free float for critical work.', 'E is not critical. The end stays at day 33.'],
      ['Refuse, as E has no free float', 'Took the free float for the limit of the project.', 'Beyond the free float, later work moves. That is allowed if it has float itself.'],
      'Tell the training team to start 4 days later',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From the plan to the site**',
      'You know networks from “Networks and the critical path” and “Floats, and shortening a project” at Intermediate level: arrows, events, the way forward and the way back. Here is the short form.',
      '- **Forward:** add the times. Where arrows meet, take the highest figure. This gives the earliest times.',
      '- **Back:** take the times off. Where arrows part, take the lowest figure. This gives the latest times.',
      '- **Critical path:** the longest path. Its events have no slack.',
      '',
      'At the Final, a project comes as a manager meets it. The conditions overlap, so the drawing needs several dummies. A review finds the work half done. Two teams want the same crane. And the question is seldom “how long?” but “**what should we do?**”',
      '',
      'A method with one fixed time for each activity, as here, is called **CPM** (Critical Path Method). With uncertain times, we speak of **PERT**. The next topic is about that.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a ropeway to a hill temple',
    md: [
      'The table gives the conditions in words. Turn each into “comes right after”. Then look for conditions that **overlap**.',
      '- C needs A. D needs A **and** B. They share A, so a dummy brings the end of A to the start of D.',
      '- E needs C. F needs C **and** D. A second dummy brings the end of C to the start of F.',
      '- G needs E. H needs E **and** F. A third dummy brings the end of E to the start of H.',
      '',
      'Three overlaps, three dummies. A fourth would tell nothing new. That fault is called **redundancy**.',
    ].join('\n'),
    table: {
      caption: 'Work, conditions and times of the ropeway',
      head: ['Activity', 'Work', 'Condition', 'Right after', 'Days'],
      rows: JOBS.map((j) => [j.id, ...(WORK[j.id] as readonly [string, string]), j.after.length === 0 ? 'None' : j.after.join(', '), String(j.time)]),
    },
  },
  {
    type: 'diagram',
    svg: PICTURE,
    alt: `The network of the ropeway, from left to right, with eight events. Each circle shows its number above, and below it the earliest time on the left and the latest time on the right: ${TIMES.map((e) => `event ${e.event}, ${e.earliest} and ${e.latest}`).join('; ')}. The arrows are ${ROPEWAY.map((a) => (a.dummy ? `a dashed dummy from ${a.from} to ${a.to}` : `${a.id} from ${a.from} to ${a.to} with ${a.time} days`)).join(', ')}. The critical path A, C, F, H is drawn thick. It runs through the dummy from event 4 to event 5.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Four floats, and what each tells the manager',
    md: [
      `The project takes ${days(PLAN.duration)}: ${PATHS[0]?.p.join(' – ')}. Next come ${PATHS.slice(1, 3).map((x) => `${x.p.join(' – ')} with ${x.t}`).join(' and ')} days.`,
      '',
      'For G, from event 6 (19 and 25) to event 8 (33 and 33), with 7 days of work:',
      '- **Total float** 33 − 19 − 7 = 7. The end is safe for a delay of 7 days.',
      '- **Free float** 33 − 19 − 7 = 7. No later work feels such a delay.',
      '- **Independent float** 33 − 25 − 7 = 1. Even if E uses up all its time, one day is left to G.',
      '- **Interfering float** = total − free = 7 − 7 = 0. This part would move later work.',
      '',
      'The slack of the two events links them. **Free = total − slack of the head event** (where the activity ends). **Independent = free − slack of the tail event** (where it starts). Below zero, it counts as 0.',
      '',
      'All floats here come from the times of the **events**. Behind an event that only dummies reach, this can hide some independent float. The work before may have to end sooner than the event allows. Total and free float are not touched by this, as long as real work leaves each event.',
      '',
      'A foreman may use **free** float alone. **Interfering** float needs a word with the next team. Beyond the **total** float, the client must be told. **Independent** float is there whatever others do.',
    ].join('\n'),
    table: {
      caption: 'Floats of the ropeway project (days)',
      head: ['Activity', 'Events', 'Days', 'Total', 'Free', 'Independent', 'Interfering'],
      rows: ROPEWAY.filter((a) => a.dummy !== true).map((a) => { const f = floatOf(a.id); return [a.id, `${a.from}–${a.to}`, String(a.time), String(f.total), String(f.free), String(f.independent), String(f.interfering)]; }),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'When the site differs from the plan',
    steps: [
      { title: 'A review at the end of day 19', md: 'A, B, C and D are finished. C took a day longer, so E and F began after day 16. E is 75% done after 3 days. F is only 20% done after 3 days. G and H have not begun.' },
      { title: 'What is still to do?', md: `If the pace stays the same, E needs 3 × 25 ÷ 75 = 1 day more. F needs 3 × 80 ÷ 20 = **12 days** more, and not the 7 that its plan would leave.` },
      { title: 'The new end', md: `Look only at what is left: E – G: 1 + 7 = 8. E – H: 1 + 8 = 9. F – H: 12 + 8 = 20. The project ends on day 19 + 20 = **${LATER}**, 6 days late.` },
      { title: 'A date that must be kept', md: 'Say the contract allows 36 days. Then 17 days are left. F – H needs 20, so its float is 17 − 20 = **−3**. Negative float is time to be won back. It must be saved on F or H. Help for G would be wasted: it has 9 days to spare.' },
      { title: 'One crane for two activities', md: `Go back to the first plan. Suppose C and D both need the only crane. The network does not know this. Work out **both orders**. C first: D goes on from day 15 to day 20, and the project takes ${CRANE[0]?.duration} days. D first: C ends on day 22, and it takes ${CRANE[1]?.duration}. So C goes first, and the crane costs ${(CRANE[0]?.duration ?? 0) - PLAN.duration} days.` },
      { title: 'Too many people on some days', md: `Say the daily need is A 4, B 5, C 4, D 5, E 1, F 9, G 4 and H 3 workers. If all starts early, days 20 to 25 need F + G = ${Math.max(...EARLY)}. G has 7 days of free float. If it starts after day 25, it runs beside H, which needs only 3. The highest need falls to **${Math.max(...MOVED)}**, on days 16 to 19, and the end stays at day 33. Moving work within its float is called **smoothing**.` },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why are there four floats and not one?**',
      'Because a delay has three kinds of victims: nobody, the next team, or the client. One figure cannot tell them apart. A plan that shows the total float alone invites two teams on one path to spend the same days twice.',
      'Free float can be given away safely. Total float is a shared purse. Someone has to keep the accounts, and that is the project manager.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Faults by their names**',
      '- **Dangling:** an activity ends at an event from which nothing leads on.',
      '- **Looping:** arrows run in a ring, and work waits for itself.',
      '- **Redundancy:** a dummy that tells nothing new.',
      '',
      '**Two ways to draw.** Activity on arrow (AOA) needs dummies. Activity on node (AON) puts the work in boxes and does without them. Dangling and looping can happen in both, redundant dummies only in the first.',
      '',
      '**CPM beside PERT.** CPM: fixed times, built round activities, for work done before, with an eye on cost. PERT: three estimates, built round events, for new work, with an eye on chances. Both draw a network and look for the longest path.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'When do conditions overlap, and what follows?', 'When two activities share only a part of what they wait for. Then a dummy brings the shared part to the activity that waits for more.', 'C after A, D after A and B: a dummy from the end of A to the start of D.', 'Letting both start from one event, so that C waits for B too.'),
  card('c1', 'How to test a drawing against its list', 'Go to the start of each arrow and look back, through dummies too. What ends there must be just what the list names.', 'H: F ends there, and E comes by a dummy.', 'Looking only at the arrows that arrive directly.'),
  card('c1', 'Can a dummy matter for the length of a project?', 'Yes. It has no time, but it joins activities to a path. If the longest path runs through it, removing the condition can shorten the project.', 'Ropeway without the dummy from the motor to the masts: 31 days, not 33.', 'Thinking that what has no time has no effect.'),
  card('c2', 'Path nearly as long as the critical one', 'It becomes critical after a small delay, or after a small saving on the critical path. It should be watched too.', 'Paths of 40 and 39 days.', 'Watching one path only.'),
  card('c2', 'How far does it pay to shorten one critical activity?', 'Until the longest path without this activity is just as long.', 'Project 38, longest path without B 34: at most 4 days.', 'Comparing with the next longest path, though it contains the activity too.'),
  card('c2', 'Latest time of an event from which a dummy leaves', 'The dummy counts like any other arrow, with a time of 0. The lowest figure of all arrows that leave is the latest time.', 'Dummy to an event with 25, F to an event with 31 and 14 days: 25 and 17, so 17.', 'Leaving the dummy out on the way back.'),
  card('c3', 'Free float from total float', 'Free float = total float − slack of the head event, where the activity ends.', '9 − 4 = 5.', 'Using the slack of the tail event.'),
  card('c3', 'Independent float from free float', 'Independent float = free float − slack of the tail event, where the activity starts. Below zero it counts as 0.', '7 − 6 = 1.', 'Taking off the slack of the head event.'),
  card('c3', 'Interfering float', 'Total float − free float, which is the slack of the head event. Its use moves later work but not the end.', 'Total 6, free 0: all 6 days interfere.', 'Taking it for a reserve that nobody else needs.'),
  card('c4', 'Delay within the free float', 'No later work has to move, if the activity began at its earliest time.', 'Free float 5, delay 4.', 'Telling the client about it.'),
  card('c4', 'Delay above the free but within the total float', 'Later work must move, and its teams must be told. The project still ends on time.', 'Free 0, total 6, delay 4.', 'Saying nothing because the end is safe.'),
  card('c4', 'Two delays on one path', 'Add them up and compare the sum with the float of the path once.', '4 + 4 days, float 5: the project is 3 days late.', 'Comparing each delay with the full float.'),
  card('c5', 'New end of a project at a review', 'Today + longest path through the open work. Finished work drops out, and work under way counts with the time it still needs.', 'Day 19 + 12 + 8 = day 39.', 'Following the old critical path.'),
  card('c5', 'Time still needed from the share that is done', 'Days spent × open share ÷ finished share, if the pace stays the same.', '20% in 3 days: 3 × 80 ÷ 20 = 12 days more.', 'Taking the open share of the planned time.'),
  card('c5', 'Negative float', 'The path needs more time than there is until the wanted date. That much must be won back on this path.', '17 days left, 20 needed: −3.', 'Asking all paths to hurry.'),
  card('c6', 'One machine for two activities', 'They cannot overlap. Work out the plan with each of them first, and take the shorter one.', 'C first 38 days, D first 40.', 'Beginning with the shorter job, or with the one that can start first, without a test.'),
  card('c6', 'Smoothing and a fixed number of people', 'Smoothing moves work within its float, and the end stays. If the number of people is fixed and float is not enough, the end moves.', 'Need down from 13 to 10 workers, still 33 days.', 'Moving critical work to keep the end.'),
  card('c6', 'Use of a steady team', 'Worker-days needed ÷ worker-days paid. The team is as large as the busiest day asks, and it is paid on every day.', '342 needed, 19 workers for 20 days: 342 ÷ 380 = 90%.', 'Averaging the lines of a table that cover different numbers of days.'),
  card('c7', 'CPM and PERT', 'CPM: one fixed time for each activity, built round activities, with an eye on cost. PERT: three estimates, built round events, with an eye on chances.', 'A tenth hostel of the same kind: CPM. A new vaccine: PERT.', 'Thinking that only one of the two has a critical path.'),
  card('c7', 'Dangling, looping, redundancy', 'Dangling: nothing leads on from an activity’s end. Looping: a ring of arrows. Redundancy: a dummy that is not needed.', 'Arrow into event 6, none out of it: dangling.', 'Calling every wrong dummy a loop.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A trainee draws a network with arrows. “Order the lamps” ends at event 5, and no arrow leaves event 5. The hall opens at event 9. What is this fault called, and how is it mended?',
    hints: ['Who needs the lamps?'],
    working: 'The arrow ends in nothing: dangling. The lamps are needed by the work that hangs them.',
    explanation: 'Dangling. Lead an arrow or a dummy from event 5 to the start of the work that needs the lamps.',
    choices: [
      ['Dangling; leave the activity out', 'Dropped real work.', 'The hall needs its lamps. What is missing is the link to later work.', 'key'],
      ['Looping; turn the arrow round', 'Used the wrong name.', 'No arrow leads back here. The chain just stops.'],
      'Dangling; lead on to the work that needs the lamps',
      ['Redundancy; take out a dummy', 'Used the wrong name.', 'There is no needless dummy. A link is missing.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The three paths of a project take 40, 39 and 28 days. They have no activity in common. The manager checks the first path every day, and the others only at the end of the month. What is the best advice?',
    hints: ['How much delay does each path need to become the longest?'],
    working: 'The second path has one day to spare, the third one twelve.',
    explanation: 'Watch the second path as closely as the first. Two days lost there make it critical, and the project late.',
    choices: [
      ['Keep to it, as only the critical path can delay the project', 'Took the plan of today for the plan of tomorrow.', 'The second path has one day to spare. After that, it is critical itself.', 'key'],
      ['Watch all three paths every day', 'Spent the same care on all.', 'The third path has twelve days to spare. A look now and then is enough.'],
      ['Watch the shortest path, as it is over first', 'Mixed up short and urgent.', 'The shortest path has the most time to spare.'],
      'Watch the second path as closely as the first',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Activity K has a total float of 8 days and a free float of 3 days. Its supplier offers ₹ 9,000 off if the material may come 5 days later, so that K starts 5 days late. For each day by which the team after K must wait, the firm pays ₹ 4,000. What should it do?',
    conventions: ['All other work goes by the plan.'],
    hints: ['For how many of the 5 days does the next team have to wait?'],
    working: 'Free float 3: the next team waits 5 − 3 = 2 days. Cost 2 × ₹ 4,000 = ₹ 8,000. Gain ₹ 9,000 − ₹ 8,000 = ₹ 1,000. The end is safe, as 5 is below 8.',
    explanation: 'Accept, for a gain of ₹ 1,000. The first three days hurt nobody. The next two make the following team wait, and the end does not move.',
    choices: [
      ['Decline, for 5 waiting days cost ₹ 20,000', 'Forgot the free float.', 'The first 3 days are free. Only 2 days reach the next team.', 'key'],
      'Accept, for a gain of ₹ 1,000',
      ['Accept, for a gain of ₹ 9,000', 'Looked at the total float alone.', 'The end is safe, but the next team waits for 2 days.'],
      ['Decline, for the project ends 5 days late', 'Took K for critical work.', 'The total float of 8 days covers the delay.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The programme of a payroll system is reported as “90% done” after 27 days of work. Then 6 more days pass, and the report says “92% done”. By the pace of these last 6 days, how many more days will it take?',
    hints: ['How many per cent did the last 6 days bring?'],
    working: '2% in 6 days is 3 days for each per cent. 8% are open: 8 × 3 = 24 days.',
    explanation: '24 days. The first 90% went fast, but the last part is slow. For the time still needed, the present pace counts, and not the average since the start.',
    choices: [
      ['3 days', 'Used the average pace since the start.', '33 days for 92% would give about 3 days for the rest. But lately 6 days have brought only 2%.', 'key'],
      ['8 days', 'Took one day for each per cent.', 'The last 6 days brought 2%, so a per cent takes 3 days.'],
      ['48 days', 'Multiplied the open share by the 6 days.', 'The 6 days brought 2% and not 1%.'],
      '24 days',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'By its network, a project takes 33 days. With only one crane, it takes 38. The contract allows 35 days, and each day after that costs a penalty of ₹ 12,000. A second crane can be hired for ₹ 30,000 in all. What is the best choice?',
    conventions: ['There is no reward for finishing early.'],
    hints: ['For how many days is the penalty due with one crane?'],
    working: 'One crane: 38 − 35 = 3 days late, 3 × ₹ 12,000 = ₹ 36,000. Two cranes: 33 days, no penalty, ₹ 30,000 for the hire.',
    explanation: 'Hire the second crane. It costs ₹ 30,000 and saves ₹ 36,000, a gain of ₹ 6,000.',
    choices: [
      ['Hire it, for a gain of ₹ 30,000', 'Counted the penalty for all 5 days saved.', 'Two of the 5 days lie before the date of the contract and save nothing: 36,000 − 30,000.', 'key'],
      ['Keep one crane, as 5 days are only a delay in the plan', 'Forgot the penalty.', 'The delay reaches the contract date and costs ₹ 36,000.'],
      'Hire it, for a gain of ₹ 6,000',
      ['Keep one crane, and save ₹ 18,000', 'Took one day of penalty only.', 'The project is 3 days late, and each day costs ₹ 12,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a ropeway, on paper and on site'),
  cardsLevel(T, 2, 'Cards: floats, reviews and faults'),
  questionLevel(T, 3, 'recognition', 'Faults, terms and dummies', 10, 0.8, {
    templateIds: ['N10.fault-by-its-name', 'N10.true-about-networks', 'N10.waits-for-through-dummies', 'N10.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Floats and who feels them', 10, 0.7, {
    templateIds: ['N10.float-from-free-float-and-slack', 'N10.who-feels-the-delay', 'N10.time-worked-back-from-a-float', 'N10.use-of-a-steady-team'],
  }),
  questionLevel(T, 5, 'guided', 'Times and rival paths', 8, 0.7, {
    templateIds: ['N10.latest-time-where-a-dummy-leaves', 'N10.days-until-another-path-is-critical', 'N10.time-to-win-back', 'N10.tf-people-and-machines'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Reviews and moved work', 10, 0.7, {
    templateIds: ['N10.move-that-keeps-the-limit', 'N10.time-to-win-back', 'N10.time-worked-back-from-a-float', 'N10.days-until-another-path-is-critical'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'complex', 'Whole networks', 10, 0.7, {
    templateIds: ['N10.fewest-dummies', 'N10.float-in-a-network-with-dummies', 'N10.two-delays-in-one-project', 'N10.end-seen-at-a-review', 'N10.which-gets-the-machine-first'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Network', definition: 'A drawing of a project that shows which work waits for which.' },
  { term: 'Critical path', definition: 'The longest path through a network. It sets the shortest time of the project.' },
  { term: 'Dummy', definition: 'A dashed arrow without time or cost that passes on a condition.' },
  { term: 'Head event and tail event', definition: 'The event at which an activity ends, and the one from which it starts.' },
  { term: 'Slack', definition: 'The latest time of an event less its earliest time.' },
  { term: 'Total float', definition: 'The delay of an activity that does not move the end of the project.' },
  { term: 'Free float', definition: 'The delay of an activity that does not move any later work from its earliest start.' },
  { term: 'Independent float', definition: 'The delay that is still possible if all earlier work ends as late as it may and later work starts as early as it can.' },
  { term: 'Interfering float', definition: 'Total float less free float: the part whose use moves later work.' },
  { term: 'Negative float', definition: 'The time that must be saved on a path to keep a wanted date.' },
  { term: 'Levelling', definition: 'Planning for a fixed number of people or machines, even if the project then ends later.' },
  { term: 'Merge event and burst event', definition: 'An event at which several activities end, and one from which several activities start.' },
  { term: 'Concurrent activities', definition: 'Activities that can go on at the same time.' },
  { term: 'Smoothing', definition: 'Moving work within its float so that the daily need for people or machines varies less.' },
  { term: 'Dangling', definition: 'The fault of an activity from whose end nothing leads on.' },
  { term: 'Looping', definition: 'The fault of arrows that run in a ring.' },
  { term: 'Redundancy', definition: 'The fault of a dummy that tells nothing new.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M11',
    unitTitle: 'Network analysis: PERT and CPM',
    title: 'Networks and the critical path',
    summary:
      'Networks as a manager meets them: conditions that need several dummies, times and rival paths, four floats and who feels a delay, a project brought up to date half-way, one machine that two activities want, and work moved within its float.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
