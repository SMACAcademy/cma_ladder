import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U08';
import { sweep, theoryDesk } from './U01.kit';

describe('the written questions of U08', () => {
  theoryDesk(units);

  it('each case is decided by the words of the case', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      const cases = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].map((m) => m[1]!);
      cases.forEach((c, i) => {
        const ok = /laboratory assistant|₹ 95,000|₹ 4,50,000|₹ 75,000|normal price/.test(c);
        expect(s.answer[0]!.text).toContain(`**Case ${i + 1}, ${ok ? 'eligible' : 'not eligible'}**`);
        seen.add(c);
      });
    });
    expect(seen.size).toBe(17);
  });

  it('the room of the firm counts public and large private companies of two partners', () => {
    const seen = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const [pub, large] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number));
      const room = 40 - pub![0]! - pub![1]! - large![0]! - large![1]!;
      const offer = Number(/audits of (\d+) listed/.exec(s.prompt.text)![1]);
      expect(s.answer[3]!.text).toContain(`= ${room}.`);
      expect(/yes, all/.test(s.answer[3]!.text)).toBe(offer <= room);
      seen.add(offer <= room);
    });
    expect(seen.size).toBe(2);
  });
});
