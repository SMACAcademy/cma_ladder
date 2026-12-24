import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U10';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

describe('the written questions of U10', () => {
  theoryDesk(units);

  it('the sixteen cases are decided by their own words', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].forEach((m, i) => {
        const fine = /have exempted|₹ 40 lakh|₹ 60 lakh|breach of secrecy/.test(m[1]!);
        expect(s.answer[0]!.text.split('\n')[i + 1], m[1]).toMatch(fine ? /, (in order|no breach)\*\*/ : /, (not |.* is wrong|claim fails)/);
        seen.add(m[1]!);
      });
    });
    expect(seen.size).toBe(16);
  });

  it('a fraud: the amount decides who is told, and each time runs from its own day', () => {
    const seen = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const [learnt, told, replied] = dates(s.prompt.text);
      const amount = Number(/of ₹ ([\d,]+)\. The auditor/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const big = amount >= 10_000_000;
      expect(answerTextOf(s).includes('told as well')).toBe(big);
      const due = dates(s.answer[1]!.text);
      expect((due[1]! - learnt!) / 86_400_000).toBe(2);
      if (big) expect([(due[3]! - told!) / 86_400_000, (due[5]! - replied!) / 86_400_000]).toEqual([45, 15]);
      seen.add(big);
    });
    expect(seen.size).toBe(2);
  });
});
