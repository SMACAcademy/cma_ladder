/**
 * Pay under the common wage and incentive schemes, and the measures of labour turnover.
 * Pure functions on exact figures; the caller rounds. Hours in, rupees out.
 */

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}
const saved = (allowed: number, taken: number) => Math.max(0, above('time allowed', allowed) - above('time taken', taken));

/** Time wage plus a share of the wage for the time saved: 50% under Halsey, 33 1/3% under Halsey-Weir. */
export const halsey = (allowed: number, taken: number, rate: number, share = 0.5): number => taken * rate + share * saved(allowed, taken) * rate;

/** Time wage raised by the share of the allowed time that was saved. */
export const rowan = (allowed: number, taken: number, rate: number): number => taken * rate * (1 + saved(allowed, taken) / allowed);

/** Taylor: a low piece rate below the standard output, a high one at or above it. */
export const taylor = (output: number, standard: number, pieceRate: number, low = 0.8, high = 1.2): number =>
  output * pieceRate * (output >= above('standard', standard) ? high : low);

/** Merrick: the normal piece rate up to 83 1/3% of standard, 110% of it up to standard, 120% above. */
export const merrick = (output: number, standard: number, pieceRate: number): number => {
  const level = output / above('standard', standard);
  return output * pieceRate * (level > 1 ? 1.2 : level > 5 / 6 ? 1.1 : 1);
};

/** Gantt: time wages below standard; at or above it, a piece rate that gives 20% over time wages at standard. */
export const gantt = (output: number, standard: number, hours: number, rate: number): number =>
  output >= above('standard', standard) ? output * ((hours * rate * 1.2) / standard) : hours * rate;

/** Emerson, for an efficiency of 100% or more: 20% bonus plus 1% for each 1% above 100. */
export const emersonAbove = (efficiency: number, timeWage: number): number => {
  if (efficiency < 100) throw new RangeError('the graded scale below 100% has to be given');
  return timeWage * (1 + (20 + efficiency - 100) / 100);
};

/** Bedaux: time wage plus 75% of the wage for the points saved, one point being one standard minute. */
export const bedaux = (points: number, hours: number, rate: number): number => hours * rate + (0.75 * Math.max(0, points - hours * 60) * rate) / 60;

export interface Movements {
  opening: number;
  closing: number;
  left: number;
  joined: number;
  /** Of those who joined, the number who took the place of someone who left. */
  replaced: number;
}

/** Labour turnover in per cent of the average number of workers. Flux is half of (joined + left). */
export function labourTurnover(m: Movements) {
  const average = above('average workers', (m.opening + m.closing) / 2);
  const pct = (n: number) => (100 * n) / average;
  return { average, separation: pct(m.left), replacement: pct(m.replaced), additions: pct(m.joined), flux: pct((m.joined + m.left) / 2) };
}
