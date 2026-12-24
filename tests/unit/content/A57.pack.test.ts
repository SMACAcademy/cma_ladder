import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A57.pack';
import { templates } from '@/generators/A/A57';
import { packSuite } from './C01.suite';

describe('A57 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the worked example holds by hand', () => {
    expect([P.owed, P.cash, P.hirePrice, P.interest]).toEqual([300_000, 360_000, 420_000, 60_000]);
    expect(P.lines.map((l) => l.interest)).toEqual([30_000, 20_000, 10_000]);
    expect(P.lines.map((l) => l.close)).toEqual([200_000, 100_000, 0]);
    expect(P.wear).toBe(36_000);
    // Asset less debt is the same under both methods.
    expect(360_000 - 36_000 - 200_000).toBe(60_000 + 100_000 - 36_000);
    expect(P.shares).toEqual([6000, 3000, 1000]);
    expect(50_000 * 3.1699).toBeCloseTo(158_495);
  });

  it('the questions of the pack hold by hand', () => {
    expect((20_000 * 60) / 200).toBe(6000);
    const last = 144_000 / 1.2;
    const first = (144_000 + last) / 1.2;
    expect(288_000 - first).toBeCloseTo(68_000);
    expect(first * 0.2).toBeCloseTo(44_000);
    expect((400_000 * 0.12 * 3) / 12).toBeCloseTo(12_000);
    // Rounded instalments: the last interest balances the account.
    const two = 260_000 * 1.1 - 104_600;
    const three = two * 1.1 - 104_600;
    expect([two, three, 104_600 - three, three * 0.1].map(Math.round)).toEqual([181_400, 94_940, 9660, 9494]);
    expect(Math.round((60_000 + 3 * 104_600 - 320_000) / 3)).toBe(17_933);
  });
});
