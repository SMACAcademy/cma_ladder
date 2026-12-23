/**
 * Material and labour cost variances. A favourable variance is above zero, an adverse one below.
 *
 *   cost  = SQ x SP - AQ x AP            price = AQ x (SP - AP)       usage = SP x (SQ - AQ)
 *   mix   = SP x (RSQ - AQ)              yield = SP x (SQ - RSQ)      usage = mix + yield
 *
 * SQ is the standard quantity for the output achieved, and RSQ the actual total quantity split in
 * the standard proportions. For labour, read hours for quantity and rate for price: idle hours are
 * paid but not worked, so the rate variance is on hours paid, idle time is valued apart at each
 * grade's standard rate, and efficiency, mix and yield are on hours worked.
 *
 * Pure functions on exact figures; the caller rounds.
 */

/** One material, or one grade of labour. */
export interface Input {
  /** Standard quantity (or hours) for the output achieved. */
  standard: number;
  standardPrice: number;
  /** Quantity used, or hours paid. */
  actual: number;
  actualPrice: number;
  /** Labour only: hours paid but not worked. */
  idle?: number;
}

export interface Variances {
  cost: number;
  /** Price, or rate of pay. */
  price: number;
  /** Usage, or efficiency. */
  usage: number;
  idle: number;
  mix: number;
  /** Yield, or sub-efficiency. */
  yield: number;
}

function check(i: Input): void {
  for (const [name, n] of Object.entries(i)) if (!Number.isFinite(n) || n < 0) throw new RangeError(`${name} must be zero or more, got ${n}`);
  if ((i.idle ?? 0) > i.actual) throw new RangeError('idle hours cannot be more than hours paid');
}

const total = (inputs: readonly Input[], f: (i: Input) => number) => inputs.reduce((s, i) => s + f(i), 0);
const worked = (i: Input) => i.actual - (i.idle ?? 0);

/** The quantity used (or hours worked) in all, split in the standard proportions. */
export function revisedStandard(inputs: readonly Input[]): number[] {
  inputs.forEach(check);
  const standard = total(inputs, (i) => i.standard);
  if (standard <= 0) throw new RangeError('the standard quantity must be above zero');
  return inputs.map((i) => (total(inputs, worked) * i.standard) / standard);
}

export function costVariances(inputs: readonly Input[]): Variances {
  const revised = revisedStandard(inputs);
  const atRevised = inputs.reduce((s, i, k) => s + (revised[k] as number) * i.standardPrice, 0);
  const atStandard = total(inputs, (i) => i.standard * i.standardPrice);
  const atWorked = total(inputs, (i) => worked(i) * i.standardPrice);
  const idle = total(inputs, (i) => (i.idle ?? 0) * i.standardPrice);
  return {
    cost: atStandard - total(inputs, (i) => i.actual * i.actualPrice),
    price: total(inputs, (i) => i.actual * (i.standardPrice - i.actualPrice)),
    usage: atStandard - atWorked,
    idle: idle === 0 ? 0 : -idle,
    mix: atRevised - atWorked,
    yield: atStandard - atRevised,
  };
}
