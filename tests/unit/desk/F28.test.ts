import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F28';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['F28.d2'], noAccounts: units.map((u) => u.id) });

describe('answers hold together over many seeds', () => {
  it('layers: every sale is paid out in full, and nobody is paid before the layer ahead is whole', () => {
    sweep(units[0]!, (s) => {
      const v = values(s) as Record<string, number>;
      const f = (l: RegExp, c: number) => line(s, /^Paid to each layer/, l, c);
      for (const c of [1, 2, 3]) expect(f(/^Senior/, c) + f(/^Mezz/, c) + f(/^Equity/, c)).toBe(f(/^Total/, c));
      for (const c of [2, 3]) {
        if (f(/^Mezz/, c) > 0) expect(f(/^Senior/, c)).toBe(f(/^Senior/, 1));
        if (f(/^Equity/, c) > 0) expect(f(/^Mezz/, c)).toBe(f(/^Mezz/, 1));
      }
      expect(v.first!).toBeGreaterThan(0);
      expect(v.lost!).toBeGreaterThan(0);
      expect(v.lost! + v.mezz!).toBe(f(/^Mezz/, 1));
    });
  });

  it('terms: the loan is not called due while the other lender has not acted', () => {
    const kinds = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const calls = /If another lender calls back/.test(s.prompt.text);
      kinds.add(calls);
      expect(/cannot act on this clause yet/.test(s.answer[2]!.text)).toBe(calls);
      expect(/cross acceleration/.test(s.answer[2]!.text)).toBe(calls);
    });
    expect(kinds.size).toBe(2);
  });
});

it('worked by hand: a warehouse park of ₹ 11 crore', () => {
  const s = deskSheet(units[0]!, 11);
  expect(s.prompt.text).toMatch(/₹ 1,54,00,000 a year[^]*₹ 10,45,00,000[^]*₹ 8,25,00,000/);
  // 66 + 30.8 = 96.8; 154 − 96.8; 1,045 − 880; 825 − 660; 220 − 165 (₹ lakh).
  expect(values(s)).toEqual({ interest: 9_680_000, left: 5_720_000, first: 16_500_000, mezz: 16_500_000, lost: 5_500_000 });
});
