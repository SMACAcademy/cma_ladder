/**
 * Joint products and by-products: sharing the cost of a common process, and the choice between selling
 * at split-off and processing further.
 *
 *   share of a product      = joint cost × its base ÷ total of the bases
 *   net realisable value    = final sales value − cost after split-off (selling cost included)
 *   constant gross margin   = joint cost share is what leaves every product the margin of the whole firm
 *   reverse cost            = joint cost share of a by-product is its sales value − profit − later costs
 *
 * Pure functions on exact figures; the caller rounds.
 */

const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Joint cost shared in the ratio of any base: units, points, sales value or net realisable value. */
export function apportion(jointCost: number, bases: readonly number[]): number[] {
  const total = add(bases);
  if (!(jointCost >= 0) || bases.some((b) => !Number.isFinite(b) || b < 0) || total <= 0) throw new RangeError('joint cost and bases must not be negative, and some base must be above zero');
  return bases.map((b) => (jointCost * b) / total);
}

export interface JointProduct {
  /** Sales value of the output in its final form. */
  sales: number;
  /** Cost after split-off that this product alone causes, selling cost included. */
  after: number;
}

export const netRealisable = (p: JointProduct): number => p.sales - p.after;

/** Joint cost shares that leave the same gross margin rate on every product. A share can be negative. */
export function constantMargin(jointCost: number, products: readonly JointProduct[]): { rate: number; shares: number[] } {
  const sales = add(products.map((p) => p.sales));
  if (sales <= 0) throw new RangeError('sales must be above zero');
  const rate = (sales - jointCost - add(products.map((p) => p.after))) / sales;
  return { rate, shares: products.map((p) => p.sales * (1 - rate) - p.after) };
}

/** Joint cost that a by-product can bear: its sales value less its usual profit, selling cost and later cost. */
export const reverseCost = (sales: number, profit: number, selling: number, after: number): number => sales - profit - selling - after;

/** What further processing adds to the profit of the firm. Joint cost plays no part. */
export const furtherGain = (atSplitOff: number, final: JointProduct): number => final.sales - final.after - atSplitOff;
