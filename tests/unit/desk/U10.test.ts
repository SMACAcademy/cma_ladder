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

  it('an auditor at fault: the intention decides on the fine and on prison', () => {
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const t = s.prompt.text;
      const wilful = /knew this/.test(t);
      const pay = Number(/audit was ₹ ([\d,]+)/.exec(t)![1]!.replace(/,/g, ''));
      const top = wilful ? Math.min(2_500_000, 8 * pay) : Math.min(500_000, 4 * pay);
      expect(s.answer[0]!.text).toContain(`the highest fine is ₹ ${top.toLocaleString('en-IN')}.`);
      expect(/up to one year/.test(s.answer[0]!.text)).toBe(wilful);
      const members = /has ([\d,]+) members/.exec(t)?.[1];
      if (members) expect(s.answer[2]!.text).toContain(`so ${Math.min(100, Number(members.replace(/,/g, '')) / 20)} members.`);
      seen.add(`${wilful}${top === (wilful ? 2_500_000 : 500_000)}${members !== undefined}`);
    });
    expect(seen.size).toBeGreaterThanOrEqual(7);
  });
});
