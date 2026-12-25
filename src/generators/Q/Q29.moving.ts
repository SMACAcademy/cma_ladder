/**
 * Q29 moving averages: an odd period (c3), an even period with centring (c4), weights (c5), and the
 * trend with the short-term fluctuations around it (c6). Each verify reads the printed table or
 * figures and works by totals or by weights on the single figures.
 */
import { toDecimals } from '@/engine/math/round';
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Rng } from '../rng';
import type { Template } from '../api';
import {
  ADDITIVE,
  CENTRED,
  DP2,
  MIDDLE,
  SERIES,
  after,
  answerText,
  err,
  figure,
  figureMcq,
  firstYear,
  mcqMeta,
  meanOf,
  near,
  person,
  plain,
  roundSafe,
  seriesOf,
  showsSigned,
  signedNumber,
  span,
  textMcq,
  total,
  wander,
  withRetries,
  yearAsked,
  type McqBody,
} from './Q29.shared';

const yearly = (head: string, y0: number, xs: (number | string)[]) => table(['Year', head], xs.map((x, i) => [String(y0 + i), String(x)]));
const list = (xs: number[]) => xs.join(' + ');

type Slip = CommonError<number>;

/**
 * The key slip and two others for options that are small whole numbers. How many of the two lie below
 * the answer is drawn first, so the answer does not always take the same place among the figures.
 */
function spread(rng: Rng, answer: number, key: Slip, others: Slip[], show: (n: number) => string = String): CommonError<string>[] {
  const seen = new Set([answer, key.value]);
  const usable = others.filter((e) => e.value > 0 && !seen.has(e.value) && seen.add(e.value));
  const below = rng.shuffle(usable.filter((e) => e.value < answer));
  const above = rng.shuffle(usable.filter((e) => e.value > answer));
  const takes = [0, 1, 2].filter((n) => n <= below.length && 2 - n <= above.length);
  if (takes.length === 0) return [];
  const n = rng.pick(takes);
  return [key, ...below.slice(0, n), ...above.slice(0, 2 - n)].map((e) => ({ ...e, value: show(e.value) }));
}

// ---------------------------------------------------------------- c3: a value from the table

