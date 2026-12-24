import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T22.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T22';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const share = (q: McqQuestion, i: number) => Number([...q.prompt.text.matchAll(/(\d+)%/g)][i]![1]) / 100;

describe('T22 total quality and ISO standards: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T22.share-of-the-two-largest-causes': (q) => {
        const xs = q.prompt.tables![0]!.rows.map((r) => n(r[1]));
        const all = xs.reduce((a, b) => a + b, 0);
        expect(all).toBe(cap(q, /reasons for ([\d,]+)/));
        const first = Math.max(...xs);
        const rest = xs.filter((_, i) => i !== xs.indexOf(first));
        return (100 * (first + Math.max(...rest))) / all;
      },
      'T22.right-through-all-steps': (q) => {
        const lost = (left: number, i: number) => left - left * (1 - share(q, i));
        return 100 * lost(lost(lost(1, 0), 1), 2);
      },
      'T22.what-prevention-saves': (q) => {
        const pieces = cap(q, /makes ([\d,]+)/);
        const [inside, outside, fee] = rs(q) as [number, number, number];
        const failure = (rate: number) => pieces * rate * (share(q, 2) * outside + (1 - share(q, 2)) * inside);
        return failure(share(q, 0)) - failure(share(q, 1)) - fee;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each case of the banks can come up', () => {
    for (const id of ['T22.name-the-tool', 'T22.which-standard', 'T22.which-principle', 'T22.whose-quality', 'T22.what-does-the-certificate-say']) {
      const seen = new Set<string>();
      for (let s = 1; s <= 200; s++) seen.add(build<McqQuestion>(templates, id, s).prompt.text);
      expect(seen.size).toBeGreaterThanOrEqual(12);
    }
  });
});
