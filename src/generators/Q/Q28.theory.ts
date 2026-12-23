/**
 * Q28 word-option templates: the shape a description or a set of averages points to (c1, c2), true
 * statements about skewness (c1), a pair of averages that fits a shape (c2) and the group that is
 * the most skewed (c4). Each verify classifies the answer from the printed words or figures.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { SCENES, answerText, after, err, mcqMeta, person, plain, signed, signedNumber, textMcq, withRetries, type McqBody } from './Q28.shared';

const SHAPES = {
  positive: 'Positively skewed, with the longer tail on the right',
  negative: 'Negatively skewed, with the longer tail on the left',
  symmetrical: 'Symmetrical, with two tails of the same length',
  mixed: 'Positively skewed, with the longer tail on the left',
  crossed: 'Negatively skewed, with the longer tail on the right',
} as const;
type Shape = 'positive' | 'negative' | 'symmetrical';

const SHAPE_WHY: Record<Shape, string> = {
  positive: 'The few extreme values are on the high side, so the longer tail is on the right.',
  negative: 'The few extreme values are on the low side, so the longer tail is on the left.',
  symmetrical: 'Values fall away in the same manner on both sides of the centre, so neither tail is longer.',
};

/** The three wrong shapes, the most common slip first. */
function shapeErrors(rng: Rng, right: Shape, why: string) {
  const opposite: Shape = right === 'positive' ? 'negative' : 'positive';
  // Either mismatch may appear, so a name that contradicts its tail does not always start with the same word.
  const naming = 'Skewness is named after the side of the longer tail: positive for the right, negative for the left.';
  const mixed = rng.bool() ? err<string>(SHAPES.mixed, 'Joined the word positive to a tail on the left.', naming) : err<string>(SHAPES.crossed, 'Joined the word negative to a tail on the right.', naming);
  if (right === 'symmetrical')
    return [err<string>(SHAPES.positive, 'Read a balanced distribution as leaning to the right.', why, true), err<string>(SHAPES.negative, 'Read a balanced distribution as leaning to the left.', why), mixed];
  return [
    err<string>(SHAPES[opposite], 'Named the skewness after the side where most values lie.', 'The sign follows the longer tail, not the side where the values crowd together.', true),
    err<string>(SHAPES.symmetrical, 'Took the two sides to be balanced.', why),
    mixed,
  ];
}

// ---------------------------------------------------------------- c1: shape from a description

export const SCENE_SHAPES: [string, Shape][] = [
  ['Most flats in a housing block use little electricity, but a few run several air conditioners and have very large bills.', 'positive'],
  ['In an easy test nearly everyone scores above 80, while three students who missed the classes score below 25.', 'negative'],
  ['The lengths of bolts from one machine fall evenly on both sides of 50 mm, and long and short ones are equally rare.', 'symmetrical'],
  ['Most customers of a bakery spend under ₹ 200, and a handful of party orders run to ₹ 5,000 or more.', 'positive'],
  ['Most employees of an old firm retire at 58 to 60, and a few leave in their thirties or forties.', 'negative'],
  ['Most calls to a help desk end within 4 minutes, but a few difficult ones last for half an hour.', 'positive'],
  ['Most batteries in a batch last close to the longest life of 500 hours, and a few weak ones fail before 100 hours.', 'negative'],
  ['The errors of a weighing scale are as often above zero as below it, and large errors are equally rare on both sides.', 'symmetrical'],
  ['Most farms in a block are of 1 to 2 hectares, and a few estates spread over 40 hectares.', 'positive'],
  ['On most days a bus arrives almost full, and on a few holidays it runs nearly empty.', 'negative'],
  ['Most travellers reach the counter with one bag, but a few families bring ten or twelve.', 'positive'],
  ['Most plants in a well-watered bed grow close to the greatest height of the variety, and a few stay very short.', 'negative'],
  ['The heights of a large group of adults rise to one peak and fall away in the same manner on either side of it.', 'symmetrical'],
  ['Most claims at an insurance office are small, and a few accidents lead to very large ones.', 'positive'],
];

export const shapeFromSceneTemplate: Template<McqQuestion> = {
  ...mcqMeta('shape-from-description', 'c1', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const [scene, right] = rng.pick(SCENE_SHAPES);
    return textMcq(rng, {
      prompt: rich(`${scene} ${rng.pick(['How is this distribution best described?', 'What is the shape of this distribution?'])}`),
      conventions: ['The frequency curve has one peak, with values rising from left to right.'],
      hints: ['Find where the few extreme values are: that side has the longer tail.'],
      working: [{ title: 'Tail', text: SHAPE_WHY[right] }],
      explanation: SHAPE_WHY[right],
      correct: SHAPES[right],
      errors: shapeErrors(rng, right, SHAPE_WHY[right]),
    });
  }),
  verify(q) {
    const hit = SCENE_SHAPES.filter(([scene]) => q.prompt.text.startsWith(scene));
    return hit.length === 1 && answerText(q) === SHAPES[hit[0]![1]];
  },
};

