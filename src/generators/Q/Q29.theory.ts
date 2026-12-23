/**
 * Q29 word-option templates: naming the component behind a movement (c1) and true statements about
 * components, models and moving averages (c1). Each verify classifies the answer from its own bank.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { TOWNS, answerText, err, mcqMeta, person, textMcq, withRetries, type McqBody } from './Q29.shared';

const COMPONENTS = {
  T: 'Secular trend',
  S: 'Seasonal variation',
  C: 'Cyclical variation',
  I: 'Irregular variation',
} as const;
type Component = keyof typeof COMPONENTS;

const WHY: Record<Component, string> = {
  T: 'A smooth movement in one direction over many years is the trend.',
  S: 'A pattern that comes back within every year, at about the same time, is seasonal.',
  C: 'Ups and downs that take more than a year and follow the state of business are cyclical.',
  I: 'A change from a sudden event that follows no pattern is irregular.',
};
const MISTAKE: Record<Component, string> = {
  T: 'Took it for a long-term movement in one direction.',
  S: 'Took it for a pattern that repeats within each year.',
  C: 'Took it for a swing of business over several years.',
  I: 'Took it for a chance event.',
};

/** Each scene, the component behind it and the component it is most often taken for. */
export const SCENES: [string, Component, Component][] = [
  ['Umbrella sales of a shop jump every July and drop by October', 'S', 'C'],
  ['Sweet shops sell far more in the weeks before Diwali each year', 'S', 'C'],
  ['Electricity use in a town climbs each May and falls each December', 'S', 'C'],
  ['A bank branch is crowded in the first week of every month', 'S', 'I'],
  ['Ice cream orders at a canteen are highest between April and June year after year', 'S', 'C'],
  ['The number of mobile phone users in a district has kept rising for twenty years', 'T', 'C'],
  ['The share of families cooking on firewood has fallen steadily since 1995', 'T', 'C'],
  ['Better health care has kept lowering the death rate over several decades', 'T', 'I'],
  ['Over thirty years, the output of a state’s dairies has grown along a smooth path', 'T', 'S'],
  ['Orders for machine tools rise for four or five years of good business and then shrink for three or four years of slack demand', 'C', 'S'],
  ['House building booms, slows, slumps and recovers over a stretch of eight or nine years', 'C', 'S'],
  ['Steel prices swing between prosperity and depression, with about seven years from one peak to the next', 'C', 'S'],
  ['A warehouse fire halves the dispatches of a firm in one month', 'I', 'S'],
  ['A sudden strike by transport workers empties the shelves of a market for ten days', 'I', 'C'],
  ['An earthquake brings the output of a cluster of kilns to a stop', 'I', 'C'],
  ['A flood closes the only road to a hill town and its hotel bookings collapse for a fortnight', 'I', 'S'],
];

export const componentTemplate: Template<McqQuestion> = {
  ...mcqMeta('component-from-scene', 'c1', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const [scene, right, confused] = rng.pick(SCENES);
    return textMcq(rng, {
      prompt: rich(`${scene}. ${rng.pick(['Which component of a time series does this show?', 'Under which component of a time series does this movement fall?'])}`),
      conventions: [],
      hints: ['Ask how long the movement lasts and whether it comes back at a regular time of the year.'],
      working: [{ title: 'Test', text: WHY[right] }],
      explanation: `${WHY[right]} So this is the ${COMPONENTS[right].toLowerCase()}.`,
      correct: COMPONENTS[right],
      errors: (Object.keys(COMPONENTS) as Component[]).filter((k) => k !== right).map((k) => (k === confused ? err<string>(COMPONENTS[k], MISTAKE[k], WHY[right], true) : err<string>(COMPONENTS[k], MISTAKE[k], WHY[right]))),
    });
  }),
  verify(q) {
    const hit = SCENES.filter(([scene]) => q.prompt.text.startsWith(scene));
    return hit.length === 1 && answerText(q) === COMPONENTS[hit[0]![1]];
  },
};

