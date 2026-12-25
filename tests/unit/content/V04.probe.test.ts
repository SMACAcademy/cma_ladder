/** Examiner's probe for V04: words that must fit the figures, and options that stay apart over many seeds. */
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V04';
import { build } from './C01.suite';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('V04, examined again', () => {
  it('the mill: each wrong year follows from the slip that is named', () => {
    const q = pack.handwritten!.find((h) => h.prompt.text.includes('lose cash on a bag')) as McqQuestion;
    const first = (loss: (n: number) => boolean) => Array.from({ length: 40 }, (_, i) => i + 1).find(loss);
    expect(first((n) => 100 * 1.05 ** n < 80 * 1.07 ** n)).toBe(12);
    expect(first((n) => 100 < 80 * 1.07 ** n)).toBe(4);
    expect(q.options.map((o) => o.text)).toEqual(expect.arrayContaining(['In year 12', 'In year 4']));
    expect(JSON.stringify(q)).toContain('Let the cost rise by 7% a year and the price stay at ₹ 100.');
  });

  it('a money rate on flows at today’s prices is never said to take inflation off twice', () => {
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(templates, 'V04.npv-put-right', seed);
      expect(q.explanation).toContain('never held');
      expect(q.explanation).not.toContain('twice');
    }
  });

  it('options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(q.options.length);
      }
  });
});
