import { describe, expect, it } from 'vitest';
import { LAUNDRY, mapPicture } from '@/content/S/S04.drawing';
import { pack } from '@/content/S/S04.pack';
import { templates } from '@/generators/S/S04';
import { packSuite } from './C01.suite';

describe('S04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the strategy map has a row for each perspective, and an arrow up from every box below the top', () => {
    const svg = mapPicture(LAUNDRY);
    expect([...svg.matchAll(/font-weight="700">([^<]+)</g)].map((m) => m[1])).toEqual(['Financial', 'Customer', 'Internal', 'process', 'Learning', 'and growth']);
    expect(svg.match(/marker-end/g)).toHaveLength(6);
    expect(svg.match(/<rect/g)).toHaveLength(7);
    // The names stand in a column of their own, so that no arrow and no box runs through them.
    const left = Math.min(...[...svg.matchAll(/<(?:rect x="|path d="M)([\d.]+)/g)].map((m) => Number(m[1])).filter((x) => x > 0));
    expect(left).toBeGreaterThanOrEqual(80);
  });
});
