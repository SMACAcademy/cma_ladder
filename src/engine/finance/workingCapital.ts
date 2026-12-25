/**
 * Working capital: balances from yearly flows and periods, the operating and cash cycles, credit terms, the Baumol and
 * Miller-Orr models of cash, bank finance by the Tandon methods and by turnover, and the cost of commercial paper.
 * Rates are percentages. Money comes back unrounded.
 */

// ---------------------------------------------------------------- balances and periods

/** The balance that a yearly flow ties up for `span` weeks (or months, or days) of a year with `inYear` of them. */
export const held = (yearly: number, span: number, inYear: number): number => (yearly * span) / inYear;

/** Periods for which a balance is held: the balance over the yearly flow it belongs to. */
export const periodOf = (balance: number, yearly: number, inYear: number): number => (balance * inYear) / yearly;

/** Cost so far of a unit in progress: material and conversion, each to its own degree of completion in percent. */
export const partDone = (material: number, conversion: number, materialPct: number, conversionPct: number): number => (material * materialPct + conversion * conversionPct) / 100;

/** Average percent of material in units in progress, when `startPct` goes in at the start and the rest evenly. */
export const averageMaterialPct = (startPct: number): number => startPct + (100 - startPct) / 2;

/** A net figure with a margin added: `net` is a percent of the net figure, `total` a percent of the figure with the margin in it. */
export const withMargin = (net: number, pct: number, basis: 'net' | 'total'): number => (basis === 'net' ? net * (1 + pct / 100) : (net * 100) / (100 - pct));

// ---------------------------------------------------------------- credit terms

/** Yearly cost, in percent, of not taking a cash discount: simple, for a year of `yearDays`. */
export const discountMissed = (pct: number, extraDays: number, yearDays: number): number => (pct / (100 - pct)) * (yearDays / extraDays) * 100;
/** The same with the cost compounded every `extraDays`. */
export const discountMissedCompound = (pct: number, extraDays: number, yearDays: number): number => ((100 / (100 - pct)) ** (yearDays / extraDays) - 1) * 100;

// ---------------------------------------------------------------- cash models

/** Economic lot of securities to sell. The need and the rate must belong to the same period, a year or a month. */
export const baumolLot = (need: number, perSale: number, ratePct: number): number => Math.sqrt((2 * need * perSale * 100) / ratePct);
/** Cost of a cash plan for the period: sales of securities, and interest given up on half a lot. */
export const cashPlanCost = (need: number, perSale: number, ratePct: number, lot: number): { selling: number; interest: number; total: number } => {
  const [selling, interest] = [(need / lot) * perSale, (lot * ratePct) / 200];
  return { selling, interest, total: selling + interest };
};

/** Miller-Orr: `gap` from the lower limit to the return point, from the variance of daily flows and the daily rate as a fraction. */
export function millerOrr(perSale: number, dailyVariance: number, dailyRate: number, lower: number): { gap: number; back: number; upper: number; average: number } {
  const gap = Math.cbrt((3 * perSale * dailyVariance) / (4 * dailyRate));
  return { gap, back: lower + gap, upper: lower + 3 * gap, average: lower + (4 * gap) / 3 };
}

// ---------------------------------------------------------------- bank finance

/** Bank finance allowed by the three Tandon methods. `otherLiabilities` leaves out bank borrowing. */
export function tandon(currentAssets: number, otherLiabilities: number, core: number): [first: number, second: number, third: number] {
  const gap = currentAssets - otherLiabilities;
  return [0.75 * gap, gap - 0.25 * currentAssets, 0.75 * (currentAssets - core) - otherLiabilities];
}

// ---------------------------------------------------------------- commercial paper

/** Price of a paper that gives the investor `yieldPct` a year, simple, on the money put in. */
export const paperPrice = (face: number, yieldPct: number, days: number, yearDays: number): number => face / (1 + (yieldPct * days) / (100 * yearDays));
/** Yearly cost, in percent, of money received now against `repaid` after `days`: simple. */
export const paperCost = (received: number, repaid: number, days: number, yearDays: number): number => ((repaid - received) / received) * (yearDays / days) * 100;
