import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T01';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

describe('the banks are used in full', () => {
  it.each(units.map((u) => [u.id, u] as const))('%s: six cases', (_id, unit) => {
    const firms = Array.from({ length: 120 }, (_, i) => deskSheet(unit, i + 1).prompt.text.split('. ')[0]);
    expect(new Set(firms).size).toBe(6);
  });

  it('each trouble of the second question is answered in the order in which it is printed', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = deskSheet(units[1]!, seed);
      const troubles = [...s.prompt.text.matchAll(/^- (.+)$/gm)].map((m) => m[1]!);
      const points = s.answer[0]!.text.split('\n').slice(1);
      expect(troubles).toHaveLength(3);
      troubles.forEach((t, i) => expect(points[i]).toContain(`, as ${t}. `));
    }
  });
});
