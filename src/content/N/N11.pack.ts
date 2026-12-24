/**
 * N11 PERT and the chance of finishing in time: the topic pack. Two paths of nearly the same length and very different
 * spread, the chance that both are in time, a promise that can be kept, a penalty weighed, and the plan at a review.
 */
import { toDecimals } from '@/engine/math/round';
import { expectedTime, variance, type Estimate } from '@/engine/operations/pert';
import { chanceAll, chanceBy, dateFor, pathRisks } from '@/engine/operations/pertRisk';
import type { Job } from '@/engine/operations/network';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { twoBells } from './N11.drawing';

const T = 'N11';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three estimates behind one time', oneLiner: 'Average and spread, and the way back to an estimate that is lost.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The spread of a path', oneLiner: 'Expected times choose the path. Its variances add up.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The chance of a date', oneLiner: 'How many standard deviations lie between the average and the date?', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'A second path nearly as long', oneLiner: 'Both must be in time, so the chances are multiplied.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Promises and bids', oneLiner: 'From a wanted chance to a date, and from a date to a price.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'A penalty against its chance', oneLiner: 'Help is worth what it takes off the expected penalty.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'What PERT takes for granted', oneLiner: 'Honest estimates, times that do not hang together, one path.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example: a drone for medicine

const row = (id: string, o: number, m: number, p: number, after: string[]): Job & Estimate => {
  const e = { optimistic: o, likely: m, pessimistic: p };
  return { id, after, time: expectedTime(e), ...e };
};
export const DRONE = [row('A', 3, 6, 9, []), row('B', 6, 9, 18, ['A']), row('C', 8, 14, 20, ['B']), row('D', 4, 7, 16, []), row('E', 3, 6, 27, ['D']), row('F', 3, 9, 27, ['E'])];
const WORK: Record<string, string> = { A: 'Design the drone', B: 'Build two of them', C: 'Test them in rain and wind', D: 'Train the pilots', E: 'Get the flight permit', F: 'Fly the first routes' };
export const DATE = 34;
export const PENALTY = 2000000;
export const OFFER = 200000;
export const [FIRST, SECOND] = pathRisks(DRONE) as [ReturnType<typeof pathRisks>[number], ReturnType<typeof pathRisks>[number]];
export const [ONE, TWO] = [chanceBy(DATE, FIRST.mean, FIRST.sd), chanceBy(DATE, SECOND.mean, SECOND.sd)];
export const BOTH = Math.round(chanceAll([FIRST, SECOND], DATE) * 1e4) / 1e4;
export const SAFE = 38;
export const SAFE_BOTH = chanceAll([FIRST, SECOND], SAFE);
/** The permit is certain after 9 weeks: only D and F still stray. */
export const CALM = chanceBy(DATE, SECOND.mean, Math.sqrt(SECOND.variance - variance(DRONE[4] as Estimate)));
export const CALM_BOTH = Math.round(ONE * CALM * 1e4) / 1e4;
/** At the end of week 19, only C is left of the first path and F of the second. */
export const REVIEW = [chanceBy(DATE, 19 + 14, 2), chanceBy(DATE, 19 + 11, 4)] as const;

