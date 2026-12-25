/**
 * Whether a variance is worth looking into, and control limits.
 *
 *   look      = L + p x [d x R + (1 - d) x F]        leave = p x F
 *   gain      = leave - look = p x d x (F - R) - L   break-even p = L / [d x (F - R)]
 *
 * p is the chance that something is wrong, d the chance that a look finds it if it is there, L the cost of the look,
 * R the cost of putting the fault right, and F the loss if the fault goes on. With d = 1 these are the two rows of the
 * usual pay-off table. A control limit lies k standard deviations from the mean; for the mean of a sample of n the
 * standard deviation is divided by the square root of n.
 *
 * Pure functions on exact figures; the caller rounds.
 */
export interface Look {
  /** Chance that something is wrong, from 0 to 1. */
  chance: number;
  /** Chance that the look finds a fault that is there; 1 when left out. */
  found?: number;
  look: number;
  repair: number;
  /** Loss if a fault is left to go on. */
  loss: number;
}

const share = (name: string, x: number) => {
  if (!(x >= 0 && x <= 1)) throw new RangeError(`${name} must lie between 0 and 1, got ${x}`);
};
const amount = (name: string, x: number) => {
  if (!Number.isFinite(x) || x < 0) throw new RangeError(`${name} must be zero or more, got ${x}`);
};

export function investigation({ chance, found = 1, look, repair, loss }: Look) {
  share('chance', chance);
  share('found', found);
  amount('look', look);
  amount('repair', repair);
  amount('loss', loss);
  const looking = look + chance * (found * repair + (1 - found) * loss);
  const leaving = chance * loss;
  const worth = found * (loss - repair);
  return { looking, leaving, gain: leaving - looking, worth: chance * worth, breakEven: worth > 0 ? look / worth : Infinity };
}

export function controlLimits(mean: number, deviation: number, k: number, sample = 1) {
  amount('deviation', deviation);
  if (!(sample >= 1)) throw new RangeError('a sample has at least one item');
  const away = (k * deviation) / Math.sqrt(sample);
  return { lower: mean - away, upper: mean + away };
}
