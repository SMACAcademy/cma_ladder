/**
 * What the figure questions of T23 share: bar charts printed as tables, tasks with the four kinds of links, and the
 * costs of an outline. Times are counted from the start of the project, which is time 0.
 */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';

export type Asked = Pick<McqQuestion, 'prompt'>;

// ---------------------------------------------------------------- bar charts

/** A bar from the beginning of week `from` to the end of week `to`; `done` weeks of its work are finished. */
export interface Bar {
  id: string;
  from: number;
  to: number;
  done?: number;
}
/** The letters in the cells: plain letters are read out well, and one letter leaves room for eight weeks on a phone. */
export const MARKS = { planned: 'W', done: 'D', open: 'T', none: '–' } as const;
export const WEEKS = 8;

/** A chart of the plan alone, or of plan and progress if the bars tell what is done. */
export const chart = (bars: readonly Bar[], weeks: number, caption: string): Table =>
  table(
    ['Week', ...Array.from({ length: weeks }, (_, i) => String(i + 1))],
    bars.map((b) => [b.id, ...Array.from({ length: weeks }, (_, i) => (i + 1 < b.from || i + 1 > b.to ? MARKS.none : b.done === undefined ? MARKS.planned : i + 1 < b.from + b.done ? MARKS.done : MARKS.open) as string)]),
    caption,
  );
export const PLAIN = 'Each line is an activity, each column a week. W: work is planned in this week. –: none is planned.';
export const FILLED = 'Each line is an activity, each column a week. D and T mark the weeks for which work is planned. D: this week’s work is done. T: it is still to be done. –: no work is planned.';

export const readChart = (q: Asked): Required<Bar>[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => {
    const cells = r.slice(1);
    const on = cells.flatMap((c, i) => (c === MARKS.none ? [] : [i + 1]));
    return { id: r[0] as string, from: Math.min(...on), to: Math.max(...on), done: cells.filter((c) => c === MARKS.done).length };
  });

// ---------------------------------------------------------------- tasks with links

export type LinkType = 'FS' | 'SS' | 'FF' | 'SF';
export interface Task {
  id: string;
  days: number;
  link?: { to: string; type: LinkType; lag: number };
}
export interface Dated {
  start: number;
  finish: number;
}

/** Earliest dates of all tasks; each is linked to a task further up in the list, or to none. */
export function dates(tasks: readonly Task[]): Record<string, Dated> {
  const at: Record<string, Dated> = {};
  for (const t of tasks) {
    const p = t.link && at[t.link.to];
    let start = 0;
    if (t.link && p) {
      const from = (t.link.type[0] === 'F' ? p.finish : p.start) + t.link.lag;
      start = t.link.type[1] === 'S' ? from : from - t.days;
    }
    at[t.id] = { start, finish: start + t.days };
  }
  return at;
}
export const endOf = (tasks: readonly Task[]): number => Math.max(...Object.values(dates(tasks)).map((d) => d.finish));

export const linkText = (t: Task): string => (t.link ? `${t.link.to} ${t.link.type}${t.link.lag > 0 ? ` + ${t.link.lag}` : ''}` : 'None');
export const taskTable = (tasks: readonly Task[], caption = 'Tasks and their links'): Table => table(['Task', 'Days', 'Link'], tasks.map((t) => [t.id, String(t.days), linkText(t)]), caption);
export function readTasks(q: Asked): Task[] {
  const t = q.prompt.tables?.find((x) => x.head.includes('Link'));
  const [d, l] = [t?.head.indexOf('Days') ?? 1, t?.head.indexOf('Link') ?? 2];
  return (t?.rows ?? []).map((r) => {
    const m = /^([A-Z]) (FS|SS|FF|SF)(?: \+ (\d+))?$/.exec(r[l] ?? '');
    return { id: (r[0] ?? '').slice(0, 1), days: Number(r[d]), ...(m ? { link: { to: m[1] as string, type: m[2] as LinkType, lag: Number(m[3] ?? 0) } } : {}) };
  });
}
/** In words how the start of a task follows from its link. */
export function startWorking(t: Task, at: Record<string, Dated>): string {
  if (!t.link) return `starts at 0 and ends after day ${t.days}`;
  const p = at[t.link.to] as Dated;
  const own = at[t.id] as Dated;
  const base = t.link.type[0] === 'F' ? p.finish : p.start;
  const sum = t.link.lag > 0 ? `${base} + ${t.link.lag} = ${base + t.link.lag}` : String(base);
  return t.link.type[1] === 'S' ? `start ${sum}, end ${own.start} + ${t.days} = ${own.finish}` : `end ${sum}, start ${own.finish} − ${t.days} = ${own.start}`;
}
export const LINKS = 'All tasks are scheduled automatically, each as early as its link allows. FS: the task starts when the other is finished. SS: it starts when the other starts. FF: it ends when the other is finished. “+ 2” means two days later than that. “B FS” is a link that comes from B.';
export const FROM_ZERO = 'The project starts at time 0. A task that starts at 4 begins after four days. All days are working days.';

/** Four or five tasks in a row, each linked to the one before; no start before 0, and the last task ends last. */
export function drawTasks(rng: Rng, count: number, types: readonly LinkType[] = ['FS', 'SS', 'FF']): Task[] | null {
  const tasks: Task[] = Array.from({ length: count }, (_, i) => {
    const type = rng.pick(types);
    return { id: 'ABCDEF'.charAt(i), days: rng.int(3, 12), ...(i > 0 ? { link: { to: 'ABCDEF'.charAt(i - 1), type, lag: type === 'FS' ? rng.pick([0, 0, 2, 3]) : rng.int(1, 4) } } : {}) };
  });
  const at = dates(tasks);
  if (Object.values(at).some((d) => d.start < 0) || at[tasks[count - 1]?.id ?? '']?.finish !== endOf(tasks)) return null;
  return tasks;
}
