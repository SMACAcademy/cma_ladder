/**
 * Q29 additive and multiplicative models (c2): the figure built from its parts, and a part worked
 * back from the figure. Each verify rebuilds the observed figure from the printed parts.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { ADDITIVE, DP2, MULTIPLICATIVE, after, answerText, deviation, err, figure, figureMcq, mcqMeta, near, plain, roundSafe, showsSigned, signedNumber, withRetries, type McqBody } from './Q29.shared';

const WHAT = ['the sales of a bookshop (₹ ’000)', 'the output of a brick kiln (’000 bricks)', 'the passengers of a ferry (’00)', 'the receipts of a guest house (₹ ’000)', 'the orders of a printing press (₹ ’000)', 'the milk sold by a dairy (’000 litres)'] as const;
const QUARTERS = ['first', 'second', 'third', 'fourth'] as const;

// ---------------------------------------------------------------- additive: the figure

export const additiveValueTemplate: Template<McqQuestion> = {
  ...mcqMeta('additive-value', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const T = rng.step(200, 600, 10);
    const sign = () => (rng.bool() ? 1 : -1);
    const S = sign() * rng.int(15, 60);
    const C = -Math.sign(S) * rng.int(8, 40);
    const I = sign() * rng.int(3, 12);
    const Y = T + S + C + I;
    return figureMcq(rng, {
      prompt: rich(`For ${rng.pick(WHAT)} in the ${rng.pick(QUARTERS)} quarter, the trend value is ${T}, the seasonal variation ${deviation(S)}, the cyclical variation ${deviation(C)} and the irregular variation ${deviation(I)}. What is the observed figure?`),
      conventions: [ADDITIVE],
      hints: ['In the additive model Y = T + S + C + I, each with its own sign.'],
      working: [{ title: 'Add', text: `${T} + (${deviation(S)}) + (${deviation(C)}) + (${deviation(I)}) = ${Y}` }],
      explanation: `Adding the parts with their signs gives ${Y}.`,
      answer: Y,
      errors: [
        err(T + Math.abs(S) + Math.abs(C) + Math.abs(I), 'Added every part without its sign.', 'A negative variation pulls the figure below the trend.', true),
        err(T - S - C - I, 'Took the variations away from the trend.', 'The model adds them; this would turn the observed figure back towards the trend.'),
        err(T + S + I, 'Left out the cyclical variation.', 'All four parts make up the observed figure.'),
        err(T + C + I, 'Left out the seasonal variation.', 'All four parts make up the observed figure.'),
      ],
      format: figure(0),
    });
  }),
  verify: (q) => showsSigned(q, after(q, 'trend value is ') + after(q, 'seasonal variation ') + after(q, 'cyclical variation ') + after(q, 'irregular variation ')),
};

// ---------------------------------------------------------------- additive: a missing part

const PARTS = ['seasonal', 'cyclical', 'irregular'] as const;

export const additiveMissingTemplate: Template<McqQuestion> = {
  ...mcqMeta('additive-missing-part', 'c2', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const T = rng.step(150, 500, 5);
    const [a, b, c] = Array.from({ length: 3 }, () => (rng.bool() ? 1 : -1) * rng.int(6, 45)) as [number, number, number];
    const [x, y, z] = rng.shuffle(PARTS) as [string, string, string];
    const Y = T + a + b + c;
    return figureMcq(rng, {
      prompt: rich(`For ${rng.pick(WHAT)}, the observed figure of one quarter is ${Y}. The trend value is ${T}, the ${x} variation is ${deviation(a)} and the ${y} variation is ${deviation(b)}. Find the ${z} variation.`),
      conventions: [ADDITIVE],
      hints: ['Y = T + S + C + I, so the missing part is what is left after the other three are taken from Y.'],
      working: [{ title: 'Remainder', text: `${Y} − ${T} − (${deviation(a)}) − (${deviation(b)}) = ${deviation(c)}` }],
      explanation: `The observed figure is ${plain(Math.abs(Y - T))} ${Y >= T ? 'above' : 'below'} the trend; after the two known variations, ${deviation(c)} is left.`,
      answer: c,
      errors: [
        err(Y - T + a + b, 'Added the two known variations to the gap instead of taking them away.', 'They are already part of the gap between the observed figure and the trend.', true),
        err(Y - T, 'Stopped at the gap between the observed figure and the trend.', 'The gap holds all three variations; take away the two that are known.'),
        err(-c, 'Turned the sign round.', 'The missing part is the observed figure less the other parts.'),
        err(Y - T - a, `Left out the ${y} variation.`, 'Both known variations are taken away.'),
        err(Y - T - b, `Left out the ${x} variation.`, 'Both known variations are taken away.'),
      ],
      format: { ...figure(0, true), text: deviation },
    });
  }),
  verify(q) {
    const known = [...q.prompt.text.matchAll(/(seasonal|cyclical|irregular) variation is ([+−]\d+)/g)].map((m) => signedNumber(m[2] ?? ''));
    return known.length === 2 && near(after(q, 'trend value is ') + (known[0] ?? NaN) + (known[1] ?? NaN) + signedNumber(answerText(q)), after(q, 'one quarter is '));
  },
};

// ---------------------------------------------------------------- multiplicative: the figure

export const multiplicativeValueTemplate: Template<McqQuestion> = {
  ...mcqMeta('multiplicative-value', 'c2', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const T = rng.step(200, 800, 50);
    const S = rng.pick([80, 85, 90, 110, 115, 120, 125, 130, 140]);
    const C = rng.pick([90, 95, 96, 104, 105, 110]);
    const Y = roundSafe((T * S * C) / 10000, 2);
    if (Y === null) return null;
    return figureMcq(rng, {
      prompt: rich(`The trend value of ${rng.pick(WHAT)} for the ${rng.pick(QUARTERS)} quarter is ${T}. The seasonal variation is ${S}% and the cyclical variation is ${C}%, and there is no irregular variation. What figure should be observed?`),
      conventions: [MULTIPLICATIVE, 'No irregular variation means I = 100%.', DP2],
      hints: ['Y = T × S × C × I, with each percentage divided by 100.'],
      working: [
        { title: 'After the season', text: `${T} × ${S}/100 = ${plain((T * S) / 100)}` },
        { title: 'After the cycle', text: `${plain((T * S) / 100)} × ${C}/100 = ${plain(Y)}` },
      ],
      explanation: `The trend is scaled first by ${S}% and then by ${C}%: ${plain(Y)}.`,
      answer: Y,
      errors: [
        err((T * (S + C - 100)) / 100, 'Added the two percentage changes and applied them once.', 'In this model the second percentage works on the figure already changed by the first.', true),
        err((T * S) / 100, 'Left out the cyclical variation.', 'Both percentages scale the trend.'),
        err((T * C) / 100, 'Left out the seasonal variation.', 'Both percentages scale the trend.'),
        err((T * (S + C)) / 200, 'Scaled the trend by the mean of the two percentages.', 'The percentages are multiplied, not averaged.'),
        err((T * 10000) / (S * C), 'Divided the trend by the two percentages.', 'Dividing removes a variation; here the variations are put in.'),
      ],
      format: figure(2),
    });
  }),
  verify: (q) => showsSigned(q, Math.exp(Math.log(after(q, 'quarter is ')) + Math.log(after(q, 'seasonal variation is ') / 100) + Math.log(after(q, 'cyclical variation is ') / 100))),
};

// ---------------------------------------------------------------- multiplicative: a missing part

export const multiplicativeMissingTemplate: Template<McqQuestion> = {
  ...mcqMeta('multiplicative-missing-part', 'c2', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const T = rng.step(200, 800, 50);
    const S = rng.pick([80, 90, 110, 120, 125, 140, 150]);
    const C = rng.pick([80, 84, 85, 88, 90, 92, 95, 96, 104, 105, 108, 110, 115]);
    const Y = (T * S * C) / 10000;
    if (!Number.isInteger(Y)) return null;
    const cyclical = rng.bool();
    const [given, asked] = cyclical ? ['seasonal', 'cyclical'] : ['cyclical', 'seasonal'];
    const [g, a] = cyclical ? [S, C] : [C, S];
    return figureMcq(rng, {
      prompt: rich(`For ${rng.pick(WHAT)}, the figure observed in one quarter is ${Y} and the trend value is ${T}. The ${given} variation is ${g}% and there is no irregular variation. Find the ${asked} variation.`),
      conventions: [MULTIPLICATIVE, 'No irregular variation means I = 100%.'],
      hints: [`Divide the observed figure by the trend and by the ${given} variation.`],
      working: [
        { title: 'Trend with the known variation', text: `${T} × ${g}/100 = ${plain((T * g) / 100)}` },
        { title: 'Missing part', text: `${Y} ÷ ${plain((T * g) / 100)} × 100 = ${a}%` },
      ],
      explanation: `The trend and the ${given} variation alone would give ${plain((T * g) / 100)}; the observed ${Y} is ${a}% of that.`,
      answer: a,
      errors: [
        err((100 * Y) / T, `Divided by the trend alone, leaving the ${given} variation inside.`, `The ${given} variation must be divided out as well.`, true),
        err((100 * Y) / T - g + 100, 'Subtracted the known percentage change instead of dividing.', 'The parts multiply, so a known part is removed by division.'),
        err(10000 / a, 'Turned the division upside down.', 'The observed figure goes on top.'),
        err((Y * g) / T, `Multiplied by the ${given} variation instead of dividing by it.`, 'Multiplying puts the variation in a second time.'),
      ],
      format: { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, signed: false, roundingNote: 'Figures in the options are rounded to two decimal places.' },
    });
  }),
  verify(q) {
    const g = after(q, /The seasonal variation is/.test(q.prompt.text) ? 'The seasonal variation is ' : 'The cyclical variation is ');
    return near((after(q, 'trend value is ') * g * signedNumber(answerText(q))) / 10000, after(q, 'one quarter is '));
  },
};
