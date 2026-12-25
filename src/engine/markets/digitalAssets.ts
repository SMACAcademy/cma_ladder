/** Sums of digital assets: tax without set-off, tax deducted at source, a loan on coins, a run on a stablecoin, and the income of one token. */

export interface Deal { sale: number; cost: number }

/** Income from transfers: gains are added, and losses count as nothing. Fees are never deducted. */
export const assetIncome = (deals: readonly Deal[]): number => deals.reduce((s, d) => s + Math.max(0, d.sale - d.cost), 0);

/** Tax at a flat rate with cess on the tax. */
export const flatTax = (income: number, ratePct: number, cessPct: number): number => (income * ratePct * (100 + cessPct)) / 10_000;

/** Tax that the payer deducts from one payment: on the full price, and nothing up to the limit. */
export const deducted = (price: number, pct: number, limit: number): number => (price <= limit ? 0 : (price * pct) / 100);

/** Fall of the price, in percent, at which coins given as security reach the least cover. */
export const fallToSale = (coins: number, loan: number, coverPct: number): number => 100 - (loan * coverPct) / coins;

/** What is left behind each token, in hundredths of its face value, after holders of `redeemed` tokens were paid in full. Bonds are sold at `bondPct` of their book value. */
export const leftPerToken = (s: { cash: number; bonds: number; bondPct: number; issued: number; redeemed: number }): number =>
  ((s.cash + (s.bonds * s.bondPct) / 100 - s.redeemed) * 100) / (s.issued - s.redeemed);

/** Yearly income of a holder of some tokens on a building. */
export const tokenIncome = (rent: number, costs: number, tokens: number, held: number): number => ((rent - costs) * held) / tokens;
