/**
 * Q26 cost of living and wages (c7): real wages, the wage needed to keep a standard of living, and
 * the change in a real wage. Each verify reads the printed figures and works back from the answer or
 * by the ratio route.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Template } from '../api';
import {
  BASE_100,
  NEAREST_RUPEE,
  PERCENT,
  PERCENT_2DP,
  RUPEES,
  TOWNS,
  answerText,
  err,
  idx,
  mcqMeta,
  numericMcq,
  person,
  readNumber,
  roundSafe,
  rupees,
  shows,
  withRetries,
  yearPair,
  type McqBody,
} from './Q26.shared';

const JOBS = ['factory supervisor', 'bus conductor', 'school clerk', 'nurse', 'electrician', 'bank cashier', 'mill worker', 'office assistant'] as const;
const REAL_WAGE = 'The real wage is the money wage expressed in base-year prices.';
const CPI = 'consumer price index';

/** Every amount written as '₹ 1,20,000' in a text, in order. */
const amounts = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
/** Every two- or three-digit figure (an index) in a text, leaving out the base 100. */
const indices = (s: string) => [...s.replace(/₹ [\d,]+/g, '').matchAll(/\b(\d{2,3})\b/g)].map((m) => Number(m[1])).filter((n) => n !== 100);

// ---------------------------------------------------------------- c7: real wage

