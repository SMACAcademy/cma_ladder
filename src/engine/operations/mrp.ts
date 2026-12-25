/** Material requirements planning: from gross to net requirement, over weeks and through the levels of a product tree. */

export interface ItemPlan {
  /** Units needed at the start of each week. */
  gross: readonly number[];
  /** Units on order already, by the week in which they come in. */
  scheduled?: readonly number[];
  onHand: number;
  /** Stock that is to stay in the store. */
  safety?: number;
  /** Weeks from order to receipt. */
  lead: number;
  /** Orders are whole multiples of this; 1 stands for lot for lot. */
  lot?: number;
}
export interface PlanRows {
  net: number[];
  receipts: number[];
  releases: number[];
  /** Stock at the end of each week, with the planned receipts. */
  stock: number[];
  /** Units that should have been ordered before the first week of the table. */
  late: number;
}

export function planItem(p: ItemPlan): PlanRows {
  const { lot = 1, safety = 0 } = p;
  let stock = p.onHand;
  const out: PlanRows = { net: [], receipts: [], releases: p.gross.map(() => 0), stock: [], late: 0 };
  p.gross.forEach((g, i) => {
    const before = stock + (p.scheduled?.[i] ?? 0) - g;
    const net = Math.max(0, safety - before);
    const receipt = Math.ceil(net / lot) * lot;
    stock = before + receipt;
    out.net.push(net);
    out.receipts.push(receipt);
    out.stock.push(stock);
    if (i >= p.lead) out.releases[i - p.lead] = receipt;
    else out.late += receipt;
  });
  return out;
}

/** The parts that go straight into one unit of each item. */
export type Tree = Readonly<Record<string, readonly { part: string; per: number }[]>>;

/** Items in an order in which every parent comes before its parts, whatever the levels at which a part is used. */
export function byLevel(tree: Tree, top: string): string[] {
  const level: Record<string, number> = {};
  const visit = (item: string, l: number) => {
    level[item] = Math.max(level[item] ?? 0, l);
    for (const c of tree[item] ?? []) visit(c.part, l + 1);
  };
  visit(top, 0);
  return Object.keys(level).sort((a, b) => (level[a] as number) - (level[b] as number));
}

export interface Need { gross: number; net: number }
/** Gross and net requirement of every item for an order. Stock is taken off at each level before the parts are worked out. */
export function requirements(tree: Tree, top: string, quantity: number, stock: Readonly<Record<string, number>> = {}): Record<string, Need> {
  const gross: Record<string, number> = { [top]: quantity };
  const out: Record<string, Need> = {};
  for (const item of byLevel(tree, top)) {
    const g = gross[item] ?? 0;
    const net = Math.max(0, g - (stock[item] ?? 0));
    out[item] = { gross: g, net };
    for (const c of tree[item] ?? []) gross[c.part] = (gross[c.part] ?? 0) + net * c.per;
  }
  return out;
}

/** Weeks from the first order to the finished item, if nothing is in stock: the longest way through the tree. */
export const totalLead = (tree: Tree, lead: Readonly<Record<string, number>>, item: string): number =>
  (lead[item] ?? 0) + Math.max(0, ...(tree[item] ?? []).map((c) => totalLead(tree, lead, c.part)));

export interface LotCost { setUps: number; held: number; total: number }
/** Cost of a set of receipts: a set-up for each, and holding on the stock at the end of each week. */
export function lotCost(gross: readonly number[], receipts: readonly number[], setUp: number, hold: number): LotCost {
  let [stock, held] = [0, 0];
  gross.forEach((g, i) => {
    stock += (receipts[i] ?? 0) - g;
    held += stock;
  });
  const setUps = receipts.filter((r) => r > 0).length;
  return { setUps, held, total: setUps * setUp + held * hold };
}
