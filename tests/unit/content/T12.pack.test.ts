import { describe, expect, it } from 'vitest';
import { CASES, CRAFTS, CRAFT_BEST, CRAFT_CORNERS, FEED, FEED_BEST, FEED_CORNERS, pack } from '@/content/T/T12.pack';
import { templates } from '@/generators/T/T12';
import { bestPlan, redundant } from '@/engine/operations/linear';
import { packSuite } from './C01.suite';

describe('T12 topic pack', () => {
  packSuite(pack, templates, 15);

  it('Rohini Crafts: corners, best plan and the range of a contribution', () => {
    expect(CRAFT_CORNERS).toEqual([[0, 55], [30, 40], [40, 20], [40, 0], [0, 0]]);
    expect(CRAFT_BEST).toEqual({ status: 'one', value: 1500 + 1600, at: [[30, 40]] });
    const best = (c: number) => {
      let top = [0, 0, -1];
      for (let x = 0; x <= 40; x++) for (let y = 0; 2 * x + y <= 100 && x + 2 * y <= 110; y++) if (c * x + 40 * y > top[2]!) top = [x, y, c * x + 40 * y];
      return top;
    };
    expect(best(50)).toEqual([30, 40, 3100]);
    expect(best(90)).toEqual([40, 20, 4400]);
    expect(best(79).slice(0, 2)).toEqual([30, 40]);
    expect(best(81).slice(0, 2)).toEqual([40, 20]);
    expect(best(21).slice(0, 2)).toEqual([30, 40]);
    expect(best(19).slice(0, 2)).toEqual([0, 55]);
    expect(CRAFTS.limits).toHaveLength(3);
  });

  it('Kamal Dairy: the cheapest feed at both prices', () => {
    expect(FEED_CORNERS).toEqual([[0, 80], [30, 20], [90, 0]]);
    expect(FEED_BEST.value).toBe(360 + 320);
    const least = (c: number, d: number) => {
      let low = Infinity;
      for (let x = 0; x <= 100; x++) for (let y = 0; y <= 100; y++) if (2 * x + y >= 80 && x + 3 * y >= 90) low = Math.min(low, c * x + d * y);
      return low;
    };
    expect(least(FEED.cost[0], FEED.cost[1])).toBe(680);
    expect(least(5, 16)).toBe(450);
  });

  it('the figures of the hand-written questions hold', () => {
    let low = Infinity;
    for (let x = 0; x <= 60; x++) for (let y = 0; y <= 60; y++) if (3 * x + 2 * y >= 60 && x + 2 * y >= 40) low = Math.min(low, 9000 * x + 8000 * y);
    expect(low).toBe(210_000);
    let best = [0, 0, 0];
    for (let x = 0; x <= 30; x++) for (let y = 0; 3 * x + y <= 90 && x + y <= 50; y++) if (40 * x + 10 * y > best[2]!) best = [x, y, 40 * x + 10 * y];
    expect(best).toEqual([30, 0, 1200]);
  });

  it('the four pictures show the cases they are named for', () => {
    expect(redundant(CASES.idle.limits, 1)).toBe(true);
    expect(redundant(CASES.idle.limits, 0)).toBe(false);
    const plan = (k: keyof typeof CASES) => bestPlan(CASES[k].limits, CASES[k].worth, 'max');
    expect(plan('many')).toMatchObject({ status: 'many', value: 30 });
    expect(plan('many').at.map(String).sort()).toEqual(['2,4', '6,0']);
    expect(plan('none').status).toBe('none');
    expect(plan('endless').status).toBe('endless');
    expect(pack.lesson.filter((b) => b.type === 'diagram')).toHaveLength(2);
  });
});
