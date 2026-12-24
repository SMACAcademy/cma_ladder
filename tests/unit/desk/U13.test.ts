import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U13';
import { sweep, theoryDesk } from './U01.kit';

describe('the written questions of U13', () => {
  theoryDesk(units);

  it('the sixteen cases are decided by their own words', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].forEach((m, i) => {
        const fine = /₹ 700 crore|not tied to any listed|An unlisted company appoints|died in May/.test(m[1]!);
        expect(s.answer[0]!.text.split('\n')[i + 1], m[1]).toMatch(fine ? /, in order\*\*/ : /, (not allowed|not in time|company is wrong)\*\*/);
        seen.add(m[1]!);
      });
    });
    expect(seen.size).toBe(16);
  });

  it('four companies: kind first, then the limits', () => {
    const reasons = new Set<string>();
    sweep(units[1]!, (s) => {
      s.prompt.tables![0]!.rows.forEach((r, i) => {
        const [c, t, l] = r.slice(2).map(Number);
        const yes = r[1] === 'Listed' || (r[1] === 'Unlisted public' && (c! >= 50 || t! >= 250)) || l! >= 100;
        const out = s.answer[0]!.tables![0]!.rows[i]!;
        expect(out[1], r.join()).toBe(yes ? 'Yes' : 'No');
        reasons.add(out[2]!.replace(/₹ \d+ crore (reach)/, 'n $1'));
      });
    });
    expect(reasons.size).toBeGreaterThanOrEqual(6);
  });

  it('a listed company: one or two terms, and a break of five years', () => {
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const firm = /by a firm of/.test(s.prompt.text);
      const end = Number(/meeting of (\d{4}) approved/.exec(s.prompt.text)![1]) + (firm ? 10 : 5);
      expect([...s.answer[0]!.text.matchAll(/meeting of (\d{4})/g)].map((m) => Number(m[1]))).toEqual([end, end + 5]);
      seen.add(String(firm));
    });
    expect(seen.size).toBe(2);
  });
});
