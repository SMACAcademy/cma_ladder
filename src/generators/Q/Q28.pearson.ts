/**
 * Q28 Karl Pearson's coefficient with the mode (c3) and with the median (c4): from given averages,
 * from a variance, from sums and from raw figures. Each verify works back from the printed figures.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { count } from '../shared/objective';
import { COEFFICIENT, DP2, SCENES, SD_N, WITH_MEDIAN, WITH_MODE, after, coefficient, err, figureMcq, mcqMeta, person, plain, roundSafe, showsSigned, signed, withRetries, type McqBody } from './Q28.shared';

const FLIP_MODE = 'Took the mean away from the mode.';
const FLIP_WHY = 'The numerator is mean minus mode, so a mean above the mode gives a positive coefficient.';

// ---------------------------------------------------------------- c3: mean, mode and SD

export const pearsonModeTemplate: Template<McqQuestion> = {
  ...mcqMeta('pearson-from-mode', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const sd = rng.pick(s.sds);
    const mean = rng.int(s.lo, s.hi);
    const gap = Math.round(coefficient(rng) * sd);
    const sk = roundSafe(gap / sd, 2);
    if (sk === null || sk === 0) return null;
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the mean is ${s.show(mean)}, the mode is ${s.show(mean - gap)} and the standard deviation is ${s.show(sd)}. Find Karl Pearson’s coefficient of skewness.`),
      conventions: [WITH_MODE, DP2],
      hints: ['Coefficient = (mean − mode) ÷ standard deviation.'],
      working: [{ title: 'Coefficient', text: `(${plain(mean)} − ${plain(mean - gap)}) ÷ ${plain(sd)} = ${plain(gap)} ÷ ${plain(sd)} = ${signed(sk)}` }],
      explanation: `The mean is ${plain(Math.abs(gap))} ${gap > 0 ? 'above' : 'below'} the mode, which is ${signed(Math.abs(sk))} of a standard deviation: ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(-sk, FLIP_MODE, FLIP_WHY, true),
        err((3 * gap) / sd, 'Multiplied by 3.', 'The 3 belongs to the form that uses the median.'),
        err(gap / 3 / sd, 'Divided by 3 as well as by the standard deviation.', 'With the mode, the difference is divided by the standard deviation only.'),
        err((-3 * gap) / sd, 'Took the mean away from the mode and multiplied by 3.', 'The numerator is mean minus mode, and the 3 belongs to the form that uses the median.'),
      ],
      format: COEFFICIENT,
    });
  }),
  verify: (q) => showsSigned(q, (after(q, 'mean is ') - after(q, 'mode is ')) / after(q, 'standard deviation is ')),
};

// ---------------------------------------------------------------- c4: mean, median and SD

export const pearsonMedianTemplate: Template<McqQuestion> = {
  ...mcqMeta('pearson-from-median', 'c4', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const sd = rng.pick(s.sds);
    const mean = rng.int(s.lo, s.hi);
    const gap = Math.round((coefficient(rng) * sd) / 3);
    const sk = roundSafe((3 * gap) / sd, 2);
    if (sk === null || sk === 0) return null;
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, two values share the highest frequency. The mean is ${s.show(mean)}, the median is ${s.show(mean - gap)} and the standard deviation is ${s.show(sd)}. Find Karl Pearson’s coefficient of skewness.`),
      conventions: [WITH_MEDIAN, DP2],
      hints: ['Coefficient = 3 × (mean − median) ÷ standard deviation.'],
      working: [{ title: 'Coefficient', text: `3 × (${plain(mean)} − ${plain(mean - gap)}) ÷ ${plain(sd)} = ${plain(3 * gap)} ÷ ${plain(sd)} = ${signed(sk)}` }],
      explanation: `The mode is ill defined, so three times the gap between mean and median stands in for mean minus mode: ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(gap / sd, 'Left out the 3.', 'Mean minus mode is about three times mean minus median, so the median form carries a 3.', true),
        err(-sk, 'Took the mean away from the median.', 'The numerator is mean minus median.'),
        err(-gap / sd, 'Took the mean away from the median and left out the 3.', 'The numerator is 3 × (mean − median).'),
        err((2 * gap) / sd, 'Multiplied by 2 instead of 3.', 'Mean minus mode is about three times mean minus median.'),
        err(Math.abs((9 * gap) / sd) <= 3 ? (9 * gap) / sd : NaN, 'Worked out the mode as 3 × median − 2 × mean and then multiplied by 3 again.', 'Mean minus that mode already equals 3 × (mean − median), so no second 3 is needed.'),
      ],
      format: COEFFICIENT,
    });
  }),
  verify: (q) => showsSigned(q, (after(q, 'mean is ') - after(q, 'median is ')) / (after(q, 'standard deviation is ') / 3)),
};

// ---------------------------------------------------------------- c3: the variance is given

export const pearsonVarianceTemplate: Template<McqQuestion> = {
  ...mcqMeta('pearson-from-variance', 'c3', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const sd = rng.pick([1.5, 2, 2.5, 3, 4, 5, 6]);
    const mean = rng.int(24, 70);
    const gap = (rng.bool() ? 1 : -1) * rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    const sk = roundSafe(gap / sd, 2);
    if (sk === null || Math.abs(sk) > 1.2) return null;
    const about = rng.pick(['the minutes customers wait at a bank', 'the marks in a short test', 'the litres of milk sold by a booth each morning', 'the kilometres driven by taxis in a shift', 'the kilograms of vegetables sold from carts in a day']);
    return figureMcq(rng, {
      prompt: rich(`For ${about}, the mean is ${plain(mean)}, the mode is ${plain(mean - gap)} and the variance is ${plain(sd * sd)}. What is Karl Pearson’s coefficient of skewness?`),
      conventions: [WITH_MODE, DP2],
      hints: ['The formula needs the standard deviation, the square root of the variance.'],
      working: [
        { title: 'Standard deviation', text: `√${plain(sd * sd)} = ${plain(sd)}` },
        { title: 'Coefficient', text: `(${plain(mean)} − ${plain(mean - gap)}) ÷ ${plain(sd)} = ${signed(sk)}` },
      ],
      explanation: `The standard deviation is ${plain(sd)}, so the coefficient is ${plain(gap)} ÷ ${plain(sd)} = ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(gap / (sd * sd), 'Divided by the variance.', 'The coefficient divides by the standard deviation, the square root of the variance.', true),
        err(-sk, FLIP_MODE, FLIP_WHY),
        err(-gap / (sd * sd), 'Took the mean away from the mode and divided by the variance.', 'The numerator is mean minus mode and the divisor is the standard deviation.'),
        err(gap * 3 / sd, 'Multiplied by 3.', 'The 3 belongs to the form that uses the median.'),
      ],
      format: COEFFICIENT,
    });
  }),
  verify: (q) => showsSigned(q, (after(q, 'mean is ') - after(q, 'mode is ')) / Math.sqrt(after(q, 'variance is '))),
};

// ---------------------------------------------------------------- c3 and c4: from n, Σx and Σx²

function fromSums(name: string, conceptId: string, difficulty: 'medium' | 'complex', median: boolean): Template<McqQuestion> {
  const word = median ? 'median' : 'mode';
  return {
    ...mcqMeta(name, conceptId, difficulty),
    generate: withRetries((rng): McqBody | null => {
      const n = rng.pick([10, 20, 25, 40, 50]);
      const mean = rng.int(12, 40);
      const sd = rng.pick([2, 3, 4, 5, 6, 8]);
      const gap = (rng.bool() ? 1 : -1) * rng.pick(median ? [0.5, 0.8, 1, 1.2, 1.5, 2] : [1, 1.5, 2, 2.5, 3, 4]);
      const m = median ? 3 : 1;
      const sk = roundSafe((m * gap) / sd, 2);
      if (sk === null || Math.abs(sk) > 1.2) return null;
      const sum = n * mean;
      const squares = n * (mean * mean + sd * sd);
      const who = rng.pick(['shops', 'workers', 'orders', 'students', 'trips']);
      return figureMcq(rng, {
        prompt: rich(`For a group of ${n} ${who}, Σx = ${count(sum)}, Σx² = ${count(squares)} and the ${word} is ${plain(mean - gap)}. ${rng.pick(['Find', 'Work out'])} Karl Pearson’s coefficient of skewness.`),
        conventions: [median ? WITH_MEDIAN : WITH_MODE, SD_N, DP2],
        hints: ['Mean = Σx ÷ n, and variance = Σx² ÷ n − mean².', median ? 'Coefficient = 3 × (mean − median) ÷ standard deviation.' : 'Coefficient = (mean − mode) ÷ standard deviation.'],
        working: [
          { title: 'Mean', text: `${count(sum)} ÷ ${n} = ${mean}` },
          { title: 'Standard deviation', text: `√(${count(squares)} ÷ ${n} − ${mean}²) = √${sd * sd} = ${sd}` },
          { title: 'Coefficient', text: `${median ? '3 × ' : ''}(${mean} − ${plain(mean - gap)}) ÷ ${sd} = ${signed(sk)}` },
        ],
        explanation: `With mean ${mean} and standard deviation ${sd}, the coefficient is ${signed(sk)}.`,
        answer: sk,
        errors: [
          median
            ? err(gap / sd, 'Left out the 3.', 'Mean minus mode is about three times mean minus median, so the median form carries a 3.', true)
            : err(gap / (sd * sd), 'Divided by the variance.', 'Take the square root of the variance before dividing.', true),
          err(-sk, median ? 'Took the mean away from the median.' : FLIP_MODE, `The numerator is mean minus ${word}.`),
          median
            ? err((3 * gap) / (sd * sd), 'Divided by the variance.', 'Take the square root of the variance before dividing.')
            : err((3 * gap) / sd, 'Multiplied by 3.', 'The 3 belongs to the form that uses the median.'),
          median
            ? err(-gap / sd, 'Took the mean away from the median and left out the 3.', 'The numerator is 3 × (mean − median).')
            : err(-gap / (sd * sd), 'Took the mean away from the mode and divided by the variance.', 'The numerator is mean minus mode and the divisor is the standard deviation.'),
          ...(median ? [err(Math.abs((9 * gap) / sd) <= 3 ? (9 * gap) / sd : NaN, 'Worked out the mode as 3 × median − 2 × mean and then multiplied by 3 again.', 'Mean minus that mode already equals 3 × (mean − median), so no second 3 is needed.')] : []),
        ],
        format: COEFFICIENT,
      });
    }),
    verify(q) {
      const n = after(q, 'group of ');
      const [sx, sxx] = [after(q, 'Σx = '), after(q, 'Σx² = ')];
      // n × SD = √(nΣx² − (Σx)²), so the mean never has to be rounded.
      const nsd = Math.sqrt(n * sxx - sx * sx);
      return showsSigned(q, ((median ? 3 : 1) * (sx - n * after(q, `the ${word} is `))) / nsd);
    },
  };
}

export const pearsonSumsTemplate = fromSums('pearson-from-sums', 'c3', 'medium', false);
export const pearsonMedianSumsTemplate = fromSums('pearson-median-from-sums', 'c4', 'complex', true);

// ---------------------------------------------------------------- c3: from raw figures

/** Sets of six deviations from the mean with one repeated value and a whole standard deviation. */
const RAW: { d: number[]; sd: number; mode: number }[] = [];
{
  const walk = (d: number[], from: number) => {
    if (d.length === 6) {
      if (d.reduce((a, b) => a + b, 0) !== 0) return;
      const sd = Math.sqrt(d.reduce((a, b) => a + b * b, 0) / 6);
      const repeated = d.filter((x, i) => d.indexOf(x) !== i);
      if (Number.isInteger(sd) && repeated.length === 1 && repeated[0] !== 0) RAW.push({ d, sd, mode: repeated[0] as number });
      return;
    }
    for (let x = from; x <= 9; x++) walk([...d, x], x);
  };
  walk([], -9);
}

