/** Shared by the written questions of T15 on assignments: tables of the Hungarian method and its lines in words. */
import type { RichText, Table } from '@/content/types';
import { improve, type Costs, type Solution } from '@/engine/operations/assignment';
import { NAMES, linesText } from '@/generators/T/T15.shared';
import { num } from './kit';
import { at } from './T12.kit';

/** A table with a letter for each row; barred pairs are printed as M. */
export const grid = (caption: string, corner: string, cols: readonly string[], t: Costs): Table => ({
  caption,
  head: [corner, ...cols],
  rows: t.map((r, i) => [at(NAMES, i), ...r.map((x) => (x === null ? 'M' : num(x)))]),
});

/** Every table from the row operation to the last one, with its lines. */
export function stepsOf(h: Solution, corner: string, cols: readonly string[]): RichText[] {
  const n = h.rows.table.length;
  const parts: RichText[] = [
    { text: `**Rows.** Lowest figures taken off: ${h.rows.off.map(num).join(', ')}.`, tables: [grid('After the row operation', corner, cols, h.rows.table)] },
    { text: `**Columns.** Lowest figures taken off the new table: ${h.cols.off.map(num).join(', ')}.`, tables: [grid('After the column operation', corner, cols, h.cols.table)] },
  ];
  h.covered.forEach(({ table, lines }, i) => {
    const k = lines.rows.length + lines.cols.length;
    const next = h.covered[i + 1];
    if (!next) {
      parts.push({ text: `**Lines.** ${k} lines are needed now, as many as there are rows. A best plan can be read from the zeros.` });
      return;
    }
    const { by } = improve(table, lines);
    parts.push({
      text: `**Lines.** ${k} lines cover all zeros: ${linesText(lines)}. That is fewer than ${n}. The lowest figure without a line is ${by}. It is taken off where there is no line and added where two lines cross.`,
      tables: [grid(`After improvement ${i + 1}`, corner, cols, next.table)],
    });
  });
  return parts;
}
