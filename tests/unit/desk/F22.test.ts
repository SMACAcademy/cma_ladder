import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F22';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('cycles: material used 15,12,000 − 72,000, and five periods', () => {
    const v = values(deskSheet(unit(1), 7));
    const used = 1_512_000 - 72_000;
    const made = used + 882_000 + 18_000;
    const sold = made + 36_000;
    const cycle = 132_000 / 4000 + 78_000 / 6500 + 204_600 / 6600 + 250_800 / 7600;
    expect(v).toEqual({ used, sold, cycle, net: cycle - 151_200 / 4200, need: ((sold - 180_000) * (cycle - 36)) / 360 });
  });
  it('policies: total assets of 116 and 152 lakh, half of them equity', () => {
    const v = values(deskSheet(unit(2), 7));
    expect(v).toEqual({ loanA: 3_800_000, patA: (2_640_000 - 456_000) * 0.75, ownC: 7_600_000, patC: (2_880_000 - 672_000) * 0.75, netA: 1_600_000 });
  });
  it('finance: quarter by quarter at 14%, 10% and 4%', () => {
    const v = values(deskSheet(unit(3), 7));
    const matched = 11_000_000 * 0.14 + (400_000 + 1_200_000 + 2_800_000) * 0.025;
    const cautious = 13_800_000 * 0.14 - (2_400_000 + 2_800_000 + 1_600_000) * 0.01;
    expect(v.base).toBe(2_000_000);
    expect(v.matched).toBeCloseTo(matched, 6);
    expect(v.cautious).toBeCloseTo(cautious, 6);
    expect(v.bold).toBeCloseTo(10_000_000 * 0.14 + (1_400_000 + 1_000_000 + 2_200_000 + 3_800_000) * 0.025, 6);
    expect(v.extra).toBeCloseTo(cautious - matched, 6);
  });
});

describe('the printed statements hold over many seeds', () => {
  it('policies: assets are fully financed, and return falls as assets rise', () => {
    sweep(unit(2), (s) => {
      const f = (l: RegExp, c: number) => line(s, /three policies/, l, c);
      for (const c of [1, 2, 3]) expect(f(/^Equity/, c) + f(/^Current liab/, c) + f(/^Loans/, c)).toBe(f(/^Total assets/, c));
      const roe = [1, 2, 3].map((c) => f(/^Profit after/, c) / f(/^Equity/, c));
      expect(roe[0]! > roe[1]! && roe[1]! > roe[2]!).toBe(true);
    });
  });
  it('finance: each plan covers the need, and the order of cost is as the comment says', () => {
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      expect(v.bold! < v.matched! && v.matched! < v.cautious!).toBe(true);
      const q = (c: number) => line(s, /^Need of each/, /^Sum/, c);
      expect(q(2) + q(3)).toBe(q(1));
    });
  });
});
