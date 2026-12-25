import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D08';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D08.d2'], noAccounts: units.map((u) => u.id) });

describe('two forecasts tested', () => {
  it('each forecast lies between the last forecast and the last figure, and smoothing wins', () => {
    sweep(units[0]!, (s) => {
      const v = values(s) as Record<string, number>;
      const n = (x: string) => Number(x.replace(/[^\d.]/g, ''));
      const act = s.prompt.tables![0]!.rows.map((r) => n(r[1]!));
      const f = [n(/January was ([\d,]+)/.exec(s.prompt.text)![1]!), v.feb!, v.mar!, v.apr!, v.may!];
      act.forEach((a, i) => {
        expect(f[i + 1]!).toBeGreaterThan(Math.min(a, f[i]!) - 1e-9);
        expect(f[i + 1]!).toBeLessThan(Math.max(a, f[i]!) + 1e-9);
      });
      expect(v.smooth!).toBeLessThan(v.naive!);
    });
  });
});

describe('four kinds on one case', () => {
  it('four examples, two sides, and every case and kind is asked for', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      expect(new Set(s.answer[0]!.tables![0]!.rows.map((r) => r[2])).size).toBe(4);
      expect(s.answer[1]!.text.match(/^\d\. /gm)).toHaveLength(4);
      seen.add(/The managers of (.+?) study/.exec(s.prompt.text)![1]!);
      seen.add(/disadvantages of (\w+) analytics/.exec(s.prompt.text)![1]!);
    });
    expect(seen.size).toBe(7);
  });
});
