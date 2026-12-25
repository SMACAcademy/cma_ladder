/**
 * Reading financial statements: ratios and periods, percentages of a base, cash and fund flows worked back from
 * balances, and the three published scores (Altman, Beneish, Piotroski). Pure functions; nothing is rounded.
 */

export const average = (a: number, b: number): number => (a + b) / 2;
/** How long a balance stands, in days or months: 12 months × balance ÷ yearly flow. */
export const period = (balance: number, yearlyFlow: number, yearLength: number): number => (balance * yearLength) / yearlyFlow;
export const percentOf = (part: number, whole: number): number => (part / whole) * 100;
/** Change over the earlier figure, in percent of it. */
export const percentChange = (from: number, to: number): number => ((to - from) / from) * 100;

/** The payment of a year behind a liability: opening balance + charge of the year − closing balance. */
export const paidInYear = (opening: number, charge: number, closing: number): number => opening + charge - closing;
/** What came in from customers: opening debtors + credit sales − closing debtors − what was settled without cash. */
export const receivedInYear = (opening: number, sales: number, closing: number, withoutCash = 0): number => opening + sales - closing - withoutCash;
/** Purchases behind a cost of goods sold. */
export const purchasesOf = (cost: number, openingStock: number, closingStock: number): number => cost + closingStock - openingStock;
/** Additions to an asset: closing + what left the account (sold, written off) − opening. */
export const addedInYear = (opening: number, left: number, closing: number): number => closing + left - opening;

// ---------------------------------------------------------------- Altman

export type AltmanVersion = 'public' | 'private' | 'general';
export interface AltmanRatios {
  /** Working capital ÷ total assets. */
  x1: number;
  /** Retained earnings ÷ total assets. */
  x2: number;
  /** Profit before interest and tax ÷ total assets. */
  x3: number;
  /** Equity ÷ total liabilities: at market value for `public`, at book value for the other two. */
  x4: number;
  /** Sales ÷ total assets; not used by `general`. */
  x5?: number;
}
/**
 * Weights and zone limits: the 1968 model for listed manufacturers (sales weight 0.999, used as 1.0), the 1983
 * revision for manufacturers that are not listed, and the four-ratio model for other firms.
 */
export const ALTMAN = {
  public: { weights: [1.2, 1.4, 3.3, 0.6, 1.0], distress: 1.81, safe: 2.99 },
  private: { weights: [0.717, 0.847, 3.107, 0.42, 0.998], distress: 1.23, safe: 2.9 },
  general: { weights: [6.56, 3.26, 6.72, 1.05, 0], distress: 1.1, safe: 2.6 },
} as const satisfies Record<AltmanVersion, { weights: readonly [number, number, number, number, number]; distress: number; safe: number }>;

export function altmanScore(version: AltmanVersion, r: AltmanRatios): number {
  const w = ALTMAN[version].weights;
  return w[0] * r.x1 + w[1] * r.x2 + w[2] * r.x3 + w[3] * r.x4 + w[4] * (r.x5 ?? 0);
}
export type Zone = 'safe' | 'grey' | 'distress';
export const altmanZone = (version: AltmanVersion, z: number): Zone => (z > ALTMAN[version].safe ? 'safe' : z < ALTMAN[version].distress ? 'distress' : 'grey');

// ---------------------------------------------------------------- Beneish

export const BENEISH = { constant: -4.84, dsri: 0.92, gmi: 0.528, aqi: 0.404, sgi: 0.892, depi: 0.115, sgai: -0.172, tata: 4.679, lvgi: -0.327 } as const;
export const BENEISH_LIMIT = -1.78;
export type BeneishInputs = Record<Exclude<keyof typeof BENEISH, 'constant'>, number>;
export const beneishScore = (x: BeneishInputs): number =>
  (Object.keys(x) as (keyof BeneishInputs)[]).reduce<number>((sum, k) => sum + BENEISH[k] * x[k], BENEISH.constant);
/** A score above the limit (nearer to nil) is a warning that profit may have been managed. */
export const beneishWarns = (m: number): boolean => m > BENEISH_LIMIT;

// ---------------------------------------------------------------- Piotroski

export interface PiotroskiYear {
  /** Net profit and operating cash flow as a share of total assets at the start of the year. */
  roa: number;
  cfo: number;
  /** Long-term debt ÷ average total assets. */
  leverage: number;
  currentRatio: number;
  grossMargin: number;
  assetTurnover: number;
}
export const PIOTROSKI_SIGNALS = ['profit', 'cash', 'better return', 'cash above profit', 'less debt', 'more liquid', 'no new shares', 'better margin', 'better turnover'] as const;
/** The nine points in the order of `PIOTROSKI_SIGNALS`. */
export function piotroski(now: PiotroskiYear, before: PiotroskiYear, sharesIssued: boolean): boolean[] {
  return [
    now.roa > 0,
    now.cfo > 0,
    now.roa > before.roa,
    now.cfo > now.roa,
    now.leverage < before.leverage,
    now.currentRatio > before.currentRatio,
    !sharesIssued,
    now.grossMargin > before.grossMargin,
    now.assetTurnover > before.assetTurnover,
  ];
}
