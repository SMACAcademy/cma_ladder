/**
 * Accounts of a dependent branch (A52): the load in goods sent at invoice price, and a branch's year worked at invoice price as in
 * the stock and debtors system. Every system of branch accounts gives the same profit.
 */

/** Cost and invoice price of the same goods, in whole parts: cost plus 25% is 4 and 5. */
export interface Pricing {
  cost: number;
  price: number;
}

/** The head office's profit in goods at invoice price. */
export const loadIn = (atInvoice: number, p: Pricing): number => (atInvoice * (p.price - p.cost)) / p.price;
export const costIn = (atInvoice: number, p: Pricing): number => (atInvoice * p.cost) / p.price;
export const invoiced = (atCost: number, p: Pricing): number => (atCost * p.price) / p.cost;

export interface BranchInput {
  pricing: Pricing;
  /** Goods, all at invoice price. */
  openStock: number;
  sent: number;
  /** Sent back by the branch to the head office. */
  returned?: number;
  /** Sent back by customers straight to the head office. */
  direct?: number;
  normalLoss?: number;
  /** Goods lost through a mishap or found short. A surplus is a negative figure. */
  abnormalLoss?: number;
  /** Sales at the prices charged to customers. */
  cashSales: number;
  creditSales: number;
  /** Returned by customers to the branch, at the prices charged to them. */
  returnsIn?: number;
  /** What the price charged for the net sales is above their invoice price. */
  excess?: number;
  /** What the price charged for the goods returned straight to the head office was above their invoice price. */
  directExcess?: number;
  openDebtors?: number;
  received?: number;
  discount?: number;
  badDebts?: number;
  /** Rent, salaries, petty expenses and the like. */
  expenses?: number;
  /** Insurance money for goods lost. */
  claim?: number;
}

export interface BranchResult {
  closeStock: number;
  closeDebtors: number;
  /** Net sales at the prices charged. */
  netSales: number;
  /** Balance of the Branch Adjustment Account. */
  gross: number;
  net: number;
}

export function branchYear(b: BranchInput): BranchResult {
  const { returned = 0, direct = 0, normalLoss = 0, abnormalLoss = 0, returnsIn = 0, excess = 0, directExcess = 0, openDebtors = 0, received = 0, discount = 0, badDebts = 0, expenses = 0, claim = 0 } = b;
  const load = (x: number) => loadIn(x, b.pricing);
  const netSales = b.cashSales + b.creditSales - returnsIn - direct - directExcess;
  const closeStock = b.openStock + b.sent - returned - direct - (netSales - excess) - normalLoss - abnormalLoss;
  const gross = load(b.openStock) + load(b.sent - returned - direct) + excess - load(closeStock) - normalLoss - load(abnormalLoss);
  const net = gross - costIn(abnormalLoss, b.pricing) + claim - expenses - discount - badDebts;
  const closeDebtors = openDebtors + b.creditSales - returnsIn - direct - directExcess - received - discount - badDebts;
  return { closeStock, closeDebtors, netSales, gross, net };
}
