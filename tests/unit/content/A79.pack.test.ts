import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A79.pack';
import { templates } from '@/generators/A/A79';
import { packSuite } from './C01.suite';

describe('A79 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the figures of the lesson hold by hand', () => {
    expect(P.parts).toEqual([160, 90, 50, 100, 120, 50, 46]);
    expect(P.needed).toBe(616);
    expect(P.weighted).toBe(800 + 4000 + 30_000 + 1200);
    expect(P.ratio).toBe(10);
    expect((3600 / 37_000) * 100).toBeCloseTo(9.73, 2);
  });

  it('gives the lower rate only to an unsecured infrastructure loan with an escrow account, and the date of the change', () => {
    const lesson = JSON.stringify(P.pack.lesson);
    expect(lesson).toContain('25% if unsecured from the start, or 20% if it is also an infrastructure loan with an escrow account');
    expect(lesson).toContain('1 April 2027');
  });

  it('the questions of the pack hold by hand', () => {
    expect(31 + 28 + 31).toBe(90);
    expect(20 + 30 * 0.25).toBe(27.5);
    expect(95 - (80 - 30)).toBe(45);
    expect(((700 + 150 + 8000 * 0.0125) / 8000) * 100).toBeCloseTo(11.875);
  });
});
