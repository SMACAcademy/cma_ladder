/** Examiner's probe for V02: the question on two rates asks only for what the signs can show. */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { ratesOfReturn } from '@/engine/investment/rates';
import { templates } from '@/generators/V/V02';
import { build } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const read = (s: string) => Number(s.replace(/[^\d]/g, '')) * (/[−(]/.test(s) ? -1 : 1);

describe('V02, examined again', () => {
  it('two rates: the flows of the right project often have just one rate above nil, so the text must not promise two', () => {
    let single = 0;
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(templates, 'V02.which-project-can-have-two-rates', seed);
      expect(q.prompt.text).toContain('changes of sign alone');
      expect(q.prompt.text).not.toContain('above nil');
      const t = q.prompt.tables![0]!;
      const i = t.head.indexOf(q.options.find((o) => o.id === q.answer)!.text);
      expect(i).toBeGreaterThan(0);
      if (ratesOfReturn(t.rows.map((r) => read(r[i]!))).length < 2) single++;
    }
    expect(single).toBeGreaterThan(0);
  });

  it('multiple-choice options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(q.options.length);
      }
  });
});
