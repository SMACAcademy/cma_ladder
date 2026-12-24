import { describe, expect, it } from 'vitest';
import { CRAFTS, CRAFT_PRICES, CRAFT_Z, FEED, FEED_COST, FEED_TABLES, TABLES, pack } from '@/content/T/T13.pack';
import { bigIndex } from '@/engine/operations/bigm';
import { rangeOf } from '@/engine/operations/simplex';
import { templates } from '@/generators/T/T13';
import { packSuite } from './C01.suite';

const s = (xs: { toString(): string }[]) => xs.map(String).join(' ');

describe('T13 topic pack', () => {
  packSuite(pack, templates, 15);

  it('Rohini Crafts: the three tables of the lesson, by hand', () => {
    expect(TABLES).toHaveLength(3);
    const [, two, three] = TABLES as [never, (typeof TABLES)[0], (typeof TABLES)[0]];
    expect(two.rows.map(s)).toEqual(['1 1/2 1/2 1/2 0', '0 3/2 3/2 -1/2 1']);
    expect(s(two.rhs)).toBe('50 60');
    expect(three.rows.map(s)).toEqual(['1 0 0 2/3 -1/3', '0 1 1 -1/3 2/3']);
    expect(s(three.rhs)).toBe('30 40');
    expect([CRAFT_Z, ...CRAFT_PRICES]).toEqual([3100, 20, 10]);
    expect(String(rangeOf(three, 0).up)).toBe('120');
  });

  it('no whole plan earns more, and no cheaper prices cover the products', () => {
    let top = 0;
    for (let x = 0; x <= 50; x++) for (let y = 0; y <= 55; y++) for (let z = 0; z <= 55; z++) if (2 * x + y + z <= 100 && x + 2 * y + 2 * z <= 110) top = Math.max(top, 50 * x + 40 * y + 30 * z);
    expect(top).toBe(CRAFT_Z);
    let low = Infinity;
    for (let a = 0; a <= 60; a++) for (let b = 0; b <= 60; b++) if (CRAFTS.worth.every((c, j) => CRAFTS.limits[0]!.takes[j]! * a + CRAFTS.limits[1]!.takes[j]! * b >= c)) low = Math.min(low, 100 * a + 110 * b);
    expect(low).toBe(CRAFT_Z);
  });

  it('Kamal Dairy: the three tables with M, by hand', () => {
    expect(FEED_TABLES.map((t) => t.basis.map((b) => t.names[b]).join(' '))).toEqual(['A₁ A₂', 'A₁ x₂', 'x₁ x₂']);
    const w = FEED_TABLES.map((t) => bigIndex(t).map((v) => `${v.m}M ${v.k}`));
    expect(w[0]).toEqual(['-3M 12', '-4M 16', '1M 0', '1M 0', '0M 0', '0M 0']);
    expect(w[1]!.slice(0, 4)).toEqual(['-5/3M 20/3', '0M 0', '1M 0', '-1/3M 16/3']);
    expect(w[2]).toEqual(['0M 0', '0M 0', '0M 4', '0M 4']);
    expect(FEED_TABLES.map((t) => s(t.rhs))).toEqual(['80 90', '50 30', '30 20']);
    let low = Infinity;
    for (let x = 0; x <= 90; x++) for (let y = 0; y <= 80; y++) if (2 * x + y >= 80 && x + 3 * y >= 90) low = Math.min(low, 12 * x + 16 * y);
    expect([low, FEED_COST, FEED.cost[0]! * 30 + FEED.cost[1]! * 20]).toEqual([680, 680, 680]);
  });
});
