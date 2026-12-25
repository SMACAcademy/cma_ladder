import { describe, expect, it } from 'vitest';
import { goodsAndFutures } from '@/content/R/R03.drawing';
import { BEST, LOTS, PRICES, ROLLED, pack } from '@/content/R/R03.pack';
import { templates } from '@/generators/R/R03';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

describe('R03 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the figures of the lesson', () => {
    expect(PRICES).toEqual({ down: 806, up: 804 });
    expect(BEST.ratio).toBeCloseTo(0.75, 9);
    expect(BEST.lots).toBeCloseTo(45, 9);
    expect(LOTS.full).toBeCloseTo(-600, 6);
    expect(LOTS.half).toBeCloseTo(-300, 6);
    expect(LOTS.up).toBeCloseTo(150, 6);
    expect(1000 * 50 * 600).toBe(0.06 * 50e7);
    expect(ROLLED).toBe(814);
    expect(Math.sqrt(1 - 0.81)).toBeCloseTo(0.436, 3);
  });

  it('figures of the cards and hand-written questions', () => {
    expect(7400 - (7430 - 7000)).toBe(6970);
    expect((0.8 * 30e7) / 6e5).toBeCloseTo(400, 9);
    expect((1.2 * 50e7 - 300 * 1e6) / 50e7).toBeCloseTo(0.6, 9);
    expect([378, 384, 390, 395].map((f) => 380 + 420 - f)).toEqual([422, 416, 410, 405]);
    expect(Math.sqrt(2 - 1.6)).toBeCloseTo(0.63, 2);
    expect(0.9 - (900 * 5e5) / 40e7).toBeCloseTo(-0.225, 9);
    expect((0.9 * 40e7) / 5e5).toBeCloseTo(720, 9);
    expect(685 + (700 - 730) + (736 - 690)).toBe(701);
    expect([685 + 700 - 690, 685 + 46, 685 + 30 - 46]).toEqual([695, 731, 669]);
  });

  it('no line of the drawing touches a word, no words overlap, and none is cut off', () => {
    expect(crossings(goodsAndFutures)).toEqual([]);
  });
});
