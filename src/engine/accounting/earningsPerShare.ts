/** Earnings per share: weighted average of equity shares, bonus and rights, options, convertibles, and the order in which potential shares are tested. */

/** Shares added (or, with a minus, bought back) part of the way through a year. */
export interface ShareMove {
  shares: number;
  /** Months of the year for which the move counts. */
  months: number;
}

/** Shares outstanding on average over a year of twelve months. */
export const weightedShares = (opening: number, moves: readonly ShareMove[]): number => moves.reduce((s, m) => s + (m.shares * m.months) / 12, opening);

/** Partly paid shares as a number of fully paid ones, where dividends follow the amount paid up. */
export const asFullyPaid = (shares: number, paid: number, face: number): number => (shares * paid) / face;

export interface RightsTerms {
  /** Market price just before the rights are used. */
  market: number;
  /** Price asked for a new share. */
  price: number;
  /** New shares offered for each `held` shares. */
  offered: number;
  held: number;
}
/** What one share should be worth just after a rights issue. */
export const exRightsPrice = (t: RightsTerms): number => (t.held * t.market + t.offered * t.price) / (t.held + t.offered);
/** What earlier numbers of shares are multiplied by because of the bonus inside a rights issue. */
export const rightsFactor = (t: RightsTerms): number => t.market / exRightsPrice(t);

/** Shares that options bring in for no consideration, at the average market price of the period. None if the price is not below the market. */
export const freeShares = (options: number, exercise: number, market: number): number => Math.max(0, options - (options * exercise) / market);

/** One series of potential shares: what its conversion adds to earnings, and to the number of shares. */
export interface Potential {
  id: string;
  earnings: number;
  shares: number;
}
export interface DilutionStep extends Potential {
  perShare: number;
  dilutive: boolean;
  /** Earnings, shares and earnings per share after this step; unchanged if the series is left out. */
  totalEarnings: number;
  totalShares: number;
  eps: number;
}
export interface Dilution {
  basic: number;
  steps: DilutionStep[];
  earnings: number;
  shares: number;
  diluted: number;
}

/** Test each series from the lowest earnings per extra share to the highest, and take in only those that lower earnings per share. */
export function dilution(earnings: number, shares: number, potentials: readonly Potential[]): Dilution {
  let [e, s] = [earnings, shares];
  const steps = potentials
    .map((p) => ({ ...p, perShare: p.earnings / p.shares }))
    .sort((a, b) => a.perShare - b.perShare)
    .map((p): DilutionStep => {
      const dilutive = (e + p.earnings) / (s + p.shares) < e / s;
      if (dilutive) [e, s] = [e + p.earnings, s + p.shares];
      return { ...p, dilutive, totalEarnings: e, totalShares: s, eps: e / s };
    });
  return { basic: earnings / shares, steps, earnings: e, shares: s, diluted: e / s };
}
