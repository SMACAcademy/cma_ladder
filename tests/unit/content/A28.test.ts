import { describe, expect, it } from 'vitest';
import type { FormatQuestion, NumericQuestion } from '@/content/types';
import { templates } from '@/generators/A/A28';
import { solvers, ventured } from '@/generators/A/A28.check';
import { rowOf } from '@/generators/A/A25.shared';
import { answerText } from '@/generators/shared/objective';
import { build, describeTemplates } from './A25.kit';

describeTemplates('A28', templates, solvers);

describe('A28 against another route', () => {
  it('after settlement each co-venturer is better off by the share of the profit', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<NumericQuestion>(templates, 'A28.settlement', seed);
      const v = ventured(q);
      const [goods, ea, eb, sales] = [rowOf(q, `Goods bought by ${v.A}`), rowOf(q, `Expenses paid by ${v.A}`), rowOf(q, `Expenses paid by ${v.B}`), rowOf(q, `Sales made by ${v.B}`)];
      const gainA = q.answer - goods - ea;
      const gainB = sales - eb - q.answer;
      expect(gainA + gainB).toBe(sales - goods - ea - eb);
      expect(gainA * v.b).toBeCloseTo(gainB * v.a, 6);
    }
  });

  it('both ways of keeping books give one profit: the shares in the account add up to it', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<FormatQuestion>(templates, 'A28.format-joint-venture-account', seed);
      const cells = q.answer.filter((r) => !r.subtotal);
      const shares = cells.filter((r) => /share of profit/.test(r.label)).reduce((s, r) => s + (r.cells[0] ?? 0), 0);
      const costs = cells.filter((r) => !/share of profit/.test(r.label)).reduce((s, r) => s + (r.cells[0] ?? 0), 0);
      expect(shares).toBe(cells.reduce((s, r) => s + (r.cells[1] ?? 0), 0) - costs);
    }
  });

  it('a dealing of the other co-venturer is never placed in the own account', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build(templates, 'A28.own-or-memorandum', seed);
      if (/pays carriage|to a hotel/.test(q.prompt.text)) expect(answerText(q)).toBe('Only in the Memorandum Account');
    }
  });
});
