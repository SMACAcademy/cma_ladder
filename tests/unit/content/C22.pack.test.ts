import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { LAMP, Q1, Q2, RATE, pack } from '@/content/C/C22.pack';
import { templates } from '@/generators/C/C22';
import { packSuite } from './C01.suite';

describe('C22 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // Variable 140 + 70 + 40 = 250; contribution 500 - 250 - 30 = 220; fixed 1,60,000 + 1,00,000 = 2,60,000; rate 80.
    expect(RATE).toBe(80);
    // Quarter 1: 1,700 x 220 = 3,74,000. Absorption: 1,700 x (500 - 330) = 2,89,000 - 51,000 - 1,00,000.
    expect(Q1).toMatchObject({ contribution: 374_000, marginal: 114_000, absorption: 138_000, closingUnits: 300, overAbsorbed: 0 });
    // Quarter 2: 2,050 x 220 = 4,51,000. Absorption: 3,48,500 - 16,000 - 61,500 - 1,00,000.
    expect(Q2).toMatchObject({ contribution: 451_000, marginal: 191_000, absorption: 171_000, closingUnits: 50, overAbsorbed: -16_000 });
    expect(Q1.absorption - Q1.marginal).toBe(300 * 80);
    expect(Q2.marginal - Q2.absorption).toBe(250 * 80);
  });

  it('both statements add up line by line', () => {
    const num = (s: string | undefined) => (s === 'Nil' ? 0 : Number((s ?? '').replace(/,/g, '')));
    const tables = pack.lesson.flatMap((b) => (b.type === 'example' && b.table ? [b.table.rows] : []));
    for (const col of [1, 2]) {
      const v = tables.map((rows) => rows.map((r) => num(r[col])));
      const [m = [], a = []] = v as [number[], number[]];
      const at = (x: number[], i: number) => x[i] as number;
      expect(at(m, 1) + at(m, 2) - at(m, 3)).toBe(at(m, 4));
      expect(at(m, 0) - at(m, 4) - at(m, 5)).toBe(at(m, 6));
      expect(at(m, 6) - at(m, 7) - at(m, 8)).toBe(at(m, 9));
      expect(at(a, 1) + at(a, 2) - at(a, 3)).toBe(at(a, 4));
      expect(at(a, 0) - at(a, 4) - at(a, 5)).toBe(at(a, 6));
      expect(at(a, 6) - at(a, 7) - at(a, 8)).toBe(at(a, 9));
    }
    expect(toDecimals(LAMP.fixedProduction / 1800, 2)).toBe('88.89');
    expect(toDecimals(LAMP.fixedProduction / 2050, 2)).toBe('78.05');
  });
});