// ---------------------------------------------------------------- c1: true statements

interface Fact {
  truth: string;
  slip: string;
  mistake: string;
  why: string;
}

/** Facts about skewness; each carries a common false version and the reason it is false. */
export const FACTS: Fact[] = [
  { truth: 'Two distributions can have the same mean and the same standard deviation and still differ in skewness.', slip: 'Two distributions with the same mean and standard deviation must have the same skewness.', mistake: 'Took the mean and the standard deviation to fix the shape.', why: 'Skewness is a separate feature: it tells on which side the longer tail lies.' },
  { truth: 'A coefficient of skewness has no unit, so sets measured in rupees and in kilograms can be compared.', slip: 'A coefficient of skewness is stated in the unit of the data.', mistake: 'Gave the coefficient a unit.', why: 'The unit cancels when a difference of averages is divided by a measure of spread.' },
  { truth: 'Bowley’s coefficient of skewness always lies between −1 and +1.', slip: 'Bowley’s coefficient of skewness always lies between −3 and +3.', mistake: 'Gave the limits of Karl Pearson’s median formula for Bowley’s coefficient.', why: 'The two quartile distances cannot differ by more than their total, so the limits are −1 and +1.' },
  { truth: 'Bowley’s coefficient can be found for a distribution with open-ended classes at both ends.', slip: 'Bowley’s coefficient cannot be found when the first and last classes are open-ended.', mistake: 'Took open-ended classes to rule out Bowley’s coefficient.', why: 'Quartiles and the median do not need the limits of the first and last classes.' },
  { truth: 'Karl Pearson’s coefficient can use the median in place of the mode when the mode is ill defined.', slip: 'Karl Pearson’s coefficient cannot be found when the mode is ill defined.', mistake: 'Left out the median form of the coefficient.', why: '3 × (mean − median) ÷ standard deviation needs no mode.' },
  { truth: 'A negative coefficient of skewness shows a longer tail on the side of the low values.', slip: 'A negative coefficient of skewness shows a longer tail on the side of the high values.', mistake: 'Placed the longer tail on the wrong side for a negative sign.', why: 'A long tail of low values pulls the mean below the mode, which makes the coefficient negative.' },
  { truth: 'In a symmetrical distribution the median is midway between the two quartiles.', slip: 'In a symmetrical distribution the median is nearer to the lower quartile than to the upper one.', mistake: 'Gave the quartile distances of positive skewness to a symmetrical distribution.', why: 'Symmetry makes the distance from Q₁ to the median equal to that from the median to Q₃.' },
  { truth: 'Mean minus mode is an absolute measure of skewness, in the unit of the data.', slip: 'Mean minus mode is a relative measure of skewness, free of any unit.', mistake: 'Called an absolute measure a relative one.', why: 'It becomes relative only after it is divided by the standard deviation.' },
  { truth: 'The mean is pulled further towards the longer tail than the median is.', slip: 'The median is pulled further towards the longer tail than the mean is.', mistake: 'Exchanged the mean and the median.', why: 'The mean uses the size of every value, while the median uses only the order.' },
  { truth: 'A coefficient of −0.6 shows more skewness than a coefficient of 0.4.', slip: 'A coefficient of 0.4 shows more skewness than a coefficient of −0.6.', mistake: 'Compared the coefficients with their signs.', why: 'The sign gives the direction and the size, without the sign, gives the degree.' },
];

export const trueStatementTemplate: Template<McqQuestion> = {
  ...mcqMeta('true-statement', 'c1', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [right, ...rest] = rng.shuffle(FACTS);
    if (!right) return null;
    return textMcq(rng, {
      prompt: rich(rng.pick(['Which of these statements about skewness is true?', `${person(rng)} notes four statements about skewness. Which one is right?`, 'Which one of the following is correct?'])),
      conventions: [],
      hints: ['Test each statement against a small set of figures with one very large or one very small value.'],
      working: [{ title: 'Reason', text: right.why }],
      explanation: right.why,
      correct: right.truth,
      errors: rest.slice(0, 3).map((f, i) => (i === 0 ? err(f.slip, f.mistake, f.why, true) : err(f.slip, f.mistake, f.why))),
    });
  }),
  verify: (q) => FACTS.some((f) => f.truth === answerText(q)) && q.options.every((o) => o.id === q.answer || FACTS.some((f) => f.slip === o.text)),
};

// ---------------------------------------------------------------- c2: shape from the three averages

