/**
 * T11 Method study, time study and work measurement: the topic pack. Finding the better way and recording it, timing it,
 * rating and allowances, how many observations are needed, work sampling, and the choice of a technique.
 */
import { readingsNeeded, sampleError, samplesNeeded, standardTime, studyOf } from '@/engine/operations/workstudy';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { timeBars } from './T11.drawing';

const T = 'T11';

const concepts: Concept[] = [
  { id: 'c1', title: 'Work study and its two halves', oneLiner: 'First the better way, then the time it should take.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Method study', oneLiner: 'Select, record, examine, develop, install, maintain.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Symbols and charts', oneLiner: 'Five symbols show what is done to a thing, and how often it only moves or waits.', links: ['c2'] },
  { id: 'c4', title: 'Time study and rating', oneLiner: 'Observed time × rating = normal time.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Allowances and standard time', oneLiner: 'Normal time + allowances = standard time, the basis of plans and pay.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'How many observations?', oneLiner: 'Half the error needs four times the observations.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Work sampling, and which technique when', oneLiner: 'Glances at random moments stand for shares of time.', links: ['c6', 'c4'] },
];

// ---------------------------------------------------------------- the worked example: packing clay lamps

export const LAMP = [
  { name: 'Fold the box', readings: [9, 11, 10, 10], rating: 110 },
  { name: 'Wrap the lamp in straw', readings: [28, 30, null, 32], rating: 120 },
  { name: 'Close and label', readings: [9, 10, 11, 10], rating: 100 },
  { name: 'Fetch 20 flat boxes', readings: [60], rating: 100, every: 20 },
];
export const REST = 20;
export const STUDY = studyOf(LAMP);
export const STANDARD = standardTime(STUDY.normal, REST);
export const SHIFT_OUTPUT = (8 * 3600) / STANDARD;
export const READINGS = readingsNeeded(30, 6, 2, 5);
export const SAMPLE = { looks: 400, waiting: 80, share: 20, error: sampleError(20, 400, 2), finer: samplesNeeded(20, 2, 2) };

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'On the chart of the clay lamp, which step is a **delay**, and not a storage?',
    hints: ['For which of them does nobody need an order to take the thing out?'],
    working: 'A storage is planned and controlled. A delay is a wait that nobody ordered.',
    explanation: 'The lamp waits beside the table until the packer is free. No slip is needed to take it, and nobody planned the wait.',
    choices: [
      ['The packed lamp lies in the store until an order comes', 'Took each period of rest for a delay.', 'It is kept under control and leaves only against an order. That is storage.', 'key'],
      'The lamp stands beside the table until the packer is free',
      ['The lamp is carried from the kiln to the table', 'Took a move for a wait.', 'The lamp changes its place: a transport.'],
      ['The lamp is held against the light to find cracks', 'Took a check for a wait.', 'The quality is checked: an inspection.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The wrapping of the lamp is timed again with a new packer: 45 seconds on average, at a rating of 80%. What is the normal time now, and how does it compare with the 36 seconds of the first study?',
    hints: ['45 × 80 ÷ 100'],
    working: '45 × 80% = 36 seconds.',
    explanation: 'It is 36 seconds, the same as before. The first packer was quick and the second is slow, but the job is the same. That is what rating is for.',
    choices: [
      ['56.25 seconds, so the first study was wrong', 'Divided by the rating.', 'A slow worker needs more time than normal, so normal time must be shorter than 45 seconds.', 'key'],
      ['45 seconds, so the job has become slower', 'Took observed time for normal time.', 'It is the packer who is slower, not the job.'],
      '36 seconds, the same as before',
      ['43.2 seconds, as 20% of 36 has to be added', 'Mixed in the allowance.', 'The allowance leads to standard time. The question is about normal time.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const seconds = (x: number) => String(Math.round(x * 100) / 100);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two questions about any job**',
      'You cook rice each day. Is there a way with fewer steps? And how long should it take in that way? **Work study** asks these two questions about work, in this order.',
      '- **Method study:** how is the work done, and what would be better?',
      '- **Work measurement:** how long does the better way take a trained worker at a normal pace?',
      '',
      'If you time first and improve later, you have to time again.',
      '',
      '**Words that belong here**',
      '- **Motion study** breaks work down into basic movements of the body, sometimes on film, and drops the useless ones.',
      '- **Operation analysis** asks of a whole process whether an operation can be left out, joined with another or moved.',
      '- **Job standardisation** fixes the best way: method, tools, conditions and the time of each element.',
      '- **Job analysis** is something else. It describes the duties of a post and what its holder must be able to do.',
      '- **Ergonomics** fits the workplace to the person: heights, light, noise, handles.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'A method study in six steps',
    steps: [
      { title: 'Select', md: 'Choose a job that is worth it: done often, slow, tiring, dangerous, or holding up all others.' },
      {
        title: 'Record',
        md: [
          'Watch the work where it is done, and chart it as it **is**, not as it should be. A **flow process chart** has five symbols. Here they follow a clay lamp from the kiln to the customer.',
          '- **○ Operation:** the lamp is wrapped in straw.',
          '- **⇨ Transport:** it is carried from the kiln to the table.',
          '- **□ Inspection:** it is held against the light to find cracks.',
          '- **D Delay:** it stands beside the table until the packer is free.',
          '- **▽ Storage:** it lies in the store until an order comes.',
        ].join('\n'),
      },
      { title: 'Examine', md: 'Ask of each step: **What** is it for? **Where, when, by whom** and **how** is it done, and why so? The purpose comes first. If there is none, the step goes.' },
      { title: 'Develop', md: '**Eliminate** a step, **combine** two, **rearrange** their order or place, or **simplify** what is left. Try this order, as a step that is gone saves most.' },
      { title: 'Install', md: 'Agree with those concerned, train people, change the workplace and start on a fixed day.' },
      { title: 'Maintain', md: 'Check from time to time that people still work this way. Methods slip away between two orders.' },
      {
        title: 'What keeps the programme alive',
        md: [
          '- **Uniform application:** the better way goes to all places with the same work.',
          '- **Established standard practice:** it is written down.',
          '- **Continuous review:** the next improvement is always looked for.',
          '- **Credit distribution:** whoever had the idea is named. Otherwise there will be no more ideas.',
        ].join('\n'),
      },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Which chart for which question?',
      head: ['Chart', 'Shows', 'Use it for'],
      rows: [
        ['Operation process chart', 'Operations and inspections only (○ □)', 'A first overview of how a product is made'],
        ['Flow process chart', 'All five kinds of steps of one thing or person', 'Finding moves and waits'],
        ['Two-handed process chart', 'Left and right hand side by side', 'Short work at a bench'],
        ['Multiple activity chart', 'People and machines on one scale of time', 'Finding who waits for whom'],
        ['String diagram', 'A thread along the paths on a plan', 'Shortening the ways'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: packing clay lamps',
    md: [
      'The better way is found and in use. Now a trained packer is timed over four cycles. In the third, a lamp broke while being wrapped. This reading does not belong to the job, so it is dropped.',
      '',
      '**1. Average** of the good readings. Wrapping: (28 + 30 + 32) ÷ **3** = 30 seconds, not ÷ 4.',
      '**2. Normal time** = observed time × rating. Wrapping: 30 × 120% = 36 seconds. The packer was quicker than normal, so others need more time.',
      `**3. The rare element.** A stack of 20 boxes is fetched in 60 seconds. Each lamp bears 60 ÷ 20 = 3 seconds. Normal time of one lamp: ${STUDY.rows.map((x) => seconds(x.normal)).join(' + ')} = **${seconds(STUDY.normal)} seconds**.`,
      `**4. Standard time.** The allowance for rest and personal needs is ${REST}% of normal time: ${seconds(STUDY.normal)} × 1.2 = **${seconds(STANDARD)} seconds**.`,
      `**5. Standard output** of a shift of 8 hours: 28,800 ÷ ${seconds(STANDARD)} = **${SHIFT_OUTPUT} lamps**.`,
    ].join('\n'),
    table: {
      caption: 'Time study of one lamp (seconds)',
      head: ['Element', 'Readings', 'Average', 'Rating', 'Normal time'],
      rows: LAMP.map((e, i) => [e.name, e.readings.map((x) => (x === null ? 'broken' : String(x))).join(', '), seconds(STUDY.rows[i]?.average ?? 0), `${e.rating}%`, `${e.every ? `${60} ÷ ${e.every} = ` : ''}${seconds(STUDY.rows[i]?.normal ?? 0)}`]),
    },
  },
  {
    type: 'diagram',
    svg: timeBars(50, 60, 69),
    alt: 'Three bars for another job. Observed time: 50 seconds, what the watch says. Normal time: 60 seconds, after multiplying by a rating of 120% for a quick worker. Standard time: 69 seconds, after adding 15% as an allowance for rest.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does it matter of what the allowance is a percentage?**',
      'A shift of 480 minutes holds 48 minutes of rest. That is 10% of the **shift**. But only 432 minutes are left for work, and they have to carry the 48. 48 ÷ 432 = 11.1% of **normal time**.',
      '- Allowance as a share of normal time: standard time = normal time × (1 + share).',
      '- Allowance as a share of the shift, or of standard time: standard time = normal time ÷ (1 − share).',
      'So read the question closely. If nothing is said, exam questions mean a share of normal time.',
      '',
      'Long stops through a power cut or missing material are **not** in the allowance. They are recorded as idle time, so that somebody deals with the cause.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How many readings are enough?**',
      'Readings differ, so an average of a few is uncertain. A **pilot study** shows how much they spread. Then:',
      '- Readings needed = (z × standard deviation ÷ error allowed)².',
      `- With an average of 30 seconds, a deviation of 6, an error of ±5% (1.5 seconds) and z = 2 for about 95%: (2 × 6 ÷ 1.5)² = 8² = **${READINGS}**.`,
      '- Half the error needs **four** times the readings, as the formula is squared.',
      '',
      '**Work sampling**',
      'What do fitters do all day? Nobody can follow each of them with a watch. So look in at **random** moments and count.',
      `- ${SAMPLE.looks} looks, and ${SAMPLE.waiting} times a fitter was waiting for parts: ${SAMPLE.share}% of the time.`,
      `- Error in points = z × √(share × (100 − share) ÷ looks) = 2 × √(20 × 80 ÷ 400) = **${SAMPLE.error} points**. So the true share is likely to lie between 16% and 24%.`,
      `- For ±2 points: 2² × 20 × 80 ÷ 2² = **${SAMPLE.finer.toLocaleString('en-IN')} looks**, four times as many.`,
      '- Random moments matter. Whoever looks in at 11 sharp each day may always meet the tea break.',
      '',
      '**A standard time from a sample.** Minutes worked ÷ units made gives the time of a unit. Split it between hand and machine. Only the work **by hand** is rated and gets the allowance. Then add the time of the machine.',
      '',
      '**Which technique when?**',
      '- **Time study with a stopwatch:** short jobs that repeat themselves.',
      '- **Work sampling:** long or irregular work, and many people at once.',
      '- **Predetermined motion times:** work by hand that does not exist yet. Tables give the time of each reach, grasp and place, so nobody has to be rated.',
      '- **Standard data:** new jobs made of elements that the firm has timed before.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Work study', 'Method study and work measurement together: the better way, and the time it should take.', 'First a new bench, then the watch.', 'Timing a method that is about to be changed.'),
  card('c1', 'Motion study or time study?', 'Motion study looks at the movements of the body. Time study measures the elements of a job with a watch.', 'Which hand reaches? – How many seconds?', 'Using the two words for the same thing.'),
  card('c1', 'Job analysis', 'A description of the duties of a post and of the abilities it needs.', 'Crane driver: licence, good eyesight.', 'Taking it for a study of minutes.'),
  card('c2', 'Six steps of a method study', 'Select, record, examine, develop, install, maintain.', 'Chart it, question it, change it, keep it.', 'Stopping after the report.'),
  card('c2', 'Four ways to improve a method', 'Eliminate, combine, rearrange, simplify. Try them in this order.', 'No second weighing; drill and tap in one stroke.', 'Making a step faster that nobody needs.'),
  card('c2', 'Four features of a method programme', 'Uniform application, established standard practice, continuous review, credit distribution.', 'All three halls use the new way.', 'Reporting a worker’s idea as one’s own.'),
  card('c3', 'Five symbols of a process chart', '○ operation, ⇨ transport, □ inspection, D delay, ▽ storage.', 'Wrap, carry, check, wait, store.', 'Calling each wait a storage.'),
  card('c3', 'Operation process chart', 'An outline with operations and inspections only.', 'How a pump is made, on half a sheet.', 'Expecting all five symbols on it.'),
  card('c3', 'Multiple activity chart', 'People and machines side by side on one scale of time. It shows who waits for whom.', 'One worker, two presses.', 'Using it to find long ways. A string diagram does that.'),
  card('c4', 'Normal time', 'Observed time × rating ÷ 100.', '50 seconds at 120%: 60 seconds.', 'Dividing by the rating.'),
  card('c4', 'What does a rating of 90% mean?', 'The worker was slower than normal, so normal time is shorter than observed time.', '60 seconds at 90%: 54 seconds.', 'Reading it as 90 seconds.'),
  card('c4', 'What is not rated?', 'Work by a machine at a fixed speed.', 'The press runs for 30 seconds, whoever stands beside it.', 'Rating the whole cycle with one figure.'),
  card('c4', 'An element that comes once in 25 units', 'Divide its time by 25 and add this to each unit.', 'A roll of tape in 75 seconds: 3 seconds a carton.', 'Leaving it out, or adding all of it.'),
  card('c5', 'Standard time', 'Normal time + allowances for rest, personal needs and small delays.', '60 seconds + 15% = 69 seconds.', 'Adding the allowance to observed time.'),
  card('c5', 'Allowance as 10% of the shift or of standard time', 'Standard time = normal time ÷ 0.9.', '54 seconds ÷ 0.9 = 60 seconds.', 'Multiplying by 1.1.'),
  card('c5', 'Standard output of a shift', 'Working time ÷ standard time of a unit.', '28,800 seconds ÷ 72 = 400 units.', 'Dividing by normal time.'),
  card('c6', 'Readings needed for a time study', '(z × standard deviation ÷ error allowed)², rounded up.', '(2 × 6 ÷ 1.5)² = 64.', 'Forgetting to square.'),
  card('c6', 'What does half the error cost?', 'Four times as many observations.', '±4 points: 400. ±2 points: 1,600.', 'Doubling the number.'),
  card('c7', 'Work sampling', 'Looks at random moments. The share of looks is an estimate of the share of time.', '80 of 400 looks: 20% of the time.', 'Looking in at fixed hours.'),
  card('c7', 'Standard time from a work sample', 'Time by hand × rating × (1 + allowance) + time by machine.', '0.8 × 110% × 1.15 + 0.4 minutes.', 'Rating the machine too.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In a method study, the question “What is this step for?” is asked before “How could it be done faster?”. Why?',
    hints: ['What happens to a step that is for nothing?'],
    working: 'A step without a purpose is dropped. Its speed is then of no interest.',
    explanation: 'Because a step without a purpose can be left out, and that saves all of its time.',
    choices: [
      ['Because the purpose shows which worker does the step best', 'Mixed up purpose and person.', 'Who does it is a later question.', 'key'],
      'Because a step without a purpose is dropped, and not made faster',
      ['Because the fastest way is known only after the time study', 'Mixed the two halves of work study.', 'Method study comes before any timing.'],
      ['Because all questions have to be asked in the order of the alphabet', 'Took a rule of thought for a formality.', 'The order has a reason: it goes from the largest saving to the smallest.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'For a job, normal time is 4.5 minutes. The firm gives 48 minutes of rest in a shift of 480 minutes. A planner sets the standard time at 4.5 × 1.10 = 4.95 minutes. A worker who works at a normal pace and takes the rest will make how many units in a shift, and how many does the planner expect?',
    hints: ['For how many minutes does the worker work?'],
    working: 'Work: 480 − 48 = 432 minutes ÷ 4.5 = 96 units. The planner: 480 ÷ 4.95 = 96.97.',
    explanation: 'The worker makes 96, and the planner expects nearly 97. Rest is 10% of the shift, so standard time must be 4.5 ÷ 0.9 = 5 minutes: 480 ÷ 5 = 96.',
    choices: [
      ['106 and 97, so the worker is better than planned', 'Left the rest out of the worker’s day.', '480 ÷ 4.5 = 106.7 counts the 48 minutes of rest as work.', 'key'],
      ['96 and 96, as 10% is 10%', 'Overlooked the basis of the percentage.', '10% of the shift is 11.1% of normal time. The planner added too little.'],
      '96 and nearly 97, so the standard is slightly too tight',
      ['87 and 97, so the worker is too slow', 'Took the rest off twice.', 'In 432 minutes at 4.5 minutes each, 96 units are made.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A work sample of 900 looks shows a crane idle for 20% of the time, with an error of about ±2.7 points at 95% confidence (2 standard errors). The manager wants ±0.9 points at the same confidence. How many looks are needed in all?',
    hints: ['The error is to be a third of what it was.'],
    working: '2.7 ÷ 0.9 = 3 times as exact. 3² = 9. 900 × 9 = 8,100.',
    explanation: '8,100 looks. A third of the error costs nine times the observations. It is worth asking whether the manager really needs such an exact figure.',
    choices: [
      ['2,700', 'Let the number rise in step with the accuracy.', 'The error falls with the square root, so three times as exact needs 3 × 3 times the looks.', 'key'],
      ['1,800', 'Added as many looks again.', 'Twice the looks only make the error smaller by the root of 2, to about 1.9 points.'],
      '8,100',
      ['300', 'Turned the relation round.', 'Fewer looks make the error larger.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In a work sample of 100 hours, work was seen at 80% of the moments, and 2,400 parts were made. Two thirds of the work was by hand, at a rating of 105%. The allowance is 10% of the normal time by hand. What is the standard time of a part?',
    conventions: ['Work by machine is neither rated nor given an allowance. Round to two decimal places.'],
    hints: ['6,000 minutes × 80% ÷ 2,400', 'Split the time between hand and machine.'],
    working: '4,800 ÷ 2,400 = 2 minutes: 1.333 by hand, 0.667 by machine. 1.333 × 1.05 × 1.10 = 1.54. 1.54 + 0.667 = 2.207.',
    explanation: '2.21 minutes. Rating and allowance touch the work by hand only: 1.54 minutes, plus 0.67 minutes of the machine.',
    choices: [
      ['2.31 minutes', 'Rated the whole time and gave all of it an allowance.', '2 × 1.05 × 1.10 = 2.31 treats the machine like a person.', 'key'],
      '2.21 minutes',
      ['2.76 minutes', 'Counted the idle moments as work.', 'Only 80% of the 6,000 minutes were worked.'],
      ['2.13 minutes', 'Left out the rating.', '1.333 × 1.10 + 0.667 = 2.13 leaves the pace out.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A sweet maker has standard times from 2023. Since then, two machines and the boxes have changed. Output is at 140% of standard, and a wage plan pays for each unit above standard. The manager proposes to “cut all times by 40%”. What do you advise?',
    hints: ['To what does a standard time belong? What does 140% of the output say about the time?'],
    working: 'The method has changed, so the times are void. And 140% of the output means 1 ÷ 1.4 = 71% of the time, so a cut of 29%, not 40%.',
    explanation: 'Study the changed jobs anew, with the workers informed, and then set new times. A flat cut is unfair, since some jobs changed and others did not, and 40% would even be too much on average.',
    choices: [
      ['Follow the proposal, as 140% of output shows that 40% of the time is not needed', 'Took more output for the same share of less time.', '140% of the output needs 71% of the time for a unit. And no flat cut fits all jobs.', 'key'],
      ['Leave the times as they are, as a standard once set must never be changed', 'Took a standard for a promise.', 'It holds for a method. When the method changes, the time is studied again.'],
      'Time the changed jobs anew, tell the workers why, and then set new standards',
      ['Drop the wage plan and the times, as machines now set the pace', 'Threw away the tool.', 'Plans, costs and dates still need standard times.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the better way, and its time'),
  cardsLevel(T, 2, 'Cards: steps, symbols and times'),
  questionLevel(T, 3, 'recognition', 'Which study, which symbol?', 10, 0.8, {
    templateIds: ['T11.name-the-study', 'T11.symbol-of-a-step', 'T11.way-of-improving', 'T11.true-work-study', 'T11.terms-and-meanings'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'From the watch to the standard time', 10, 0.7, {
    templateIds: ['T11.normal-time', 'T11.standard-time', 'T11.true-time-study', 'T11.hours-from-a-sample'],
  }),
  questionLevel(T, 5, 'guided', 'Elements, shifts and allowances', 10, 0.7, {
    templateIds: ['T11.normal-time-of-a-cycle', 'T11.output-of-a-shift', 'T11.allowance-from-the-shift', 'T11.tf-allowances'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Charts, techniques and samples', 10, 0.7, {
    templateIds: ['T11.stage-of-method-study', 'T11.name-the-chart', 'T11.which-technique', 'T11.saving-between-two-charts', 'T11.size-of-a-work-sample', 'T11.true-number-of-observations'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Standard times, samples and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Work study', definition: 'Method study and work measurement together.' },
  { term: 'Method study', definition: 'Recording and questioning the way in which work is done, in order to find and keep a better one.' },
  { term: 'Motion study', definition: 'The study of the basic movements of the body at work.' },
  { term: 'Job standardisation', definition: 'Fixing the best way of a job, with its tools, conditions and time.' },
  { term: 'Flow process chart', definition: 'A chart of all operations, transports, inspections, delays and storages of one thing or person.' },
  { term: 'Time study', definition: 'Measuring the elements of a job with a watch, and rating the pace of the worker.' },
  { term: 'Rating', definition: 'The pace of the worker as a percentage of a normal pace, judged by a trained observer.' },
  { term: 'Normal time', definition: 'The time of a job at a normal pace: observed time × rating.' },
  { term: 'Allowance', definition: 'Time added for rest, personal needs and small delays.' },
  { term: 'Standard time', definition: 'Normal time plus allowances.' },
  { term: 'Pilot study', definition: 'A few first readings that show how widely the times spread.' },
  { term: 'Work sampling', definition: 'Looks at random moments, whose shares are taken for shares of time.' },
  { term: 'Predetermined motion times', definition: 'Tables of normal times for basic movements such as reach, grasp and place.' },
  { term: 'Ergonomics', definition: 'Fitting the workplace and its tools to the person.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M4',
    unitTitle: 'Production planning and control',
    title: 'Method study, time study and work measurement',
    summary:
      'How a better method is found, charted and kept, and how its time is set: observed time, rating, normal time, allowances and standard time, the number of observations, work sampling, and which technique suits which work.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
