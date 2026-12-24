/** C52 shared pieces: the cast of ventures, probabilities, and money with a sign as the trees print it. */
import type { McqQuestion } from '@/content/types';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import { cell, rupees } from './costing.shared';

/** A firm and the new thing it may bring to market. */
export const VENTURES = [
  { who: 'Himgiri Teas', thing: 'a bottled herbal tea', short: 'the herbal tea' },
  { who: 'Suvarna Bikes', thing: 'a folding electric cycle', short: 'the folding cycle' },
  { who: 'Malabar Snacks', thing: 'a range of baked banana chips', short: 'the baked chips' },
  { who: 'Aravali Lights', thing: 'a solar garden lamp', short: 'the garden lamp' },
  { who: 'Konkan Ceramics', thing: 'a rice cooker made of clay', short: 'the clay cooker' },
  { who: 'Brahmaputra Toys', thing: 'a wooden robot kit', short: 'the robot kit' },
  { who: 'Vindhya Paints', thing: 'a paint that keeps walls cool', short: 'the cool paint' },
  { who: 'Dakshin Apps', thing: 'an app for ordering fresh fish', short: 'the fish app' },
] as const;
export type Venture = (typeof VENTURES)[number];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);

const LAKH = 1_00_000;
/** Whole lakhs, or halves, between two limits. */
export const lakh = (rng: Rng, from: number, to: number, step = 0.5): number => rng.step(from * LAKH, to * LAKH, step * LAKH);
export const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(tidy(x)));
/** 0.6, never 0.6000000001. */
export const prob = (p: number): string => String(tidy(p));
export const pc = (p: number): string => `${tidy(p * 100)}%`;
/** ₹ 2,00,000 or −₹ 2,00,000. */
export const cash = (x: number): string => (x < 0 ? `−${rupees(-x)}` : rupees(x));
/** The same inside a sum: a loss stands in brackets. */
export const inSum = (x: number): string => (x < 0 ? `(${cash(x)})` : cash(x));

/** The figure of a cell with its sign. */
export function signedVal(q: Pick<McqQuestion, 'prompt'>, label: string, col = 1): number {
  const s = cell(q, label, col) ?? '';
  const n = Number((/[\d,.]+/.exec(s)?.[0] ?? 'NaN').replace(/,/g, ''));
  return s.startsWith('−') ? -n : n;
}
/** All probabilities written as 0.x in the text, in order. */
export const probs = (q: Pick<McqQuestion, 'prompt'>): number[] => [...q.prompt.text.matchAll(/\b0\.\d+/g)].map((m) => Number(m[0]));

/** Probabilities of three events, from the best one to the worst. */
export const THREE = [[0.3, 0.5, 0.2], [0.25, 0.45, 0.3], [0.2, 0.5, 0.3], [0.4, 0.35, 0.25], [0.35, 0.4, 0.25], [0.25, 0.5, 0.25], [0.3, 0.4, 0.3]] as const;
export const LEVELS = ['Strong demand', 'Fair demand', 'Weak demand'] as const;
