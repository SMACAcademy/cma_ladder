import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { templates as m01 } from '@/generators/M/M01';
import * as b01 from '@/generators/M/M01.banks';
import type { Ideas, Scene } from '@/generators/M/M01.shared';
import { templates as m02 } from '@/generators/M/M02';
import * as b02 from '@/generators/M/M02.banks';
import { templates as m03 } from '@/generators/M/M03';
import * as b03 from '@/generators/M/M03.banks';
import { templates as m04 } from '@/generators/M/M04';
import * as b04 from '@/generators/M/M04.banks';
import * as b05 from '@/generators/M/M05.banks';
import { templates as m06 } from '@/generators/M/M06';
import * as b06 from '@/generators/M/M06.banks';

/** Examiner's probe for the management topics M01 to M06: figures worked again from the print, and no scene that can never be asked. */
const all: Template[] = [...m01, ...m02, ...m03, ...m04, ...m06];
const questions = (id: string, seeds = 400) => {
  const t = all.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return Array.from({ length: seeds }, (_, i) => buildQuestion(t, i + 1).question as McqQuestion);
};
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
const answer = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const cell = (q: McqQuestion, r: number, c: number) => num(rows(q)[r]?.[c]);

describe('management figures, worked again from the printed question', () => {
  it('expected profit weighs each profit by its own chance', () => {
    for (const q of questions('M02.expected-profit')) expect(num(answer(q))).toBeCloseTo((cell(q, 0, 1) * cell(q, 0, 2) + cell(q, 1, 1) * cell(q, 1, 2)) / 100, 6);
  });

  it('people above the workers: supervisors, managers and one head', () => {
    for (const q of questions('M03.span-managers')) {
      const supervisors = Math.ceil(cell(q, 0, 1) / cell(q, 1, 1));
      const managers = Math.ceil(supervisors / cell(q, 1, 1));
      expect(managers).toBeLessThanOrEqual(cell(q, 1, 1));
      expect(num(answer(q))).toBe(supervisors + managers + 1);
    }
  });

  it('Graicunas: relationships counted one by one, for every kind asked', () => {
    const kinds = new Set<string>();
    for (const q of questions('M03.graicunas-count')) {
      const n = Number(/has (\d+) direct/.exec(q.prompt.text)?.[1]);
      const cross = n * (n - 1);
      // each group of two or more counts once for every member who may lead it
      let group = 0;
      for (let set = 0; set < 2 ** n; set++) {
        const size = [...set.toString(2)].filter((x) => x === '1').length;
        if (size >= 2) group += size;
      }
      const kind = /total|cross|group/.exec(q.prompt.text)?.[0] ?? '';
      kinds.add(kind);
      expect(num(answer(q)), q.prompt.text).toBe(kind === 'total' ? n + cross + group : kind === 'cross' ? cross : group);
    }
    expect([...kinds].sort()).toEqual(['cross', 'group', 'total']);
  });

  it('fair pay gives both people the same rate, and force is a product', () => {
    for (const q of questions('M04.equity-pay')) expect(num(answer(q)) / cell(q, 0, 2)).toBeCloseTo(cell(q, 1, 1) / cell(q, 1, 2), 9);
    for (const q of questions('M04.expectancy-force')) expect(num(answer(q))).toBeCloseTo(cell(q, 0, 1) * cell(q, 1, 1) * cell(q, 2, 1), 9);
  });

  it('deviation, exception and target volume', () => {
    const sides = new Set<boolean>();
    for (const q of questions('M06.deviation-percent')) {
      sides.add(cell(q, 1, 1) > cell(q, 0, 1));
      expect(num(answer(q))).toBeCloseTo((Math.abs(cell(q, 1, 1) - cell(q, 0, 1)) / cell(q, 0, 1)) * 100, 6);
    }
    expect(sides.size).toBe(2);
    for (const q of questions('M06.exception-report')) {
      const limit = Number(/more than (\d+)%/.exec(q.prompt.text)?.[1]);
      const out = rows(q).filter(([, b, a]) => (Math.abs(num(a) - num(b)) / num(b)) * 100 > limit);
      expect(out.map((r) => r[0])).toEqual([answer(q)]);
    }
    for (const q of questions('M06.target-volume')) expect(num(answer(q)) * (cell(q, 0, 1) - cell(q, 1, 1))).toBe(cell(q, 2, 1) + cell(q, 3, 1));
  });
});

