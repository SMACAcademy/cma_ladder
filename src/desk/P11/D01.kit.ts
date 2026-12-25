/** Shared by the written questions of the data topics (D01 to D09): lists, sentences and readers for theory sheets. */
import type { DeskSheet, GuideStep } from '../types';
import { step } from './kit';

export const low = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);
export const up = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
export const numbered = (xs: readonly string[]): string => xs.map((x, i) => `${i + 1}. ${x}`).join('\n');
export const dashed = (xs: readonly string[]): string => xs.map((x) => `- ${x}`).join('\n');
/** The numbered lines of a text, without their numbers. */
export const linesOf = (text: string): string[] => text.split('\n').filter((l) => /^\d\. /.test(l)).map((l) => l.replace(/^\d\. /, ''));
/** Half a mark for each of the texts. */
export const halves = (xs: readonly string[]): GuideStep[] => xs.map((x) => step(0.5, x));
export const ones = (xs: readonly string[]): GuideStep[] => xs.map((x) => step(1, x));
/** All the words of the answer, tables included. */
export const answerText = (s: DeskSheet): string => s.answer.map((p) => [p.text, ...(p.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' | ')))].join('\n')).join('\n');
export const marksOf = (s: DeskSheet): number => s.guide.reduce((sum, g) => sum + g.marks, 0);
/** A theory sheet is sound when it has no checkpoints, adds to 7 marks and its answer holds every text wanted. */
export const answers = (s: DeskSheet, wanted: readonly string[]): boolean => {
  const said = answerText(s);
  return s.checkpoints.length === 0 && marksOf(s) === 7 && wanted.every((w) => said.includes(w));
};
