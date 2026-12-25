import { describe, expect, it } from 'vitest';
import { CARD_REAL, RESULTS, inLakh, pack } from '@/content/R/R20.pack';
import { templates } from '@/generators/R/R20';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R20 topic pack', () => {
  packSuite(pack, templates, 18);

  it('the worked examples agree with a hand working', () => {
    const [closing, current, monetary, temporal] = (['closing', 'nonCurrent', 'monetary', 'temporal'] as const).map(inLakh);
    expect(closing).toEqual({ cash: 126, debtors: 252, stock: 378, plant: 504, assets: 1260, payables: 315, loan: 441, equity: 480, difference: 24 });
    expect(current).toMatchObject({ plant: 480, assets: 1236, loan: 420, difference: 21 });
    expect(monetary).toMatchObject({ stock: 360, plant: 480, assets: 1218, loan: 441, difference: -18 });
    expect(temporal).toEqual(monetary);
    expect(RESULTS).toEqual({ before: 6000000, keep: 9600000, cut: 9156000, fansBefore: 2000000, fansAfter: 1100000 });
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect(CARD_REAL).toBeCloseTo(3.94, 2);
    expect(400 * 6 + 50 * 3).toBe(2550);
    expect((300 - 150 - 350) * 5).toBe(-1000);
    expect((300 + 200 + 500 - 500) * 5).toBe(2500);
    expect((300 + 200 - 150) * 5).toBe(1750);
    expect((95.4 / 90) * 1.03).toBeCloseTo(1.0918, 4);
    expect(4000000 / 5 - 500000).toBe(300000);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((x) => (x.type === 'diagram' ? [x.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
