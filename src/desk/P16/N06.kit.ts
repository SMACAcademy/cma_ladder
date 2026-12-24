/** Shared by the written questions of N06: the Hungarian method shown table by table, with the sum that proves the plan. */
import type { Table } from '@/content/types';
import { best, hungarian, type Costs, type Lines, type Plan } from '@/engine/operations/assignment';
import { signed } from './N04.kit';

export { drawUntil, grab, listAnd, plainCheck, rupeeCheck, signed } from './N04.kit';
export { NAMES, adding, at, draw, drop, gainOf, grid, hasty, labels, nearestRound, readGrid, richest, squared, top, townLegs, townRound, townTable, turned, without, word } from '@/generators/N/N06.shared';
export { sum } from '../../generators/C/costing.shared';

const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;
export interface Names { rows: readonly string[]; cols: readonly string[]; corner: string }
const show = (x: number | null) => (x === null ? '—' : signed(x));
export const sheet = (caption: string, t: Costs, n: Names): Table => ({ caption, head: [n.corner, ...n.cols], rows: t.map((r, i) => [get(n.rows, i), ...r.map(show)]) });
/** The zeros of the plan in bold. */
const chosen = (caption: string, t: Costs, plan: Plan, n: Names): Table => ({ caption, head: [n.corner, ...n.cols], rows: t.map((r, i) => [get(n.rows, i), ...r.map((x, j) => (get(plan, i) === j ? `**${show(x)}**` : show(x)))]) });
const listed = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const lineText = ({ rows, cols }: Lines, n: Names) => [
  rows.length > 0 ? `through row${rows.length > 1 ? 's' : ''} ${listed(rows.map((r) => get(n.rows, r)))}` : '',
  cols.length > 0 ? `through column${cols.length > 1 ? 's' : ''} ${listed(cols.map((c) => get(n.cols, c)))}` : '',
].filter(Boolean).join(' and ');

export interface Work { off: number; parts: { text: string; tables?: Table[] }[]; rounds: number }
/** Every step from the first table to the plan. A pair that is barred shows a dash. */
export function work(t: Costs, plan: Plan, n: Names): Work {
  const h = hungarian(t);
  const order = t.length;
  const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const [a, b] = [total(h.rows.off), total(h.cols.off)];
  const parts: Work['parts'] = [];
  const nothing = b === 0;
  parts.push({
    text: `**Rows and columns.** Lowest figures of the rows: ${h.rows.off.map((x, i) => `${get(n.rows, i)}: ${x}`).join(', ')}, together ${a}. ${nothing ? 'After that each column has a zero, so nothing comes off the columns.' : `Then the lowest figures of the columns: ${h.cols.off.map((x, j) => `${get(n.cols, j)}: ${x}`).join(', ')}, together ${b}.`}`,
    tables: [h.covered.length === 1 ? chosen('Reduced table, with the plan in bold', get(h.covered, 0).table, plan, n) : sheet('Reduced table', get(h.covered, 0).table, n)],
  });
  let off = a + b;
  const sums = [String(a), ...(nothing ? [] : [String(b)])];
  h.covered.forEach(({ table, lines }, k) => {
    const c = lines.rows.length + lines.cols.length;
    if (c === order) {
      parts.push({ text: `**Lines.** ${order} lines are needed, as many as the table has rows. So a full plan stands on zeros. All figures taken off add up to ${sums.length > 1 ? `${sums.join(' + ')} = ` : ''}**${off}**. No plan can have a lower total.` });
      return;
    }
    const by = Math.min(...table.flatMap((r, i) => r.filter((x, j): x is number => x !== null && !lines.rows.includes(i) && !lines.cols.includes(j))));
    off += by * (order - c);
    sums.push(order - c > 1 ? `${order - c} × ${by}` : String(by));
    const next = get(h.covered, k + 1);
    const last = k + 2 === h.covered.length;
    parts.push({
      text: `**Lines.** ${c} lines cover all zeros: ${lineText(lines, n)}. The table needs ${order}. The lowest figure without a line is ${by}. Take it off all figures without a line, and add it where two lines cross.`,
      tables: [last ? chosen('Improved table, with the plan in bold', next.table, plan, n) : sheet('Improved table', next.table, n)],
    });
  });
  return { off, parts, rounds: h.covered.length };
}
export const only = (t: Costs): Plan | null => { const b = best(t); return b.plans.length === 1 && Number.isFinite(b.total) ? get(b.plans, 0) : null; };
/** The proof of a plan in one line: what comes off the rows, the columns and in each improvement. */
export function brief(t: Costs): string {
  const h = hungarian(t);
  const steps = h.covered.slice(0, -1).map(({ table, lines }) => {
    const by = Math.min(...table.flatMap((r, i) => r.filter((x, j): x is number => x !== null && !lines.rows.includes(i) && !lines.cols.includes(j))));
    return by * (t.length - lines.rows.length - lines.cols.length);
  });
  const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const [a, b] = [total(h.rows.off), total(h.cols.off)];
  const more = steps.length > 0 ? `, improvement${steps.length > 1 ? 's' : ''} ${steps.join(' + ')}` : '';
  return `taken off the rows ${a}, the columns ${b}${more}: ${a + b + total(steps)}`;
}
