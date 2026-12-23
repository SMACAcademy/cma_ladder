/**
 * Q28 Bowley's coefficient (c5): from the quartiles, from a raw list, from the quartile deviation
 * and from a frequency table. Each verify works with the two quartile distances.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { BOWLEY, COEFFICIENT, DP2, SCENES, after, err, figureMcq, mcqMeta, plain, roundSafe, showsSigned, signed, withRetries, type McqBody } from './Q28.shared';

const ITEMS = 'Q₁ and Q₃ are the (N + 1)/4-th and 3(N + 1)/4-th values in order of size.';
const bowley = (a: number, m: number, b: number) => (b + a - 2 * m) / (b - a);
const signSlip = (sk: number) => err(-sk, 'Took the quartiles away from twice the median.', 'The numerator is Q₃ + Q₁ − 2 × median, so a median nearer to Q₁ gives a positive coefficient.');
const sumSlip = (a: number, m: number, b: number) => err((b + a - 2 * m) / (b + a), 'Divided by the sum of the quartiles.', 'The divisor is Q₃ − Q₁, the interquartile range.');
const halfSlip = (a: number, m: number, b: number) => err((b + a - 2 * m) / ((b - a) / 2), 'Divided by the quartile deviation.', 'The divisor is the whole interquartile range, Q₃ − Q₁, not half of it.');
const singleSlip = (a: number, m: number, b: number) => err((b - m) / (b - a), 'Used only the distance from the median to the upper quartile.', 'The numerator is the upper distance less the lower distance.');

// ---------------------------------------------------------------- the quartiles are given

export const bowleyTemplate: Template<McqQuestion> = {
  ...mcqMeta('bowley-from-quartiles', 'c5', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SCENES);
    const unit = Math.max(1, Math.round(rng.pick(s.sds) / 8));
    const [below, above] = [unit * rng.int(3, 12), unit * rng.int(3, 12)];
    const m = rng.int(s.lo, s.hi);
    const [a, b] = [m - below, m + above];
    const sk = roundSafe(bowley(a, m, b), 2);
    if (sk === null || Math.abs(sk) < 0.05) return null;
    return figureMcq(rng, {
      prompt: rich(`For ${s.about}, the lower quartile is ${s.show(a)}, the median is ${s.show(m)} and the upper quartile is ${s.show(b)}. What is Bowley’s coefficient of skewness?`),
      conventions: [BOWLEY, DP2],
      hints: ['Coefficient = (Q₃ + Q₁ − 2 × median) ÷ (Q₃ − Q₁).'],
      working: [{ title: 'Coefficient', text: `(${plain(b)} + ${plain(a)} − ${plain(2 * m)}) ÷ (${plain(b)} − ${plain(a)}) = ${plain(a + b - 2 * m)} ÷ ${plain(b - a)} = ${signed(sk)}` }],
      explanation: `The upper distance is ${plain(above)} and the lower ${plain(below)}: their difference over their total is ${signed(sk)}.`,
      answer: sk,
      errors: [{ ...signSlip(sk), key: true }, halfSlip(a, m, b), singleSlip(a, m, b), sumSlip(a, m, b)],
      format: COEFFICIENT,
    });
  }),
  verify(q) {
    const [a, m, b] = [after(q, 'lower quartile is '), after(q, 'median is '), after(q, 'upper quartile is ')];
    return showsSigned(q, (b - m - (m - a)) / (b - m + (m - a)));
  },
};

// ---------------------------------------------------------------- from a short list

export const bowleyListTemplate: Template<McqQuestion> = {
  ...mcqMeta('bowley-from-a-list', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const n = rng.pick([7, 11]);
    const k = (n + 1) / 4;
    let x = rng.int(8, 30);
    const sorted = Array.from({ length: n }, () => (x += rng.int(1, 6)));
    const at = (list: number[], i: number) => list[i - 1] as number;
    const [a, m, b] = [at(sorted, k), at(sorted, 2 * k), at(sorted, 3 * k)];
    const xs = rng.shuffle(sorted);
    const raw = bowley(at(xs, k), at(xs, 2 * k), at(xs, 3 * k));
    const sk = roundSafe(bowley(a, m, b), 2);
    if (sk === null || Math.abs(sk) < 0.05 || !(Math.abs(raw) <= 1)) return null;
    const about = rng.pick(['kilometres run by the vans of a depot', 'litres sold by the booths of a dairy', 'files cleared by the clerks of an office', 'saplings sold by the nurseries of a town', 'meals served by the messes of a campus']);
    return figureMcq(rng, {
      prompt: rich(`The ${about} on one day are ${xs.join(', ')}. Find Bowley’s coefficient of skewness.`),
      conventions: [BOWLEY, ITEMS, DP2],
      hints: ['Arrange the figures in order of size first.', `With ${n} values, Q₁, the median and Q₃ are the ${k === 2 ? '2nd, 4th and 6th' : '3rd, 6th and 9th'}.`],
      working: [
        { title: 'In order', text: sorted.join(', ') },
        { title: 'Quartiles', text: `Q₁ = ${a}, median = ${m}, Q₃ = ${b}` },
        { title: 'Coefficient', text: `(${b} + ${a} − ${2 * m}) ÷ (${b} − ${a}) = ${plain(a + b - 2 * m)} ÷ ${b - a} = ${signed(sk)}` },
      ],
      explanation: `In order, Q₁ = ${a}, the median = ${m} and Q₃ = ${b}, which gives ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(raw, 'Took the quartiles from the list as printed, without arranging it.', 'Quartiles are positions in the ordered list.', true),
        signSlip(sk),
        halfSlip(a, m, b),
        singleSlip(a, m, b),
      ],
      format: COEFFICIENT,
    });
  }, 40),
  verify(q) {
    const xs = (/are ([\d, ]+)\./.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number).sort((a, b) => a - b);
    const k = (xs.length + 1) / 4;
    const [a = NaN, m = NaN, b = NaN] = [xs[k - 1], xs[2 * k - 1], xs[3 * k - 1]];
    return showsSigned(q, (b - m - (m - a)) / (b - a));
  },
};

// ---------------------------------------------------------------- from the quartile deviation

export const bowleyQdTemplate: Template<McqQuestion> = {
  ...mcqMeta('bowley-from-quartile-deviation', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const qd = rng.int(5, 20);
    const m = rng.int(40, 90);
    const lean = (rng.bool() ? 1 : -1) * rng.int(1, 16);
    const sum = 2 * m + lean;
    const sk = roundSafe(lean / (2 * qd), 2);
    if (sk === null || Math.abs(sk) > 0.8 || Math.abs(sk) < 0.05) return null;
    const about = rng.pick(['rents in a colony (in hundreds of rupees)', 'daily wages in a workshop (in tens of rupees)', 'marks in an entrance test', 'pulse rates at a health camp', 'speeds noted on a highway (km/h)']);
    return figureMcq(rng, {
      prompt: rich(`For ${about}, the two quartiles add up to ${sum}, the quartile deviation is ${qd} and the median is ${m}. Find Bowley’s coefficient of skewness.`),
      conventions: [BOWLEY, DP2],
      hints: ['Quartile deviation = (Q₃ − Q₁) ÷ 2, so Q₃ − Q₁ is twice the figure given.'],
      working: [
        { title: 'Q₃ − Q₁', text: `2 × ${qd} = ${2 * qd}` },
        { title: 'Coefficient', text: `(${sum} − 2 × ${m}) ÷ ${2 * qd} = ${plain(lean)} ÷ ${2 * qd} = ${signed(sk)}` },
      ],
      explanation: `The interquartile range is ${2 * qd}, so the coefficient is ${plain(lean)} ÷ ${2 * qd} = ${signed(sk)}.`,
      answer: sk,
      errors: [
        err(lean / qd, 'Divided by the quartile deviation.', 'The divisor is Q₃ − Q₁, which is twice the quartile deviation.', true),
        signSlip(sk),
        err(-lean / qd, 'Took the quartiles away from twice the median and divided by the quartile deviation.', 'The numerator is Q₃ + Q₁ − 2 × median and the divisor is Q₃ − Q₁.'),
        err(lean / (4 * qd), 'Doubled the quartile deviation twice.', 'Q₃ − Q₁ is twice the quartile deviation, not four times.'),
      ],
      format: COEFFICIENT,
    });
  }),
  verify(q) {
    const [sum, qd, m] = [after(q, 'add up to '), after(q, 'quartile deviation is '), after(q, 'median is ')];
    const [a, b] = [sum / 2 - qd, sum / 2 + qd];
    return showsSigned(q, (b - m - (m - a)) / (b - a));
  },
};

// ---------------------------------------------------------------- from a frequency table

export const bowleyTableTemplate: Template<McqQuestion> = {
  ...mcqMeta('bowley-from-frequency-table', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const step = rng.pick([1, 2, 5]);
    const first = step * rng.int(2, 8);
    const xs = Array.from({ length: 7 }, (_, i) => first + step * i);
    const fs = xs.map(() => rng.int(2, 14));
    const N = fs.reduce((p, c) => p + c, 0);
    if ((N + 1) % 4 !== 0) return null;
    const cum = fs.map((_, i) => fs.slice(0, i + 1).reduce((p, c) => p + c, 0));
    const item = (i: number) => xs[cum.findIndex((c) => c >= i)] as number;
    const k = (N + 1) / 4;
    const [a, m, b] = [item(k), item(2 * k), item(3 * k)];
    const sk = b > a ? roundSafe(bowley(a, m, b), 2) : null;
    const top = xs[fs.indexOf(Math.max(...fs))] as number;
    if (sk === null || sk === 0 || Math.abs(sk) === 1) return null;
    const [head, who] = rng.pick([['Rooms cleaned', 'Workers'], ['Units sold', 'Days'], ['Items packed', 'Trainees'], ['Marks', 'Students'], ['Visits', 'Members']] as const);
    return figureMcq(rng, {
      prompt: rich(`Find Bowley’s coefficient of skewness for the ${N} ${who.toLowerCase()} in this table.`, [table([head, ...xs.map(String)], [[who, ...fs.map(String)]])]),
      conventions: [BOWLEY, ITEMS, DP2],
      hints: ['Add up the frequencies step by step to find the quartile items.', `Here (N + 1)/4 = ${k}.`],
      working: [
        { title: 'Running totals', text: cum.join(', ') },
        { title: 'Quartiles', text: `Items ${k}, ${2 * k} and ${3 * k} are ${a}, ${m} and ${b}` },
        { title: 'Coefficient', text: `(${b} + ${a} − ${2 * m}) ÷ (${b} − ${a}) = ${plain(a + b - 2 * m)} ÷ ${b - a} = ${signed(sk)}` },
      ],
      explanation: `Q₁ = ${a}, the median = ${m} and Q₃ = ${b}, so the coefficient is ${signed(sk)}.`,
      answer: sk,
      errors: [
        { ...signSlip(sk), key: true },
        halfSlip(a, m, b),
        singleSlip(a, m, b),
        err((b + a - 2 * top) / (b - a), 'Used the value with the highest frequency in place of the median.', 'Bowley’s coefficient needs the median, the middle item by running totals.'),
      ],
      format: COEFFICIENT,
    });
  }, 80),
  verify(q) {
    const t = q.prompt.tables?.[0];
    // Write out every observation and read the quartile items from the list.
    const list = (t?.head ?? []).slice(1).flatMap((x, i) => Array.from({ length: Number(t?.rows[0]?.[i + 1]) }, () => Number(x)));
    const k = (list.length + 1) / 4;
    const [a = NaN, m = NaN, b = NaN] = [list[k - 1], list[2 * k - 1], list[3 * k - 1]];
    return showsSigned(q, (b - m - (m - a)) / (b - a));
  },
};
