/**
 * Dissolution of a partnership firm: the result of the Realisation Account, the insolvency of one partner or of all, the
 * return of a premium, and the distribution of cash piece by piece.
 *
 * Partners are positions in a list, as in partnership.ts. A balance above 0 is owed to the partner, one below 0 by the
 * partner. Amounts are plain numbers that the caller rounds.
 */
import { shareOut } from './partnership';

const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

// ---------------------------------------------------------------- the Realisation Account

export interface Realisation {
  /** Assets moved to the account at book value, before any provision against them. */
  assets: number;
  /** Provisions against those assets, moved to the credit side. */
  provisions?: number;
  /** Outside liabilities moved to the account at book value. */
  liabilities: number;
  /** Cash received for assets, unrecorded ones too. */
  received: number;
  /** Agreed value of assets that partners take over. */
  takenOver?: number;
  /** Cash paid to outside creditors, unrecorded ones too. */
  paid: number;
  /** Agreed amount of liabilities that partners take over. */
  assumed?: number;
  /** Expenses that the firm bears, or the fixed amount allowed to a partner who bears them. */
  expenses?: number;
}

/** Profit on realisation; below 0 a loss. */
export const realisationResult = (r: Realisation): number =>
  r.liabilities + (r.provisions ?? 0) + r.received + (r.takenOver ?? 0) - r.assets - r.paid - (r.assumed ?? 0) - (r.expenses ?? 0);

/** Premium to be returned when a partnership for a fixed term ends early: the part for the months that are left. */
export const premiumReturned = (premium: number, termMonths: number, monthsRun: number): number => (premium * (termMonths - monthsRun)) / termMonths;

// ---------------------------------------------------------------- one partner is insolvent

/** The capitals in which a deficiency is borne under Garner v Murray: credit balances of the solvent partners only. */
export const capitalBasis = (lastAgreed: readonly number[], insolvent: readonly number[]): number[] =>
  lastAgreed.map((c, i) => (insolvent.includes(i) ? 0 : Math.max(0, c)));

export interface Insolvency {
  /** Balance of each partner after reserves and all other entries, but before the loss on realisation. */
  before: readonly number[];
  /** Loss on realisation; below 0 a profit. */
  loss: number;
  ratio: readonly number[];
  insolvent: readonly number[];
  /** What the private estate of each insolvent partner pays to the firm. */
  estate: readonly number[];
  /** The ratio in which the others bear the deficiency. */
  basis: readonly number[];
  /** Garner v Murray: each solvent partner brings in the own share of the loss in cash. */
  cashForLoss: boolean;
}

export interface InsolvencyResult {
  lossShares: number[];
  /** What each insolvent partner cannot pay; 0 for the others. */
  deficiency: number[];
  /** What each solvent partner bears of it. */
  borne: number[];
  /** Cash brought in for the loss. */
  broughtIn: number[];
  /** Paid out to each partner at the end; below 0 still to be paid in. */
  final: number[];
}

export function settleInsolvency(p: Insolvency): InsolvencyResult {
  const lossShares = shareOut(p.loss, p.ratio);
  const out = (i: number) => p.insolvent.includes(i);
  const deficiency = p.before.map((b, i) => (out(i) ? Math.max(0, at(lossShares, i) - b - at(p.estate, i)) : 0));
  const borne = shareOut(total(deficiency), p.basis);
  const broughtIn = p.before.map((_, i) => (p.cashForLoss && !out(i) ? Math.max(0, at(lossShares, i)) : 0));
  const final = p.before.map((b, i) => b - at(lossShares, i) + at(broughtIn, i) + (out(i) ? at(p.estate, i) : 0) + at(deficiency, i) - at(borne, i));
  return { lossShares, deficiency, borne, broughtIn, final };
}

// ---------------------------------------------------------------- all partners are insolvent

/** What a private estate leaves for the debts of the firm: private debts are paid first (section 49, Indian Partnership Act, 1932). */
export const surplusOfEstate = (assets: number, debts: number): number => Math.max(0, assets - debts);

/** Cash divided among claims of equal rank in proportion to their amounts, and never more than is due. */
export function payRateably(cash: number, claims: readonly number[]): number[] {
  const due = total(claims);
  return due === 0 ? claims.map(() => 0) : shareOut(Math.min(cash, due), claims);
}

// ---------------------------------------------------------------- cash distributed piece by piece

/** Cash paid down a list of ranks: each rank in full before the next one gets anything, and within a rank in proportion. */
export function payInOrder(cash: number, ranks: readonly (readonly number[])[]): { paid: number[][]; left: number } {
  let left = cash;
  const paid = ranks.map((claims) => {
    const now = payRateably(left, claims);
    left -= total(now);
    return now;
  });
  return { paid, left };
}

/**
 * Surplus capital method (highest relative capital): the order in which capitals are paid back. The first layer goes to
 * those with the highest capital for each unit of profit share, and the last one to all partners in their ratio.
 */
export function capitalLayers(capitals: readonly number[], ratio: readonly number[]): number[][] {
  const units = capitals.map((c, i) => Math.max(0, c) / at(ratio, i));
  const levels = [...new Set(units)].filter((u) => u > 0).sort((a, b) => b - a);
  return levels.map((top, k) => units.map((u, i) => (u >= top ? (top - (levels[k + 1] ?? 0)) * at(ratio, i) : 0)));
}

/** What each partner receives when `cash` in all has been paid out by the surplus capital method. */
export function paidByLayers(capitals: readonly number[], ratio: readonly number[], cash: number): number[] {
  const { paid } = payInOrder(cash, capitalLayers(capitals, ratio));
  return capitals.map((_, i) => total(paid.map((layer) => at(layer, i))));
}

export interface MaximumLoss {
  /** The loss if nothing more is ever received. */
  loss: number;
  /** Balances less the shares in this loss. */
  after: number[];
  /** One row for each time that debit balances had to be shared among the others: the balances after it. */
  rounds: number[][];
  payments: number[];
}

/**
 * Maximum loss method for one instalment. A partner whose balance would turn into a debit is treated as insolvent, and
 * the others bear the debit in the ratio `basis` (capitals under Garner v Murray, or the profit-sharing ratio if so agreed).
 */
export function maximumLoss(balances: readonly number[], ratio: readonly number[], cash: number, basis: readonly number[]): MaximumLoss {
  const loss = total(balances) - cash;
  const shares = shareOut(loss, ratio);
  const after = balances.map((b, i) => b - at(shares, i));
  const rounds: number[][] = [];
  let now = after;
  while (now.some((x) => x < -1e-9)) {
    const short = total(now.map((x) => Math.max(0, -x)));
    const cost = shareOut(short, now.map((x, i) => (x > 1e-9 ? at(basis, i) : 0)));
    now = now.map((x, i) => (x > 1e-9 ? x - at(cost, i) : 0));
    rounds.push(now);
  }
  return { loss, after, rounds, payments: now };
}