const four = (x: number) => toDecimals(x, 4);
const inr = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the drone project, path A – B – C has a chance of 0.9082 to be finished within 34 weeks, and path D – E – F one of 0.8413. The two share no activity. What is the chance that the drone is ready in time?',
    conventions: ['The drone is ready when both paths are finished.'],
    hints: ['Can one path be late while the other is in time?'],
    working: '0.9082 × 0.8413 = 0.7641, or about 76%.',
    explanation: 'About 76%. Both paths have to be in time, so the chances are multiplied, and the result lies below each of them.',
    choices: [
      ['About 91%', 'Looked at the critical path only.', 'That is the usual figure of PERT. It leaves out that D – E – F can be late.', 'key'],
      'About 76%',
      ['About 87%', 'Took the average.', 'For “both”, the chances are multiplied.'],
      ['About 84%', 'Took the lower of the two chances.', 'A – B – C can also be late when D – E – F is in time.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'For ₹ 1,00,000, a lawyer would make sure that the permit of the drone comes after 9 weeks, neither sooner nor later. The chance of being in time goes from 76.41% to 82.64%. Being late costs a fixed ₹ 20,00,000. Is the offer worth its price?',
    conventions: ['The firm goes by the expected penalty.'],
    hints: ['By how many percentage points does the chance of the penalty fall?'],
    working: 'The chance falls by 82.64 − 76.41 = 6.23 percentage points. 6.23% of ₹ 20,00,000 = ₹ 1,24,600.',
    explanation: 'Yes. On average it saves ₹ 1,24,600 of penalty for ₹ 1,00,000. The expected time of the permit was 9 weeks before, so all of the gain comes from certainty.',
    choices: [
      ['No, for the expected time of the permit stays the same', 'Looked at the average only.', 'Less spread lowers the chance of the penalty, and that is worth money.', 'key'],
      ['No, for the project can still be late', 'Asked for certainty.', 'The offer need not take away the whole risk. It must take away more than it costs.'],
      'Yes, for it saves ₹ 1,24,600 on average',
      ['Yes, for it saves ₹ 20,00,000', 'Took the penalty for certain.', 'Only its chance falls, by 6.23 percentage points.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One date, many chances**',
      '“PERT: three estimates and chances” at Intermediate level gave you the tools. In short:',
      '- **Expected time** = (o + 4m + p) ÷ 6. **Standard deviation** = (p − o) ÷ 6. Its square is the **variance**.',
      '- The path with the highest expected length is critical. Along it, the variances are added. The root comes last.',
      '- **z** = (date − expected length) ÷ standard deviation. The table of the normal curve turns z into a chance.',
      '',
      'This rule looks at **one path only**. If two critical paths have the same length, the usual choice is the one with the larger variance.',
      '',
      'The Final asks for more. What if a second path is nearly as long? Which date can be promised, and at what price? And is it worth paying for certainty?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a drone that carries medicine',
    md: [
      'A firm wants to fly medicine to hill villages. The state wants the service within **34 weeks**. The technical work (A, B, C) and the work with pilots and permits (D, E, F) go on side by side. They share no activity.',
      '',
      'For E: (3 + 4 × 6 + 27) ÷ 6 = 9 weeks, and (27 − 3) ÷ 6 = 4. A permit mostly takes 6 weeks, but it can take half a year. That pulls the average up and widens the spread.',
      '',
      `- **A – B – C:** ${FIRST.mean} weeks on average, variance 1 + 4 + 4 = ${FIRST.variance}, standard deviation ${FIRST.sd}. This is the critical path.`,
      `- **D – E – F:** ${SECOND.mean} weeks on average, variance 4 + 16 + 16 = ${SECOND.variance}, standard deviation ${SECOND.sd}.`,
    ].join('\n'),
    table: {
      caption: 'Estimates of the drone project (weeks)',
      head: ['Activity', 'o', 'm', 'p', 'Expected', 'Variance'],
      rows: DRONE.map((j) => [`${j.id} ${WORK[j.id]}`, String(j.optimistic), String(j.likely), String(j.pessimistic), String(j.time), String(variance(j))]),
    },
  },
  {
    type: 'diagram',
    svg: twoBells([{ name: 'A – B – C', mean: FIRST.mean, sd: FIRST.sd, label: 30 }, { name: 'D – E – F', mean: SECOND.mean, sd: SECOND.sd, label: 18 }], 10, 46, 6, DATE, 'Weeks from the start'),
    alt: `Two bell curves over the weeks from the start, from week 10 to week 46. The curve of path A, B, C is high and narrow, with its middle at week ${FIRST.mean}. The curve of path D, E, F is low and wide, with its middle at week ${SECOND.mean}. A dashed line marks the date, week ${DATE}. More of the wide curve lies beyond this line than of the narrow one, although its middle is earlier.`,
  },
  {
    type: 'steps',
    title: 'From the two curves to a decision',
    steps: [
      { title: 'Each path by itself', md: `A – B – C: z = (34 − 30) ÷ 3 = 1.33, area 0.4082, chance **${four(ONE)}**. D – E – F: z = (34 − 28) ÷ 6 = 1, area 0.3413, chance **${four(TWO)}**. The shorter path is the greater danger.` },
      { title: 'Both in time', md: `${four(ONE)} × ${four(TWO)} = **${four(BOTH)}**. The usual rule says 91%, but the real chance is about 76%. This error, from looking at one path where several meet, is called **merge bias**. Multiply only if the paths share no activity.` },
      { title: 'A date that can be promised', md: `For a promise “not later than”, 95% belongs to z = 1.645. By the usual rule, the date is 30 + 1.645 × 3 = ${toDecimals(dateFor(1.645, FIRST.mean, FIRST.sd), 1)}, so week 35. With both paths, even week ${SAFE} is not quite enough: 0.9962 × 0.9525 = ${four(SAFE_BOTH)}. Only week ${SAFE + 1} is safe with 95%. (For a stretch on both sides of the average, 95% belongs to 1.96.)` },
      { title: 'What the risk costs', md: `Say the firm pays a fixed ${inr(PENALTY)} if it is late. The expected penalty is (1 − ${four(BOTH)}) × ${inr(PENALTY)} = **${inr(Math.round((1 - BOTH) * PENALTY))}**.` },
      { title: 'What certainty is worth', md: `An agent would make sure that the permit takes just 9 weeks. The spread of D – E – F falls to √(4 + 16) = 4.47, its z rises to 1.34, and its chance to ${four(CALM)}. Both paths: ${four(ONE)} × ${four(CALM)} = ${four(CALM_BOTH)}. The expected penalty falls to ${inr(Math.round((1 - CALM_BOTH) * PENALTY))}, by **${inr(Math.round((CALM_BOTH - BOTH) * PENALTY))}**. The agent asks ${inr(OFFER)}. That is too much.` },
      { title: 'A review after week 19', md: `A, B, D and E are finished. Only C (14 weeks, standard deviation 2) and F (11 and 4) are left. What is finished has no spread any more. C: z = (34 − 33) ÷ 2 = 0.5, chance ${four(REVIEW[0])}. F: z = (34 − 30) ÷ 4 = 1, chance ${four(REVIEW[1])}. Both: about **${Math.round(REVIEW[0] * REVIEW[1] * 100)}%**. The state should hear of this now, and not in week 34.` },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why can a shorter path be the greater danger?**',
      'Think of two friends who must both arrive before the bus leaves. One walks and always needs 30 minutes, give or take 3. The other comes by train, 28 minutes on average, but with long delays now and then. You worry about the second one.',
      'Danger is not the distance to the date in weeks. It is this distance measured in the path’s own standard deviations. The lowest z shows where to look.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What PERT takes for granted**',
      '- **The estimates are honest.** Three equal guesses give a spread of zero and hide the risk.',
      '- **The time of an activity follows a beta curve.** It may lean to one side. Then the expected time is not the point with equal chances on both sides. That point is the **median**.',
      '- **The length of a path follows a normal curve.** A sum of many times comes near to it (the central limit theorem). With three activities, this is only roughly so.',
      '- **The times do not depend on each other.** One monsoon or one strike breaks this rule, and the true spread is larger.',
      '- **One path is enough.** Where paths meet, the true chance is lower. If they share activities, **simulation** helps: it draws a time for each activity and finds the longest path, thousands of times.',
      '',
      '**PERT or CPM?** PERT fits new work with uncertain times and asks for chances. CPM fits work done before, with one time for each activity, and asks for costs.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Expected time and standard deviation', 'Expected time = (o + 4m + p) ÷ 6. Standard deviation = (p − o) ÷ 6. The variance is its square.', '3, 6 and 27 weeks: 9 weeks, 4 weeks, variance 16.', 'Dividing p − o by 3 or by 2.'),
  card('c1', 'A lost estimate worked back', 'o + p = 6 × expected time − 4m, and p − o = 6 × standard deviation. Half the sum, plus or minus half the difference, gives the extremes.', 'm 6, average 9, deviation 4: sum 30, difference 24, so 3 and 27.', 'Going three standard deviations from the expected time when the curve leans.'),
  card('c1', 'When does a new estimate change the spread?', 'When the distance between the two extremes changes. The most likely time has no part in it.', 'All three estimates 3 weeks later: average +3, spread as before.', 'Thinking that a longer time is always a less certain one.'),
  card('c2', 'Which path is critical in PERT?', 'The one with the highest sum of expected times. By the most likely times, another path may look longer.', 'Expected 28 against 27, but most likely 25 against 26.', 'Adding the most likely times.'),
  card('c2', 'Spread of a path', 'Add the variances of its activities. The root of the sum is the standard deviation.', '9 equal steps with 2 weeks each: √(9 × 4) = 6 weeks, and not 18.', 'Adding the standard deviations.'),
  card('c2', 'Two critical paths of the same length', 'The usual careful choice is the larger variance: for a date after the expected end, it gives the lower chance.', 'Variances 9 and 25: use 25.', 'Adding the two variances.'),
  card('c3', 'Chance to be late', 'For a date after the expected end: 0.5 − area. For a date before it: 0.5 + area.', 'z = 1: late in 15.87% of all cases.', 'Giving the chance to be in time.'),
  card('c3', 'Chance at a review', 'New expected end = today + expected time of the open work. Only the variances of open work count.', 'Week 19, C left with 14 and 2: end 33, date 34, z = 0.5.', 'Keeping the variance of finished work.'),
  card('c3', 'The spread behind a sentence', 'An average and one date with its chance give the standard deviation: (date − average) ÷ z.', '“76 on average, 81 with 69.15%”: 5 ÷ 0.5 = 10 weeks.', 'Letting the reserve grow in step with the chance.'),
  card('c4', 'Two paths without a common activity', 'Chance that both are in time = product of the two chances.', '0.9082 × 0.8413 = 0.7641.', 'Taking the average, or the critical path alone.'),
  card('c4', 'Merge bias', 'The error of looking at one path where several meet. The usual figure of PERT is then too hopeful.', '91% by the critical path, 76% with both.', 'Thinking that a shorter path cannot delay the project.'),
  card('c4', 'Which path is the greater danger?', 'The one with the lowest z: the fewest of its own standard deviations until the date.', '30 ± 3 and 28 ± 6 weeks, date 34: z 1.33 and 1.', 'Going by length or by spread alone.'),
  card('c5', 'One side or two?', '“Not later than” with 95%: z = 1.645. “Between two dates” with 95%: z = 1.96. For 99%, 2.33 and 2.58.', '40 weeks, deviation 2: week 43.29, or weeks 36.08 to 43.92.', 'Using 1.96 for a promise that only a late end can break.'),
  card('c5', 'Lowest bid for a wanted chance', 'Fixed cost + cost per week × (expected length + z × standard deviation), with z for one side.', '10 lakh + 1 lakh × (40 + 1.645 × 2) = ₹ 53,29,000.', 'Bidding the expected cost. It is covered in half of all cases only.'),
  card('c5', 'Chance behind a given price', 'Weeks that are paid for = (price − fixed cost) ÷ cost per week. Then find the chance of ending by then.', 'Price 46 lakh, fixed 10, 1 a week: 36 weeks.', 'Leaving the fixed cost in.'),
  card('c6', 'Most to pay for help', 'Penalty × fall in the chance of being late.', 'From 23.59% to 17.36% of ₹ 20,00,000: ₹ 1,24,600.', 'Paying up to the full expected penalty, though some risk is left.'),
  card('c6', 'Expected gain of a risky project', 'Chance × high amount + (1 − chance) × low amount − cost.', '0.8 × 30 + 0.2 × 20 − 15 = 13 lakh.', 'Taking the good case for certain.'),
  card('c6', 'Certainty without speed', 'If the average stays and the spread falls, a date after the expected end becomes safer. A date before it becomes less likely.', 'z = 4 ÷ 8 = 0.5 becomes 4 ÷ 4 = 1.', 'Saying that help is worth nothing if the average stays.'),
  card('c7', 'Beta curve and normal curve', 'PERT assumes a beta curve for one activity and a normal curve for the length of a path.', 'A permit: 3, 6, 27 weeks. Its curve leans to the late side.', 'Taking the expected time for the point with equal chances on both sides.'),
  card('c7', 'When adding variances goes wrong', 'When one cause delays many activities together. Then the true spread is larger.', 'Rough sea stops all steps of a ship’s recovery.', 'Expecting a fast step to make up for each slow one.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An engineer gives 8, 8 and 8 weeks as the three estimates for the test of a new engine. No such engine has been tested before. What is the best reply?',
    hints: ['What spread follows from these figures, and is that believable?'],
    working: 'Standard deviation: (8 − 8) ÷ 6 = 0. The time would be certain.',
    explanation: 'Ask again. Such figures say that the time is certain, and nobody can know that for a new engine.',
    choices: [
      ['Thank you, a time without spread makes the plan safe', 'Took hidden risk for safety.', 'The risk is still there. The figures only fail to show it.', 'key'],
      'Ask again, as new work cannot have a certain time',
      ['Use 8 as the most likely time, and 0 and 16 as extremes', 'Made up estimates at the desk.', 'The person who knows the work should say how good and how bad it can get.'],
      ['Take 8 weeks, as the expected time comes to 8 anyway', 'Looked at the average only.', 'The spread is what the three estimates are asked for.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A critical path has two activities with standard deviations of 3 and 4 weeks. For the same money, the firm can bring either the first down to 0 or the second down to 3. Which gives the smaller spread of the path?',
    hints: ['Work with variances.'],
    working: 'First to 0: 0 + 16 = 16, root 4. Second to 3: 9 + 9 = 18, root 4.24.',
    explanation: 'The first down to 0. It takes 9 off the variance, and the other step takes 16 − 9 = 7.',
    choices: [
      ['The second down to 3, as it strays further', 'Went for the largest spread without a sum.', 'What counts is the variance that goes: 7 there, and 9 with the first.', 'key'],
      ['Both give the same', 'Compared the wrong figures.', 'The spreads of the path are 4 and 4.24 weeks.'],
      'The first down to 0, as it takes more off the variance',
      ['Neither, as the expected length stays', 'Mixed up average and spread.', 'The spread falls from 5 weeks in both cases.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm needs 50 weeks on average, with a standard deviation of 4. It tells the client: “With a chance of 95%, we are done between weeks 42.16 and 57.84.” The client only cares about the latest date. What should the firm say?',
    conventions: ['Only the critical path and its variance are used. 95% of a normal curve lies below z = 1.645, and 95% lies within 1.96 on both sides.'],
    hints: ['Which cases between the two chances does the client not mind?'],
    working: '50 + 1.645 × 4 = 56.58.',
    explanation: 'By week 56.58 with a chance of 95%. The first sentence leaves out the early ends, and these are welcome. By week 57.84, the chance is even 97.5%.',
    choices: [
      ['By week 57.84 with a chance of 95%', 'Used the z for both sides.', 'The 2.5% of very early ends belong to “in time” as well. That makes 97.5%.', 'key'],
      'By week 56.58 with a chance of 95%',
      ['By week 54 with a chance of 95%', 'Added one standard deviation.', 'That gives about 84%.'],
      ['By week 50 with a chance of 95%', 'Promised the average.', 'That gives about 50%.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Ten suppliers each deliver a part for a telescope. Each is in time with a chance of 95%, whatever the others do. The telescope can be put together when all ten parts are there. What is the chance that this can begin in time?',
    hints: ['Multiply, one supplier after the other.'],
    working: '0.95 × 0.95 × … (ten times) = 0.5987, about 60%.',
    explanation: 'About 60%. Each supplier is very reliable, and still the day is missed in four of ten cases. The more paths meet, the less the chance of a single one says.',
    choices: [
      ['95%, as each supplier has this chance', 'Took one path for all.', 'All ten have to be in time.', 'key'],
      ['50%, as ten risks of 5% add up', 'Added the risks.', 'Cases in which two or more are late would be counted twice.'],
      ['Nearly 100%, as ten suppliers even out', 'Expected luck to even out.', 'An early part does not replace a late one.'],
      'About 60%',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'If a dye is ready in time, the firm earns ₹ 40,00,000. If it is late, it earns ₹ 10,00,000. The chance to be in time is 70%. For ₹ 5,00,000, a second laboratory would raise it to 90%. What should the firm do?',
    conventions: ['The firm goes by expected amounts.'],
    hints: ['What is the difference between the two cases worth, and how much more often does it come?'],
    working: 'The chance rises by 20 percentage points. 20% × (₹ 40,00,000 − ₹ 10,00,000) = ₹ 6,00,000. Less ₹ 5,00,000: ₹ 1,00,000.',
    explanation: 'Take the second laboratory, for a gain of ₹ 1,00,000 on average. Only the difference between the two cases is at stake.',
    choices: [
      ['Take it, for a gain of ₹ 3,00,000', 'Weighed the whole ₹ 40,00,000.', 'A late dye still earns ₹ 10,00,000. So 20% of ₹ 30,00,000 is won.', 'key'],
      ['Decline, for the firm loses ₹ 3,00,000', 'Weighed the ₹ 10,00,000 only.', 'What is won is the difference between the two cases.'],
      'Take it, for a gain of ₹ 1,00,000',
      ['Decline, as 70% is already more likely than not', 'Looked at the chance alone.', 'A higher chance of a much better case is worth money.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two paths and one date'),
  cardsLevel(T, 2, 'Cards: chances, promises and penalties'),
  questionLevel(T, 3, 'recognition', 'Estimates and assumptions', 10, 0.8, {
    templateIds: ['N11.what-a-new-estimate-changes', 'N11.true-about-its-assumptions', 'N11.spread-of-many-equal-steps', 'N11.match-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Spreads and simple chances', 10, 0.7, {
    templateIds: ['N11.spread-of-many-equal-steps', 'N11.chance-of-a-penalty', 'N11.stretch-that-holds-the-end', 'N11.extreme-estimate-worked-back'],
  }),
  questionLevel(T, 5, 'guided', 'Paths on average', 8, 0.7, {
    templateIds: ['N11.path-that-is-longest-on-average', 'N11.spread-left-for-one-activity', 'N11.date-from-another-date', 'N11.both-paths-in-time'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Bids, promises and gains', 10, 0.7, {
    templateIds: ['N11.bid-that-covers-the-cost', 'N11.expected-gain-of-a-risky-project', 'N11.both-paths-in-time', 'N11.tf-promises-and-penalties'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Dangers and what they cost', 10, 0.7, {
    templateIds: ['N11.chance-seen-at-a-review', 'N11.path-most-likely-to-be-late', 'N11.chance-behind-a-price', 'N11.most-to-pay-for-weeks-won', 'N11.what-the-board-should-hear'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'PERT', definition: 'Programme Evaluation and Review Technique: a network with three estimates for each activity, used to find the chance of a date.' },
  { term: 'Expected time', definition: 'The average (o + 4m + p) ÷ 6 of the optimistic, the most likely and the pessimistic time.' },
  { term: 'Variance', definition: 'The square of the standard deviation. Along a path, variances are added.' },
  { term: 'Standard deviation', definition: 'The root of the variance. For one activity it is (p − o) ÷ 6.' },
  { term: 'Beta curve', definition: 'The curve that PERT assumes for the time of one activity. It may lean to one side.' },
  { term: 'Normal curve', definition: 'The bell curve that PERT assumes for the length of a path.' },
  { term: 'z', definition: 'The distance of a date from the expected end, measured in standard deviations.' },
  { term: 'Merge bias', definition: 'The error of looking at one path where several meet. The chance to be in time then looks too high.' },
  { term: 'Median', definition: 'The point with equal chances on both sides. In a leaning curve it is not the average.' },
  { term: 'Central limit theorem', definition: 'The rule that a sum of many independent times comes near to a normal curve.' },
  { term: 'Expected penalty', definition: 'The penalty times the chance that it is due.' },
  { term: 'Reserve', definition: 'The time between the expected end and the date that is promised.' },
  { term: 'Simulation', definition: 'Drawing a time for each activity many times over, and finding the longest path each time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M11',
    unitTitle: 'Network analysis: PERT and CPM',
    title: 'PERT and the chance of finishing in time',
    summary:
      'PERT for decisions: estimates worked back, the spread of a path, the chance of a date, a second path that is nearly as long, dates and bids that can be kept with a given chance, a penalty weighed against its chance, and what the method takes for granted.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
