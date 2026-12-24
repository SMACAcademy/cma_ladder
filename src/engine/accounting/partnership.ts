/**
 * Partnership accounts: shares and ratios, the division of a year's profit, goodwill by each method, what a change of
 * partners does to the capital accounts, and what is due to a partner who leaves.
 *
 * Partners are positions in a list, and every list of one firm keeps the same order. A partner who is not in the firm
 * has a share of 0. Shares are exact fractions; amounts are plain numbers that the caller rounds.
 */
import { Fraction } from '../math/fraction';

// ---------------------------------------------------------------- shares and ratios

const ZERO = new Fraction(0, 1);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

/** The share of each partner: 3:2 becomes 3/5 and 2/5. */
export function sharesOf(ratio: readonly number[]): Fraction[] {
  const parts = total(ratio);
  return ratio.map((r) => new Fraction(r, parts));
}

/** Shares as a ratio of whole numbers in lowest terms. Negative shares keep their sign. */
export function ratioOf(shares: readonly Fraction[]): number[] {
  const den = shares.reduce((d, s) => lcm(d, s.denominator), 1);
  const parts = shares.map((s) => (s.numerator * den) / s.denominator);
  const common = parts.reduce((g, p) => gcd(g, p), 0) || 1;
  return parts.map((p) => p / common + 0);
}

/** '19:17:9' */
export const ratioText = (ratio: readonly number[]): string => ratio.join(':');

/** `amount` divided among the partners in `ratio`. */
export function shareOut(amount: number, ratio: readonly number[]): number[] {
  const parts = total(ratio);
  return ratio.map((r) => (amount * r) / parts);
}

/** Old share less new share of each partner: above 0 a sacrifice, below 0 a gain. */
export function changeInShares(oldRatio: readonly number[], newRatio: readonly number[]): Fraction[] {
  const [before, after] = [sharesOf(oldRatio), sharesOf(newRatio)];
  return before.map((s, i) => s.sub(after[i] ?? ZERO));
}

/** What each partner gives up, in lowest terms; 0 for one who gives up nothing. */
export const sacrificingRatio = (oldRatio: readonly number[], newRatio: readonly number[]): number[] =>
  ratioOf(changeInShares(oldRatio, newRatio).map((c) => (c.numerator > 0 ? c : ZERO)));

/** What each partner gains, in lowest terms; 0 for one who gains nothing. */
export const gainingRatio = (oldRatio: readonly number[], newRatio: readonly number[]): number[] =>
  ratioOf(changeInShares(oldRatio, newRatio).map((c) => (c.numerator < 0 ? ZERO.sub(c) : ZERO)));

/** The new ratio, the newcomer last. `given` is the ratio in which the old partners give up the share; left out, it is their old ratio. */
export function ratioAfterAdmission(oldRatio: readonly number[], newcomer: Fraction, given: readonly number[] = oldRatio): number[] {
  const parts = sharesOf(given);
  return ratioOf([...sharesOf(oldRatio).map((s, i) => s.sub(newcomer.mul(parts[i] ?? ZERO))), newcomer]);
}

/** The new ratio when each old partner gives the newcomer a stated share. */
export const ratioAfterGifts = (oldRatio: readonly number[], given: readonly Fraction[]): number[] =>
  ratioOf([...sharesOf(oldRatio).map((s, i) => s.sub(given[i] ?? ZERO)), given.reduce((a, b) => a.add(b), ZERO)]);

/** The new ratio once partner `leaver` has gone, with 0 in that place. `taken` is the ratio in which the others take the share; left out, their old ratio. */
export function ratioAfterLeaving(oldRatio: readonly number[], leaver: number, taken: readonly number[] = oldRatio): number[] {
  const shares = sharesOf(oldRatio);
  const parts = sharesOf(taken.map((t, i) => (i === leaver ? 0 : t)));
  const free = shares[leaver] ?? ZERO;
  return ratioOf(shares.map((s, i) => (i === leaver ? ZERO : s.add(free.mul(parts[i] ?? ZERO)))));
}

// ---------------------------------------------------------------- the profit of a year

export interface YearTerms {
  /** Net profit for the year, after interest on partners' loans. */
  profit: number;
  ratio: readonly number[];
  /** Interest on capital due to each partner by the deed. */
  interestOnCapital?: readonly number[];
  /** Salary, commission or bonus due to each partner by the deed. */
  salaries?: readonly number[];
  /** Interest charged to each partner on drawings. */
  interestOnDrawings?: readonly number[];
}

