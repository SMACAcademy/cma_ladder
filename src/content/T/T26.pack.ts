/**
 * T26 PERT: the topic pack. Three estimates of a time, the expected time and its spread, the length of the critical
 * path with its variance, the chance of meeting a date, the date for a wanted chance, and PERT beside CPM.
 */
import { toDecimals } from '@/engine/math/round';
import { arrowsOf } from '@/generators/T/T24.networks';
import { toJobs } from '@/engine/operations/network';
import { expectedTime, pathSpread, tableArea, variance, type Estimate } from '@/engine/operations/pert';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { bellPicture } from './T24.drawing';

const T = 'T26';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three estimates of a time', oneLiner: 'Best case, usual case and worst case, when nobody knows the time for sure.', links: ['c2', 'c3', 'c7'] },
  { id: 'c2', title: 'Expected time', oneLiner: '(Optimistic + 4 × most likely + pessimistic) ÷ 6.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Spread: deviation and variance', oneLiner: '(Pessimistic − optimistic) ÷ 6, and its square.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Length and spread of the project', oneLiner: 'Along the critical path, add expected times and add variances.', links: ['c2', 'c3', 'c5'] },
  { id: 'c5', title: 'The chance of meeting a date', oneLiner: 'z tells how many deviations a date is away. The normal curve gives the chance.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The date for a wanted chance', oneLiner: 'Expected length + z × standard deviation.', links: ['c5'] },
  { id: 'c7', title: 'PERT and CPM, and their limits', oneLiner: 'Uncertain times here, known times and costs there; both only as good as the estimates.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example: a radio station

export const ESTIMATES: Record<string, Estimate> = {
  A: { optimistic: 4, likely: 7, pessimistic: 16 },
  B: { optimistic: 3, likely: 6, pessimistic: 9 },
  C: { optimistic: 6, likely: 9, pessimistic: 18 },
  D: { optimistic: 2, likely: 8, pessimistic: 20 },
  E: { optimistic: 4, likely: 7, pessimistic: 10 },
};
const WORK: Record<string, string> = { A: 'Get the licence', B: 'Find the staff', C: 'Build the studio', D: 'Train the staff', E: 'Test the programme' };
const of = (id: string) => ESTIMATES[id] as Estimate;
const IDS = ['A', 'B', 'C', 'D', 'E'];
export const JOBS = toJobs(arrowsOf([[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]], (i) => expectedTime(of(IDS[i] as string))));
export const CRITICAL = pathSpread(['A', 'C', 'E'].map(of));
export const OTHER = pathSpread(['B', 'D', 'E'].map(of));
export const AREA = tableArea(1);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the project of the radio station, training the staff (D) has the estimates 2, 8 and 20 days, and testing (E) has 4, 7 and 10. How do the standard deviations of their times compare?',
    hints: ['Take a sixth of the distance between the extremes, for each of them.'],
    working: 'D: (20 − 2) ÷ 6 = 3. E: (10 − 4) ÷ 6 = 1.',
    explanation: 'That of D is three times that of E: 3 days against 1 day. The most likely times do not matter here.',
    choices: [
      ['That of D is nine times that of E', 'Compared the variances.', 'The variances are 9 and 1. The standard deviations are their roots.', 'key'],
      ['That of D is twice that of E', 'Compared the pessimistic times.', 'What counts is the distance between the extremes: 18 and 6.'],
      'That of D is three times that of E',
      ['Both are the same', 'Took a formula for a fixed figure.', 'Only the 6 in the formula is the same for all activities.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The radio station has an expected length of 25 days and a standard deviation of 3 days. What is the chance that it is on the air within 22 days?',
    conventions: ['The area of the normal curve between its middle and z = 1 is 0.3413.'],
    hints: ['Does day 22 lie before or after the middle of the curve?'],
    working: 'z = (22 − 25) ÷ 3 = −1. Chance: 0.5 − 0.3413 = 0.1587.',
    explanation: 'About 15.87%. The date lies one standard deviation before the expected end.',
    choices: [
      ['84.13%', 'Added the area to the half.', 'That is the chance for day 28, one deviation after the expected end.', 'key'],
      '15.87%',
      ['34.13%', 'Gave the area of the table.', 'It covers the stretch from day 22 to day 25.'],
      ['50.00%', 'Took every date as the middle of the curve.', 'One half belongs to day 25 only.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const teLine = (id: string) => {
  const e = of(id);
  return `(${e.optimistic} + 4 × ${e.likely} + ${e.pessimistic}) ÷ 6 = ${expectedTime(e)}`;
};

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When nobody knows how long it takes**',
      'How long is your way to college? “Mostly 30 minutes. On a good day 20, and with a flood 70.” That is an honest answer, and it is just what PERT asks for. The name stands for **Programme Evaluation and Review Technique**. It is a network for work that is new and uncertain.',
      '',
      'For each activity, someone who knows the work gives three estimates.',
      '- **Optimistic time (o):** all goes well.',
      '- **Most likely time (m):** the time that would come up most often.',
      '- **Pessimistic time (p):** a lot goes wrong. Disasters such as an earthquake are left out.',
      '',
      'Then two figures are worked out for each activity.',
      '- **Expected time = (o + 4m + p) ÷ 6.** This is the average, with the weights 1, 4 and 1.',
      '- **Standard deviation = (p − o) ÷ 6.** It tells how far the time may stray. Its square is the **variance**.',
      '',
      'Behind the formulas stands a curve of possible times, the **beta curve**. It may lean to one side: a job can be much later than usual, but not much sooner.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a radio station',
    md: [
      'A college wants to go on the air. No one there has done that before, so each time has three estimates.',
      '',
      `For A: ${teLine('A')} days. The licence mostly takes 7 days, but it can take 16. That pulls the average up. Standard deviation: (16 − 4) ÷ 6 = 2. Variance: 2² = 4.`,
    ].join('\n'),
    table: {
      caption: 'Estimates, expected times and variances (days)',
      head: ['Activity', 'Comes right after', 'o', 'm', 'p', 'Expected time', 'Variance'],
      rows: JOBS.map((j) => {
        const e = of(j.id);
        return [`${j.id} ${WORK[j.id]}`, j.after.length === 0 ? 'None' : j.after.join(', '), String(e.optimistic), String(e.likely), String(e.pessimistic), String(j.time), String(variance(e))];
      }),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'What is the chance to be on the air by day 28?',
    steps: [
      { title: 'Critical path', md: `Use the expected times. A – C – E: 8 + 10 + 7 = **${CRITICAL.mean}** days. B – D – E: 6 + 9 + 7 = ${OTHER.mean}. The first is critical.` },
      { title: 'Spread of this path', md: `**Add the variances, never the standard deviations:** 4 + 4 + 1 = ${CRITICAL.variance}. The standard deviation of the path is √${CRITICAL.variance} = ${CRITICAL.sd} days. (Adding 2 + 2 + 1 = 5 would be wrong. A slow activity is often made up for by a fast one.)` },
      { title: 'Distance of the date', md: 'z = (date − expected length) ÷ standard deviation = (28 − 25) ÷ 3 = **1**. Day 28 lies one standard deviation after the expected end.' },
      { title: 'Chance from the table', md: `For z = 1, the table of the normal curve gives an area of ${AREA} between the middle and z. The half before the middle comes on top: 0.5 + ${AREA} = **${toDecimals(0.5 + AREA, 4)}**. So the chance is about 84%.` },
      { title: 'The other way round', md: 'Which date can the college promise with a chance of 95%? For that, we use z = 1.65. (Some tables give 1.64 or 1.645. In the exam, use the figure of the question.) Date = 25 + 1.65 × 3 = 29.95, so **day 30**.' },
    ],
  },
  {
    type: 'diagram',
    svg: bellPicture(1, [{ at: -2, label: '19' }, { at: -1, label: '22' }, { at: 0, label: '25' }, { at: 1, label: '28' }, { at: 2, label: '31' }], 'Days from the start'),
    alt: 'A bell-shaped normal curve over the days from the start of the project. Its middle, marked by a dashed line, is the expected end on day 25. The marks to the left are days 22 and 19, and to the right days 28 and 31, each one standard deviation of 3 days further. The area under the curve to the left of day 28 is shaded. It is about 84% of the whole area, the chance of being finished by day 28.',
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the average not make a safe promise?**',
      'Day 25 is the middle of the curve. In about half of all cases the project takes longer. Whoever promises the expected end breaks the promise every second time.',
      'A reserve of one standard deviation lifts the chance to 84%, one of two deviations to about 98%. The table of the normal curve tells how much reserve is needed for the chance you want.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Two paths of the same length**',
      'If two paths have the same expected length, look at their variances. For a date after the expected end, the path with the **larger variance** gives the lower chance. Use that one to be careful.',
      '',
      '**What PERT takes for granted**',
      '- Three estimates are only as good as the people who give them.',
      '- The times of the activities do not depend on each other. If one monsoon delays them all, the real spread is larger.',
      '- Only the critical path is looked at. But B – D – E has a variance of 11 and can be late as well. Where long paths meet, PERT is too hopeful.',
      '- The normal curve fits a long path better than one of two or three activities.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'PERT and CPM side by side',
      head: ['Point', 'PERT', 'CPM'],
      rows: [
        ['Full name', 'Programme Evaluation and Review Technique', 'Critical Path Method'],
        ['Times', 'Three estimates for each activity', 'One time for each activity'],
        ['Suits', 'New work: research, a first launch', 'Work done before: building, repairs'],
        ['Built round', 'Events: when is a point reached?', 'Activities: when is the work done?'],
        ['Main question', 'How likely is it that we keep a date?', 'What does it cost to finish sooner?'],
        ['In common', 'Network, two passes, critical path', 'Network, two passes, critical path'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Three estimates in PERT', 'Optimistic: all goes well. Most likely: comes up most often. Pessimistic: a lot goes wrong, but no disaster.', '4, 7 and 16 days for a licence.', 'Taking the most likely time for the average.'),
  card('c1', 'Beta curve', 'The curve that PERT uses for the possible times of one activity. It may lean to one side.', 'Mostly 7 days, but up to 16.', 'Mixing it up with the normal curve of the whole path.'),
  card('c2', 'Expected time of an activity', '(o + 4m + p) ÷ 6.', '(4 + 28 + 16) ÷ 6 = 8.', 'Dividing by 3 or by 4.'),
  card('c2', 'Pessimistic time up by 6 days: what happens to the expected time?', 'It goes up by 1 day, as this estimate has one part in six of the weight.', 'Most likely time up by 6: expected time up by 4.', 'Adding the whole 6 days.'),
  card('c3', 'Standard deviation of an activity', '(p − o) ÷ 6.', '(16 − 4) ÷ 6 = 2.', 'Bringing in the most likely time.'),
  card('c3', 'Variance of an activity', '((p − o) ÷ 6)², the square of the standard deviation.', '2² = 4.', 'Squaring before dividing by 6 only.'),
  card('c3', 'Which activity is the least certain?', 'The one with the widest distance between pessimistic and optimistic time.', '2 to 20 days is less certain than 21 to 25.', 'Taking the longest one.'),
  card('c4', 'Expected length of the project', 'The sum of the expected times along the critical path.', '8 + 10 + 7 = 25.', 'Finding the path with the most likely times.'),
  card('c4', 'Standard deviation of the critical path', 'Add the variances of its activities, then take the root.', '√(4 + 4 + 1) = 3.', 'Adding the standard deviations.'),
  card('c4', 'Two critical paths: which variance?', 'The larger one, to be careful with a date after the expected end.', '9 and 16: take 16.', 'Adding the variances of both paths.'),
  card('c5', 'z of a date', '(Date − expected length) ÷ standard deviation.', '(28 − 25) ÷ 3 = 1.', 'Dividing by the variance.'),
  card('c5', 'Chance for a date after the expected end', '0.5 + area from the middle to z.', 'z = 1: 0.5 + 0.3413 = 84.13%.', 'Giving the area alone.'),
  card('c5', 'Chance for a date before the expected end', '0.5 − area from the middle to z.', 'z = −1: 15.87%.', 'Adding the area.'),
  card('c5', 'Chance of keeping the expected end itself', 'About 50%, as it is the middle of the curve.', 'Day 25 in the example.', 'Taking it for a safe date.'),
  card('c6', 'Date for a wanted chance', 'Expected length + z × standard deviation.', '95%: 25 + 1.65 × 3 = 29.95.', 'Multiplying z by the variance.'),
  card('c7', 'PERT or CPM?', 'PERT: uncertain times, chances. CPM: known times, cost of finishing sooner.', 'A new vaccine: PERT. The 40th house: CPM.', 'Thinking that only one of them has a critical path.'),
  card('c7', 'Where is PERT too hopeful?', 'Where several long paths meet, and where one cause delays many activities.', 'Three paths with 80% each: all in time with about 51%.', 'Trusting the chance of the critical path alone.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An engineer is asked for the pessimistic time of a repair. Which answer gives it?',
    hints: ['Think of ordinary bad luck, not of the end of the world.'],
    working: 'The pessimistic time is the time if the usual things go wrong.',
    explanation: 'Late spare parts and a second fault are ordinary bad luck. A flood of the century is not part of an estimate.',
    choices: [
      ['“If a flood sweeps the workshop away, 200 days”', 'Included a disaster.', 'Such events are left out. They would make the figure useless.', 'key'],
      '“If the spare parts are late and we find a second fault, 15 days”',
      ['“Over the last years it took 9 days most of the time”', 'Gave the most likely time.', 'That is the usual case.'],
      ['“I would tell the boss 12 days, to be on the safe side”', 'Gave a promise with a reserve.', 'The estimate should say how bad it can get, not what is safe to say.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'An activity has the estimates 6, 9 and 12 days. Which statement about its expected time is true?',
    hints: ['How far are the two extremes from the most likely time?'],
    working: '(6 + 36 + 12) ÷ 6 = 9.',
    explanation: 'The extremes lie at the same distance on both sides, so they balance each other. The expected time is the most likely one, 9 days.',
    choices: [
      ['It is above 9 days, as PERT adds a reserve', 'Took the formula for a reserve.', 'The formula gives an average. It is above m only if p is further away than o.', 'key'],
      ['It is below 9 days, as the good case is counted too', 'Looked at one extreme only.', 'The bad case counts just as much.'],
      ['It cannot be found without a standard deviation', 'Mixed up average and spread.', 'The three estimates are enough.'],
      'It is 9 days, as the extremes balance each other',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The four activities of a critical path have standard deviations of 1, 2, 2 and 4 days. The manager can take the uncertainty out of one of them completely. Which choice cuts the standard deviation of the path the most, and to what?',
    hints: ['Work with the squares of the four figures.'],
    working: 'Variances 1 + 4 + 4 + 16 = 25, deviation 5. Without the last one: 1 + 4 + 4 = 9, deviation 3.',
    explanation: 'The last one: the standard deviation falls from 5 to 3 days. As the variances are squares, the largest deviation counts by far the most.',
    choices: [
      ['The last one, to 1 day', 'Took the 4 days off the 5.', 'Deviations cannot be subtracted. Work with the variances: 25 − 16 = 9.', 'key'],
      ['The first one, to 4 days', 'Chose the most certain activity.', 'Its variance is only 1. The deviation would fall from 5 to about 4.9.'],
      'The last one, to 3 days',
      ['Any of the four, to 3.75 days', 'Took them as equally important.', 'Their variances are 1, 4, 4 and 16.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm has an expected end on day 80, with a standard deviation of 5 days. It promises day 85 to its client. The client answers: “I need a chance of about 98%.” Which date fits, if z is about 2 for that chance?',
    hints: ['How many days are two standard deviations?'],
    working: '80 + 2 × 5 = 90.',
    explanation: 'Day 90. Day 85 is only one standard deviation away and gives a chance of about 84%.',
    choices: [
      ['Day 87', 'Added z to the date that was promised.', 'z counts standard deviations from the expected end.', 'key'],
      'Day 90',
      ['Day 95', 'Counted from day 85.', 'The two deviations start at the expected end, day 80.'],
      ['Day 105', 'Used the variance.', '80 + 25 would be five standard deviations.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A project has a chance of 70% to be finished by day 60. The client is offered a discount of ₹ 1,00,000 if it is late. Instead, the firm could pay ₹ 22,000 for extra staff, and the chance would rise to 90%. Judged by average cost, what is better?',
    hints: ['What discount is to be expected on average, with and without the extra staff?'],
    working: 'Without: 0.3 × ₹ 1,00,000 = ₹ 30,000. With: ₹ 22,000 + 0.1 × ₹ 1,00,000 = ₹ 32,000.',
    explanation: 'No extra staff: ₹ 30,000 against ₹ 32,000 on average. The extra staff saves ₹ 20,000 of expected discount and costs ₹ 22,000.',
    choices: [
      ['Extra staff, since ₹ 22,000 is less than ₹ 30,000', 'Forgot the risk that remains.', 'With the extra staff there is still a chance of 10% to be late.', 'key'],
      ['Extra staff, since ₹ 22,000 is less than ₹ 1,00,000', 'Took the delay as certain.', 'The discount falls due in 30% of cases only.'],
      ['No difference, as both cost the same on average', 'Did not work it out.', 'The averages are ₹ 30,000 and ₹ 32,000.'],
      'No extra staff, since it saves less than it costs',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: three guesses, one average, one chance'),
  cardsLevel(T, 2, 'Cards: formulas and what they mean'),
  questionLevel(T, 3, 'recognition', 'Estimates and terms', 10, 0.8, {
    templateIds: ['T26.which-time-is-it', 'T26.terms-and-meanings', 'T26.true-three-estimates', 'T26.true-pert-and-cpm'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'One activity', 10, 0.7, {
    templateIds: ['T26.expected-time-of-an-activity', 'T26.standard-deviation-of-an-activity', 'T26.activity-with-the-least-certain-time'],
  }),
  questionLevel(T, 5, 'guided', 'From activity to project', 8, 0.7, {
    templateIds: ['T26.estimate-that-is-missing', 'T26.when-one-estimate-changes', 'T26.expected-length-of-a-project', 'T26.standard-deviation-of-the-critical-path'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Dates and chances', 10, 0.7, {
    templateIds: ['T26.distance-of-a-date-in-deviations', 'T26.chance-of-meeting-a-date', 'T26.date-for-a-wanted-chance', 'T26.tf-chances'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Whole projects and hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'PERT', definition: 'Programme Evaluation and Review Technique: a network method with three estimates for each time.' },
  { term: 'CPM', definition: 'Critical Path Method: a network method with one time for each activity, often used with costs.' },
  { term: 'Optimistic time', definition: 'The time that an activity takes if all goes well.' },
  { term: 'Most likely time', definition: 'The time that would come up most often if the activity were repeated.' },
  { term: 'Pessimistic time', definition: 'The time that an activity takes if a lot goes wrong, short of a disaster.' },
  { term: 'Expected time', definition: 'The average of the three estimates with the weights 1, 4 and 1.' },
  { term: 'Standard deviation of a time', definition: 'A measure of how far a time may stray from its average; in PERT a sixth of the distance between the extremes.' },
  { term: 'Variance of a path', definition: 'The sum of the variances of its activities, if their times do not depend on each other.' },
  { term: 'z', definition: 'The distance of a date from the expected end, counted in standard deviations.' },
  { term: 'Normal curve', definition: 'The bell-shaped curve used for the length of the critical path.' },
  { term: 'Beta curve', definition: 'The curve used for the possible times of one activity; it may lean to one side.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M6',
    unitTitle: 'Project management',
    title: 'PERT: three estimates and chances',
    summary:
      'Planning with times that nobody knows for sure: three estimates for each activity, the expected time and its spread, the length and the variance of the critical path, the chance of keeping a date, the date for a wanted chance, and how PERT differs from CPM.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
