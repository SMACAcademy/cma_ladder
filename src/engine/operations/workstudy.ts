/** Work measurement: normal and standard time, number of observations, standard time from work sampling, and machines for one worker. */

const up = (x: number) => Math.ceil(x - 1e-9);

/** Time a worker of normal pace needs. A rating of 100 is normal, and one above 100 is a quicker pace. */
export const normalTime = (observed: number, rating: number): number => (observed * rating) / 100;
/** Standard time when the allowance is a percentage of normal time. */
export const standardTime = (normal: number, allowance: number): number => normal * (1 + allowance / 100);
/** Standard time when the allowance is a percentage of the whole shift. */
export const standardOfShift = (normal: number, share: number): number => normal / (1 - share / 100);

export interface Element {
  /** Readings in one time unit; null for a reading that is dropped, as something abnormal happened. */
  readings: readonly (number | null)[];
  rating: number;
  /** The element comes once in so many units. Leave out where it belongs to each unit. */
  every?: number;
}
/** Average, normal time and share of one unit for each element, with the normal time of the whole unit. */
export function studyOf(elements: readonly Element[]): { rows: { average: number; normal: number }[]; normal: number } {
  const rows = elements.map((e) => {
    const good = e.readings.filter((x): x is number => x !== null);
    const average = good.reduce((a, b) => a + b, 0) / good.length;
    return { average, normal: normalTime(average, e.rating) / (e.every ?? 1) };
  });
  return { rows, normal: rows.reduce((a, r) => a + r.normal, 0) };
}

/** Mean and standard deviation of some readings, dividing by their number. */
export function spread(xs: readonly number[]): { mean: number; sd: number } {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return { mean, sd: Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / xs.length) };
}
/** Readings of a time study so that the average is within `within` per cent of the true one, at `z` standard errors. */
export const readingsNeeded = (mean: number, sd: number, z: number, within: number): number => up(((z * sd) / ((within / 100) * mean)) ** 2);
/** Observations of a work sampling so that a share (in per cent) is within `points` percentage points, at `z` standard errors. */
export const samplesNeeded = (share: number, points: number, z: number): number => up((z * z * share * (100 - share)) / points ** 2);
/** The error in percentage points of a share found from `n` observations. */
export const sampleError = (share: number, n: number, z: number): number => z * Math.sqrt((share * (100 - share)) / n);

export interface Sampling {
  minutes: number;
  observations: number;
  idle: number;
  units: number;
  /** Share of the working time that is work by hand; the rest is run by the machine. */
  byHand: number;
  rating: number;
  /** Per cent of the normal time by hand. */
  allowance: number;
}
/** Standard time of a unit from a work sampling. Only the work by hand is rated and gets the allowance. */
export function samplingStandard(s: Sampling): { working: number; perUnit: number; hand: number; machine: number; normal: number; standard: number } {
  const working = (s.minutes * (s.observations - s.idle)) / s.observations;
  const perUnit = working / s.units;
  const hand = perUnit * s.byHand;
  const machine = perUnit - hand;
  const normal = normalTime(hand, s.rating);
  return { working, perUnit, hand, machine, normal, standard: standardTime(normal, s.allowance) + machine };
}

/** Machines one worker can serve so that no machine waits: `load` and `walk` tie the worker, `run` needs nobody. */
export const machinesPerWorker = (load: number, walk: number, run: number): number => Math.floor((load + run) / (load + walk) + 1e-9);
