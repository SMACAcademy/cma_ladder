/**
 * Q28 working back from a coefficient (c6): the mode, the standard deviation, the median by Bowley's
 * formula, a missing quartile, and averages when the coefficient of variation is known. Each verify
 * puts the answer back into the coefficient.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { BOWLEY, SCENES, WITH_MEDIAN, WITH_MODE, after, answerText, coefficient, err, figureMcq, less, mcqMeta, near, plain, signed, signedNumber, wholeIn, withRetries, type McqBody } from './Q28.shared';

const CV = 'Coefficient of variation = standard deviation ÷ mean × 100.';
const whole = (n: number) => near(n, Math.round(n));
const own = (q: McqQuestion) => signedNumber(answerText(q));

// ---------------------------------------------------------------- the mode or the median

export const averageFromCoefficientTemplate: Template<McqQuestion> = {
  ...mcqMeta('average-from-coefficient', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const sd = rng.pick(s.sds);
    const mean = rng.int(s.lo, s.hi);
    const k = coefficient(rng);
    const median = rng.bool();
    const gap = k * sd;
    const step = median ? gap / 3 : gap;
    if (!whole(step) || Math.abs(step) < 1) return null;
    const word = median ? 'median' : 'mode';
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the mean is ${s.show(mean)}, the standard deviation is ${s.show(sd)} and Karl Pearson’s coefficient of skewness is ${signed(k)}. What is the ${word}?`),
      conventions: [median ? WITH_MEDIAN : WITH_MODE],
      hints: [median ? '3 × (mean − median) = coefficient × standard deviation.' : 'Mean − mode = coefficient × standard deviation.', `A ${k > 0 ? 'positive' : 'negative'} coefficient puts the ${word} ${k > 0 ? 'below' : 'above'} the mean.`],
      working: [
        { title: 'Coefficient × SD', text: `${signed(k)} × ${plain(sd)} = ${plain(gap)}` },
        { title: `Mean − ${word}`, text: median ? `${plain(gap)} ÷ 3 = ${plain(step)}` : plain(step) },
        { title: word === 'mode' ? 'Mode' : 'Median', text: `${less(mean, step)} = ${s.show(Math.round(mean - step))}` },
      ],
      explanation: `The mean is ${plain(Math.abs(step))} ${k > 0 ? 'above' : 'below'} the ${word}, so the ${word} is ${s.show(Math.round(mean - step))}.`,
      answer: Math.round(mean - step),
      errors: [
        err(Math.round(mean + step), `Placed the ${word} on the wrong side of the mean.`, `Mean − ${word} has the sign of the coefficient.`, true),
        median ? err(mean - gap, 'Did not divide by 3.', '3 × (mean − median) equals coefficient × standard deviation.') : err(mean - gap / 3, 'Divided by 3.', 'The 3 belongs to the form that uses the median.'),
        median ? err(mean + gap, 'Did not divide by 3 and placed the median on the wrong side.', 'Mean − median = coefficient × standard deviation ÷ 3.') : err(mean + gap / 3, 'Divided by 3 and placed the mode on the wrong side.', 'Mean − mode = coefficient × standard deviation.'),
        err(mean - 3 * gap, 'Multiplied the difference by 3.', median ? 'Dividing the product by 3 gives mean − median.' : 'The form based on the mode has no 3.'),
        err(mean + 3 * gap, 'Multiplied the difference by 3 and added it to the mean.', `The ${word} is the mean less the difference, and the difference is not multiplied by 3.`),
      ],
      format: wholeIn(s),
    });
  }, 40),
  verify(q) {
    const median = /What is the median\?/.test(q.prompt.text);
    const sk = ((median ? 3 : 1) * (after(q, 'mean is ') - own(q))) / after(q, 'standard deviation is ');
    return near(sk, after(q, 'coefficient of skewness is '));
  },
};

// ---------------------------------------------------------------- the standard deviation

export const sdFromCoefficientTemplate: Template<McqQuestion> = {
  ...mcqMeta('sd-from-coefficient', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const sd = rng.pick(s.sds);
    const mean = rng.int(s.lo, s.hi);
    const k = coefficient(rng);
    const gap = k * sd;
    const median = rng.bool();
    const step = median ? gap / 3 : gap;
    if (!whole(step)) return null;
    const word = median ? 'median' : 'mode';
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the mean is ${s.show(mean)}, the ${word} is ${s.show(Math.round(mean - step))} and Karl Pearson’s coefficient of skewness is ${signed(k)}. Find the standard deviation.`),
      conventions: [median ? WITH_MEDIAN : WITH_MODE],
      hints: [median ? 'Standard deviation = 3 × (mean − median) ÷ coefficient.' : 'Standard deviation = (mean − mode) ÷ coefficient.'],
      working: [
        { title: 'Numerator', text: median ? `3 × (${plain(mean)} − ${plain(mean - step)}) = ${plain(gap)}` : `${plain(mean)} − ${plain(mean - step)} = ${plain(gap)}` },
        { title: 'Standard deviation', text: `${plain(gap)} ÷ ${k < 0 ? `(${signed(k)})` : signed(k)} = ${s.show(sd)}` },
      ],
      explanation: `The numerator ${plain(gap)} is ${signed(k)} times the standard deviation, which is therefore ${s.show(sd)}.`,
      answer: sd,
      errors: [
        median ? err(sd / 3, 'Left out the 3.', 'The form based on the median has 3 × (mean − median) on top.', true) : err(3 * sd, 'Multiplied the difference by 3.', 'The 3 belongs to the form that uses the median.', true),
        err(sd * sd, 'Squared the result.', 'That is the variance; the formula gives the standard deviation directly.'),
        err(Math.abs(gap), 'Stopped at the numerator and dropped any minus sign.', 'The numerator is the coefficient times the standard deviation, so it is still to be divided by the coefficient.'),
        err(Math.abs(gap * k), 'Multiplied the numerator by the coefficient instead of dividing.', 'Coefficient = numerator ÷ standard deviation, so standard deviation = numerator ÷ coefficient.'),
        median ? err(3 * sd, 'Multiplied by 3 twice.', 'The 3 is used once.') : err(sd / 3, 'Divided the difference by 3.', 'The form based on the mode has no 3.'),
      ],
      format: wholeIn(s),
    });
  }, 40),
  verify(q) {
    const median = /based on the median/.test(q.conventions.join(' '));
    const gap = after(q, 'mean is ') - after(q, median ? 'median is ' : 'mode is ');
    return near(own(q) * after(q, 'coefficient of skewness is '), (median ? 3 : 1) * gap);
  },
};

// ---------------------------------------------------------------- the median by Bowley's formula

export const medianFromBowleyTemplate: Template<McqQuestion> = {
  ...mcqMeta('median-from-bowley', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const k = coefficient(rng, 2, 12);
    const range = 2 * rng.pick(s.sds) * rng.pick([1, 1.5]);
    const a = rng.int(s.lo, s.hi) - Math.round(range / 2);
    const b = a + range;
    const m = (a + b - k * range) / 2;
    if (!whole(m) || !whole((a + b) / 2)) return null;
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the quartiles are Q₁ = ${s.show(a)} and Q₃ = ${s.show(b)}, and Bowley’s coefficient of skewness is ${signed(k)}. What is the median?`),
      conventions: [BOWLEY],
      hints: ['2 × median = Q₃ + Q₁ − coefficient × (Q₃ − Q₁).'],
      working: [
        { title: 'Coefficient × range', text: `${signed(k)} × ${plain(range)} = ${plain(k * range)}` },
        { title: 'Twice the median', text: `${less(a + b, k * range)} = ${plain(2 * m)}` },
        { title: 'Median', text: s.show(Math.round(m)) },
      ],
      explanation: `Twice the median is ${plain(2 * m)}, so the median is ${s.show(Math.round(m))}, nearer to the ${k > 0 ? 'lower' : 'upper'} quartile.`,
      answer: Math.round(m),
      errors: [
        err((a + b + k * range) / 2, 'Added the product in place of taking it away.', 'Positive skewness puts the median nearer to Q₁, below the midpoint of the quartiles.', true),
        err((a + b) / 2, 'Took the midpoint of the quartiles.', 'The median is midway only when the coefficient is zero.'),
        err((a + b) / 2 - k * range, 'Took the whole product away from the midpoint of the quartiles.', 'The equation gives twice the median, so the product is halved as well.'),
        err((a + b) / 2 + k * range, 'Added the whole product to the midpoint of the quartiles.', 'The product is subtracted and halved along with Q₃ + Q₁.'),
      ],
      format: wholeIn(s),
    });
  }, 60),
  verify(q) {
    const [a, b, m] = [after(q, 'Q₁ = '), after(q, 'Q₃ = '), own(q)];
    return near((b - m - (m - a)) / (b - a), after(q, 'coefficient of skewness is '));
  },
};

// ---------------------------------------------------------------- a missing quartile

export const quartileFromBowleyTemplate: Template<McqQuestion> = {
  ...mcqMeta('quartile-from-bowley', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const unit = Math.max(1, Math.round(rng.pick(s.sds) / 8));
    const [x, y] = rng.pick([[2, 3], [3, 2], [3, 5], [5, 3], [1, 3], [3, 1], [3, 7], [7, 3], [9, 11], [11, 9], [7, 13], [13, 7], [1, 4], [4, 1]] as const);
    const f = unit * rng.int(1, 4);
    const [below, above] = [x * f, y * f];
    const m = rng.int(s.lo, s.hi);
    if (below + above < 6 || below + above > 3 * Math.max(...s.sds)) return null;
    const k = (above - below) / (above + below);
    if (!near(k * 100, Math.round(k * 100))) return null;
    const upper = rng.bool();
    const given = upper ? m - below : m + above;
    const ans = upper ? m + above : m - below;
    const [name, other] = upper ? ['upper', 'lower'] : ['lower', 'upper'];
    const known = upper ? below : above;
    const dir = upper ? 1 : -1;
    return figureMcq(rng, {
      prompt: rich(`Bowley’s coefficient of skewness for ${s.about} is ${signed(k)}. The median is ${s.show(m)} and the ${other} quartile is ${s.show(given)}. Find the ${name} quartile.`),
      conventions: [BOWLEY],
      hints: ['Let the two distances from the median be L (lower) and U (upper): coefficient = (U − L) ÷ (U + L).', `So U ÷ L = (1 + coefficient) ÷ (1 − coefficient).`],
      working: [
        { title: 'Known distance', text: `${plain(known)}` },
        { title: 'Ratio U ÷ L', text: `${plain(1 + k)} ÷ ${plain(1 - k)}` },
        { title: 'Other distance', text: upper ? `${plain(known)} × ${plain(1 + k)} ÷ ${plain(1 - k)} = ${plain(above)}` : `${plain(known)} × ${plain(1 - k)} ÷ ${plain(1 + k)} = ${plain(below)}` },
        { title: 'Quartile', text: `${plain(m)} ${upper ? '+' : '−'} ${plain(upper ? above : below)} = ${s.show(ans)}` },
      ],
      explanation: `The upper and lower distances are in the ratio ${plain(1 + k)}:${plain(1 - k)}, so the ${name} quartile is ${plain(upper ? above : below)} ${upper ? 'above' : 'below'} the median.`,
      answer: ans,
      errors: [
        err(m + dir * known, 'Took the two quartiles to be equally far from the median.', 'They are equally far only when the coefficient is zero.', true),
        err(m + dir * known * (upper ? (1 - k) / (1 + k) : (1 + k) / (1 - k)), 'Used the ratio of the distances upside down.', 'A positive coefficient means a longer upper distance, a negative one a longer lower distance.'),
        err(m + dir * known * (upper ? 1 + k : 1 - k), 'Changed the known distance by the coefficient itself.', 'The coefficient compares the difference with the total of the two distances, not with one of them.'),
        err(m - dir * (upper ? above : below), `Placed the ${name} quartile on the wrong side of the median.`, `The ${name} quartile lies ${upper ? 'above' : 'below'} the median.`),
      ],
      format: wholeIn(s),
    });
  }, 60),
  verify(q) {
    const upper = /Find the upper quartile/.test(q.prompt.text);
    const [m, g, x] = [after(q, 'The median is '), after(q, upper ? 'lower quartile is ' : 'upper quartile is '), own(q)];
    const [a, b] = upper ? [g, x] : [x, g];
    return near((a + b - 2 * m) / (b - a), after(q, ' is '), 0.0051);
  },
};

// ---------------------------------------------------------------- with the coefficient of variation

export const modeFromCvTemplate: Template<McqQuestion> = {
  ...mcqMeta('average-from-cv', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const cv = rng.pick([10, 12, 15, 16, 20, 25, 30]);
    const mean = rng.int(Math.ceil(s.lo / 5), Math.floor(s.hi / 5)) * 5;
    const sd = (cv * mean) / 100;
    const median = rng.bool();
    const k = coefficient(rng);
    const gap = k * sd;
    const step = median ? gap / 3 : gap;
    if (!whole(step) || Math.abs(step) < 1) return null;
    const word = median ? 'median' : 'mode';
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the mean is ${s.show(mean)}, the coefficient of variation is ${cv}% and Karl Pearson’s coefficient of skewness is ${signed(k)}. Find the ${word}.`),
      conventions: [median ? WITH_MEDIAN : WITH_MODE, CV],
      hints: ['Find the standard deviation from the coefficient of variation.', median ? 'Mean − median = coefficient × standard deviation ÷ 3.' : 'Mean − mode = coefficient × standard deviation.'],
      working: [
        { title: 'Standard deviation', text: `${cv}% of ${plain(mean)} = ${plain(sd)}` },
        { title: `Mean − ${word}`, text: `${signed(k)} × ${plain(sd)}${median ? ' ÷ 3' : ''} = ${plain(step)}` },
        { title: median ? 'Median' : 'Mode', text: `${less(mean, step)} = ${s.show(Math.round(mean - step))}` },
      ],
      explanation: `The standard deviation is ${plain(sd)}, so the ${word} is ${plain(Math.abs(step))} ${k > 0 ? 'below' : 'above'} the mean: ${s.show(Math.round(mean - step))}.`,
      answer: Math.round(mean - step),
      errors: [
        err(Math.round(mean + step), `Placed the ${word} on the wrong side of the mean.`, `Mean − ${word} has the sign of the coefficient of skewness.`, true),
        err(mean - (k * cv) / (median ? 3 : 1), 'Used the coefficient of variation as the standard deviation.', 'The coefficient of variation is a percentage of the mean.'),
        median ? err(mean - gap, 'Did not divide by 3.', '3 × (mean − median) equals coefficient × standard deviation.') : err(mean - 3 * gap, 'Multiplied the difference by 3.', 'The 3 belongs to the form that uses the median.'),
        median ? err(mean + gap, 'Did not divide by 3 and placed the median on the wrong side.', 'Mean − median = coefficient × standard deviation ÷ 3.') : err(mean + gap / 3, 'Divided by 3 and placed the mode on the wrong side.', 'Mean − mode = coefficient × standard deviation.'),
      ],
      format: wholeIn(s),
    });
  }, 60),
  verify(q) {
    const mean = after(q, 'mean is ');
    const sd = (after(q, 'coefficient of variation is ') * mean) / 100;
    return near(((/Find the median/.test(q.prompt.text) ? 3 : 1) * (mean - own(q))) / sd, after(q, 'coefficient of skewness is '));
  },
};

// ---------------------------------------------------------------- the mean from the mode and the CV

export const meanFromCvTemplate: Template<McqQuestion> = {
  ...mcqMeta('mean-from-cv', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const cv = rng.pick([10, 20, 25, 30, 40]);
    const k = coefficient(rng);
    const mean = rng.int(Math.ceil(s.lo / 5), Math.floor(s.hi / 5)) * 5;
    const mode = mean * (1 - (k * cv) / 100);
    if (!whole(mode) || Math.abs(k * cv) < 4) return null;
    const share = (k * cv) / 100;
    /** Up to four decimals, which is exact here. */
    const exact = (n: number) => String(Number(toDecimals(n, 4))).replace('-', '−');
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the mode is ${s.show(Math.round(mode))}, the coefficient of variation is ${cv}% and Karl Pearson’s coefficient of skewness is ${signed(k)}. Find the mean.`),
      conventions: [WITH_MODE, CV],
      hints: [`Write the standard deviation as ${plain(cv / 100)} × mean.`, 'Then mean − mode = coefficient × standard deviation has only the mean unknown.'],
      working: [
        { title: 'Mean − mode', text: `${signed(k)} × ${plain(cv / 100)} × mean = ${exact(share)} × mean` },
        { title: 'Mode', text: `(1 − ${share < 0 ? `(${exact(share)})` : exact(share)}) × mean = ${exact(1 - share)} × mean` },
        { title: 'Mean', text: `${plain(Math.round(mode))} ÷ ${exact(1 - share)} = ${s.show(mean)}` },
      ],
      explanation: `The mode is ${exact(1 - share)} times the mean, so the mean is ${s.show(mean)}.`,
      answer: mean,
      errors: [
        err(mode * (1 - share), 'Moved from the mode in the wrong direction.', 'Mean − mode has the sign of the coefficient, so the mean lies on the other side of the mode.', true),
        err(mode + k * cv, 'Used the coefficient of variation as the standard deviation.', 'The coefficient of variation is a percentage of the mean.'),
        err(mode / (1 - share / 3), 'Used the form with the 3.', 'The question gives the mode, and that form has no 3.'),
        err(mode - k * cv, 'Used the coefficient of variation as the standard deviation and moved in the wrong direction.', 'The coefficient of variation is a percentage of the mean, and mean − mode has the sign of the coefficient.'),
        err(mode / (1 - 3 * share), 'Multiplied the difference by 3.', 'The 3 belongs to the form that uses the median.'),
      ],
      format: wholeIn(s),
    });
  }, 60),
  verify(q) {
    const mean = own(q);
    const sd = (after(q, 'coefficient of variation is ') * mean) / 100;
    return near((mean - after(q, 'mode is ')) / sd, after(q, 'coefficient of skewness is '));
  },
};
