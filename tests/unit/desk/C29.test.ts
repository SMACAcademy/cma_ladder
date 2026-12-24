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
    expect(s.answer[1]!.text.match(/Example: /g)).toHaveLength(4);
  }));
});
