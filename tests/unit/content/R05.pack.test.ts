import { describe, expect, it } from 'vitest';
import { of, pack, row } from '@/content/R/R05.pack';
import { templates } from '@/generators/R/R05';
import { packSuite } from './C01.suite';
import { allClashes } from './R04.kit';

describe('R05 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the quotes of the lesson fit parity, and the nine mixtures agree with a hand working', () => {
    // Share less a discounted exercise price: 0.9933 fits all three pairs to the nearest rupee.
    expect([560, 600, 640].map((k) => Math.round(600 - k * 0.9933))).toEqual([57 - 13, 34 - 30, 18 - 54]);
    const p = (m: Parameters<typeof of>[0]) => { const x = of(m); return [x.net, x.least, x.most, ...x.even]; };
    expect(p('straddle')).toEqual([64, -64, Infinity, 536, 664]);
    expect(p('strangle')).toEqual([31, -31, Infinity, 529, 671]);
    expect(p('strip')).toEqual([94, -94, Infinity, 553, 694]);
    expect(p('strap')).toEqual([98, -98, Infinity, 502, 649]);
    expect(p('bullCalls')).toEqual([39, -39, 41, 599]);
    expect(p('bullPuts')).toEqual([-41, -39, 41, 599]);
    expect(p('bearPuts')).toEqual([41, -41, 39, 599]);
    expect(p('bearCalls')).toEqual([-39, -41, 39, 599]);
    expect(p('butterfly')).toEqual([7, -7, 33, 567, 633]);
    expect(p('collar')).toEqual([-5, -35, 45, 595]);
  });

  it('rows of the tables hold', () => {
    expect(row('straddle')).toEqual([56, -4, -44, -64, -44, -4, 56]);
    expect(row('strap')).toEqual([22, -38, -78, -98, -58, 22, 142]);
    expect(row('butterfly')).toEqual([-7, -7, 13, 33, 13, -7, -7]);
    expect(row('collar')).toEqual([-35, -35, -15, 5, 25, 45, 45]);
  });

  it('figures of hand-written questions hold', () => {
    expect(15 - 6 - 20).toBe(-11);
    expect(35 - 50 + 15 - (14 + 3 - 14)).toBe(-3);
    expect([470 - 450 - 11, 80 - 60 - 11, 30 - 46]).toEqual([9, 9, -16]);
    expect([450 + 11, 550 - 11]).toEqual([461, 539]);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(1);
    for (const svg of drawings) expect(allClashes(svg)).toEqual([]);
  });
});
