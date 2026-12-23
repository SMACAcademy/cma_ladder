/**
 * Measures of a division: return on investment and its factors, residual income, cost of capital and
 * economic value added.
 *
 *   ROI  = profit ÷ assets                       = margin x asset turnover
 *   ROE  = net profit ÷ equity                   = margin x asset turnover x equity multiplier
 *   RI   = profit - assets x required rate
 *   WACC = sum of (amount x cost) ÷ sum of amounts
 *   EVA  = operating profit after tax - capital x WACC
 *
 * Rates go in and come out in per cent. Pure functions on exact figures; the caller rounds.
 */

function above(name: string, n: number): number {
  if (!Number.isFinite(n) || n <= 0) throw new RangeError(`${name} must be above zero, got ${n}`);
  return n;
}
function finite(name: string, n: number): number {
  if (!Number.isFinite(n)) throw new RangeError(`${name} must be a finite number, got ${n}`);
  return n;
}

/** Profit as a percentage of the assets that earned it. */
export const roi = (profit: number, assets: number): number => (100 * finite('profit', profit)) / above('assets', assets);

export interface Dupont {
  /** Net profit as a percentage of sales. */
  margin: number;
  /** Sales ÷ total assets, in times. */
  turnover: number;
  /** Total assets ÷ equity, in times. */
  multiplier: number;
  /** Return on equity in per cent: the product of the three. */
  roe: number;
}

/** Return on equity in three factors. */
export function dupont(p: { netProfit: number; sales: number; assets: number; equity: number }): Dupont {
  const margin = (100 * finite('net profit', p.netProfit)) / above('sales', p.sales);
  const turnover = p.sales / above('assets', p.assets);
  const multiplier = p.assets / above('equity', p.equity);
  return { margin, turnover, multiplier, roe: margin * turnover * multiplier };
}

/** What is left of the profit after a charge for the assets used. */
export const residualIncome = (profit: number, assets: number, ratePercent: number): number =>
  finite('profit', profit) - (above('assets', assets) * finite('rate', ratePercent)) / 100;

/** Cost of equity by the capital asset pricing model, in per cent. */
export const costOfEquity = (riskFree: number, beta: number, marketReturn: number): number =>
  finite('risk-free rate', riskFree) + finite('beta', beta) * (finite('market return', marketReturn) - riskFree);

/** Cost of debt after the tax saved on its interest, in per cent. */
export const debtAfterTax = (rate: number, taxPercent: number): number => (finite('rate', rate) * (100 - finite('tax rate', taxPercent))) / 100;

/** Weighted average cost of capital, in per cent. */
export function wacc(parts: readonly { amount: number; cost: number }[]): number {
  const total = above('capital', parts.reduce((s, p) => s + p.amount, 0));
  return parts.reduce((s, p) => s + p.amount * p.cost, 0) / total;
}

/** Economic value added: operating profit after tax less the cost of all capital. */
export const eva = (nopat: number, capital: number, waccPercent: number): number => residualIncome(nopat, capital, waccPercent);