export const shapeFromAveragesTemplate: Template<McqQuestion> = {
  ...mcqMeta('shape-from-averages', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const right = rng.pick(['positive', 'negative', 'positive', 'negative', 'symmetrical'] as const);
    const median = rng.int(s.lo, s.hi);
    const d = Math.max(1, Math.round((rng.pick(s.sds) * rng.pick([0.1, 0.15, 0.2])) / 1));
    const sign = right === 'positive' ? 1 : right === 'negative' ? -1 : 0;
    const [mean, mode] = [median + sign * d, median - 2 * sign * d];
    const why =
      right === 'symmetrical'
        ? 'The three averages coincide, which is the mark of a symmetrical distribution.'
        : `Mean ${sign > 0 ? '>' : '<'} median ${sign > 0 ? '>' : '<'} mode: the mean is pulled towards the longer tail, on the ${sign > 0 ? 'right' : 'left'}.`;
    const parts = rng.shuffle([`the mean is ${s.show(mean)}`, `the median is ${s.show(median)}`, `the mode is ${s.show(mode)}`]);
    return textMcq(rng, {
      prompt: rich(`For ${s.about}, ${parts[0]}, ${parts[1]} and ${parts[2]}. What do these averages say about the distribution?`),
      conventions: ['The frequency curve has one peak, with values rising from left to right.'],
      hints: ['Put the three averages in order.', 'The mean moves furthest towards the longer tail.'],
      working: [{ title: 'Order', text: why }],
      explanation: why,
      correct: SHAPES[right],
      errors: shapeErrors(rng, right, why),
    });
  }),
  verify(q) {
    const gap = Math.sign(after(q, 'mean is ') - after(q, 'mode is '));
    return answerText(q) === (gap > 0 ? SHAPES.positive : gap < 0 ? SHAPES.negative : SHAPES.symmetrical);
  },
};

// ---------------------------------------------------------------- c2: shape from the quartiles

export const shapeFromQuartilesTemplate: Template<McqQuestion> = {
  ...mcqMeta('shape-from-quartiles', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const right = rng.pick(['positive', 'negative', 'positive', 'negative', 'symmetrical'] as const);
    const unit = Math.max(1, Math.round(rng.pick(s.sds) / 4));
    const near = unit * rng.int(1, 3);
    const far = near + unit * rng.int(1, 3);
    const median = rng.int(s.lo, s.hi);
    const [below, above] = right === 'positive' ? [near, far] : right === 'negative' ? [far, near] : [near, near];
    const why = `Q₃ − median = ${plain(above)} and median − Q₁ = ${plain(below)}, ${right === 'symmetrical' ? 'so the median is midway and there is no skewness' : `so the values are more spread out on the ${above > below ? 'high' : 'low'} side`}.`;
    return textMcq(rng, {
      prompt: rich(`For ${s.about}, the lower quartile is ${s.show(median - below)}, the median is ${s.show(median)} and the upper quartile is ${s.show(median + above)}. Judged by the quartiles, how is the distribution described?`),
      conventions: ['The frequency curve has one peak, with values rising from left to right.'],
      hints: ['Compare the distance from the median to each quartile.'],
      working: [{ title: 'Distances', text: why }],
      explanation: why,
      correct: SHAPES[right],
      errors: shapeErrors(rng, right, why),
    });
  }),
  verify(q) {
    const [a, m, b] = [after(q, 'lower quartile is '), after(q, 'median is '), after(q, 'upper quartile is ')];
    const lean = Math.sign(a + b - 2 * m);
    return answerText(q) === (lean > 0 ? SHAPES.positive : lean < 0 ? SHAPES.negative : SHAPES.symmetrical);
  },
};

// ---------------------------------------------------------------- c2: averages that fit a shape

export const averagesForShapeTemplate: Template<McqQuestion> = {
  ...mcqMeta('averages-that-fit', 'c2', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const positive = rng.bool();
    const median = rng.int(s.lo, s.hi);
    const d = Math.max(1, Math.round(rng.pick(s.sds) * rng.pick([0.1, 0.15, 0.2])));
    const e = d + rng.int(1, Math.max(2, d));
    const pair = (mean: number, mode: number) => `Mean ${s.show(mean)}, mode ${s.show(mode)}`;
    const k = positive ? 1 : -1;
    const word = positive ? 'positively' : 'negatively';
    const rule = positive ? 'mean > median > mode' : 'mean < median < mode';
    return textMcq(rng, {
      prompt: rich(`The distribution of ${s.about} is ${word} skewed and its median is ${s.show(median)}. Which pair of averages can go with it?`),
      conventions: ['The median lies between the mean and the mode.'],
      hints: [`In a ${word} skewed distribution the longer tail is on the ${positive ? 'right' : 'left'}, and the mean is pulled that way.`],
      working: [{ title: 'Order', text: `For ${positive ? 'positive' : 'negative'} skewness, ${rule}.` }],
      explanation: `${positive ? 'Positive' : 'Negative'} skewness needs ${rule}, so the mean is ${positive ? 'above' : 'below'} ${s.show(median)} and the mode is ${positive ? 'below' : 'above'} it.`,
      correct: pair(median + k * d, median - k * e),
      errors: [
        err(pair(median - k * d, median + k * e), 'Reversed the order of the averages.', `That order belongs to ${positive ? 'negative' : 'positive'} skewness.`, true),
        err(pair(median + k * d, median + k * e), `Placed both averages ${positive ? 'above' : 'below'} the median.`, 'The median lies between the mean and the mode.'),
        err(pair(median - k * d, median - k * e), `Placed both averages ${positive ? 'below' : 'above'} the median.`, 'The median lies between the mean and the mode.'),
      ],
    });
  }),
  verify(q) {
    const k = /positively/.test(q.prompt.text) ? 1 : -1;
    const median = after(q, 'median is ');
    const m = /^Mean (.*), mode (.*)$/.exec(answerText(q));
    return k * (signedNumber(m?.[1] ?? '') - median) > 0 && k * (signedNumber(m?.[2] ?? '') - median) < 0;
  },
};

