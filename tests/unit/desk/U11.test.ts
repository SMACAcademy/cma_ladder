import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U11';
import { sweep, theoryDesk } from './U01.kit';

describe('the written questions of U11', () => {
  theoryDesk(units);

  it('the sixteen cases are decided by their own words', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.*)$/gm)].forEach((m, i) => {
        const want = /Oman/.test(m[1]!) ? /, in order\*\*/ : /member (says|calls)/i.test(m[1]!) ? /, member is wrong\*\*/ : /, not (allowed|correct)\*\*/;
        expect(s.answer[0]!.text.split('\n')[i + 1], m[1]).toMatch(want);
        seen.add(m[1]!);
      });
    });
    expect(seen.size).toBe(16);
  });

  it('a joint audit: each firm answers for its own losses and for all common ones', () => {
    sweep(units[1]!, (s) => {
      const rows = s.prompt.tables![0]!.rows;
      const whom = rows.map((r) => (/sales|expenses|Wages/.test(r[1]!) ? 'A' : /stock|deposit|supplier/.test(r[1]!) ? 'B' : 'AB'));
      const sum = (f: string) => rows.reduce((n, r, i) => n + (whom[i]!.includes(f) ? Number(r[2]) : 0), 0);
      expect(new Set(whom).size).toBe(3);
      expect(s.answer[1]!.text).toContain(`= ₹ ${sum('A')} lakh`);
      expect(s.answer[1]!.text).toContain(`= ₹ ${sum('B')} lakh`);
      s.answer[0]!.tables![0]!.rows.forEach((r, i) => expect(r[1]).toBe({ A: 'Firm A', B: 'Firm B', AB: 'Both firms' }[whom[i] as 'A']));
    });
  });

  it('an audit committee: kind first, then one of three limits', () => {
    const reasons = new Set<string>();
    sweep(units[2]!, (s) => {
      s.prompt.tables![0]!.rows.forEach((r, i) => {
        const [kind, c, t, l] = [r[1]!, Number(r[2]), Number(r[3]), Number(r[4])];
        const yes = kind === 'Listed public' || (kind === 'Unlisted public' && (c >= 10 || t >= 100 || l > 50));
        const out = s.answer[0]!.tables![0]!.rows[i]!;
        expect(out[1], r.join()).toBe(yes ? 'Yes' : 'No');
        reasons.add(out[2]!.replace(/[\d.]+/g, 'n'));
      });
    });
    expect(reasons.size).toBeGreaterThanOrEqual(7);
  });
});
