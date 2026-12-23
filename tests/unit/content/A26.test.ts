import { describe, expect, it } from 'vitest';
import type { FormatQuestion } from '@/content/types';
import { templates } from '@/generators/A/A26';
import { solvers } from '@/generators/A/A26.check';
import { answerText, rowNumbers } from '@/generators/shared/objective';
import { build, describeTemplates } from './A25.kit';

describeTemplates('A26', templates, solvers);

describe('A26 against another route', () => {
  it('the two ways of recording bad debts leave the same net charge', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<FormatQuestion>(templates, 'A26.format-provision-with-bad-debts', seed);
      const n = (r: number) => Number((q.prompt.tables?.[0]?.rows[r]?.[1] ?? '').replace(/[^\d]/g, ''));
      const [debtors, bad, opening, further, rate] = [n(0), n(1), n(2), n(3), n(4)] as [number, number, number, number, number];
      const straight = bad + further + ((debtors - further) * rate) / 100 - opening;
      expect(q.answer.find((r) => r.label === 'By Profit and Loss A/c')?.cells[1]).toBe(straight);
    }
  });

  it('the two provisions and the net debtors add up to the remaining debtors', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build(templates, 'A26.both-provisions', seed);
      const [, debtors = 0] = rowNumbers(q, 0);
      const [, bad = 0] = rowNumbers(q, 1);
      const [, r = 0] = rowNumbers(q, 2);
      const [, d = 0] = rowNumbers(q, 3);
      const total = Number(answerText(q).replace(/[^\d]/g, ''));
      expect(total + ((debtors - bad) * (100 - r) * (100 - d)) / 10000).toBeCloseTo(debtors - bad, 6);
    }
  });

  it('a change in the provision and a recovery are never both shown as losses', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build(templates, 'A26.where-shown', seed);
      if (/recovered|more than it needs|lowers/.test(q.prompt.text)) expect(answerText(q)).toMatch(/^Credit side/);
      if (/closing balance/.test(q.prompt.text)) expect(answerText(q)).toMatch(/^Deducted/);
    }
  });
});
