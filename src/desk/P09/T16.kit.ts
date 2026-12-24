/** Shared by the written questions of T16 to T19: plain boxes, readers of printed tables, and answers made of numbered points. */
import type { RichText } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { step } from './kit';

export { grab, rupeeCheck, statement } from '../P08/C22.kit';

/** Hours, days, people and rates: the screen adds “(units)” only to goods. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** The rows of a table of the question as names and numbers. */
export const rowsOf = (s: DeskSheet, table = 0): { id: string; x: number[] }[] =>
  (s.prompt.tables?.[table]?.rows ?? []).map(([id = '', ...xs]) => ({ id, x: xs.map((v) => Number(v.replace(/[₹,\s]/g, ''))) }));

export interface Part {
  ask: string;
  title: string;
  points: string[];
  guide: string[];
}
/** An abbreviation (IaaS, SEO) keeps its capitals. */
const lower = (g: string) => (/^[A-Z][a-z]?[A-Za-z]*[A-Z]/.test(g.split(/\W/)[0] ?? '') ? g : `${g.charAt(0).toLowerCase()}${g.slice(1)}`);
export const listPart = (p: Part): RichText => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
export const guidePart = (p: Part, letter: string) => p.guide.map((g) => step(1, `Part (${letter}): ${lower(g)}`));

export const NO_FIGURES = 'Give each point two or three sentences. No figures are needed.';
/** Seven distinct points in two parts, one mark each, and no figures to check. */
export function sevenPoints(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}