export interface YearResult {
  interestOnCapital: number[];
  salaries: number[];
  interestOnDrawings: number[];
  /** Profit left to share; 0 when the profit does not cover the interest and salaries. */
  divisible: number;
  shares: number[];
  /** What the year adds to each partner's account, before drawings. */
  credit: number[];
}

/**
 * The Profit and Loss Appropriation Account of a profitable year. Interest on capital and salaries are appropriations:
 * when the profit cannot cover them, it is given out in the proportion of the amounts due.
 */
export function appropriate(t: YearTerms): YearResult {
  const none = t.ratio.map(() => 0);
  const due = { ioc: t.interestOnCapital ?? none, sal: t.salaries ?? none, iod: t.interestOnDrawings ?? none };
  const available = Math.max(0, t.profit) + total(due.iod);
  const claims = total(due.ioc) + total(due.sal);
  const part = claims > available ? available / claims : 1;
  const [interest, salaries] = [due.ioc.map((x) => x * part), due.sal.map((x) => x * part)];
  const divisible = claims > available ? 0 : available - claims;
  const shares = shareOut(divisible, t.ratio);
  return {
    interestOnCapital: interest,
    salaries,
    interestOnDrawings: [...due.iod],
    divisible,
    shares,
    credit: shares.map((s, i) => s + (interest[i] ?? 0) + (salaries[i] ?? 0) - (due.iod[i] ?? 0)),
  };
}

/** Interest on equal drawings: the total for the year at `rate` for the average time the money was out. */
export const interestOnDrawings = (drawn: number, rate: number, averageMonths: number): number => (drawn * rate * averageMonths) / 1200;

/** Commission as a percentage of the profit that is left after charging the commission itself. */
export const commissionAfterItself = (profit: number, rate: number): number => (profit * rate) / (100 + rate);

/** Shares when partner `who` is promised at least `least`; the others make up the shortfall in the ratio `borne`. */
export function withGuarantee(shares: readonly number[], who: number, least: number, borne: readonly number[]): { shortfall: number; shares: number[] } {
  const shortfall = Math.max(0, least - (shares[who] ?? 0));
  const cost = shareOut(shortfall, borne.map((b, i) => (i === who ? 0 : b)));
  return { shortfall, shares: shares.map((s, i) => (i === who ? s + shortfall : s - (cost[i] ?? 0))) };
}

/** What each partner should have had less what was given: credit when above 0, debit when below. The figures add to nothing. */
export const pastAdjustment = (due: readonly number[], given: readonly number[]): number[] => due.map((d, i) => d - (given[i] ?? 0));

// ---------------------------------------------------------------- goodwill

/** Average of past profits; with `weights` the weighted average. A loss is a negative figure. */
export function averageProfit(profits: readonly number[], weights: readonly number[] = profits.map(() => 1)): number {
  return profits.reduce((s, p, i) => s + p * (weights[i] ?? 0), 0) / total(weights);
}

export const goodwillByAverage = (average: number, years: number): number => average * years;
export const superProfit = (profit: number, capitalEmployed: number, rate: number): number => profit - (capitalEmployed * rate) / 100;
export const goodwillBySuperProfit = (extra: number, years: number): number => extra * years;
/** Present value of ₹ 1 a year for `years` years at `rate`. */
export const annuityFactor = (rate: number, years: number): number => (1 - (1 + rate / 100) ** -years) / (rate / 100);
export const goodwillByAnnuity = (extra: number, factor: number): number => extra * factor;
/** Capital that would earn the profit at the normal rate, less the capital really employed. */
export const goodwillByCapitalising = (profit: number, capitalEmployed: number, rate: number): number => (profit * 100) / rate - capitalEmployed;
export const goodwillFromSuperProfit = (extra: number, rate: number): number => (extra * 100) / rate;

/** Goodwill implied by what a newcomer brings for a share: the whole capital that this points to, less the capitals with the newcomer's. */
export function hiddenGoodwill(brought: number, share: Fraction, capitalsOfOthers: number): number {
  return (brought * share.denominator) / share.numerator - (capitalsOfOthers + brought);
}

