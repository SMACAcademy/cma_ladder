/**
 * Decision trees. A square is a choice, a circle is chance, an end carries the payoff received there.
 * Any branch may have a cost, paid when it is taken. Payoffs are profits; `valueOf` works from right to left:
 * a circle is worth its probability-weighted average, a square its best branch.
 */
export interface End { kind: 'end'; payoff: number }
export interface Circle { kind: 'circle'; branches: readonly { p: number; to: Node; cost?: number }[] }
export interface Square { kind: 'square'; branches: readonly { name: string; to: Node; cost?: number }[] }
export type Node = End | Circle | Square;

export const end = (payoff: number): End => ({ kind: 'end', payoff });
/** A circle from pairs of probability and what follows; a bare number is an end. */
export const circle = (...branches: readonly (readonly [p: number, to: Node | number])[]): Circle => {
  if (branches.length === 0 || branches.some(([p]) => !(p >= 0)) || Math.abs(branches.reduce((a, [p]) => a + p, 0) - 1) > 1e-9) throw new RangeError('the probabilities at a circle must add up to 1');
  return { kind: 'circle', branches: branches.map(([p, to]) => ({ p, to: typeof to === 'number' ? end(to) : to })) };
};
/** A square from triples of name, what follows and the cost of the branch. */
export const square = (...branches: readonly (readonly [name: string, to: Node | number, cost?: number])[]): Square => {
  if (branches.length === 0) throw new RangeError('a square needs a branch');
  return { kind: 'square', branches: branches.map(([name, to, cost = 0]) => ({ name, to: typeof to === 'number' ? end(to) : to, cost })) };
};

/** Values below a paisa of difference are the same: rounding noise of the binary sums is removed. */
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;

export function valueOf(n: Node): number {
  if (n.kind === 'end') return n.payoff;
  if (n.kind === 'circle') return tidy(n.branches.reduce((a, b) => a + b.p * (valueOf(b.to) - (b.cost ?? 0)), 0));
  return Math.max(...branchValues(n).map((b) => b.value));
}

/** The value of each branch of a square, after its own cost. */
export const branchValues = (n: Square): { name: string; value: number }[] => n.branches.map((b) => ({ name: b.name, value: tidy(valueOf(b.to) - (b.cost ?? 0)) }));

/** The branch to take at a square, or undefined when two are equally good. */
export function choiceAt(n: Square): string | undefined {
  const vs = branchValues(n);
  const top = Math.max(...vs.map((v) => v.value));
  const best = vs.filter((v) => top - v.value < 1e-6);
  return best.length === 1 ? best[0]?.name : undefined;
}

/** Every end that can be reached when the best branch is taken at each square: its probability and final result after all costs. */
export function outcomes(n: Node, p = 1, paid = 0): { p: number; result: number }[] {
  if (n.kind === 'end') return [{ p: tidy(p), result: tidy(n.payoff - paid) }];
  if (n.kind === 'circle') return n.branches.flatMap((b) => outcomes(b.to, p * b.p, paid + (b.cost ?? 0)));
  const top = valueOf(n);
  const b = n.branches.find((x) => Math.abs(valueOf(x.to) - (x.cost ?? 0) - top) < 1e-5);
  return b ? outcomes(b.to, p, paid + (b.cost ?? 0)) : [];
}

/** The chance that the best plan ends below nil. */
export const chanceOfLoss = (n: Node): number => tidy(outcomes(n).reduce((a, o) => a + (o.result < 0 ? o.p : 0), 0));

/** The probability of the first event at which two risky branches are worth the same: [payoff if it happens, payoff if not]. */
export function evenProbability(a: readonly [number, number], b: readonly [number, number]): number {
  const p = (b[1] - a[1]) / (a[0] - b[0] + b[1] - a[1]);
  if (!(p > 0 && p < 1)) throw new RangeError('one branch is better whatever happens');
  return p;
}