describe('every scene can be asked', () => {
  const banks: [name: string, ideas: Ideas, scenes: readonly Scene[]][] = [
    ['features', b01.FEATURES, b01.FEATURE_SCENES], ['science', b01.SCIENCE_ART, b01.SCIENCE_ART_SCENES], ['profession', b01.PROFESSION, b01.PROFESSION_SCENES],
    ['functions', b01.FUNCTIONS, b01.FUNCTION_SCENES], ['levels', b01.LEVELS, b01.LEVEL_SCENES], ['theories', b01.VIEWS, b01.VIEW_SCENES],
    ['problems', b01.PROBLEMS, b01.PROBLEM_SCENES], ['costs', b01.COSTS, b01.COST_SCENES], ['remedies', b01.REMEDIES, b01.REMEDY_SCENES],
    ['planning', b02.PLAN_FEATURES, b02.PLAN_FEATURE_SCENES], ['limits', b02.LIMITS, b02.LIMIT_SCENES], ['approaches', b02.APPROACHES, b02.APPROACH_SCENES],
    ['plans', b02.PLANS, b02.PLAN_SCENES], ['premises', b02.CONTROL_PREMISES, b02.CONTROL_SCENES], ['premise nature', b02.NATURE_PREMISES, b02.NATURE_SCENES],
    ['decision steps', b02.DECISION_STEP_IDEAS, b02.DECISION_STEP_SCENES], ['conditions', b02.CONDITIONS, b02.CONDITION_SCENES], ['techniques', b02.TECHNIQUES, b02.TECHNIQUE_SCENES],
    ['organising', b03.ORG_STEPS, b03.ORG_STEP_SCENES], ['principles', b03.PRINCIPLES, b03.PRINCIPLE_SCENES], ['breaches', b03.PRINCIPLES, b03.BREACH_SCENES],
    ['forms', b03.FORMS, b03.FORM_SCENES], ['staff', b03.STAFF_KINDS, b03.STAFF_SCENES], ['foremen', b03.FOREMEN, b03.FOREMAN_SCENES], ['authority', b03.ARA, b03.ARA_SCENES],
    ['delegation', b03.DELEGATION_STEPS, b03.DELEGATION_SCENES], ['barriers', b03.BARRIERS, b03.BARRIER_SCENES], ['spread', b03.SPREAD, b03.SPREAD_SCENES],
    ['staffing', b04.STAFFING, b04.STAFFING_SCENES], ['selection', b04.SELECTION, b04.SELECTION_SCENES], ['training', b04.TRAINING, b04.TRAINING_SCENES],
    ['styles', b04.STYLES, b04.STYLE_SCENES], ['leadership views', b04.VIEWS, b04.VIEW_SCENES], ['grid', b04.GRID, b04.GRID_SCENES], ['likert', b04.LIKERT, b04.LIKERT_SCENES],
    ['maslow', b04.MASLOW, b04.MASLOW_SCENES], ['acquired needs', b04.MCCLELLAND, b04.MCCLELLAND_SCENES], ['motivation', b04.THEORIES, b04.THEORY_SCENES],
    ['elements', b05.ELEMENTS, b05.ELEMENT_SCENES], ['serves', b05.SERVES, b05.SERVES_SCENES], ['directions', b05.DIRECTIONS, b05.DIRECTION_SCENES],
    ['communication barriers', b05.BARRIERS, b05.BARRIER_SCENES], ['cures', b05.REMEDIES, b05.REMEDY_SCENES], ['coordination', b05.PRINCIPLES, b05.PRINCIPLE_SCENES],
    ['factors', b05.FACTORS, b05.FACTOR_SCENES], ['modes', b05.MODES, b05.MODE_SCENES],
    ['monitoring', b06.TYPES, b06.TYPE_SCENES], ['control steps', b06.STEPS, b06.STEP_SCENES], ['timing', b06.TIMING, b06.TIMING_SCENES],
    ['control principles', b06.RULES, b06.RULE_SCENES], ['control techniques', b06.TECHNIQUES, b06.TECHNIQUE_SCENES],
  ];
  it.each(banks)('%s: three wrong options are left for each scene, and each idea is shown', (_name, ideas, scenes) => {
    // A scene that rules out too many ideas would be rejected on every seed and never seen.
    for (const s of scenes) expect(Object.keys(ideas).filter((x) => x !== s.is && !s.not.includes(x)).length, s.text).toBeGreaterThanOrEqual(3);
    expect([...new Set(scenes.map((s) => s.is))].sort()).toEqual(Object.keys(ideas).sort());
  });
});
