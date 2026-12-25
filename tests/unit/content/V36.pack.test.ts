import { describe, expect, it } from 'vitest';
import { EFFECTS, END_RISE, END_TURNS, SAVED, WHOLE, pack } from '@/content/V/V36.pack';
import { templates } from '@/generators/V/V36';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r2 = (x: number) => Math.round(x * 100) / 100;

describe('V36 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the attribution agrees with a hand working', () => {
    expect([WHOLE.norm, WHOLE.own].map(r2)).toEqual([11.7, 13.6]);
    expect([EFFECTS.allocation, EFFECTS.selection, EFFECTS.interaction].map(r2)).toEqual([1.7, 0.9, -0.7]);
    expect(JSON.stringify(pack.lesson)).toContain('+1.70 + 0.90 − 0.70 = +1.90');
  });

  it('the plans agree with a hand working', () => {
    expect(END_TURNS.map(Math.round)).toEqual([200_000, 210_000, 205_031, 223_661]);
    expect(END_RISE.map(Math.round)).toEqual([250_000, 245_000, 247_500, 238_500]);
    // Variable ratio, step by step.
    const two = 225_000 * 0.7 + 67_500 * 0.8;
    const three = two / 2 + (two / 2) * 0.8;
    expect([two, three, three * 0.7].map(Math.round)).toEqual([211_500, 190_350, 133_245]);
    expect(Math.round(three * 0.3 + (three * 0.7 * 100) / 80)).toBe(223_661);
    expect([SAVED.units, r2(SAVED.cost), SAVED.plain]).toEqual([550, 36.36, 38.75]);
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect(r2((0.4 - 0.2) * (18 - 11.7))).toBe(1.26);
    expect(r2((0.2 - 0.3) * (7 - 11.7))).toBe(0.47);
    expect(r2((0.3 - 0.1) * (10 - 14))).toBe(-0.8);
    expect(r2(0.3 * (10 - 14))).toBe(-1.2);
    expect(400_000 * 0.02 * 3).toBe(24_000);
    expect((3 / 48) * 100).toBe(6.25);
    expect(r2(0.45 * 14 + 0.2 * 14 + 0.35 * 5)).toBe(10.85);
  });

  it('no words of a drawing meet or are cut off', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
