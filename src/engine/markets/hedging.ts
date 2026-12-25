/** Hedging with futures: the ratio of least variance, the number of lots, hedges by beta, and the result of a hedge, also if it is rolled over. */
/** Futures sold per unit owned, so that the hedged result varies least. Spreads in the same unit. */
export const leastVarianceRatio = (r: number, spreadGoods: number, spreadFutures: number): number => (r * spreadGoods) / spreadFutures;
/** Part of the variance that the best hedge takes away. */
export const partRemoved = (r: number): number => r * r;
/** Standard deviation left with `ratio` futures sold per unit. */
export const spreadLeft = (r: number, goods: number, futures: number, ratio: number): number => Math.sqrt(Math.max(0, goods ** 2 + (ratio * futures) ** 2 - 2 * ratio * r * goods * futures));

/** Lots before rounding. */
export const lotsFor = (units: number, lot: number, ratio = 1): number => (units * ratio) / lot;
/** Lots of index futures that bring the beta to `target`: positive means buy, negative means sell. */
export const lotsForBeta = (value: number, beta: number, contract: number, target = 0): number => ((target - beta) * value) / contract;
export const betaWith = (value: number, beta: number, contract: number, lots: number): number => beta + (lots * contract) / value;

/** Price per unit after a hedge, for a seller with a short hedge and for a buyer with a long hedge alike. */
export const priceAfterHedge = (spotEnd: number, futuresStart: number, futuresEnd: number): number => spotEnd + futuresStart - futuresEnd;
/** A hedge that is rolled over: each leg is opened at the first price and closed at the second. */
export const priceAfterRolling = (spotEnd: number, legs: readonly (readonly [number, number])[]): number => legs.reduce((p, [open, close]) => p + open - close, spotEnd);
