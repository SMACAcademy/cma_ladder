/**
 * Time series in depth: coded time, lines whose origin and unit are changed, half averages, seasonal figures by four
 * methods, and the size of forecast errors. Lists run from the oldest period to the latest. Seasonal rows hold one year
 * each. Pure functions; the caller rounds.
 */
import type { Line } from './forecast';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => add(xs) / xs.length;
function need(ok: boolean, what: string): void {
  if (!ok) throw new RangeError(what);
}

/** Codes that add to nil: −2 … 2 for five periods, −5, −3 … 5 for six, where one period is two steps. */
export function codedTime(n: number): number[] {
  need(Number.isInteger(n) && n > 1, `coded time needs two periods or more, got ${n}`);
  return Array.from({ length: n }, (_, i) => (n % 2 === 1 ? i - (n - 1) / 2 : 2 * i - (n - 1)));
}

/** The same line read from an origin that lies `steps` further on. */
export const shiftOrigin = ({ a, b }: Line, steps: number): Line => ({ a: a + b * steps, b });

/** A line through yearly totals (x in years from the middle of a year), read for a part of a year: `parts` = 4 or 12, x in parts from the same point. */
export function lineForParts({ a, b }: Line, parts: number): Line {
  need(parts > 1, 'a year needs two parts or more');
  return { a: a / parts, b: b / parts ** 2 };
}

export interface HalfAverages {
  first: number;
  second: number;
  /** Rise for one period. */
  rise: number;
  /** Periods between the middles of the halves. */
  apart: number;
}
/** The averages of both halves; with an odd number of periods, the middle one is left out. */
export function halfAverages(xs: readonly number[]): HalfAverages {
  need(xs.length >= 4, 'half averages need four periods or more');
  const h = Math.floor(xs.length / 2);
  const [first, second] = [mean(xs.slice(0, h)), mean(xs.slice(-h))];
  const apart = xs.length - h;
  return { first, second, rise: (second - first) / apart, apart };
}

/** Averages of what each season shows, over the years in which it shows anything. */
export function seasonMeans(years: readonly (readonly (number | null)[])[]): number[] {
  const seasons = years[0]?.length ?? 0;
  need(seasons > 1 && years.every((y) => y.length === seasons), 'each year needs the same seasons');
  return Array.from({ length: seasons }, (_, s) => {
    const xs = years.map((y) => y[s] as number | null).filter((x): x is number => x !== null);
    need(xs.length > 0, `season ${s + 1} has no figure`);
    return mean(xs);
  });
}
/** Seasonal amounts that add to nil. */
export const levelToNil = (xs: readonly number[]): number[] => xs.map((x) => x - mean(xs));
/** Seasonal indices whose average is 100. */
export const levelToHundred = (xs: readonly number[]): number[] => xs.map((x) => (x * 100) / mean(xs));

export interface LinkChain {
  /** Chain relatives, the first season as 100. */
  chain: number[];
  /** The first season again, one year later. */
  second: number;
  /** What each season drifts by. */
  drift: number;
  corrected: number[];
  /** Corrected figures with an average of 100. */
  indices: number[];
}
/** From the average link relatives of the seasons (each a percentage of the season before it) to seasonal indices. */
export function linkChain(links: readonly number[]): LinkChain {
  need(links.length > 1, 'a chain needs two seasons or more');
  const chain = links.slice(1).reduce<number[]>((c, l) => [...c, ((c.at(-1) as number) * l) / 100], [100]);
  const second = ((chain.at(-1) as number) * (links[0] as number)) / 100;
  const drift = (second - 100) / links.length;
  const corrected = chain.map((c, i) => c - i * drift);
  return { chain, second, drift, corrected, indices: levelToHundred(corrected) };
}

export interface ErrorSizes {
  /** Average of the errors with their signs: actual less forecast. */
  bias: number;
  mad: number;
  /** Average of the squared errors. */
  mse: number;
  /** Average of the errors in per cent of the actual figures, without signs. */
  mape: number;
}
export function errorSizes(actual: readonly number[], forecast: readonly number[]): ErrorSizes {
  need(actual.length > 0 && actual.length === forecast.length, 'each actual figure needs a forecast');
  const errors = actual.map((a, i) => a - (forecast[i] as number));
  return {
    bias: mean(errors),
    mad: mean(errors.map(Math.abs)),
    mse: mean(errors.map((e) => e * e)),
    mape: mean(errors.map((e, i) => (100 * Math.abs(e)) / (actual[i] as number))),
  };
}
