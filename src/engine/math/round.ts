/** Scale `x` by 10^e using decimal-string arithmetic so values like 1.005 do not suffer binary error. */
function shift(x: number, e: number): number {
  const scaled = Number(`${x}e${e}`);
  return Number.isNaN(scaled) ? x * 10 ** e : scaled;
}

/**
 * True when `n` is a whole number, allowing for floating-point noise
 * (for example 0.1 * 3 * 10 is whole even though it is not exactly 3).
 */
export function isWhole(n: number): boolean {
  return Number.isFinite(n) && Math.abs(n - Math.round(n)) < 1e-9;
}

/** The whole number nearest to `n` (zero or more), halves up; 637.4999999999999, a half spoilt by floating point, counts as a half. */
function nearest(n: number): number {
  return n < 2 ** 47 ? Math.floor(n + 0.5 + Math.max(1e-9, n * 1e-15)) : Math.round(n);
}

/** Round to `dp` decimal places, with halves rounded away from zero. Never returns negative zero. */
export function roundTo(n: number, dp: number): number {
  if (!Number.isFinite(n)) return n;
  const rounded = shift(nearest(shift(Math.abs(n), dp)), -dp);
  if (rounded === 0) return 0;
  return n < 0 ? -rounded : rounded;
}

/**
 * `n` written with `dp` decimal places, halves rounded up as a student rounds them: 63.75 is 63.8 and 4.35 is 4.4.
 * `Number.prototype.toFixed` prints 4.3 for the latter, because 4.35 is stored a little too low.
 */
export function toDecimals(n: number, dp: number): string {
  return roundTo(n, dp).toFixed(dp);
}
