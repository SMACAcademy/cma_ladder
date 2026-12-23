/**
 * E11 arithmetic: picking the best row of a schedule (never on a tie, so no question has two outputs
 * or prices with the same profit), the equilibrium row of a marginal schedule, and the least-cost row.
 */

/** The index of the largest value, or null when the largest value is shared. */
export function bestAt(values: number[]): number | null {
  const top = Math.max(...values);
  const at = values.flatMap((v, i) => (Math.abs(v - top) < 1e-9 ? [i] : []));
  return at.length === 1 ? (at[0] as number) : null;
}

/** The index of the smallest value, or null when the smallest value is shared. */
export const lowestAt = (values: number[]) => bestAt(values.map((v) => -v));

/** Every row where MC equals MR and MC goes from below MR to above it. */
export function equilibriumRows(mr: number[], mc: number[]): number[] {
  return mr.flatMap((m, i) => {
    const before = i === 0 ? -1 : (mc[i - 1] as number) - (mr[i - 1] as number);
    const after = i === mr.length - 1 ? 1 : (mc[i + 1] as number) - (mr[i + 1] as number);
    return mc[i] === m && before < 0 && after > 0 ? [i] : [];
  });
}
