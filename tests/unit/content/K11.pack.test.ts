import { describe, expect, it } from 'vitest';
import { ALL_YEAR, CLOSE, FOR_GOOD, FRAMES, FRAMES_10, LET, LINE_EARNS, MONTH_MAY_FALL, SEASON, SEASON_TOTAL, pack } from '@/content/K/K11.pack';
import { templates } from '@/generators/K/K11';
import { packSuite } from './C01.suite';

describe('K11 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the crafts agree with the profit of the whole firm, worked for each proposal', () => {
    const general = 600_000;
    const today = 480_000 + 96_000 + 320_000 - 70_000 - general;
    const firm = (extra: number) => 456_000 + 352_000 + extra - general;
    expect(LINE_EARNS).toBe(26_000);
    expect([CLOSE, LET, FRAMES]).toEqual([firm(0) - today, firm(30_000) - today, firm(150_000 - 90_000) - today]);
    expect([CLOSE, LET, FRAMES, FRAMES_10]).toEqual([-18_000, 12_000, 42_000, 18_000]);
  });

  it('the kulfi works agree with a hand working', () => {
    expect(ALL_YEAR).toBe(280_000 + 30_000 - 270_000);
    expect(SEASON).toBe(280_000 - 210_000 - 20_000);
    expect([SEASON_TOTAL, FOR_GOOD, MONTH_MAY_FALL]).toEqual([220_000, 136_000, 4000]);
    // With ₹ 36,000 in a good month both ways are equal.
    expect(3 * (7 * 36_000 - 230_000) + 70_000).toBe(FOR_GOOD);
  });

  it('prints the figures it works out', () => {
    const text = JSON.stringify(pack.lesson);
    for (const x of ['**₹ 26,000**', '**−18,000**', '**12,000**', '**42,000**', '₹ 1,20,000', '**₹ 2,20,000**', '**₹ 1,36,000**', '₹ 84,000', '₹ 4,000']) expect(text).toContain(x);
  });
});
