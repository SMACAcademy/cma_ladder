/**
 * Decision trees of projects that run over several years. Every sum carries its year and is brought straight to today
 * with the factor of that year. At a chance the parts are averaged, at a choice the best one is taken.
 */
export type Step =
  | { kind: 'stop' }
  | { kind: 'cash'; year: number; amount: number; then: Step }
  | { kind: 'chance'; parts: readonly (readonly [p: number, then: Step])[] }
  | { kind: 'choice'; ways: readonly (readonly [name: string, then: Step])[] };

export const stop: Step = { kind: 'stop' };
/** Money received (or paid, if negative) at the end of a year; year 0 is today. */
export const cash = (year: number, amount: number, then: Step = stop): Step => ({ kind: 'cash', year, amount, then });
export function chance(...parts: readonly (readonly [p: number, then: Step])[]): Step {
  if (parts.length === 0 || parts.some(([p]) => !(p >= 0)) || Math.abs(parts.reduce((a, [p]) => a + p, 0) - 1) > 1e-9) throw new RangeError('the chances at a circle must add up to 1');
  return { kind: 'chance', parts };
}
export function choice(...ways: readonly (readonly [name: string, then: Step])[]): Step {
  if (ways.length === 0) throw new RangeError('a square needs a way');
  return { kind: 'choice', ways };
}

const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const factor = (factors: readonly number[], year: number): number => {
  const f = year === 0 ? 1 : factors[year - 1];
  if (f === undefined) throw new RangeError(`no factor for year ${year}`);
  return f;
};

/** Worth today, with the best way taken at each choice. `factors[0]` belongs to year 1. */
export function worthToday(s: Step, factors: readonly number[]): number {
  switch (s.kind) {
    case 'stop':
      return 0;
    case 'cash':
      return tidy(s.amount * factor(factors, s.year) + worthToday(s.then, factors));
    case 'chance':
      return tidy(s.parts.reduce((a, [p, t]) => a + p * worthToday(t, factors), 0));
    case 'choice':
      return Math.max(...s.ways.map(([, t]) => worthToday(t, factors)));
  }
}

/** The name of the best way at a choice; undefined for other steps or a tie. */
export function bestWay(s: Step, factors: readonly number[]): string | undefined {
  if (s.kind !== 'choice') return undefined;
  const top = worthToday(s, factors);
  const best = s.ways.filter(([, t]) => top - worthToday(t, factors) < 1e-6);
  return best.length === 1 ? best[0]?.[0] : undefined;
}

/** All ends that can be reached if the best way is taken at each choice: joint chance and worth today. */
export function treeEnds(s: Step, factors: readonly number[], p = 1, sofar = 0): { p: number; x: number }[] {
  switch (s.kind) {
    case 'stop':
      return [{ p: tidy(p), x: tidy(sofar) }];
    case 'cash':
      return treeEnds(s.then, factors, p, sofar + s.amount * factor(factors, s.year));
    case 'chance':
      return s.parts.flatMap(([q, t]) => treeEnds(t, factors, p * q, sofar));
    case 'choice': {
      const top = worthToday(s, factors);
      const way = s.ways.find(([, t]) => top - worthToday(t, factors) < 1e-6);
      return way ? treeEnds(way[1], factors, p, sofar) : [];
    }
  }
}

/** Worth today of running a project for 1, 2, ... years and selling it then: flows up to that year and the sale value of that year. */
export function worthByYearOfSale(outlay: number, flows: readonly number[], sales: readonly number[], factors: readonly number[]): number[] {
  if (flows.length !== sales.length) throw new RangeError('one sale value for each year');
  let sum = -outlay;
  return flows.map((x, i) => {
    sum += x * factor(factors, i + 1);
    return tidy(sum + (sales[i] as number) * factor(factors, i + 1));
  });
}
