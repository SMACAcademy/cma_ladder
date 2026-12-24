/** Insurance claims for stock and for loss of profit: the average clause, the rate of gross profit after a change in prices, and the test of extra running cost. */

/** The claim under a policy with an average clause: the loss, cut in the ratio of the sum insured to the full value when too little was insured. */
export function claimWithAverage(loss: number, value: number, insured: number): number {
  if (!(value > 0) || loss < 0 || insured < 0) throw new RangeError('claimWithAverage needs a value above zero and no negative amounts');
  return insured >= value ? loss : (loss * insured) / value;
}

/** Gross profit as a percentage of sales after selling prices rise by `selling` per cent and cost by `cost` per cent. */
export function rateAfterPriceChange(oldRate: number, selling: number, cost: number): number {
  return 100 - ((100 - oldRate) * (100 + cost)) / (100 + selling);
}

/** Stock on hand by estimate: opening stock, purchases and direct expenses, less the cost of the goods sold. */
export function estimatedStock(opening: number, added: number, sales: number, rate: number): number {
  return opening + added - (sales * (100 - rate)) / 100;
}

export interface CostOfWorking {
  /** What was really spent. */
  spent: number;
  /** Turnover that the spending kept from being lost. */
  saved: number;
  /** Rate of gross profit, per cent. */
  rate: number;
  netProfit: number;
  insuredCharges: number;
  uninsuredCharges: number;
}

/** The three limits on extra running cost in a claim for loss of profit, and the least of them, which is allowed. */
export function costOfWorkingAllowed(c: CostOfWorking): { tests: [number, number, number]; allowed: number } {
  const insured = c.netProfit + c.insuredCharges;
  const tests: [number, number, number] = [c.spent, (c.saved * c.rate) / 100, (c.spent * insured) / (insured + c.uninsuredCharges)];
  return { tests, allowed: Math.min(...tests) };
}
