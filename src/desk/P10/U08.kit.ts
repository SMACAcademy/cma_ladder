/**
 * The "decide the case" question of the company audit topics (U08 to U13): short cases, one drawn from each
 * drawer so that no rule is asked twice, and then one question of theory. The check reads the printed cases again.
 */
import type { Rng } from '@/generators/rng';
import type { DeskSheet, DeskUnit } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';

export const LAW = 'The law is taken as in December 2026.';

/** One case: what happened, the decision in a few words, the rule, and what the guide looks for. */
export interface Case { ask: string; say: string; why: string; guide: string }
export const kase = (ask: string, say: string, why: string, guide: string): Case => ({ ask, say, why, guide });

export interface CasePlan {
  /** The opening of the question; receives a company of the list. */
  story: (company: string) => string;
  ask: string;
  title: string;
  drawers: readonly (readonly Case[])[];
  theory: readonly Part[];
  watch: string[];
}
export const FIRMS = ['Kosi Mills Ltd.', 'Betwa Steel Ltd.', 'Girna Textiles Ltd.', 'Lohit Timber Ltd.', 'Manjira Motors Ltd.', 'Pennar Glass Ltd.'] as const;

const line = (c: Case, i: number) => `**Case ${i + 1}, ${c.say}**: ${c.why}`;

function build(p: CasePlan, rng: Rng): DeskSheet {
  const cases = rng.shuffle(p.drawers.map((d) => rng.pick(d)));
  return sheet({
    story: p.story(rng.pick(FIRMS)),
    parts: [
      { ask: p.ask, items: cases.map((c) => c.ask), title: p.title, points: cases.map((c, i) => point(`Case ${i + 1}, ${c.say}`, c.why, `case ${i + 1}: ${c.say} (${c.guide})`)) },
      rng.pick(p.theory),
    ],
    conventions: [LAW, 'Give the decision first, and then the rule in one sentence.'],
    watch: p.watch,
  });
}

function check(p: CasePlan, s: DeskSheet): boolean {
  const asked = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].map((m) => m[1]);
  return asked.length === p.drawers.length && asked.every((a, i) => {
    const c = p.drawers.flat().find((x) => x.ask === a);
    return c !== undefined && (s.answer[0]?.text ?? '').includes(line(c, i));
  });
}

export const caseUnit = (topicId: string, n: number, title: string, asks: string, p: CasePlan): DeskUnit =>
  theoryUnit(topicId, n, title, asks, (rng) => build(p, rng), (s) => check(p, s));
