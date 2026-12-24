import { describe, expect, it } from 'vitest';
import { RESULTS, pack } from '@/content/C/C51.pack';
import { templates } from '@/generators/C/C51';
import { packSuite } from './C01.suite';

describe('C51 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(RESULTS).toEqual({
      table: [[1200, 1200, 1200], [1100, 1500, 1500], [1000, 1400, 1800]],
      expected: [1200, 1380, 1360], regret: [270, 90, 110], known: 1470, worth: 90, deviation: [0, 183.3, 280],
    });
  });
});
