/**
 * Shared by the strategy topics (S01 onwards): the builders of the word questions, a short way to write a scene, and
 * the 2 marks of the Intermediate papers.
 */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { err, type Scene } from '../C/costing.shared';

export { classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';

/** A wrong option of a scene: its text, the mistake behind it, and why it is wrong. */
export type Slip = readonly [text: string, mistake: string, why: string];

/** A scene with its right answer, the reason, and three wrong answers; the first of them is the usual mistake. */
export const scene = (stem: string, correct: string, why: string, ...wrong: [Slip, Slip, Slip]): Scene => ({
  stem,
  correct,
  why,
  wrong: wrong.map(([text, mistake, reason], i) => err(text, mistake, reason, i === 0 ? true : undefined)),
});

/** Every template of the list at 2 marks. */
export const atTwoMarks = (templates: readonly unknown[]): Template[] => templates.map((t) => twoMarks(t as Template));
