import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P12/C29';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

describe('theory sheets answer all that they ask', () => {
  it('branches: four points and one paper of each branch', () => sweep(units[0]!, (s) => {
    expect(s.answer[0]!.tables![0]!.rows).toHaveLength(4);
    for (const b of ['Financial', 'Cost', 'Management']) expect(s.answer[1]!.text.split(`**${b} accounting**`)).toHaveLength(2);
  }));
  it('role: three changes with a response each, and four examples', () => sweep(units[1]!, (s) => {
    const rows = s.answer[0]!.tables![0]!.rows;
    expect(rows).toHaveLength(3);
    expect(new Set(rows.map((r) => r[1])).size).toBe(3);
    for (const cell of rows.flat()) expect(cell).toMatch(/^[A-Z]/);
    expect(s.answer[1]!.text.match(/Example: /g)).toHaveLength(4);
  }));
  it('stages: four in order of time, and a technique named and explained for each problem', () => {
    // Read from the printed firm: no budgets is the first stage, waste already cut is the third, budgets alone are the second.
    const reached = new Set<string>();
    sweep(units[2]!, (s) => {
      expect(s.answer[0]!.tables![0]!.rows.map((r) => r[1])).toEqual(['Up to 1950', '1950 to 1965', '1965 to 1985', 'From 1985']);
      const stage = /no budgets/.test(s.prompt.text) ? 'first' : /removed needless steps/.test(s.prompt.text) ? 'third' : 'second';
      expect(s.answer[1]!.text).toContain(`the **${stage} stage**`);
      reached.add(stage);
      expect(s.answer[1]!.text.match(/^\d\. .+\. \*\*[A-Z].+\*\*: .+\.$/gm)).toHaveLength(2);
    });
    expect(reached.size).toBe(3);
  });
});
