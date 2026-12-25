import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U04';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U04', () => {
  theoryDesk(units);

  it('the sum keeps the audit risk, and the work follows the control risk', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const [ar = 0, ir = 0, cr1 = 0, cr2 = 0] = [...s.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
      const [dr1 = 0, dr2 = 0] = [...s.answer[1]!.text.matchAll(/= (\d+(?:\.\d+)?)%\.$/gm)].map((m) => Number(m[1]));
      expect((ir * cr1 * dr1) / 10_000).toBeCloseTo(ar, 6);
      expect((ir * cr2 * dr2) / 10_000).toBeCloseTo(ar, 6);
      expect(/approvals are missing|nobody has compared/.test(s.prompt.text)).toBe(cr2 > cr1);
      expect(answerTextOf(s)).toContain(cr2 > cr1 ? 'more, or better, substantive work' : 'less substantive work, but not none');
      seen.add(cr2 > cr1);
    });
    expect(seen.size).toBe(2);
  });

  it('each weakness has its remedy', () => sweep(units[1]!, (s) => {
    expect(s.answer[0]!.tables![0]!.rows).toHaveLength(4);
    expect(s.answer[1]!.text.match(/^\d\. /gm)).toHaveLength(4);
  }));

  it('the way of hiding the theft fits what the cashier does, and the remedy brings in another person', () => {
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const text = s.answer[2]!.text;
      const want = /next customer/.test(s.prompt.text) ? 'Teeming and lading' : /as bad/.test(s.prompt.text) ? 'False write-off' : 'False discount';
      expect(text).toContain(`**${want}`);
      expect(text).toMatch(/another|approval of/);
      seen.add(want);
    });
    expect(seen.size).toBe(3);
  });
});
