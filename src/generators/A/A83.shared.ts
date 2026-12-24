/** A83: profit under the three concepts of capital maintenance. Shared by the templates, the pack and the written questions. */

export interface Capital {
  opening: number;
  closing: number;
  /** Paid in by owners, and paid out to owners, both on the last day. */
  paidIn?: number;
  paidOut?: number;
}
export type Concept = 'money' | 'power' | 'physical';

/** Capital that has to be kept: the money, the money with general inflation, or what the same goods cost today. */
export const toKeep = (concept: Concept, opening: number, inflation: number, todaysCost: number): number =>
  concept === 'money' ? opening : concept === 'power' ? (opening * (100 + inflation)) / 100 : todaysCost;

/** Closing net assets, without the dealings with owners, above the capital to be kept. */
export const profitAbove = ({ closing, paidIn = 0, paidOut = 0 }: Capital, keep: number): number => closing + paidOut - paidIn - keep;
