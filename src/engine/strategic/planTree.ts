/** Trees with two decisions in time: the worth of a report that may be wrong, of a right, and of the order of tests. */
import { revise } from './doubt';

const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** `pay[i][s]` is the result of choice i in state s. */
export type Pay = readonly (readonly number[])[];
const averages = (pay: Pay, p: readonly number[]): number[] => pay.map((r) => add(r.map((x, s) => x * (p[s] as number))));

/** Best average without any news. */
export const bestBlind = (pay: Pay, p: readonly number[]): number => Math.max(...averages(pay, p));
/** Average if the state were known before the choice. */
export const knowing = (pay: Pay, p: readonly number[]): number => add(p.map((q, s) => q * Math.max(...pay.map((r) => r[s] as number))));
export const worthOfKnowing = (pay: Pay, p: readonly number[]): number => knowing(pay, p) - bestBlind(pay, p);

export interface AfterReport { report: number; after: number[]; averages: number[]; best: number }
/** `says[r][s]` is the chance of report r in state s. For each report: its chance, the revised chances and the best choice. */
export const reports = (pay: Pay, p: readonly number[], says: Pay): AfterReport[] => says.map((row) => {
  const { report, after } = revise(p, row);
  const avg = averages(pay, after);
  return { report, after, averages: avg, best: avg.indexOf(Math.max(...avg)) };
});
/** Average if the choice may wait for the report, before its price. */
export const withReport = (pay: Pay, p: readonly number[], says: Pay): number => add(reports(pay, p, says).map((r) => r.report * Math.max(...r.averages)));
export const worthOfReport = (pay: Pay, p: readonly number[], says: Pay): number => withReport(pay, p, says) - bestBlind(pay, p);

export interface Test { cost: number; pass: number }
/** Expected cost of tests done one after the other, stopping at the first that fails. */
export function costInOrder(tests: readonly Test[]): number {
  let [reach, cost] = [1, 0];
  for (const t of tests) {
    cost += reach * t.cost;
    reach *= t.pass;
  }
  return cost;
}