export const realWageTemplate: Template<McqQuestion> = {
  ...mcqMeta('real-wage', 'c7', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const I = rng.pick([110, 115, 120, 125, 130, 140, 150, 160, 175, 180, 200]);
    const real = rng.step(8000, 40000, 100);
    const W = (real * I) / 100;
    const [y0, y1] = yearPair(rng);
    const who = person(rng);
    const text = rng.pick([
      `${who}, a ${rng.pick(JOBS)} in ${rng.pick(TOWNS)}, earns ${rupees(W)} a month in ${y1}. The ${CPI} for ${y1} is ${I} on base ${y0} = 100. What is the real wage at ${y0} prices?`,
      `The monthly wage of a ${rng.pick(JOBS)} is ${rupees(W)} in ${y1}, when the ${CPI} stands at ${I} (base ${y0}). Find the real wage in ${y0} prices.`,
      `${who} is paid ${rupees(W)} a month in ${y1}. With the ${CPI} at ${I} (base ${y0} = 100), what is this wage worth at ${y0} prices?`,
    ]);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [BASE_100, REAL_WAGE, NEAREST_RUPEE],
      hints: ['Deflate: divide the money wage by the price index and multiply by 100.'],
      working: [{ title: 'Real wage', text: `${rupees(W)} ÷ ${I} × 100 = ${rupees(real)}` }],
      explanation: `Prices are ${I}% of their ${y0} level, so ${rupees(W)} buys what ${rupees(real)} bought in ${y0}.`,
      answer: real,
      errors: [
        err((W * I) / 100, 'Multiplied by the index instead of dividing.', 'Higher prices make a wage worth less, so the real wage is smaller than the money wage.', true),
        err(W * (2 - I / 100), `Took ${I - 100}% of the money wage off it.`, `Prices ${I - 100}% higher do not cut a wage’s worth by ${I - 100}% of it; divide by ${I / 100}.`),
        err(W, 'Gave the money wage.', 'The money wage is not adjusted for the rise in prices.'),
        err((real * 100) / I, 'Deflated twice: divided by the index two times.', `Dividing ${rupees(W)} by ${I / 100} once already gives ${y0} prices.`),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [W = NaN] = amounts(q.prompt.text);
    const [I = NaN] = indices(q.prompt.text);
    // Work back: the real wage, inflated by the index, must give the money wage.
    const real = readNumber(answerText(q));
    return Math.abs((real * I) / 100 - W) < 0.5 * (I / 100) + 1e-9 && shows(q, (W / I) * 100);
  },
};

// ---------------------------------------------------------------- c7: wage needed to keep the standard of living

export const wageToMaintainTemplate: Template<McqQuestion> = {
  ...mcqMeta('wage-to-keep-standard', 'c7', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    // Either both years come after the base (indices above 100) or both come before a later base
    // (indices below 100).
    const before = rng.bool(0.35);
    const I1 = before ? rng.int(70, 88) : rng.int(105, 160);
    const I2 = I1 + (before ? rng.int(5, 11) : rng.int(8, 45));
    const k = rng.int(Math.ceil(12000 / I1), Math.floor(60000 / I1));
    const W1 = k * I1;
    const W2 = k * I2;
    let b: number;
    let y1: number;
    let y2: number;
    if (before) {
      b = rng.int(2023, 2026);
      y2 = b - rng.int(1, 2);
      y1 = y2 - rng.int(1, 3);
    } else {
      [b, y1] = yearPair(rng);
      y2 = y1 + rng.int(1, 3);
    }
    if (y2 > 2026) return null;
    const who = person(rng);
    const text = rng.pick([
      `${who} earned ${rupees(W1)} a month in ${y1}, when the ${CPI} was ${I1}. In ${y2} the index is ${I2} (both on base ${b} = 100). What monthly wage in ${y2} gives the same standard of living?`,
      `A ${rng.pick(JOBS)} in ${rng.pick(TOWNS)} was paid ${rupees(W1)} in ${y1} (${CPI} ${I1}). The index rose to ${I2} by ${y2} (both indices on base ${b} = 100). How much must the wage be in ${y2} to keep its real value?`,
      `To keep pace with prices, ${who}’s employer will adjust the ${y1} wage of ${rupees(W1)}. The ${CPI} was ${I1} in ${y1} and is ${I2} in ${y2} (base ${b} = 100). What should the ${y2} wage be?`,
    ]);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [BASE_100, 'The standard of living is kept when the real wage is unchanged.', NEAREST_RUPEE],
      hints: ['The wage must rise in the same ratio as the index.', `Wage needed = ${rupees(W1)} × ${I2} ÷ ${I1}.`],
      working: [
        { title: 'Ratio of indices', text: `${I2} ÷ ${I1}` },
        { title: 'Wage needed', text: `${rupees(W1)} × ${I2} ÷ ${I1} = ${rupees(W2)}` },
      ],
      explanation: `Prices rose in the ratio ${I2} : ${I1}, so the wage must rise in the same ratio, to ${rupees(W2)}.`,
      answer: W2,
      errors: [
        err(W1 * (1 + (I2 - I1) / 100), `Raised the wage by ${I2 - I1}%, the rise in index points.`, `The index rose by ${I2 - I1} points on ${I1}, which is not ${I2 - I1}%.`, true),
        err((W1 * I1) / I2, 'Put the indices the wrong way up.', 'Prices went up, so the wage needed goes up too.'),
        err((W1 * I2) / 100, `Ignored the ${y1} index.`, `The ${y1} wage already reflects an index of ${I1}, not 100.`),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [W1 = NaN] = amounts(q.prompt.text);
    const [I1 = NaN, I2 = NaN] = indices(q.prompt.text);
    // Same real wage in both years.
    const W2 = readNumber(answerText(q));
    return shows(q, (W1 / I1) * I2) && Math.abs(W2 / I2 - W1 / I1) < 0.5 / I2 + 1e-9;
  },
};

// ---------------------------------------------------------------- c7: change in the real wage

export const realWageChangeTemplate: Template<McqQuestion> = {
  ...mcqMeta('real-wage-change', 'c7', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const I1 = rng.int(110, 160);
    const I2 = Math.round(I1 * (1.06 + 0.2 * rng.next()));
    const W1 = rng.step(15000, 50000, 500);
    const W2 = Math.round((W1 * (1.15 + 0.35 * rng.next())) / 500) * 500;
    const real = ((W2 / I2) / (W1 / I1)) * 100 - 100;
    if (real < 1) return null;
    const answer = roundSafe(real, 2);
    if (answer === null) return null;
    const [b, y1] = yearPair(rng);
    const y2 = y1 + rng.int(2, 4);
    if (y2 > 2026) return null;
    const moneyRise = (W2 / W1 - 1) * 100;
    const priceRise = (I2 / I1 - 1) * 100;
    const text = rng.pick([
      `${person(rng)}’s monthly wage went from ${rupees(W1)} in ${y1} to ${rupees(W2)} in ${y2}. Over the same years the ${CPI} rose from ${I1} to ${I2} (base ${b} = 100). By what percentage did the real wage rise?`,
      `Workers at a mill in ${rng.pick(TOWNS)} were paid ${rupees(W1)} a month in ${y1} and ${rupees(W2)} in ${y2}. The ${CPI} was ${I1} and ${I2} in those years, base ${b}. Find the percentage rise in the real wage.`,
      `A wage of ${rupees(W1)} in ${y1} became ${rupees(W2)} in ${y2}, while the ${CPI} moved from ${I1} to ${I2} (base ${b} = 100). What is the percentage increase in the real wage?`,
    ]);
    return numericMcq(rng, {
      prompt: rich(text),
      conventions: [BASE_100, REAL_WAGE, PERCENT_2DP],
      hints: ['Deflate each year’s wage: wage ÷ index × 100.', 'Then find the percentage change between the two real wages.'],
      working: [
        { title: `Real wage ${y1}`, text: `${rupees(W1)} ÷ ${I1} × 100 = ${formatRupees((W1 / I1) * 100, { paise: true })}` },
        { title: `Real wage ${y2}`, text: `${rupees(W2)} ÷ ${I2} × 100 = ${formatRupees((W2 / I2) * 100, { paise: true })}` },
        { title: 'Percentage rise', text: `(${idx((W2 / I2) * 100)} ÷ ${idx((W1 / I1) * 100)} − 1) × 100 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `After allowing for the rise in prices, the wage buys ${toDecimals(answer, 2)}% more in ${y2} than in ${y1}.`,
      answer,
      errors: [
        err(moneyRise - priceRise, 'Subtracted the percentage rise in prices from the percentage rise in wages.', 'The two rises compound: divide the wage ratio by the price ratio.', true),
        err(moneyRise, 'Ignored the rise in prices.', 'That is the rise in the money wage; the real wage allows for prices.'),
        err((1 - (W1 / I1) / (W2 / I2)) * 100, 'Measured the rise against the later real wage.', `A percentage rise is measured against the starting figure, the ${y1} real wage.`),
        err(moneyRise - (I2 - I1), `Subtracted the rise of ${I2 - I1} index points from the percentage rise in wages.`, `The index rose by ${I2 - I1} points on ${I1}, which is not ${I2 - I1}%.`),
      ],
      format: PERCENT,
    });
  }),
  verify(q) {
    const [W1 = NaN, W2 = NaN] = amounts(q.prompt.text);
    const [I1 = NaN, I2 = NaN] = indices(q.prompt.text);
    // Ratio route: wage ratio over price ratio.
    return shows(q, ((W2 / W1) / (I2 / I1) - 1) * 100);
  },
};
