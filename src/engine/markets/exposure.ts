/**
 * Transaction exposure in foreign currency: an open position, netting between companies of a group, cover in the money
 * market, by a forward contract and by an option, and early payment against credit. Rates are rupees for one unit of
 * foreign money. Interest is simple, with months as twelfths of a year. Results come back unrounded.
 */
export const grown = (pct: number, months: number): number => 1 + (pct * months) / 1200;

/** Gain (above nil) or loss of a position left open. `amount` is above nil for money to be received, below nil for money to be paid. */
export const openResult = (amount: number, before: number, after: number): number => amount * (after - before);

/** Cover of a payment in the money market: foreign money bought today and placed until the due date, with rupees borrowed for it. */
export function coverOfPayment(p: { amount: number; ask: number; placeAt: number; borrowAt: number; months: number }): { place: number; rupees: number; cost: number } {
  const place = p.amount / grown(p.placeAt, p.months);
  const rupees = place * p.ask;
  return { place, rupees, cost: rupees * grown(p.borrowAt, p.months) };
}
/** Cover of a receipt: foreign money borrowed today, changed at once, and paid back out of the receipt. */
export function coverOfReceipt(p: { amount: number; bid: number; borrowAt: number; placeAt: number; months: number }): { loan: number; rupees: number; proceeds: number } {
  const loan = p.amount / grown(p.borrowAt, p.months);
  const rupees = loan * p.bid;
  return { loan, rupees, proceeds: rupees * grown(p.placeAt, p.months) };
}

/** Rupees on the due date with a bought option. The premium is paid at the start and carries interest at `rate` until the due date. */
export function withOption(p: { kind: 'call' | 'put'; amount: number; strike: number; premium: number; rate: number; months: number; spot: number }): { used: boolean; premium: number; total: number } {
  const used = p.kind === 'call' ? p.spot > p.strike : p.spot < p.strike;
  const premium = p.amount * p.premium * grown(p.rate, p.months);
  const dealt = p.amount * (used ? p.strike : p.spot);
  return { used, premium, total: p.kind === 'call' ? dealt + premium : dealt - premium };
}

/** `owes[i][j]` is what company i pays to company j. Nets are above nil for a company that receives. */
export function netting(owes: readonly (readonly number[])[]): { pays: number[]; gets: number[]; net: number[]; before: number; after: number; pairs: number } {
  const n = owes.length;
  const cell = (i: number, j: number) => owes[i]?.[j] ?? 0;
  const ids = Array.from({ length: n }, (_, i) => i);
  const pays = ids.map((i) => ids.reduce((s, j) => s + cell(i, j), 0));
  const gets = ids.map((j) => ids.reduce((s, i) => s + cell(i, j), 0));
  const net = ids.map((i) => (gets[i] as number) - (pays[i] as number));
  return {
    pays, gets, net,
    before: pays.reduce((a, b) => a + b, 0),
    after: net.reduce((s, x) => s + Math.max(x, 0), 0),
    // What still flows if each pair of companies settles its difference on its own.
    pairs: ids.reduce((s, i) => s + ids.filter((j) => j > i).reduce((t, j) => t + Math.abs(cell(i, j) - cell(j, i)), 0), 0),
  };
}

/** Rupees that a seller gets for one unit under a clause: moves inside the band are the seller's, the part beyond it is shared. */
export function sharedRate(p: { base: number; now: number; bandPct: number; sellerPct: number }): number {
  const edge = p.base * (1 + ((p.now > p.base ? 1 : -1) * p.bandPct) / 100);
  const inside = Math.abs(p.now - p.base) <= Math.abs(edge - p.base);
  return inside ? p.now : edge + ((p.now - edge) * p.sellerPct) / 100;
}

/** Largest discount, in per cent, that a seller can give for payment at once instead of after `months` with a forward sale. */
export const evenDiscount = (spotBid: number, forwardBid: number, ratePct: number, months: number): number => (1 - forwardBid / (spotBid * grown(ratePct, months))) * 100;
