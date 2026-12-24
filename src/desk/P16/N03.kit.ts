/** Shared by the written questions of N03: last tables, ranges, and tables of a dual with prices and gaps as names. */
import type { Table } from '@/content/types';
import { renamed } from '@/generators/N/N03.shared';
import { stageTable, tablesOf, turnWords, type Solved, type Stage } from './N02.kit';

export * from './N02.kit';
export { Y, bestAfter, drawEnd, drawLast, isWholeF, limitEnds, price, slackCol, worthEnds } from '@/generators/N/N03.shared';

/** 'x₁' becomes the price y₁, 's₁' the gap t₁, and Z becomes W. */
const swap = (s: string): string => s.replace(/x(?=[₁₂₃])/g, 'y').replace(/s(?=[₁₂₃])/g, 't').replace('Z = ', 'W = ');
export const dualTables = (s: Solved): Table[] => tablesOf(s).map((t) => renamed(t, swap));
export const dualTurn = (g: Stage): string => swap(turnWords(g));
export const lastTable = (g: Stage, caption?: string): Table => stageTable(g, caption ? { caption } : {});
/** 'a, b and c' */
export const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** '2y₁ + y₂ + 4y₃', the left side of a line. */
export const worthRow = (takes: readonly number[], names: readonly string[] = ['y₁', 'y₂', 'y₃']): string =>
  takes.flatMap((k, i) => (k === 0 ? [] : [`${k === 1 ? '' : k}${names[i]}`])).join(' + ');
