import { describe, expect, it } from 'vitest';
import { trailFaults } from '@/desk/P10/U07.theory';
import { units } from '@/desk/P10/U07';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U07', () => {
  theoryDesk(units);

  it('three different checks are named for three cases', () => sweep(units[0]!, (s) => {
    const names = [...s.answer[1]!.text.matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]);
    expect(new Set(names).size).toBe(3);
    expect(/(290 hours|65%)/.test(s.prompt.text)).toBe(names.includes('Range check'));
    expect(/(asks for 310|as a repeat)/.test(s.prompt.text)).toBe(names.includes('Sequence check'));
  }));

  it('each gap in the log is reported, and nothing else', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      const [operated, tampered, kept] = trailFaults(s.prompt.text);
      const text = s.answer[1]!.text;
      expect(/Operated all year for all transactions\*\*: not in order/.test(text)).toBe(operated);
      expect(/Not tampered with\*\*: not in order/.test(text)).toBe(tampered);
      expect(/Preserved as the law asks\*\*: not in order/.test(text)).toBe(kept);
      expect(text.match(/not in order/g)!.length).toBeLessThanOrEqual(2);
      expect(answerTextOf(s)).toContain('1 April 2023');
      seen.add([operated, tampered, kept].join());
    });
    expect(seen.size).toBeGreaterThanOrEqual(5);
  });

  it('each test of a control is named by what the auditor does', () => sweep(units[2]!, (s) => {
    const names = [...s.answer[1]!.text.matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1]);
    expect(new Set(names).size).toBe(3);
    expect(/(asks the IT head|is asked)/.test(s.prompt.text)).toBe(names.includes('Inquiry'));
    expect(/(reads a print|looks through)/.test(s.prompt.text)).toBe(names.includes('Inspection'));
    expect(/ again/.test(s.prompt.text)).toBe(names.includes('Reperformance'));
  }));
});
