/** For the tests of T24 to T26: a project read from the printed table, and its times found without the engine. */
import type { Question } from '@/content/types';

export interface Work { id: string; time: number; before: string[] }

const table = (q: Question, col: string) => q.prompt.tables!.find((t) => t.head.includes(col) || t.head.some((h) => h.startsWith(col)))!;
export const works = (q: Question): Work[] => {
  const t = table(q, 'Comes right after');
  const time = t.head.findIndex((h) => h.startsWith('Time') || h.startsWith('Normal time'));
  return t.rows.map((r) => ({ id: r[0]!, time: Number(r[time]), before: r[1] === 'None' ? [] : r[1]!.split(', ') }));
};
/** Arrows '2–4' as work that waits for all arrows into its first event (dummies are work of no time). */
export const links = (q: Question): Work[] => {
  const rows = table(q, 'Activity').rows;
  const ends = rows.map((r) => r[0]!.split(' ')[0]!.split('–'));
  return rows.map((r, i) => ({ id: ends[i]!.join('–'), time: Number(r[1]), before: ends.filter((e) => e[1] === ends[i]![0]).map((e) => e.join('–')) }));
};

/** Earliest starts by going over the list until nothing moves any more. */
export function starts(ws: readonly Work[]): Record<string, number> {
  const s: Record<string, number> = Object.fromEntries(ws.map((w) => [w.id, 0]));
  for (let moved = true; moved; ) {
    moved = false;
    for (const w of ws) for (const b of w.before) {
      const end = s[b]! + ws.find((x) => x.id === b)!.time;
      if (end > s[w.id]!) { s[w.id] = end; moved = true; }
    }
  }
  return s;
}
export const length = (ws: readonly Work[]): number => {
  const s = starts(ws);
  return Math.max(...ws.map((w) => s[w.id]! + w.time));
};
export const change = (ws: readonly Work[], id: string, by: number): Work[] => ws.map((w) => (w.id === id ? { ...w, time: w.time + by } : w));
/** Time to spare: how much longer an activity may take before the project gets longer. Found by trying. */
export function spare(ws: readonly Work[], id: string): number {
  const now = length(ws);
  let d = 0;
  while (length(change(ws, id, d + 1)) === now) d += 1;
  return d;
}
export const target = (q: Question): string => /activity \*\*([A-J])\*\*/.exec(q.prompt.text)![1]!;
