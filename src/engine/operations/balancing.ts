/**
 * Balancing an assembly line.
 *
 *   cycle time = working time ÷ output wanted;   lowest number of stations = work on one unit ÷ cycle time, rounded up
 *   efficiency = work on one unit ÷ (stations × cycle time);   balance delay = 1 − efficiency
 *
 * Tasks are given to one station after the other. Of the tasks whose forerunners are all placed and which still fit,
 * the rule picks the next one; when none fits, a new station is opened. A tie goes to the task that stands first.
 *
 * Pure functions, all times in one unit.
 */

export interface LineTask {
  id: string;
  time: number;
  /** Tasks that must be done just before. */
  after: readonly string[];
}
export interface Station {
  tasks: string[];
  work: number;
  idle: number;
}
export type LineRule = 'longest' | 'followers';

const total = (tasks: readonly LineTask[]) => tasks.reduce((a, t) => a + t.time, 0);
export const workContent = total;
export const cycleTime = (available: number, output: number): number => available / output;
export const leastStations = (work: number, cycle: number): number => Math.ceil(work / cycle - 1e-9);
export const efficiency = (work: number, stations: number, cycle: number): number => work / (stations * cycle);
export const balanceDelay = (work: number, stations: number, cycle: number): number => 1 - efficiency(work, stations, cycle);

/** All tasks that come later on some path. */
export function followersOf(tasks: readonly LineTask[], id: string): string[] {
  const out = new Set<string>();
  const visit = (x: string) => tasks.filter((t) => t.after.includes(x) && !out.has(t.id)).forEach((t) => { out.add(t.id); visit(t.id); });
  visit(id);
  return tasks.filter((t) => out.has(t.id)).map((t) => t.id);
}

/** Tasks that may come next: not placed yet, and all their forerunners are. */
export const openTasks = (tasks: readonly LineTask[], placed: readonly string[]): LineTask[] =>
  tasks.filter((t) => !placed.includes(t.id) && t.after.every((a) => placed.includes(a)));

export function assignTasks(tasks: readonly LineTask[], cycle: number, rule: LineRule = 'longest'): Station[] {
  if (tasks.some((t) => t.time > cycle)) throw new RangeError('a task is longer than the cycle time');
  const weight = (t: LineTask): [number, number] => (rule === 'longest' ? [t.time, 0] : [followersOf(tasks, t.id).length, t.time]);
  const placed: string[] = [];
  const stations: Station[] = [];
  let here: Station = { tasks: [], work: 0, idle: cycle };
  while (placed.length < tasks.length) {
    const open = openTasks(tasks, placed);
    if (open.length === 0) throw new RangeError('the tasks wait for each other in a circle');
    const fits = open.filter((t) => t.time <= here.idle);
    if (fits.length === 0) {
      stations.push(here);
      here = { tasks: [], work: 0, idle: cycle };
      continue;
    }
    const next = fits.reduce((a, b) => {
      const [x, y] = [weight(a), weight(b)];
      return y[0] > x[0] || (y[0] === x[0] && y[1] > x[1]) ? b : a;
    });
    here = { tasks: [...here.tasks, next.id], work: here.work + next.time, idle: here.idle - next.time };
    placed.push(next.id);
  }
  return [...stations, here];
}

/** A plan with the smallest number of stations possible, by trying all sets of finished tasks. */
export function bestPlan(tasks: readonly LineTask[], cycle: number): Station[] {
  const bit = (id: string) => 1 << tasks.findIndex((t) => t.id === id);
  const need = tasks.map((t) => t.after.reduce((m, a) => m | bit(a), 0));
  // For each set of finished tasks: stations used, the work in the last one (as low as possible), and the order.
  interface State { stations: number; last: number; order: string[] }
  const best = new Map<number, State>([[0, { stations: 1, last: 0, order: [] }]]);
  const all = (1 << tasks.length) - 1;
  for (let set = 0; set < all; set++) {
    const s = best.get(set);
    if (!s) continue;
    tasks.forEach((t, i) => {
      if (set & (1 << i) || (set & (need[i] as number)) !== need[i]) return;
      const fits = s.last + t.time <= cycle;
      const next: State = { stations: s.stations + (fits ? 0 : 1), last: fits ? s.last + t.time : t.time, order: [...s.order, t.id] };
      const old = best.get(set | (1 << i));
      if (!old || next.stations < old.stations || (next.stations === old.stations && next.last < old.last)) best.set(set | (1 << i), next);
    });
  }
  const plan: Station[] = [{ tasks: [], work: 0, idle: cycle }];
  for (const id of (best.get(all) as State).order) {
    const time = (tasks.find((t) => t.id === id) as LineTask).time;
    if (time > (plan.at(-1) as Station).idle) plan.push({ tasks: [], work: 0, idle: cycle });
    const here = plan.at(-1) as Station;
    here.tasks.push(id);
    here.work += time;
    here.idle -= time;
  }
  return plan;
}
