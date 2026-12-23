/**
 * Q28 Skewness: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). Conventions: the coefficient is always named (Karl Pearson's with the mode, Karl
 * Pearson's with the median, or Bowley's), and the standard deviation divides by n.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q28';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

interface OwnSpec {
  id: string;
  conceptId: string;
  difficulty: McqQuestion['difficulty'];
  text: string;
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  /** Options in display order a to d. */
  options: [string, string, string, string];
  answer: OptionId;
  /** Mistakes for the three wrong options, by option id; `key` marks the most important one. */
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

/** A question written by hand: id 'hw:Q28:01' for the topic, 'lesson:Q28:01' for a check inside the lesson. */
function own(s: OwnSpec): McqQuestion {
  return {
    id: s.id,
    templateId: s.id.split(':')[0] as string,
    topicId: T,
    conceptId: s.conceptId,
    kind: 'mcq',
    difficulty: s.difficulty,
    marks: 1,
    prompt: { text: s.text },
    conventions: s.conventions,
    hints: s.hints,
    working: s.working.map(([title, text]) => ({ title, text })),
    explanation: s.explanation,
    options: s.options.map((text, i) => ({ id: IDS[i] as OptionId, text })),
    answer: s.answer,
    errors: IDS.filter((id) => id !== s.answer).map((id) => {
      const e = s.errors[id];
      if (!e) throw new Error(`${s.id}: option ${id} has no mistake`);
      return e.key ? { value: id, mistake: e.mistake, why: e.why, key: true } : { value: id, mistake: e.mistake, why: e.why };
    }),
  };
}

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'What skewness tells', oneLiner: 'Skewness is lack of symmetry: positive when the longer tail is on the right, negative when it is on the left.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Averages and quartiles by shape', oneLiner: 'Positive skewness gives mean > median > mode and a median nearer to Q₁; negative skewness reverses both.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Karl Pearson’s coefficient with the mode', oneLiner: 'Coefficient = (mean − mode) ÷ standard deviation.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'Karl Pearson’s coefficient with the median', oneLiner: 'When the mode is ill defined, coefficient = 3 × (mean − median) ÷ standard deviation, which lies between −3 and +3.', links: ['c3'] },
  { id: 'c5', title: 'Bowley’s coefficient', oneLiner: 'Coefficient = (Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁), which lies between −1 and +1.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Working back from a coefficient', oneLiner: 'Put the known figures into the named formula and solve for the average, quartile or standard deviation that is missing.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- lesson

const DP2 = 'Give the coefficient correct to two decimal places.';

const lessonChecks: McqQuestion[] = [
  own({
    id: 'lesson:Q28:01',
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The mean income of a village is above its median income, and the median is above the mode. Which statement fits?',
    conventions: ['The frequency curve has one peak.'],
    hints: ['Which way has the mean been pulled?'],
    working: [['Order', 'Mean > median > mode: a few high incomes pull the mean up.']],
    explanation: 'The mean is pulled up by a few high incomes, so the longer tail is on the right: positive skewness.',
    options: ['A few very low incomes stretch the left tail', 'Incomes are spread evenly around the mean', 'Skewness cannot be judged without the range', 'A few very high incomes stretch the right tail'],
    answer: 'd',
    errors: {
      a: { mistake: 'Placed the long tail on the wrong side.', why: 'Very low incomes would pull the mean below the median.', key: true },
      b: { mistake: 'Took the distribution to be symmetrical.', why: 'In a symmetrical distribution the three averages coincide.' },
      c: { mistake: 'Looked for the range.', why: 'The order of the three averages already shows the direction.' },
    },
  }),
  own({
    id: 'lesson:Q28:02',
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'For a set of waiting times, Q₁ = 10 minutes, the median is 14 minutes and Q₃ = 26 minutes. Find Bowley’s coefficient of skewness.',
    conventions: [DP2],
    hints: ['(Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁)'],
    working: [['Coefficient', '(26 + 10 − 28) ÷ (26 − 10) = 8 ÷ 16 = 0.50']],
    explanation: 'The upper quartile is 12 above the median and the lower one 4 below it: (12 − 4) ÷ 16 = 0.50.',
    options: ['0.22', '0.50', '−0.50', '1.00'],
    answer: 'b',
    errors: {
      a: { mistake: 'Divided by the sum of the quartiles, 36.', why: 'The divisor is Q₃ − Q₁ = 16.' },
      c: { mistake: 'Took the quartiles away from twice the median.', why: 'The median is nearer to Q₁, so the coefficient is positive.', key: true },
      d: { mistake: 'Divided by the quartile deviation, 8.', why: 'The divisor is the whole range between the quartiles, 16.' },
    },
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two teams, one average**',
      'Two delivery teams of a sweet shop both take thirty minutes on average, and their times are equally spread out. The owner sees no reason to prefer one to the other. The customers do.',
      '',
      'The first team is nearly always quick, but now and then a parcel arrives very late. The second is nearly always a little slow, and once in a while astonishingly fast.',
      '',
      'An average tells where the centre is, and a standard deviation tells how wide the spread is. Neither tells on which side the unusual values lie. That is what skewness adds.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Minutes taken for five deliveries by each team',
      head: ['Team', 'Times', 'Mean', 'Median', 'Mode', 'Longer tail', 'Skewness'],
      rows: [
        ['First', '20, 20, 25, 30, 55', '30', '25', '20', 'Right', 'Positive'],
        ['Second', '5, 30, 35, 40, 40', '30', '35', '40', 'Left', 'Negative'],
        ['A balanced team', '20, 30, 30, 30, 40', '30', '30', '30', 'Neither', 'None'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'text',
    md: [
      '**Measuring it**',
      '• **Reading the shape**: with positive skewness mean > median > mode, and Q₃ lies further from the median than Q₁ does. With negative skewness both are reversed.',
      '• **Absolute measures**: mean − mode, mean − median or median − mode. They carry the unit of the data, so sets in different units cannot be compared.',
      '• **Karl Pearson’s coefficient**: (mean − mode) ÷ standard deviation.',
      '• **When the mode is ill defined**, as when two values tie for the highest frequency: 3 × (mean − median) ÷ standard deviation. It lies between −3 and +3, and in practice mostly between −1 and +1.',
      '• **Bowley’s coefficient**: (Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁). It lies between −1 and +1 and uses only the middle half of the data, so it also works with open-ended classes.',
      '• **Sign and size**: the sign shows the side of the longer tail; the size, ignoring the sign, shows how strong the skewness is. Zero means that the measure finds no skewness.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: one set, three coefficients',
    steps: [
      { title: 'The data', md: 'Seven stalls sell 16, 17, 17, 18, 20, 25 and 27 plates of idli in an hour.' },
      { title: 'Averages', md: 'The total is 140, so the mean is 20. The median, the 4th value, is 18 and the mode is 17.' },
      { title: 'Standard deviation', md: 'The squared deviations 16, 9, 9, 4, 0, 25 and 49 add up to 112; 112 ÷ 7 = 16, so the standard deviation is 4.' },
      { title: 'Karl Pearson, with the mode', md: '(20 − 17) ÷ 4 = 0.75.' },
      { title: 'Karl Pearson, with the median', md: '3 × (20 − 18) ÷ 4 = 1.50.' },
      { title: 'Bowley', md: 'Q₁ is the 2nd value, 17, and Q₃ the 6th, 25: (25 + 17 − 36) ÷ (25 − 17) = 6 ÷ 8 = 0.75.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the formulas do not give one figure**',
      'All three coefficients above are positive, so they agree on the direction. Their sizes differ because each one looks at a different feature: the highest point, the middle value or the quartiles.',
      'So a coefficient means little until its formula is named, and two sets should be compared by the same formula. The questions here always say which one is wanted.',
      'The 3 in the median form comes from a rule of thumb for mild skewness: the mean is about three times as far from the mode as from the median.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card(1, 'c1', 'Skewness', 'Lack of symmetry in a distribution. It tells on which side of the centre the longer tail lies, and how strongly.', 'Times of 20, 20, 25, 30 and 55 minutes: the one long delay stretches the right tail.', 'Reading skewness as spread. Two sets with the same standard deviation can lean opposite ways.'),
  card(2, 'c1', 'Positive and negative skewness', 'Positive: longer tail on the right, towards high values. Negative: longer tail on the left, towards low values.', 'Scores of 85, 88, 90, 90 and 22: the 22 makes the left tail long, so skewness is negative.', 'Naming the skewness after the side where most values crowd together.'),
  card(3, 'c1', 'Absolute and relative measures', 'Mean − mode is absolute, in the unit of the data. Dividing by a measure of spread gives a coefficient without a unit.', 'Mean − mode = ₹ 60 with a standard deviation of ₹ 150 gives a coefficient of 0.40.', 'Comparing the absolute skewness of two sets that differ in unit or in spread.'),
  card(4, 'c2', 'Order of the averages', 'Positive: mean > median > mode. Negative: mean < median < mode. Symmetrical: all three equal.', 'Mean 52, median 50, mode 46: positive skewness.', 'Reversing the order. Remember that the mean is pulled furthest towards the tail.'),
  card(5, 'c2', 'Quartiles and shape', 'Positive: Q₃ − median is more than median − Q₁. Negative: it is less. Symmetrical: the two are equal.', 'Q₁ = 20, median 24, Q₃ = 34: 10 above and 4 below, so skewness is positive.', 'Looking only at Q₃ − Q₁, which measures spread and not skewness.'),
  card(6, 'c3', 'Karl Pearson’s coefficient', '(Mean − mode) ÷ standard deviation.', 'Mean 45, mode 48, standard deviation 6: −3 ÷ 6 = −0.50.', 'Writing mode − mean on top, which turns the sign round.'),
  card(7, 'c3', 'Variance given', 'Take the square root of the variance before using the formula.', 'Mean 30, mode 28, variance 16: 2 ÷ 4 = 0.50.', 'Dividing by 16 to get 0.125.'),
  card(8, 'c3', 'Starting from Σx and Σx²', 'Mean = Σx ÷ n and standard deviation = √(Σx² ÷ n − mean²).', 'n = 10, Σx = 200, Σx² = 4,250: mean 20, standard deviation √25 = 5. With mode 18 the coefficient is 0.40.', 'Forgetting to take away the square of the mean.'),
  card(9, 'c4', 'The median form', '3 × (mean − median) ÷ standard deviation, used when the mode is ill defined.', 'Mean 62, median 60, standard deviation 12: 6 ÷ 12 = 0.50.', 'Leaving out the 3, or carrying the 3 into the form with the mode.'),
  card(10, 'c4', 'Limits of the median form', 'It lies between −3 and +3, because the mean and the median are never more than one standard deviation apart.', 'Mean 40, median 43, standard deviation 5: 3 × (−3) ÷ 5 = −1.80, large but possible.', 'Applying the limits −1 and +1, which belong to Bowley’s coefficient.'),
  card(11, 'c4', 'Comparing two groups', 'Work out the same coefficient for each and compare the sizes without the signs.', '−0.70 against 0.45: the first group is the more skewed, towards the left.', 'Calling 0.45 the larger skewness because it is positive.'),
  card(12, 'c5', 'Bowley’s coefficient', '(Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁).', 'Q₁ = 30, median 36, Q₃ = 50: 8 ÷ 20 = 0.40.', 'Subtracting the median once instead of twice.'),
  card(13, 'c5', 'When Bowley’s coefficient suits', 'Open-ended classes or a few extreme values: it needs only the quartiles and the median.', 'Q₁ = 12, median 15 and Q₃ = 22 give (34 − 30) ÷ 10 = 0.40 even if the last class is “60 and above”.', 'Expecting it to equal Karl Pearson’s coefficient. The two measure different features.'),
  card(14, 'c6', 'Finding an average', 'Mode = mean − coefficient × standard deviation. Median = mean − coefficient × standard deviation ÷ 3.', 'Mean 50, standard deviation 10, coefficient 0.30: mode 47, or median 49 by the median form.', 'Adding when the coefficient is positive. A positive coefficient puts the mean above.'),
  card(15, 'c6', 'Using the coefficient of variation', 'Standard deviation = coefficient of variation × mean ÷ 100. Find it first.', 'Mean 80, coefficient of variation 25%: standard deviation 20. With a coefficient of skewness of 0.20 the mode is 76.', 'Putting the coefficient of variation, 25, in the place of the standard deviation.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = [
  own({
    id: 'hw:Q28:01',
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The coefficient of skewness of the marks in a test is −0.35. What does this tell?',
    conventions: ['The frequency curve of the marks has one peak.'],
    hints: ['The sign gives the side of the longer tail.'],
    working: [['Sign', 'Negative: the longer tail is on the side of the low marks.']],
    explanation: 'A negative coefficient means a longer tail on the left: a few students scored far below the rest.',
    options: ['A few students scored far above the rest', 'A few students scored far below the rest', 'The average mark is below zero', 'About 35% of the students failed the test'],
    answer: 'b',
    errors: {
      a: { mistake: 'Placed the longer tail on the side of the high marks.', why: 'High extreme values give a positive coefficient.', key: true },
      c: { mistake: 'Read the sign as the sign of the mean.', why: 'The sign belongs to mean − mode, not to the mean.' },
      d: { mistake: 'Read the coefficient as a percentage of students.', why: 'A coefficient of skewness describes shape and counts nobody.' },
    },
  }),
  own({
    id: 'hw:Q28:02',
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A symmetrical distribution has a lower quartile of 32 and a median of 45. What is the upper quartile?',
    conventions: ['The quartiles of a symmetrical distribution are equally far from the median.'],
    hints: ['Find the distance from the lower quartile to the median.'],
    working: [['Distance', '45 − 32 = 13'], ['Upper quartile', '45 + 13 = 58']],
    explanation: 'The upper quartile is as far above the median as the lower one is below it: 45 + 13 = 58.',
    options: ['77', '64', '58', '71'],
    answer: 'c',
    errors: {
      a: { mistake: 'Added the lower quartile to the median.', why: 'Add the distance between them, 13, not the quartile itself.' },
      b: { mistake: 'Doubled the lower quartile.', why: 'The median, not the upper quartile, is the point halfway: 32 + 2 × 13 = 58.', key: true },
      d: { mistake: 'Added twice the distance to the median.', why: 'The upper quartile is one such distance above the median.' },
    },
  }),
  own({
    id: 'hw:Q28:03',
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In a study of the ages of voters, the mean is 4.5 years more than the mode and the variance is 81. Find Karl Pearson’s coefficient of skewness.',
    conventions: ['Use the form based on the mode.', DP2],
    hints: ['Take the square root of the variance.'],
    working: [['Standard deviation', '√81 = 9'], ['Coefficient', '4.5 ÷ 9 = 0.50']],
    explanation: 'The standard deviation is 9, so the coefficient is 4.5 ÷ 9 = 0.50.',
    options: ['0.06', '1.50', '−0.50', '0.50'],
    answer: 'd',
    errors: {
      a: { mistake: 'Divided by the variance.', why: 'The divisor is the standard deviation, 9.', key: true },
      b: { mistake: 'Multiplied by 3.', why: 'The 3 belongs to the form based on the median.' },
      c: { mistake: 'Gave the coefficient a minus sign.', why: 'The mean is above the mode, so skewness is positive.' },
    },
  }),
  own({
    id: 'hw:Q28:04',
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The mean of a set is 48, the median is 3 more than the mean, and the coefficient of variation is 25%. What is Karl Pearson’s coefficient of skewness?',
    conventions: ['The mode is ill defined, so use the form based on the median.', DP2],
    hints: ['Standard deviation = 25% of the mean.', 'Mean − median is negative here.'],
    working: [['Standard deviation', '25% of 48 = 12'], ['Coefficient', '3 × (48 − 51) ÷ 12 = −9 ÷ 12 = −0.75']],
    explanation: 'With a standard deviation of 12, the coefficient is 3 × (−3) ÷ 12 = −0.75.',
    options: ['−0.75', '−0.25', '0.75', '−0.36'],
    answer: 'a',
    errors: {
      b: { mistake: 'Left out the 3.', why: 'The form based on the median is 3 × (mean − median) ÷ standard deviation.', key: true },
      c: { mistake: 'Took the mean away from the median.', why: 'The numerator is mean − median, which is −3.' },
      d: { mistake: 'Used the coefficient of variation, 25, as the standard deviation.', why: 'It is a percentage: the standard deviation is 25% of 48, or 12.' },
    },
  }),
  own({
    id: 'hw:Q28:05',
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a distribution the upper quartile is three times as far from the median as the lower quartile is. What is Bowley’s coefficient of skewness?',
    conventions: [DP2],
    hints: ['Call the lower distance d, so the upper one is 3d.'],
    working: [['Coefficient', '(3d − d) ÷ (3d + d) = 2 ÷ 4 = 0.50']],
    explanation: 'Q₃ + Q₁ − 2 × median is the upper distance less the lower one, 2d, and Q₃ − Q₁ is 4d: 0.50.',
    options: ['0.33', '3.00', '0.50', '−0.50'],
    answer: 'c',
    errors: {
      a: { mistake: 'Divided the lower distance by the upper one.', why: 'The coefficient is the difference of the two distances over their total.', key: true },
      b: { mistake: 'Gave the ratio of the two distances.', why: 'The coefficient cannot go beyond 1; it is (3 − 1) ÷ (3 + 1).' },
      d: { mistake: 'Took the upper distance away from the lower one.', why: 'The upper distance comes first, so the coefficient is positive.' },
    },
  }),
  own({
    id: 'hw:Q28:06',
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The interquartile range of a set is 40, the median is 52 and Bowley’s coefficient of skewness is 0.25. What is the lower quartile?',
    conventions: ['Interquartile range = Q₃ − Q₁.'],
    hints: ['The two distances from the median add up to 40.', 'Their difference is 0.25 × 40.'],
    working: [['Difference of the distances', '0.25 × 40 = 10'], ['Distances', '(40 + 10) ÷ 2 = 25 above, (40 − 10) ÷ 2 = 15 below'], ['Lower quartile', '52 − 15 = 37']],
    explanation: 'The distances add up to 40 and differ by 10, so they are 25 above and 15 below the median: Q₁ = 37.',
    options: ['27', '37', '32', '42'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the longer distance, 25, below the median.', why: 'With positive skewness the longer distance is above the median.', key: true },
      c: { mistake: 'Took half of the range, 20, below the median.', why: 'The median is midway between the quartiles only when the coefficient is zero.' },
      d: { mistake: 'Took the difference, 10, away from the median.', why: 'The 10 is the gap between the two distances, not one of them.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: two teams, one average'),
  cardsLevel(T, 2, 'Cards: shapes and formulas'),
  questionLevel(T, 3, 'recognition', 'Read the shape', 10, 0.8, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    templateIds: ['Q28.shape-from-description', 'Q28.shape-from-averages', 'Q28.shape-from-quartiles'],
    handwrittenIds: hwIds(1),
  }),
  questionLevel(T, 4, 'practice', 'First coefficients', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(2) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Karl Pearson and Bowley', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q28.pearson-from-variance', 'Q28.pearson-from-sums', 'Q28.most-skewed-group', 'Q28.bowley-from-a-list', 'Q28.bowley-from-quartile-deviation'],
    handwrittenIds: hwIds(5),
  }),
  questionLevel(T, 7, 'medium', 'Working back', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['medium'],
    templateIds: ['Q28.average-from-coefficient', 'Q28.sd-from-coefficient', 'Q28.median-from-bowley', 'Q28.averages-that-fit', 'Q28.true-statement'],
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(5, 6) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 60 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Skewness', definition: 'Lack of symmetry in a frequency distribution.' },
  { term: 'Symmetrical distribution', definition: 'One whose two halves mirror each other about the centre, so that the mean, median and mode coincide.' },
  { term: 'Tail', definition: 'The thin end of a frequency curve, where values are few and far from the centre.' },
  { term: 'Positive skewness', definition: 'Skewness with the longer tail on the side of the high values; the mean is above the mode.' },
  { term: 'Negative skewness', definition: 'Skewness with the longer tail on the side of the low values; the mean is below the mode.' },
  { term: 'Absolute skewness', definition: 'A difference between two averages, such as mean − mode, in the unit of the data.' },
  { term: 'Coefficient of skewness', definition: 'A relative measure of skewness, free of units, whose sign gives the direction and whose size gives the degree.' },
  { term: 'Karl Pearson’s coefficient', definition: '(Mean − mode) ÷ standard deviation, or 3 × (mean − median) ÷ standard deviation when the mode is ill defined.' },
  { term: 'Bowley’s coefficient', definition: '(Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁), also called the quartile measure of skewness.' },
  { term: 'Ill-defined mode', definition: 'A mode that cannot be fixed, for instance because two values share the highest frequency.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M5',
    unitTitle: 'Measures of central tendency and dispersion',
    title: 'Skewness',
    summary:
      'What skewness means and how its sign is read, the order of the mean, median and mode, Karl Pearson’s coefficient with the mode and with the median, Bowley’s coefficient, and finding a missing average, quartile or standard deviation from a coefficient.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
