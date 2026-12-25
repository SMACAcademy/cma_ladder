import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D02';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D02.d1'], noAccounts: units.map((u) => u.id) });

describe('ethics: every point of the plan is matched once', () => {
  it('five principles, five points, four safeguards, and four firms over the seeds', () => {
    const firms = new Set<string>();
    sweep(units[0]!, (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      expect(rows.map((r) => r[0])).toEqual(['Ownership', 'Transparency', 'Privacy', 'Intention', 'Outcomes']);
      const points = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
      expect([...points].sort()).toEqual(rows.map((r) => r[2]).sort());
      expect(rows[4]![2]).toMatch(/In a trial/);
      expect(s.answer[1]!.text.match(/^\d\. /gm)).toHaveLength(4);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect(firms.size).toBe(4);
  });
});

describe('flags: the statement adds up, and the better rule is named', () => {
  it('over many seeds, with each rule winning at times', () => {
    const winners = new Set<string>();
    sweep(units[1]!, (s) => {
      const v = values(s) as Record<string, number>;
      for (const col of [1, 2]) {
        expect(line(s, /^Payments flagged/, /^Frauds flagged/, col) + line(s, /^Payments flagged/, /^False/, col)).toBe(line(s, /^Payments flagged/, /^All flags/, col));
        expect(line(s, /^Gain/, /^Saved/, col) - line(s, /^Gain/, /^Less/, col)).toBe(line(s, /^Gain/, /^Net/, col));
      }
      expect(v.alarmA!).toBeGreaterThan(v.alarmB!);
      winners.add(/Rule [AB] is better/.exec(s.answer[2]!.text)![0]);
    });
    expect(winners.size).toBe(2);
  });
});
