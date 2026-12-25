import { describe, expect, it } from 'vitest';
import { GONE, OPPS, RATE, ROOM, SAVED, THROUGH, pack } from '@/content/K/K08.pack';
import { templates } from '@/generators/K/K08';
import { packSuite } from './C01.suite';

/** Share of a normal curve beyond z. */
const tail = (z: number) => {
  let sum = 0;
  const h = 0.0005;
  for (let x = z; x < z + 9; x += h) sum += Math.exp(-0.5 * (x + h / 2) ** 2) * h;
  return sum / Math.sqrt(2 * Math.PI);
};

describe('K08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the courier of the lesson adds up', () => {
    expect([OPPS, RATE, ROOM, GONE, SAVED]).toEqual([2_00_000, 5_400, 46, 800, 57_600]);
    expect(6_00_000 / SAVED).toBeCloseTo(10.4, 1);
    expect(THROUGH).toBeCloseTo(88.5, 1);
  });

  it('the table of levels follows from a drift of 1.5 standard deviations', () => {
    for (const [level, per] of [[2, 308_538], [3, 66_807], [4, 6_210], [5, 233], [6, 3.4]] as const) expect(tail(level - 1.5) * 1e6, String(level)).toBeCloseTo(per, per < 10 ? 1 : 0);
    expect((1 - tail(0.5)) * 1e6).toBeCloseTo(691_462, 0);
    expect(2 * tail(6) * 1e6).toBeCloseTo(0.002, 3);
  });

  it('hand-written figures hold', () => {
    expect([(240 / 60_000) * 1e6, (300 / 1_20_000) * 1e6].map(Math.round)).toEqual([4_000, 2_500]);
    expect([10 / 4, 9 / 1.5]).toEqual([2.5, 6]);
    expect(0.97 ** 8).toBeCloseTo(0.784, 3);
    expect(0.985 ** 8).toBeCloseTo(0.886, 3);
    expect(0.97 ** 4).toBeCloseTo(0.885, 3);
  });
});
