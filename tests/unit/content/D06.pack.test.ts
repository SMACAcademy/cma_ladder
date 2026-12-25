import { describe, expect, it } from 'vitest';
import { cut, indexOf, NEW, OLD, pack } from '@/content/D/D06.pack';
import { templates } from '@/generators/D/D06';
import { packSuite } from './C01.suite';

describe('D06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the two shops hold', () => {
    expect(indexOf(NEW).map((x) => Math.round(x))).toEqual([100, 130, 175, 240]);
    expect(indexOf(OLD).map((x) => Math.round(x))).toEqual([100, 102, 104, 105]);
    expect(OLD[3] / NEW[3]).toBeGreaterThan(4);
    expect(cut).toEqual([5, 15]);
    expect(OLD[3] / OLD[0]).toBeCloseTo(1.05, 9);
  });
});
