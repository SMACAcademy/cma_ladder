import { describe, expect, it } from 'vitest';
import { bestLayouts, centreOfGravity, cheapestRanges, loadDistance, permutations, sameCost, siteCost, weightedScore } from '@/engine/operations/location';

describe('location and layout', () => {
  it('weights in per cent', () => {
    expect(weightedScore([50, 30, 20], [80, 60, 90])).toBe(76);
  });

  it('centre of gravity: moments balance about it', () => {
    const places = [{ x: 10, y: 40, load: 200 }, { x: 50, y: 10, load: 300 }, { x: 80, y: 90, load: 500 }];
    const c = centreOfGravity(places);
    expect([c.x, c.y, c.load]).toEqual([57, 56, 1000]);
    expect(places.reduce((t, p) => t + p.load * (p.x - c.x), 0)).toBeCloseTo(0, 9);
  });

  it('ranges of the cheapest site agree with a walk through the volumes', () => {
    const sites = [{ fixed: 200, variable: 50 }, { fixed: 500, variable: 20 }, { fixed: 400, variable: 48 }, { fixed: 900, variable: 10 }];
    expect(cheapestRanges(sites)).toEqual([{ site: 0, from: 0 }, { site: 1, from: 10 }, { site: 3, from: 40 }]);
    expect(sameCost(sites[0]!, sites[1]!)).toBe(10);
    for (let v = 1; v < 80; v++) {
      const cheap = Math.min(...sites.map((s) => siteCost(s, v)));
      const said = cheapestRanges(sites).filter((r) => r.from <= v).at(-1)!;
      expect(siteCost(sites[said.site]!, v)).toBe(cheap);
    }
  });

  it('layouts: every arrangement is tried', () => {
    expect(new Set(permutations(4).map(String)).size).toBe(24);
    const flows = [{ a: 0, b: 1, trips: 10 }, { a: 0, b: 2, trips: 50 }, { a: 1, b: 3, trips: 40 }];
    const row = (p: number, q: number) => Math.abs(p - q) * 10;
    expect(loadDistance(flows, [0, 1, 2, 3], row)).toBe(100 + 1000 + 800);
    // C, A, B, D or the other way round: every pair with trips are neighbours.
    const best = bestLayouts(4, flows, row);
    expect(best.cost).toBe(1000);
    expect(best.slots.map(String).sort()).toEqual(['1,2,0,3', '2,1,3,0']);
  });
});
