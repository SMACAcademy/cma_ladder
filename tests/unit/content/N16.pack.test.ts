import { describe, expect, it } from 'vitest';
import { AMOUNTS, CENTRED, CHAIN, CODES, DIFFERENCES, FANS, HALVES, LINE, MEANS, NEXT, OUTPUT, RISE, pack } from '@/content/N/N16.pack';
import { templates } from '@/generators/N/N16';
import { packSuite } from './C01.suite';

const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('N16 topic pack', () => {
  packSuite(pack, templates, 20);

  it('fans: averages, seasonal amounts and the forecast, by hand', () => {
    expect(CENTRED).toEqual([2, 3, 4, 5, 6, 7, 8, 9].map((i) => (FANS[i - 2]! + 2 * FANS[i - 1]! + 2 * FANS[i]! + 2 * FANS[i + 1]! + FANS[i + 2]!) / 8));
    expect(CENTRED).toEqual([203, 206, 209, 213, 219, 222, 225, 231]);
    expect(DIFFERENCES).toEqual([-47, 30, 25, -7, -55, 38, 33, -25]);
    expect(MEANS).toEqual([29, -16, -51, 34]);
    expect(AMOUNTS).toEqual([30, -15, -50, 35]);
    expect(RISE).toBe(4);
    expect(NEXT).toEqual([273, 232, 201, 290]);
    expect([188 + 50, 284 - 35]).toEqual([238, 249]);
  });

  it('taps and the chain of links', () => {
    expect([total(OUTPUT), total(CODES.map((x, i) => x * OUTPUT[i]!)), total(CODES.map((x) => x * x))]).toEqual([300, 140, 70]);
    expect([LINE.a, LINE.b]).toEqual([50, 2]);
    expect([HALVES.first * 3, HALVES.second * 3, HALVES.apart]).toEqual([131, 169, 3]);
    expect(CHAIN.chain.map(Math.round)).toEqual([100, 80, 60, 120]);
    expect(CHAIN.corrected.map(Math.round)).toEqual([100, 78, 56, 114]);
    expect(CHAIN.indices.map((x) => Math.round(x * 10) / 10)).toEqual([114.9, 89.7, 64.4, 131]);
  });
});
