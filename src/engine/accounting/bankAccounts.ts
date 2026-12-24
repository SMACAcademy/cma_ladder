/** Accounts of a bank: interest on assets that perform or do not, provisions on advances, rebate on bills discounted, and capital ratios. */

// ---------------------------------------------------------------- provisions

/** Provision rates in per cent, as the Reserve Bank's directions stand in December 2026. They end on 31 March 2027. */
export const PROVISION_RATES = {
  /** Farm credit, individual housing loans, micro and small enterprises. */
  standardFavoured: 0.25,
  /** Commercial real estate, and its residential housing part. */
  standardRealEstate: 1,
  standardRealEstateHousing: 0.75,
  standardOther: 0.4,
  subStandard: 15,
  subStandardUnsecured: 25,
  subStandardInfrastructure: 20,
  doubtfulSecured: { upToOne: 25, oneToThree: 40, overThree: 100 },
  doubtfulUnsecured: 100,
  loss: 100,
} as const;

export type DoubtfulAge = keyof typeof PROVISION_RATES.doubtfulSecured;

/** `x` at `rate` per cent, free of binary dust. */
export const at = (x: number, rate: number): number => Math.round(x * rate * 1e6) / 1e8;

export interface GuaranteedLoan {
  outstanding: number;
  /** What the security would fetch. */
  security: number;
  /** Guarantee on what the security leaves uncovered, in per cent; 0 for none. */
  cover?: number;
  /** The most that the guarantor pays. */
  coverLimit?: number;
}

export interface DoubtfulProvision {
  secured: number;
  uncovered: number;
  guaranteed: number;
  /** Neither secured nor guaranteed. */
  bare: number;
  onSecured: number;
  provision: number;
}

/** Provision on a doubtful advance: security first, then the guarantee, then 100% of the rest and a rate on the secured part. */
export function doubtfulProvision(loan: GuaranteedLoan, age: DoubtfulAge): DoubtfulProvision {
  const secured = Math.min(loan.security, loan.outstanding);
  const uncovered = loan.outstanding - secured;
  const guaranteed = Math.min(at(uncovered, loan.cover ?? 0), loan.coverLimit ?? Infinity);
  const bare = uncovered - guaranteed;
  const onSecured = at(secured, PROVISION_RATES.doubtfulSecured[age]);
  return { secured, uncovered, guaranteed, bare, onSecured, provision: onSecured + bare };
}

// ---------------------------------------------------------------- bills discounted

const DAY = 86_400_000;
/** Whole days from one date to another, the first not counted. */
export const daysBetween = (from: Date, to: Date): number => Math.round((to.getTime() - from.getTime()) / DAY);

/** Due date of a bill drawn for some months, with three days of grace. Dates are in UTC. */
export function dueDate(drawn: Date, months: number): Date {
  const last = new Date(Date.UTC(drawn.getUTCFullYear(), drawn.getUTCMonth() + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(drawn.getUTCFullYear(), drawn.getUTCMonth() + months, Math.min(drawn.getUTCDate(), last) + 3));
}

/** The part of the discount that belongs to the days after the year end. */
export const rebateOnBill = (amount: number, rate: number, daysLeft: number): number => (amount * rate * daysLeft) / 36_500;

/** Discount that is income of the year: what was unexpired at the start comes in, what is unexpired at the end goes out. */
export const discountEarned = (opening: number, received: number, closing: number): number => opening + received - closing;

// ---------------------------------------------------------------- capital

export interface Weighted {
  amount: number;
  /** Risk weight in per cent. */
  weight: number;
  /** Credit conversion factor in per cent for an item outside the Balance Sheet. */
  conversion?: number;
}

export const riskWeighted = (items: readonly Weighted[]): number => items.reduce((s, i) => s + at(at(i.amount, i.conversion ?? 100), i.weight), 0);

/** The ratio of capital to risk-weighted assets, in per cent. */
export const capitalRatio = (capital: number, weightedAssets: number): number => (capital / weightedAssets) * 100;

/** General provisions count in Tier 2 up to a percentage of the credit risk-weighted assets. */
export const tier2FromProvisions = (provisions: number, weightedAssets: number, limit: number): number => Math.min(provisions, at(weightedAssets, limit));
