/**
 * Shared pieces for the auditing topics (U01 onwards): the question builders of the costing topics under one
 * roof, a short way to write a scene, and `asTwoMarks`, which gives every template of a list its 2 marks.
 */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { err, type Scene } from '../C/costing.shared';

export {
  classifyTemplate,
  computedTextTemplate,
  err,
  fact,
  factTemplate,
  figureTemplate,
  grab,
  item,
  matchTemplate,
  pickTemplate,
  sceneTemplate,
  statementsTemplate,
  tfTemplate,
  type Fact,
  type Item,
  type Scene,
} from '../C/costing.shared';

/** A wrong option: its text, the mistake it shows, and why it is wrong. */
export type Wrong = readonly [text: string, mistake: string, why: string];

/** A scene in one call. The first wrong option is the mistake made most often. */
export const scene = (stem: string, correct: string, why: string, usual: Wrong, second: Wrong, third: Wrong): Scene => ({
  stem,
  correct,
  why,
  wrong: [err(usual[0], usual[1], usual[2], true), err(...second), err(...third)],
});

/** Templates of any kind, each worth the 2 marks of a question at this level. */
export const asTwoMarks = (...lists: readonly unknown[]): Template[] => lists.map((t) => twoMarks(t as Template) as Template);

/** Invented companies and firms for scenes built from figures. */
export const COMPANIES = [
  'Alaknanda Paper', 'Betwa Steel', 'Cauvery Foods', 'Dhansiri Tea', 'Girna Textiles', 'Hemavati Cables',
  'Indus Ceramics', 'Kosi Chemicals', 'Lohit Timber', 'Manjira Motors', 'Netravati Shipping', 'Pennar Glass',
] as const;
