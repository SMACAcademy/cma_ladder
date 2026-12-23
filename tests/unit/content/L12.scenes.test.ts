import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { bankFaults } from '@/generators/L/L21.kit';
import { templates } from '@/generators/L/L12';
import { BREACH_FACTS, CAVEAT_FACTS, DESCRIPTION_CASES, ELECTION_CASES, FITNESS_CASES, QUALITY_CASES, SAMPLE_CASES, SAMPLE_FACTS, TERM_CASES, TIME_CASES, TITLE_CASES, USAGE_CASES, WARRANTY_CASES, sceneTemplates } from '@/generators/L/L12.scenes';

describe('L12 statement and scene banks', () => {
  it('has enough mcq templates at each difficulty, and two or more templates for each concept', () => {
    const mcq = templates.filter((t) => t.kind === 'mcq');
    for (const d of ['easy', 'medium', 'complex']) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const c of ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  });

  it('keeps sound banks', () => {
    expect(bankFaults({ BREACH_FACTS, SAMPLE_FACTS, CAVEAT_FACTS }, { TIME_CASES, ELECTION_CASES, TITLE_CASES, DESCRIPTION_CASES, SAMPLE_CASES, FITNESS_CASES, QUALITY_CASES, TERM_CASES, WARRANTY_CASES, USAGE_CASES })).toEqual([]);
  });

  it('keeps the options short enough to read in the time allowed', () => {
    for (const t of sceneTemplates) {
      for (let seed = 1; seed <= 60; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        for (const o of q.options) expect(o.text.length, `${t.id}: ${o.text}`).toBeLessThanOrEqual(130);
      }
    }
  });

  it('does not give the answer away by its length', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      let longest = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        const right = q.options.find((o) => o.id === q.answer)?.text ?? '';
        if (q.options.every((o) => o.id === q.answer || o.text.length < right.length)) longest++;
      }
      expect(longest / 200, t.id).toBeLessThanOrEqual(0.6);
    }
  });
});
