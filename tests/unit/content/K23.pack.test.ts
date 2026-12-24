import { describe, expect, it } from 'vitest';
import { BUFFER, GAIN, SAVED, SPENT, pack } from '@/content/K/K23.pack';
import { templates } from '@/generators/K/K23';
import { packSuite } from './C01.suite';

describe('K23 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the worked example agrees with a hand working', () => {
    expect(SAVED).toEqual([300_000, 120_000, 210_000]);
    expect(SPENT).toEqual([140_000, 90_000, 120_000]);
    expect([GAIN, GAIN / 20_000]).toEqual([280_000, 14]);
  });

  it('the buffer in the drawing and in the check is right', () => {
    expect(BUFFER).toEqual([120, 70, 80, 90]);
    expect([2, 1, 0].map((d, b) => d * 20 + b * 30)).toEqual([40, 50, 60]);
    const svg = JSON.stringify(pack.lesson);
    for (const v of BUFFER) expect(svg).toContain(`>${v}</text>`);
  });

  it('the hand-written questions are right', () => {
    expect((200 - (18 + 12 - 5)) / 200).toBe(0.875);
    expect(20_000 * 0.5 + 400 * 60 + 4 * 9000 - 20_000 * 3).toBe(10_000);
    // Fans: every split of the 300 missing ones over the two earlier months and overtime.
    let best = Infinity;
    for (let first = 0; first <= 300; first += 10) for (let second = 0; second <= 100; second += 10) if (first + second <= 300) best = Math.min(best, first * 24 + second * 12 + (300 - first - second) * 20);
    expect(best).toBe(5200);
  });

  it('figures on the cards and in the scenes are right', () => {
    expect([450 / 9, 180_000 / 0.2, 36_000 / 24_000, 6 / 60]).toEqual([50, 900_000, 1.5, 0.1]);
    expect([4_000_000 * 0.14, 4_000_000 * 0.1]).toEqual([560_000, 400_000].map((x) => expect.closeTo(x, 3)));
    expect((9 * 1 + 11) / 10).toBe(2);
  });
});
