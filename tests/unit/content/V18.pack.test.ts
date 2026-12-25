import { describe, expect, it } from 'vitest';
import { CLOSES, EXPONENTIAL, INDEX, MOVES, SIMPLE, pack } from '@/content/V/V18.pack';
import { templates } from '@/generators/V/V18';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V18 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the eight days agree with a hand working', () => {
    expect(SIMPLE.map((x) => Math.round(x * 100) / 100)).toEqual([102, 104, 106, 108, 110, 109.67]);
    expect(EXPONENTIAL).toEqual([102, 104, 107, 107.5, 109.75, 109.375]);
    expect(MOVES).toEqual({ rises: 16, falls: 7 });
    expect(INDEX).toBeCloseTo(1600 / 23, 9);
    // The first close below both averages is that of day 8.
    CLOSES.slice(2, 7).forEach((c, i) => expect(c < SIMPLE[i]! && c < EXPONENTIAL[i]!, `day ${i + 3}`).toBe(false));
    expect(CLOSES[7]).toBeLessThan(Math.min(SIMPLE[5]!, EXPONENTIAL[5]!));
    expect((112 + 109 + 109) / 3).toBe(110);
  });

  it('cards and hand-written figures hold', () => {
    expect(9 - 30 * 0.4).toBeCloseTo(-3, 9);
    expect(1.1 / 1.25).toBeCloseTo(0.88, 9);
    expect(0.88 / 0.8).toBeCloseTo(1.1, 9);
    expect(250 + 0.2 * (265 - 250)).toBeCloseTo(253, 9);
    expect(250 + 0.2 * 3).toBeCloseTo(250.6, 9);
    expect(200 * 0.05).toBe(10);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
