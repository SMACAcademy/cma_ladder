/** From the economy to a share: diffusion index, national income from its parts, return on equity, earnings per share and an estimated value. Rates in per cent; every function gives the exact value. */
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

/** Share of indicators that rose, in per cent; one that did not move counts as half. */
export const diffusionIndex = (before: readonly number[], after: readonly number[]): number =>
  (sum(before.map((x, i) => (after[i] as number) > x ? 1 : after[i] === x ? 0.5 : 0)) / before.length) * 100;

/** Spending on home output: consumption, investment, government, exports, less imports. */
export interface Parts { consumption: number; investment: number; government: number; exports: number; imports: number }
export const nationalIncome = (p: Parts): number => p.consumption + p.investment + p.government + p.exports - p.imports;

export interface Year { sales: number; profit: number; assets: number; equity: number }
/** Margin and turnover, the return on assets, and assets for each rupee of equity. */
export const drivers = (y: Year) => ({ margin: y.profit / y.sales, turnover: y.sales / y.assets, multiplier: y.assets / y.equity });
export const equityReturn = (d: { margin: number; turnover: number; multiplier: number }): number => d.margin * d.turnover * d.multiplier * 100;

/** Growth of equity, and in time of earnings, that kept profit allows without new shares or more borrowing for each rupee of equity. */
export const sustainableGrowth = (earnings: number, dividend: number, bookValue: number): number => ((earnings - dividend) / bookValue) * 100;

/** Fall or rise of profit before interest and tax, in per cent, when sales volume moves by `salesPct`. */
export const profitSwing = (contribution: number, fixed: number, salesPct: number): number => (salesPct * contribution) / (contribution - fixed);

export interface Forecast { sales: number; growthPct: number; marginPct: number; interest: number; taxPct: number; shares: number }
/** Earnings per share of the coming year. */
export const forecastEps = (f: Forecast): number => ((f.sales * (1 + f.growthPct / 100) * f.marginPct) / 100 - f.interest) * (1 - f.taxPct / 100) / f.shares;

/** Earnings per share without gains and losses that will not come again; both are given before tax. */
export const lastingEps = (profitAfterTax: number, gain: number, loss: number, taxPct: number, shares: number): number => (profitAfterTax - (gain - loss) * (1 - taxPct / 100)) / shares;

export interface Outlook { chance: number; eps: number; multiple: number }
export const expectedShareValue = (os: readonly Outlook[]): number => sum(os.map((o) => o.chance * o.eps * o.multiple));

/** Yearly growth of earnings per share that a price takes for granted: after `years` without dividend the share sells at `multiple` times earnings, and holders have earned `required` a year. */
export const assumedGrowth = (price: number, required: number, multiple: number, eps: number, years: number): number =>
  (((price * (1 + required / 100) ** years) / multiple / eps) ** (1 / years) - 1) * 100;