export const oddAverageTemplate: Template<McqQuestion> = {
  ...mcqMeta('odd-moving-average', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SERIES);
    const k = rng.pick([3, 5]);
    const n = k + 3;
    const xs = wander(rng, s, n);
    const y0 = firstYear(rng);
    const half = (k - 1) / 2;
    const at = rng.int(k - 1, n - 1 - half);
    const own = xs.slice(at - half, at + half + 1);
    const back = xs.slice(at - k + 1, at + 1);
    const answer = roundSafe(meanOf(own), 2);
    if (answer === null) return null;
    return figureMcq(rng, {
      prompt: rich(`From the table, find the ${k}-year moving average for ${y0 + at}.`, [yearly(s.head, y0, xs)]),
      conventions: [MIDDLE, DP2],
      hints: [`${y0 + at} must be the middle year: take ${half} ${half === 1 ? 'year' : 'years'} on each side of it.`],
      working: [
        { title: 'Years used', text: `${y0 + at - half} to ${y0 + at + half}` },
        { title: 'Moving average', text: `(${list(own)}) ÷ ${k} = ${total(own)} ÷ ${k} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The ${k} years with ${y0 + at} in the middle add up to ${total(own)}, so the average is ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(meanOf(back), `Averaged the ${k} years that end in ${y0 + at}.`, `The average is set against the middle year, so ${y0 + at} needs years on both sides.`, true),
        err(total(own) / (k + 1), `Divided the total of ${k} years by ${k + 1}.`, `${k} figures are added, so the divisor is ${k}.`),
        err(total(own) / (k - 1), `Divided the total of ${k} years by ${k - 1}.`, `${k} figures are added, so the divisor is ${k}.`),
        err((total(own) - (xs[at] as number)) / (k - 1), `Left the figure of ${y0 + at} itself out of the average.`, 'The middle year belongs to its own moving average.'),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const k = after(q, 'find the ');
    const [m, y] = [seriesOf(q), yearAsked(q)];
    return showsSigned(q, total(span(m, y - (k - 1) / 2, y + (k - 1) / 2)) / k);
  },
};

// ---------------------------------------------------------------- c3: how many averages

export const howManyTemplate: Template<McqQuestion> = {
  ...mcqMeta('how-many-averages', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([3, 5, 7, 9]);
    const n = rng.int(k + 5, 26);
    const lost = rng.bool();
    const y0 = rng.int(1992, 2000);
    const what = rng.pick(['sales', 'rainfall', 'output', 'exports', 'admissions']);
    return textMcq(rng, {
      prompt: rich(`Yearly figures of ${what} are available for the ${n} years from ${y0} to ${y0 + n - 1}. ${lost ? `If ${k}-year moving averages are found, how many years in all are left without a trend value?` : `How many ${k}-year moving averages can be found from them?`}`),
      conventions: [MIDDLE],
      hints: [`The first average is set against the ${(k + 1) / 2}${k === 3 ? 'nd' : k === 5 ? 'rd' : 'th'} year.`],
      working: [{ title: lost ? 'Years lost' : 'Averages', text: lost ? `${(k - 1) / 2} at the start + ${(k - 1) / 2} at the end = ${k - 1}` : `${n} − ${k} + 1 = ${n - k + 1}` }],
      explanation: lost ? `The first and ${k === 3 ? 'the last year' : `last ${(k - 1) / 2} years`} cannot be the middle of ${k} years, so ${k - 1} years have no trend value.` : `Each average needs ${k} years; the last one starts in year ${n - k + 1}, so there are ${n - k + 1} averages.`,
      correct: String(lost ? k - 1 : n - k + 1),
      errors: lost
        ? spread(
            rng,
            k - 1,
            err(k, 'Took a whole period to be lost.', 'The middle year of the first and of the last period does get a value.', true),
            [
              err((k - 1) / 2, 'Counted the years lost at one end only.', 'Years are lost at the start and at the end.'),
              err(2, 'Took one year to be lost at each end, whatever the period.', `Half of ${k - 1} years are lost at each end, so a longer period loses more.`),
              err(2 * (k - 1), `Took ${k - 1} years to be lost at each end.`, `${k - 1} years are lost in all, half of them at each end.`),
              err(n - k + 1, 'Gave the number of moving averages.', 'The question asks for the years that get none.'),
            ],
          )
        : spread(
            rng,
            n - k + 1,
            err(n - k, 'Took the period away from the number of years and left out the 1.', 'The first average is there before any year is dropped, so add 1.', true),
            [
              err(n - k - 1, 'Took away the 1 instead of adding it.', `The first period ends in year ${k}, so years ${k} to ${n} each close one period.`),
              err(k - 1, 'Gave the number of years without an average.', 'The question asks how many averages there are.'),
              err(n - (k - 1) / 2, 'Allowed for the years lost at one end only.', 'Years are lost at both ends.'),
              err(n, 'Took every year to get an average.', `The first and ${k === 3 ? 'the last year' : `last ${(k - 1) / 2} years`} are not the middle of any period.`),
            ],
          ),
    });
  }),
  verify(q) {
    const n = after(q, 'for the ');
    const lost = /without a trend value/.test(q.prompt.text);
    const k = after(q, lost ? 'If ' : 'How many ');
    // Slide the period along the years and count.
    let fits = 0;
    for (let i = 0; i + k <= n; i++) fits++;
    return Number(answerText(q)) === (lost ? n - fits : fits);
  },
};

// ---------------------------------------------------------------- c3: the next average

export const nextAverageTemplate: Template<McqQuestion> = {
  ...mcqMeta('next-moving-average', 'c3', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([3, 4, 5]);
    const avg = rng.int(40, 120);
    const old = avg + (rng.bool() ? 1 : -1) * rng.int(4, 20);
    const fresh = avg + (rng.bool() ? 1 : -1) * rng.int(4, 25);
    const answer = roundSafe(avg + (fresh - old) / k, 2);
    if (answer === null || fresh === old) return null;
    const y = firstYear(rng);
    const s = rng.pick(SERIES);
    return figureMcq(rng, {
      prompt: rich(`The mean of a yearly series, ${s.head}, over the ${k} years ${y} to ${y + k - 1} is ${avg}. The figure for ${y} was ${old} and that for ${y + k} is ${fresh}. What is the next ${k}-year moving average?`),
      conventions: [`The next moving average covers ${y + 1} to ${y + k}.`, DP2],
      hints: [`From one average to the next, ${y} drops out and ${y + k} comes in.`],
      working: [
        { title: 'New total', text: `${avg} × ${k} − ${old} + ${fresh} = ${avg * k - old + fresh}` },
        { title: 'Average', text: `${avg * k - old + fresh} ÷ ${k} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The total changes by ${fresh} − ${old}, so the average becomes ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err((avg * k + fresh) / (k + 1), `Added ${y + k} without dropping ${y}.`, `A ${k}-year moving average always covers ${k} years.`, true),
        err(avg + fresh - old, 'Added the whole change to the average.', `The change in the total is spread over ${k} years.`),
        err((avg + fresh) / 2, 'Took the mean of the old average and the new figure.', `The old average stands for ${k} years, not for one.`),
        err(avg - (fresh - old) / k, 'Took the new figure away and put the old one back.', `${y} leaves the total and ${y + k} joins it.`),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const [, k, y, , avg] = (/over the (\d) years (\d+) to (\d+) is (\d+)/.exec(q.prompt.text) ?? []).map(Number) as [number, number, number, number, number];
    const m = [...q.prompt.text.matchAll(/for (\d{4}) (?:was|is) (\d+)/g)].map((x) => Number(x[2]));
    // The remaining k − 1 years keep their total.
    return Number.isFinite(y) && showsSigned(q, (avg * k - (m[0] ?? NaN) + (m[1] ?? NaN)) / k);
  },
};

// ---------------------------------------------------------------- c3: a figure from two averages

export const figureFromAveragesTemplate: Template<McqQuestion> = {
  ...mcqMeta('figure-from-two-averages', 'c3', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([3, 5]);
    const a = rng.int(30, 90);
    const change = (rng.bool() ? 1 : -1) * rng.int(1, 5);
    const b = a + change;
    const first = a + (rng.bool() ? 1 : -1) * rng.int(2, 15);
    const last = first + k * change;
    if (last < 10) return null;
    const y = firstYear(rng);
    const [m1, m2] = [y + (k - 1) / 2, y + (k + 1) / 2];
    const s = rng.pick(SERIES);
    return figureMcq(rng, {
      prompt: rich(`For a yearly series, ${s.head}, the ${k}-year moving averages for ${m1} and ${m2} are ${a} and ${b}. The figure for ${y} is ${first}. What is the figure for ${y + k}?`),
      conventions: [MIDDLE],
      hints: [`The two averages share the years ${y + 1} ${k === 3 ? 'and' : 'to'} ${y + k - 1}.`, `${k} × (second average − first average) = figure for ${y + k} − figure for ${y}.`],
      working: [
        { title: 'Totals', text: `${k} × ${a} = ${k * a} for ${y} to ${y + k - 1}; ${k} × ${b} = ${k * b} for ${y + 1} to ${y + k}` },
        { title: 'Figure', text: `${first} + ${k * b} − ${k * a} = ${last}` },
      ],
      explanation: `The totals differ by ${plain(k * change)}, which is the figure for ${y + k} less that for ${y}. So it is ${last}.`,
      answer: last,
      errors: [
        err(first + change, 'Added the change in the average itself.', `The averages change by one ${k === 3 ? 'third' : 'fifth'} of the change in the total.`, true),
        err(first - k * change, 'Moved in the wrong direction.', `The average ${change > 0 ? 'rises' : 'falls'} only if the figure that joins is ${change > 0 ? 'larger' : 'smaller'} than the one that leaves.`),
        err(b, 'Gave the second moving average.', 'The average is not the figure of a single year.'),
        err(k * b - (k - 1) * a, `Took the ${k - 1} shared years to be at the first average.`, `The shared years add up to ${k * a} − ${first}, not to ${k - 1} times the average.`),
      ],
      format: figure(0),
    });
  }, 40),
  verify(q) {
    const [, k, , , a, b] = (/the (\d)-year moving averages for (\d+) and (\d+) are (\d+) and (\d+)/.exec(q.prompt.text) ?? []).map(Number) as number[];
    const first = Number(/figure for \d{4} is (\d+)/.exec(q.prompt.text)?.[1]);
    const shared = (k ?? NaN) * (a ?? NaN) - first;
    return near((shared + signedNumber(answerText(q))) / (k ?? NaN), b ?? NaN);
  },
};

// ---------------------------------------------------------------- c4: where an average is placed

export const placementTemplate: Template<McqQuestion> = {
  ...mcqMeta('where-an-average-is-placed', 'c4', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([4, 6, 8, 4, 6, 5, 7]);
    const y = firstYear(rng);
    const end = y + k - 1;
    const against = (n: number) => `Against ${n}`;
    const between = (n: number) => `Between ${n} and ${n + 1}`;
    const even = k % 2 === 0;
    const lower = y + k / 2 - 1;
    const mid = y + (k - 1) / 2;
    const yrs = (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`;
    return textMcq(rng, {
      prompt: rich(`${rng.pick(['A moving average', 'A moving total'])} covers the ${k} years from ${y} to ${end}. ${rng.pick(['Where in the table does it belong before any centring?', 'If nothing has been centred yet, where is it placed?'])}`),
      conventions: [MIDDLE],
      hints: [`Count ${even ? `${k / 2} years in from each end` : 'the same number of years in from each end'}.`],
      working: [{ title: 'Middle', text: even ? `${k / 2} years lie up to ${lower} and ${k / 2} from ${lower + 1}` : `${(k - 1) / 2} years lie on each side of ${mid}` }],
      explanation: even ? `An even number of years has no middle year; the middle falls between ${lower} and ${lower + 1}.` : `With ${k} years, ${mid} has ${(k - 1) / 2} years on each side.`,
      correct: even ? between(lower) : against(mid),
      errors: even
        ? [
            err(against(lower + 1), `Counted ${k / 2} years on from ${y}.`, `${lower + 1} has ${k / 2} years before it but only ${k / 2 - 1} after it.`, true),
            err(against(end), 'Placed it against the last year covered.', 'It belongs to the middle of the period, not to its end.'),
            err(against(lower), `Took ${lower} as the middle year.`, `${lower} has ${yrs(k / 2 - 1)} before it and ${k / 2} after it.`),
            err(between(lower - 1), 'Stopped a year too early.', `Only ${yrs(k / 2 - 1)} of the period ${k === 4 ? 'lies' : 'lie'} up to ${lower - 1}; half of the ${k} years must lie on each side.`),
            err(between(lower + 1), 'Went a year too far.', `${k / 2 + 1} years of the period lie up to ${lower + 1}; half of the ${k} years must lie on each side.`),
          ]
        : [
            err(against(end), 'Placed it against the last year covered.', 'It belongs to the middle of the period, not to its end.', true),
            err(between(mid), 'Treated an odd period like an even one.', `${k} years do have a middle year.`),
            err(between(mid - 1), 'Treated an odd period like an even one and stopped a year early.', `${k} years do have a middle year.`),
          ],
    });
  }),
  verify(q) {
    const [, a, b] = (/from (\d+) to (\d+)/.exec(q.prompt.text) ?? []).map(Number);
    const mid = ((a ?? NaN) + (b ?? NaN)) / 2;
    const years = (answerText(q).match(/\d{4}/g) ?? []).map(Number);
    return near(meanOf(years), mid) && years.length === (Number.isInteger(mid) ? 1 : 2);
  },
};

// ---------------------------------------------------------------- c4: centring from two totals

export const centredFromTotalsTemplate: Template<McqQuestion> = {
  ...mcqMeta('centred-from-two-totals', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const quarters = rng.bool();
    const k = quarters ? 4 : rng.pick([4, 6]);
    const t1 = rng.int(120, 400);
    const t2 = t1 + (rng.bool() ? 1 : -1) * rng.int(4, 36);
    const answer = roundSafe((t1 + t2) / (2 * k), 2);
    if (answer === null) return null;
    const y = firstYear(rng);
    const spans = quarters ? [`the four quarters of ${y}`, `the four quarters that start with the second quarter of ${y}`] : [`${y} to ${y + k - 1}`, `${y + 1} to ${y + k}`];
    const place = quarters ? `the third quarter of ${y}` : String(y + k / 2);
    return figureMcq(rng, {
      prompt: rich(`${person(rng)} finds a moving total of ${t1} for ${spans[0]} and of ${t2} for ${spans[1]}. What is the centred ${k}-${quarters ? 'quarter' : 'year'} moving average for ${place}?`),
      conventions: [quarters ? 'A centred moving average is the mean of two neighbouring moving averages, placed against the quarter between them.' : CENTRED, DP2],
      hints: [`Divide each total by ${k}, then take the mean of the two averages.`],
      working: [
        { title: 'Two averages', text: `${t1} ÷ ${k} = ${plain(t1 / k)} and ${t2} ÷ ${k} = ${plain(t2 / k)}` },
        { title: 'Centred', text: `(${t1} + ${t2}) ÷ ${2 * k} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The two totals hold ${2 * k} figures in all, so the centred average is ${t1 + t2} ÷ ${2 * k} = ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err((t1 + t2) / k, `Added the two totals and divided by ${k} only.`, `Two totals of ${k} figures are added, so divide by ${2 * k}.`, true),
        err(t1 / k, 'Stopped at the first moving average.', `It lies half a ${quarters ? 'quarter' : 'year'} too early; average it with the next one.`),
        err(t2 / k, 'Gave the second moving average.', `It lies half a ${quarters ? 'quarter' : 'year'} too late; average it with the one before.`),
        err((t1 + t2) / (2 * k + 1), `Divided by ${2 * k + 1}.`, `The two totals hold ${k} figures each, ${2 * k} in all.`),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const [t1, t2, k] = [after(q, 'moving total of '), after(q, 'and of '), after(q, 'the centred ')];
    return showsSigned(q, t1 / k + (t2 - t1) / (2 * k));
  },
};

// ---------------------------------------------------------------- c4: centred average from a table

function fourYear(rng: Rng) {
  const s = rng.pick(SERIES);
  const xs = wander(rng, s, 6);
  const at = rng.pick([2, 3]);
  const first = xs.slice(at - 2, at + 2);
  const second = xs.slice(at - 1, at + 3);
  return { s, xs, at, first, second, centred: (total(first) + total(second)) / 8, y0: firstYear(rng) };
}

export const centredTableTemplate: Template<McqQuestion> = {
  ...mcqMeta('centred-four-year-average', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const { s, xs, at, first, second, centred, y0 } = fourYear(rng);
    const answer = roundSafe(centred, 2);
    if (answer === null) return null;
    const y = y0 + at;
    return figureMcq(rng, {
      prompt: rich(`Use the table to find the centred 4-year moving average for ${y}.`, [yearly(s.head, y0, xs)]),
      conventions: [CENTRED, DP2],
      hints: [`One 4-year total ends in ${y + 1}, the other in ${y + 2}.`, 'Add the two totals and divide by 8.'],
      working: [
        { title: `${y - 2} to ${y + 1}`, text: `${list(first)} = ${total(first)}` },
        { title: `${y - 1} to ${y + 2}`, text: `${list(second)} = ${total(second)}` },
        { title: 'Centred', text: `(${total(first)} + ${total(second)}) ÷ 8 = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The averages ${plain(total(first) / 4)} and ${plain(total(second) / 4)} lie on either side of ${y}; their mean is ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(total(first) / 4, 'Used the first 4-year average without centring.', `It belongs between ${y - 1} and ${y}, not against ${y}.`, true),
        err(total(second) / 4, 'Used the second 4-year average without centring.', `It belongs between ${y} and ${y + 1}, not against ${y}.`),
        err(meanOf(xs.slice(at - 2, at + 3)), `Took the plain mean of the five years ${y - 2} to ${y + 2}.`, 'In a centred 4-year average the two end years count half as much as the others.'),
        err((total(first) + total(second)) / 9, 'Divided the two totals by 9.', 'Each total holds 4 figures, 8 in all.'),
        err((total(first) + total(second)) / 7, 'Divided the two totals by 7.', 'Each total holds 4 figures, 8 in all.'),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const y = yearAsked(q);
    // Weights 1, 2, 2, 2, 1 on the five years around the one asked.
    const w = [1, 2, 2, 2, 1];
    return showsSigned(q, total(span(seriesOf(q), y - 2, y + 2).map((x, i) => x * (w[i] as number))) / 8);
  },
};

// ---------------------------------------------------------------- c4: a missing figure

export const centredMissingTemplate: Template<McqQuestion> = {
  ...mcqMeta('missing-figure-from-centred-average', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SERIES);
    const xs = wander(rng, s, 5);
    const y0 = firstYear(rng);
    const x = xs[2] as number;
    const [a = 0, b = 0, , d = 0, e = 0] = xs;
    const known = a + 2 * b + 2 * d + e;
    const c = (known + 2 * x) / 8;
    if (!Number.isInteger(c)) return null;
    return figureMcq(rng, {
      prompt: rich(`The centred 4-year moving average for ${y0 + 2} is ${plain(c)}. Find the missing figure x in the table.`, [yearly(s.head, y0, xs.map((v, i) => (i === 2 ? 'x' : v)))]),
      conventions: [CENTRED],
      hints: [`The two 4-year totals add up to 8 × ${plain(c)}.`, 'x, and the years next to it, stand in both totals; the first and last years stand in one.'],
      working: [
        { title: 'Two totals together', text: `8 × ${plain(c)} = ${8 * c}` },
        { title: 'Known part', text: `${a} + 2 × ${b} + 2 × ${d} + ${e} = ${known}` },
        { title: 'x', text: `(${8 * c} − ${known}) ÷ 2 = ${x}` },
      ],
      explanation: `The totals hold ${known} of known figures and x twice, so x = (${8 * c} − ${known}) ÷ 2 = ${x}.`,
      answer: x,
      errors: [
        err(8 * c - known, 'Counted x in one total only.', 'x is in both 4-year totals, so the remainder is 2x.', true),
        err(c, 'Gave the moving average itself.', 'The average is not the figure of the year.'),
        err(5 * c - (a + b + d + e), 'Treated the average as the plain mean of the five years.', 'The first and last years count once and the others twice.'),
        err(4 * c - (a + b + d), 'Treated the average as the mean of the first four years.', 'A centred average draws on two 4-year totals.'),
        err(4 * c - (b + d + e), 'Treated the average as the mean of the last four years.', 'A centred average draws on two 4-year totals.'),
      ],
      format: figure(0),
    });
  }, 100),
  verify(q) {
    const row = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1] === 'x' ? signedNumber(answerText(q)) : r[1]));
    const [a = NaN, b = NaN, x = NaN, d = NaN, e = NaN] = row;
    return near((a + b + x + d) / 4 / 2 + (b + x + d + e) / 4 / 2, after(q, `for ${q.prompt.tables?.[0]?.rows[2]?.[0]} is `));
  },
};

// ---------------------------------------------------------------- c5: weights that add up to 1

const WEIGHTS = [[0.2, 0.3, 0.5], [0.1, 0.3, 0.6], [0.2, 0.2, 0.6], [0.1, 0.4, 0.5], [0.1, 0.2, 0.7]] as const;

export const weightedTemplate: Template<McqQuestion> = {
  ...mcqMeta('weighted-moving-average', 'c5', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const w = rng.pick(WEIGHTS);
    const s = rng.pick(SERIES);
    const xs = wander(rng, s, 3);
    const y = firstYear(rng);
    const dot = (ws: readonly number[]) => total(ws.map((v, i) => v * (xs[i] as number)));
    const answer = dot(w);
    return figureMcq(rng, {
      prompt: rich(`A yearly series, ${s.head}, stood at ${xs[0]} in ${y}, ${xs[1]} in ${y + 1} and ${xs[2]} in ${y + 2}. Find the 3-year weighted moving average with weights ${w[0]}, ${w[1]} and ${w[2]}.`),
      conventions: ['The weights are given from the oldest year to the latest.', DP2],
      hints: ['Multiply each figure by its weight and add. The weights already add up to 1.'],
      working: [{ title: 'Weighted total', text: `${w.map((v, i) => `${v} × ${xs[i]}`).join(' + ')} = ${plain(answer)}` }],
      explanation: `The latest year counts most, with weight ${w[2]}, and the weighted average is ${plain(answer)}.`,
      answer,
      errors: [
        err(meanOf(xs), 'Took the simple mean of the three years.', 'The years do not count equally here; each figure is multiplied by its weight.', true),
        err(dot([...w].reverse()), 'Gave the largest weight to the oldest year.', 'The weights run from the oldest year to the latest.'),
        err(answer / 3, 'Divided the weighted total by 3.', 'The weights add up to 1, so nothing is left to divide by.'),
        err(xs[2] as number, 'Gave the latest figure alone.', 'The earlier years carry weight too.'),
        err(dot([w[1], w[0], w[2]]), 'Exchanged the weights of the first two years.', 'The weights run from the oldest year to the latest.'),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const xs = [...q.prompt.text.matchAll(/(\d+) in 20\d\d/g)].map((m) => Number(m[1]));
    const w = (/weights ([\d.]+), ([\d.]+) and ([\d.]+)\.$/.exec(q.prompt.text) ?? []).slice(1).map((v) => Number(v) * 10);
    return showsSigned(q, total(xs.map((x, i) => x * (w[i] ?? NaN))) / 10);
  },
};

// ---------------------------------------------------------------- c5: weights that do not add up to 1

export const weightRatioTemplate: Template<McqQuestion> = {
  ...mcqMeta('weights-in-a-ratio', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const w = rng.pick([[1, 2, 3], [1, 2, 2], [1, 1, 2], [1, 3, 4], [2, 3, 5], [1, 2, 4], [2, 3, 4]] as const);
    const s = rng.pick(SERIES);
    const xs = wander(rng, s, 5);
    const y0 = firstYear(rng);
    const at = rng.int(2, 4);
    const used = xs.slice(at - 2, at + 1);
    const W = total([...w]);
    const sum = total(used.map((x, i) => x * (w[i] as number)));
    const answer = roundSafe(sum / W, 2);
    if (answer === null) return null;
    const y = y0 + at;
    return figureMcq(rng, {
      prompt: rich(`From the table, find the 3-year weighted moving average of the years ${y - 2} to ${y}, with weights in the ratio ${w.join(':')}.`, [yearly(s.head, y0, xs)]),
      conventions: ['The weights are given from the oldest year to the latest.', DP2],
      hints: [`Divide the weighted total by ${w.join(' + ')}.`],
      working: [
        { title: 'Weighted total', text: `${w.map((v, i) => `${v} × ${used[i]}`).join(' + ')} = ${sum}` },
        { title: 'Average', text: `${sum} ÷ ${W} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The weights add up to ${W}, so the weighted average is ${sum} ÷ ${W} = ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(sum / 3, 'Divided the weighted total by the number of years.', `Divide by the sum of the weights, ${W}.`, true),
        err(meanOf(used), 'Took the simple mean of the three years.', 'Each year must first be multiplied by its weight.'),
        err(total(used.map((x, i) => x * (w[2 - i] as number))) / W, 'Gave the weights in reverse, the largest to the oldest year.', 'The weights run from the oldest year to the latest.'),
        err(sum / (W + 1), `Added the weights up to ${W + 1}.`, `${w.join(' + ')} = ${W}.`),
      ],
      format: figure(2),
    });
  }),
  verify(q) {
    const y = yearAsked(q);
    const w = (/ratio (\d):(\d):(\d)/.exec(q.prompt.text) ?? []).slice(1).map(Number);
    // Repeat each figure as often as its weight and take the simple mean.
    return showsSigned(q, meanOf(span(seriesOf(q), y - 2, y).flatMap((x, i) => Array<number>(w[i] ?? 0).fill(x))));
  },
};

// ---------------------------------------------------------------- c5: the latest figure

export const latestFromWeightedTemplate: Template<McqQuestion> = {
  ...mcqMeta('figure-from-weighted-average', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const w = rng.pick(WEIGHTS);
    const s = rng.pick(SERIES);
    const [a = 0, b = 0, x = 0] = wander(rng, s, 3);
    const avg = w[0] * a + w[1] * b + w[2] * x;
    const rest = w[0] * a + w[1] * b;
    const y = firstYear(rng);
    return figureMcq(rng, {
      prompt: rich(`The 3-year weighted moving average of a series, ${s.head}, for ${y} to ${y + 2} is ${plain(avg)}, with weights ${w[0]}, ${w[1]} and ${w[2]}. The figures for ${y} and ${y + 1} are ${a} and ${b}. What is the figure for ${y + 2}?`),
      conventions: ['The weights are given from the oldest year to the latest.', DP2],
      hints: ['Take the weighted parts of the two known years away from the average, then divide by the last weight.'],
      working: [
        { title: 'Known part', text: `${w[0]} × ${a} + ${w[1]} × ${b} = ${plain(rest)}` },
        { title: 'Figure', text: `(${plain(avg)} − ${plain(rest)}) ÷ ${w[2]} = ${x}` },
      ],
      explanation: `The latest year contributes ${plain(avg - rest)}, which is ${w[2]} of its figure: ${x}.`,
      answer: x,
      errors: [
        err(3 * avg - a - b, 'Treated the average as a simple mean of three years.', 'The years have different weights, so the parts are not equal.', true),
        err(avg - rest, `Did not divide by the weight ${w[2]}.`, `The remainder is ${w[2]} of the figure, not the whole of it.`),
        err((avg - w[1] * a - w[0] * b) / w[2], 'Exchanged the weights of the two known years.', 'The weights run from the oldest year to the latest.'),
        err((avg - w[2] * a - w[1] * b) / w[0], 'Gave the weights in reverse, the largest to the oldest year.', 'The weights run from the oldest year to the latest.'),
      ],
      format: figure(2),
    });
  }, 30),
  verify(q) {
    const t = q.prompt.text;
    const w = (/weights ([\d.]+), ([\d.]+) and ([\d.]+)\. /.exec(t) ?? []).slice(1).map(Number);
    const [, a, b] = (/are (\d+) and (\d+)\./.exec(t) ?? []).map(Number);
    const x = signedNumber(answerText(q));
    return near((w[0] ?? NaN) * (a ?? NaN) + (w[1] ?? NaN) * (b ?? NaN) + (w[2] ?? NaN) * x, Number(/ is ([\d.]+), with/.exec(t)?.[1]));
  },
};

// ---------------------------------------------------------------- c6: one fluctuation

export const fluctuationTemplate: Template<McqQuestion> = {
  ...mcqMeta('fluctuation-from-trend', 'c6', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const trend = rng.step(40, 160, 5);
    const pc = rng.pick([80, 84, 88, 90, 92, 95, 105, 108, 110, 112, 115, 120, 125]);
    const Y = (trend * pc) / 100;
    if (!Number.isInteger(Y * 10)) return null;
    const s = rng.pick(SERIES);
    if (s.head === 'New members' && !Number.isInteger(Y)) return null;
    const y = rng.int(2010, 2022);
    return figureMcq(rng, {
      prompt: rich(`In a series, ${s.head}, the figure for ${y} is ${plain(Y)} and the moving average, taken as the trend, is ${trend}. What is the short-term fluctuation of ${y} as a percentage of the trend?`),
      conventions: ['Use the multiplicative model, in which fluctuation = figure ÷ trend × 100.', DP2],
      hints: ['Divide the figure of the year by its trend value.'],
      working: [{ title: 'Fluctuation', text: `${plain(Y)} ÷ ${trend} × 100 = ${pc}.00%` }],
      explanation: `The figure is ${pc}% of its trend value, that is, ${Math.abs(pc - 100)}% ${pc > 100 ? 'above' : 'below'} it.`,
      answer: pc,
      errors: [
        err((100 * trend) / Y, 'Divided the trend by the figure.', 'The trend is the base, so it goes below the line.', true),
        err(100 + (Y - trend), 'Added the gap itself to 100.', 'The gap is first turned into a percentage of the trend.'),
        err(200 - pc, 'Placed the figure on the wrong side of the trend.', `The figure is ${pc > 100 ? 'above' : 'below'} the trend, so the percentage is ${pc > 100 ? 'above' : 'below'} 100.`),
        err((200 * Y) / (Y + trend), 'Divided the figure by the mean of the figure and the trend.', 'The base is the trend alone.'),
      ],
      format: { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, signed: false, roundingNote: DP2 },
    });
  }),
  verify(q) {
    const Y = Number(/figure for \d{4} is ([\d.]+)/.exec(q.prompt.text)?.[1]);
    const T = after(q, 'as the trend, is ');
    return near((signedNumber(answerText(q)) * T) / 100, Y);
  },
};

// ---------------------------------------------------------------- c6: the period of a cycle

const SHAPES: Record<number, number[][]> = {
  3: [[0, 9, 3], [0, 10, 2]],
  4: [[0, 6, 11, 4], [0, 10, 6, 2]],
  5: [[0, 5, 12, 8, 3], [0, 4, 8, 12, 5]],
  6: [[0, 4, 8, 13, 8, 3], [0, 5, 12, 9, 6, 2]],
  7: [[0, 4, 8, 13, 10, 6, 2], [0, 3, 6, 9, 14, 9, 4]],
};

export const bestPeriodTemplate: Template<McqQuestion> = {
  ...mcqMeta('best-period', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const p = rng.pick([3, 4, 5, 6, 7]);
    const shape = rng.pick(SHAPES[p] as number[][]);
    const shift = rng.int(0, p - 1);
    const base = rng.int(20, 60);
    const n = p <= 4 ? 3 * p + 2 : 2 * p + 4;
    const xs = Array.from({ length: n }, (_, i) => base + i + (shape[(i + shift) % p] as number));
    const y0 = rng.int(1998, 2005);
    const peaks = xs.map((x, i) => (i > 0 && i < n - 1 && x > (xs[i - 1] as number) && x > (xs[i + 1] as number) ? i : -1)).filter((i) => i >= 0);
    const troughs = xs.map((x, i) => (i > 0 && i < n - 1 && x < (xs[i - 1] as number) && x < (xs[i + 1] as number) ? i : -1)).filter((i) => i >= 0);
    if (peaks.length < 2 || peaks.some((v, i) => i > 0 && v - (peaks[i - 1] as number) !== p)) return null;
    if (troughs.some((v, i) => i > 0 && v - (troughs[i - 1] as number) !== p)) return null;
    const [a, b] = [y0 + (peaks[0] as number), y0 + (peaks[1] as number)];
    const s = rng.pick(SERIES);
    const yrs = (m: number) => `${m} years`;
    const fall = (troughs.find((i) => i > (peaks[0] as number)) ?? NaN) - (peaks[0] as number);
    if (!(fall > 1)) return null;
    return textMcq(rng, {
      prompt: rich('The series in the table moves in a regular cycle. Which period should a moving average cover to smooth the cycle out best?', [yearly(s.head, y0, xs)]),
      conventions: ['The best period is the length of one full cycle, from a peak to the next peak.'],
      hints: ['Mark the years that are higher than both of their neighbours.'],
      working: [{ title: 'Peaks', text: `${peaks.map((i) => y0 + i).join(', ')}: ${p} years apart` }],
      explanation: `The peaks come every ${p} years, so averaging over ${p} years takes in one full cycle each time.`,
      correct: yrs(p),
      errors: spread(
        rng,
        p,
        err(p + 1, `Counted both peak years, ${a} and ${b}.`, `From ${a} to ${b} is ${b} − ${a} = ${p} years.`, true),
        [
          err(p - 1, 'Counted only the years lying between two peaks.', `From ${a} to ${b} is ${b} − ${a} = ${p} years.`),
          err(fall, 'Counted from a peak only down to the next low point.', 'That is only the falling part of the cycle; the rise to the next peak belongs to it as well.'),
          err(2 * p, 'Took two cycles as one.', 'One cycle runs from a peak to the very next peak.'),
          err(n, 'Took the whole table as one cycle.', 'The table holds more than one cycle: the peak comes back within it.'),
        ],
        yrs,
      ),
    });
  }, 60),
  verify(q) {
    const xs = [...seriesOf(q).values()];
    const p = signedNumber(answerText(q));
    // After one full cycle each figure has changed by the same amount, the growth of the trend.
    const step = new Set(xs.slice(p).map((x, i) => x - (xs[i] as number)));
    if (step.size !== 1) return false;
    for (let m = 2; m < p; m++) if (new Set(xs.slice(m).map((x, i) => x - (xs[i] as number))).size === 1) return false;
    return true;
  },
};

