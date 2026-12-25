import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R06';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['R06.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const signed = (x: string) => (x === 'nil' ? 0 : (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[^\d.]/g, '')));

describe('worked by hand from the printed figures', () => {
  it('off parity: both trades occur, flows of today add up to nil, and the last day does not depend on the share', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const rows = s.answer[1]!.tables![0]!.rows;
      seen.add(rows[0]![0]!);
      expect(rows.slice(0, 4).reduce((t, r) => t + signed(r[1]!), 0)).toBe(0);
      expect(rows[4]![2]).toBe(rows[4]![3]);
      expect(signed(rows[4]![2]!)).toBeCloseTo(values(s).gain!, 6);
    });
    expect(seen.size).toBe(2);
  });

  it('an option that nobody trades: calls and puts occur, and the columns add up', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      seen.add(/European calls/.test(s.prompt.text));
      const rows = s.answer[2]!.tables![0]!.rows;
      for (const c of [1, 2]) expect(Math.abs(rows.slice(0, 4).reduce((t, r) => t + signed(r[c]!), 0) - signed(rows[4]![c]!))).toBeLessThanOrEqual(2);
    });
    expect(seen.size).toBe(2);
  });

  it('European or American: either can be the better offer', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => { seen.add(/The (American|European) put is the better/.exec(s.answer[3]!.text)![1]!); expect(values(s).amer!).toBeGreaterThan(values(s).euro!); });
    expect(seen.size).toBe(2);
  });
});
