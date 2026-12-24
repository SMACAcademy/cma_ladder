import { describe, expect, it } from 'vitest';
import { CHANGES, FREE, ORDER, RATE, RUNS, SETUPS, USES, pack } from '@/content/K/K21.pack';
import { templates } from '@/generators/K/K21';
import { packSuite } from './C01.suite';

describe('K21 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(RATE.rate).toBe(960_000 / 480 + 400);
    expect([RUNS, FREE]).toEqual([120, 60]);
    expect(USES).toBe(96_000 - 120 * 2400);
    expect(CHANGES).toBe(96_000 - 120 * 400 - 60 * 1500);
    const text = JSON.stringify(pack.lesson);
    for (const x of ['(1,92,000)', '(42,000)', '(2,88,000)', '(48,000)', '(90,000)']) expect(text).toContain(x);
  });

  it('the three parts of the cost add up, and the two checks are right', () => {
    const { committed, practical, done, needed, stuff } = SETUPS;
    const parts = [needed, done - needed, practical - done].map((x) => (x * committed) / practical);
    expect(parts).toEqual([600_000, 240_000, 120_000]);
    // Runs of 10: 60 set-ups, all of them free.
    const longer = ORDER.units * (ORDER.price - ORDER.direct) - (ORDER.units / 10) * stuff;
    expect([longer, longer - CHANGES]).toEqual([72_000, 114_000]);
    expect((done - needed) * stuff).toBe(48_000);
  });

  it('the hand-written questions are right', () => {
    // Alpha and Beta.
    expect([1_200_000 / 4000, 2400 * (400 - 300), 1000 * 300]).toEqual([300, 240_000, 300_000]);
    // The slip in the report.
    expect((900 - 540) * 800 + 100 * 800).toBe(368_000);
    expect(Math.round((360 * 800_000) / 900)).toBe(320_000);
    // The small shift on many units.
    expect((9000 * 20 + 1000 * 50 - 9000 * 32) / 1000).toBe(-58);
    // Every plan for the two orders.
    const plan = (p: number, q: number) => p * 40_000 + q * 33_000 - Math.max(0, 8 * p + 7 * q - 10) * 6000;
    expect([plan(0, 0), plan(1, 0), plan(0, 1), plan(1, 1)]).toEqual([0, 40_000, 33_000, 43_000]);
  });
});
