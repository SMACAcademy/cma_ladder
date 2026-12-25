/** Shared by the written questions of N02 and N03: simplex tables one after the other, turns in words, and readers of printed programmes. */
import type { Table } from '@/content/types';
import type { Fraction } from '@/engine/math/fraction';
import { isArtificial, type Solved, type Stage } from '@/engine/operations/programme';
import { at, ft, nameOf, stageTable, weightText } from '@/generators/N/N02.shared';
import type { DeskSheet } from '../types';

export { cap, drawUntil, grab, plainCheck, round, rowOf, rupeeCheck, search, unitCheck } from './N01.kit';
export { GONE, INDEX, RULE_MAX, RULE_MIN, S, X, amount, at, bestByPlans, clean, drawModel, drawTied, ft, fullObjective, inBrackets, modelLines, nameOf, needLine, planOf, readModel, readStage, single, solveModel, stageTable, weightText, whole, type Model, type Solved, type Stage } from '@/generators/N/N02.shared';

export const tablesOf = (s: Solved, from = 0): Table[] => s.stages.slice(from).map((g, i) => stageTable(g, { caption: `Table ${i + from + 1}` }));
/** 'x₂ enters, as its Cj − Zj of M + 20 is the highest. Ratios: 40 ÷ 1 = 40, 30 ÷ 1 = 30. The lowest is in the row of s₂, so s₂ leaves.' */
export function turnWords(g: Stage): string {
  if (!g.turn) return '';
  const { col, row, ratios } = g.turn;
  const list = ratios.flatMap((r, i) => (r === null ? [] : [`${nameOf(g, at(g.table.basis, i))}: ${ft(at(g.table.rhs, i))} ÷ ${ft(at(at(g.table.rows, i), col))} = ${ft(r)}`]));
  const out = nameOf(g, at(g.table.basis, row));
  return `${nameOf(g, col)} enters, as its Cj − Zj of ${weightText(at(g.index, col))} is the ${g.aim === 'max' ? 'highest' : 'most negative'}. Ratios: ${list.join(', ')}. So ${out} leaves${isArtificial(out) ? ', and its column is dropped' : ''}.`;
}
/** '1 cart', '50 puzzles', '1 box': a number of the goods in these cases, whose names stand in the plural. */
export const goodsText = (n: number, many: string): string => `${n.toLocaleString('en-IN')} ${n === 1 ? many.replace(/(?<=x)es$|s$/, '') : many}`;
export const n0 = (f: Fraction): number => f.toNumber();
export const indexAt = (g: Stage, name: string): Fraction => at(g.index, g.table.names.indexOf(name)).k;
/** All cells of the tables of a question or an answer that begin with 'Basis'. */
export const simplexIn = (s: DeskSheet): Table[] => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])].filter((t) => t.head[0] === 'Basis (Cb)');
