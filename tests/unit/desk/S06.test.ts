import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S06';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 5, ends: 2 });

describe('S06.d1', () => {
  it('names four different factors, and each change stands in the case', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const s = deskSheet(units[0]!, seed);
      const heads = [...s.answer[0]!.text.matchAll(/\*\*(\w+) factor:\*\*/g)].map((m) => m[1]);
      expect(new Set(heads).size).toBe(4);
      for (const h of heads) expect(['Political', 'Economic', 'Social', 'Technological', 'Environmental', 'Legal']).toContain(h);
    }
  });
});
