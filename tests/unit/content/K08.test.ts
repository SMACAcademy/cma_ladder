import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K08';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const LIMITS: Record<number, number> = { 2: 308_538, 3: 66_807, 4: 6_210, 5: 233 };
const round4 = (x: number) => Math.round(x * 1e4) / 1e4;

describe('K08 Six Sigma: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K08.defects-per-million-opportunities': (q) => ((cap(q, /found ([\d,]+) defects/) / cap(q, /handled ([\d,]+)/)) * 1e6) / cap(q, /has (\d+) /),
      'K08.defects-to-lose-for-a-level': (q) => {
        const limit = LIMITS[cap(q, /level (\d)/)]!;
        const opps = cap(q, /handles ([\d,]+)/) * cap(q, /has (\d+) /);
        const now = cap(q, /there are ([\d,]+) defects/);
        const x = n(answerOf(q));
        expect((now - x) / opps).toBeLessThanOrEqual(limit / 1e6);
        expect((now - x + 1) / opps).toBeGreaterThan(limit / 1e6);
        // The level is not reached yet, but the one before is.
        expect(now / opps).toBeGreaterThan(limit / 1e6);
        return now - Math.floor((opps * limit) / 1e6);
      },
      'K08.which-process-is-best': (q) => [...rows(q)].sort((a, b) => n(a[3]) / n(a[1]) / n(a[2]) - n(b[3]) / n(b[1]) / n(b[2]))[0]![0]!,
      'K08.level-read-from-the-table': (q) => {
        const rate = (cap(q, /were ([\d,]+) defects/) / (cap(q, /handled ([\d,]+)/) * cap(q, /has (\d+) /))) * 1e6;
        return `Level ${[5, 4, 3, 2].find((l) => rate <= LIMITS[l]!)}`;
      },
      'K08.spread-that-the-limits-allow': (q) => {
        const [lo, hi, mean] = [...q.prompt.text.matchAll(/([\d.]+) mm/g)].map((m) => Number(m[1])) as [number, number, number];
        const k = cap(q, /wants (\d)/);
        return ((hi - lo) / 2 - Math.abs(mean - (hi + lo) / 2)) / k;
      },
      'K08.right-first-time-through-all-steps': (q) => {
        rows(q).forEach((r, i, all) => {
          expect(n(r[2]) + n(r[3]) + n(r[4])).toBe(n(r[1]));
          if (i > 0) expect(n(r[1])).toBe(n(all[i - 1]![1]) - n(all[i - 1]![4]));
        });
        return Math.exp(rows(q).reduce((a, r) => a + Math.log(n(r[2]) / n(r[1])), 0)) * 100;
      },
      'K08.saving-from-fewer-steps': (q) => {
        const [r, cost] = rs(q) as [number, number];
        const [p, s] = pc(q) as [number, number];
        const units = cap(q, /makes ([\d,]+)/);
        const bad = (x: number, steps: number) => units * (1 - round4((x / 100) ** steps));
        return (bad(p, cap(q, /year in (\d)/)) - bad(s, cap(q, /with (\d) steps/))) * r - cost;
      },
      'K08.first-year-of-a-project': (q) => {
        const [each, lead, other] = rs(q) as [number, number, number];
        const cut = cap(q, /from ([\d,]+) to/) - cap(q, /from [\d,]+ to ([\d,]+)/);
        const month = ((cap(q, /has ([\d,]+) opp/) / 12) * cut) / 1e6;
        const v = month * cap(q, /last (\d+) months/) * each * (pc(q)[0]! / 100) - lead - other;
        return `${v > 0 ? 'Rises' : 'Falls'} by ₹ ${Math.round(Math.abs(v)).toLocaleString('en-IN')}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('no right answer that is always the same', () => {
    const seen = (id: string, cut = (s: string) => s) => new Set(Array.from({ length: 150 }, (_, i) => cut(answerOf(build<McqQuestion>(templates, id, i + 1)))));
    expect(seen('K08.level-read-from-the-table').size).toBe(4);
    expect(seen('K08.which-process-is-best').size).toBe(4);
    expect(seen('K08.first-year-of-a-project', (s) => s.slice(0, 5)).size).toBe(2);
  });
});
