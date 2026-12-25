import { describe, expect, it } from 'vitest';
import { A9, F9, INSTALMENT, LOAN, LONG, OUT, OWNING, RENTS, SALE, SHIELD, pack } from '@/content/V/V13.pack';
import { templates } from '@/generators/V/V13';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V13 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the boat agrees with a hand working', () => {
    expect([A9, F9[4]]).toEqual([3.8897, 0.6499]);
    expect(RENTS).toBe(Math.round(1_80_000 * 3.8897));
    expect([SHIELD, SALE, OWNING, OWNING - RENTS]).toEqual([3_11_176, 64_990, 7_23_834, 23_688]);
    expect(INSTALMENT).toBe(Math.round(11_00_000 / 3.3522));
    expect(LOAN[0]).toMatchObject({ interest: 1_65_000, principal: 1_63_143 });
    expect(LOAN.at(-1)!.closing).toBe(0);
    expect(OUT[0]).toBe(3_28_143 - 0.4 * 3_65_000);
    expect(Math.abs(LONG - OWNING)).toBeLessThan(40);
  });

  it('checks, cards and hand-written figures hold', () => {
    expect((1_00_000 - 40_000) * 0.6499).toBeCloseTo(38_994, 6);
    const f = [0.8929, 0.7972, 0.7118];
    const buy = [70_000, 1_00_000, 1_34_000].map((x, i) => x * f[i]!);
    expect(buy.map(Math.round)).toEqual([62_503, 79_720, 95_381]);
    expect(1_00_000 * (f[0]! + f[1]! + f[2]!) - buy.reduce((a, b) => a + b)).toBeCloseTo(2_586, 0);
    const at4 = [70, 100, 134].reduce((s, x, i) => s + (x - 100) / 1.04 ** (i + 1), 0);
    expect(at4).toBeGreaterThan(0);
    expect(30_000 * f[0]!).toBeCloseTo(26_787, 6);
    const fall = 52_000 / 0.6;
    expect(fall).toBeCloseTo(86_667, 0);
    expect(3_00_000 - fall / 0.7).toBeCloseTo(1_76_190, 0);
    expect(3_00_000 - fall).toBeCloseTo(2_13_333, 0);
    expect(3_00_000 - fall * 0.7).toBeCloseTo(2_39_333, 0);
    const a = 0.9346 + 0.8734 + 0.8163;
    const [end, start] = [1_40_000 * a, 1_82_000 * (1 + 0.9346 + 0.8734) - 54_600 * a];
    expect(end).toBeCloseTo(3_67_402, 0);
    expect(Math.round(start) - Math.round(end)).toBe(367);
    expect(Math.round(end - 1_82_000 * 0.7 * 2.808)).toBe(9_663);
    expect(5 - 0.3 * (5 - 4)).toBe(4.7);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
