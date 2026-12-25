/**
 * Appraisal of long-term projects: present value factors as a table prints them, NPV, IRR (exact and by
 * interpolation), profitability index, payback plain and discounted, modified IRR and NPV, accounting rate of
 * return, equivalent annual figures, after-tax flows with depreciation, and the choice under a fixed budget.
 *
 * Flows are listed from the end of year 1; the outlay is a positive sum paid now (year 0). Rates are percentages
 * a year. Money comes back unrounded. A factor is exact unless `dp` asks for a number of decimals.
 */
import { roundTo } from '../math/round';
import { discount, growth, pvAnnuity } from './annuity';

const atDp = (x: number, dp?: number): number => (dp === undefined ? x : roundTo(x, dp));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- factors and present values

/** Present value of ₹ 1 received at the end of year `n`, to `dp` decimals: pvFactor(10, 2, 3) is 0.826. */
export const pvFactor = (ratePct: number, n: number, dp?: number): number => atDp(discount(ratePct, n), dp);

/** Factors for the ends of years 1 to `years`. */
export const pvFactors = (ratePct: number, years: number, dp?: number): number[] => Array.from({ length: years }, (_, i) => pvFactor(ratePct, i + 1, dp));

/** Present value of ₹ 1 a year for `n` years, to `dp` decimals: annuityFactor(10, 5, 3) is 3.791. */
export const annuityFactor = (ratePct: number, n: number, dp?: number): number => atDp(ratePct === 0 ? n : pvAnnuity(1, ratePct, n), dp);

/** Present value of end-of-year flows; `dp` rounds each year's factor first, as working from a table does. */
export const presentValue = (ratePct: number, flows: readonly number[], dp?: number): number => sum(flows.map((f, i) => f * pvFactor(ratePct, i + 1, dp)));

/** Net present value: present value of the flows less the outlay made now. */
export const netPresentValue = (ratePct: number, outlay: number, flows: readonly number[], dp?: number): number => presentValue(ratePct, flows, dp) - outlay;

/** Present value of the flows for each rupee of outlay. */
export const profitabilityIndex = (pvOfFlows: number, outlay: number): number => pvOfFlows / outlay;

// ---------------------------------------------------------------- internal rate of return

/** The rate (percent) at which NPV is nil, by halving. For an outlay followed by inflows; null if they never repay it. */
export function internalRate(outlay: number, flows: readonly number[]): number | null {
  if (sum(flows) < outlay) return null;
  let [low, high] = [0, 1000];
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (netPresentValue(mid, outlay, flows) >= 0) low = mid;
    else high = mid;
  }
  return low;
}

/** The straight line between two trial rates, read where NPV is nil: low + NPV at low ÷ (NPV at low − NPV at high) × (high − low). */
export const interpolatedRate = (low: number, npvAtLow: number, high: number, npvAtHigh: number): number => low + (npvAtLow / (npvAtLow - npvAtHigh)) * (high - low);

/** Value of the flows at the end of the project, each reinvested at `ratePct` until then. */
export const terminalValue = (flows: readonly number[], ratePct: number): number => sum(flows.map((f, i) => f * growth(ratePct, flows.length - 1 - i)));

/** Modified IRR (percent): the rate at which the outlay grows to the terminal value of the reinvested flows. */
export const modifiedInternalRate = (outlay: number, flows: readonly number[], reinvestPct: number): number => ((terminalValue(flows, reinvestPct) / outlay) ** (1 / flows.length) - 1) * 100;

/** Modified NPV: flows reinvested at one rate, their terminal value discounted at the cost of capital. */
export const modifiedNpv = (outlay: number, flows: readonly number[], reinvestPct: number, costPct: number, dp?: number): number => terminalValue(flows, reinvestPct) * pvFactor(costPct, flows.length, dp) - outlay;

// ---------------------------------------------------------------- payback

