import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U01';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U01', () => {
  theoryDesk(units);

  it('three engagements are named, none of them twice', () => sweep(units[0]!, (s) => {
    const kinds = [...(s.answer[1]!.text.matchAll(/\*\*([A-Z][^*]+)\*\*: /g))].map((m) => m[1]);
    expect(new Set(kinds).size).toBe(3);
    if (/for a court/.test(s.prompt.text)) expect(kinds).toContain('Forensic audit');
    if (/dividend in November/.test(s.prompt.text)) expect(kinds).toContain('Interim audit');
    expect(s.answer[0]!.tables![0]!.rows).toHaveLength(4);
  }));

  it('the complaint is upheld only where crores are wrong', () => {
    const seen = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const large = /₹ 9 crore, and|₹ 7 crore, did/.test(s.prompt.text);
      expect(answerTextOf(s)).toContain(large ? 'yes, the complaint is justified' : 'no, the complaint is not justified');
      seen.add(large);
    });
    expect(seen.size).toBe(2);
  });

  it('three principles are explained, and fraud is never the main aim', () => sweep(units[2]!, (s) => {
    expect(s.answer[0]!.text.match(/^\d\. /gm)).toHaveLength(3);
    expect(s.answer[1]!.text).toMatch(/\*\*Main aim\*\*: an opinion/);
  }));
});
