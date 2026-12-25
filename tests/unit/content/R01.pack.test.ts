import { describe, expect, it } from 'vitest';
import { BORDER, curveOfADay, xOf, yOf } from '@/content/R/R01.drawing';
import { LIST, LOAN, VAR, WORST, pack } from '@/content/R/R01.pack';
import { templates } from '@/generators/R/R01';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

describe('R01 topic pack', () => {
  packSuite(pack, templates, 20);
  const words = JSON.stringify(pack.lesson);

  it('value at risk of the lesson: one day, stricter level, nine days, two positions', () => {
    expect(VAR.shares).toBeCloseTo(4.95, 9);
    expect(VAR.strict).toBeCloseTo(6.99, 9);
    expect(VAR.nineDays).toBeCloseTo(14.85, 9);
    expect(VAR.gold).toBeCloseTo(1.65, 9);
    expect(4.95 ** 2 + 1.65 ** 2 + 0.4 * 4.95 * 1.65).toBeCloseTo(30.49, 2);
    expect(VAR.both).toBeCloseTo(5.52, 2);
    for (const x of ['₹ 4.95 lakh', '₹ 6.99 lakh', '₹ 14.85 lakh', '₹ 5.52 lakh', '₹ 6.60 lakh']) expect(words).toContain(x);
    expect(BORDER.amount).toContain('4.95');
  });

  it('the list of past days and the loan', () => {
    expect(LIST).toEqual({ border: 4.8, beyond: expect.closeTo(6.72, 9) });
    const block = pack.lesson.filter((b) => b.type === 'example')[1]!;
    expect((block.type === 'example' ? block.table!.rows : []).map((r) => Number(r[1]!.replace(/\*/g, '')))).toEqual([...WORST]);
    expect(LOAN).toBe(40_000);
  });

  it('figures of the cards and hand-written questions', () => {
    expect(1.65 * 20 - 12).toBeCloseTo(21, 9);
    expect((3.3 / 1.65) * 2.33).toBeCloseTo(4.66, 9);
    expect((3.3 * 99) / 95).toBeCloseTo(3.44, 2);
    expect(3.3 * 2.33).toBeCloseTo(7.69, 2);
    expect((3.3 * 1.65) / 2.33).toBeCloseTo(2.34, 2);
    expect([-0.6, 0, 0.4, -0.2].map((r) => Math.sqrt(136 + 120 * r).toFixed(1))).toEqual(['8.0', '11.7', '13.6', '10.6']);
  });

  it('the shaded end of the drawing holds 5% of the area, and no word is touched', () => {
    let [tail, all] = [0, 0];
    for (let z = -6; z < 6; z += 0.001) {
      const h = yOf(6) - yOf(z);
      all += h;
      if (z < -BORDER.z) tail += h;
    }
    expect(tail / all).toBeCloseTo(0.05, 2);
    expect(xOf(-BORDER.z)).toBeGreaterThan(100);
    expect(crossings(curveOfADay)).toEqual([]);
  });
});
