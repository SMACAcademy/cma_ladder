/** Consignment: invoice price and loading, commission, the value of unsold and lost goods, and the profit. */

/** How a loading is stated: as a percentage of cost or of the invoice price. */
export type LoadingBasis = 'cost' | 'invoice';

/** Loading as a fraction of cost: 25% on cost is 1/4, and so is 20% on the invoice price. */
const ofCost = (pct: number, basis: LoadingBasis) => (basis === 'cost' ? pct / 100 : pct / (100 - pct));

export const invoicePrice = (cost: number, pct: number, basis: LoadingBasis): number => cost * (1 + ofCost(pct, basis));

/** The loading contained in goods shown at `invoice`. */
export function loadingIn(invoice: number, pct: number, basis: LoadingBasis): number {
  const f = ofCost(pct, basis);
  return (invoice * f) / (1 + f);
}

export interface CommissionTerms {
  sales: number;
  /** Ordinary commission, per cent of total sales. */
  ordinaryPct: number;
  /** Del credere commission, per cent of total sales. */
  delCrederePct?: number;
  /** Overriding commission: per cent of the sales above `above`. */
  overriding?: { pct: number; above: number };
}

export function commission(t: CommissionTerms): number {
  const extra = t.overriding ? (Math.max(0, t.sales - t.overriding.above) * t.overriding.pct) / 100 : 0;
  return (t.sales * (t.ordinaryPct + (t.delCrederePct ?? 0))) / 100 + extra;
}

export interface Lot {
  units: number;
  /** Cost to the consignor of one unit. */
  unitCost: number;
  /** The consignor's expenses on the whole lot. */
  consignorExpenses: number;
  /** The consignee's expenses up to the godown: unloading, carriage inward and the like. */
  consigneeInward?: number;
  /** Units lost on the way by an abnormal cause. */
  lostInTransit?: number;
  /** Units lost by an unavoidable cause, such as drying or leakage. */
  normalLoss?: number;
}

/** Cost of one unit while the goods are on the way: only the consignor's expenses have been met. */
export const unitCostInTransit = (l: Lot): number => l.unitCost + l.consignorExpenses / l.units;

/** Cost of one good unit in the consignee's godown. The good units bear the normal loss, but not an abnormal one. */
export function unitCostInGodown(l: Lot): number {
  const received = l.units - (l.lostInTransit ?? 0);
  return (received * unitCostInTransit(l) + (l.consigneeInward ?? 0)) / (received - (l.normalLoss ?? 0));
}

export interface Outcome extends Lot {
  unitsSold: number;
  sales: number;
  consigneeSelling?: number;
  commission: number;
}

export interface ConsignmentResult {
  unsold: number;
  stock: number;
  transitLoss: number;
  /** Credit side less debit side of the Consignment Account. */
  profit: number;
}

export function consignmentResult(o: Outcome): ConsignmentResult {
  const unsold = o.units - (o.lostInTransit ?? 0) - (o.normalLoss ?? 0) - o.unitsSold;
  if (unsold < 0) throw new RangeError('more units sold than were available');
  const stock = unsold * unitCostInGodown(o);
  const transitLoss = (o.lostInTransit ?? 0) * unitCostInTransit(o);
  const debits = o.units * o.unitCost + o.consignorExpenses + (o.consigneeInward ?? 0) + (o.consigneeSelling ?? 0) + o.commission;
  return { unsold, stock, transitLoss, profit: o.sales + stock + transitLoss - debits };
}