/** Years to recover the outlay, taking the flow of a year as spread evenly over it; null if it is never recovered. */
export function payback(outlay: number, flows: readonly number[]): number | null {
  let left = outlay;
  for (const [i, f] of flows.entries()) {
    if (f >= left && f > 0) return i + left / f;
    left -= f;
  }
  return null;
}

/** Payback on present values. */
export const discountedPayback = (outlay: number, flows: readonly number[], ratePct: number, dp?: number): number | null => payback(outlay, flows.map((f, i) => f * pvFactor(ratePct, i + 1, dp)));

/** Annual flow as a percentage of the outlay: near the IRR when the life is long. */
export const paybackReciprocal = (outlay: number, yearly: number): number => (yearly / outlay) * 100;

// ---------------------------------------------------------------- accounting rate of return

/** Middle of the opening and closing investment. Working capital stays in for the whole life, so it counts in full. */
export const averageInvestment = (cost: number, salvage = 0, workingCapital = 0): number => (cost + salvage) / 2 + workingCapital;

/** Average yearly profit (after depreciation) as a percentage of the investment chosen as the base. */
export const accountingReturn = (profits: readonly number[], investment: number): number => (sum(profits) / profits.length / investment) * 100;

// ---------------------------------------------------------------- after-tax flows

export const straightLine = (cost: number, salvage: number, years: number): number => (cost - salvage) / years;

/** Yearly charges on the falling value of a block. */
export const wdvCharges = (base: number, ratePct: number, years: number): number[] => Array.from({ length: years }, (_, i) => (base * (1 - ratePct / 100) ** i * ratePct) / 100);

/** Cash profit of a year (before depreciation and tax, with no interest taken off) less tax on what is left after depreciation. */
export const flowAfterTax = (cashProfit: number, depreciation: number, taxPct: number): number => cashProfit - ((cashProfit - depreciation) * taxPct) / 100;

/** Cash kept from a sale: the price, less tax on a gain over tax book value, or plus the tax saved by a loss. */
export const saleAfterTax = (price: number, bookValue: number, taxPct: number): number => price - ((price - bookValue) * taxPct) / 100;

// ---------------------------------------------------------------- choosing between projects

/** A present value spread as an equal sum over `n` years. */
export const equivalentAnnual = (pv: number, ratePct: number, n: number, dp?: number): number => pv / annuityFactor(ratePct, n, dp);

export interface Project {
  outlay: number;
  npv: number;
}

/** Share of each divisible project taken within the budget (0 to 1), by NPV per rupee of outlay. */
export function shareOutBudget(projects: readonly Project[], budget: number): number[] {
  const shares = projects.map(() => 0);
  let left = budget;
  const order = projects.map((_, i) => i).sort((a, b) => (projects[b] as Project).npv / (projects[b] as Project).outlay - (projects[a] as Project).npv / (projects[a] as Project).outlay);
  for (const i of order) {
    const p = projects[i] as Project;
    if (p.npv <= 0 || left <= 0) continue;
    shares[i] = Math.min(1, left / p.outlay);
    left -= (shares[i] as number) * p.outlay;
  }
  return shares;
}

/** Every set of whole projects within the budget, highest total NPV first. `clash` lists pairs that cannot go together. */
export function wholeSets(projects: readonly Project[], budget: number, clash: readonly (readonly [number, number])[] = []): { picks: number[]; outlay: number; npv: number }[] {
  const sets = Array.from({ length: 2 ** projects.length }, (_, mask) => projects.map((_, i) => i).filter((i) => Math.floor(mask / 2 ** i) % 2 === 1));
  return sets
    .filter((s) => !clash.some(([a, b]) => s.includes(a) && s.includes(b)))
    .map((picks) => ({ picks, outlay: sum(picks.map((i) => (projects[i] as Project).outlay)), npv: sum(picks.map((i) => (projects[i] as Project).npv)) }))
    .filter((s) => s.outlay <= budget)
    .sort((a, b) => b.npv - a.npv);
}
