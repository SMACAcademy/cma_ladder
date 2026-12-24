import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S13';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 6, ends: 3 });

it('the article fits the word that follows, and a check that has to pay comes with its rule', () => {
  let rules = 0;
  for (const u of units) for (let seed = 1; seed <= 200; seed++) {
    const s = deskSheet(u, seed);
    const all = s.prompt.text + s.answer.map((p) => p.text).join('\n');
    expect(all).not.toMatch(/\b[Aa] (application|order|offer|office|insurer|invoice|adviser)\b/);
    if (!all.includes('at a cost of ₹')) continue;
    rules++;
    expect(s.prompt.text).toContain('The average saving is the amount');
  }
  expect(rules).toBeGreaterThan(0);
});
