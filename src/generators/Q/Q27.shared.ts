/**
 * Shared pieces for the Q27 time and distance templates: option formats with a unit, the convention
 * sentences, travellers with believable speeds, and readers that pull figures back out of a printed
 * question for `verify`.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { count, type OptionFormat } from '../shared/objective';

export { PEOPLE, person, range } from './Q05.shared';
export * from '../shared/objective';

export const TOPIC = 'Q27';

export function mcqMeta(name: string, conceptId: string, difficulty: Difficulty) {
  return { id: `${TOPIC}.${name}`, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: 1 };
}

// ---------------------------------------------------------------- formats and conventions

const PLACES = ['the nearest whole number', 'one decimal place', 'two decimal places'] as const;

/** Options such as '18.0 seconds' or '44 km/h'. */
export function inUnits(dp: 0 | 1 | 2, unit: string): OptionFormat {
  return {
    dp,
    text: (n) => `${dp === 0 ? count(n) : toDecimals(n, dp)}${unit.startsWith('%') ? '' : ' '}${unit}`,
    roundingNote: `Figures in the options are rounded to ${PLACES[dp]}.`,
  };
}

export const STEADY = 'Every speed is steady throughout.';
export const NO_STOPS = 'Every speed is steady and there are no stops.';
export const SAME_LINE = 'Both travel on one straight road at steady speeds.';
export const STILL = 'The speed in still water and the speed of the stream are steady; the boat gains the stream’s speed downstream and loses it upstream.';
export const CROSSING = 'Crossing is timed from the moment the front of the train arrives until its rear end has cleared.';
export const TWO_DP = 'Give the answer correct to two decimal places.';

/** 225 minutes becomes '3 h 45 min'. */
export const hm = (mins: number) => `${Math.floor(mins / 60)} h ${mins % 60} min`;
/** Minutes after midnight as '9:05 am'. */
export function clock(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
/** Up to two decimals, without closing zeros. */
export const plain = (n: number) => String(Math.round(n * 100) / 100);

/** Travellers and the speeds (km/h) that suit them. */
export const TRAVELLERS: { name: string; lo: number; hi: number; step: number }[] = [
  { name: 'cyclist', lo: 12, hi: 20, step: 1 },
  { name: 'scooter rider', lo: 30, hi: 48, step: 2 },
  { name: 'milk van', lo: 30, hi: 50, step: 5 },
  { name: 'bus', lo: 40, hi: 60, step: 4 },
  { name: 'taxi', lo: 45, hi: 75, step: 5 },
];

// ---------------------------------------------------------------- readers

const all = (q: McqQuestion, re: RegExp) => [...q.prompt.text.matchAll(re)].map((m) => Number(m[1]));
export const kmhIn = (q: McqQuestion) => all(q, /(\d+(?:\.\d+)?) km\/h/g);
export const kmIn = (q: McqQuestion) => all(q, /(\d+(?:\.\d+)?) km(?!\/)/g);
export const metresIn = (q: McqQuestion) => all(q, /(\d+) m(?![\w/])/g);
export const secondsIn = (q: McqQuestion) => all(q, /(\d+) seconds/g);
export const minutesIn = (q: McqQuestion) => all(q, /(\d+) minutes/g);
export const hoursIn = (q: McqQuestion) => all(q, /(\d+(?:\.\d+)?) hours?/g);
/** The n-th figure of a list, NaN when it is missing. */
export const at = (xs: number[], i: number) => xs[i] ?? NaN;