// ---------------------------------------------------------------- c6: fluctuation from a table

export const fluctuationTableTemplate: Template<McqQuestion> = {
  ...mcqMeta('fluctuation-from-table', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(SERIES);
    const k = rng.pick([3, 5]);
    const xs = wander(rng, s, k + 2);
    const y0 = firstYear(rng);
    const half = (k - 1) / 2;
    const at = rng.int(half, xs.length - 1 - half);
    const own = xs.slice(at - half, at + half + 1);
    const x = xs[at] as number;
    const ma = meanOf(own);
    const answer = roundSafe(x - ma, 2);
    if (answer === null || Math.abs(answer) < 1) return null;
    const without = (total(own) - x) / (k - 1);
    const y = y0 + at;
    return figureMcq(rng, {
      prompt: rich(`Take the ${k}-year moving average as the trend. What is the short-term fluctuation for ${y}?`, [yearly(s.head, y0, xs)]),
      conventions: [ADDITIVE, MIDDLE, DP2],
      hints: ['Short-term fluctuation = figure of the year − trend value.'],
      working: [
        { title: 'Trend value', text: `(${list(own)}) ÷ ${k} = ${plain(ma)}` },
        { title: 'Fluctuation', text: `${x} − ${plain(ma)} = ${plain(answer)}` },
      ],
      explanation: `${y} stands ${plain(Math.abs(answer))} ${answer > 0 ? 'above' : 'below'} its trend value ${plain(ma)}.`,
      answer,
      errors: [
        err(-answer, 'Took the figure away from the trend value.', 'A figure above its trend has a positive fluctuation.', true),
        err(x - without, `Left ${y} out when averaging.`, `The ${k}-year average includes its middle year.`),
        err(x - (xs[at - 1] as number), 'Compared the year with the year before.', 'The comparison is with the trend value of the same year.'),
        err(without - x, `Left ${y} out when averaging and took the figure away from the average.`, 'The average includes the middle year, and the trend is taken away from the figure.'),
      ],
      format: figure(2, true),
    });
  }),
  verify(q) {
    const k = after(q, 'Take the ');
    const [m, y] = [seriesOf(q), yearAsked(q)];
    const h = (k - 1) / 2;
    return showsSigned(q, (k * (m.get(y) ?? NaN) - total(span(m, y - h, y + h))) / k);
  },
};

