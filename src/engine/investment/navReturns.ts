/**
 * Units of a fund: net asset value, loads, return of a holding, units from reinvestment and bonus, expenses, and the
 * two returns over several periods. Rates are in per cent (12 means 12%); loads and expense ratios as well.
 */
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Net assets for one unit. */
export const navOf = (assets: readonly number[], debts: readonly number[], units: number): number => (sum(assets) - sum(debts)) / units;
/** What the holder gets for one unit after an exit load on the NAV. */
export const afterExitLoad = (nav: number, load: number): number => nav * (1 - load / 100);
/** Price of a unit when a front load is a part of the price paid. */
export const priceWithFrontLoad = (nav: number, load: number): number => nav / (1 - load / 100);

/** Return of a period: change of the NAV and payouts, on the NAV at the start. */
export const unitReturn = (start: number, end: number, payouts = 0): number => ((end - start + payouts) / start) * 100;
/** A return of some days or months as a simple yearly rate. */
export const yearlySimple = (ret: number, held: number, year: number): number => (ret * year) / held;
/** A return of several years as a compound yearly rate. */
export const yearlyCompound = (ret: number, years: number): number => ((1 + ret / 100) ** (1 / years) - 1) * 100;

/** Units after a payout has bought new units at the NAV of that day (after the payout). */
export const reinvested = (units: number, payout: number, nav: number): number => units * (1 + payout / nav);
/** Units after a bonus of `a` new units for every `b` held. */
export const withBonus = (units: number, a: number, b: number): number => units * (1 + a / b);

/** Expenses of a year on the average of opening and closing net assets, in per cent. */
export const expenseRatio = (expenses: number, opening: number, closing: number): number => (expenses / ((opening + closing) / 2)) * 100;
/** What the money at work must earn if `initial`% of each rupee never gets there and `running`% of it is spent each year, for an income of `wish`% on all the money paid. */
export const neededReturn = (wish: number, initial: number, running: number): number => wish / (1 - initial / 100) + running;

export interface Stage {
  /** Worth at the start of the stage, after money has come in or gone out. */
  start: number;
  /** Worth at its end, before the next money moves. */
  end: number;
}
/** Growth factor of one rupee that stays all the time. */
export const growthOf = (stages: readonly Stage[]): number => stages.reduce((g, s) => g * (s.end / s.start), 1);
/** Time weighted return for one period, over stages that together last `periods`. */
export const timeWeighted = (stages: readonly Stage[], periods = stages.length): number => (growthOf(stages) ** (1 / periods) - 1) * 100;
/**
 * Rupee weighted return: the rate at which all flows of the holder have a present value of nil. `flows[i]` comes at
 * time i, below nil when paid in. The flows must change their sign once.
 */
export function rupeeWeighted(flows: readonly number[]): number {
  const left = (r: number) => flows.reduce((b, f) => b * (1 + r) + f, 0) * (Math.sign(flows[0] as number));
  let [lo, hi] = [-0.99, 10];
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (left(mid) > 0) hi = mid;
    else lo = mid;
  }
  return ((lo + hi) / 2) * 100;
}