interface Fact {
  truth: string;
  slip: string;
  mistake: string;
  why: string;
}

export const FACTS: Fact[] = [
  { truth: 'A time series is a set of figures recorded in order of time, usually at equal gaps.', slip: 'A time series is a set of figures for different places at one moment.', mistake: 'Described figures that differ by place, not by time.', why: 'In a time series the figures are arranged by year, month, day or another unit of time.' },
  { truth: 'The additive model takes the four components to act independently of one another.', slip: 'The multiplicative model takes the four components to act independently of one another.', mistake: 'Gave the assumption of the additive model to the multiplicative one.', why: 'Adding the parts means that no part depends on the size of another; multiplying them means that they interact.' },
  { truth: 'In the multiplicative model the seasonal, cyclical and irregular parts are rates or percentages.', slip: 'In the multiplicative model the seasonal, cyclical and irregular parts are amounts in the unit of the data.', mistake: 'Gave the multiplicative model the absolute amounts of the additive one.', why: 'Only the trend is an amount there; the other parts scale it up or down.' },
  { truth: 'Seasonal variation completes its pattern within a year.', slip: 'Seasonal variation takes several years to complete its pattern.', mistake: 'Gave seasonal variation the length of a business cycle.', why: 'Swings longer than a year are cyclical.' },
  { truth: 'Irregular variation cannot be forecast from its own past pattern.', slip: 'Irregular variation returns at fixed gaps and can be forecast.', mistake: 'Gave irregular variation a regular pattern.', why: 'It comes from chance events such as fires, strikes and floods.' },
  { truth: 'A moving average of the length of the cycle removes a regular cycle best.', slip: 'A moving average should always cover three years, whatever the length of the cycle.', mistake: 'Fixed the period without looking at the cycle.', why: 'Averaging over one full cycle lets its ups and downs cancel.' },
  { truth: 'A moving average gives no trend value for some years at the start and at the end.', slip: 'A moving average gives a trend value for every year of the series.', mistake: 'Overlooked the years lost at the two ends.', why: 'The first and last years do not have enough years on both sides of them.' },
  { truth: 'A moving average of four years has to be centred before it can be set against a year.', slip: 'A moving average of five years has to be centred before it can be set against a year.', mistake: 'Asked for centring when the period is odd.', why: 'Five years have a middle year; four years have their middle between two years.' },
  { truth: 'If a series rises by the same amount every year, its moving averages equal the figures themselves.', slip: 'If a series rises by the same amount every year, its moving averages lie above the figures.', mistake: 'Took averaging to lift a straight line.', why: 'On a straight line the figures below and above the middle year balance each other.' },
  { truth: 'In a weighted moving average the latest figures are usually given the larger weights.', slip: 'In a weighted moving average the oldest figures are usually given the larger weights.', mistake: 'Reversed the order of the weights.', why: 'Recent figures say more about the present, so they are allowed to count for more.' },
];

export const trueStatementTemplate: Template<McqQuestion> = {
  ...mcqMeta('true-statement', 'c1', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [right, ...rest] = rng.shuffle(FACTS);
    if (!right) return null;
    return textMcq(rng, {
      prompt: rich(rng.pick(['Which of these statements about time series is true?', `${person(rng)} sorts notes on time series into right and wrong. Which one belongs with the right ones?`, `${person(rng)} from ${rng.pick(TOWNS)} writes four notes on time series. Which one is right?`, 'Which one of the following is correct?'])),
      conventions: [],
      hints: ['Think of a small yearly table and test each statement on it.'],
      working: [{ title: 'Reason', text: right.why }],
      explanation: right.why,
      correct: right.truth,
      errors: rest.slice(0, 3).map((f, i) => (i === 0 ? err(f.slip, f.mistake, f.why, true) : err(f.slip, f.mistake, f.why))),
    });
  }),
  verify: (q) => FACTS.some((f) => f.truth === answerText(q)) && q.options.every((o) => o.id === q.answer || FACTS.some((f) => f.slip === o.text)),
};