/** Entry for a value that is not kept in the books: credit (above 0) for a partner who gives up a share, debit (below 0) for one who gains. */
export const adjustForChange = (value: number, oldRatio: readonly number[], newRatio: readonly number[]): number[] =>
  changeInShares(oldRatio, newRatio).map((c) => (value * c.numerator) / c.denominator);

// ---------------------------------------------------------------- revaluation

export interface ValueChanges {
  /** New value less book value of each asset; an asset not in the books counts in full. */
  assets: readonly number[];
  /** New amount less book amount of each liability. */
  liabilities: readonly number[];
}

/** Profit (or loss, below 0) on revaluation. */
export const revaluationProfit = (c: ValueChanges): number => total(c.assets) - total(c.liabilities);

/** Memorandum revaluation: the profit is credited in the old ratio and written back in the new one, so the books keep the old values. */
export function memorandumRevaluation(profit: number, oldRatio: readonly number[], newRatio: readonly number[]): { credited: number[]; writtenBack: number[]; net: number[] } {
  const [credited, writtenBack] = [shareOut(profit, oldRatio), shareOut(profit, newRatio)];
  return { credited, writtenBack, net: credited.map((c, i) => c - (writtenBack[i] ?? 0)) };
}

// ---------------------------------------------------------------- capitals in the new ratio

/** The whole capital of the firm when one partner's capital stands for that partner's share. */
export const wholeCapital = (capital: number, share: Fraction): number => (capital * share.denominator) / share.numerator;

/** Capital each partner should have, and what has to come in (above 0) or go out (below 0). */
export function capitalsInRatio(whole: number, ratio: readonly number[], present: readonly number[]): { wanted: number[]; change: number[] } {
  const wanted = shareOut(whole, ratio);
  return { wanted, change: wanted.map((w, i) => w - (present[i] ?? 0)) };
}

// ---------------------------------------------------------------- a partner who has left

/** Section 37, Indian Partnership Act, 1932: the yearly rate that may be claimed on an unpaid share when nothing else is agreed. */
export const SECTION_37_RATE = 6;

/** The two claims of section 37 for an unpaid share, of which the outgoing partner or the estate chooses one. */
export function section37(p: { unpaid: number; months: number; profitSince: number; othersCapital: number }): { interest: number; profit: number } {
  return {
    interest: (p.unpaid * SECTION_37_RATE * p.months) / 1200,
    profit: (p.profitSince * p.unpaid) / (p.unpaid + p.othersCapital),
  };
}

/** Profit of the part of a year up to a death, taking an even flow of profit over time. */
export const profitByTime = (yearly: number, months: number): number => (yearly * months) / 12;
/** The same by turnover: sales to the date of death at last year's rate of profit on sales. */
export const profitBySales = (lastProfit: number, lastSales: number, salesToDate: number): number => (salesToDate * lastProfit) / lastSales;

export interface Instalment {
  opening: number;
  interest: number;
  principal: number;
  paid: number;
  closing: number;
}

/** A loan account cleared by equal yearly parts of the principal, each paid with the year's interest. */
export function loanInstalments(loan: number, rate: number, years: number): Instalment[] {
  const principal = loan / years;
  return Array.from({ length: years }, (_, i) => {
    const opening = loan - principal * i;
    const interest = (opening * rate) / 100;
    return { opening, interest, principal, paid: principal + interest, closing: opening - principal };
  });
}

// ---------------------------------------------------------------- joint life policy

export interface PolicyYear {
  opening: number;
  premium: number;
  /** Taken off to bring the account down to the surrender value (added when below 0). */
  writtenOff: number;
  closing: number;
}

/** The Joint Life Policy Account kept at surrender value: one line for each year's premium. */
export function policyAtSurrenderValue(premium: number, surrenderValues: readonly number[]): PolicyYear[] {
  return surrenderValues.map((closing, i) => {
    const opening = i === 0 ? 0 : (surrenderValues[i - 1] ?? 0);
    return { opening, premium, writtenOff: opening + premium - closing, closing };
  });
}

/**
 * What all partners are credited with, in the old ratio, when a joint life policy is paid on a death: the money received
 * and any policy reserve, less what the Joint Life Policy Account has been debited with. With no policy in the books it is
 * the whole of the money.
 */
export const policyOnDeath = (p: { money: number; bookValue?: number; premium?: number; reserve?: number }): number =>
  p.money + (p.reserve ?? 0) - (p.bookValue ?? 0) - (p.premium ?? 0);