// ---------------------------------------------------------------- c4: the most skewed group

const GROUPS: [string, string[]][] = [
  ['branch', ['Aluva', 'Nashik', 'Karnal', 'Ranchi']],
  ['section', ['Section A', 'Section B', 'Section C', 'Section D']],
  ['shift', ['Morning shift', 'Evening shift', 'Night shift', 'Sunday shift']],
  ['route', ['Route 1', 'Route 2', 'Route 3', 'Route 4']],
];

export const mostSkewedTemplate: Template<McqQuestion> = {
  ...mcqMeta('most-skewed-group', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [kind, names] = rng.pick(GROUPS);
    const wantPositive = rng.bool();
    const rows = names.map((name) => {
      const sd = rng.int(4, 20);
      const gap = (rng.bool() ? 1 : -1) * rng.int(1, 5);
      const median = rng.int(40, 70);
      return { name, sd, gap, median, sk: (3 * gap) / sd };
    });
    /** The one row with the largest score, or null when two are close. */
    const top = (score: (r: (typeof rows)[number]) => number) => {
      const [a, b] = [...rows].sort((x, y) => score(y) - score(x));
      return a && b && score(a) - score(b) > 0.05 ? a.name : null;
    };
    // The mean and the median are never more than one SD apart; coefficients beyond 2 are not believable either.
    if (rows.some((r) => Math.abs(r.sk) > 2)) return null;
    const right = top((r) => Math.abs(r.sk));
    const byGap = top((r) => Math.abs(r.gap));
    const bySign = top((r) => r.sk);
    const bySd = top((r) => r.sd);
    const byMean = top((r) => r.median + r.gap);
    if (!right || !byGap || !bySign || !bySd || !byMean) return null;
    // When the most skewed group leans to the right, the sign slip would give the answer, so the largest mean takes its place.
    const positive = right === bySign;
    if (positive !== wantPositive || new Set([right, byGap, positive ? byMean : bySign, bySd]).size < 4) return null;
    const list = rows.map((r) => `${r.name}: ${signed(r.sk)}`).join('; ');
    return textMcq(rng, {
      prompt: rich(`The table gives the mean, median and standard deviation of the daily output of workers, by ${kind}. Which ${kind} has the most skewed distribution, whatever the direction?`, [
        table([kind.charAt(0).toUpperCase() + kind.slice(1), 'Mean', 'Median', 'Standard deviation'], rows.map((r) => [r.name, String(r.median + r.gap), String(r.median), String(r.sd)])),
      ]),
      conventions: ['Use Karl Pearson’s coefficient of skewness based on the median.'],
      hints: ['Work out 3 × (mean − median) ÷ standard deviation for each.', 'For the degree of skewness, ignore the sign.'],
      working: [{ title: 'Coefficients', text: list }],
      explanation: `The coefficients are ${list}. The largest in size is that of ${right}.`,
      correct: right,
      errors: [
        err(byGap, 'Went by the largest gap between mean and median.', 'The gap must be divided by the standard deviation before groups are compared.', true),
        positive
          ? err(byMean, 'Chose the group with the largest mean.', 'The mean tells where the centre lies, not how far the shape leans.')
          : err(bySign, 'Took the largest coefficient with its sign.', 'A negative coefficient can show more skewness; the sign gives only the direction.'),
        err(bySd, 'Chose the group with the largest standard deviation.', 'The standard deviation measures spread, not lack of symmetry.'),
      ],
    });
  }, 600),
  verify(q) {
    const size = (r: string[]) => Math.abs(Number(r[1]) - Number(r[2])) / Number(r[3]);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const own = rows.find((r) => r[0] === answerText(q));
    return own !== undefined && rows.every((r) => r === own || size(r) < size(own));
  },
};