// ---------------------------------------------------------------- c6: fluctuation from a centred average

export const fluctuationCentredTemplate: Template<McqQuestion> = {
  ...mcqMeta('fluctuation-from-centred-average', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const { s, xs, at, first, second, centred, y0 } = fourYear(rng);
    const x = xs[at] as number;
    const answer = roundSafe(x - centred, 2);
    if (answer === null || Math.abs(answer) < 1) return null;
    const y = y0 + at;
    return figureMcq(rng, {
      prompt: rich(`The centred 4-year moving average is taken as the trend. Find the short-term fluctuation for ${y}.`, [yearly(s.head, y0, xs)]),
      conventions: [ADDITIVE, CENTRED, DP2],
      hints: [`The two 4-year totals around ${y} run from ${y - 2} to ${y + 1} and from ${y - 1} to ${y + 2}.`, 'Fluctuation = figure − trend value.'],
      working: [
        { title: 'Totals', text: `${total(first)} and ${total(second)}` },
        { title: 'Trend value', text: `(${total(first)} + ${total(second)}) ÷ 8 = ${plain(centred)}` },
        { title: 'Fluctuation', text: `${x} − ${plain(centred)} = ${plain(answer)}` },
      ],
      explanation: `The trend value for ${y} is ${plain(centred)}, and the figure ${x} is ${plain(Math.abs(answer))} ${answer > 0 ? 'above' : 'below'} it.`,
      answer,
      errors: [
        err(-answer, 'Took the figure away from the trend value.', 'A figure above its trend has a positive fluctuation.', true),
        err(x - total(first) / 4, 'Used the first 4-year average without centring.', `It belongs between ${y - 1} and ${y}.`),
        err(x - total(second) / 4, 'Used the second 4-year average without centring.', `It belongs between ${y} and ${y + 1}.`),
        err(x - meanOf(xs.slice(at - 2, at + 3)), `Took the plain mean of the five years ${y - 2} to ${y + 2} as the trend.`, 'In a centred 4-year average the two end years count half as much as the others.'),
      ],
      format: figure(2, true),
    });
  }, 30),
  verify(q) {
    const y = yearAsked(q);
    const w = [-1, -2, 6, -2, -1];
    return showsSigned(q, total(span(seriesOf(q), y - 2, y + 2).map((v, i) => v * (w[i] as number))) / 8);
  },
};
