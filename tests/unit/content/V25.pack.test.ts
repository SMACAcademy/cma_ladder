import { describe, expect, it } from 'vitest';
import { AFTER_NEW, AFTER_WRONG, BY_RUPEE, BY_TIME, END, HELD, LEAVES, NAV, pack } from '@/content/V/V25.pack';
import { templates } from '@/generators/V/V25';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V25 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the evening of the balanced fund agrees with a hand working', () => {
    expect(868 + 240 + 9 + 35 - 22 - 5).toBe(1125);
    expect([NAV, AFTER_NEW]).toEqual([25, 25]);
    expect(LEAVES).toBeCloseTo(24.75, 9);
    expect(AFTER_WRONG).toBeCloseTo(24.7, 9);
  });

  it('the two returns of the unlucky holder agree with a hand working', () => {
    expect(HELD).toEqual([4000, 14_000]);
    expect(END).toBe(378_000);
    expect(BY_TIME).toBeCloseTo((Math.sqrt(1.08) - 1) * 100, 9);
    expect(BY_TIME).toBeCloseTo(3.92, 2);
    // x² + 3x − 3.78 = 0
    expect(BY_RUPEE).toBeCloseTo(((-3 + Math.sqrt(9 + 4 * 3.78)) / 2 - 1) * 100, 6);
    expect(BY_RUPEE).toBeCloseTo(-4.44, 2);
  });

  it('figures of cards, checks, scenes and hand-written questions hold', () => {
    expect((50 * 40 + 10 * 40 - 6) / 60).toBeCloseTo(39.9, 9);
    expect((50 * 40 - 6) / 60).toBeCloseTo(33.23, 2);
    expect((2394 - 300) / 60).toBeCloseTo(34.9, 9);
    expect((Math.sqrt(1.17) - 1) * 100).toBeCloseTo(8.17, 2);
    expect(300 * 0.08 * 0.2).toBeCloseTo(4.8, 9);
    expect(18 / 0.95 + 1.5).toBeCloseTo(20.45, 2);
    expect(33.6 / 1.2).toBeCloseTo(28, 9);
    expect((620 - 12 + 4) / 20).toBeCloseTo(30.6, 9);
    expect([(620 - 12) / 20, (620 + 4) / 20, (620 - 16) / 20].map((x) => Math.round(x * 100) / 100)).toEqual([30.4, 31.2, 30.2]);
    expect((2000 - 495) / 30).toBeCloseTo(50.17, 2);
    expect(50 + 5 / 40).toBeCloseTo(50.125, 9);
    expect((1.06 ** 3 - 1) * 100).toBeCloseTo(19.1, 2);
    expect([30 * 1.1 * 10_000, 12_500 * 24 * 1.1, 27 * 1.1 * 10_000 + 30_000].map(Math.round)).toEqual([330_000, 330_000, 327_000]);
    expect(12 / 0.94 + 2).toBeCloseTo(14.77, 2);
    expect(94 * 0.13).toBeCloseTo(12.22, 9);
    // Scenes of advice
    expect(95 * 1.12).toBeCloseTo(106.4, 9);
    expect(95 * 1.12 ** 5).toBeLessThan(100 * 1.11 ** 5);
    expect(95 * 1.12 ** 6).toBeGreaterThan(100 * 1.11 ** 6);
    expect((0.09 * 365) / 5).toBeCloseTo(6.57, 9);
    expect(1.03 ** 4).toBeCloseTo(1.1255, 4);
    expect(96 * 0.105).toBeCloseTo(10.08, 9);
    expect(4 / 54).toBeCloseTo(0.074, 3);
  });

  it('no words of a drawing meet or are cut off', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
