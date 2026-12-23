import { describe, expect, it } from 'vitest';
import type { FormatQuestion } from '@/content/types';
import { templates } from '@/generators/A/A27';
import { solvers } from '@/generators/A/A27.check';
import { answerText } from '@/generators/shared/objective';
import { build, describeTemplates } from './A25.kit';

describeTemplates('A27', templates, solvers);

const n = (s: string | undefined) => Number((s ?? '').replace(/[^\d]/g, ''));

describe('A27 against another route', () => {
  it('the profit in the Consignment Account is the margin on the units sold', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<FormatQuestion>(templates, 'A27.format-consignment-account', seed);
      const row = (label: string) => q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1];
      const [sent, cost, freight, inward] = [n(row('Goods sent')), n(row('Cost of each unit')), n(row('Consignor’s freight and insurance')), n(row('Consignee’s unloading and carriage inward'))];
      const [sold = 0, price = 0] = (row('Sold') ?? '').match(/\d[\d,]*/g)?.map((s) => n(s)) ?? [];
      const margin = price * (1 - n(row('Commission')) / 100) - cost - (freight + inward) / sent;
      expect(q.answer.find((r) => /profit/.test(r.label))?.cells[0]).toBeCloseTo(sold * margin, 6);
    }
  });

  it('only a del credere agent bears a bad debt', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build(templates, 'A27.consignee-entry', seed);
      if (/earns no del credere/.test(q.prompt.text)) expect(answerText(q)).toMatch(/Consignor’s A\/c.*Customer’s A\/c/);
      if (/earns a del credere/.test(q.prompt.text)) expect(answerText(q)).toMatch(/Bad Debts A\/c.*Customer’s A\/c/);
    }
  });
});
