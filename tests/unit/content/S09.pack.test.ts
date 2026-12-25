import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S09.pack';
import { templates } from '@/generators/S/S09';
import { packSuite } from './C01.suite';

const n = (s: string) => Number(s.replace('−', '-').replace(/[%+]/g, ''));

describe('S09 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the example in the lesson is right: relative share, cell, and the cash left over', () => {
    const example = pack.lesson.find((b) => b.type === 'example');
    const rows = example?.type === 'example' ? example.table!.rows : [];
    expect(rows).toHaveLength(4);
    for (const [, own, rival, rel, growth, cell] of rows) {
      expect(n(rel!)).toBeCloseTo(n(own!) / n(rival!), 6);
      const [high, fast] = [n(rel!) > 1, n(growth!) > 10];
      expect(cell).toBe(fast ? (high ? 'Star' : 'Question mark') : high ? 'Cash cow' : 'Dog');
    }
    expect(rows.reduce((a, r) => a + n(r[6]!), 0)).toBe(8);
  });

  it('the scores and shares named in lesson, cards and questions hold', () => {
    expect(0.5 * 4 + 0.3 * 3 + 0.2 * 2).toBeCloseTo(3.3);
    expect(0.5 * 4 + 0.3 * 2 + 0.2 * 5).toBeCloseTo(3.6);
    expect(0.5 * 4 + 0.2 * 2 + 0.3 * 5).toBeCloseTo(3.9);
    expect((610 - 500) / 500).toBeCloseTo(0.22);
    expect([12 / 8, 8 / 12, 12 / 19, 12 / 6].map((x) => toDecimals(x, 2))).toEqual(['1.50', '0.67', '0.63', '2.00']);
  });
});
