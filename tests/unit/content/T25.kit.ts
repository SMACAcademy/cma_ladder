/** For the tests of T25: the cost of a shorter project by trying every combination of days, without the engine. */
import type { Question } from '@/content/types';
import { n } from './C01.suite';
import { length, works, type Work } from './T24.kit';

export interface Fast extends Work { most: number; slope: number }
export const fast = (q: Question): Fast[] => {
  const t = q.prompt.tables!.find((x) => x.head[1] === 'Comes right after')!;
  return works(q).map((w, i) => ({ ...w, most: w.time - Number(t.rows[i]![3]), slope: /\d/.test(t.rows[i]![4]!) ? n(t.rows[i]![4]!) : 0 }));
};
/** Least extra cost for each duration. */
export function plans(ws: readonly Fast[]): Map<number, number> {
  const best = new Map<number, number>();
  const go = (i: number, now: Fast[], cost: number): void => {
    const w = ws[i];
    if (!w) {
      const d = length(now);
      best.set(d, Math.min(best.get(d) ?? Infinity, cost));
      return;
    }
    for (let k = 0; k <= w.most; k += 1) go(i + 1, [...now, { ...w, time: w.time - k }], cost + k * w.slope);
  };
  go(0, [], 0);
  return best;
}
export interface Bar { id: string; start: number; time: number; need: number }
export const bars = (q: Question): Bar[] => q.prompt.tables!.find((t) => t.head[3] === 'Workers each day')!.rows.map((r) => ({ id: r[0]!, start: Number(r[1]), time: Number(r[2]), need: Number(r[3]) }));
/** The highest need, by going through the calendar. */
export function top(bs: readonly Bar[]): number {
  let most = 0;
  for (let day = 1; day <= 60; day += 1) most = Math.max(most, bs.filter((b) => day > b.start && day <= b.start + b.time).reduce((a, b) => a + b.need, 0));
  return most;
}