export const pearsonRawTemplate: Template<McqQuestion> = {
  ...mcqMeta('pearson-from-raw-figures', 'c3', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const { d, sd, mode } = rng.pick(RAW);
    const mean = rng.int(12, 30);
    const xs = d.map((x) => mean + x);
    const sk = roundSafe(-mode / sd, 2);
    if (sk === null || Math.abs(sk) > 1.5) return null;
    const sorted = [...xs].sort((a, b) => a - b);
    const median = ((sorted[2] as number) + (sorted[3] as number)) / 2;
    const sample = Math.sqrt((6 * sd * sd) / 5);
    const about = rng.pick(['orders taken by a stall on six days', 'patients seen by a clinic on six days', 'bags sold by a shop in six weeks', 'calls made by six agents', 'saplings planted by six teams']);
    return figureMcq(rng, {
      prompt: rich(`The ${about} are ${rng.shuffle(xs).join(', ')}. ${person(rng)} finds Karl Pearson’s coefficient of skewness from them. What should it be?`),
      conventions: [WITH_MODE, SD_N, DP2],
      hints: ['Find the mean, the value that comes twice, and the standard deviation.', 'Coefficient = (mean − mode) ÷ standard deviation.'],
      working: [
        { title: 'Averages', text: `Mean = ${6 * mean} ÷ 6 = ${mean}; mode = ${mean + mode}` },
        { title: 'Standard deviation', text: `Σ(x − mean)² = ${6 * sd * sd}, so √(${6 * sd * sd} ÷ 6) = ${sd}` },
        { title: 'Coefficient', text: `(${mean} − ${mean + mode}) ÷ ${sd} = ${signed(sk)}` },
      ],
      explanation: `The mean is ${mean}, the mode ${mean + mode} and the standard deviation ${sd}, so the coefficient is ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(-sk, FLIP_MODE, FLIP_WHY, true),
        err(-mode / sample, 'Divided the squared deviations by 5 instead of 6.', 'Here the standard deviation divides by the number of observations.'),
        err((3 * (mean - median)) / sd, 'Used the median form.', 'The mode is clear here, and the question asks for the form based on the mode.'),
        err(-mode / (sd * sd), 'Divided by the variance.', 'Take the square root of the variance before dividing.'),
        err((mode * -3) / sd, 'Multiplied by 3.', 'The 3 belongs to the form that uses the median.'),
      ],
      format: COEFFICIENT,
    });
  }),
  verify(q) {
    const xs = (/are ([\d, ]+)\./.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number);
    const n = xs.length;
    const mean = xs.reduce((a, b) => a + b, 0) / n;
    const mode = xs.find((x, i) => xs.indexOf(x) !== i) ?? NaN;
    return showsSigned(q, (mean - mode) / Math.sqrt(xs.reduce((a, x) => a + x * x, 0) / n - mean * mean));
  },
};
