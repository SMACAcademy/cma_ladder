import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S10.pack';
import { templates } from '@/generators/S/S10';
import { packSuite } from './C01.suite';

describe('S10 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the scores of the worked example are right, and the weights change the winner', () => {
    const example = pack.lesson.find((b) => b.type === 'example');
    const rows = example?.type === 'example' ? example.table!.rows : [];
    const marks = rows.slice(0, 3);
    const weights = marks.map((r) => parseInt(r[1]!, 10) / 100);
    const plain = [2, 3, 4].map((c) => marks.reduce((a, r) => a + Number(r[c]), 0));
    const score = [2, 3, 4].map((c) => marks.reduce((a, r, i) => a + Number(r[c]) * weights[i]!, 0));
    expect(weights.reduce((a, x) => a + x, 0)).toBeCloseTo(1);
    expect(rows[3]!.slice(2)).toEqual(plain.map(String));
    expect(rows[4]!.slice(2)).toEqual(score.map((x) => toDecimals(x, 1)));
    expect(plain.indexOf(Math.max(...plain))).toBe(1);
    expect(score.indexOf(Math.max(...score))).toBe(0);
  });
});
