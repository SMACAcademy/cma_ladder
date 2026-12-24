import { describe, expect, it } from 'vitest';
import { BEST, BEST_COST, COSTS, FIGURES, FIRST, LAST_TEST, PLANS, TEST, TILES, pack } from '@/content/T/T14.pack';
import { templates } from '@/generators/T/T14';
import { cheapest } from '../engine/operations/transport.brute';
import { packSuite } from './C01.suite';

describe('T14 topic pack', () => {
  packSuite(pack, templates, 15);

  it('Suvarna Tiles: the three first plans of the lesson, by hand', () => {
    expect(FIRST.corner).toEqual([[40, 10, null], [null, 30, null], [null, 30, 30]]);
    expect(FIRST.cheap).toEqual([[40, null, 10], [null, 10, 20], [null, 60, null]]);
    expect(FIRST.vogel).toEqual([[null, 20, 30], [null, 30, null], [40, 20, null]]);
    expect(COSTS).toEqual({ corner: 360 + 100 + 120 + 60 + 300, cheap: 360 + 60 + 40 + 100 + 120, vogel: 200 + 180 + 120 + 120 + 40 });
  });

  it('the test, the loop and the lowest cost', () => {
    expect(FIGURES).toEqual({ u: [0, -6, -8], v: [11, 10, 6] });
    expect(TEST).toEqual([[-2, null, null], [7, null, 5], [null, null, 12]]);
    expect(PLANS).toHaveLength(2);
    expect(BEST).toEqual([[20, null, 30], [null, 30, null], [20, 40, null]]);
    expect(LAST_TEST.flat().every((x) => x === null || x > 0)).toBe(true);
    expect(BEST_COST).toBe(620);
    expect(cheapest(TILES.cost, TILES.supply, TILES.demand, 10)).toBe(620);
  });
});
