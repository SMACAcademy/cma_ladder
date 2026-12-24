/**
 * T24 Networks and the critical path: the topic pack. From a list of activities to a drawing with events and dummies,
 * then paths, the forward and the backward pass, and the end of the project when a time changes.
 */
import { criticalPaths, eventPathTime, eventPaths, eventTimes, schedule, toJobs, type Arrow } from '@/engine/operations/network';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { networkPicture, type DrawnArrow, type DrawnEvent } from './T24.drawing';

const T = 'T24';

const concepts: Concept[] = [
  { id: 'c1', title: 'Activities and events', oneLiner: 'An activity takes time and is an arrow. An event is a moment and is a circle.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Rules of drawing', oneLiner: 'One start, one end, no loop, no dead end, and numbers that rise along each arrow.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Dummy activities', oneLiner: 'A dashed arrow of no time that keeps the logic right or tells twins apart.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Paths and the critical path', oneLiner: 'The longest path sets the shortest time of the project.', links: ['c5', 'c6', 'c7'] },
  { id: 'c5', title: 'Earliest times: going forward', oneLiner: 'Add the times. Where arrows meet, take the highest figure.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Latest times: going back', oneLiner: 'Take the times off. Where arrows part, take the lowest figure.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'When a time changes', oneLiner: 'Find the longest path again. It may be another one now.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Opening a canteen: seven activities and one dummy, in days. */
export const CANTEEN: Arrow[] = [
  { id: 'A', from: 1, to: 2, time: 3 },
  { id: 'B', from: 2, to: 3, time: 4 },
  { id: 'C', from: 2, to: 4, time: 6 },
  { id: 'Dummy', from: 3, to: 4, time: 0, dummy: true },
  { id: 'D', from: 3, to: 5, time: 5 },
  { id: 'E', from: 4, to: 6, time: 4 },
  { id: 'F', from: 5, to: 7, time: 4 },
  { id: 'G', from: 6, to: 7, time: 7 },
];
const WORK: Record<string, string> = { A: 'Draw the plan', B: 'Lay the pipes', C: 'Build the kitchen wall', D: 'Tile the floor', E: 'Fit the counters', F: 'Put in tables and lamps', G: 'Install and test the ovens' };
export const JOBS = toJobs(CANTEEN);
export const PLAN = schedule(JOBS);
export const TIMES = eventTimes(CANTEEN);
export const PATHS = eventPaths(CANTEEN).map((p) => ({ p, t: eventPathTime(CANTEEN, p) }));
export const CRITICAL = criticalPaths(JOBS)[0] as string[];
const PLACES: Record<number, [number, number]> = { 1: [22, 115], 2: [92, 115], 3: [165, 48], 4: [165, 182], 5: [262, 48], 6: [262, 182], 7: [345, 115] };
const events: DrawnEvent[] = TIMES.map((e) => ({ event: e.event, x: (PLACES[e.event] as [number, number])[0], y: (PLACES[e.event] as [number, number])[1], earliest: e.earliest, latest: e.latest }));
const arrows: DrawnArrow[] = CANTEEN.map((a) => ({ from: a.from, to: a.to, label: a.dummy ? '' : `${a.id} ${a.time}`, critical: CRITICAL.includes(a.id), dummy: a.dummy === true, side: a.id === 'C' || a.id === 'G' || a.id === 'E' ? -1 : 1 }));
const picture = networkPicture(368, 215, events, arrows);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const days = (n: number) => `${n} days`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the canteen project, suppose the counters (E) had to wait for the wall (C) only, and no longer for the pipes (B). What would change in the drawing?',
    hints: ['Why is the dashed arrow there at all?'],
    working: 'The dummy tells that E also waits for B. If E waits for C alone, there is nothing left to tell.',
    explanation: 'The dummy from event 3 to event 4 would go. Without that condition no two activities share a part of what they wait for.',
    choices: [
      ['The dummy would run from event 4 to event 3', 'Turned the dummy round.', 'Then tiling the floor would have to wait for the wall.', 'key'],
      'The dummy would be left out',
      ['The dummy would get the time of B', 'Gave a dummy a time.', 'A dummy never takes time.'],
      ['Nothing, as a dummy has no time anyway', 'Took a dummy for something without effect.', 'It passes on a condition, and here the condition is gone.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In the canteen project, tiling the floor (D) takes 10 days instead of 5. How many days does the project take now?',
    conventions: ['The other times stay as in the table: A 3, B 4, C 6, E 4, F 4, G 7.'],
    hints: ['How long is the path A – B – D – F with the new time?'],
    working: 'A – B – D – F: 3 + 4 + 10 + 4 = 21. A – C – E – G: 20.',
    explanation: '21 days. The path through D had 4 days to spare. Four of the five extra days do no harm, and the fifth one delays the end.',
    choices: [
      ['25', 'Added the whole delay to 20 days.', 'D was not critical, so a part of the delay is taken up.', 'key'],
      ['20', 'Looked at the old critical path only.', 'The path through D is now the longest.'],
      '21',
      ['24', 'Added the days to spare.', 'They come off the delay: 5 − 4 = 1.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A picture of who waits for whom**',
      'You want to cook a festival meal. Rice and curry can cook side by side, but the table can be laid only when the cloth is dry. A big project is the same, with hundreds of steps. A **network** draws them, so that you can see which steps hold up the others.',
      '',
      '- An **activity** is anything that takes time. It is drawn as an arrow. Waiting for a delivery is an activity too.',
      '- An **event** is a moment: some work is finished, and other work can start. It is drawn as a circle with a number.',
      '- What comes right before an activity is its **predecessor**. What comes right after is its **successor**.',
      '- Where two or more arrows come in, we speak of a **merge event**. Where two or more go out, it is a **burst event**.',
      '',
      '**Rules of drawing**',
      '- One first event and one last event.',
      '- One arrow for each activity. Its length means nothing.',
      '- Each arrow runs from a lower to a higher number. So there can be no loop.',
      '- No dead ends: from each event, arrows lead on to the last one.',
      '- Two activities may not have the same start **and** the same end.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a new canteen',
    md: [
      'A college opens a canteen. For each activity ask three questions. What must be finished before it? What can go on beside it? What comes right after it?',
      '',
      'The table answers the first one. Look at D and E. D waits for B only, but E waits for B **and** C. They cannot start from the same event. So a dashed arrow, a **dummy**, leads from the end of B to the end of C. It says “E waits for B too”. It takes no time and no money.',
      '',
      'A dummy is also used when two activities would run between the same two events. One of them then gets an event of its own, and a dummy joins it on.',
    ].join('\n'),
    table: {
      caption: 'Activities of the canteen project',
      head: ['Activity', 'Work', 'Comes right after', 'Days'],
      rows: JOBS.map((j) => [j.id, WORK[j.id] as string, j.after.length === 0 ? 'None' : j.after.join(', '), String(j.time)]),
    },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: `The network of the canteen project, from left to right. Seven circles are the events. Each shows its number above, and below it the earliest time on the left and the latest time on the right: ${TIMES.map((e) => `event ${e.event}, ${e.earliest} and ${e.latest}`).join('; ')}. The arrows are ${CANTEEN.map((a) => (a.dummy ? `a dashed dummy from ${a.from} to ${a.to}` : `${a.id} from ${a.from} to ${a.to} with ${a.time} days`)).join(', ')}. The critical path 1, 2, 4, 6, 7 is drawn with thick arrows.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Finding the critical path in two ways',
    steps: [
      { title: 'Way 1: list the paths', md: `${PATHS.map((x) => `${x.p.join('–')}: ${days(x.t)}`).join('. ')}. The longest is **1–2–4–6–7**, that is, A – C – E – G. This is the **critical path**. The project takes ${days(PLAN.duration)}.` },
      { title: 'Way 2, forward: earliest times', md: 'Event 1 is at 0. Add the times along the arrows. Event 2: 3. Event 3: 3 + 4 = 7. At event 4 two arrows meet: 7 + 0 = 7, and 3 + 6 = 9. The next work waits for the last, so take the **highest**: 9. Then 12, 13 and, at event 7, the higher of 16 and 20: **20**.' },
      { title: 'Way 2, back: latest times', md: 'Event 7 is at 20. Take the times off. Event 6: 20 − 7 = 13. Event 5: 20 − 4 = 16. Event 4: 13 − 4 = 9. From event 3 two arrows leave: 16 − 5 = 11, and 9 − 0 = 9. The event must be ready for the first, so take the **lowest**: 9. Event 2: the lower of 9 − 4 = 5 and 9 − 6 = 3, so 3. Event 1: 0.' },
      { title: 'Read the result', md: 'Where the two times agree, there is nothing to spare: events 1, 2, 4, 6 and 7. The critical path runs through them. Event 3 may be reached on day 7, or as late as day 9.' },
      { title: 'From events to activities', md: 'Earliest start: earliest time of the first event. Earliest finish: add the time of the activity. Latest finish: latest time of the last event. Latest start: take off the time of the activity. For D: 7, 12, 16 and 11.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Times of all activities (days from the start)',
      head: ['Activity', 'Time', 'Earliest start', 'Earliest finish', 'Latest start', 'Latest finish', 'Critical?'],
      rows: PLAN.rows.map((x) => [x.id, String(x.time), String(x.es), String(x.ef), String(x.ls), String(x.lf), x.total === 0 ? '**Yes**' : 'No']),
    },
  },
  {
    type: 'why',
    md: [
      '**Why is the longest path the shortest time?**',
      'It sounds like a contradiction. But all paths must be finished before the canteen can open. The short ones are done early, and then everybody waits for the longest. So the project cannot take less than its longest path. It need not take more either, as everything else fits in beside it.',
      'That is why a manager watches the critical path first. A day lost there is a day lost for the project. Money spent to hurry other work brings nothing.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When a time changes**',
      'A plan is made once, but it is used every week. If an activity takes longer, find the longest path **again**. A small delay off the critical path does no harm. A large one makes a new path critical. In the same way, a cut on the critical path helps only until another path is the longest.',
      '',
      '**Part-way through,** strike out what is finished. Find the longest path through the rest and add it to the time already gone.',
      '',
      '**Two ways of drawing.** Here the activities are on the arrows. They can also be put into the circles or boxes, with arrows that only show the order. Then no dummies are needed to show it. Project software mostly draws boxes. The times come out the same.',
      '',
      '**What a network does not do.** It is as good as its times, and it does not show at a glance what is going on today. For that, firms draw a bar chart from it. It also takes for granted that people and machines are there when an activity could start.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Activity and event', 'An activity takes time and is drawn as an arrow. An event is a moment and is drawn as a circle.', '“Lay the pipes” is an activity. “Pipes laid” is an event.', 'Leaving out waiting time because nobody works.'),
  card('c1', 'Merge event and burst event', 'Merge: two or more arrows come in. Burst: two or more arrows go out.', 'An event can be both.', 'Exchanging the two terms.'),
  card('c1', 'Predecessor and successor', 'A predecessor must be finished right before an activity can start. A successor comes right after it.', 'Walls before paint: the walls are the predecessor.', 'Listing all earlier work and not only what comes right before.'),
  card('c2', 'Rules for drawing a network with arrows', 'One first and one last event, one arrow for each activity, numbers that rise along each arrow, no loop and no dead end.', 'An arrow 5–3 breaks the rules.', 'Drawing the arrows to scale.'),
  card('c2', 'Loop in a network', 'A ring of arrows in which each activity waits for the others. None of them could ever start.', '2–3, 3–4 and 4–2.', 'Using a loop for work that is done twice.'),
  card('c3', 'Dummy activity', 'A dashed arrow with no time and no cost. It shows only that one thing waits for another.', 'From the end of B to the start of E, if E also waits for B.', 'Giving it a time.'),
  card('c3', 'When does a network with arrows need a dummy?', 'When two activities share only a part of what they wait for, or when two activities would have the same start and the same end.', 'D after B; E after B and C.', 'Adding dummies wherever arrows meet.'),
  card('c4', 'Critical path', 'The longest path through the network. Its time is the shortest time in which the project can be finished.', 'Paths of 16, 18 and 20 days: the project takes 20.', 'Taking the shortest path, or the sum of all activities.'),
  card('c4', 'Can a project have two critical paths?', 'Yes, if two or more paths share the longest time. To shorten the project, all of them must be shortened.', 'Two paths of 45 days.', 'Cutting an activity on only one of them.'),
  card('c5', 'Forward pass', 'Start at 0 and add the times. Where arrows meet, take the highest figure. It gives the earliest times.', 'Arrivals at 7 and 9: the event is reached at 9.', 'Taking the lowest figure at a merge.'),
  card('c5', 'Earliest start and earliest finish', 'Earliest start: when the last predecessor can be finished. Earliest finish: earliest start + time.', 'Start 7, time 5: finish 12.', 'Adding up everything that comes before.'),
  card('c6', 'Backward pass', 'Start with the project time at the last event and take the times off. Where arrows part, take the lowest figure. It gives the latest times.', '11 and 9: the latest time of the event is 9.', 'Taking the highest figure at a burst.'),
  card('c6', 'Latest finish and latest start', 'Latest finish: the latest that does not delay the project. Latest start: latest finish − time.', 'Finish by 16, time 5: start by 11.', 'Counting back over the activity itself only.'),
  card('c6', 'How the times show a critical activity', 'Its earliest and latest start are the same, if the project is to take its shortest time.', 'G: 13 and 13.', 'Comparing its start with its finish.'),
  card('c7', 'Delay in an activity off the critical path', 'It moves the end of the project only by what goes beyond the time to spare.', 'Delay 5, to spare 4: one day late.', 'Adding the whole delay.'),
  card('c7', 'New end of a project that is part-way through', 'Time already gone + longest path through the work that is left.', 'Day 17 + 12 days left = 29.', 'Keeping to the old critical path.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'New floor tiles need four days to set. No one works in the room during that time, and no money is spent. How is this shown in a network with arrows?',
    hints: ['What happens to the next activity?'],
    working: 'The next work in the room waits for four days. Whatever takes time is an activity.',
    explanation: 'As an activity of four days, with an arrow of its own or as a part of laying the tiles. Time passes, and later work must wait.',
    choices: [
      ['As a dummy, because no work is done', 'Took a wait for a dummy.', 'A dummy has no time. Here four days pass.', 'key'],
      ['As an event, because nothing happens in the room', 'Took a wait for a moment.', 'An event has no length in time.'],
      'As an activity of four days',
      ['It is left out, because it costs nothing', 'Left out an activity without cost.', 'The plan would come out four days too short.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A trainee numbers the events of a network from top to bottom of the page. Now an arrow runs from event 6 to event 4. There is no loop. What is the best thing to do?',
    hints: ['Which way should the numbers go along an arrow?'],
    working: 'Give the number 1 to the event without an arrow coming in. Then number only events whose arrows all come from numbered events.',
    explanation: 'The logic is sound, and only the numbers are not. Numbered from start to end along the arrows, each arrow runs to a higher number.',
    choices: [
      ['Turn the arrow round, so that it runs from 4 to 6', 'Changed the logic to save the numbers.', 'The work that waits would then come before the work it waits for.', 'key'],
      ['Put a dummy between event 6 and event 4', 'Used a dummy to hide a wrong number.', 'A dummy would change who waits for whom.'],
      ['Leave out the activity between the two events', 'Dropped a piece of work.', 'The project needs it.'],
      'Number the events again, following the arrows',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A project has the paths A – D – G (24 days), B – E – G (24 days) and C – F (19 days). Each activity could be cut by up to two days, at the same cost a day. Which one cut shortens the project by two days?',
    hints: ['Which activity lies on both of the longest paths?'],
    working: 'G is on both paths of 24 days. With G cut by two days both take 22, and C – F still takes 19.',
    explanation: 'G. A cut of A, B, D or E touches only one of the two critical paths, and the other would still take 24 days.',
    choices: [
      ['A, since it is the first critical activity', 'Shortened one critical path only.', 'B – E – G would still take 24 days.', 'key'],
      'G, since it lies on both longest paths',
      ['E, since it lies in the middle of a critical path', 'Shortened one critical path only.', 'A – D – G would still take 24 days.'],
      ['F, since the path C – F has time to spare', 'Worked on the shortest path.', 'It has nothing to do with the end date.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Three arrows leave event 5. Counted back along them, the latest times are 21, 26 and 24. The earliest time of event 5 is 18. What is its latest time?',
    hints: ['Which of the three activities must start first?'],
    working: 'The event has to be ready for the work that must start soonest: 21.',
    explanation: '21. With 24 or 26, the first of the three activities would start too late.',
    choices: [
      ['26', 'Took the highest figure.', 'The highest figure is right on the way forward. On the way back it is the lowest.', 'key'],
      ['18', 'Gave the earliest time.', 'The event may be reached three days later than that without harm.'],
      '21',
      ['24', 'Took the figure in the middle.', 'One path would then end three days late.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A project was planned for 50 days. On day 30 the work that is left has two paths, of 23 and of 18 days. By more people, the longer path can be cut by at most 8 days. By how many days must it be cut for the project to end on day 50, and does the cut suffice?',
    hints: ['How many days are left until day 50?'],
    working: '50 − 30 = 20 days are left. The paths take 23 and 18. Cut the first by 3: it takes 20, and the other 18.',
    explanation: 'By 3 days, and that suffices. The second path fits into the 20 days as it is.',
    choices: [
      ['By 5 days, and that suffices', 'Cut the longer path down to the shorter one.', 'The paths need not be equal. They must both fit into 20 days.', 'key'],
      'By 3 days, and that suffices',
      ['By 3 days, but the other path is then too long', 'Took the second path as a hindrance.', 'It takes 18 days, and 20 are left.'],
      ['By 8 days, and even that is not enough', 'Compared the wrong figures.', 'After 8 days saved, the path would take only 15.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from a list of work to the critical path'),
  cardsLevel(T, 2, 'Cards: arrows, events and the two passes'),
  questionLevel(T, 3, 'recognition', 'Parts and rules of a network', 10, 0.8, {
    templateIds: ['T24.name-the-part', 'T24.terms-and-meanings', 'T24.true-rules-of-drawing', 'T24.true-dummies', 'T24.merge-and-burst-events'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['T24.all-that-comes-before', 'T24.duration-from-the-paths', 'T24.start-after-three-activities', 'T24.finish-before-three-activities'],
  }),
  questionLevel(T, 5, 'guided', 'Forward and back', 8, 0.7, {
    templateIds: ['T24.critical-path-of-a-project', 'T24.earliest-start-of-an-activity', 'T24.latest-start-of-an-activity', 'T24.true-two-passes'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Drawings: faults and dummies', 10, 0.7, {
    templateIds: ['T24.fault-in-a-drawing', 'T24.project-that-needs-a-dummy', 'T24.true-dummies', 'T24.true-rules-of-drawing'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Times and paths', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'When the plan changes', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Network', definition: 'A drawing of all activities of a project in the order in which they depend on each other.' },
  { term: 'Activity', definition: 'A piece of work, or a wait, that takes time; drawn as an arrow.' },
  { term: 'Event', definition: 'A moment at which activities are finished or can start; drawn as a circle and also called a node.' },
  { term: 'Merge event', definition: 'An event at which two or more activities end.' },
  { term: 'Burst event', definition: 'An event from which two or more activities start.' },
  { term: 'Dummy activity', definition: 'A dashed arrow of no time and no cost that only shows who waits for whom.' },
  { term: 'Path', definition: 'A chain of activities from the first event to the last.' },
  { term: 'Critical path', definition: 'The longest path; its time is the shortest possible time of the project.' },
  { term: 'Forward pass', definition: 'The work from start to end that gives the earliest times.' },
  { term: 'Backward pass', definition: 'The work from end to start that gives the latest times.' },
  { term: 'Earliest start (EST)', definition: 'The first moment at which an activity can start.' },
  { term: 'Latest finish (LFT)', definition: 'The last moment at which an activity can be finished without delaying the project.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M6',
    unitTitle: 'Project management',
    title: 'Networks and the critical path',
    summary:
      'Turning a list of activities into a network with events and dummies, finding its paths and the critical path, working out earliest and latest times going forward and back, and seeing what a change of time does to the end of the project.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
