import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D04';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D04.d2'], noAccounts: units.map((u) => u.id) });

describe('vouchers', () => {
  it('the statement leads from the typed total to the clean one, and the four faults hit four vouchers', () => {
    sweep(units[0]!, (s) => {
      const v = values(s) as Record<string, number>;
      const f = (l: RegExp) => line(s, /^From the typed/, l);
      expect(f(/^Total as/)).toBe(v.typed);
      expect(f(/^Total as/) - f(/^Less: Second/) - f(/^Less: Extra/) - f(/which belongs to May/)).toBe(v.total);
      expect(s.prompt.tables![0]!.rows).toHaveLength(10);
      expect(v.number).toBe(7);
      expect(v.june! - v.total!).toBe(v.average);
    });
  });
});

describe('cleaning in a case', () => {
  it('five steps, four checks asked for and answered, over all cases', () => {
    const firms = new Set<string>();
    const checks = new Set<string>();
    sweep(units[1]!, (s) => {
      expect(s.answer[0]!.tables![0]!.rows).toHaveLength(5);
      const rows = s.answer[1]!.tables![0]!.rows;
      expect(rows).toHaveLength(4);
      for (const r of rows) checks.add(r[0]!);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect([firms.size, checks.size]).toEqual([4, 6]);
  });
});
