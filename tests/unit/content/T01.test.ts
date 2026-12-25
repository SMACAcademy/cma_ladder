import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T01';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const many = (id: string, count = 400) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T01 operations management: templates', () => {
  templateSuite(templates, { atLeast: 20, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], figures: {} });
  intermediateChecks(templates, pack);

  it('banks are wide enough: at least twelve different cases each', () => {
    const banks = ['which-function', 'which-part-of-the-system', 'goods-or-services', 'which-of-four-operations', 'which-area-of-operations', 'which-modern-feature', 'which-trend-of-method', 'which-aim', 'which-aim-gains', 'which-trend-around-the-works', 'long-middle-or-daily', 'balance-of-aims', 'running-a-service', 'system-and-control', 'modern-ideas-with-sense'];
    for (const id of banks) expect(new Set(many(`T01.${id}`).map((q) => `${q.prompt.text}${answerOf(q)}`)).size, id).toBeGreaterThanOrEqual(12);
    for (const id of ['true-operating-system', 'true-services']) expect(new Set(many(`T01.${id}`).map(answerOf)).size, id).toBeGreaterThanOrEqual(12);
  });
});
