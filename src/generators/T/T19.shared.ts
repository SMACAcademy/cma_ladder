/** T19 shared pieces: lines of tasks with their forerunners, clean cycle times, and readers of the printed table. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { followersOf, type LineTask, type Station } from '@/engine/operations/balancing';
import type { Rng } from '../rng';
import { sum } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

const LINES = [
  ['Garuda Fans', 'table fans'], ['Pulin Cycles', 'bicycles'], ['Chetak Toys', 'toy trucks'], ['Meghna Mixers', 'mixers'], ['Udaan Trolleys', 'trolleys'],
  ['Nakshatra Lamps', 'desk lamps'], ['Kaveri Stoves', 'stoves'], ['Saral Chairs', 'office chairs'], ['Tarang Radios', 'radios'],
] as const;
export const pickLine = (rng: Rng): { firm: string; goods: string } => {
  const [firm, goods] = rng.pick(LINES);
  return { firm, goods };
};

/** Seconds of a cycle and the units they give in an hour. */
export const CYCLES = [[30, 120], [36, 100], [40, 90], [45, 80], [48, 75], [50, 72], [60, 60], [72, 50], [75, 48], [80, 45], [90, 40]] as const;

export const WHOLE: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const ONE_PERCENT: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
export const NUMBER = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] as const;
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** “B”, “B and D”, “B, D and E”. */
export const inWords = (ids: readonly string[]): string => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`);

export const LONGEST =
  'Fill one station after the other. A task may be placed when all tasks that must come before it are placed. Of those that may be placed and still fit, take the longest. No two tasks here take the same time. If none fits, open the next station.';
export const WHOLE_TASKS = 'A task cannot be divided between stations.';

/** `n` tasks with different times. The first has no forerunner, the last closes the line, and some stand side by side. */
export function drawTasks(rng: Rng, n: number, lo: number, hi: number): LineTask[] | null {
  const times = rng.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);
  if (times.length < n) return null;
  const ids = Array.from('ABCDEFGHIJ').slice(0, n);
  const tasks: LineTask[] = [];
  for (let i = 0; i < n; i++) {
    const near = ids.slice(Math.max(0, i - 3), i);
    const after = i === 0 ? [] : i === n - 1 ? ids.slice(0, i).filter((x) => !tasks.some((t) => t.after.includes(x))) : rng.shuffle(near).slice(0, rng.bool(0.25) ? 2 : 1).sort();
    // A forerunner of a forerunner need not be named again.
    const direct = after.filter((a) => !after.some((b) => b !== a && followersOf(tasks, a).includes(b)));
    tasks.push({ id: ids[i] as string, time: times[i] as number, after: direct });
  }
  const last = tasks.at(-1) as LineTask;
  return last.after.length > 3 || tasks.filter((t) => t.after.length === 1).length === n - 1 && tasks.every((t, i) => i === 0 || t.after[0] === ids[i - 1]) ? null : tasks;
}

export const taskTable = (tasks: readonly LineTask[], caption?: string): Table =>
  table(['Task', 'Seconds', 'Comes after'], tasks.map((t) => [t.id, String(t.time), t.after.length ? t.after.join(', ') : '–']), caption);

export const stationsText = (plan: readonly Station[]): string => plan.map((s, i) => `station ${i + 1}: ${s.tasks.join(', ')} (${s.work})`).join('; ');
export const work = (tasks: readonly LineTask[]): number => sum(tasks.map((t) => t.time));

type Q = Pick<McqQuestion, 'prompt'>;
export const readTasks = (q: Q): LineTask[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map(([id = '', time = '', after = '']) => ({ id, time: Number(time), after: after === '–' ? [] : after.split(', ') }));
/** Work through the rule on the printed table: a list that is searched from the top each time. */
export function byRule(tasks: readonly LineTask[], cycle: number): string[][] {
  const left = [...tasks].sort((a, b) => b.time - a.time);
  const done = new Set<string>();
  const out: string[][] = [[]];
  let room = cycle;
  while (left.length > 0) {
    const k = left.findIndex((t) => t.time <= room && t.after.every((a) => done.has(a)));
    if (k < 0) {
      if (room === cycle) return [];
      out.push([]);
      room = cycle;
      continue;
    }
    const [t] = left.splice(k, 1) as [LineTask];
    done.add(t.id);
    (out.at(-1) as string[]).push(t.id);
    room -= t.time;
  }
  return out;
}
