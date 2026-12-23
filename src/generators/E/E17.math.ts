/**
 * Pure calculations for E17 demand for money. Each returns the exact value; the templates round.
 * Amounts are in one money unit throughout; the interest rate is a decimal (0.08 for 8%).
 */

/** Fisher: V = PT ÷ M. */
export const transactionsVelocity = (M: number, P: number, T: number) => (P * T) / M;

/** Cambridge: Md = kPY. */
export const cashBalanceDemand = (k: number, P: number, Y: number) => k * P * Y;

/** Cambridge, with demand equal to the money stock: P = M ÷ kY. */
export const cambridgePrice = (M: number, k: number, Y: number) => M / (k * Y);
