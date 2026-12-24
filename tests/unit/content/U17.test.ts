import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U17.pack';
import { templates } from '@/generators/U/U17';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;

describe('U17 the audit report: templates', () => {
  theorySuite(templates, pack, {
    // Too high: stock, depreciation, debt, salaries, advertising. Too low: rent in advance, interest earned, goods left out.
    'U17.profit-to-be-stated': (q) => rows(q).slice(1).reduce((sum, r) => sum + (/in advance|not yet received|left out of closing stock/.test(r[0]!) ? 1 : -1) * n(r[1]), n(rows(q)[0]![1])),
  });

  it('the opinion follows from amounts, evidence and spread', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U17.materiality-and-opinion', seed);
      const r = rows(q);
      const [limit, a, b] = [n(r[0]![1]), n(r[2]![1]), n(r[3]![1])];
      const wide = /run through most items/.test(r[4]![1]!);
      const missing = /could not be tested/.test(r[1]![1]!);
      expect(Math.abs(a + b - limit)).toBeGreaterThan(limit * 0.05);
      const want = a + b < limit ? 'Unmodified' : !wide ? 'Qualified' : missing ? 'Disclaimer' : 'Adverse';
      expect(answerOf(q).startsWith(want)).toBe(true);
      seen.add(want + missing);
    }
    expect(seen.size).toBe(5);
  });

  it('the parts stand in the order of SA 700', () => {
    const order = ['Opinion', 'Basis', 'Key', 'Other Info', 'Responsibilities of M', 'Auditor', 'Report on', 'Signature'];
    for (let seed = 1; seed <= 200; seed++) {
      const at = answerOf(build<McqQuestion>(templates, 'U17.order-of-the-parts', seed)).split(' → ').map((p) => order.findIndex((o) => p.startsWith(o)));
      expect(at).toEqual([...at].sort((x, y) => x - y));
      expect(at).not.toContain(-1);
    }
  });
});
