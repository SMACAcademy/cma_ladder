import { describe, expect, it } from 'vitest';
import { CAKES, RESULTS, pack } from '@/content/C/C50.pack';
import { templates } from '@/generators/C/C50';
import { packSuite } from './C01.suite';

describe('C50 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(RESULTS).toEqual({
      worst: [-20, 10, 30], best: [120, 75, 40], average: [46.67, 50, 35], hurwicz: [64, 49, 36],
      regrets: [[50, 25, 0], [20, 0, 45], [0, 30, 80]], greatest: [50, 45, 80],
    });
    // 40 bought: 40 x 20 = 800 on both days. 60 bought: 2,000 + 200 - 1,800 = 400, or 60 x 20 = 1,200.
    expect(CAKES).toEqual([[800, 800], [400, 1200]]);
    expect(JSON.stringify(pack.lesson)).toContain('averages 46.67, 50, 35');
  });
});
