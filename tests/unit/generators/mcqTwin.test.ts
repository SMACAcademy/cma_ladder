import { describe, expect, it } from 'vitest';
import { loadAllTemplates } from '../../../scripts/content-hash';
import type { McqQuestion, NumericQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness } from '@/generators/harness';
import { asMcq } from '@/generators/shared/mcqTwin';
import { templates as a09 } from '@/generators/A/A09';

const slm = a09.find((t) => t.id === 'A09.slm-annual') as Template<NumericQuestion>;

describe('asMcq', () => {
  it('asks the same question with the answer and three of its named mistakes', () => {
    const twin = asMcq(slm);
    expect(twin).toMatchObject({ id: 'A09.slm-annual-mcq', kind: 'mcq', topicId: 'A09', conceptId: slm.conceptId, difficulty: slm.difficulty });
    for (let seed = 1; seed <= 50; seed++) {
      const q = buildQuestion(twin, seed).question as McqQuestion;
      expect(q.options).toHaveLength(4);
      expect(q.errors).toHaveLength(3);
      for (const e of q.errors) expect(e.why.length).toBeGreaterThan(0);
      const answer = q.options.find((o) => o.id === q.answer)?.text ?? '';
      expect(answer).toMatch(/^₹ [\d,]+$/);
      expect(twin.verify(q)).toBe(true);
      expect(twin.verify({ ...q, answer: q.errors[0]!.value })).toBe(false);
    }
  });

  it('passes the harness', () => {
    expect(runHarness([asMcq(slm)], { seeds: 100, maxRejectRate: 0.25, denylist: [] }).issues).toEqual([]);
  });
  it.runIf(process.env.TWIN_REPORT)('reports which numeric templates convert', async () => {
    const all = (await loadAllTemplates()) as Template[];
    for (const t of all.filter((x) => x.kind === 'numeric')) {
      const r = runHarness([asMcq(t as Template<NumericQuestion>)], { seeds: 60, maxRejectRate: 0.25, denylist: [] });
      console.log(t.id, t.difficulty, r.issues.length === 0 ? 'ok' : [...new Set(r.issues.map((i) => i.rule))].join(','));
    }
  });
});
