/**
 * Reading a line of a scorecard: how much of the way from the starting level to the target has been covered, and
 * the even pace needed for the rest. Both work whether the measure should rise or fall. Pure functions on exact
 * figures; the caller rounds.
 */
function finite(name: string, n: number): number {
  if (!Number.isFinite(n)) throw new RangeError(`${name} must be a finite number, got ${n}`);
  return n;
}

/** Share of the way covered, in per cent: below nil if the measure moved the wrong way, above 100 beyond the target. */
export function progress(p: { start: number; now: number; target: number }): number {
  const way = finite('target', p.target) - finite('start', p.start);
  if (way === 0) throw new RangeError('the target must differ from the starting level');
  return (100 * (finite('present level', p.now) - p.start)) / way;
}

/** Change needed in each remaining period, as an amount without its direction. */
export function neededPace(p: { now: number; target: number; periodsLeft: number }): number {
  if (!Number.isInteger(p.periodsLeft) || p.periodsLeft < 1) throw new RangeError(`periods left must be a whole number of at least 1, got ${p.periodsLeft}`);
  return Math.abs(finite('target', p.target) - finite('present level', p.now)) / p.periodsLeft;
}
