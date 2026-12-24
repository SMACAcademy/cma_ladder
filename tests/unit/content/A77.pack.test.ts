import { describe, expect, it } from 'vitest';
import { EX, SHEET, depreciation, flow, issued, pack, pbt, plantPaid, taxPaid } from '@/content/A/A77.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A77';
import { buildQuestion } from '@/generators/api';
import { packSuite } from './C01.suite';

describe('A77 topic pack', () => {
  packSuite(pack, templates, 15);

  it('both balance sheets of the example balance, and the statement ends at the bank balance', () => {
    const sum = (rows: readonly (readonly [string, number, number])[], c: 1 | 2) => rows.reduce((s, r) => s + r[c], 0);
    expect([sum(SHEET.liabilities, 1), sum(SHEET.assets, 1)]).toEqual([632, 632]);
    expect([sum(SHEET.liabilities, 2), sum(SHEET.assets, 2)]).toEqual([742, 742]);
    // 36 + 20 + 24 + 30; 30 + 35; 150 − 20 − 10; 80 − 30 − 20; 18 + 30 − 22.
    expect([pbt, depreciation, plantPaid, issued, taxPaid]).toEqual([110, 65, 120, 30, 26]);
    expect(flow.closing).toBe(66);
    expect(flow.net).toBe(66 - 52);
    // General Reserve: 70 + 20 − 30 = 60.
    expect(70 + EX.toReserve - EX.bonus).toBe(60);
  });

  it('a new way of valuing stock brings no cash, on either basis', () => {
    const q = pack.handwritten.find((h) => h.prompt.text.includes('at cost less 10%'));
    const right = q?.kind === 'mcq' ? q.options.find((o) => o.id === q.answer)?.text : '';
    expect(right).toBe('₹ 4,70,000');
    const atCost = 450_000 / 0.9;
    expect(600_000 - (atCost - 450_000) - (580_000 - atCost)).toBe(600_000 - (580_000 - 450_000));
  });

  it('a reason for a wrong label does not state the label as a fact about the item', () => {
    const t = templates.find((x) => x.id === 'A77.use-of-a-current-item');
    for (let seed = 1; seed <= 40 && t; seed++) for (const e of (buildQuestion(t, seed).question as McqQuestion).errors) expect(e.why).not.toMatch(/\bIt (arises|belongs)/);
  });

  it('a gain taken to Capital Reserve: the learner is told what AS 13 asks for', () => {
    const t = templates.find((x) => x.id === 'A77.investments-sold-gain-to-capital-reserve');
    for (let seed = 1; seed <= 10 && t; seed++) expect(buildQuestion(t, seed).question.explanation).toMatch(/AS 13.*in the profit of the year/);
  });
});
