import { describe, expect, it } from 'vitest';
import { FORECAST, PLAN, SHARES, TARGET, pack } from '@/content/C/C44.pack';
import { templates } from '@/generators/C/C44';
import { packSuite } from './C01.suite';

describe('C44 topic pack', () => {
  packSuite(pack, templates, 15);

  it('names participative and imposed budgets, critical success factors and beyond budgeting', () => {
    const terms = pack.glossary.map((g) => g.term);
    for (const t of ['Participative budgeting', 'Imposed budget', 'Critical success factors', 'Beyond budgeting']) expect(terms).toContain(t);
  });

  it('the worked example agrees with a hand working', () => {
    expect(FORECAST).toBe(22_000);
    expect(SHARES.reduce((a, b) => a + b, 0)).toBe(100);
    const table = pack.lesson.flatMap((b) => (b.type === 'example' && b.table ? [b.table.rows] : []))[0]!;
    expect(table.map((x) => x[2])).toEqual(['2,200', '3,300', '8,800', '7,700', '22,000']);
    // 24,000 quilts bring 36 lakh of contribution, less 24 lakh of fixed costs.
    expect(TARGET * PLAN.contribution - PLAN.fixed).toBe(1_200_000);
    expect(TARGET - FORECAST).toBe(2000);
    expect(PLAN.cotton / PLAN.perQuilt).toBe(2000);
  });
});
