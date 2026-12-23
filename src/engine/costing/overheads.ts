/**
 * Sharing overheads among departments: apportionment on a basis, and the ways of passing the cost of
 * service departments to production departments (direct, step, repeated distribution, simultaneous
 * equations). Pure functions on exact figures; the caller rounds.
 */
export type Shares = Readonly<Record<string, number>>;

const total = (xs: Shares) => Object.values(xs).reduce((a, b) => a + b, 0);

/** Split an amount in proportion to the weights. */
export function apportion(amount: number, weights: Shares): Record<string, number> {
  const all = total(weights);
  if (!(all > 0)) throw new RangeError('the weights must add to more than zero');
  return Object.fromEntries(Object.entries(weights).map(([k, w]) => [k, (amount * w) / all]));
}

export interface ServiceDept {
  name: string;
  cost: number;
  /** Percentage of its service that each other department takes; a missing one takes none. */
  gives: Shares;
}

const only = (gives: Shares, keep: readonly string[]): Shares => Object.fromEntries(Object.entries(gives).filter(([k]) => keep.includes(k)));

/** Direct method: work done for other service departments is ignored. */
export function directDistribution(production: Shares, services: readonly ServiceDept[]): Record<string, number> {
  const out: Record<string, number> = { ...production };
  for (const s of services) for (const [k, v] of Object.entries(apportion(s.cost, only(s.gives, Object.keys(production))))) out[k] = (out[k] ?? 0) + v;
  return out;
}

export interface StepResult {
  production: Record<string, number>;
  /** What each service department shares out, with what it received from those closed before it. */
  shared: Record<string, number>;
}

/** Step method: departments are closed in the order given, and a closed department receives nothing more. */
export function stepDistribution(production: Shares, services: readonly ServiceDept[]): StepResult {
  const out: Record<string, number> = { ...production };
  const left = Object.fromEntries(services.map((s) => [s.name, s.cost]));
  const shared: Record<string, number> = {};
  services.forEach((s, i) => {
    const open = [...Object.keys(production), ...services.slice(i + 1).map((x) => x.name)];
    shared[s.name] = left[s.name] ?? 0;
    for (const [k, v] of Object.entries(apportion(shared[s.name] as number, only(s.gives, open)))) {
      if (k in out) out[k] = (out[k] ?? 0) + v;
      else left[k] = (left[k] ?? 0) + v;
    }
  });
  return { production: out, shared };
}

/** Two service departments that serve each other: the full cost of each, by simultaneous equations. */
export function reciprocalTotals(a: ServiceDept, b: ServiceDept): [number, number] {
  const aToB = (a.gives[b.name] ?? 0) / total(a.gives);
  const bToA = (b.gives[a.name] ?? 0) / total(b.gives);
  const x = (a.cost + bToA * b.cost) / (1 - aToB * bToA);
  return [x, b.cost + aToB * x];
}

/** Production departments after the full cost of two service departments has been shared out. */
export function reciprocalDistribution(production: Shares, a: ServiceDept, b: ServiceDept): Record<string, number> {
  const totals = reciprocalTotals(a, b);
  const out: Record<string, number> = { ...production };
  [a, b].forEach((s, i) => {
    for (const k of Object.keys(production)) out[k] = (out[k] ?? 0) + ((totals[i] as number) * (s.gives[k] ?? 0)) / total(s.gives);
  });
  return out;
}

export interface Round {
  from: string;
  /** What is shared out, always the whole balance of the department. */
  amount: number;
  shares: Record<string, number>;
}

/**
 * Repeated distribution in whole rupees. Two service departments are closed in turn, each share to the
 * nearest rupee, with the first production department taking what rounding leaves. Once a balance is below
 * `stopBelow`, it is shared among the production departments only, which ends the work.
 */
export function repeatedDistribution(production: Shares, a: ServiceDept, b: ServiceDept, stopBelow: number): { rounds: Round[]; production: Record<string, number> } {
  const out: Record<string, number> = { ...production };
  const names = Object.keys(production);
  const balance: Record<string, number> = { [a.name]: a.cost, [b.name]: b.cost };
  const rounds: Round[] = [];
  for (let turn = 0; ; turn++) {
    const s = turn % 2 === 0 ? a : b;
    const other = turn % 2 === 0 ? b : a;
    const amount = balance[s.name] as number;
    if (amount === 0) break;
    const last = turn > 1 && amount < stopBelow;
    const exact = apportion(amount, last ? only(s.gives, names) : s.gives);
    const shares = Object.fromEntries(Object.entries(exact).map(([k, v]) => [k, Math.round(v + 1e-9)]));
    const first = names[0] as string;
    shares[first] = (shares[first] ?? 0) + amount - total(shares);
    rounds.push({ from: s.name, amount, shares });
    for (const k of names) out[k] = (out[k] ?? 0) + (shares[k] ?? 0);
    balance[s.name] = 0;
    balance[other.name] = (balance[other.name] as number) + (shares[other.name] ?? 0);
    if (last) break;
  }
  return { rounds, production: out };
}
