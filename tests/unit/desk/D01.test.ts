import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D01';
import { sweep } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: units.map((u) => u.id), noAccounts: units.map((u) => u.id) });

describe('theory sheets answer all that they ask', () => {
  it('path: six activities in the order of the work, first a record and last an action', () => {
    const firms = new Set<string>();
    sweep(units[0]!, (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      expect(rows.map((r) => r[0])).toEqual(['1. Collecting', '2. Organising', '3. Processing', '4. Integrating', '5. Reporting', '6. Using']);
      expect(rows[2]![1]).toMatch(/removed|deleted|taken out|changed to/);
      expect(rows[3]![1]).toMatch(/joined with/);
      for (const r of rows) expect(s.prompt.text).toContain(`- ${r[1]}.`);
      expect(s.answer[1]!.text.match(/Example: /g)).toHaveLength(3);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect(firms.size).toBe(4);
  });
  it('digitising: four reasons, six phases, two risks each with a safeguard', () => sweep(units[1]!, (s) => {
    expect(s.answer[0]!.text.match(/^\d\. /gm)).toHaveLength(4);
    expect(s.answer[1]!.tables![0]!.rows).toHaveLength(6);
    expect(s.answer[2]!.text.match(/Safeguard: /g)).toHaveLength(2);
  }));
});
