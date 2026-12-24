/** Shared by the written questions of N04 and N05: plans with loads × freight, tests and loops in words, and readers of printed tables. */
import { count, kAt, listAnd, type World } from '@/generators/N/N04.shared';
import type { Cell, Freight, Loads } from '@/engine/operations/transport';
import type { RichText, Table } from '@/content/types';
import { lineText, loopText, planTable, testText, vogelTable as vogelSteps, type Names } from '../P09/T14.kit';

export { grab, plainCheck, rupeeCheck, cap } from '../P09/T12.kit';
export { costText, lineText, loadAt, loopText, namesOf, planTable, readSheet, route, signed, testText, type Names } from '../P09/T14.kit';
export { drawUntil } from './N07.kit';
export { at, allCells, drawProblem, emptyCells, freightTable, intro, kAt, listAnd, pickWorld, sameCell, sum, worldOf, CLOSED, TIES_LEAST, TIES_VOGEL, WORST_FIRST, type World } from '@/generators/N/N04.shared';

/** The steps of Vogel's method for any kind of source and place. */
export const vogelTable = (...x: Parameters<typeof vogelSteps>): Table => ({ ...vogelSteps(...x), head: ['Load', 'Penalties of the rows', 'Penalties of the columns', 'Route', 'Quantity'] });
export const START = 'The row figure of A is nil.';
/** Row and column figures, then the index of every empty route. */
export const testPart = (p: Freight, x: Loads, m: { u: number[]; v: number[] }, names: Names): string => `${lineText(m, names)}\n\nFreight − u − v on the empty routes:\n${testText(p, x, m, names)}`;
export const falls = (path: readonly Cell[]): Cell[] => path.filter((_, i) => i % 2 === 1);
export const loopPart = (path: readonly Cell[], x: Loads, names: Names, w: World, moved: number): string => {
  const ls = falls(path).map(([r, c]) => count(x[r]?.[c] ?? 0));
  return `Loop: ${loopText(path, names)}. The loads that fall are ${listAnd(ls)}, so **${count(moved)} ${w.goods}** are moved.`;
};
export const planPart = (text: string, caption: string, p: Freight, x: Loads, names: Names): RichText => ({ text, tables: [planTable(caption, p, x, names)] });
/** The same problem with another rate on one route. */
export const withRate = (p: Freight, cell: Cell, k: number): Freight => ({ ...p, cost: p.cost.map((r, i) => r.map((x, j) => (i === cell[0] && j === cell[1] ? k : x))) });
/** `n` more units leave row r and reach column c. */
export const grown = (p: Freight, [r, c]: Cell, n: number): Freight => ({ ...p, supply: p.supply.map((x, i) => (i === r ? x + n : x)), demand: p.demand.map((x, j) => (j === c ? x + n : x)) });
export { kAt as rateOf };
